const fs = require('fs');
const path = require('path');

// Data file paths
const pgOwnerDataPath = path.join(__dirname, '../data/pg-owners.json');
const propertiesDataPath = path.join(__dirname, '../data/properties.json');
const listingsDataPath = path.join(__dirname, '../data/listings.json');

// Load existing data
let pgOwnerData = [];
let propertiesData = [];
let listingsData = [];

try {
    if (fs.existsSync(pgOwnerDataPath)) {
        pgOwnerData = JSON.parse(fs.readFileSync(pgOwnerDataPath, 'utf8'));
    }
    if (fs.existsSync(propertiesDataPath)) {
        propertiesData = JSON.parse(fs.readFileSync(propertiesDataPath, 'utf8'));
    }
    if (fs.existsSync(listingsDataPath)) {
        listingsData = JSON.parse(fs.readFileSync(listingsDataPath, 'utf8'));
    }
} catch (error) {
    console.log('Error loading PG owner data:', error.message);
}

// Helper function to save data
const savePGOwnerData = () => {
    if (!fs.existsSync(path.dirname(pgOwnerDataPath))) {
        fs.mkdirSync(path.dirname(pgOwnerDataPath), { recursive: true });
    }
    fs.writeFileSync(pgOwnerDataPath, JSON.stringify(pgOwnerData, null, 2));
};

const savePropertiesData = () => {
    if (!fs.existsSync(path.dirname(propertiesDataPath))) {
        fs.mkdirSync(path.dirname(propertiesDataPath), { recursive: true });
    }
    fs.writeFileSync(propertiesDataPath, JSON.stringify(propertiesData, null, 2));
};

const saveListingsData = () => {
    if (!fs.existsSync(path.dirname(listingsDataPath))) {
        fs.mkdirSync(path.dirname(listingsDataPath), { recursive: true });
    }
    fs.writeFileSync(listingsDataPath, JSON.stringify(listingsData, null, 2));
};

// Controller functions
const getAllPGOwners = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, isVerified } = req.query;
        
        let filteredOwners = [...pgOwnerData];
        
        // Apply filters
        if (search) {
            const searchTerm = search.toLowerCase();
            filteredOwners = filteredOwners.filter(owner => 
                owner.firstName.toLowerCase().includes(searchTerm) ||
                owner.lastName.toLowerCase().includes(searchTerm) ||
                owner.email.toLowerCase().includes(searchTerm)
            );
        }
        
        if (isVerified !== undefined) {
            filteredOwners = filteredOwners.filter(owner => owner.isVerified == isVerified);
        }
        
        // Apply pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedOwners = filteredOwners.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: paginatedOwners,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(filteredOwners.length / parseInt(limit)),
                totalOwners: filteredOwners.length,
                hasNextPage: endIndex < filteredOwners.length,
                hasPrevPage: startIndex > 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving PG owners',
            error: error.message
        });
    }
};

const getPGOwnerById = async (req, res) => {
    try {
        const owner = pgOwnerData.find(o => o.id === req.params.id);
        
        if (!owner) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        // Remove password from response
        const { password, ...ownerResponse } = owner;
        
        res.json({
            success: true,
            data: ownerResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving PG owner',
            error: error.message
        });
    }
};

const createPGOwner = async (req, res) => {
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
        savePGOwnerData();
        
        // Remove password from response
        const { password: pwd, ...ownerResponse } = newOwner;
        
        res.status(201).json({
            success: true,
            message: 'PG Owner created successfully',
            data: ownerResponse
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating PG owner',
            error: error.message
        });
    }
};

const updatePGOwner = async (req, res) => {
    try {
        const ownerId = req.params.id;
        const { firstName, lastName, phone, email, propertyDetails, isActive } = req.body;
        
        const ownerIndex = pgOwnerData.findIndex(o => o.id === ownerId);
        if (ownerIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        // Update owner
        pgOwnerData[ownerIndex] = {
            ...pgOwnerData[ownerIndex],
            firstName: firstName || pgOwnerData[ownerIndex].firstName,
            lastName: lastName || pgOwnerData[ownerIndex].lastName,
            phone: phone || pgOwnerData[ownerIndex].phone,
            email: email || pgOwnerData[ownerIndex].email,
            propertyDetails: propertyDetails || pgOwnerData[ownerIndex].propertyDetails,
            isActive: isActive !== undefined ? isActive : pgOwnerData[ownerIndex].isActive,
            updatedAt: new Date().toISOString()
        };
        
        savePGOwnerData();
        
        // Remove password from response
        const { password, ...updatedOwner } = pgOwnerData[ownerIndex];
        
        res.json({
            success: true,
            message: 'PG Owner updated successfully',
            data: updatedOwner
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating PG owner',
            error: error.message
        });
    }
};

const deletePGOwner = async (req, res) => {
    try {
        const ownerId = req.params.id;
        const ownerIndex = pgOwnerData.findIndex(o => o.id === ownerId);
        
        if (ownerIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        pgOwnerData.splice(ownerIndex, 1);
        savePGOwnerData();
        
        res.json({
            success: true,
            message: 'PG Owner deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting PG owner',
            error: error.message
        });
    }
};

const verifyPGOwner = async (req, res) => {
    try {
        const ownerId = req.params.id;
        const ownerIndex = pgOwnerData.findIndex(o => o.id === ownerId);
        
        if (ownerIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        pgOwnerData[ownerIndex].isVerified = true;
        pgOwnerData[ownerIndex].verifiedAt = new Date().toISOString();
        pgOwnerData[ownerIndex].updatedAt = new Date().toISOString();
        
        savePGOwnerData();
        
        res.json({
            success: true,
            message: 'PG Owner verified successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error verifying PG owner',
            error: error.message
        });
    }
};

const unverifyPGOwner = async (req, res) => {
    try {
        const ownerId = req.params.id;
        const ownerIndex = pgOwnerData.findIndex(o => o.id === ownerId);
        
        if (ownerIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        pgOwnerData[ownerIndex].isVerified = false;
        pgOwnerData[ownerIndex].verifiedAt = null;
        pgOwnerData[ownerIndex].updatedAt = new Date().toISOString();
        
        savePGOwnerData();
        
        res.json({
            success: true,
            message: 'PG Owner verification removed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error unverifying PG owner',
            error: error.message
        });
    }
};

const getOwnerProperties = async (req, res) => {
    try {
        const ownerId = req.params.id;
        
        // Filter properties for this owner
        const ownerProperties = propertiesData.filter(property => property.ownerId === ownerId);
        
        res.json({
            success: true,
            data: ownerProperties,
            count: ownerProperties.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving owner properties',
            error: error.message
        });
    }
};

const addProperty = async (req, res) => {
    try {
        const ownerId = req.params.id;
        const propertyData = req.body;
        
        // Validate that the owner exists
        const owner = pgOwnerData.find(o => o.id === ownerId);
        if (!owner) {
            return res.status(404).json({
                success: false,
                message: 'PG Owner not found'
            });
        }
        
        // Create new property
        const newProperty = {
            id: Date.now().toString(),
            ownerId,
            ...propertyData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true
        };
        
        propertiesData.push(newProperty);
        savePropertiesData();
        
        res.status(201).json({
            success: true,
            message: 'Property added successfully',
            data: newProperty
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding property',
            error: error.message
        });
    }
};

const updateProperty = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;
        const propertyData = req.body;
        
        const propertyIndex = propertiesData.findIndex(p => p.id === propertyId);
        if (propertyIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        // Update property
        propertiesData[propertyIndex] = {
            ...propertiesData[propertyIndex],
            ...propertyData,
            updatedAt: new Date().toISOString()
        };
        
        savePropertiesData();
        
        res.json({
            success: true,
            message: 'Property updated successfully',
            data: propertiesData[propertyIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating property',
            error: error.message
        });
    }
};

const deleteProperty = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;
        const propertyIndex = propertiesData.findIndex(p => p.id === propertyId);
        
        if (propertyIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        propertiesData.splice(propertyIndex, 1);
        savePropertiesData();
        
        res.json({
            success: true,
            message: 'Property deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting property',
            error: error.message
        });
    }
};

const getOwnerListings = async (req, res) => {
    try {
        const ownerId = req.params.id;
        
        // Filter listings for this owner
        const ownerListings = listingsData.filter(listing => listing.ownerId === ownerId);
        
        res.json({
            success: true,
            data: ownerListings,
            count: ownerListings.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving owner listings',
            error: error.message
        });
    }
};

const activateListing = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        const listingIndex = listingsData.findIndex(l => l.id === listingId);
        
        if (listingIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }
        
        listingsData[listingIndex].isActive = true;
        listingsData[listingIndex].updatedAt = new Date().toISOString();
        
        saveListingsData();
        
        res.json({
            success: true,
            message: 'Listing activated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error activating listing',
            error: error.message
        });
    }
};

const deactivateListing = async (req, res) => {
    try {
        const listingId = req.params.listingId;
        const listingIndex = listingsData.findIndex(l => l.id === listingId);
        
        if (listingIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Listing not found'
            });
        }
        
        listingsData[listingIndex].isActive = false;
        listingsData[listingIndex].updatedAt = new Date().toISOString();
        
        saveListingsData();
        
        res.json({
            success: true,
            message: 'Listing deactivated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deactivating listing',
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
    getAllPGOwners,
    getPGOwnerById,
    createPGOwner,
    updatePGOwner,
    deletePGOwner,
    verifyPGOwner,
    unverifyPGOwner,
    getOwnerProperties,
    addProperty,
    updateProperty,
    deleteProperty,
    getOwnerListings,
    activateListing,
    deactivateListing
};