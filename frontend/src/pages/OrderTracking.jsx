import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, CheckCircle, Clock, Truck, ChevronRight, MapPin } from 'lucide-react';
import MapViewModal from '../components/MapViewModal';

const OrderTracking = () => {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('incoming');
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isMapOpen, setIsMapOpen] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders');
            // Normalise PostgreSQL types:
            //  - totalAmount is NUMERIC → comes as string → coerce to float
            //  - products is JSONB → should be array, but guard anyway
            const normalised = (res.data || []).map(order => ({
                ...order,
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

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status });
            fetchOrders();
        } catch (err) {
            console.error('Error updating status', err);
        }
    };

    const filteredOrders = orders.filter(order => {
        if (activeTab === 'incoming') return order.status === 'incoming';
        if (activeTab === 'accepted') return ['accepted', 'processing', 'reached', 'completed'].includes(order.status);
        return true;
    });

    const removeOrder = async (id) => {
        if (!window.confirm('Are you sure you want to remove this order from your view?')) return;
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status: 'archived' });
            fetchOrders();
        } catch (err) {
            console.error('Error removing order', err);
            alert('Failed to remove order.');
        }
    };

    const openMap = (order) => {
        setSelectedOrder(order);
        setIsMapOpen(true);
    };

    return (
        <div>
            {isMapOpen && selectedOrder && (
                <MapViewModal
                    isOpen={isMapOpen}
                    onClose={() => setIsMapOpen(false)}
                    lat={selectedOrder.latitude}
                    lng={selectedOrder.longitude}
                    address={selectedOrder.customerAddress}
                />
            )}
            <header className="mb-4">
                <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Order Tracking</h1>
                <p style={{ color: 'var(--text-muted)' }}>Manage your customer orders and delivery status.</p>
            </header>

            <div className="flex gap-4 mb-4" style={{ borderBottom: '1px solid var(--border)' }}>
                <button
                    className={`btn ${activeTab === 'incoming' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'incoming' ? '2px solid var(--primary)' : 'none' }}
                    onClick={() => setActiveTab('incoming')}
                >
                    Incoming Orders ({orders.filter(o => o.status === 'incoming').length})
                </button>
                <button
                    className={`btn ${activeTab === 'accepted' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'accepted' ? '2px solid var(--primary)' : 'none' }}
                    onClick={() => setActiveTab('accepted')}
                >
                    Accepted & Processing ({orders.filter(o => o.status !== 'incoming').length})
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div className="card">Loading orders...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                        <Package size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>No {activeTab} orders at the moment.</p>
                    </div>
                ) : filteredOrders.map((order) => (
                    <div key={order.id} className="card">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Order ID</div>
                                <div style={{ fontWeight: '700' }}>#{order.id.toString().padStart(5, '0')}</div>
                            </div>
                            <div style={{
                                background: order.status === 'incoming' ? '#fef3c7' :
                                    order.status === 'reached' ? '#fffbeb' : '#d1fae5',
                                color: order.status === 'incoming' ? '#92400e' :
                                    order.status === 'reached' ? '#f59e0b' : '#065f46',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '20px',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                border: order.status === 'reached' ? '1px solid #f59e0b' : 'none'
                            }}>
                                {order.status.toUpperCase()}
                            </div>
                        </div>

                        <div className="flex justify-between items-center" style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.1rem', color: 'var(--text-muted)' }}>Customer:</div>
                                <div style={{ fontWeight: '700' }}>{order.customerName}</div>
                            </div>
                            <button
                                onClick={() => openMap(order)}
                                className="btn btn-soft"
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                                    padding: '0.5rem 0.8rem', borderRadius: '10px',
                                    fontSize: '0.8rem', fontWeight: '700',
                                    background: 'var(--primary)', color: 'white', border: 'none'
                                }}
                            >
                                <MapPin size={16} /> View Location
                            </button>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Products:</div>
                            <ul style={{ listStyle: 'none', fontSize: '0.875rem' }}>
                                {order.products.map((p, i) => (
                                    <li key={i} className="flex justify-between mb-1">
                                        <span>{p.quantity}x {p.name}</span>
                                        <span style={{ fontWeight: '600' }}>${(p.price * p.quantity).toFixed(2)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex justify-between items-center pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Amount</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary)' }}>${Number(order.totalAmount).toFixed(2)}</div>
                            </div>
                            {order.status === 'incoming' ? (
                                <div className="flex gap-2">
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => updateStatus(order.id, 'accepted')}
                                    >
                                        Accept Order
                                    </button>
                                    <button
                                        className="btn btn-outline"
                                        style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                        onClick={() => updateStatus(order.id, 'rejected')}
                                    >
                                        Reject
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    {order.status === 'accepted' && (
                                        <button
                                            className="btn btn-outline"
                                            style={{ padding: '0.5rem 0.75rem' }}
                                            onClick={() => updateStatus(order.id, 'processing')}
                                        >
                                            Next Step: Processing <ChevronRight size={16} />
                                        </button>
                                    )}
                                    {order.status === 'processing' && (
                                        <button
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem 0.75rem' }}
                                            onClick={() => updateStatus(order.id, 'completed')}
                                        >
                                            Mark Completed <ChevronRight size={16} />
                                        </button>
                                    )}
                                    {order.status === 'reached' && (
                                        <button
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem 0.75rem' }}
                                            onClick={() => updateStatus(order.id, 'completed')}
                                        >
                                            Mark Completed <ChevronRight size={16} />
                                        </button>
                                    )}
                                    {order.status === 'completed' && (
                                        <button
                                            className="btn btn-soft"
                                            style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}
                                            onClick={() => removeOrder(order.id)}
                                        >
                                            Archive
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderTracking;
