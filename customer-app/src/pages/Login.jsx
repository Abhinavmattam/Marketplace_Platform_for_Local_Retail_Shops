import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LogIn, ArrowRight } from 'lucide-react';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ identifier: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', formData);
            if (res.data.user.role !== 'customer') {
                setError('Only customer accounts can log in here.');
                setLoading(false);
                return;
            }
            login(res.data.user, res.data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="header" style={{ textAlign: 'center' }}>
                <div className="shop-icon" style={{ margin: '0 auto 1.5rem' }}>
                    <LogIn size={32} />
                </div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '0.5rem' }}>Welcome Back</h1>
                <p className="text-muted">Log in to your customer account.</p>
            </div>

            {error && (
                <div style={{ background: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="card">
                    <div className="form-group">
                        <label>Username or Email</label>
                        <input type="text" name="identifier" className="form-control" required onChange={handleChange} placeholder="Enter your credentials" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Password</label>
                        <input type="password" name="password" className="form-control" required onChange={handleChange} placeholder="••••••••" />
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', gap: '0.5rem' }} disabled={loading}>
                    {loading ? 'Logging in...' : 'Log In'} {!loading && <ArrowRight size={20} />}
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>
                Don't have an account? <Link to="/signup" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Sign Up</Link>
            </p>
        </div>
    );
};

export default Login;
