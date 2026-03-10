import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, PackagePlus, ListChecks, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Home', path: '/', icon: Home },
        { name: 'Add Products', path: '/add-products', icon: PackagePlus },
        { name: 'Order Tracking', path: '/orders', icon: ListChecks },
        { name: 'Profile', path: '/profile', icon: User },
    ];

    return (
        <aside className="sidebar">
            <div className="flex items-center gap-4 mb-4" style={{ padding: '0 0.5rem' }}>
                <div style={{ background: 'var(--primary)', color: 'white', padding: '8px', borderRadius: '8px' }}>
                    <LayoutDashboard size={24} />
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>ShopKeep</h2>
            </div>

            <nav style={{ flex: 1, marginTop: '2rem' }}>
                <ul style={{ listStyle: 'none' }}>
                    {navItems.map((item) => (
                        <li key={item.path} style={{ marginBottom: '0.5rem' }}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `flex items-center gap-4 btn btn-outline`}
                                style={({ isActive }) => ({
                                    justifyContent: 'flex-start',
                                    backgroundColor: isActive ? 'var(--bg-main)' : 'transparent',
                                    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                                    borderColor: isActive ? 'var(--primary)' : 'transparent',
                                    width: '100%',
                                    padding: '0.75rem 1rem',
                                })}
                            >
                                <item.icon size={20} />
                                <span>{item.name}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <div className="flex items-center gap-4 mb-4">
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.shopName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-4 btn btn-outline"
                    style={{ width: '100%', justifyContent: 'flex-start', color: '#ef4444' }}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
