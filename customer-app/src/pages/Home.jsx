import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, MapPin, Search, ChevronRight } from 'lucide-react';

const Home = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [shops, setShops] = useState([]);
    const [nearbyShops, setNearbyShops] = useState([]);
    const [otherShops, setOtherShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [locationError, setLocationError] = useState('');

    useEffect(() => {
        const fetchNearbyShops = async (lat, lng) => {
            try {
                const res = await axios.get(`http://localhost:5000/api/shops/nearby?lat=${lat}&lng=${lng}`);
                setNearbyShops(res.data);

                // Fetch all shops to show "Other Shops" as fallback or secondary list
                const allRes = await axios.get('http://localhost:5000/api/shops');
                const nearbyIds = new Set(res.data.map(s => s.id));
                setOtherShops(allRes.data.filter(s => !nearbyIds.has(s.id)));
            } catch (err) {
                console.error('Error fetching nearby shops', err);
                // Fallback to all shops if nearby fetch fails
                const allRes = await axios.get('http://localhost:5000/api/shops');
                setOtherShops(allRes.data);
            } finally {
                setLoading(false);
            }
        };

        const getCoordinatesAndFetch = () => {
            if (user && user.latitude && user.longitude) {
                fetchNearbyShops(user.latitude, user.longitude);
            } else {
                // If user location is not available, fetch all shops as "other shops"
                // and set loading to false.
                const fetchAllShops = async () => {
                    try {
                        const allRes = await axios.get('http://localhost:5000/api/shops');
                        setOtherShops(allRes.data);
                    } catch (err) {
                        console.error('Error fetching all shops as fallback', err);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchAllShops();
                setLocationError("Your location is not available. Showing all shops.");
            }
        };

        getCoordinatesAndFetch();
    }, [user]);

    const filteredNearby = nearbyShops.filter(shop =>
        (shop.shopName || shop.name).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredOther = otherShops.filter(shop =>
        (shop.shopName || shop.name).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container">
            <header className="header flex justify-between items-center">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Hello, {user.name.split(' ')[0]}!</h1>
                    <div className="flex items-center gap-2 text-sm text-muted">
                        <MapPin size={14} />
                        <span>{user.address || user.location}</span>
                    </div>
                </div>
                <div className="shop-icon" style={{ width: '44px', height: '44px' }}>
                    <ShoppingBag size={20} />
                </div>
            </header>

            <div className="card" style={{ padding: '0.75rem 1.25rem', border: 'none', background: '#f1f5f9' }}>
                <div className="flex items-center gap-3">
                    <Search size={20} className="text-muted" />
                    <input
                        type="text"
                        placeholder="Search shops..."
                        className="form-control"
                        style={{ background: 'transparent', border: 'none', padding: '0.5rem 0' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <section style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Nearby Shops (within 15km)</h3>
                {locationError && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem' }}>{locationError}</p>}
                {loading ? (
                    <p className="text-muted">Finding shops nearby...</p>
                ) : filteredNearby.length > 0 ? (
                    filteredNearby.map(shop => (
                        <div key={shop.id} className="card shop-card" onClick={() => navigate(`/shop/${shop.id}`)} style={{ cursor: 'pointer' }}>
                            <div className="shop-icon">
                                <ShoppingBag size={24} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ fontWeight: '600', marginBottom: '0.125rem' }}>{shop.shopName}</h4>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        color: 'var(--primary)',
                                        background: 'var(--primary-light)',
                                        padding: '2px 8px',
                                        borderRadius: '12px'
                                    }}>
                                        {shop.distance.toFixed(1)} km away
                                    </span>
                                </div>
                                <p className="text-sm text-muted">{shop.address || shop.location}</p>
                            </div>
                            <ChevronRight size={20} className="text-muted" />
                        </div>
                    ))
                ) : (
                    <p className="text-muted text-sm">No shops found within 15 km of your location.</p>
                )}
            </section>

            {filteredOther.length > 0 && (
                <section>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Other Shops</h3>
                    {filteredOther.map(shop => (
                        <div key={shop.id} className="card shop-card" onClick={() => navigate(`/shop/${shop.id}`)} style={{ cursor: 'pointer', opacity: 0.8 }}>
                            <div className="shop-icon" style={{ background: '#f8fafc' }}>
                                <ShoppingBag size={24} color="#94a3b8" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ fontWeight: '600', marginBottom: '0.125rem' }}>{shop.shopName}</h4>
                                <p className="text-sm text-muted">{shop.address || shop.location}</p>
                            </div>
                            <ChevronRight size={20} className="text-muted" />
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
};

export default Home;
