const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');
const fs = require('fs');

async function dump() {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM users", (err, users) => {
            if (err) return reject(err);
            db.all("SELECT * FROM products", (err, products) => {
                if (err) return reject(err);

                let output = '=== USERS ===\n';
                users.forEach(u => output += JSON.stringify(u) + '\n');
                output += '\n=== PRODUCTS ===\n';
                products.forEach(p => output += JSON.stringify(p) + '\n');

                fs.writeFileSync('full_dump.txt', output);
                resolve();
            });
        });
    });
}

dump().then(() => {
    console.log('Dump complete');
    db.close();
}).catch(console.error);
