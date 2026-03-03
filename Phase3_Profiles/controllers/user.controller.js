const fs = require('fs');
const path = require('path');

// Data file paths
const userDataPath = path.join(__dirname, '../data/users.json');
const preferencesDataPath = path.join(__dirname, '../data/preferences.json');
const historyDataPath = path.join(__dirname, '../data/history.json');
const bookmarksDataPath = path.join(__dirname, '../data/bookmarks.json');

// Load existing data
let userData = [];
let preferencesData = [];
let historyData = [];
let bookmarksData = [];

try {
    if (fs.existsSync(userDataPath)) {
        userData = JSON.parse(fs.readFileSync(userDataPath, 'utf8'));
    }
    if (fs.existsSync(preferencesDataPath)) {
        preferencesData = JSON.parse(fs.readFileSync(preferencesDataPath, 'utf8'));
    }
    if (fs.existsSync(historyDataPath)) {
        historyData = JSON.parse(fs.readFileSync(historyDataPath, 'utf8'));
    }
    if (fs.existsSync(bookmarksDataPath)) {
        bookmarksData = JSON.parse(fs.readFileSync(bookmarksDataPath, 'utf8'));
    }
} catch (error) {
    console.log('Error loading user data:', error.message);
}

// Helper function to save data
const saveUserData = () => {
    if (!fs.existsSync(path.dirname(userDataPath))) {
        fs.mkdirSync(path.dirname(userDataPath), { recursive: true });
    }
    fs.writeFileSync(userDataPath, JSON.stringify(userData, null, 2));
};

const savePreferencesData = () => {
    if (!fs.existsSync(path.dirname(preferencesDataPath))) {
        fs.mkdirSync(path.dirname(preferencesDataPath), { recursive: true });
    }
    fs.writeFileSync(preferencesDataPath, JSON.stringify(preferencesData, null, 2));
};

const saveHistoryData = () => {
    if (!fs.existsSync(path.dirname(historyDataPath))) {
        fs.mkdirSync(path.dirname(historyDataPath), { recursive: true });
    }
    fs.writeFileSync(historyDataPath, JSON.stringify(historyData, null, 2));
};

const saveBookmarksData = () => {
    if (!fs.existsSync(path.dirname(bookmarksDataPath))) {
        fs.mkdirSync(path.dirname(bookmarksDataPath), { recursive: true });
    }
    fs.writeFileSync(bookmarksDataPath, JSON.stringify(bookmarksData, null, 2));
};

// Controller functions
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, userType } = req.query;
        
        let filteredUsers = [...userData];
        
        // Apply filters
        if (search) {
            const searchTerm = search.toLowerCase();
            filteredUsers = filteredUsers.filter(user => 
                user.firstName.toLowerCase().includes(searchTerm) ||
                user.lastName.toLowerCase().includes(searchTerm) ||
                user.email.toLowerCase().includes(searchTerm)
            );
        }
        
        if (userType) {
            filteredUsers = filteredUsers.filter(user => user.userType === userType);
        }
        
        // Apply pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: paginatedUsers,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(filteredUsers.length / parseInt(limit)),
                totalUsers: filteredUsers.length,
                hasNextPage: endIndex < filteredUsers.length,
                hasPrevPage: startIndex > 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving users',
            error: error.message
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = userData.find(u => u.id === req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Remove password from response
        const { password, ...userResponse } = user;
        
        res.json({
            success: true,
            data: userResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving user',
            error: error.message
        });
    }
};

const createUser = async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone, userType = 'tenant' } = req.body;
        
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
            userType,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true
        };
        
        userData.push(newUser);
        saveUserData();
        
        // Remove password from response
        const { password: pwd, ...userResponse } = newUser;
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: userResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating user',
            error: error.message
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { firstName, lastName, phone, email, address, isActive } = req.body;
        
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
            isActive: isActive !== undefined ? isActive : userData[userIndex].isActive,
            updatedAt: new Date().toISOString()
        };
        
        saveUserData();
        
        // Remove password from response
        const { password, ...updatedUser } = userData[userIndex];
        
        res.json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const userIndex = userData.findIndex(u => u.id === userId);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        userData.splice(userIndex, 1);
        saveUserData();
        
        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
};

const activateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const userIndex = userData.findIndex(u => u.id === userId);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        userData[userIndex].isActive = true;
        userData[userIndex].updatedAt = new Date().toISOString();
        
        saveUserData();
        
        res.json({
            success: true,
            message: 'User activated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error activating user',
            error: error.message
        });
    }
};

const deactivateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const userIndex = userData.findIndex(u => u.id === userId);
        
        if (userIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        userData[userIndex].isActive = false;
        userData[userIndex].updatedAt = new Date().toISOString();
        
        saveUserData();
        
        res.json({
            success: true,
            message: 'User deactivated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deactivating user',
            error: error.message
        });
    }
};

const getUserPreferences = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Find user preferences
        const userPrefs = preferencesData.find(pref => pref.userId === userId) || {
            userId,
            searchFilters: {},
            notificationSettings: {},
            preferences: {}
        };
        
        res.json({
            success: true,
            data: userPrefs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving user preferences',
            error: error.message
        });
    }
};

const updateUserPreferences = async (req, res) => {
    try {
        const userId = req.params.id;
        const { searchFilters, notificationSettings, preferences } = req.body;
        
        // Find existing preferences or create new
        const prefsIndex = preferencesData.findIndex(pref => pref.userId === userId);
        
        if (prefsIndex === -1) {
            const newPrefs = {
                id: Date.now().toString(),
                userId,
                searchFilters: searchFilters || {},
                notificationSettings: notificationSettings || {},
                preferences: preferences || {},
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            preferencesData.push(newPrefs);
        } else {
            preferencesData[prefsIndex] = {
                ...preferencesData[prefsIndex],
                searchFilters: searchFilters || preferencesData[prefsIndex].searchFilters,
                notificationSettings: notificationSettings || preferencesData[prefsIndex].notificationSettings,
                preferences: preferences || preferencesData[prefsIndex].preferences,
                updatedAt: new Date().toISOString()
            };
        }
        
        savePreferencesData();
        
        res.json({
            success: true,
            message: 'User preferences updated successfully',
            data: preferencesData[prefsIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user preferences',
            error: error.message
        });
    }
};

const getUserHistory = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Filter history records for this user
        const userHistory = historyData.filter(record => record.userId === userId);
        
        res.json({
            success: true,
            data: userHistory,
            count: userHistory.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving user history',
            error: error.message
        });
    }
};

const getUserBookmarks = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Filter bookmarks for this user
        const userBookmarks = bookmarksData.filter(bookmark => bookmark.userId === userId);
        
        res.json({
            success: true,
            data: userBookmarks,
            count: userBookmarks.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving user bookmarks',
            error: error.message
        });
    }
};

const bookmarkPG = async (req, res) => {
    try {
        const userId = req.params.id;
        const pgId = req.params.pgId;
        
        // Check if bookmark already exists
        const existingBookmark = bookmarksData.find(
            bookmark => bookmark.userId === userId && bookmark.pgId === pgId
        );
        
        if (existingBookmark) {
            return res.status(409).json({
                success: false,
                message: 'PG already bookmarked'
            });
        }
        
        // Create new bookmark
        const newBookmark = {
            id: Date.now().toString(),
            userId,
            pgId,
            createdAt: new Date().toISOString()
        };
        
        bookmarksData.push(newBookmark);
        saveBookmarksData();
        
        res.status(201).json({
            success: true,
            message: 'PG bookmarked successfully',
            data: newBookmark
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error bookmarking PG',
            error: error.message
        });
    }
};

const unbookmarkPG = async (req, res) => {
    try {
        const userId = req.params.id;
        const pgId = req.params.pgId;
        
        const bookmarkIndex = bookmarksData.findIndex(
            bookmark => bookmark.userId === userId && bookmark.pgId === pgId
        );
        
        if (bookmarkIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Bookmark not found'
            });
        }
        
        bookmarksData.splice(bookmarkIndex, 1);
        saveBookmarksData();
        
        res.json({
            success: true,
            message: 'PG unbookmarked successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error removing bookmark',
            error: error.message
        });
    }
};

// Helper functions
function hashPassword(password) {
    // In a real application, use bcrypt or similar
    return password; // Placeholder - never do this in production!
}

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    getUserPreferences,
    updateUserPreferences,
    getUserHistory,
    getUserBookmarks,
    bookmarkPG,
    unbookmarkPG
};