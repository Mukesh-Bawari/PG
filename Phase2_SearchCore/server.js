const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, '../Phase1_Setup/pgwala-frontend')));

// Import services
const searchService = require('./services/search.service');

// Enhanced Search API endpoint
app.get('/api/v2/pg/search', (req, res) => {
    try {
        const { 
            location, 
            maxPrice, 
            minRating, 
            foodType, 
            gender, 
            occupancy, 
            amenities, 
            sortBy,
            page,
            limit
        } = req.query;

        // Load data from the original data file
        const dataPath = path.join(__dirname, '../Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

        // Apply enhanced filtering logic
        let filteredData = searchService.filterPGs(pgData, {
            location,
            maxPrice,
            minRating,
            foodType,
            gender,
            occupancy,
            amenities
        });

        // Apply sorting
        filteredData = searchService.sortPGs(filteredData, sortBy);

        // Apply pagination
        const pageNumber = parseInt(page) || 1;
        const pageSize = parseInt(limit) || 10;
        const startIndex = (pageNumber - 1) * pageSize;
        const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

        res.json({
            success: true,
            count: filteredData.length,
            currentPage: pageNumber,
            totalPages: Math.ceil(filteredData.length / pageSize),
            data: paginatedData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to load PG data',
            message: error.message
        });
    }
});

// Advanced search endpoint with fuzzy matching
app.post('/api/v2/pg/advanced-search', (req, res) => {
    try {
        const searchData = req.body;
        const dataPath = path.join(__dirname, '../Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

        // Apply advanced search with fuzzy matching
        let filteredData = searchService.advancedSearch(pgData, searchData);

        res.json({
            success: true,
            count: filteredData.length,
            data: filteredData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Advanced search failed',
            message: error.message
        });
    }
});

// Search suggestions endpoint
app.get('/api/v2/pg/suggestions', (req, res) => {
    try {
        const { query } = req.query;
        const dataPath = path.join(__dirname, '../Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

        // Generate search suggestions based on query
        const suggestions = searchService.getSuggestions(pgData, query);
        
        res.json({
            success: true,
            suggestions: suggestions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to get suggestions'
        });
    }
});

// Location search endpoint
app.get('/api/v2/pg/locations', (req, res) => {
    try {
        const dataPath = path.join(__dirname, '../Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

        // Extract unique locations
        const locations = [...new Set(pgData.map(pg => pg.address))];
        
        res.json({
            success: true,
            locations: locations
        });
    } catch (error) {
        res.status(500).json({
            success: true,
            error: 'Failed to get locations'
        });
    }
});

// Catch-all route for non-API paths
app.get(/^(?!\/api\/v2).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, '../Phase1_Setup/pgwala-frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`Phase 2 SearchCore API running on http://localhost:${PORT}`);
});

module.exports = app;