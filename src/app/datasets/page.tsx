'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Database, LineChart } from 'lucide-react';

interface Dataset {
    id: string;
    name: string;
    database: { name: string; engine: string; };
    sql: string | null;
    tableName: string | null;
    createdAt: string;
}

export default function Datasets() {
    const [datasets, setDatasets] = useState<Dataset[]>([]);

    useEffect(() => {
        fetch('/api/datasets')
            .then(res => res.json())
            .then(data => setDatasets(data))
            .catch(console.error);
    }, []);

    return (
        <div style={{ padding: '2rem', height: '100%', overflow: 'auto' }}>
            <header className="page-header" style={{ margin: '-2rem -2rem 2rem -2rem' }}>
                <h1 className="page-title">Datasets</h1>
                <Link href="/sql-lab" className="btn btn-primary">
                    + Dataset from SQL Lab
                </Link>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {datasets.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        <Database size={48} opacity={0.2} style={{ marginBottom: '1rem' }} />
                        <p>No datasets found. Create one from the SQL Lab.</p>
                    </div>
                ) : (
                    datasets.map(ds => (
                        <div key={ds.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ margin: '0 0 0.5rem 0' }}>{ds.name}</h3>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    Database: {ds.database?.name} ({ds.database?.engine})
                                    {ds.sql && <span style={{ marginLeft: '1rem' }}>Source: Custom SQL</span>}
                                </p>
                            </div>
                            <Link href={`/charts/new?datasetId=${ds.id}`} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <LineChart size={16} /> Create Chart
                            </Link>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
