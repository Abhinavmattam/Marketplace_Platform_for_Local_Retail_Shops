const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

(async () => {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    console.log("--- Orders ---");
    const orders = await db.all('SELECT * FROM orders');
    console.log(orders);

    console.log("\n--- Users (Customers) ---");
    // Get unique customerIds from orders
    const customerIds = [...new Set(orders.map(o => o.customerId))];
    if (customerIds.length > 0) {
        const placeholders = customerIds.map(() => '?').join(',');
        const users = await db.all(`SELECT id, name, role, address, location FROM users WHERE id IN (${placeholders})`, customerIds);
        console.log(users);
    } else {
        console.log("No customers found in orders.");
    }

    console.log("\n--- Testing Query ---");
    // Simulate the query used in server.js
    const shopUser = await db.get('SELECT id FROM users WHERE role = "shop" LIMIT 1');
    if (shopUser) {
        console.log(`Simulating for Shop ID: ${shopUser.id}`);
        const sql = 'SELECT o.id, o.customerId, u.address as customerAddress, u.location FROM orders o LEFT JOIN users u ON o.customerId = u.id WHERE o.userId = ?';
        const result = await db.all(sql, [shopUser.id]);
        console.log(result);
    } else {
        console.log("No shop user found.");
    }
})();
