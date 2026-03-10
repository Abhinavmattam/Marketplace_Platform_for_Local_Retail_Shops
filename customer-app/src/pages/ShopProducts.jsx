import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus, Check, ShoppingCart, ShoppingBag } from 'lucide-react';

const ShopProducts = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedItems, setSelectedItems] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [shopRes, prodRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/shops'), // Fetching all to find the specific one for now
                    axios.get(`http://localhost:5000/api/shops/${id}/products`)
                ]);
                const currentShop = shopRes.data.find(s => s.id === parseInt(id));
                setShop(currentShop);
                setProducts(prodRes.data);
            } catch (err) {
                console.error('Error fetching shop data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const updateQuantity = (product, delta) => {
        const existingItem = selectedItems.find(item => item.id === product.id);
        if (existingItem) {
            const newQuantity = existingItem.quantity + delta;
            if (newQuantity <= 0) {
                setSelectedItems(selectedItems.filter(item => item.id !== product.id));
            } else {
                setSelectedItems(selectedItems.map(item =>
                    item.id === product.id ? { ...item, quantity: newQuantity } : item
                ));
            }
        } else if (delta > 0) {
            setSelectedItems([...selectedItems, { ...product, quantity: 1 }]);
        }
    };

    const totalAmount = selectedItems.reduce((sum, item) => sum + ((item.discountedPrice || item.price) * item.quantity), 0);

    const handlePlaceOrder = async () => {
        if (selectedItems.length === 0) return;
        try {
            await axios.post('http://localhost:5000/api/orders', {
                userId: shop.id,
                products: selectedItems,
                totalAmount
            });
            navigate('/orders');
        } catch (err) {
            alert('Failed to place order. Please try again.');
        }
    };

    if (loading) return <div className="container">Loading products...</div>;

    return (
        <div className="container" style={{ paddingBottom: '120px' }}>
            <header className="header flex items-center gap-4">
                <button onClick={() => navigate('/')} className="btn-outline" style={{ padding: '0.6rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: '700', lineHeight: 1.2 }}>{shop?.shopName}</h1>
                    <p className="text-sm text-muted">{shop?.location}</p>
                </div>
            </header>

            <div className="flex justify-between items-center mb-4">
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Products</h3>
                <span className="text-sm text-muted">{products.length} Items</span>
            </div>

            {products.length === 0 ? (
                <p className="text-muted text-center" style={{ marginTop: '3rem' }}>No products available in this shop yet.</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                    {products.map(product => {
                        const selectedItem = selectedItems.find(item => item.id === product.id);
                        const quantity = selectedItem ? selectedItem.quantity : 0;

                        return (
                            <div key={product.id} className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                                <div className="flex justify-between items-center">
                                    <div className="flex gap-4 items-center">
                                        {/* Product Image */}
                                        {product.imageUrl ? (
                                            <img src={product.imageUrl} alt={product.name} style={{ width: '64px', height: '64px', borderRadius: '12px', objectFit: 'cover' }} />
                                        ) : (
                                            <div className="shop-icon" style={{ borderRadius: '12px', width: '64px', height: '64px' }}>
                                                <ShoppingBag size={24} />
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm text-muted mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                {product.companyName || 'Generic'}
                                            </p>
                                            <h4 style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{product.name}</h4>
                                            <div className="flex items-center gap-2">
                                                {product.discountedPrice ? (
                                                    <>
                                                        <span style={{ fontWeight: '700', color: 'var(--primary)' }}>${product.discountedPrice}</span>
                                                        <span style={{ fontSize: '0.875rem', textDecoration: 'line-through', color: '#94a3b8' }}>${product.price}</span>
                                                    </>
                                                ) : (
                                                    <span style={{ fontWeight: '700' }}>${product.price}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {/* Quantity Selector (appears beside Add button when selected) */}
                                        {quantity > 0 && (
                                            <div className="flex items-center" style={{ background: '#f1f5f9', borderRadius: '12px', padding: '0.25rem' }}>
                                                <button
                                                    onClick={() => updateQuantity(product, -1)}
                                                    className="btn-soft"
                                                    style={{ padding: '0.4rem', borderRadius: '10px', display: 'flex' }}
                                                >
                                                    <span style={{ fontWeight: '700', fontSize: '1.2rem', lineHeight: 1 }}>-</span>
                                                </button>
                                                <span style={{ minWidth: '32px', textAlign: 'center', fontWeight: '700' }}>{quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(product, 1)}
                                                    className="btn-soft"
                                                    style={{ padding: '0.4rem', borderRadius: '10px', display: 'flex' }}
                                                >
                                                    <Plus size={18} />
                                                </button>
                                            </div>
                                        )}

                                        {/* Main Add/Check Button */}
                                        <button
                                            onClick={() => quantity > 0 ? updateQuantity(product, -quantity) : updateQuantity(product, 1)}
                                            className={`btn ${quantity > 0 ? 'btn-soft' : 'btn-outline'}`}
                                            style={{ padding: '0.5rem', borderRadius: '10px', minWidth: '44px' }}
                                        >
                                            {quantity > 0 ? <Check size={20} /> : <Plus size={20} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {selectedItems.length > 0 && (
                <div className="bottom-bar">
                    <button onClick={handlePlaceOrder} className="btn btn-primary" style={{ justifyContent: 'space-between', padding: '1rem 1.5rem' }}>
                        <div className="flex items-center gap-3">
                            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.6rem', borderRadius: '8px', fontSize: '0.875rem' }}>
                                {selectedItems.length}
                            </span>
                            <span>Place Order</span>
                        </div>
                        <span style={{ fontWeight: '700' }}>${totalAmount.toFixed(2)}</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ShopProducts;
