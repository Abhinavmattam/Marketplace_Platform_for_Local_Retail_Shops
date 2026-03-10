const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT id, name, shopName, location, role FROM users", (err, rows) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('--- Current Users in DB ---');
        console.table(rows);
    }
    db.close();
});
