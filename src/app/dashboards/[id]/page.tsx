'use client'

import { useState, useEffect, use } from 'react';
import ReactGridLayout, { WidthProvider, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Save, Plus, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import ChartRenderer from '@/components/ChartRenderer';
import styles from './page.module.css'; // we'll use inline or custom if not found

const ResponsiveGridLayout = WidthProvider(ReactGridLayout);

export default function DashboardBuilder({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const unwrappedParams = use(params);
    const dashboardId = unwrappedParams.id;

    const [dashboardName, setDashboardName] = useState('Loading...');
    const [layout, setLayout] = useState<Layout[]>([]);
    const [chartsOnDash, setChartsOnDash] = useState<any[]>([]); // holds chart metadata
    const [allCharts, setAllCharts] = useState<any[]>([]);
    const [showAddChart, setShowAddChart] = useState(false);
    const [selectedChartId, setSelectedChartId] = useState('');

    useEffect(() => {
        // Load dashboard
        fetch(`/api/dashboards/${dashboardId}`)
            .then(res => res.json())
            .then(db => {
                setDashboardName(db.name);
                try {
                    const loaded = JSON.parse(db.layout);
                    setLayout(loaded);
                    // We also need to map dashboardCharts to charts on Dash (or load them)
                    // For MVP, we will save the FULL chart objects in `layout` config under `chart` attached to each item.
                    // Or simpler: fetch all charts and map them.
                    fetch('/api/charts').then(r => r.json()).then(all => {
                        setAllCharts(all);
                        const currentlyOnDash = loaded.map((l: any) => all.find((c: any) => c.id === l.i)).filter(Boolean);
                        setChartsOnDash(currentlyOnDash);
                    });
                } catch (e) { setLayout([]); }
            });
    }, [dashboardId]);

    const onLayoutChange = (newLayout: Layout[]) => {
        setLayout(newLayout);
    };

    const handleSave = async () => {
        try {
            await fetch(`/api/dashboards/${dashboardId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ layout: JSON.stringify(layout) }),
            });
            alert('Dashboard saved!');
        } catch {
            alert('Error saving dashboard');
        }
    };

    const handleAddChart = () => {
        const chart = allCharts.find(c => c.id === selectedChartId);
        if (!chart) return;

        if (chartsOnDash.find(c => c.id === chart.id)) {
            alert('Chart already on dashboard');
            return;
        }

        setChartsOnDash([...chartsOnDash, chart]);

        // Create new layout item
        setLayout([
            ...layout,
            { i: chart.id, x: (layout.length * 4) % 12, y: Infinity, w: 4, h: 4 }
        ]);

        setShowAddChart(false);
        setSelectedChartId('');
    };

    const handleRemoveChart = (id: string) => {
        setChartsOnDash(chartsOnDash.filter(c => c.id !== id));
        setLayout(layout.filter(l => l.i !== id));
    };

    return (
        <div style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%', margin: '-2rem' }}>
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '1rem 2rem', backgroundColor: 'var(--card-bg)', borderBottom: '1px solid var(--border)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link href="/dashboards" style={{ color: 'var(--text-muted)' }}>
                        <ChevronLeft size={20} />
                    </Link>
                    <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>{dashboardName}</h1>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={() => setShowAddChart(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={16} /> Add Chart
                    </button>
                    <button className="btn btn-primary" onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Save size={16} /> Save Dashboard
                    </button>
                </div>
            </div>

            <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                {layout.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        <p>This dashboard is empty. Click "Add Chart" to start building.</p>
                    </div>
                ) : (
                    <ResponsiveGridLayout
                        className="layout"
                        layout={layout}
                        cols={12}
                        rowHeight={80}
                        onLayoutChange={onLayoutChange}
                        draggableHandle=".drag-handle"
                    >
                        {chartsOnDash.map(chart => (
                            <div key={chart.id} className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <div
                                    className="drag-handle"
                                    style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--sidebar-bg)', cursor: 'grab', display: 'flex', justifyContent: 'space-between' }}
                                >
                                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{chart.name}</span>
                                    <button onClick={() => handleRemoveChart(chart.id)} style={{ color: 'var(--error)', fontSize: '0.875rem' }}>Remove</button>
                                </div>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <ChartRenderer chart={chart} />
                                </div>
                            </div>
                        ))}
                    </ResponsiveGridLayout>
                )}
            </div>

            {showAddChart && (
                <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 50 }}>
                    <div className="card" style={{ padding: '2rem', minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3>Add Chart to Dashboard</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Select Chart</label>
                            <select
                                style={{ padding: '0.5rem', border: '1px solid var(--border)', borderRadius: '0.25rem', backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
                                value={selectedChartId}
                                onChange={e => setSelectedChartId(e.target.value)}
                            >
                                <option value="" disabled>Select a chart...</option>
                                {allCharts.map(c => <option key={c.id} value={c.id}>{c.name} ({c.vizType})</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                            <button className="btn btn-secondary" onClick={() => setShowAddChart(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddChart} disabled={!selectedChartId}>Add</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
