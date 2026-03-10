const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

db.all('SELECT * FROM users', (err, rows) => {
    if (err) {
        console.error('Error fetching users:', err.message);
    } else {
        console.log('Users in database:');
        rows.forEach(row => {
            // Delete password before logging
            const printRow = { ...row };
            delete printRow.password;
            console.log(JSON.stringify(printRow));
        });
    }
    db.close();
});
