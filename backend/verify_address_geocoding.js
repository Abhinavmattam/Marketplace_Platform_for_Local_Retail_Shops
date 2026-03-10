const axios = require('axios');

async function test() {
    const BASE_URL = 'http://localhost:5000/api';
    const t = Date.now();

    try {
        console.log('1. Registering shop (Charminar)...');
        const shopUser = `s_${t}`;
        await axios.post(`${BASE_URL}/auth/signup`, {
            name: 'Shop Owner', shopName: 'Shop A', email: `s${t}@test.com`, username: shopUser, password: 'pw', role: 'shop',
            addressFields: { road: '', area: 'Charminar', city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '' }
        });

        console.log('2. Registering customer (Banjara Hills)...');
        const custUser = `c_${t}`;
        await axios.post(`${BASE_URL}/auth/signup`, {
            name: 'Customer', email: `c${t}@test.com`, username: custUser, password: 'pw', role: 'customer',
            addressFields: { road: '', area: 'Banjara Hills', city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '' }
        });

        console.log('3. Login...');
        const r = await axios.post(`${BASE_URL}/auth/login`, { identifier: custUser, password: 'pw' });
        const { token } = r.data;
        const { latitude: lat, longitude: lng } = r.data.user;
        console.log(`Coords: ${lat}, ${lng}`);

        console.log('4. Nearby check...');
        const n = await axios.get(`${BASE_URL}/shops/nearby?lat=${lat}&lng=${lng}`, { headers: { Authorization: `Bearer ${token}` } });
        console.log(`Found ${n.data.length} shops.`);
        n.data.forEach(s => console.log(`- ${s.shopName}: ${s.distance.toFixed(2)}km`));

    } catch (e) { console.error('FAIL:', e.response?.data || e.message); }
}

test();
