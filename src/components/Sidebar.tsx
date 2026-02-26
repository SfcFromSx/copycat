'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Database, LayoutDashboard, LineChart, Code2, Settings } from 'lucide-react';

const navItems = [
    { href: '/sql-lab', label: 'SQL Lab', icon: Code2 },
    { href: '/datasets', label: 'Datasets', icon: Database },
    { href: '/charts', label: 'Charts', icon: LineChart },
    { href: '/dashboards', label: 'Dashboards', icon: LayoutDashboard },
    { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <div className="brand">
                <LineChart size={28} />
                <span>Copycat BI</span>
            </div>

            <nav className="nav-links">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
