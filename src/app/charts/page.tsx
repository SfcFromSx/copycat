'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LineChart, LayoutDashboard } from 'lucide-react';

interface ChartInfo {
    id: string;
    name: string;
    vizType: string;
    dataset: { name: string; };
    createdAt: string;
}

export default function ChartsList() {
    const [charts, setCharts] = useState<ChartInfo[]>([]);

    useEffect(() => {
        fetch('/api/charts')
            .then(res => res.json())
            .then(data => setCharts(data))
            .catch(console.error);
    }, []);

    return (
        <div style={{ padding: '2rem', height: '100%', overflow: 'auto' }}>
            <header className="page-header" style={{ margin: '-2rem -2rem 2rem -2rem' }}>
                <h1 className="page-title">Charts</h1>
                <Link href="/datasets" className="btn btn-primary">
                    + Chart from Dataset
                </Link>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {charts.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        <LineChart size={48} opacity={0.2} style={{ marginBottom: '1rem' }} />
                        <p>No charts found. Create one from a Dataset.</p>
                    </div>
                ) : (
                    charts.map(chart => (
                        <div key={chart.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <h3 style={{ margin: '0 0 0.5rem 0' }}>{chart.name}</h3>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    Dataset: {chart.dataset?.name}
                                </p>
                                <div style={{
                                    display: 'inline-block',
                                    marginTop: '0.5rem',
                                    padding: '0.25rem 0.5rem',
                                    backgroundColor: 'var(--secondary)',
                                    color: 'var(--primary)',
                                    borderRadius: '0.25rem',
                                    fontSize: '0.75rem',
                                    textTransform: 'uppercase',
                                    fontWeight: 'bold'
                                }}>
                                    {chart.vizType}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
