const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.all("SELECT id, customerName, customerAddress, latitude, longitude, status FROM orders ORDER BY id DESC LIMIT 10", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Latest Orders:");
        console.table(rows);
    }
    db.close();
});
