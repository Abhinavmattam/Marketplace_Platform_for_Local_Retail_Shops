const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');
const fs = require('fs');

db.all("SELECT id, name, shopName, location, role FROM users", (err, rows) => {
    if (err) {
        fs.writeFileSync('db_dump.txt', err.message);
    } else {
        let output = '--- Current Users in DB ---\n';
        rows.forEach(row => {
            output += `ID: ${row.id} | Name: "${row.name}" | Shop: "${row.shopName}" | Loc: "${row.location}" | Role: "${row.role}"\n`;
        });
        fs.writeFileSync('db_dump.txt', output);
    }
    db.close();
});
