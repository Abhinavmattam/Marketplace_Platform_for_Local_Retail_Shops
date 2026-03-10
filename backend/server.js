const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { initDb } = require('./db');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key-123';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });
let db;

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Missing token' });
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
};

const geocodeAddress = async (address) => {
    try {
        console.log(`[Geocoding] Searching for: "${address}"`);
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
        const response = await axios.get(url, {
            headers: { 'User-Agent': 'ShopKeepApp/1.0' },
            timeout: 5000
        });
        if (response.data && response.data.length > 0) {
            const result = { lat: parseFloat(response.data[0].lat), lon: parseFloat(response.data[0].lon) };
            console.log(`[Geocoding] Success: ${result.lat}, ${result.lon}`);
            return result;
        }
        console.log(`[Geocoding] No results for: "${address}"`);
        return null;
    } catch (e) {
        console.error(`[Geocoding] Error: ${e.message}`);
        return null;
    }
};

app.post('/api/auth/signup', async (req, res) => {
    console.log('[Signup] Received request:', JSON.stringify(req.body));
    const { name, shopName, location, email, username, password, role, addressFields } = req.body;

    if (!name || (!location && !addressFields && !(req.body.latitude != null && req.body.longitude != null)) || !email || !username || !password) {
        console.warn('[Signup] Validation failed: Missing required fields');
        return res.status(400).json({ message: 'Required fields missing: name, email, username, password, and address' });
    }

    let latitude = null, longitude = null, address = location || '';

    // Check for map-picked coordinates (may arrive as strings from JSON)
    const parsedLat = parseFloat(req.body.latitude);
    const parsedLng = parseFloat(req.body.longitude);
    const hasMapCoords = !isNaN(parsedLat) && !isNaN(parsedLng) && req.body.latitude != null && req.body.longitude != null;
    console.log(`[Signup] hasMapCoords=${hasMapCoords}, lat=${req.body.latitude}, lng=${req.body.longitude}`);

    if (hasMapCoords) {
        // Map location picked — use coordinates directly, NO geocoding
        latitude = parseFloat(req.body.latitude);
        longitude = parseFloat(req.body.longitude);
        // Build display address from manual fields (for storage/display only)
        if (req.body.pickedAddress) {
            address = req.body.pickedAddress;
        } else if (addressFields) {
            const { road, area, city, state, country, pincode } = addressFields;
            const parts = [road, area, city, state, country].filter(p => p && p.trim());
            address = parts.join(', ');
            if (pincode) address += ` - ${pincode}`;
        }
        console.log(`[Signup] Map-picked coords used: ${latitude}, ${longitude}. Address: "${address}"`);
    } else if (addressFields) {
        // No map coords — geocode the manual address
        const { road, area, city, state, country, pincode } = addressFields;
        const parts = [road, area, city, state, country].filter(p => p && p.trim());
        address = parts.join(', ');
        if (pincode) address += ` - ${pincode}`;

        console.log(`[Signup] Geocoding address: "${address}"`);
        const coords = await geocodeAddress(address);
        if (coords) {
            latitude = coords.lat; longitude = coords.lon;
        } else {
            const fallback = [area, city, state, country].filter(p => p && p.trim()).join(', ');
            console.log(`[Signup] Fallback geocode: "${fallback}"`);
            const fCoords = await geocodeAddress(fallback);
            if (fCoords) {
                latitude = fCoords.lat; longitude = fCoords.lon;
            } else {
                console.warn('[Signup] Geocoding failed');
                return res.status(400).json({ message: 'Could not find location for this address. Please try simplifying it or use the map picker.' });
            }
        }
    }

    try {
        const hashed = await bcrypt.hash(password, 10);
        console.log('[Signup] Inserting user into DB...');
        await db.run('INSERT INTO users (name, shopName, location, email, username, password, role, latitude, longitude, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, shopName || null, location || '', email, username, hashed, role || 'shop', latitude, longitude, address]);
        console.log('[Signup] User created successfully');
        res.status(201).json({ message: 'Account created successfully' });
    } catch (e) {
        console.error(`[Signup] DB Error: ${e.message}`);
        if (e.message.includes('UNIQUE constraint failed')) {
            let msg = 'User already exists.';
            if (e.message.includes('users.email')) msg = 'Email already exists.';
            if (e.message.includes('users.username')) msg = 'Username already exists.';
            return res.status(400).json({ message: msg });
        }
        res.status(500).json({ message: 'Internal server error during registration.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { identifier, password } = req.body;
    try {
        const user = await db.get('SELECT * FROM users WHERE username = ? OR email = ?', [identifier, identifier]);
        if (!user || !(await bcrypt.compare(password, user.password))) return res.status(400).json({ message: 'Invalid username or password' });
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
        res.json({ token, user: { ...user, password: '***' } });
    } catch (e) { res.status(500).json({ message: 'Login error' }); }
});

app.get('/api/shops/nearby', authenticateToken, async (req, res) => {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: 'Coordinates missing' });
    try {
        const shops = await db.all('SELECT * FROM users WHERE role = "shop" AND latitude IS NOT NULL');
        const calcDist = (l1, n1, l2, n2) => {
            const R = 6371, dL = (l2 - l1) * Math.PI / 180, dN = (n2 - n1) * Math.PI / 180;
            const a = Math.sin(dL / 2) ** 2 + Math.cos(l1 * Math.PI / 180) * Math.cos(l2 * Math.PI / 180) * Math.sin(dN / 2) ** 2;
            return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };
        const nearby = shops.map(s => ({ ...s, distance: calcDist(parseFloat(lat), parseFloat(lng), s.latitude, s.longitude) })).filter(s => s.distance < 15).sort((a, b) => a.distance - b.distance);
        res.json(nearby);
    } catch (e) { res.status(500).json({ message: 'Distance calculation error' }); }
});

app.get('/api/shops', authenticateToken, async (req, res) => { try { res.json(await db.all('SELECT * FROM users WHERE role = "shop"')); } catch (e) { res.status(500).json({ message: 'Error fetching shops' }); } });

// Shopkeeper: Get own products
app.get('/api/products', authenticateToken, async (req, res) => { try { res.json(await db.all('SELECT * FROM products WHERE userId = ?', [req.user.id])); } catch (e) { res.status(500).json({ message: 'Error fetching products' }); } });

// Customer: Get products for a specific shop
app.get('/api/shops/:id/products', authenticateToken, async (req, res) => {
    try {
        const products = await db.all('SELECT * FROM products WHERE userId = ?', [req.params.id]);
        res.json(products);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching shop products' });
    }
});

app.post('/api/upload', authenticateToken, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err || !req.file) return res.status(400).json({ message: 'Upload failed' });
        res.json({ imageUrl: `http://localhost:5000/uploads/${req.file.filename}` });
    });
});
app.post('/api/products', authenticateToken, async (req, res) => {
    const { name, price, companyName, discountedPrice, imageUrl } = req.body;
    try {
        const r = await db.run('INSERT INTO products (userId, name, companyName, price, discountedPrice, imageUrl) VALUES (?, ?, ?, ?, ?, ?)', [req.user.id, name, companyName, price, discountedPrice, imageUrl]);
        res.status(201).json(await db.get('SELECT * FROM products WHERE id = ?', [r.lastID]));
    } catch (e) { res.status(500).json({ message: 'Error adding product' }); }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        let sql = req.user.role === 'customer'
            ? 'SELECT o.*, u.shopName FROM orders o JOIN users u ON o.userId = u.id WHERE o.customerId = ?'
            : 'SELECT o.* FROM orders o WHERE o.userId = ?';
        res.json((await db.all(sql + ' ORDER BY o.createdAt DESC', [req.user.id])).map(o => ({ ...o, products: JSON.parse(o.products) })));
    } catch (e) { res.status(500).json({ message: 'Error fetching orders' }); }
});

app.post('/api/orders', authenticateToken, async (req, res) => {
    const { userId, products, totalAmount } = req.body;
    try {
        const c = await db.get('SELECT name, address, location, latitude, longitude FROM users WHERE id = ?', [req.user.id]);
        const customerAddress = c.address || c.location || null;
        const r = await db.run(
            'INSERT INTO orders (userId, customerId, customerName, customerAddress, latitude, longitude, products, totalAmount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, req.user.id, c.name, customerAddress, c.latitude, c.longitude, JSON.stringify(products), totalAmount, 'incoming']
        );
        res.status(201).json({ id: r.lastID });
    } catch (e) { res.status(500).json({ message: 'Error placing order' }); }
});

app.put('/api/orders/:id/status', authenticateToken, async (req, res) => { try { await db.run('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]); res.json({ message: 'Updated' }); } catch (e) { res.status(500).json({ message: 'Error updating order' }); } });

initDb().then(d => { db = d; app.listen(PORT, () => console.log(`[Server] Running on port ${PORT}`)); });
