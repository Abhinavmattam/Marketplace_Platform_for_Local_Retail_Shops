const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
    console.log('--- Cleaning Up Test Data ---');

    // Delete test users
    db.run("DELETE FROM users WHERE username LIKE 'alice_%' OR username LIKE 'bob_%'", function (err) {
        if (err) console.error(err.message);
        console.log(`Deleted ${this.changes} test users.`);
    });

    // Delete test orders (since Bob and Alice are gone)
    db.run("DELETE FROM orders WHERE customerName = 'Alice Customer' OR customerName = 'Bob Shopkeeper' OR shopName = 'Bob Store'", function (err) {
        if (err) console.error(err.message);
        console.log(`Deleted ${this.changes} test orders.`);
    });

    // Delete test products (for Bob Store)
    // We don't have shopId strictly here without a query, but we can delete products not linked to real users if needed.
    // However, cleaning users is usually enough for 'Nearby Shops' list which filters by role='shop'.
});

db.close();
