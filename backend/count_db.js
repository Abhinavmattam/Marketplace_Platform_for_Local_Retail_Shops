const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    console.log(`Total Users: ${row.count}`);
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        console.log(`Total Products: ${row.count}`);
        db.close();
    });
});
