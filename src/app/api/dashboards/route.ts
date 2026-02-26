import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const dashboards = await prisma.dashboard.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(dashboards);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to fetch dashboards' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, description, layout } = body;

        const dashboard = await prisma.dashboard.create({
            data: {
                name,
                description,
                layout: layout || '[]',
            },
        });

        return NextResponse.json(dashboard, { status: 201 });
    } catch (err) {
        return NextResponse.json({ error: 'Failed to create dashboard' }, { status: 500 });
    }
}
