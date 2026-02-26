import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Database from 'better-sqlite3';

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const p = await params;
        const { id } = p;

        // Find dataset and connection
        const dataset = await prisma.dataset.findUnique({
            where: { id },
            include: { database: true },
        });

        if (!dataset) {
            return NextResponse.json({ error: 'Dataset not found' }, { status: 404 });
        }

        const { database, sql, tableName } = dataset;

        if (database.engine !== 'sqlite') {
            return NextResponse.json({ error: 'Only SQLite supported right now.' }, { status: 400 });
        }

        let queryToRun = '';
        if (sql) {
            queryToRun = sql;
        } else if (tableName) {
            queryToRun = `SELECT * FROM ${tableName} LIMIT 1000`;
        } else {
            return NextResponse.json({ error: 'Dataset has no SQL or Table!' }, { status: 400 });
        }

        // execute
        const dbPath = database.connectionUrl.replace('file:', '');
        const db = new Database(dbPath, { readonly: true });

        const stmt = db.prepare(queryToRun);
        const data = stmt.all();

        // extract columns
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
        });
    } catch (error: any) {
        console.error('Dataset execution error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
