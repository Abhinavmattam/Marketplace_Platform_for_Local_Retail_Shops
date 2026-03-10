const axios = require('axios');

async function verify() {
    try {
        const res = await axios.get('http://localhost:5000/api/auth/login').catch(e => e.response);
        if (res && res.status === 400) {
            console.log('Backend is reachable and responding (400 for missing credentials is expected).');
        } else {
            console.log('Backend response:', res ? res.status : 'No response');
        }
    } catch (err) {
        console.error('Backend unreachable:', err.message);
    }
}

verify();
