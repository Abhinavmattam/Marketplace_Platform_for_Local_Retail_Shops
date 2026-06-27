/**
 * server.js — Marketplace Platform Backend
 * Database: PostgreSQL (Supabase) via pg.Pool
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { pool, initDb } = require('./db');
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

// ─── File Upload ──────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// ─── Middleware ───────────────────────────────────────────────────────────────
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
/**
 * Geocode a human-readable address string using Nominatim.
 */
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

/**
 * Validate that a value is a finite number (or null/undefined).
 */
const parseOptionalFloat = (val) => {
    if (val === null || val === undefined || val === '') return null;
    const n = parseFloat(val);
    return isFinite(n) ? n : null;
};

// ─── Auth Routes ──────────────────────────────────────────────────────────────

// POST /api/auth/signup
app.post('/api/auth/signup', async (req, res) => {
    console.log('[Signup] Received request:', JSON.stringify(req.body));
    const { name, shopName, location, email, username, password, role, addressFields } = req.body;

    // Input validation
    if (
        !name || typeof name !== 'string' || name.trim() === '' ||
        !email || typeof email !== 'string' || !email.includes('@') ||
        !username || typeof username !== 'string' || username.trim() === '' ||
        !password || typeof password !== 'string' || password.length < 6
    ) {
        console.warn('[Signup] Validation failed: Missing or invalid required fields');
        return res.status(400).json({ message: 'Required fields missing or invalid: name, email, username, password (min 6 chars)' });
    }

    if (
        !location && !addressFields &&
        !(req.body.latitude != null && req.body.longitude != null)
    ) {
        return res.status(400).json({ message: 'Address is required' });
    }

    let latitude = null, longitude = null, address = location || '';

    const parsedLat = parseOptionalFloat(req.body.latitude);
    const parsedLng = parseOptionalFloat(req.body.longitude);
    const hasMapCoords = parsedLat !== null && parsedLng !== null;
    console.log(`[Signup] hasMapCoords=${hasMapCoords}, lat=${req.body.latitude}, lng=${req.body.longitude}`);

    if (hasMapCoords) {
        latitude = parsedLat;
        longitude = parsedLng;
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
        const { road, area, city, state, country, pincode } = addressFields;
        const parts = [road, area, city, state, country].filter(p => p && p.trim());
        address = parts.join(', ');
        if (pincode) address += ` - ${pincode}`;

        console.log(`[Signup] Geocoding address: "${address}"`);
        const coords = await geocodeAddress(address);
        if (coords) {
            latitude = coords.lat;
            longitude = coords.lon;
        } else {
            const fallback = [area, city, state, country].filter(p => p && p.trim()).join(', ');
            console.log(`[Signup] Fallback geocode: "${fallback}"`);
            const fCoords = await geocodeAddress(fallback);
            if (fCoords) {
                latitude = fCoords.lat;
                longitude = fCoords.lon;
            } else {
                console.warn('[Signup] Geocoding failed');
                return res.status(400).json({ message: 'Could not find location for this address. Please try simplifying it or use the map picker.' });
            }
        }
    }

    try {
        const hashed = await bcrypt.hash(password, 10);
        console.log('[Signup] Inserting user into DB...');
        await pool.query(
            `INSERT INTO users (name, "shopName", location, email, username, password, role, latitude, longitude, address)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
                name.trim(),
                shopName || null,
                location || '',
                email.trim().toLowerCase(),
                username.trim(),
                hashed,
                role || 'shop',
                latitude,
                longitude,
                address
            ]
        );
        console.log('[Signup] User created successfully');
        res.status(201).json({ message: 'Account created successfully' });
    } catch (e) {
        console.error(`[Signup] DB Error: ${e.message}`);
        if (e.code === '23505') {
            // PostgreSQL unique violation
            let msg = 'User already exists.';
            if (e.constraint && e.constraint.includes('email')) msg = 'Email already exists.';
            if (e.constraint && e.constraint.includes('username')) msg = 'Username already exists.';
            return res.status(400).json({ message: msg });
        }
        res.status(500).json({ message: 'Internal server error during registration.' });
    }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
        return res.status(400).json({ message: 'Identifier and password are required' });
    }
    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 OR email = $1',
            [identifier]
        );
        const user = result.rows[0];
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ message: 'Invalid username or password' });
        }
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
        res.json({ token, user: { ...user, password: '***' } });
    } catch (e) {
        console.error('[Login] Error:', e.message);
        res.status(500).json({ message: 'Login error' });
    }
});

// ─── Shop Routes ──────────────────────────────────────────────────────────────

// GET /api/shops/nearby?lat=&lng=
app.get('/api/shops/nearby', authenticateToken, async (req, res) => {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: 'Coordinates missing' });

    const userLat = parseOptionalFloat(lat);
    const userLng = parseOptionalFloat(lng);
    if (userLat === null || userLng === null) {
        return res.status(400).json({ message: 'Invalid coordinates' });
    }

    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE role = 'shop' AND latitude IS NOT NULL AND longitude IS NOT NULL"
        );
        const calcDist = (l1, n1, l2, n2) => {
            const R = 6371;
            const dL = (l2 - l1) * Math.PI / 180;
            const dN = (n2 - n1) * Math.PI / 180;
            const a = Math.sin(dL / 2) ** 2 + Math.cos(l1 * Math.PI / 180) * Math.cos(l2 * Math.PI / 180) * Math.sin(dN / 2) ** 2;
            return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };
        const nearby = result.rows
            .map(s => ({ ...s, distance: calcDist(userLat, userLng, s.latitude, s.longitude) }))
            .filter(s => s.distance < 15)
            .sort((a, b) => a.distance - b.distance);
        res.json(nearby);
    } catch (e) {
        console.error('[NearbyShops] Error:', e.message);
        res.status(500).json({ message: 'Distance calculation error' });
    }
});

// GET /api/shops
app.get('/api/shops', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM users WHERE role = 'shop'");
        res.json(result.rows);
    } catch (e) {
        console.error('[Shops] Error:', e.message);
        res.status(500).json({ message: 'Error fetching shops' });
    }
});

// ─── Product Routes ───────────────────────────────────────────────────────────

// GET /api/products — shopkeeper's own products
app.get('/api/products', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products WHERE "userId" = $1', [req.user.id]);
        res.json(result.rows);
    } catch (e) {
        console.error('[Products] Error:', e.message);
        res.status(500).json({ message: 'Error fetching products' });
    }
});

// GET /api/shops/:id/products — customer view of a specific shop's products
app.get('/api/shops/:id/products', authenticateToken, async (req, res) => {
    try {
        const shopId = parseInt(req.params.id, 10);
        if (!Number.isInteger(shopId) || shopId < 1) {
            return res.status(400).json({ message: 'Invalid shop ID' });
        }
        const result = await pool.query('SELECT * FROM products WHERE "userId" = $1', [shopId]);
        res.json(result.rows);
    } catch (e) {
        console.error('[ShopProducts] Error:', e.message);
        res.status(500).json({ message: 'Error fetching shop products' });
    }
});

// POST /api/upload — image upload
app.post('/api/upload', authenticateToken, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err || !req.file) return res.status(400).json({ message: 'Upload failed' });
        res.json({ imageUrl: `http://localhost:${PORT}/uploads/${req.file.filename}` });
    });
});

// POST /api/products — add product (shopkeeper)
app.post('/api/products', authenticateToken, async (req, res) => {
    const { name, price, companyName, discountedPrice, imageUrl } = req.body;

    // Input validation
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ message: 'Product name is required' });
    }
    const parsedPrice = parseOptionalFloat(price);
    if (parsedPrice === null || parsedPrice < 0) {
        return res.status(400).json({ message: 'Valid price is required' });
    }
    const parsedDiscounted = parseOptionalFloat(discountedPrice);

    try {
        const result = await pool.query(
            `INSERT INTO products ("userId", name, "companyName", price, "discountedPrice", "imageUrl")
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [req.user.id, name.trim(), companyName || null, parsedPrice, parsedDiscounted, imageUrl || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (e) {
        console.error('[AddProduct] Error:', e.message);
        res.status(500).json({ message: 'Error adding product' });
    }
});

// ─── Order Routes ─────────────────────────────────────────────────────────────

// GET /api/orders
app.get('/api/orders', authenticateToken, async (req, res) => {
    try {
        let result;
        if (req.user.role === 'customer') {
            result = await pool.query(
                `SELECT
                    o.id,
                    o."userId"          AS "userId",
                    o."customerId"      AS "customerId",
                    o."customerName"    AS "customerName",
                    o."customerAddress" AS "customerAddress",
                    o.latitude,
                    o.longitude,
                    o.products,
                    o."totalAmount"::float AS "totalAmount",
                    o.status,
                    o."createdAt"       AS "createdAt",
                    u."shopName"        AS "shopName"
                 FROM orders o
                 JOIN users u ON o."userId" = u.id
                 WHERE o."customerId" = $1
                 ORDER BY o."createdAt" DESC`,
                [req.user.id]
            );
        } else {
            result = await pool.query(
                `SELECT o.*
                 FROM orders o
                 WHERE o."userId" = $1
                 ORDER BY o."createdAt" DESC`,
                [req.user.id]
            );
        }
        // products column is already JSONB — no need to parse
        res.json(result.rows);
    } catch (e) {
        console.error('[GetOrders] Error:', e.message);
        res.status(500).json({ message: 'Error fetching orders' });
    }
});

// POST /api/orders — place an order (uses a transaction)
app.post('/api/orders', authenticateToken, async (req, res) => {
    const { userId, products, totalAmount } = req.body;

    // Input validation
    if (!userId || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ message: 'userId and products array are required' });
    }
    const parsedTotal = parseOptionalFloat(totalAmount);
    if (parsedTotal === null || parsedTotal < 0) {
        return res.status(400).json({ message: 'Valid totalAmount is required' });
    }
    const shopId = parseInt(userId, 10);
    if (!Number.isInteger(shopId) || shopId < 1) {
        return res.status(400).json({ message: 'Invalid userId' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const customerResult = await client.query(
            'SELECT name, address, location, latitude, longitude FROM users WHERE id = $1',
            [req.user.id]
        );
        if (customerResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Customer not found' });
        }
        const c = customerResult.rows[0];
        const customerAddress = c.address || c.location || null;

        const orderResult = await client.query(
            `INSERT INTO orders ("userId", "customerId", "customerName", "customerAddress", latitude, longitude, products, "totalAmount", status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id`,
            [
                shopId,
                req.user.id,
                c.name,
                customerAddress,
                c.latitude,
                c.longitude,
                JSON.stringify(products),  // stored as JSONB
                parsedTotal,
                'incoming'
            ]
        );

        await client.query('COMMIT');
        res.status(201).json({ id: orderResult.rows[0].id });
    } catch (e) {
        await client.query('ROLLBACK');
        console.error('[PlaceOrder] Error (rolled back):', e.message);
        res.status(500).json({ message: 'Error placing order' });
    } finally {
        client.release();
    }
});

// PUT /api/orders/:id/status — update order status (shopkeeper)
app.put('/api/orders/:id/status', authenticateToken, async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['incoming', 'accepted', 'processing', 'reached', 'completed', 'rejected', 'archived'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
    }
    const orderId = parseInt(req.params.id, 10);
    if (!Number.isInteger(orderId) || orderId < 1) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }
    try {
        await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, orderId]);
        res.json({ message: 'Updated' });
    } catch (e) {
        console.error('[UpdateOrderStatus] Error:', e.message);
        res.status(500).json({ message: 'Error updating order' });
    }
});

// ─── Bootstrap ────────────────────────────────────────────────────────────────
initDb()
    .then(() => {
        app.listen(PORT, () => console.log(`[Server] Running on port ${PORT}`));
    })
    .catch((err) => {
        console.error('[Server] Failed to initialise DB — exiting.', err.message);
        process.exit(1);
    });
