const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

db.all('SELECT id, name, role, latitude, longitude, address FROM users', (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log('--- USER DUMP ---');
        rows.forEach(r => {
            console.log(`ID: ${r.id}, Name: ${r.name}, Role: ${r.role}`);
            console.log(`Coords: ${r.latitude}, ${r.longitude}`);
            console.log(`Address: ${r.address}`);
            console.log('-----------------');
        });
    }
    db.close();
});
