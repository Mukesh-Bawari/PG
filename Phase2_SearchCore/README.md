# PGwala - Phase 2: SearchCore

This phase implements an enhanced search functionality for the PG accommodation platform with advanced filtering, sorting, and search capabilities.

## Features

### Enhanced Search API
- `/api/v2/pg/search` - Advanced search with multiple filter options
- `/api/v2/pg/advanced-search` - POST endpoint for complex search queries
- `/api/v2/pg/suggestions` - Get search suggestions as users type
- `/api/v2/pg/locations` - Get available locations for search

### Search Capabilities
- **Multi-criteria filtering**: Location, price, rating, food type, gender, occupancy, amenities
- **Advanced sorting**: Price (low to high, high to low), rating, distance, newest, name
- **Pagination**: Built-in pagination support for large result sets
- **Fuzzy search**: Tolerance for typos and partial matches
- **Search suggestions**: Real-time suggestions as users type

### Filter Options
- **Location**: Search by location name
- **Price Range**: Maximum and minimum price filters
- **Rating**: Minimum rating requirement
- **Food Type**: Veg, non-veg, or both
- **Gender**: Male, female, or both
- **Occupancy**: Single, double, triple sharing options
- **Amenities**: WiFi, AC, laundry, CCTV, etc.

### Technical Implementation
- Modular architecture with services and utilities
- Input sanitization to prevent injection attacks
- Comprehensive error handling
- Performance optimizations
- Flexible API design for future enhancements

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

The server will run on `http://localhost:3002`

## API Endpoints

### GET /api/v2/pg/search
Main search endpoint with query parameters:
- `location` - Location to search in
- `maxPrice` - Maximum price allowed
- `minRating` - Minimum rating required
- `foodType` - Food preference (veg/nonveg/both)
- `gender` - Gender preference (male/female/both)
- `occupancy` - Occupancy type (single/double/triple)
- `amenities` - Comma-separated list of required amenities
- `sortBy` - Sorting option (price-low, price-high, rating, distance, newest, name)
- `page` - Page number for pagination
- `limit` - Number of results per page

### POST /api/v2/pg/advanced-search
Advanced search with JSON body containing complex search criteria.

### GET /api/v2/pg/suggestions
Get search suggestions based on query parameter.

### GET /api/v2/pg/locations
Get all available locations in the dataset.

## Future Enhancements
- Integration with mapping services
- Saved searches functionality
- Search history
- AI-powered recommendations
- Geolocation-based search
- Search analytics