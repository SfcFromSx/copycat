'use client'

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ReactECharts from 'echarts-for-react';
import { Play, Save, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import styles from './page.module.css';

function ChartBuilder() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const datasetId = searchParams.get('datasetId');

    const [datasetName, setDatasetName] = useState('Loading...');
    const [data, setData] = useState<any[]>([]);
    const [columns, setColumns] = useState<any[]>([]);

    // Chart Config Options
    const [chartName, setChartName] = useState('Untitled Chart');
    const [vizType, setVizType] = useState('bar');
    const [xAxis, setXAxis] = useState('');
    const [yAxis, setYAxis] = useState('');

    // Built ECharts Options
    const [chartOptions, setChartOptions] = useState<any>(null);

    useEffect(() => {
        if (!datasetId) return;

        // Fetch dataset meta and its executed data (since we need columns and data for MVP)
        // Realistically backend should just send columns first, but for MVP we run query on load to build the preview
        fetch(`/api/datasets/${datasetId}/query`, { method: 'POST' })
            .then(res => res.json())
            .then(resData => {
                if (resData.columns) {
                    setColumns(resData.columns);
                    if (resData.columns.length > 0) setXAxis(resData.columns[0].name);
                    if (resData.columns.length > 1) setYAxis(resData.columns[1].name);
                }
                if (resData.data) setData(resData.data);
            })
            .catch(console.error);

        // Also get dataset name
        fetch('/api/datasets').then(res => res.json()).then(datasets => {
            const db = datasets.find((d: any) => d.id === datasetId);
            if (db) setDatasetName(db.name);
        });

    }, [datasetId]);

    const handleUpdateChart = () => {
        if (!xAxis || !yAxis || data.length === 0) return;

        let options: any = {
            title: { text: chartName, left: 'center' },
            tooltip: { trigger: 'axis' },
            xAxis: {
                type: 'category',
                data: data.map(row => row[xAxis]),
            },
            yAxis: { type: 'value' },
            series: [
                {
                    data: data.map(row => row[yAxis]),
                    type: vizType,
                    smooth: vizType === 'line',
                    label: {
                        show: vizType === 'pie',
                        formatter: '{b}: {c}'
                    }
                },
            ],
        };

        if (vizType === 'pie') {
            options = {
                title: { text: chartName, left: 'center' },
                tooltip: { trigger: 'item' },
                series: [
                    {
                        type: 'pie',
                        radius: '50%',
                        data: data.map(row => ({ name: String(row[xAxis]), value: Number(row[yAxis]) })),
                    }
                ]
            };
        }

        setChartOptions(options);
    };

    const handleSaveChart = async () => {
        try {
            const res = await fetch('/api/charts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: chartName,
                    datasetId,
                    vizType,
                    params: JSON.stringify({ xAxis, yAxis }),
                }),
            });
            if (res.ok) {
                alert('Chart saved successfully!');
                router.push('/charts');
            } else {
                alert('Failed to save chart');
            }
        } catch {
            alert('Error saving chart');
        }
    };

    return (
        <div className={styles.container}>
            {/* Sidebar Controls */}
            <div className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <span>Data Settings</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>
                        {datasetName}
                    </span>
                </div>

                <div className={styles.controls}>
                    <div className={styles.controlGroup}>
                        <label>Visualization Type</label>
                        <select className={styles.select} value={vizType} onChange={e => setVizType(e.target.value)}>
                            <option value="bar">Bar Chart</option>
                            <option value="line">Line Chart</option>
                            <option value="pie">Pie Chart</option>
                        </select>
                    </div>

                    <div className={styles.controlGroup}>
                        <label>X-Axis (Dimension)</label>
                        <select className={styles.select} value={xAxis} onChange={e => setXAxis(e.target.value)}>
                            <option value="" disabled>Select column</option>
                            {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className={styles.controlGroup}>
                        <label>Y-Axis (Metric)</label>
                        <select className={styles.select} value={yAxis} onChange={e => setYAxis(e.target.value)}>
                            <option value="" disabled>Select column</option>
                            {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>

                    <button className="btn btn-secondary" onClick={handleUpdateChart} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                        <Play size={16} /> Update Chart
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className={styles.main}>
                <div className={styles.header}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Link href="/charts" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                            <ChevronLeft size={20} />
                        </Link>
                        <input
                            value={chartName}
                            onChange={e => setChartName(e.target.value)}
                            className={styles.chartTitle}
                        />
                    </div>
                    <button className="btn btn-primary" onClick={handleSaveChart} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Save size={16} /> Save Chart
                    </button>
                </div>

                <div className={styles.canvas}>
                    <div className={styles.chartCard}>
                        {chartOptions ? (
                            <ReactECharts option={chartOptions} style={{ height: '100%', width: '100%' }} />
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                Configure settings and click Update Chart to see preview.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Page() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ChartBuilder />
        </Suspense>
    )
}
