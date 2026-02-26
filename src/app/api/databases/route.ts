import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const databases = await prisma.databaseConnection.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                engine: true,
                createdAt: true,
            }
        });

        return NextResponse.json(databases);
    } catch (error: any) {
        console.error('Error fetching databases:', error);
        return NextResponse.json({ error: 'Failed to fetch databases' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, engine, connectionUrl } = body;

        const db = await prisma.databaseConnection.create({
            data: { name, engine, connectionUrl },
        });

        return NextResponse.json(db, { status: 201 });
    } catch (error: any) {
        console.error('Error creating database:', error);
        return NextResponse.json({ error: 'Failed to create database' }, { status: 500 });
    }
}
