import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, MapPin } from 'lucide-react';
import MapPicker from '../components/MapPicker';

const Signup = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        shopName: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        addressFields: {
            road: '',
            area: '',
            city: '',
            state: '',
            country: 'India',
            pincode: ''
        }
    });
    const [pickedLocation, setPickedLocation] = useState(null); // { lat, lng, address }
    const [showMap, setShowMap] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleMapConfirm = ({ lat, lng, address }) => {
        setPickedLocation({ lat, lng, address });
        setShowMap(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }
        setLoading(true);
        try {
            const payload = { ...formData };
            if (pickedLocation) {
                payload.latitude = pickedLocation.lat;
                payload.longitude = pickedLocation.lng;
                payload.pickedAddress = pickedLocation.address;
            }
            await signup(payload);
            navigate('/login');
        } catch (err) {
            const serverMessage = err.response?.data?.message;
            setError(serverMessage || 'Error creating account. Please check your internet and try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            {showMap && (
                <MapPicker
                    onConfirm={handleMapConfirm}
                    onClose={() => setShowMap(false)}
                />
            )}

            <div className="card" style={{ width: '100%', maxWidth: '480px' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '12px', borderRadius: '12px', display: 'inline-flex', marginBottom: '1rem' }}>
                        <LayoutDashboard size={32} />
                    </div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Create Shop Account</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Get started with ShopKeep today</p>
                </div>

                {error && <div style={{ color: '#ef4444', background: '#fee2e2', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Owner Name</label>
                        <input type="text" name="name" className="form-control" required onChange={handleChange} placeholder="Enter your full name" />
                    </div>
                    <div className="form-group">
                        <label>Shop Name</label>
                        <input type="text" name="shopName" className="form-control" required onChange={handleChange} />
                    </div>

                    {/* Address Section */}
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.875rem', margin: 0 }}>Shop Address</label>
                            <button
                                type="button"
                                onClick={() => setShowMap(true)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                                    padding: '0.4rem 0.85rem', borderRadius: '8px',
                                    background: pickedLocation ? '#d1fae5' : 'var(--primary)',
                                    color: pickedLocation ? '#065f46' : 'white',
                                    border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <MapPin size={14} />
                                {pickedLocation ? '✓ Location Picked' : 'Pick on Map'}
                            </button>
                        </div>

                        {pickedLocation && (
                            <div style={{
                                background: '#f0fdf4', border: '1px solid #86efac',
                                borderRadius: '10px', padding: '0.65rem 0.875rem',
                                fontSize: '0.8rem', color: '#166534', marginBottom: '0.75rem',
                                display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                            }}>
                                <MapPin size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontWeight: '600' }}>Map location selected</div>
                                    <div style={{ opacity: 0.85, marginTop: '0.15rem' }}>{pickedLocation.address}</div>
                                    <div style={{ opacity: 0.7, marginTop: '0.1rem', fontSize: '0.75rem' }}>
                                        {pickedLocation.lat.toFixed(5)}, {pickedLocation.lng.toFixed(5)}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Road / House No. {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.road" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Flat 101" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Area / Locality {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.area" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Madhapur" />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Village / City {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.city" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Hyderabad" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>State {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.state" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Telangana" />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Country</label>
                                <input type="text" name="addressFields.country" className="form-control" onChange={handleChange} defaultValue="India" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Pin Code {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.pincode" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. 500081" />
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Shop Email (Gmail)</label>
                        <input type="email" name="email" className="form-control" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Username</label>
                        <input type="text" name="username" className="form-control" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" name="password" className="form-control" required onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Re-enter Password</label>
                        <input type="password" name="confirmPassword" className="form-control" required onChange={handleChange} />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                        {loading ? 'Registering...' : 'Create Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Log In</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
