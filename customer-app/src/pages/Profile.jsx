import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, MapPin, LogOut, Package, ChevronRight } from 'lucide-react';
import MapViewModal from '../components/MapViewModal';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMapOpen, setIsMapOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="container" style={{ paddingBottom: '5rem' }}>
            <MapViewModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                lat={user?.latitude}
                lng={user?.longitude}
                address={user?.address || user?.location}
            />
            <header className="header">
                <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>My Profile</h1>
                <p className="text-muted">Personal account information</p>
            </header>

            <div className="card text-center" style={{ padding: '2.5rem 1.5rem' }}>
                <div style={{
                    width: '96px',
                    height: '96px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem',
                    boxShadow: '0 0 0 6px white, 0 0 20px rgba(99, 102, 241, 0.1)'
                }}>
                    <User size={48} />
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>{user.name}</h2>
                <p className="text-muted" style={{ fontWeight: '500' }}>@{user.username}</p>
            </div>

            <div className="card" style={{ padding: '0.5rem' }}>
                <div className="flex items-center gap-4 p-4" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="shop-icon" style={{ width: '40px', height: '40px', background: '#f8fafc', color: 'var(--text-muted)' }}>
                        <Mail size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <p className="text-sm text-muted">Email Address</p>
                        <p style={{ fontWeight: '600' }}>{user.email}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 p-4" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="shop-icon" style={{ width: '40px', height: '40px', background: '#f8fafc', color: 'var(--text-muted)' }}>
                        <MapPin size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <p className="text-sm text-muted">Delivery Address</p>
                        <p style={{ fontWeight: '600' }}>{user.address || user.location}</p>
                        {(user.latitude && user.longitude) && (
                            <button
                                onClick={() => setIsMapOpen(true)}
                                className="btn-plain text-primary mt-2 flex items-center gap-1"
                                style={{ fontSize: '0.8rem', fontWeight: '700', padding: 0, color: 'var(--primary)' }}
                            >
                                <MapPin size={14} /> View on Map
                            </button>
                        )}
                    </div>
                </div>

                <div
                    className="flex items-center gap-4 p-4"
                    onClick={() => navigate('/orders')}
                    style={{ cursor: 'pointer' }}
                >
                    <div className="shop-icon" style={{ width: '40px', height: '40px', background: '#f8fafc', color: 'var(--text-muted)' }}>
                        <Package size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <p className="text-sm text-muted">Order History</p>
                        <p style={{ fontWeight: '600' }}>View past purchases</p>
                    </div>
                    <ChevronRight size={20} className="text-muted" />
                </div>
            </div>

            <button onClick={handleLogout} className="btn btn-outline w-full" style={{ color: '#ef4444', borderColor: '#fee2e2', gap: '0.75rem', marginTop: '1rem', padding: '1rem' }}>
                <LogOut size={20} /> Logout Account
            </button>
        </div>
    );
};

export default Profile;
