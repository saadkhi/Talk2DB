import { getErrorMessage } from "@/lib/errorUtils";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getUserDbPool, withReadOnlyClient } from "@/lib/dbConnection";
import { resolveUserWithDb } from "@/lib/resolveUser";

const MAX_ROWS = 500;

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const table = searchParams.get("table");
        const page  = Math.max(0, parseInt(searchParams.get("page")  || "0", 10));
        const limit = Math.min(MAX_ROWS, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
        const offset = page * limit;

        if (!table || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table)) {
            return NextResponse.json({ error: "Invalid table name" }, { status: 400 });
        }

        const user = await resolveUserWithDb(session);
        if (!user?.dbConnectionString) {
            return NextResponse.json({ error: "No database connected" }, { status: 400 });
        }

        const pool = await getUserDbPool(user.dbConnectionString);

        return await withReadOnlyClient(pool, async (client) => {
            const countResult = await client.query(`SELECT COUNT(*) AS count FROM "${table}"`);
            const totalRows = parseInt(countResult.rows[0].count, 10);

            const dataResult = await client.query(
                `SELECT * FROM "${table}" LIMIT $1 OFFSET $2`,
                [limit, offset]
            );

            const columns = dataResult.fields.map((f) => f.name);
            const rows    = dataResult.rows;

            return NextResponse.json({
                table, totalRows, page, limit,
                totalPages: Math.max(1, Math.ceil(totalRows / limit)),
                columns, rows,
            });
        });
    } catch (error: unknown) {
        if (process.env.NODE_ENV !== "production") {
            console.error("Table data fetch error:", error);
        }
        return NextResponse.json(
            { error: getErrorMessage(error) || "Failed to fetch table data" },
            { status: 500 }
        );
    }
}
