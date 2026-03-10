import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Package, User } from 'lucide-react';

const Navbar = () => {
    return (
        <nav className="nav-container">
            <div className="nav-content">
                <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <Home size={24} />
                    <span>Home</span>
                </NavLink>
                <NavLink to="/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <Package size={24} />
                    <span>Orders</span>
                </NavLink>
                <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <User size={24} />
                    <span>Profile</span>
                </NavLink>
            </div>
        </nav>
    );
};

export default Navbar;
