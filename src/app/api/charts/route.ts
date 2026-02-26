import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const charts = await prisma.chart.findMany({
            include: { dataset: true },
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(charts);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to fetch charts' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, description, datasetId, vizType, params } = body;

        const chart = await prisma.chart.create({
            data: {
                name,
                description,
                datasetId,
                vizType,
                params, // JSON string
            },
        });

        return NextResponse.json(chart, { status: 201 });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to create chart' }, { status: 500 });
    }
}
