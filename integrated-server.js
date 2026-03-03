const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the original frontend directory
app.use(express.static(path.join(__dirname, 'Phase1_Setup/pgwala-frontend')));

// Serve static files from all phases
app.use('/phase1', express.static(path.join(__dirname, 'Phase1_Setup/pgwala-frontend')));
app.use('/phase2', express.static(path.join(__dirname, 'Phase2_SearchCore')));
app.use('/phase3', express.static(path.join(__dirname, 'Phase3_Profiles')));

// ==================== PHASE 1: BASIC SEARCH API ====================
app.get('/api/pg/search', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const { location, maxPrice, minRating, foodType, gender, sharingType } = req.query;
        
        // Check if any filters are provided
        const hasFilters = maxPrice || minRating || foodType || gender || sharingType || location;
        
        // If no filters are selected, return empty results
        if (!hasFilters) {
            return res.json({
                success: true,
                count: 0,
                data: [],
                message: 'Please select at least one filter to search for PGs'
            });
        }
        
        let filteredData = pgData;
        
        if (maxPrice) {
            const priceLimit = parseInt(maxPrice);
            filteredData = filteredData.filter(pg => {
                if (sharingType) {
                    // If sharingType is specified, check only that specific occupancy type
                    const occupancyPrice = pg.occupancy_rent?.[sharingType.toLowerCase()];
                    return occupancyPrice && Number(occupancyPrice) <= priceLimit;
                } else {
                    // If no sharingType specified, check if ANY occupancy type is within price range
                    return Object.values(pg.occupancy_rent || {}).some(rent => Number(rent) <= priceLimit);
                }
            });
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
            } else if (foodType === 'nonveg') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            } else if (foodType === 'both') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            }
        }
        
        if (gender) {
            filteredData = filteredData.filter(pg => {
                const pgGender = pg.gender.toLowerCase();
                const searchGender = gender.toLowerCase();
                
                // Handle "Both" gender PGs - they should match any gender search
                if (pgGender === 'both') {
                    return true; // Both gender PGs match any search
                } else {
                    // Exact match for specific gender
                    return pgGender === searchGender;
                }
            });
        }
        
        // Apply occupancy type filtering
        if (sharingType) {
            filteredData = filteredData.filter(pg => {
                const occupancyTypes = Object.keys(pg.occupancy_rent || {});
                return occupancyTypes.includes(sharingType.toLowerCase());
            });
        }
        
        // Add image URLs to each PG for display
        filteredData = filteredData.map((pg, index) => {
            // Generate a proper unique ID for each PG
            const pgId = pg.id || `${pg.pg_name || pg.name || 'pg'}_${index}`.replace(/\s+/g, '_').toLowerCase();
            
            // Generate a placeholder image based on PG name
            const pgName = pg.pg_name || pg.name || 'PG';
            const encodedName = encodeURIComponent(pgName);
            
            return {
                ...pg,
                id: pgId, // Ensure each PG has a proper ID
                // Add image field with placeholder
                image: `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=400&h=300&q=80&text=${encodedName}`,
                // Ensure all required fields exist
                name: pg.pg_name || pg.name || 'Unnamed PG',
                location: pg.address || 'Location not specified'
            };
        });
        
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
        
        const { location, maxPrice, minRating, foodType, gender, sharingType } = req.query;
        
        let filteredData = pgData;
        
        if (maxPrice) {
            const priceLimit = parseInt(maxPrice);
            filteredData = filteredData.filter(pg => {
                if (sharingType) {
                    // If sharingType is specified, check only that specific occupancy type
                    const occupancyPrice = pg.occupancy_rent?.[sharingType.toLowerCase()];
                    return occupancyPrice && Number(occupancyPrice) <= priceLimit;
                } else {
                    // If no sharingType specified, check if ANY occupancy type is within price range
                    return Object.values(pg.occupancy_rent || {}).some(rent => Number(rent) <= priceLimit);
                }
            });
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

// ==================== PHASE 2: ENHANCED SEARCH API ====================
app.get('/api/v2/search', (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const { 
            location, 
            maxPrice, 
            minRating, 
            foodType, 
            gender,
            sharingType, // new parameter for single/double/triple
            amenities,
            sortBy = 'rating',
            page = 1,
            limit = 10
        } = req.query;
        
        // Check if any filters are provided
        const hasFilters = maxPrice || minRating || foodType || gender || sharingType || location || amenities;
        
        // If no filters are selected, return empty results
        if (!hasFilters) {
            return res.json({
                success: true,
                count: 0,
                data: [],
                message: 'Please select at least one filter to search for PGs'
            });
        }
        
        let filteredData = [...pgData];
        
        // Apply filters
        if (maxPrice) {
            const priceLimit = parseInt(maxPrice);
            filteredData = filteredData.filter(pg => {
                if (sharingType) {
                    // If sharingType is specified, check only that specific occupancy type
                    const occupancyPrice = pg.occupancy_rent?.[sharingType.toLowerCase()];
                    return occupancyPrice && Number(occupancyPrice) <= priceLimit;
                } else {
                    // If no sharingType specified, check if ANY occupancy type is within price range
                    return Object.values(pg.occupancy_rent || {}).some(rent => Number(rent) <= priceLimit);
                }
            });
        }
        
        if (minRating) {
            filteredData = filteredData.filter(pg => 
                pg.rating && pg.rating >= parseFloat(minRating)
            );
        }
        
        if (foodType) {
            if (foodType === 'veg') {
                // For veg search, include PGs with "Included" food (assumed to be veg)
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            } else if (foodType === 'nonveg') {
                // For non-veg search, include PGs with "Included" food (assumed to be both)
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            } else if (foodType === 'both') {
                // For both veg and non-veg, include PGs with "Included" food
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.includes('Included')
                );
            }
            // If foodType is not specified, don't filter by food
        }
        
        if (gender) {
            filteredData = filteredData.filter(pg => {
                const pgGender = pg.gender.toLowerCase();
                const searchGender = gender.toLowerCase();
                
                // Handle "Both" gender PGs - they should match any gender search
                if (pgGender === 'both') {
                    return true; // Both gender PGs match any search
                } else {
                    // Exact match for specific gender
                    return pgGender === searchGender;
                }
            });
        }
        
        // Apply occupancy type filtering
        if (sharingType) {
            filteredData = filteredData.filter(pg => {
                const occupancyTypes = Object.keys(pg.occupancy_rent || {});
                return occupancyTypes.includes(sharingType.toLowerCase());
            });
        }
        
        if (amenities) {
            const amenityList = amenities.split(',').map(a => a.trim().toLowerCase());
            filteredData = filteredData.filter(pg => 
                amenityList.every(amenity => 
                    pg.amenities && pg.amenities.toLowerCase().includes(amenity)
                )
            );
        }
        
        // Add image URLs to each PG for display
        filteredData = filteredData.map((pg, index) => {
            // Generate a proper unique ID for each PG
            const pgId = pg.id || `${pg.pg_name || pg.name || 'pg'}_${index}`.replace(/\s+/g, '_').toLowerCase();
            
            // Generate a placeholder image based on PG name
            const pgName = pg.pg_name || pg.name || 'PG';
            const encodedName = encodeURIComponent(pgName);
            
            return {
                ...pg,
                id: pgId, // Ensure each PG has a proper ID
                // Add image field with placeholder
                image: `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=400&h=300&q=80&text=${encodedName}`,
                // Ensure all required fields exist
                name: pg.pg_name || pg.name || 'Unnamed PG',
                location: pg.address || 'Location not specified'
            };
        });
        switch (sortBy) {
            case 'price-low':
                filteredData.sort((a, b) => {
                    const aMinPrice = Math.min(...Object.values(a.occupancy_rent).map(Number));
                    const bMinPrice = Math.min(...Object.values(b.occupancy_rent).map(Number));
                    return aMinPrice - bMinPrice;
                });
                break;
            case 'price-high':
                filteredData.sort((a, b) => {
                    const aMaxPrice = Math.max(...Object.values(a.occupancy_rent).map(Number));
                    const bMaxPrice = Math.max(...Object.values(b.occupancy_rent).map(Number));
                    return bMaxPrice - aMaxPrice;
                });
                break;
            case 'rating':
            default:
                filteredData.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
        }
        
        // Apply pagination
        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedData = filteredData.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            count: filteredData.length,
            data: paginatedData,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filteredData.length,
                pages: Math.ceil(filteredData.length / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to search PG data'
        });
    }
});

// ==================== PHASE 3: USER PROFILE & AUTH API ====================
// In-memory storage for demo purposes
let users = [];
let profiles = [];
let pgOwners = [];

// Gemini Integration - Create a simple Gemini service for the integrated server
let geminiService = null;
try {
    // Only initialize if API key is available
    if (process.env.GEMINI_API_KEY) {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        geminiService = genAI.getGenerativeModel({ model: 'gemini-pro' });
        console.log('✅ Gemini AI service initialized');
    } else {
        console.log('⚠️  GEMINI_API_KEY not found. AI features will use fallback methods.');
        console.log('💡 Add GEMINI_API_KEY to your .env file to enable full AI capabilities');
    }
} catch (error) {
    console.log('⚠️  Gemini AI service not available. Using fallback methods.');
    console.log('💡 Install @google/generative-ai package and add GEMINI_API_KEY to enable AI features');
}

// Enhanced recommendation endpoint with Gemini
app.get('/api/pg/recommend', async (req, res) => {
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const { location, maxPrice, minRating, foodType, gender, sharingType } = req.query;
        
        let filteredData = pgData;
        
        if (maxPrice) {
            const priceLimit = parseInt(maxPrice);
            filteredData = filteredData.filter(pg => {
                if (sharingType) {
                    // If sharingType is specified, check only that specific occupancy type
                    const occupancyPrice = pg.occupancy_rent?.[sharingType.toLowerCase()];
                    return occupancyPrice && Number(occupancyPrice) <= priceLimit;
                } else {
                    // If no sharingType specified, check if ANY occupancy type is within price range
                    return Object.values(pg.occupancy_rent || {}).some(rent => Number(rent) <= priceLimit);
                }
            });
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
        
        // Use Gemini for enhanced recommendations if available
        if (geminiService) {
            try {
                const prompt = `
Analyze these PGs and recommend the best ones based on typical user preferences:
- High ratings
- Good amenities (especially Wi-Fi)
- Reasonable pricing
- Good food options

PG List:
${filteredData.map((pg, index) => 
    `${index + 1}. ${pg.pg_name || pg.name}
   Rating: ${pg.rating}
   Price Range: ${JSON.stringify(pg.occupancy_rent)}
   Food: ${pg.food}
   Amenities: ${pg.amenities ? pg.amenities.join(', ') : 'Not specified'}
   Gender: ${pg.gender}`
).join('\n\n')}

Return the top 5 recommendations in JSON format with reasons for each recommendation.`;

                const result = await geminiService.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                // Extract JSON from response
                const jsonMatch = text.match(/\[.*\]/s);
                if (jsonMatch) {
                    const recommendations = JSON.parse(jsonMatch[0]);
                    res.json({
                        success: true,
                        count: recommendations.length,
                        data: recommendations,
                        type: 'AI Recommended (Powered by Gemini)'
                    });
                    return;
                }
            } catch (geminiError) {
                console.log('Gemini recommendation failed, using fallback:', geminiError.message);
            }
        }
        
        // Fallback to original recommendation logic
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
            type: 'AI Recommended (Basic Algorithm)'
        });
    } catch (error) {
        console.error('Recommendation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to load recommendations'
        });
    }
});

// Location-based search with simulated geocoding
app.get('/api/pg/nearby', async (req, res) => {
    const { lat, lng, radius = 5000, maxPrice, minRating, foodType, gender, amenities, sharingType } = req.query;
    
    // Check if any filters are provided (excluding lat/lng which are required for this endpoint)
    const hasFilters = maxPrice || minRating || foodType || gender || amenities || sharingType;
    
    // If no filters are selected, return empty results
    if (!hasFilters) {
        return res.json({
            success: true,
            count: 0,
            data: [],
            message: 'Please select at least one filter to search for PGs'
        });
    }
    
    if (!lat || !lng) {
        return res.status(400).json({
            success: false,
            error: 'Latitude and longitude are required'
        });
    }
    
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        let pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        // Add simulated coordinates to each PG for demo purposes
        // In a real app, you would use actual coordinates from your database
        pgData = pgData.map((pg, index) => ({
            ...pg,
            lat: 18.5168 + (Math.random() - 0.5) * 0.02, // Random around Wadgaon Sheri
            lng: 73.9014 + (Math.random() - 0.5) * 0.02
        }));
        
        // Calculate distance from given coordinates to each PG
        const calculateDistance = (lat1, lon1, lat2, lon2) => {
            const R = 6371; // Radius of the Earth in kilometers
            const dLat = (lat2 - lat1) * Math.PI / 180;
            const dLon = (lon2 - lon1) * Math.PI / 180;
            const a = 
                0.5 - Math.cos(dLat)/2 + 
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
                (1 - Math.cos(dLon))/2;
            return R * 2 * Math.asin(Math.sqrt(a)) * 1000; // Distance in meters
        };
        
        // Filter PGs within the specified radius
        let nearbyPGs = pgData.filter(pg => {
            const distance = calculateDistance(parseFloat(lat), parseFloat(lng), pg.lat, pg.lng);
            return distance <= parseInt(radius);
        });
        
        // Apply additional filters
        if (maxPrice) {
            const priceLimit = parseInt(maxPrice);
            nearbyPGs = nearbyPGs.filter(pg => {
                if (sharingType) {
                    // If sharingType is specified, check only that specific occupancy type
                    const occupancyPrice = pg.occupancy_rent?.[sharingType.toLowerCase()];
                    return occupancyPrice && Number(occupancyPrice) <= priceLimit;
                } else {
                    // If no sharingType specified, check if ANY occupancy type is within price range
                    return Object.values(pg.occupancy_rent || {}).some(rent => Number(rent) <= priceLimit);
                }
            });
        }
        
        if (minRating) {
            nearbyPGs = nearbyPGs.filter(pg => 
                pg.rating && pg.rating >= parseFloat(minRating)
            );
        }
        
        if (foodType === 'veg') {
            nearbyPGs = nearbyPGs.filter(pg => 
                pg.food && pg.food.includes('Included')
            );
        }
        
        if (gender) {
            nearbyPGs = nearbyPGs.filter(pg => 
                pg.gender.toLowerCase() === gender.toLowerCase()
            );
        }
        
        if (amenities) {
            const amenityList = amenities.split(',').map(a => a.trim().toLowerCase());
            nearbyPGs = nearbyPGs.filter(pg => 
                amenityList.every(amenity => 
                    pg.amenities && pg.amenities.toLowerCase().includes(amenity)
                )
            );
        }
        
        // Use Gemini for enhanced recommendations if available
        if (geminiService) {
            try {
                const prompt = `
Based on these filters and location, recommend the best PGs:
- Max Price: ${maxPrice || 'Not specified'}
- Min Rating: ${minRating || 'Not specified'}
- Food Type: ${foodType || 'Any'}
- Gender: ${gender || 'Any'}
- Amenities: ${amenities || 'Any'}

Available PGs in the area:
${nearbyPGs.map((pg, index) => 
    `${index + 1}. ${pg.pg_name || pg.name}
   Rating: ${pg.rating}
   Price Range: ${JSON.stringify(pg.occupancy_rent)}
   Food: ${pg.food}
   Amenities: ${pg.amenities ? pg.amenities.join(', ') : 'Not specified'}
   Gender: ${pg.gender}
   Distance: ${(calculateDistance(parseFloat(lat), parseFloat(lng), pg.lat, pg.lng) / 1000).toFixed(2)} km`
).join('\n\n')}

Return the top recommendations in JSON format with reasons for each recommendation.`;

                const result = await geminiService.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                // Extract JSON from response
                const jsonMatch = text.match(/\[.*\]/s);
                if (jsonMatch) {
                    const recommendations = JSON.parse(jsonMatch[0]);
                    res.json({
                        success: true,
                        count: recommendations.length,
                        data: recommendations,
                        type: 'AI Recommended (Location-Based)',
                        location: { lat: parseFloat(lat), lng: parseFloat(lng), radius: parseInt(radius) },
                        filtersApplied: { maxPrice, minRating, foodType, gender, amenities }
                    });
                    return;
                }
            } catch (geminiError) {
                console.log('Gemini location-based recommendation failed, using fallback:', geminiError.message);
            }
        }
        
        // Fallback to basic filtering with distances
        const pgsWithDistance = nearbyPGs.map(pg => ({
            ...pg,
            distance: calculateDistance(parseFloat(lat), parseFloat(lng), pg.lat, pg.lng)
        })).sort((a, b) => a.distance - b.distance); // Sort by distance
        
        res.json({
            success: true,
            count: pgsWithDistance.length,
            data: pgsWithDistance,
            type: 'Location-Based Search',
            location: { lat: parseFloat(lat), lng: parseFloat(lng), radius: parseInt(radius) },
            filtersApplied: { maxPrice, minRating, foodType, gender, amenities }
        });
    } catch (error) {
        console.error('Location-based search error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process location-based search'
        });
    }
});

// Natural language search endpoint
app.post('/api/pg/natural-search', async (req, res) => {
    const { query } = req.body;
    
    if (!query) {
        return res.status(400).json({
            success: false,
            error: 'Query is required'
        });
    }
    
    try {
        if (geminiService) {
            // Use Gemini to interpret the natural language query
            const prompt = `
Convert this natural language PG search query into structured search parameters:

Query: "${query}"

Return in JSON format:
{
  "location": "extracted location",
  "maxPrice": numeric price limit if mentioned,
  "minRating": numeric rating if mentioned,
  "gender": "gender preference if mentioned",
  "foodType": "food preference if mentioned",
  "amenities": ["array of desired amenities if mentioned"]
}`;

            const result = await geminiService.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            const jsonMatch = text.match(/\{.*\}/s);
            if (jsonMatch) {
                const structuredQuery = JSON.parse(jsonMatch[0]);
                
                // Now use the structured query to search
                const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
                const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
                
                let filteredData = pgData;
                
                if (structuredQuery.location) {
                    // Simple location matching
                    filteredData = filteredData.filter(pg => 
                        (pg.address || pg.location || '').toLowerCase().includes(structuredQuery.location.toLowerCase()) ||
                        (pg.pg_name || pg.name || '').toLowerCase().includes(structuredQuery.location.toLowerCase())
                    );
                }
                
                if (structuredQuery.maxPrice) {
                    filteredData = filteredData.filter(pg => 
                        Object.values(pg.occupancy_rent).some(rent => Number(rent) <= structuredQuery.maxPrice)
                    );
                }
                
                if (structuredQuery.minRating) {
                    filteredData = filteredData.filter(pg => 
                        pg.rating && pg.rating >= structuredQuery.minRating
                    );
                }
                
                if (structuredQuery.gender) {
                    filteredData = filteredData.filter(pg => 
                        pg.gender.toLowerCase() === structuredQuery.gender.toLowerCase()
                    );
                }
                
                if (structuredQuery.foodType) {
                    if (structuredQuery.foodType === 'veg') {
                        filteredData = filteredData.filter(pg => 
                            pg.food && pg.food.includes('Included')
                        );
                    }
                }
                
                if (structuredQuery.amenities && structuredQuery.amenities.length > 0) {
                    filteredData = filteredData.filter(pg => 
                        pg.amenities && structuredQuery.amenities.some(amenity => 
                            pg.amenities.toLowerCase().includes(amenity.toLowerCase())
                        )
                    );
                }
                
                res.json({
                    success: true,
                    originalQuery: query,
                    structuredQuery: structuredQuery,
                    count: filteredData.length,
                    data: filteredData,
                    aiProcessed: true
                });
                return;
            }
        }
        
        // Fallback: simple search based on the query string
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        const pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        const filteredData = pgData.filter(pg => 
            (pg.pg_name || pg.name || '').toLowerCase().includes(query.toLowerCase()) ||
            (pg.address || '').toLowerCase().includes(query.toLowerCase()) ||
            (pg.amenities || '').toLowerCase().includes(query.toLowerCase())
        );
        
        res.json({
            success: true,
            originalQuery: query,
            count: filteredData.length,
            data: filteredData,
            aiProcessed: false
        });
        
    } catch (error) {
        console.error('Natural language search error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process natural language query'
        });
    }
});

// Enhanced PG details endpoint
app.get('/api/pg/details/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const dataPath = path.join(__dirname, 'Phase1_Setup/wadgaon_sheri_pg_data.json');
        let pgData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        // Add proper IDs to the original data for matching
        pgData = pgData.map((pg, index) => {
            const pgId = pg.id || `${pg.pg_name || pg.name || 'pg'}_${index}`.replace(/\s+/g, '_').toLowerCase();
            return {
                ...pg,
                id: pgId
            };
        });
        
        // Decode the URL-encoded ID
        const decodedId = decodeURIComponent(id);
        
        const pg = pgData.find(p => 
            p.id == decodedId || 
            (p.pg_name && p.pg_name.toLowerCase().includes(decodedId.toLowerCase())) ||
            (p.name && p.name.toLowerCase().includes(decodedId.toLowerCase()))
        );
        
        if (!pg) {
            return res.status(404).json({
                success: false,
                error: 'PG not found'
            });
        }
        
        // Enhance PG details with Gemini if available
        if (geminiService) {
            try {
                const prompt = `
Generate detailed information about this PG property to enhance user experience:

PG Details:
- Name: ${pg.pg_name || pg.name}
- Location: ${pg.address}
- Prices: ${JSON.stringify(pg.occupancy_rent)}
- Rating: ${pg.rating}
- Gender: ${pg.gender}
- Food: ${pg.food}
- Amenities: ${pg.amenities ? pg.amenities.join(', ') : 'Not specified'}

Provide analysis in JSON format:
{
  "enhancedDescription": "detailed description highlighting key features",
  "keyFeatures": ["top 5 features that make this PG attractive"],
  "targetAudience": "ideal tenant profile",
  "valueProposition": "why someone should choose this PG",
  "nearbyFacilities": ["likely nearby facilities based on location"]
}`;

                const result = await geminiService.generateContent(prompt);
                const response = await result.response;
                const text = response.text();
                
                const jsonMatch = text.match(/\{.*\}/s);
                if (jsonMatch) {
                    const analysis = JSON.parse(jsonMatch[0]);
                    res.json({
                        success: true,
                        data: { ...pg, ...analysis }
                    });
                    return;
                }
            } catch (geminiError) {
                console.log('Gemini enhancement failed, returning basic details:', geminiError.message);
            }
        }
        
        // Return basic details if Gemini is not available
        res.json({
            success: true,
            data: pg
        });
        
    } catch (error) {
        console.error('PG details error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to load PG details'
        });
    }
});

// Login endpoint
app.post('/api/v3/login', (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                userType: user.userType
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
});

// Get user profile
app.get('/api/v3/profile/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const profile = profiles.find(p => p.userId === userId);
        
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
        console.error('Profile fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile'
        });
    }
});

// Update user profile
app.put('/api/v3/profile/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const updates = req.body;
        
        const profileIndex = profiles.findIndex(p => p.userId === userId);
        if (profileIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found'
            });
        }
        
        profiles[profileIndex] = { ...profiles[profileIndex], ...updates };
        
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: profiles[profileIndex]
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
});

// Get PG owner profile
app.get('/api/v3/pg-owner/:ownerId', (req, res) => {
    try {
        const { ownerId } = req.params;
        const owner = pgOwners.find(o => o.ownerId === ownerId);
        
        if (!owner) {
            return res.status(404).json({
                success: false,
                message: 'PG owner not found'
            });
        }
        
        res.json({
            success: true,
            data: owner
        });
    } catch (error) {
        console.error('PG owner fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch PG owner profile'
        });
    }
});

// ==================== OTP MOCK API ====================
// In-memory storage for OTPs
const otpStorage = new Map();

app.post('/api/v3/send-otp', (req, res) => {
    try {
        const { email, phone, method } = req.body;
        
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store OTP with expiration (5 minutes)
        const expiration = Date.now() + 5 * 60 * 1000;
        otpStorage.set(email, { otp, expiration, method });
        
        // In demo mode, return the OTP
        res.json({
            success: true,
            message: `OTP sent to ${method}`,
            demoOtp: otp // Remove this in production
        });
        
        console.log(`🔐 Demo OTP for ${email}: ${otp}`);
    } catch (error) {
        console.error('OTP send error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send OTP'
        });
    }
});

app.post('/api/v3/verify-otp', (req, res) => {
    try {
        const { email, otp } = req.body;
        
        const storedOtp = otpStorage.get(email);
        
        if (!storedOtp) {
            return res.status(400).json({
                success: false,
                message: 'No OTP found for this email'
            });
        }
        
        if (Date.now() > storedOtp.expiration) {
            otpStorage.delete(email);
            return res.status(400).json({
                success: false,
                message: 'OTP has expired'
            });
        }
        
        if (storedOtp.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP'
            });
        }
        
        // OTP verified, remove it
        otpStorage.delete(email);
        
        res.json({
            success: true,
            message: 'OTP verified successfully'
        });
    } catch (error) {
        console.error('OTP verify error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify OTP'
        });
    }
});

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'PGwala API is running',
        timestamp: new Date().toISOString(),
        versions: {
            phase1: 'Basic Search API',
            phase2: 'Enhanced Search API', 
            phase3: 'User Profiles & Auth API'
        }
    });
});

// ==================== SERVE MAIN FRONTEND ====================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Phase1_Setup/pgwala-frontend/index.html'));
});

// Catch-all for client-side routing
app.get('/search-results.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'pgwala-frontend/index.html'));
});

app.get('/search.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'pgwala-frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 PGwala Integrated Application Started!
=========================================
🌐 Frontend: http://localhost:${PORT}
📡 API Endpoints:
   - Phase 1 Search: http://localhost:${PORT}/api/pg/search
   - Phase 2 Enhanced Search: http://localhost:${PORT}/api/v2/search  
   - Phase 3 Auth: http://localhost:${PORT}/api/v3/register
   - Health Check: http://localhost:${PORT}/api/health

📁 Available Phases:
   - Phase 1 (Basic): http://localhost:${PORT}/phase1
   - Phase 2 (Search): http://localhost:${PORT}/phase2
   - Phase 3 (Profiles): http://localhost:${PORT}/phase3

💡 Demo Credentials:
   - Email: test@example.com
   - Password: password123
   - OTP: Check console logs (demo mode)
    `);
});