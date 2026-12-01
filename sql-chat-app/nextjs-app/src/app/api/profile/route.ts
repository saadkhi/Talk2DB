import { getErrorMessage } from "@/lib/errorUtils";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getUserDbPool, withReadOnlyClient } from "@/lib/dbConnection";
import { resolveUserWithDb } from "@/lib/resolveUser";

interface ColumnProfileStats {
    nullCount: number;
    nullPct: number;
    distinctCount: number;
    min?: number | null;
    max?: number | null;
    avg?: number | null;
    min_date?: Date | string | null;
    max_date?: Date | string | null;
    topValues?: { value: string; count: number }[];
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { tableName } = await req.json();
        if (!tableName || !/^[a-zA-Z0-9_]+$/.test(tableName)) {
            return NextResponse.json({ error: "Invalid table name format" }, { status: 400 });
        }

        const user = await resolveUserWithDb(session);
        if (!user?.dbConnectionString) {
            return NextResponse.json({ error: "No database connected" }, { status: 400 });
        }

        const pool = await getUserDbPool(user.dbConnectionString);

        return await withReadOnlyClient(pool, async (client) => {
            const totalResult = await client.query(`SELECT COUNT(*) as count FROM "${tableName}"`);
            const totalRows = parseInt(totalResult.rows[0].count);

            // Get database column data types
            const colsResult = await client.query(
                `
          SELECT column_name, data_type FROM information_schema.columns
          WHERE table_name = $1 AND table_schema = 'public' ORDER BY ordinal_position
        `,
                [tableName]
            );

            const columns = await Promise.all(
                colsResult.rows.map(async (col) => {
                    const { column_name, data_type } = col;

                    // Null checks
                    const quotedColumn = `"${column_name.replace(/"/g, '""')}"`;
                    const nullResult = await client.query(
                        `SELECT COUNT(*) as nulls FROM "${tableName}" WHERE ${quotedColumn} IS NULL`
                    );
                    const nullCount = parseInt(nullResult.rows[0].nulls);
                    const nullPct = totalRows > 0 ? Math.round((nullCount / totalRows) * 100) : 0;

                    // Distinct checks
                    const distinctResult = await client.query(
                        `SELECT COUNT(DISTINCT ${quotedColumn}) as distinct_count FROM "${tableName}"`
                    );
                    const distinctCount = parseInt(distinctResult.rows[0].distinct_count);

                    let stats: ColumnProfileStats = { nullCount, nullPct, distinctCount };
                    const anomalies: string[] = [];

                    // Analyze specific data types
                    const numericTypes = ["integer", "bigint", "numeric", "real", "double precision", "smallint", "decimal"];
                    if (numericTypes.includes(data_type)) {
                        try {
                            const numResult = await client.query(
                                `SELECT MIN(${quotedColumn}) as min, MAX(${quotedColumn}) as max, AVG(${quotedColumn}) as avg FROM "${tableName}"`
                            );
                            stats = {
                                ...stats,
                                min: numResult.rows[0].min != null ? Number(numResult.rows[0].min) : null,
                                max: numResult.rows[0].max != null ? Number(numResult.rows[0].max) : null,
                                avg: numResult.rows[0].avg != null ? Number(numResult.rows[0].avg) : null,
                            };

                            // Outlier Detection (Z-Score)
                            const stddevResult = await client.query(
                                `SELECT STDDEV(${quotedColumn}) as stddev FROM "${tableName}"`
                            );
                            const stddev = stddevResult.rows[0].stddev != null ? Number(stddevResult.rows[0].stddev) : null;
                            if (stddev != null && stddev > 0 && stats.avg != null) {
                                const outliersResult = await client.query(
                                    `SELECT COUNT(*) as count FROM "${tableName}" WHERE ${quotedColumn} IS NOT NULL AND ABS(${quotedColumn} - $1) / $2 > 3`,
                                    [stats.avg, stddev]
                                );
                                const outliersCount = parseInt(outliersResult.rows[0].count);
                                if (outliersCount > 0) {
                                    anomalies.push(`Statistical Outliers: ${outliersCount} value(s) exceed Z-Score of 3`);
                                }
                            }
                        } catch (eNum) {
                            if (process.env.NODE_ENV !== 'production') {
                                console.warn(`Numeric profiling statistical calculation failed for ${column_name}:`, eNum);
                            }
                        }
                    }

                    const stringTypes = ["character varying", "varchar", "text", "char", "character"];
                    if (stringTypes.includes(data_type)) {
                        try {
                            const topResult = await client.query(
                                `SELECT ${quotedColumn} as value, COUNT(*) as count
                   FROM "${tableName}"
                   WHERE ${quotedColumn} IS NOT NULL
                   GROUP BY ${quotedColumn}
                   ORDER BY count DESC LIMIT 5`
                            );
                            stats.topValues = topResult.rows.map((r) => ({
                                value: String(r.value),
                                count: parseInt(r.count),
                            }));
                        } catch (eStr) {
                            if (process.env.NODE_ENV !== 'production') {
                                console.warn(`String profiling top-value calculation failed for ${column_name}:`, eStr);
                            }
                        }
                    }

                    const dateTypes = ["date", "timestamp", "timestamp without time zone", "timestamp with time zone"];
                    if (dateTypes.includes(data_type)) {
                        try {
                            const dateResult = await client.query(
                                `SELECT MIN(${quotedColumn}) as min_date, MAX(${quotedColumn}) as max_date FROM "${tableName}"`
                            );
                            stats = {
                                ...stats,
                                min_date: dateResult.rows[0].min_date,
                                max_date: dateResult.rows[0].max_date,
                            };
                        } catch (eDate) {
                            if (process.env.NODE_ENV !== 'production') {
                                console.warn(`Date profiling statistical calculation failed for ${column_name}:`, eDate);
                            }
                        }
                    }

                    // Auto anomaly flags detection
                    if (nullPct > 50) {
                        anomalies.push("High Null Percentage (>50%)");
                    }
                    if (distinctCount === 1 && totalRows > 1) {
                        anomalies.push("Single Cardinality (entire column contains only one distinct value)");
                    }
                    if (distinctCount === totalRows && totalRows > 1 && !column_name.toLowerCase().includes("id")) {
                        anomalies.push("High Cardinality (potential unique index candidates)");
                    }

                    return {
                        name: column_name,
                        type: data_type,
                        anomalies,
                        ...stats,
                    };
                })
            );

            return NextResponse.json({
                tableName,
                totalRows,
                columns,
            });
        });
    } catch (error: unknown) {
        if (process.env.NODE_ENV !== 'production') {
            console.error("Table Profiler compilation error:", error);
        }
        return NextResponse.json({ error: getErrorMessage(error) || "Failed compiler data profiles" }, { status: 500 });
    }
}
