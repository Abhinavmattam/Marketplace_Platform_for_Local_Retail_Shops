const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

(async () => {
    const db = await open({ filename: path.join(__dirname, 'database.sqlite'), driver: sqlite3.Database });

    // Backfill customerAddress for existing orders from users table
    const result = await db.run(
        `UPDATE orders SET customerAddress = (
            SELECT CASE 
                WHEN u.address IS NOT NULL AND u.address != '' THEN u.address 
                WHEN u.location IS NOT NULL AND u.location != '' THEN u.location 
                ELSE NULL 
            END
            FROM users u WHERE u.id = orders.customerId
        ) WHERE customerAddress IS NULL`
    );
    console.log('Updated rows:', result.changes);

    // Verify
    const orders = await db.all('SELECT id, customerName, customerAddress FROM orders LIMIT 10');
    console.log('Orders after backfill:', JSON.stringify(orders, null, 2));
})();
