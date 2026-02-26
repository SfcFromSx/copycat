import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Database from 'better-sqlite3';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { databaseId, sql } = body;

        if (!databaseId || !sql) {
            return NextResponse.json(
                { error: 'Missing databaseId or sql in request body' },
                { status: 400 }
            );
        }

        const connection = await prisma.databaseConnection.findUnique({
            where: { id: databaseId },
        });

        if (!connection) {
            return NextResponse.json(
                { error: 'Database connection not found' },
                { status: 404 }
            );
        }

        if (connection.engine !== 'sqlite') {
            return NextResponse.json(
                { error: `Database engine ${connection.engine} is not currently supported in MVP.` },
                { status: 400 }
            );
        }

        // Connect and execute query
        const dbPath = connection.connectionUrl.replace('file:', '');
        const db = new Database(dbPath, { readonly: true });

        // Attempt to run the query
        // Use prepare().all() for SELECT statements
        const stmt = db.prepare(sql);
        const data = stmt.all();

        // Infer columns from the first row of data
        let columns = [];
        if (data.length > 0) {
            columns = Object.keys(data[0]).map((key) => ({
                name: key,
                type: typeof data[0][key],
            }));
        } else if (stmt.columns) {
            columns = stmt.columns().map((col: any) => ({
                name: col.name,
                type: col.type || 'unknown'
            }));
        }

        db.close();

        return NextResponse.json({
            data,
            columns,
            query: sql,
        });
    } catch (error: any) {
        console.error('SQL Execution Error:', error);
        return NextResponse.json(
            { error: error.message || 'An error occurred while executing the query' },
            { status: 500 }
        );
    }
}
