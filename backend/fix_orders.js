const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Starting order coordinate backfill...');

// Get all orders that have null coordinates
db.all('SELECT id, customerId FROM orders WHERE latitude IS NULL OR longitude IS NULL', (err, orders) => {
    if (err) {
        console.error('Error fetching orders:', err);
        return db.close();
    }

    if (orders.length === 0) {
        console.log('No orders need updating.');
        return db.close();
    }

    console.log(`Found ${orders.length} orders lacking coordinates.`);

    let completed = 0;
    orders.forEach(order => {
        // Find the customer's coordinates
        db.get('SELECT latitude, longitude, address FROM users WHERE id = ?', [order.customerId], (err, user) => {
            if (err) {
                console.error(`Error fetching user ${order.customerId}:`, err);
                completed++;
                if (completed === orders.length) db.close();
                return;
            }

            if (user && user.latitude && user.longitude) {
                // Update the order with the user's coordinates and fresh address
                db.run(
                    'UPDATE orders SET latitude = ?, longitude = ?, customerAddress = ? WHERE id = ?',
                    [user.latitude, user.longitude, user.address || null, order.id],
                    (err) => {
                        if (err) console.error(`Error updating order ${order.id}:`, err);
                        else console.log(`✓ Updated order #${order.id} with coords (${user.latitude}, ${user.longitude})`);

                        completed++;
                        if (completed === orders.length) {
                            console.log('Backfill complete!');
                            db.close();
                        }
                    }
                );
            } else {
                console.log(`- Order #${order.id}: Customer ${order.customerId} does not have coordinates. Skipping.`);
                completed++;
                if (completed === orders.length) {
                    console.log('Backfill complete!');
                    db.close();
                }
            }
        });
    });
});
