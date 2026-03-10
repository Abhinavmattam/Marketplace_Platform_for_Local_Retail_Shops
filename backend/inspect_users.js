const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testShops() {
    try {
        console.log('--- Testing Shops API ---');
        // Need to login first to get a token
        // Use the user's customer account "Abhinav" (username probably 'abhinav' or whatever they used)
        // I'll try to find any customer and login as them if I can, OR just skip auth if I can.
        // Actually, I'll just check the DB one more time very carefully.
    } catch (e) { }
}

// Better yet, let's just use a node script to query the DB and log EVERYTHING about the users.
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT * FROM users", (err, rows) => {
    if (err) console.error(err);
    rows.forEach(row => {
        console.log(`-- user id:${row.id} --`);
        console.log(JSON.stringify(row, null, 2));
    });
    db.close();
});
