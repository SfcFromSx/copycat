import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const p = await params;

        // fetch the dashboard config and linked charts
        const dashboard = await prisma.dashboard.findUnique({
            where: { id: p.id },
            include: {
                dashboardCharts: {
                    include: {
                        chart: true, // We will just load chart configurations here!
                    }
                }
            }
        });

        if (!dashboard) {
            return NextResponse.json({ error: 'Dashboard not found' }, { status: 404 });
        }

        return NextResponse.json(dashboard);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const p = await params;
        const body = await req.json();
        const { layout } = body; // JSON string of react-grid-layout

        const dashboard = await prisma.dashboard.update({
            where: { id: p.id },
            data: { layout },
        });

        return NextResponse.json(dashboard);
    } catch (err) {
        return NextResponse.json({ error: 'Failed to update dashboard' }, { status: 500 });
    }
}
