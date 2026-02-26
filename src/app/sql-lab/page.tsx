'use client'

import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Plus, Database, Save } from 'lucide-react';
import styles from './page.module.css';

interface DatabaseConn {
    id: string;
    name: string;
    engine: string;
}

export default function SqlLab() {
    const [databases, setDatabases] = useState<DatabaseConn[]>([]);
    const [selectedDb, setSelectedDb] = useState<string>('');
    const [query, setQuery] = useState<string>('SELECT * FROM sqlite_master;');
    const [results, setResults] = useState<any[] | null>(null);
    const [columns, setColumns] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const [showAddDb, setShowAddDb] = useState(false);

    // Add DB form state
    const [newDbName, setNewDbName] = useState('');
    const [newDbUrl, setNewDbUrl] = useState('file:./dev.db'); // default to the built-in for testing

    const [showSaveDataset, setShowSaveDataset] = useState(false);
    const [datasetName, setDatasetName] = useState('');

    const fetchDatabases = async () => {
        try {
            const res = await fetch('/api/databases');
            if (res.ok) {
                const data = await res.json();
                setDatabases(data);
                if (data.length > 0 && !selectedDb) {
                    setSelectedDb(data[0].id);
                }
            }
        } catch (err) {
            console.error('Failed to fetch databases');
        }
    };

    useEffect(() => {
        fetchDatabases();
    }, []);

    const handleExecute = async () => {
        if (!selectedDb || !query.trim()) return;

        setIsExecuting(true);
        setError(null);
        setResults(null);
        setColumns([]);

        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    databaseId: selectedDb,
                    sql: query,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Execution failed');
            }

            setResults(data.data);
            setColumns(data.columns);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsExecuting(false);
        }
    };

    const handleAddDatabase = async () => {
        if (!newDbName || !newDbUrl) return;
        try {
            const res = await fetch('/api/databases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newDbName,
                    engine: 'sqlite',
                    connectionUrl: newDbUrl,
                }),
            });
            if (res.ok) {
                setShowAddDb(false);
                setNewDbName('');
                await fetchDatabases();
            } else {
                const data = await res.json();
                alert('Failed: ' + data.error);
            }
        } catch (err) {
            alert('Error adding database');
        }
    };

    const handleSaveDataset = async () => {
        if (!datasetName || !selectedDb || !query.trim()) return;
        try {
            const res = await fetch('/api/datasets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: datasetName,
                    databaseId: selectedDb,
                    sql: query,
                }),
            });
            if (res.ok) {
                setShowSaveDataset(false);
                setDatasetName('');
                alert('Dataset saved successfully!');
            } else {
                alert('Failed to save dataset');
            }
        } catch (err) {
            alert('Error saving dataset');
        }
    };

    return (
        <div className={styles.container}>
            <header className="page-header">
                <h1 className="page-title">SQL Lab</h1>
            </header>

            <div className="page-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
                <div className={styles.controls}>
                    <select
                        className={styles.select}
                        value={selectedDb}
                        onChange={(e) => setSelectedDb(e.target.value)}
                    >
                        <option value="" disabled>Select a Database...</option>
                        {databases.map(db => (
                            <option key={db.id} value={db.id}>{db.name} ({db.engine})</option>
                        ))}
                    </select>

                    <button className="btn btn-secondary" onClick={() => setShowAddDb(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={16} /> Add Database
                    </button>

                    <div style={{ flex: 1 }}></div>

                    <button
                        className="btn btn-secondary"
                        onClick={() => setShowSaveDataset(true)}
                        disabled={!results || results.length === 0}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Save size={16} /> Save Dataset
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleExecute}
                        disabled={isExecuting || !selectedDb}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Play size={16} />
                        {isExecuting ? 'Running...' : 'Run Query'}
                    </button>
                </div>

                <div className={styles.editorContainer}>
                    <Editor
                        height="300px"
                        defaultLanguage="sql"
                        value={query}
                        onChange={(val) => setQuery(val || '')}
                        theme="vs-dark"
                        options={{
                            minimap: { enabled: false },
                            fontSize: 14,
                            padding: { top: 16 }
                        }}
                    />
                </div>

                {error && (
                    <div className={styles.error}>
                        <strong>Query Error: </strong> {error}
                    </div>
                )}

                <div className={styles.resultsContainer}>
                    {results ? (
                        results.length > 0 ? (
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        {columns.map((col, i) => (
                                            <th key={i}>{col.name}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((row, i) => (
                                        <tr key={i}>
                                            {columns.map((col, j) => (
                                                <td key={j}>{row[col.name]?.toString() || 'null'}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                Query executed successfully. No data returned.
                            </div>
                        )
                    ) : (
                        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                            <Database size={48} opacity={0.2} />
                            <p>Write a query and hit Run to see results here.</p>
                        </div>
                    )}
                </div>
            </div>

            {showAddDb && (
                <div className={styles.addDbModal}>
                    <div className={styles.modalContent}>
                        <h3>Add New Database</h3>
                        <div className={styles.inputGroup}>
                            <label>Connection Name</label>
                            <input className={styles.input} value={newDbName} onChange={e => setNewDbName(e.target.value)} placeholder="e.g. My Prod DB" />
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Connection URL (SQLite format)</label>
                            <input className={styles.input} value={newDbUrl} onChange={e => setNewDbUrl(e.target.value)} placeholder="file:./dev.db" />
                        </div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            For testing, leave URL as <code>file:./dev.db</code> to use the built-in system metadata database.
                        </p>
                        <div className={styles.modalActions}>
                            <button className="btn btn-secondary" onClick={() => setShowAddDb(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddDatabase}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {showSaveDataset && (
                <div className={styles.addDbModal}>
                    <div className={styles.modalContent}>
                        <h3>Save Query as Dataset</h3>
                        <div className={styles.inputGroup}>
                            <label>Dataset Name</label>
                            <input className={styles.input} value={datasetName} onChange={e => setDatasetName(e.target.value)} placeholder="e.g. Daily Active Users" />
                        </div>
                        <div className={styles.modalActions}>
                            <button className="btn btn-secondary" onClick={() => setShowSaveDataset(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleSaveDataset}>Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
