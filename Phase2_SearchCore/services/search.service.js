/**
 * Search Service - Core functionality for enhanced PG search
 */

class SearchService {
    /**
     * Filter PGs based on multiple criteria
     */
    filterPGs(pgData, filters) {
        let filteredData = [...pgData];

        // Location filter
        if (filters.location) {
            const location = filters.location.toLowerCase();
            filteredData = filteredData.filter(pg => 
                pg.address.toLowerCase().includes(location)
            );
        }

        // Price filter
        if (filters.maxPrice) {
            const maxPrice = parseInt(filters.maxPrice);
            filteredData = filteredData.filter(pg => 
                Object.values(pg.occupancy_rent).some(rent => Number(rent) <= maxPrice)
            );
        }

        // Rating filter
        if (filters.minRating) {
            const minRating = parseFloat(filters.minRating);
            filteredData = filteredData.filter(pg => 
                pg.rating && pg.rating >= minRating
            );
        }

        // Food type filter
        if (filters.foodType) {
            if (filters.foodType === 'veg') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.toLowerCase().includes('included') && !pg.food.toLowerCase().includes('non')
                );
            } else if (filters.foodType === 'nonveg') {
                filteredData = filteredData.filter(pg => 
                    pg.food && pg.food.toLowerCase().includes('non')
                );
            } else if (filters.foodType === 'both') {
                filteredData = filteredData.filter(pg => 
                    pg.food && (pg.food.toLowerCase().includes('included') || pg.food.toLowerCase().includes('non'))
                );
            }
        }

        // Gender filter
        if (filters.gender) {
            filteredData = filteredData.filter(pg => 
                pg.gender.toLowerCase() === filters.gender.toLowerCase()
            );
        }

        // Occupancy filter
        if (filters.occupancy) {
            const occupancyTypes = Array.isArray(filters.occupancy) ? filters.occupancy : [filters.occupancy];
            filteredData = filteredData.filter(pg => 
                occupancyTypes.some(type => pg.occupancy_rent.hasOwnProperty(type))
            );
        }

        // Amenities filter
        if (filters.amenities) {
            const amenitiesList = Array.isArray(filters.amenities) ? filters.amenities : [filters.amenities];
            filteredData = filteredData.filter(pg => 
                amenitiesList.every(amenity => 
                    pg.amenities && pg.amenities.some(pgAmenity => 
                        pgAmenity.toLowerCase().includes(amenity.toLowerCase())
                    )
                )
            );
        }

        return filteredData;
    }

    /**
     * Sort PGs based on various criteria
     */
    sortPGs(pgData, sortBy) {
        if (!sortBy) return pgData;

        switch (sortBy) {
            case 'price-low':
                return pgData.sort((a, b) => {
                    const minA = Math.min(...Object.values(a.occupancy_rent));
                    const minB = Math.min(...Object.values(b.occupancy_rent));
                    return minA - minB;
                });
            
            case 'price-high':
                return pgData.sort((a, b) => {
                    const minA = Math.min(...Object.values(a.occupancy_rent));
                    const minB = Math.min(...Object.values(b.occupancy_rent));
                    return minB - minA;
                });
            
            case 'rating':
                return pgData.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            
            case 'distance': // Assuming we had distance data
                return pgData.sort((a, b) => (a.distance || 0) - (b.distance || 0));
            
            case 'newest': // Assuming we had date added data
                return pgData.sort((a, b) => new Date(b.date_added) - new Date(a.date_added));
            
            case 'name':
                return pgData.sort((a, b) => a.pg_name.localeCompare(b.pg_name));
            
            default:
                return pgData.sort((a, b) => (b.rating || 0) - (a.rating || 0)); // Default to highest rated
        }
    }

    /**
     * Perform advanced search with fuzzy matching
     */
    advancedSearch(pgData, searchData) {
        let filteredData = [...pgData];

        // Name search
        if (searchData.name) {
            const nameQuery = searchData.name.toLowerCase();
            filteredData = filteredData.filter(pg => 
                pg.pg_name.toLowerCase().includes(nameQuery)
            );
        }

        // Address search
        if (searchData.address) {
            const addressQuery = searchData.address.toLowerCase();
            filteredData = filteredData.filter(pg => 
                pg.address.toLowerCase().includes(addressQuery)
            );
        }

        // Price range search
        if (searchData.priceRange) {
            const { min, max } = searchData.priceRange;
            filteredData = filteredData.filter(pg => {
                const rents = Object.values(pg.occupancy_rent);
                return rents.some(rent => {
                    const rentValue = Number(rent);
                    return (!min || rentValue >= min) && (!max || rentValue <= max);
                });
            });
        }

        // Multiple amenities search
        if (searchData.amenities && Array.isArray(searchData.amenities)) {
            filteredData = filteredData.filter(pg => 
                searchData.amenities.every(amenity => 
                    pg.amenities && pg.amenities.some(pgAmenity => 
                        pgAmenity.toLowerCase().includes(amenity.toLowerCase())
                    )
                )
            );
        }

        // Additional filters
        if (searchData.filters) {
            filteredData = this.filterPGs(filteredData, searchData.filters);
        }

        return filteredData;
    }

    /**
     * Get search suggestions based on query
     */
    getSuggestions(pgData, query) {
        if (!query) return [];

        const lowerQuery = query.toLowerCase();
        const suggestions = new Set();

        // Look for matching names
        pgData
            .filter(pg => pg.pg_name.toLowerCase().includes(lowerQuery))
            .slice(0, 5)
            .forEach(pg => suggestions.add(pg.pg_name));

        // Look for matching addresses
        pgData
            .filter(pg => pg.address.toLowerCase().includes(lowerQuery))
            .slice(0, 5)
            .forEach(pg => suggestions.add(pg.address));

        // Look for matching amenities
        pgData.forEach(pg => {
            if (pg.amenities) {
                pg.amenities
                    .filter(amenity => amenity.toLowerCase().includes(lowerQuery))
                    .slice(0, 5)
                    .forEach(amenity => suggestions.add(amenity));
            }
        });

        return Array.from(suggestions).slice(0, 10);
    }

    /**
     * Calculate similarity score for fuzzy search
     */
    calculateSimilarity(str1, str2) {
        const s1 = str1.toLowerCase();
        const s2 = str2.toLowerCase();
        
        if (s1 === s2) return 1;
        if (s1.length === 0 || s2.length === 0) return 0;
        if (s1.length === 1 && s2.length === 1) return 0;
        if (s1.length > s2.length) {
            [s1, s2] = [s2, s1]; // Swap so s1 is the shorter string
        }
        
        let sum = 0;
        for (let i = 0; i < s1.length; i++) {
            if (s2.includes(s1[i])) {
                sum++;
            }
        }
        
        return sum / s2.length;
    }

    /**
     * Perform fuzzy search
     */
    fuzzySearch(pgData, query, threshold = 0.3) {
        const lowerQuery = query.toLowerCase();
        return pgData.filter(pg => {
            // Check in PG name
            if (pg.pg_name.toLowerCase().includes(lowerQuery)) return true;
            
            // Check in address
            if (pg.address.toLowerCase().includes(lowerQuery)) return true;
            
            // Check in amenities
            if (pg.amenities && pg.amenities.some(amenity => 
                amenity.toLowerCase().includes(lowerQuery))) return true;
            
            // Fuzzy matching
            const nameScore = this.calculateSimilarity(query, pg.pg_name);
            const addressScore = this.calculateSimilarity(query, pg.address);
            
            return nameScore >= threshold || addressScore >= threshold;
        });
    }
}

module.exports = new SearchService();