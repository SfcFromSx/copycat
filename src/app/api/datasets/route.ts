import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const datasets = await prisma.dataset.findMany({
            include: { database: true },
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(datasets);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to fetch datasets' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, databaseId, sql, tableName } = body;

        const dataset = await prisma.dataset.create({
            data: {
                name,
                databaseId,
                sql,
                tableName,
            },
        });

        return NextResponse.json(dataset, { status: 201 });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to create dataset' }, { status: 500 });
    }
}
