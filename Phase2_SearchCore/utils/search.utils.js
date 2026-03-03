/**
 * Search Utilities - Helper functions for search functionality
 */

/**
 * Sanitize search input to prevent injection attacks
 */
function sanitizeSearchInput(input) {
    if (!input) return '';
    
    // Convert to string and trim whitespace
    let sanitized = String(input).trim();
    
    // Remove potentially harmful characters
    sanitized = sanitized.replace(/[<>{}[\]\\;`|]/g, '');
    
    // Prevent SQL injection patterns
    sanitized = sanitized.replace(/('|;|--|\/\*|\*\/|xp_|sp_|sys.|exec|drop|alter|create)/gi, '');
    
    return sanitized;
}

/**
 * Parse price range from query parameters
 */
function parsePriceRange(minPrice, maxPrice) {
    const parsedMin = minPrice ? parseInt(minPrice) : null;
    const parsedMax = maxPrice ? parseInt(maxPrice) : null;
    
    // Validate that prices are positive numbers
    if (parsedMin !== null && parsedMin < 0) {
        throw new Error('Minimum price cannot be negative');
    }
    
    if (parsedMax !== null && parsedMax < 0) {
        throw new Error('Maximum price cannot be negative');
    }
    
    if (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax) {
        throw new Error('Minimum price cannot be greater than maximum price');
    }
    
    return {
        min: parsedMin,
        max: parsedMax
    };
}

/**
 * Parse rating range from query parameters
 */
function parseRatingRange(minRating, maxRating) {
    const parsedMin = minRating ? parseFloat(minRating) : null;
    const parsedMax = maxRating ? parseFloat(maxRating) : null;
    
    // Validate that ratings are within 0-5 range
    if (parsedMin !== null && (parsedMin < 0 || parsedMin > 5)) {
        throw new Error('Minimum rating must be between 0 and 5');
    }
    
    if (parsedMax !== null && (parsedMax < 0 || parsedMax > 5)) {
        throw new Error('Maximum rating must be between 0 and 5');
    }
    
    if (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax) {
        throw new Error('Minimum rating cannot be greater than maximum rating');
    }
    
    return {
        min: parsedMin,
        max: parsedMax
    };
}

/**
 * Normalize location string for consistent searching
 */
function normalizeLocation(location) {
    if (!location) return '';
    
    return location
        .toLowerCase()
        .replace(/\b(pune|pg|paying guest|hostel)\b/g, '') // Remove common terms
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .trim();
}

/**
 * Parse amenities from query parameters
 */
function parseAmenities(amenities) {
    if (!amenities) return [];
    
    // Handle both string and array inputs
    if (typeof amenities === 'string') {
        return amenities.split(',').map(item => item.trim()).filter(Boolean);
    }
    
    if (Array.isArray(amenities)) {
        return amenities.map(item => String(item).trim()).filter(Boolean);
    }
    
    return [];
}

/**
 * Parse occupancy types from query parameters
 */
function parseOccupancy(occupancy) {
    if (!occupancy) return [];
    
    // Handle both string and array inputs
    if (typeof occupancy === 'string') {
        return occupancy.split(',').map(item => item.trim()).filter(Boolean);
    }
    
    if (Array.isArray(occupancy)) {
        return occupancy.map(item => String(item).trim()).filter(Boolean);
    }
    
    return [];
}

/**
 * Calculate pagination metadata
 */
function calculatePagination(totalItems, currentPage, pageSize) {
    const totalPages = Math.ceil(totalItems / pageSize);
    const hasNextPage = currentPage < totalPages;
    const hasPrevPage = currentPage > 1;
    
    return {
        totalItems,
        currentPage: parseInt(currentPage),
        pageSize: parseInt(pageSize),
        totalPages,
        hasNextPage,
        hasPrevPage
    };
}

/**
 * Build search statistics
 */
function buildSearchStats(originalCount, filteredCount, filtersApplied) {
    return {
        originalCount,
        filteredCount,
        resultsPercentage: originalCount > 0 ? ((filteredCount / originalCount) * 100).toFixed(2) : 0,
        filtersApplied: Object.keys(filtersApplied).length,
        timestamp: new Date().toISOString()
    };
}

/**
 * Format search results for API response
 */
function formatSearchResults(data, pagination, stats) {
    return {
        success: true,
        data: data,
        pagination: pagination,
        stats: stats,
        timestamp: new Date().toISOString()
    };
}

/**
 * Escape special characters for regex patterns
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Generate search tokens for fuzzy matching
 */
function generateSearchTokens(text) {
    if (!text) return [];
    
    // Split text into tokens based on spaces and common delimiters
    const tokens = text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ') // Replace special characters with spaces
        .split(/\s+/)
        .filter(token => token.length > 0);
    
    return [...new Set(tokens)]; // Return unique tokens
}

module.exports = {
    sanitizeSearchInput,
    parsePriceRange,
    parseRatingRange,
    normalizeLocation,
    parseAmenities,
    parseOccupancy,
    calculatePagination,
    buildSearchStats,
    formatSearchResults,
    escapeRegExp,
    generateSearchTokens
};