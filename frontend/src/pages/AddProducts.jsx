import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PackagePlus, Edit2, Trash2, Search, X } from 'lucide-react';

const AddProducts = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', companyName: '', price: '', discountedPrice: '', imageUrl: '' });
    const [imageFile, setImageFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/products');
            setProducts(res.data);
        } catch (err) {
            console.error('Error fetching products', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            let currentImageUrl = formData.imageUrl;

            // Upload image if a new one is selected
            if (imageFile) {
                const token = localStorage.getItem('token');
                const uploadData = new FormData();
                uploadData.append('image', imageFile);
                const uploadRes = await axios.post('http://localhost:5000/api/upload', uploadData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                        // Don't set Content-Type manually, let axios handle the boundary
                    }
                });
                currentImageUrl = uploadRes.data.imageUrl;
            }

            const payload = { ...formData, imageUrl: currentImageUrl };

            if (editingId) {
                await axios.put(`http://localhost:5000/api/products/${editingId}`, payload);
            } else {
                await axios.post('http://localhost:5000/api/products', payload);
            }
            setFormData({ name: '', companyName: '', price: '', discountedPrice: '', imageUrl: '' });
            setImageFile(null);
            setEditingId(null);
            fetchProducts();
        } catch (err) {
            console.error('Error saving product', err);
            const errorMsg = err.response?.data?.message || err.message || 'Unknown error';
            alert(`Failed to save product/upload image: ${errorMsg}`);
        } finally {
            setUploading(false);
        }
    };

    const handleEdit = (product) => {
        setFormData({
            name: product.name,
            companyName: product.companyName || '',
            price: product.price,
            discountedPrice: product.discountedPrice || '',
            imageUrl: product.imageUrl || ''
        });
        setEditingId(product.id);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/products/${id}`);
            fetchProducts();
        } catch (err) {
            console.error('Error deleting product', err);
        }
    };

    return (
        <div>
            <header className="mb-4">
                <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Product Management</h1>
                <p style={{ color: 'var(--text-muted)' }}>Add and manage your shop's inventory.</p>
            </header>

            <div className="card mb-4" style={{ maxWidth: '600px' }}>
                <h3 style={{ marginBottom: '1.5rem', fontWeight: '600' }}>
                    {editingId ? 'Edit Product' : 'Add New Product'}
                </h3>
                <form onSubmit={handleSubmit} className="flex gap-4" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: '2 1 200px', marginBottom: 0 }}>
                        <label>Product Name</label>
                        <input type="text" name="name" className="form-control" value={formData.name} required onChange={handleChange} placeholder="e.g. Wireless Mouse" />
                    </div>
                    <div className="form-group" style={{ flex: '1 1 150px', marginBottom: 0 }}>
                        <label>Company Name</label>
                        <input type="text" name="companyName" className="form-control" value={formData.companyName} onChange={handleChange} placeholder="e.g. Logitech" />
                    </div>
                    <div className="form-group" style={{ flex: '1 1 100px', marginBottom: 0 }}>
                        <label>Actual Price</label>
                        <input type="number" name="price" className="form-control" value={formData.price} required onChange={handleChange} placeholder="0.00" step="0.01" />
                    </div>
                    <div className="form-group" style={{ flex: '1 1 100px', marginBottom: 0 }}>
                        <label>Discount Price</label>
                        <input type="number" name="discountedPrice" className="form-control" value={formData.discountedPrice} onChange={handleChange} placeholder="Optional" step="0.01" />
                    </div>
                    <div className="form-group" style={{ flex: '2 1 200px', marginBottom: 0 }}>
                        <label>Product Image</label>
                        <input
                            type="file"
                            name="image"
                            className="form-control"
                            onChange={handleFileChange}
                            style={{ padding: '0.35rem' }}
                        />
                        {imageFile && <p style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.25rem' }}>Selected: {imageFile.name}</p>}
                    </div>
                    <div style={{ flex: '1 1 150px' }}>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={uploading}>
                            {uploading ? 'Processing...' : (editingId ? 'Update Product' : 'Add Product')}
                        </button>
                    </div>
                    {editingId && (
                        <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setImageFile(null); setFormData({ name: '', companyName: '', price: '', discountedPrice: '', imageUrl: '' }); }}>
                            <X size={18} />
                        </button>
                    )}
                </form>
            </div>

            <div className="card">
                <div className="flex justify-between items-center mb-4">
                    <h3 style={{ fontWeight: '600' }}>Inventory List</h3>
                    <div className="flex items-center gap-2" style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.5rem 1rem', background: 'var(--bg-main)' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input type="text" placeholder="Search products..." style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.875rem' }} />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--bg-main)' }}>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Product Name</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Company</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Actual Price</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Discounted</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Loading products...</td></tr>
                            ) : products.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No products found. Add your first product above!</td></tr>
                            ) : products.map((product) => (
                                <tr key={product.id} style={{ borderBottom: '1px solid var(--bg-main)' }}>
                                    <td style={{ padding: '1rem', fontWeight: '500' }}>
                                        <div className="flex items-center gap-3">
                                            {product.imageUrl ? (
                                                <img src={product.imageUrl} alt={product.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <PackagePlus size={20} color="var(--text-muted)" />
                                                </div>
                                            )}
                                            {product.name}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{product.companyName || '-'}</td>
                                    <td style={{ padding: '1rem' }}>${Number(product.price).toFixed(2)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {product.discountedPrice ? (
                                            <span style={{ color: '#10b981', fontWeight: '600' }}>${Number(product.discountedPrice).toFixed(2)}</span>
                                        ) : '-'}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <button onClick={() => handleEdit(product)} className="btn btn-outline" style={{ padding: '0.5rem', marginRight: '0.5rem' }}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(product.id)} className="btn btn-outline" style={{ padding: '0.5rem', color: '#ef4444' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AddProducts;
