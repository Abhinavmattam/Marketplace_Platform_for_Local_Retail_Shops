import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, ArrowRight, MapPin } from 'lucide-react';
import MapPicker from '../components/MapPicker';

const Signup = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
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
    const [pickedLocation, setPickedLocation] = useState(null);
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
        <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {showMap && (
                <MapPicker
                    onConfirm={handleMapConfirm}
                    onClose={() => setShowMap(false)}
                />
            )}

            <div className="header" style={{ textAlign: 'center' }}>
                <div className="shop-icon" style={{ margin: '0 auto 1.5rem' }}>
                    <UserPlus size={32} />
                </div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '0.5rem' }}>Join the Community</h1>
                <p className="text-muted">Create your customer account to start ordering.</p>
            </div>

            {error && (
                <div style={{ background: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="card">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" name="name" className="form-control" required onChange={handleChange} placeholder="Enter your name" />
                    </div>
                    <div className="form-group">
                        <label>Email (Gmail)</label>
                        <input type="email" name="email" className="form-control" required onChange={handleChange} placeholder="example@gmail.com" />
                    </div>

                    {/* Address Section */}
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.875rem', margin: 0 }}>Your Address</label>
                            <button
                                type="button"
                                onClick={() => setShowMap(true)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                                    padding: '0.4rem 0.85rem', borderRadius: '8px',
                                    background: pickedLocation ? '#d1fae5' : 'var(--primary)',
                                    color: pickedLocation ? '#065f46' : 'white',
                                    border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600',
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

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Road / House No. {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.road" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Flat 101" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Area / Locality {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.area" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Madhapur" />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>Village / City {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.city" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Hyderabad" />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>State {!pickedLocation && <span style={{ color: '#ef4444' }}>*</span>}</label>
                                <input type="text" name="addressFields.state" className="form-control" required={!pickedLocation} onChange={handleChange} placeholder="e.g. Telangana" />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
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
                        <label>Username</label>
                        <input type="text" name="username" className="form-control" required onChange={handleChange} placeholder="Choose a username" />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" name="password" className="form-control" required onChange={handleChange} placeholder="••••••••" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Re-enter Password</label>
                        <input type="password" name="confirmPassword" className="form-control" required onChange={handleChange} placeholder="••••••••" />
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', gap: '0.5rem' }} disabled={loading}>
                    {loading ? 'Registering...' : (<>Create Account <ArrowRight size={20} /></>)}
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Log In</Link>
            </p>
        </div>
    );
};

export default Signup;
