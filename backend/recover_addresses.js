const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const axios = require('axios');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Starting address recovery...');

async function reverseGeocode(lat, lon) {
    try {
        const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`, {
            headers: { 'User-Agent': 'StartupApp/1.0' }
        });
        if (response.data && response.data.display_name) {
            return response.data.display_name;
        }
    } catch (error) {
        console.error(`Geocoding error for ${lat}, ${lon}:`, error.message);
    }
    return null;
}

db.all('SELECT id, latitude, longitude, address FROM users WHERE latitude IS NOT NULL AND longitude IS NOT NULL', async (err, users) => {
    if (err) return console.error(err);

    for (const user of users) {
        // If the address is the bad hardcoded one, or if they have map coords, refresh it
        console.log(`Processing User #${user.id} at (${user.latitude}, ${user.longitude})`);

        // Add artificial delay to respect Nominatim limits (1 request/sec)
        await new Promise(resolve => setTimeout(resolve, 1500));

        const realAddress = await reverseGeocode(user.latitude, user.longitude);
        if (realAddress) {
            console.log(`User ${user.id} -> Found real address: ${realAddress.substring(0, 50)}...`);

            // Update User
            await new Promise((resolve, reject) => {
                db.run('UPDATE users SET address = ? WHERE id = ?', [realAddress, user.id], (err) => {
                    if (err) reject(err); else resolve();
                });
            });

            // Update Orders
            await new Promise((resolve, reject) => {
                db.run('UPDATE orders SET customerAddress = ? WHERE customerId = ?', [realAddress, user.id], (err) => {
                    if (err) reject(err); else resolve();
                });
            });
        }
    }

    console.log('Address recovery complete!');
    db.close();
});
