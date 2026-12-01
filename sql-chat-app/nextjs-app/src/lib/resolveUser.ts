import type { Session } from "next-auth";
import { cookies } from "next/headers";
import prisma from "./prisma";
import { needsReencryption, reencryptIfNeeded } from "./encryption";

export type UserWithDb = {
    id: string;
    email: string | null;
    name: string | null;
    dbConnectionString: string | null;
    dbDialect: string | null;
    connections: Array<{
        id: string;
        isDefault: boolean;
        dbConnectionString: string;
        dbDialect: string;
    }>;
};

export async function resolveUserWithDb(session: Session, connectionId?: string | null): Promise<UserWithDb | null> {
    const tokenId = session.user?.id;
    const email   = session.user?.email ?? null;

    if (!tokenId && !email) return null;

    let user = null;
    if (tokenId) {
        user = await prisma.user.findUnique({
            where: { id: tokenId },
            select: { id: true, email: true, name: true, connections: true },
        });
    }

    if (!user && email) {
        user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, email: true, name: true, connections: true },
        });
    }

    if (!user) return null;

    // Migrate legacy CBC or prior-key connection values on access. The
    // compare-and-swap condition makes concurrent requests safe; a request
    // that loses the race can still use its compatible decrypted value.
    const connections = await Promise.all(user.connections.map(async (connection) => {
        if (!needsReencryption(connection.dbConnectionString)) return connection;

        const updatedSecret = reencryptIfNeeded(connection.dbConnectionString);
        const migrated = await prisma.dbConnection.updateMany({
            where: {
                id: connection.id,
                userId: user.id,
                dbConnectionString: connection.dbConnectionString,
            },
            data: { dbConnectionString: updatedSecret },
        });

        return migrated.count === 1
            ? { ...connection, dbConnectionString: updatedSecret }
            : connection;
    }));

    let activeConn = null;
    let finalConnectionId = connectionId;

    if (!finalConnectionId) {
        const cookieStore = await cookies();
        finalConnectionId = cookieStore.get("talk2db_active_connection")?.value;
    }

    if (finalConnectionId) {
        activeConn = connections.find((c) => c.id === finalConnectionId);
    } 
    
    if (!activeConn && connections.length > 0) {
        activeConn = connections.find((c) => c.isDefault) || connections[0];
    }

    return {
        id: user.id,
        email: user.email,
        name: user.name,
        dbConnectionString: activeConn?.dbConnectionString ?? null,
        dbDialect: activeConn?.dbDialect ?? null,
        connections,
    };
}

export async function resolveUserId(session: Session): Promise<string | null> {
    const user = await resolveUserWithDb(session);
    return user?.id ?? null;
}
