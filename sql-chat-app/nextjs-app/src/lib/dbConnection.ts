import { Pool, Client, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import { decrypt } from "./encryption";
import crypto from "crypto";

async function runReadOnlyTransaction<T>(
    begin: () => Promise<unknown>,
    execute: () => Promise<T>,
    commit: () => Promise<unknown>,
    rollback: () => Promise<unknown>,
): Promise<T> {
    await begin();
    try {
        const result = await execute();
        await commit();
        return result;
    } catch (error) {
        await rollback().catch(() => undefined);
        throw error;
    }
}

// Cache pools by SHA-256 of the encrypted string (never store plaintext as key).
const poolCache = new Map<string, Pool>();

/** Close all cached customer pools during graceful shutdown and in integration tests. */
export async function closeUserDbPools(): Promise<void> {
    const pools = Array.from(poolCache.values());
    poolCache.clear();
    await Promise.all(pools.map((pool) => pool.end().catch(() => undefined)));
}

function cacheKey(encryptedStr: string): string {
    return crypto.createHash("sha256").update(encryptedStr).digest("hex");
}

/**
 * Returns true if the connection string points to a Neon serverless database.
 * Neon free-tier instances sleep and cannot hold persistent TCP connections,
 * so we use a fresh Client per query instead of a Pool for Neon URLs.
 */
function isNeonUrl(url: string): boolean {
    return url.includes(".neon.tech");
}

export async function getUserDbPool(encryptedConnectionString: string): Promise<Pool> {
    const key = cacheKey(encryptedConnectionString);

    if (poolCache.has(key)) {
        const existing = poolCache.get(key)!;
        // If the pool was drained/ended, recreate it
        return existing;
    }

    const connectionString = decrypt(encryptedConnectionString);

    const pool = new Pool({
        connectionString,
        ssl: { rejectUnauthorized: false },
        max: isNeonUrl(connectionString) ? 1 : 5,  // Neon: don't maintain many idle connections
        idleTimeoutMillis: isNeonUrl(connectionString) ? 1000 : 30000,  // Neon: drop idle sockets fast
        connectionTimeoutMillis: 10000,
        statement_timeout: 30000,
        // Neon: disable keepalive — the server closes idle connections
        keepAlive: !isNeonUrl(connectionString),
    });

    pool.on("error", () => {
        poolCache.delete(key);
    });

    poolCache.set(key, pool);
    return pool;
}

/** Reuse a pool connection for a read-only group of related queries. */
export async function withReadOnlyClient<T>(pool: Pool, operation: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
        return await runReadOnlyTransaction(
            () => client.query("BEGIN READ ONLY"),
            () => operation(client),
            () => client.query("COMMIT"),
            () => client.query("ROLLBACK"),
        );
    } finally {
        client.release();
    }
}

/**
 * Execute a SQL query against the user's database.
 *
 * For Neon databases: uses a fresh Client per call (connect → query → end)
 * to avoid "Can't reach database server" errors from stale pool sockets.
 *
 * For all other databases: uses a persistent Pool for better performance.
 */
export async function executeQuery(
    encryptedConnectionString: string,
    sql: string
): Promise<{ columns: string[]; rows: QueryResultRow[] }> {
    const connectionString = decrypt(encryptedConnectionString);

    if (isNeonUrl(connectionString)) {
        // Fresh client per query — avoids stale connection errors on Neon free tier
        const client = new Client({
            connectionString,
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 10000,
            statement_timeout: 30000,
        });
        try {
            await client.connect();
            const result = await runReadOnlyTransaction(
                () => client.query("BEGIN READ ONLY"),
                () => client.query(sql),
                () => client.query("COMMIT"),
                () => client.query("ROLLBACK"),
            );
            const columns = result.fields.map((f) => f.name);
            return { columns, rows: result.rows };
        } finally {
            // Always close — never leave a dangling connection to Neon
            await client.end().catch(() => {});
        }
    }

    // Non-Neon: use pool as usual
    const pool = await getUserDbPool(encryptedConnectionString);
    const client = await pool.connect();
    try {
        const result = await runReadOnlyTransaction(
            () => client.query("BEGIN READ ONLY"),
            () => client.query(sql),
            () => client.query("COMMIT"),
            () => client.query("ROLLBACK"),
        );
        const columns = result.fields.map((f) => f.name);
        return { columns, rows: result.rows };
    } finally {
        client.release();
    }
}

export async function executeMultiQuery(
    encryptedConnectionString: string,
    sql: string
): Promise<{ columns: string[]; rows: QueryResultRow[] }[]> {
    const connectionString = decrypt(encryptedConnectionString);

    const toResultArray = (result: QueryResult<QueryResultRow> | QueryResult<QueryResultRow>[]) => {
        if (Array.isArray(result)) {
            return result.map((r) => ({ columns: r.fields.map((f) => f.name), rows: r.rows }));
        } else {
            return [{ columns: result.fields.map((f) => f.name), rows: result.rows }];
        }
    };

    if (isNeonUrl(connectionString)) {
        const client = new Client({
            connectionString,
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 10000,
            statement_timeout: 30000,
        });
        try {
            await client.connect();
            const result = await runReadOnlyTransaction(
                () => client.query("BEGIN READ ONLY"),
                () => client.query(sql),
                () => client.query("COMMIT"),
                () => client.query("ROLLBACK"),
            );
            return toResultArray(result);
        } finally {
            await client.end().catch(() => {});
        }
    }

    const pool = await getUserDbPool(encryptedConnectionString);
    const client = await pool.connect();
    try {
        const result = await runReadOnlyTransaction(
            () => client.query("BEGIN READ ONLY"),
            () => client.query(sql),
            () => client.query("COMMIT"),
            () => client.query("ROLLBACK"),
        );
        return toResultArray(result);
    } finally {
        client.release();
    }
}
