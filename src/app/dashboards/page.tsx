'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DashboardInfo {
    id: string;
    name: string;
    description: string;
    createdAt: string;
}

export default function DashboardsList() {
    const [dashboards, setDashboards] = useState<DashboardInfo[]>([]);
    const [showAdd, setShowAdd] = useState(false);
    const [name, setName] = useState('');
    const router = useRouter();

    useEffect(() => {
        fetch('/api/dashboards')
            .then(res => res.json())
            .then(data => setDashboards(data))
            .catch(console.error);
    }, []);

    const handleCreate = async () => {
        if (!name) return;
        try {
            const res = await fetch('/api/dashboards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description: '' }),
            });
            if (res.ok) {
                const db = await res.json();
                router.push(`/dashboards/${db.id}`);
            }
        } catch {
            alert('Failed to create dashboard');
        }
    };

    return (
        <div style={{ padding: '2rem', height: '100%', overflow: 'auto' }}>
            <header className="page-header" style={{ margin: '-2rem -2rem 2rem -2rem' }}>
                <h1 className="page-title">Dashboards</h1>
                <button className="btn btn-primary" onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={16} /> New Dashboard
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {dashboards.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        <LayoutDashboard size={48} opacity={0.2} style={{ marginBottom: '1rem' }} />
                        <p>No dashboards found. Create one to get started.</p>
                    </div>
                ) : (
                    dashboards.map(db => (
                        <Link key={db.id} href={`/dashboards/${db.id}`} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', transition: 'transform 0.2s', cursor: 'pointer' }}>
                            <div>
                                <h3 style={{ margin: '0 0 0.5rem 0' }}>{db.name}</h3>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    Created: {new Date(db.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </Link>
                    ))
                )}
            </div>

            {showAdd && (
                <div style={{
                    position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 50
                }}>
                    <div className="card" style={{ padding: '2rem', minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3>Create Dashboard</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Name</label>
                            <input
                                autoFocus
                                style={{ padding: '0.5rem', border: '1px solid var(--border)', borderRadius: '0.25rem', backgroundColor: 'var(--background)', color: 'var(--foreground)' }}
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="e.g. Sales Overview"
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                            <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreate}>Create</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
