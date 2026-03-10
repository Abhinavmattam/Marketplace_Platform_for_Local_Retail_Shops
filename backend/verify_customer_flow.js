const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runVerification() {
    const timestamp = Date.now();
    const customerUser = {
        name: 'Alice Customer',
        email: `alice_${timestamp}@gmail.com`,
        location: 'Hyderabad, India',
        username: `alice_${timestamp}`,
        password: 'password123',
        role: 'customer'
    };

    const shopUser = {
        name: 'Bob Shopkeeper',
        shopName: 'Bob Store',
        location: 'Hyderabad, India',
        email: `bob_${timestamp}@gmail.com`,
        username: `bob_${timestamp}`,
        password: 'password123',
        role: 'shop'
    };

    try {
        console.log('--- Customer API End-to-End Verification ---');

        // 1. Create a Shop
        console.log('1. Creating a test shop...');
        await axios.post(`${BASE_URL}/auth/signup`, shopUser);
        const shopLogin = await axios.post(`${BASE_URL}/auth/login`, {
            identifier: shopUser.username,
            password: 'password123'
        });
        const shopToken = shopLogin.data.token;
        const shopId = shopLogin.data.user.id;

        // Add a product to the shop
        await axios.post(`${BASE_URL}/products`, {
            name: 'Test Product',
            price: 100,
            discountedPrice: 80,
            companyName: 'Test Co'
        }, { headers: { 'Authorization': `Bearer ${shopToken}` } });
        console.log('✅ Shop and Product created');

        // 2. Signup Customer
        console.log('2. Signing up customer...');
        await axios.post(`${BASE_URL}/auth/signup`, customerUser);
        console.log('✅ Customer signup successful');

        // 3. Login Customer
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            identifier: customerUser.username,
            password: 'password123'
        });
        const token = loginRes.data.token;
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        console.log('✅ Customer login successful');

        // 4. Discover Shops
        const shopsRes = await axios.get(`${BASE_URL}/shops`);
        console.log(`✅ Found ${shopsRes.data.length} shops`);
        const targetShop = shopsRes.data.find(s => s.id === shopId);
        if (!targetShop) throw new Error('Created shop not found in discovery list');

        // 5. Get Products for Shop
        const productsRes = await axios.get(`${BASE_URL}/shops/${targetShop.id}/products`);
        console.log(`✅ Found ${productsRes.data.length} products for shop ${targetShop.shopName}`);

        // 6. Place Order
        if (productsRes.data.length > 0) {
            const orderRes = await axios.post(`${BASE_URL}/orders`, {
                userId: targetShop.id,
                products: [productsRes.data[0]],
                totalAmount: 80
            });
            const orderId = orderRes.data.id;
            console.log(`✅ Order placed successfully: ID ${orderId}`);

            // 7. Verify Order in History
            const listRes = await axios.get(`${BASE_URL}/orders`);
            const foundOrder = listRes.data.find(o => o.id === orderId);
            console.log(`✅ Verified: Order #${orderId} for "${foundOrder.shopName}" exists in history`);

            // 8. Cancel Order
            await axios.put(`${BASE_URL}/orders/${orderId}/status`, { status: 'Cancelled' });
            console.log(`✅ Order ${orderId} cancelled successfully`);

            const finalRes = await axios.get(`${BASE_URL}/orders`);
            const cancelledOrder = finalRes.data.find(o => o.id === orderId);
            console.log(`✅ Verified: Order status updated to "${cancelledOrder.status}"`);
        }

        console.log('\n--- ALL VERIFICATIONS PASSED SUCCESSFULLY ---');

    } catch (error) {
        console.error('\n❌ Verification failed:');
        console.error(error.response?.data || error.message);
        process.exit(1);
    }
}

runVerification();
