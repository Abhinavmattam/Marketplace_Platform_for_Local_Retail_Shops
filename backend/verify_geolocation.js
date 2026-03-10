const axios = require('axios');

async function testNearbyShops() {
    const BASE_URL = 'http://localhost:5000/api';
    const timestamp = Date.now();

    try {
        console.log('1. Registering test shop...');
        const shopUsername = `shop_${timestamp}`;
        await axios.post(`${BASE_URL}/auth/signup`, {
            name: 'Test Owner',
            shopName: 'Nearby Test Shop',
            location: 'Hyderabad Shop',
            email: `shop_${timestamp}@example.com`,
            username: shopUsername,
            password: 'password123',
            role: 'shop',
            latitude: 17.3850,
            longitude: 78.4867
        });

        console.log('2. Registering test customer...');
        const customerUsername = `cust_${timestamp}`;
        await axios.post(`${BASE_URL}/auth/signup`, {
            name: 'Test Customer',
            location: 'Hyderabad Home',
            email: `cust_${timestamp}@example.com`,
            username: customerUsername,
            password: 'password123',
            role: 'customer',
            latitude: 17.4000,
            longitude: 78.5000
        });

        console.log('3. Logging in as customer...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            identifier: customerUsername,
            password: 'password123'
        });
        const token = loginRes.data.token;

        console.log('4. Testing Nearby API (using customer coordinates)...');
        const nearbyRes = await axios.get(`${BASE_URL}/shops/nearby?lat=17.4000&lng=78.5000`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Nearby Shops Found:', nearbyRes.data.length);
        nearbyRes.data.forEach(shop => {
            console.log(`- ${shop.shopName}: ${shop.distance.toFixed(2)} km away`);
        });

        if (nearbyRes.data.find(s => s.shopName === 'Nearby Test Shop')) {
            console.log('SUCCESS: Nearby test shop found in results.');
        } else {
            console.log('FAILURE: Nearby test shop not found in results.');
        }

    } catch (err) {
        console.error('Test Failed:', err.response?.data || err.message);
    }
}

testNearbyShops();
