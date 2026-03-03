const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname)));
app.use(express.static(path.join(__dirname, '../Phase1_Setup/pgwala-frontend')));

// Import routes
const userRoutes = require('./routes/user.routes');
const pgOwnerRoutes = require('./routes/pg-owner.routes');
const profileRoutes = require('./routes/profile.routes');

// API Routes
app.use('/api/v3/users', userRoutes);
app.use('/api/v3/pg-owners', pgOwnerRoutes);
app.use('/api/v3/profiles', profileRoutes);

// Mock data storage (in production, this would connect to a database)
let userData = [];
let pgOwnerData = [];
let profileData = [];

// Load existing data if available
try {
    const userDataPath = path.join(__dirname, 'data/users.json');
    if (fs.existsSync(userDataPath)) {
        userData = JSON.parse(fs.readFileSync(userDataPath, 'utf8'));
    }
    
    const pgOwnerDataPath = path.join(__dirname, 'data/pg-owners.json');
    if (fs.existsSync(pgOwnerDataPath)) {
        pgOwnerData = JSON.parse(fs.readFileSync(pgOwnerDataPath, 'utf8'));
    }
    
    const profileDataPath = path.join(__dirname, 'data/profiles.json');
    if (fs.existsSync(profileDataPath)) {
        profileData = JSON.parse(fs.readFileSync(profileDataPath, 'utf8'));
    }
} catch (error) {
    console.log('No existing data files found, starting fresh');
}

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// Save data helper function
const saveData = () => {
    fs.writeFileSync(path.join(__dirname, 'data/users.json'), JSON.stringify(userData, null, 2));
    fs.writeFileSync(path.join(__dirname, 'data/pg-owners.json'), JSON.stringify(pgOwnerData, null, 2));
    fs.writeFileSync(path.join(__dirname, 'data/profiles.json'), JSON.stringify(profileData, null, 2));
};

// Health check endpoint
app.get('/api/v3/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'Profile Management System',
        version: '3.0.0',
        timestamp: new Date().toISOString()
    });
});

// User registration endpoint
app.post('/api/v3/register', (req, res) => {
    try {
        const { email, password, firstName, lastName, phone, userType } = req.body;
        
        // Validation
        if (!email || !password || !firstName || !lastName || !phone) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: email, password, firstName, lastName, phone'
            });
        }
        
        // Check if user already exists
        const existingUser = userData.find(user => user.email === email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            email,
            password: hashPassword(password), // In real app, properly hash passwords
            firstName,
            lastName,
            phone,
            userType: userType || 'tenant', // Default to tenant
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true
        };
        
        userData.push(newUser);
        saveData();
        
        // Remove password from response
        const { password: pwd, ...userResponse } = newUser;
        
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: userResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
});

// User login endpoint
app.post('/api/v3/login', (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }
        
        const user = userData.find(u => u.email === email);
        if (!user || user.password !== password) { // In real app, compare hashed passwords
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated'
            });
        }
        
        // Remove password from response
        const { password: pwd, ...userResponse } = user;
        
        res.json({
            success: true,
            message: 'Login successful',
            data: userResponse,
            token: generateToken(user.id) // In real app, generate proper JWT
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
});

// Get user profile
app.get('/api/v3/profile/:userId', (req, res) => {
    try {
        const userId = req.params.userId;
        const user = userData.find(u => u.id === userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Remove password from response
        const { password, ...userProfile } = user;
        
        res.json({
            success: true,
            data: userProfile
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve profile',
            error: error.message
        });
    }
});

// Update user profile
app.put('/api/v3/profile/:userId', (req, res) => {
    try {
        const userId = req.params.userId;
        const { firstName, lastName, phone, email, address } = req.body;
        
        const userIndex = userData.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Update user
        userData[userIndex] = {
            ...userData[userIndex],
            firstName: firstName || userData[userIndex].firstName,
            lastName: lastName || userData[userIndex].lastName,
            phone: phone || userData[userIndex].phone,
            email: email || userData[userIndex].email,
            address: address || userData[userIndex].address,
            updatedAt: new Date().toISOString()
        };
        
        saveData();
        
        // Remove password from response
        const { password, ...updatedUser } = userData[userIndex];
        
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
});

// PG Owner registration
app.post('/api/v3/pg-owner/register', (req, res) => {
    try {
        const { email, password, firstName, lastName, phone, propertyDetails } = req.body;
        
        // Validation
        if (!email || !password || !firstName || !lastName || !phone) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: email, password, firstName, lastName, phone'
            });
        }
        
        // Check if owner already exists
        const existingOwner = pgOwnerData.find(owner => owner.email === email);
        if (existingOwner) {
            return res.status(409).json({
                success: false,
                message: 'PG Owner with this email already exists'
            });
        }
        
        // Create new PG owner
        const newOwner = {
            id: Date.now().toString(),
            email,
            password: hashPassword(password), // In real app, properly hash passwords
            firstName,
            lastName,
            phone,
            propertyDetails: propertyDetails || {},
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true,
            isVerified: false // Will be verified later
        };
        
        pgOwnerData.push(newOwner);
        saveData();
        
        // Remove password from response
        const { password: pwd, ...ownerResponse } = newOwner;
        
        res.status(201).json({
            success: true,
            message: 'PG Owner registered successfully',
            data: ownerResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'PG Owner registration failed',
            error: error.message
        });
    }
});

// Get all PGs managed by an owner
app.get('/api/v3/pg-owners/:ownerId/pgs', (req, res) => {
    try {
        const ownerId = req.params.ownerId;
        
        // In a real application, this would fetch from a database
        // For now, we'll return mock data
        const mockPGs = [
            {
                id: "1",
                name: "Premium PG for Women",
                address: "Baner, Pune",
                roomsAvailable: 5,
                monthlyRent: 8000,
                rating: 4.5,
                amenities: ["WiFi", "Food", "Laundry", "CCTV"],
                images: ["image1.jpg", "image2.jpg"]
            },
            {
                id: "2",
                name: "Men's Luxury PG",
                address: "Koregaon Park, Pune",
                roomsAvailable: 3,
                monthlyRent: 12000,
                rating: 4.7,
                amenities: ["AC", "WiFi", "Gym", "CCTV"],
                images: ["image3.jpg", "image4.jpg"]
            }
        ];
        
        res.json({
            success: true,
            data: mockPGs,
            count: mockPGs.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve PGs',
            error: error.message
        });
    }
});

// Helper functions (in a real app, these would be more secure)
function hashPassword(password) {
    // In a real application, use bcrypt or similar
    return password; // Placeholder - never do this in production!
}

function generateToken(userId) {
    // In a real application, generate a proper JWT
    return `token_${userId}_${Date.now()}`; // Placeholder
}

// Catch-all route for non-API paths
app.get(/^(?!\/api\/v3).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, '../Phase1_Setup/pgwala-frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`Phase 3 Profiles API running on http://localhost:${PORT}`);
});

module.exports = app;