const fs = require('fs');
const path = require('path');

// Data file paths
const profileDataPath = path.join(__dirname, '../data/profiles.json');
const privacySettingsPath = path.join(__dirname, '../data/privacy-settings.json');
const socialLinksPath = path.join(__dirname, '../data/social-links.json');
const notificationSettingsPath = path.join(__dirname, '../data/notification-settings.json');

// Load existing data
let profileData = [];
let privacySettingsData = [];
let socialLinksData = [];
let notificationSettingsData = [];

try {
    if (fs.existsSync(profileDataPath)) {
        profileData = JSON.parse(fs.readFileSync(profileDataPath, 'utf8'));
    }
    if (fs.existsSync(privacySettingsPath)) {
        privacySettingsData = JSON.parse(fs.readFileSync(privacySettingsPath, 'utf8'));
    }
    if (fs.existsSync(socialLinksPath)) {
        socialLinksData = JSON.parse(fs.readFileSync(socialLinksPath, 'utf8'));
    }
    if (fs.existsSync(notificationSettingsPath)) {
        notificationSettingsData = JSON.parse(fs.readFileSync(notificationSettingsPath, 'utf8'));
    }
} catch (error) {
    console.log('Error loading profile data:', error.message);
}

// Helper function to save data
const saveProfileData = () => {
    if (!fs.existsSync(path.dirname(profileDataPath))) {
        fs.mkdirSync(path.dirname(profileDataPath), { recursive: true });
    }
    fs.writeFileSync(profileDataPath, JSON.stringify(profileData, null, 2));
};

const savePrivacySettingsData = () => {
    if (!fs.existsSync(path.dirname(privacySettingsPath))) {
        fs.mkdirSync(path.dirname(privacySettingsPath), { recursive: true });
    }
    fs.writeFileSync(privacySettingsPath, JSON.stringify(privacySettingsData, null, 2));
};

const saveSocialLinksData = () => {
    if (!fs.existsSync(path.dirname(socialLinksPath))) {
        fs.mkdirSync(path.dirname(socialLinksPath), { recursive: true });
    }
    fs.writeFileSync(socialLinksPath, JSON.stringify(socialLinksData, null, 2));
};

const saveNotificationSettingsData = () => {
    if (!fs.existsSync(path.dirname(notificationSettingsPath))) {
        fs.mkdirSync(path.dirname(notificationSettingsPath), { recursive: true });
    }
    fs.writeFileSync(notificationSettingsPath, JSON.stringify(notificationSettingsData, null, 2));
};

// Controller functions
const getAllProfiles = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, userType } = req.query;
        
        let filteredProfiles = [...profileData];
        
        // Apply filters
        if (search) {
            const searchTerm = search.toLowerCase();
            filteredProfiles = filteredProfiles.filter(profile => 
                profile.firstName.toLowerCase().includes(searchTerm) ||
                profile.lastName.toLowerCase().includes(searchTerm) ||
                profile.email.toLowerCase().includes(searchTerm)
            );
        }
        
        if (userType) {
            filteredProfiles = filteredProfiles.filter(profile => profile.userType === userType);
        }
        
        // Apply pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedProfiles = filteredProfiles.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: paginatedProfiles,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(filteredProfiles.length / parseInt(limit)),
                totalProfiles: filteredProfiles.length,
                hasNextPage: endIndex < filteredProfiles.length,
                hasPrevPage: startIndex > 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving profiles',
            error: error.message
        });
    }
};

const getProfileById = async (req, res) => {
    try {
        const profile = profileData.find(p => p.id === req.params.id);
        
        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        res.json({
            success: true,
            data: profile
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving profile',
            error: error.message
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        const updateData = req.body;
        
        const profileIndex = profileData.findIndex(p => p.id === profileId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        // Update profile
        profileData[profileIndex] = {
            ...profileData[profileIndex],
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        
        saveProfileData();
        
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: profileData[profileIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: error.message
        });
    }
};

const updateAvatar = async (req, res) => {
    try {
        const profileId = req.params.id;
        const { avatarUrl } = req.body;
        
        if (!avatarUrl) {
            return res.status(400).json({
                success: false,
                message: 'Avatar URL is required'
            });
        }
        
        const profileIndex = profileData.findIndex(p => p.id === profileId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        // Update avatar
        profileData[profileIndex].avatar = avatarUrl;
        profileData[profileIndex].updatedAt = new Date().toISOString();
        
        saveProfileData();
        
        res.json({
            success: true,
            message: 'Avatar updated successfully',
            data: {
                id: profileData[profileIndex].id,
                avatar: profileData[profileIndex].avatar
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating avatar',
            error: error.message
        });
    }
};

const updateCoverPhoto = async (req, res) => {
    try {
        const profileId = req.params.id;
        const { coverPhotoUrl } = req.body;
        
        if (!coverPhotoUrl) {
            return res.status(400).json({
                success: false,
                message: 'Cover photo URL is required'
            });
        }
        
        const profileIndex = profileData.findIndex(p => p.id === profileId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        // Update cover photo
        profileData[profileIndex].coverPhoto = coverPhotoUrl;
        profileData[profileIndex].updatedAt = new Date().toISOString();
        
        saveProfileData();
        
        res.json({
            success: true,
            message: 'Cover photo updated successfully',
            data: {
                id: profileData[profileIndex].id,
                coverPhoto: profileData[profileIndex].coverPhoto
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating cover photo',
            error: error.message
        });
    }
};

const verifyProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        const profileIndex = profileData.findIndex(p => p.id === profileId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        profileData[profileIndex].isVerified = true;
        profileData[profileIndex].verifiedAt = new Date().toISOString();
        profileData[profileIndex].updatedAt = new Date().toISOString();
        
        saveProfileData();
        
        res.json({
            success: true,
            message: 'Profile verified successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error verifying profile',
            error: error.message
        });
    }
};

const unverifyProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        const profileIndex = profileData.findIndex(p => p.id === profileId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        profileData[profileIndex].isVerified = false;
        profileData[profileIndex].verifiedAt = null;
        profileData[profileIndex].updatedAt = new Date().toISOString();
        
        saveProfileData();
        
        res.json({
            success: true,
            message: 'Profile verification removed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error unverifying profile',
            error: error.message
        });
    }
};

const getPrivacySettings = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        // Find privacy settings for this profile
        const privacySettings = privacySettingsData.find(setting => setting.profileId === profileId) || {
            profileId,
            profileVisibility: 'public',
            contactInfoVisibility: 'registered_users',
            searchVisibility: true,
            lastSeenVisibility: 'contacts',
            data: {}
        };
        
        res.json({
            success: true,
            data: privacySettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving privacy settings',
            error: error.message
        });
    }
};

const updatePrivacySettings = async (req, res) => {
    try {
        const profileId = req.params.id;
        const privacyData = req.body;
        
        // Find existing privacy settings or create new
        const settingsIndex = privacySettingsData.findIndex(setting => setting.profileId === profileId);
        
        if (settingsIndex === -1) {
            const newSettings = {
                id: Date.now().toString(),
                profileId,
                ...privacyData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            privacySettingsData.push(newSettings);
        } else {
            privacySettingsData[settingsIndex] = {
                ...privacySettingsData[settingsIndex],
                ...privacyData,
                updatedAt: new Date().toISOString()
            };
        }
        
        savePrivacySettingsData();
        
        res.json({
            success: true,
            message: 'Privacy settings updated successfully',
            data: privacySettingsData[settingsIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating privacy settings',
            error: error.message
        });
    }
};

const getSocialLinks = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        // Find social links for this profile
        const socialLinks = socialLinksData.filter(link => link.profileId === profileId);
        
        res.json({
            success: true,
            data: socialLinks,
            count: socialLinks.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving social links',
            error: error.message
        });
    }
};

const updateSocialLinks = async (req, res) => {
    try {
        const profileId = req.params.id;
        const socialLinks = req.body.socialLinks || req.body;
        
        // Remove existing links for this profile
        socialLinksData = socialLinksData.filter(link => link.profileId !== profileId);
        
        // Add new links
        for (const [platform, url] of Object.entries(socialLinks)) {
            if (url) {
                const newLink = {
                    id: Date.now().toString(),
                    profileId,
                    platform,
                    url,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                
                socialLinksData.push(newLink);
            }
        }
        
        saveSocialLinksData();
        
        const updatedLinks = socialLinksData.filter(link => link.profileId === profileId);
        
        res.json({
            success: true,
            message: 'Social links updated successfully',
            data: updatedLinks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating social links',
            error: error.message
        });
    }
};

const getNotificationSettings = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        // Find notification settings for this profile
        const notificationSettings = notificationSettingsData.find(setting => setting.profileId === profileId) || {
            profileId,
            emailNotifications: {
                bookingUpdates: true,
                promotions: false,
                accountActivity: true
            },
            pushNotifications: {
                bookingUpdates: true,
                messages: true,
                reminders: true
            },
            smsNotifications: {
                bookingConfirmations: true,
                urgentAlerts: true
            }
        };
        
        res.json({
            success: true,
            data: notificationSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving notification settings',
            error: error.message
        });
    }
};

const updateNotificationSettings = async (req, res) => {
    try {
        const profileId = req.params.id;
        const notificationData = req.body;
        
        // Find existing notification settings or create new
        const settingsIndex = notificationSettingsData.findIndex(setting => setting.profileId === profileId);
        
        if (settingsIndex === -1) {
            const newSettings = {
                id: Date.now().toString(),
                profileId,
                ...notificationData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            notificationSettingsData.push(newSettings);
        } else {
            notificationSettingsData[settingsIndex] = {
                ...notificationSettingsData[settingsIndex],
                ...notificationData,
                updatedAt: new Date().toISOString()
            };
        }
        
        saveNotificationSettingsData();
        
        res.json({
            success: true,
            message: 'Notification settings updated successfully',
            data: notificationSettingsData[settingsIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating notification settings',
            error: error.message
        });
    }
};

module.exports = {
    getAllProfiles,
    getProfileById,
    updateProfile,
    updateAvatar,
    updateCoverPhoto,
    verifyProfile,
    unverifyProfile,
    getPrivacySettings,
    updatePrivacySettings,
    getSocialLinks,
    updateSocialLinks,
    getNotificationSettings,
    updateNotificationSettings
};