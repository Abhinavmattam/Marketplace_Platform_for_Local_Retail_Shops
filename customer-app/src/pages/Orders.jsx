import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, CheckCircle2, XCircle, AlertCircle, ChevronDown, ChevronUp, ShoppingBag, Truck } from 'lucide-react';

const Orders = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'pending', 'active', 'done'

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders');
            // Normalise data coming from PostgreSQL:
            //  - totalAmount comes as a string (NUMERIC type) → coerce to number
            //  - products may come as a JSON string if not yet JSONB → parse it
            //  - shopName may be lowercased by pg driver → normalise
            const normalised = (res.data || []).map(order => ({
                ...order,
                shopName: order.shopName || order.shopname || '',
                totalAmount: parseFloat(order.totalAmount) || 0,
                products: typeof order.products === 'string'
                    ? JSON.parse(order.products)
                    : (Array.isArray(order.products) ? order.products : [])
            }));
            setOrders(normalised);
        } catch (err) {
            console.error('Error fetching orders', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (e, orderId) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        try {
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: 'rejected' });
            fetchOrders();
        } catch (err) {
            alert('Failed to cancel order.');
        }
    };

    const handleReached = async (e, orderId) => {
        e.stopPropagation();
        try {
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: 'reached' });
            fetchOrders();
        } catch (err) {
            alert('Failed to update status.');
        }
    };

    const toggleExpand = (orderId) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'incoming': return <Clock size={16} />;
            case 'accepted': return <CheckCircle2 size={16} />;
            case 'processing': return <CheckCircle2 size={16} />;
            case 'reached': return <Truck size={16} />;
            case 'completed': return <CheckCircle2 size={16} />;
            case 'rejected': return <XCircle size={16} />;
            default: return <AlertCircle size={16} />;
        }
    };


    const getStatusStyle = (status) => {
        switch (status) {
            case 'incoming': return { color: '#6366f1', background: '#eef2ff' };
            case 'rejected': return { color: '#ef4444', background: '#fef2f2' };
            case 'completed': return { color: '#10b981', background: '#ecfdf5' };
            case 'reached': return { color: '#f59e0b', background: '#fffbeb' };
            default: return { color: '#10b981', background: '#ecfdf5' };
        }
    };

    const filteredOrders = orders.filter(order => {
        if (activeTab === 'all') return true;
        if (activeTab === 'pending') return order.status === 'incoming';
        if (activeTab === 'active') return ['accepted', 'processing', 'reached'].includes(order.status);
        if (activeTab === 'done') return ['completed', 'rejected'].includes(order.status);
        return false;
    });

    return (
        <div className="container">
            <header className="header">
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>My Orders</h1>
                <p className="text-muted">Track your recent purchases</p>
            </header>

            <div className="flex gap-4 mb-6" style={{ borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
                {[
                    { key: 'all', label: 'All', count: orders.length },
                    { key: 'pending', label: 'Pending', count: orders.filter(o => o.status === 'incoming').length },
                    { key: 'active', label: 'Active', count: orders.filter(o => ['accepted', 'processing', 'reached'].includes(o.status)).length },
                    { key: 'done', label: 'Done', count: orders.filter(o => ['completed', 'rejected'].includes(o.status)).length },
                ].map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                            padding: '1rem 0.75rem',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-muted)',
                            borderBottom: activeTab === tab.key ? '2px solid var(--primary)' : '2px solid transparent',
                            borderRadius: 0,
                            fontSize: '0.9rem'
                        }}
                    >
                        {tab.label} ({tab.count})
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="text-center py-4">Loading orders...</div>
            ) : filteredOrders.length === 0 ? (
                <div className="card text-center py-8">
                    <Package size={48} className="text-muted mb-2" style={{ opacity: 0.2 }} />
                    <p className="text-muted">No {activeTab} orders at the moment</p>
                    <button onClick={() => navigate('/')} className="btn btn-soft mt-4">Start Shopping</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                    {filteredOrders.map(order => {
                        const isExpanded = expandedOrder === order.id;
                        const statusStyle = getStatusStyle(order.status);

                        return (
                            <div key={order.id} className="card order-card" onClick={() => toggleExpand(order.id)} style={{ marginBottom: 0 }}>
                                <div className="flex justify-between items-center">
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '0.25rem' }}>{order.shopName}</h3>
                                        <div className="flex items-center gap-2">
                                            <span style={{
                                                fontSize: '0.75rem',
                                                fontWeight: '600',
                                                padding: '0.25rem 0.625rem',
                                                borderRadius: '20px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.05em',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.25rem',
                                                ...statusStyle
                                            }}>
                                                {getStatusIcon(order.status)}
                                                {order.status}
                                            </span>
                                            <span className="text-sm text-muted">ID: #{order.id}</span>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right', marginRight: '1rem' }}>
                                        <p style={{ fontWeight: '700', fontSize: '1.125rem' }}>${order.totalAmount.toFixed(2)}</p>
                                        <p className="text-sm text-muted">{order.products.length} {order.products.length === 1 ? 'item' : 'items'}</p>
                                    </div>
                                    {isExpanded ? <ChevronUp size={20} className="text-muted" /> : <ChevronDown size={20} className="text-muted" />}
                                </div>

                                {isExpanded && (
                                    <div className="order-details-expanded">
                                        <p className="text-sm font-bold uppercase tracking-wider text-muted mb-2" style={{ fontSize: '0.7rem' }}>Order Items</p>
                                        {order.products.map((product, idx) => (
                                            <div key={idx} className="flex justify-between py-2 items-center" style={{ borderBottom: idx === order.products.length - 1 ? 'none' : '1px solid var(--border)' }}>
                                                <div className="flex gap-3 items-center">
                                                    {product.imageUrl ? (
                                                        <img src={product.imageUrl} alt={product.name} style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <ShoppingBag size={14} color="var(--text-muted)" />
                                                        </div>
                                                    )}
                                                    <div className="flex gap-2">
                                                        <span className="text-sm font-bold" style={{ color: 'var(--primary)' }}>x{product.quantity || 1}</span>
                                                        <span className="text-sm">{product.name}</span>
                                                    </div>
                                                </div>
                                                <span className="text-sm font-bold">${((product.discountedPrice || product.price) * (product.quantity || 1)).toFixed(2)}</span>
                                            </div>
                                        ))}

                                        <div className="mt-4 flex justify-between items-center pt-2" style={{ borderTop: '2px solid var(--border)' }}>
                                            <div className="flex gap-3">
                                                {(order.status === 'incoming') && (
                                                    <button
                                                        onClick={(e) => handleCancelOrder(e, order.id)}
                                                        className="btn btn-outline"
                                                        style={{ color: '#ef4444', borderColor: '#fee2e2', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        Cancel Order
                                                    </button>
                                                )}
                                                {order.status === 'processing' && (
                                                    <button
                                                        onClick={(e) => handleReached(e, order.id)}
                                                        className="btn btn-primary"
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        I've Reached
                                                    </button>
                                                )}
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <span className="text-sm text-muted">Total Paid: </span>
                                                <span className="font-bold" style={{ fontSize: '1.125rem' }}>${order.totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Orders;
