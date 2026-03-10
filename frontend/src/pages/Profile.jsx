import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Mail, ShoppingBag, LogOut } from 'lucide-react';
import MapViewModal from '../components/MapViewModal';

const Profile = () => {
    const { user, logout } = useAuth();
    const [isMapOpen, setIsMapOpen] = useState(false);

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <MapViewModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                lat={user?.latitude}
                lng={user?.longitude}
                address={user?.address || user?.location}
            />
            <header className="mb-4">
                <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Shop Profile</h1>
                <p style={{ color: 'var(--text-muted)' }}>Manage your shop information and account settings.</p>
            </header>

            <div className="card mb-4">
                <div className="flex items-center gap-6" style={{ marginBottom: '2rem' }}>
                    <div style={{ width: 100, height: 100, borderRadius: '24px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.4)' }}>
                        {user?.shopName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{user?.shopName}</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Shopkeeper since {new Date().getFullYear()}</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    <div className="flex items-center gap-4" style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px' }}>
                        <div style={{ color: 'var(--primary)' }}><MapPin size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Shop Address</div>
                            <div style={{ fontWeight: '500', wordBreak: 'break-word' }}>{user?.address || user?.location}</div>
                            {(user?.latitude && user?.longitude) && (
                                <button
                                    onClick={() => setIsMapOpen(true)}
                                    className="btn-plain text-primary flex items-center gap-1"
                                    style={{ fontSize: '0.8rem', fontWeight: '700', padding: 0, color: 'var(--primary)', marginTop: '0.5rem', border: 'none', background: 'none', cursor: 'pointer' }}
                                >
                                    <MapPin size={14} /> View on Map
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-4" style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px' }}>
                        <div style={{ color: 'var(--primary)' }}><Mail size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Email Address</div>
                            <div style={{ fontWeight: '500' }}>{user?.email}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4" style={{ padding: '1rem', background: 'var(--bg-main)', borderRadius: '12px' }}>
                        <div style={{ color: 'var(--primary)' }}><User size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Username</div>
                            <div style={{ fontWeight: '500' }}>@{user?.username}</div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary">Edit Shop Details</button>
                    <button className="btn btn-outline" style={{ color: '#ef4444' }} onClick={logout}>
                        <LogOut size={18} style={{ marginRight: '0.5rem' }} /> Logout
                    </button>
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: '1rem', fontWeight: '600' }}>Performance Snapshot</h3>
                <div className="flex justify-between items-center" style={{ padding: '1rem', background: '#fef3c7', borderRadius: '12px', color: '#92400e' }}>
                    <div className="flex items-center gap-3">
                        <ShoppingBag size={20} />
                        <span style={{ fontWeight: '600' }}>Total Products Listed</span>
                    </div>
                    <span style={{ fontSize: '1.25rem', fontWeight: '700' }}>24</span>
                </div>
            </div>
        </div>
    );
};

export default Profile;
