import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, CheckCircle, Truck, ChevronRight, MapPin, XCircle, RefreshCw } from 'lucide-react';
import MapViewModal from '../components/MapViewModal';

/**
 * Order Status Flow:
 *  incoming  → [Shopkeeper: Accept]    → accepted
 *  accepted  → [Shopkeeper: Dispatch]  → processing
 *  processing → [Customer: Reached]    → reached
 *  reached   → [Shopkeeper: Complete]  → completed
 *
 *  incoming  → [Shopkeeper: Reject]    → rejected
 *  completed → [Shopkeeper: Archive]   → archived  (hidden from list)
 */

const STATUS_CONFIG = {
    incoming:   { label: 'Incoming',   bg: '#fef3c7', color: '#92400e' },
    accepted:   { label: 'Accepted',   bg: '#dbeafe', color: '#1e40af' },
    processing: { label: 'Dispatched', bg: '#fce7f3', color: '#9d174d' },
    reached:    { label: 'Arrived',    bg: '#d1fae5', color: '#065f46', pulse: true },
    completed:  { label: 'Completed',  bg: '#d1fae5', color: '#065f46' },
    rejected:   { label: 'Rejected',   bg: '#fee2e2', color: '#991b1b' },
    archived:   { label: 'Archived',   bg: '#f3f4f6', color: '#6b7280' },
};

const OrderTracking = () => {
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('incoming');
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [lastRefresh, setLastRefresh] = useState(null);

    useEffect(() => {
        fetchOrders();
        // Auto-poll every 8 seconds so "reached" status from customer appears quickly
        const interval = setInterval(fetchOrders, 8000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders');
            const normalised = (res.data || []).map(order => ({
                ...order,
                totalAmount: parseFloat(order.totalAmount) || 0,
                products: typeof order.products === 'string'
                    ? JSON.parse(order.products)
                    : (Array.isArray(order.products) ? order.products : [])
            }));
            setOrders(normalised);
            setLastRefresh(new Date());
        } catch (err) {
            console.error('Error fetching orders', err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        setActionLoading(id + '_' + status);
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status });
            await fetchOrders();
        } catch (err) {
            console.error('Error updating status', err);
            alert('Failed to update order status. Please try again.');
        } finally {
            setActionLoading(null);
        }
    };

    const removeOrder = async (id) => {
        if (!window.confirm('Archive this completed order?')) return;
        await updateStatus(id, 'archived');
    };

    const openMap = (order) => {
        setSelectedOrder(order);
        setIsMapOpen(true);
    };

    // Tab filters — exclude archived from all views
    const visibleOrders = orders.filter(o => o.status !== 'archived');
    const filteredOrders = visibleOrders.filter(order => {
        if (activeTab === 'incoming') return order.status === 'incoming';
        if (activeTab === 'active')   return ['accepted', 'processing', 'reached'].includes(order.status);
        if (activeTab === 'done')     return ['completed', 'rejected'].includes(order.status);
        return false;
    });

    const tabCounts = {
        incoming: visibleOrders.filter(o => o.status === 'incoming').length,
        active:   visibleOrders.filter(o => ['accepted', 'processing', 'reached'].includes(o.status)).length,
        done:     visibleOrders.filter(o => ['completed', 'rejected'].includes(o.status)).length,
    };

    // Check if any order is in "reached" state — needs shopkeeper action
    const reachedCount = visibleOrders.filter(o => o.status === 'reached').length;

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

            <header className="mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Order Tracking</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Manage customer orders and delivery status.
                        {lastRefresh && (
                            <span style={{ marginLeft: '0.5rem', opacity: 0.6 }}>
                                Updated {lastRefresh.toLocaleTimeString()}
                            </span>
                        )}
                    </p>
                </div>
                <button
                    onClick={fetchOrders}
                    style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}
                >
                    <RefreshCw size={14} /> Refresh
                </button>
            </header>

            {/* Alert banner when customer has arrived */}
            {reachedCount > 0 && (
                <div style={{
                    marginBottom: '1rem',
                    padding: '0.875rem 1rem',
                    background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
                    border: '1.5px solid #10b981',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <span style={{ fontSize: '1.25rem' }}>🎉</span>
                    <div>
                        <div style={{ fontWeight: '700', color: '#065f46' }}>
                            {reachedCount} customer{reachedCount > 1 ? 's have' : ' has'} arrived to pick up their order!
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#047857' }}>
                            Go to "Active Orders" tab and click "Mark Completed" to finish.
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-4" style={{ borderBottom: '1px solid var(--border)' }}>
                {[
                    { key: 'incoming', label: 'Incoming Orders',    count: tabCounts.incoming },
                    { key: 'active',   label: 'Active Orders',      count: tabCounts.active },
                    { key: 'done',     label: 'Completed / Rejected', count: tabCounts.done },
                ].map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                            padding: '0.75rem 1rem',
                            fontWeight: '600',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            whiteSpace: 'nowrap',
                            color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-muted)',
                            borderBottom: activeTab === tab.key ? '2px solid var(--primary)' : '2px solid transparent',
                            borderRadius: 0,
                            position: 'relative'
                        }}
                    >
                        {tab.label} ({tab.count})
                        {tab.key === 'active' && reachedCount > 0 && (
                            <span style={{
                                position: 'absolute', top: '6px', right: '2px',
                                width: '8px', height: '8px', borderRadius: '50%',
                                background: '#10b981'
                            }} />
                        )}
                    </button>
                ))}
            </div>

            {/* Order cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div className="card">Loading orders...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                        <Package size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                        <p>No {activeTab} orders at the moment.</p>
                    </div>
                ) : filteredOrders.map((order) => {
                    const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.incoming;
                    const isUpdating = actionLoading && actionLoading.startsWith(order.id + '_');

                    return (
                        <div key={order.id} className="card" style={{ border: order.status === 'reached' ? '2px solid #10b981' : undefined }}>

                            {/* Order header */}
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <div style={{ fontSize: '0.7rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Order ID
                                    </div>
                                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>
                                        #{order.id.toString().padStart(5, '0')}
                                    </div>
                                </div>
                                <span style={{
                                    background: cfg.bg,
                                    color: cfg.color,
                                    padding: '0.3rem 0.75rem',
                                    borderRadius: '20px',
                                    fontSize: '0.72rem',
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {cfg.label}
                                </span>
                            </div>

                            {/* "Customer arrived" highlight for reached status */}
                            {order.status === 'reached' && (
                                <div style={{
                                    marginBottom: '0.75rem',
                                    padding: '0.6rem 0.875rem',
                                    background: '#d1fae5',
                                    borderRadius: '8px',
                                    fontSize: '0.8rem',
                                    fontWeight: '600',
                                    color: '#065f46',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}>
                                    ✅ Customer has arrived — ready to complete!
                                </div>
                            )}

                            {/* Customer + location */}
                            <div className="flex justify-between items-center" style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                                <div>
                                    <div style={{ fontSize: '0.72rem', fontWeight: '600', marginBottom: '0.1rem', color: 'var(--text-muted)' }}>Customer:</div>
                                    <div style={{ fontWeight: '700' }}>{order.customerName}</div>
                                </div>
                                <button
                                    onClick={() => openMap(order)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                                        padding: '0.45rem 0.8rem', borderRadius: '8px',
                                        fontSize: '0.78rem', fontWeight: '700',
                                        background: 'var(--primary)', color: 'white',
                                        border: 'none', cursor: 'pointer'
                                    }}
                                >
                                    <MapPin size={14} /> View Location
                                </button>
                            </div>

                            {/* Products */}
                            <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>Products:</div>
                                <ul style={{ listStyle: 'none', fontSize: '0.875rem', margin: 0, padding: 0 }}>
                                    {order.products.map((p, i) => (
                                        <li key={i} className="flex justify-between mb-1">
                                            <span>{p.quantity || 1}x {p.name}</span>
                                            <span style={{ fontWeight: '600' }}>₹{((p.discountedPrice || p.price) * (p.quantity || 1)).toFixed(2)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Footer — total + action buttons */}
                            <div className="flex justify-between items-center pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                                <div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>
                                        ₹{order.totalAmount.toFixed(2)}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    {/* INCOMING: Accept or Reject */}
                                    {order.status === 'incoming' && (
                                        <>
                                            <button
                                                className="btn btn-primary"
                                                disabled={isUpdating}
                                                onClick={() => updateStatus(order.id, 'accepted')}
                                                style={{ padding: '0.5rem 0.9rem', fontSize: '0.875rem' }}
                                            >
                                                {isUpdating ? '...' : 'Accept'}
                                            </button>
                                            <button
                                                className="btn btn-outline"
                                                disabled={isUpdating}
                                                onClick={() => updateStatus(order.id, 'rejected')}
                                                style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem', color: '#ef4444', borderColor: '#fca5a5' }}
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}

                                    {/* ACCEPTED: Dispatch to customer */}
                                    {order.status === 'accepted' && (
                                        <button
                                            className="btn btn-outline"
                                            disabled={isUpdating}
                                            onClick={() => updateStatus(order.id, 'processing')}
                                            style={{ padding: '0.5rem 0.9rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                        >
                                            {isUpdating ? '...' : (
                                                <><Truck size={15} /> Next Step: Processing <ChevronRight size={14} /></>
                                            )}
                                        </button>
                                    )}

                                    {/* PROCESSING: Waiting for customer to arrive — show waiting state */}
                                    {order.status === 'processing' && (
                                        <span style={{
                                            fontSize: '0.8rem',
                                            color: '#9d174d',
                                            fontWeight: '600',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.4rem',
                                            background: '#fce7f3',
                                            padding: '0.4rem 0.75rem',
                                            borderRadius: '8px'
                                        }}>
                                            <Truck size={14} /> Waiting for customer to arrive...
                                        </span>
                                    )}

                                    {/* REACHED: Customer arrived — mark completed */}
                                    {order.status === 'reached' && (
                                        <button
                                            className="btn btn-primary"
                                            disabled={isUpdating}
                                            onClick={() => updateStatus(order.id, 'completed')}
                                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', background: '#10b981', border: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                                        >
                                            {isUpdating ? '...' : (
                                                <><CheckCircle size={15} /> Mark Completed</>
                                            )}
                                        </button>
                                    )}

                                    {/* COMPLETED: Archive */}
                                    {order.status === 'completed' && (
                                        <button
                                            className="btn btn-soft"
                                            disabled={isUpdating}
                                            onClick={() => removeOrder(order.id)}
                                            style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
                                        >
                                            Archive
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default OrderTracking;
