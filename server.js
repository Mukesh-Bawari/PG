const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, 'Phase1_Setup/pgwala-frontend')));

// Also serve from the root
app.use(express.static(path.join(__dirname, 'pgwala-frontend')));

// API Routes
app.get('/api/pg/search', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const { location, maxPrice, minRating, foodType, gender } = req.query;
        
        let filteredData = pgData;
        
        if (maxPrice) {
            filteredData = filteredData.filter(pg => 
                Object.values(pg.occupancy_rent).some(rent => Number(rent) <= parseInt(maxPrice))
            );
        }
        
        if (minRating) {
            filteredData = filteredData.filter(pg => 
                pg.rating && pg.rating >= parseFloat(minRating)
            );
        }
        
        if (foodType) {
            if (foodType === 'veg') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            }
        }
        
        if (gender) {
            filteredData = filteredData.filter(pg => 
                pg.gender.toLowerCase() === gender.toLowerCase()
            );
        }
        
        res.json({
            success: true,
            count: filteredData.length,
            data: filteredData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to load PG data'
        });
    }
});

app.get('/api/pg/recommend', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const { location, maxPrice, minRating, foodType, gender } = req.query;
        
        let filteredData = pgData;
        
        if (maxPrice) {
            filteredData = filteredData.filter(pg => 
                Object.values(pg.occupancy_rent).some(rent => Number(rent) <= parseInt(maxPrice))
            );
        }
        
        if (minRating) {
            filteredData = filteredData.filter(pg => 
                pg.rating && pg.rating >= parseFloat(minRating)
            );
        }
        
        if (foodType) {
            if (foodType === 'veg') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            }
        }
        
        if (gender) {
            filteredData = filteredData.filter(pg => 
                pg.gender.toLowerCase() === gender.toLowerCase()
            );
        }
        
        const recommended = filteredData
            .filter(pg => pg.rating >= 4.0)
            .filter(pg => pg.food && pg.food.includes('Included'))
            .filter(pg => pg.amenities && pg.amenities.includes('Wi-Fi'))
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 5);
        
        res.json({
            success: true,
            count: recommended.length,
            data: recommended,
            type: 'AI Recommended'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to load recommendations'
        });
    }
});

// Catch-all route to serve index.html for client-side routing
app.get(/.*/, (req, res) => {
    // Try multiple paths to find index.html
    try {
        res.sendFile(path.join(__dirname, 'Phase1_Setup/pgwala-frontend/index.html'));
    } catch (e) {
        res.sendFile(path.join(__dirname, 'pgwala-frontend/index.html'));
    }
});

app.listen(PORT, () => {
    console.log(`PGwala application running on http://localhost:${PORT}`);
});