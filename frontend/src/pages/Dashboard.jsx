import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, TrendingUp, Calendar, ArrowUpRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalSales: 0,
        monthlyOrders: 0,
        chartData: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/stats');
                setStats(res.data);
            } catch (err) {
                console.error('Error fetching stats', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const cards = [
        { title: 'Total Sales', value: `$${stats.totalSales.toLocaleString()}`, icon: TrendingUp, color: '#4f46e5', trend: '+12.5%' },
        { title: 'Monthly Orders', value: stats.monthlyOrders, icon: ShoppingBag, color: '#10b981', trend: '+5.4%' },
        { title: 'Avg. Order Value', value: `$${stats.monthlyOrders > 0 ? (stats.totalSales / stats.monthlyOrders).toFixed(2) : '0.00'}`, icon: Calendar, color: '#f59e0b', trend: '-2.1%' },
    ];

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div>
            <header className="mb-4">
                <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Analytics Dashboard</h1>
                <p style={{ color: 'var(--text-muted)' }}>Welcome back to your shop overview.</p>
            </header>

            <div className="flex gap-4 mb-4" style={{ flexWrap: 'wrap' }}>
                {cards.map((card, i) => (
                    <div key={i} className="card" style={{ flex: '1 1 300px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: `${card.color}10`, color: card.color, padding: '1rem', borderRadius: '12px' }}>
                            <card.icon size={28} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '500' }}>{card.title}</div>
                            <div className="flex items-center justify-between">
                                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{card.value}</div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: card.trend.startsWith('+') ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center' }}>
                                    {card.trend} <ArrowUpRight size={14} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                <div className="card" style={{ flex: '2 1 600px' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>Sales Performance</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={stats.chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow)' }}
                                    itemStyle={{ color: 'var(--primary)', fontWeight: '600' }}
                                />
                                <Line type="monotone" dataKey="sales" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--primary)', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card" style={{ flex: '1 1 300px' }}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 style={{ fontWeight: '600' }}>Recent Activity</h3>
                        <button
                            className="btn btn-outline"
                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            onClick={async () => {
                                try {
                                    await axios.post('http://localhost:5000/api/orders/mock', {
                                        customerName: 'Test Customer',
                                        products: [{ name: 'Test Item', price: 29.99, quantity: 1 }],
                                        totalAmount: 29.99
                                    });
                                    alert('Mock order created! Check Order Tracking.');
                                } catch (e) { console.error(e); }
                            }}
                        >
                            + Mock Order
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="flex items-center gap-4" style={{ paddingBottom: '1rem', borderBottom: i < 4 ? '1px solid var(--border)' : 'none' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }}></div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>New order #302{i}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2 hours ago</div>
                                </div>
                                <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>+$45.00</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
