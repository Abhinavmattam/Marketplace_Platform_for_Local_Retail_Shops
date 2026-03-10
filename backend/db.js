const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

async function initDb() {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            shopName TEXT,
            location TEXT, -- Removed NOT NULL
            email TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'shop',
            latitude REAL,
            longitude REAL,
            address TEXT
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            name TEXT NOT NULL,
            companyName TEXT,
            price REAL NOT NULL,
            discountedPrice REAL,
            imageUrl TEXT,
            FOREIGN KEY (userId) REFERENCES users (id)
        )
    `);

    // Migrations
    try { await db.exec('ALTER TABLE users ADD COLUMN latitude REAL'); } catch (e) { }
    try { await db.exec('ALTER TABLE users ADD COLUMN longitude REAL'); } catch (e) { }
    try { await db.exec('ALTER TABLE users ADD COLUMN address TEXT'); } catch (e) { }
    try { await db.exec('ALTER TABLE users ALTER COLUMN location TEXT'); } catch (e) { } // SQLite doesn't support ALTER COLUMN easily, but we'll try or just handle in code

    await db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            customerId INTEGER,
            customerName TEXT NOT NULL,
            customerAddress TEXT,
            latitude REAL,
            longitude REAL,
            products TEXT NOT NULL,
            totalAmount REAL NOT NULL,
            status TEXT DEFAULT 'incoming',
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userId) REFERENCES users (id),
            FOREIGN KEY (customerId) REFERENCES users (id)
        )
    `);

    // Migration: add customerAddress column if it doesn't exist
    try { await db.exec('ALTER TABLE orders ADD COLUMN customerAddress TEXT'); } catch (e) { }
    try { await db.exec('ALTER TABLE orders ADD COLUMN latitude REAL'); } catch (e) { }
    try { await db.exec('ALTER TABLE orders ADD COLUMN longitude REAL'); } catch (e) { }

    return db;
}

module.exports = { initDb };
