const axios = require('axios');

// Test the Phase 3 API endpoints
async function testAPI() {
    const baseURL = 'http://localhost:3003';
    
    console.log('Testing Phase 3 API endpoints...\n');
    
    try {
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        let response = await axios.get(`${baseURL}/api/v3/health`);
        console.log('✓ Health check:', response.data);
        
        // Test users endpoint
        console.log('\n2. Testing users endpoint...');
        response = await axios.get(`${baseURL}/api/v3/users`);
        console.log('✓ Users endpoint:', response.data);
        
        // Test PG owners endpoint
        console.log('\n3. Testing PG owners endpoint...');
        response = await axios.get(`${baseURL}/api/v3/pg-owners`);
        console.log('✓ PG Owners endpoint:', response.data);
        
        // Test profiles endpoint
        console.log('\n4. Testing profiles endpoint...');
        response = await axios.get(`${baseURL}/api/v3/profiles`);
        console.log('✓ Profiles endpoint:', response.data);
        
        // Test user registration
        console.log('\n5. Testing user registration...');
        const newUser = {
            email: "testuser2@example.com",  // Changed email to avoid conflict
            password: "password123",
            firstName: "Test",
            lastName: "User2",
            phone: "1234567891",
            userType: "tenant"
        };
        
        response = await axios.post(`${baseURL}/api/v3/register`, newUser);
        console.log('✓ User registration:', response.data);
        
        // Get the created user ID for further testing
        const userId = response.data.data.id;
        console.log(`\n6. Testing get user by ID (${userId})...`);
        
        response = await axios.get(`${baseURL}/api/v3/users/${userId}`);
        console.log('✓ Get user by ID:', response.data);
        
        // Test updating user preferences
        console.log('\n7. Testing update user preferences...');
        const preferences = {
            searchFilters: {
                maxPrice: 10000,
                minRating: 4.0,
                foodType: "veg"
            },
            notificationSettings: {
                emailNotifications: true,
                pushNotifications: true
            },
            preferences: {
                genderPreference: "female",
                amenities: ["wifi", "ac"]
            }
        };
        
        response = await axios.put(`${baseURL}/api/v3/users/${userId}/preferences`, preferences);
        console.log('✓ Update user preferences:', response.data);
        
        console.log('\n8. Testing get user preferences...');
        response = await axios.get(`${baseURL}/api/v3/users/${userId}/preferences`);
        console.log('✓ Get user preferences:', response.data);
        
        console.log('\n✓ All tests passed successfully!');
        
    } catch (error) {
        console.error('✗ Error occurred:', error.response?.data || error.message);
    }
}

// Run the test
testAPI();