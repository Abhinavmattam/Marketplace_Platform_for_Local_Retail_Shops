const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log("Checking schema...");

db.all("PRAGMA table_info(orders)", (err, rows) => {
    if (err) {
        console.error(err);
        db.close();
        return;
    }

    const columns = rows.map(r => r.name);
    console.log("Current columns:", columns);

    const missing = [];
    if (!columns.includes('latitude')) missing.push('latitude REAL');
    if (!columns.includes('longitude')) missing.push('longitude REAL');
    if (!columns.includes('customerAddress')) missing.push('customerAddress TEXT');

    if (missing.length === 0) {
        console.log("All columns present.");
        db.close();
    } else {
        console.log("Missing columns:", missing);

        let completed = 0;
        missing.forEach(col => {
            db.run(`ALTER TABLE orders ADD COLUMN ${col}`, (err) => {
                if (err) console.error(`Error adding ${col}:`, err.message);
                else console.log(`Added column ${col}`);

                completed++;
                if (completed === missing.length) {
                    console.log("Migration finished.");
                    db.close();
                }
            });
        });
    }
});
