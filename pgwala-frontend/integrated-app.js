// PGwala Integrated Application
const API_BASE = 'http://localhost:3000/api';

// DOM Elements
const authSection = document.getElementById('auth-section');
const userSection = document.getElementById('user-section');
const userName = document.getElementById('user-name');
const searchSection = document.getElementById('search');
const resultsContainer = document.getElementById('results');
const loadingElement = document.getElementById('loading');
const noResultsElement = document.getElementById('no-results');

// State
let currentUser = null;
let currentSearchResults = [];

// Function to generate a placeholder image based on PG name
function generatePlaceholderImage(name, width = 400, height = 300) {
    if (!name) return 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=' + width + '&h=' + height;
    
    // Create a simple hash of the name to generate a consistent color
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Generate RGB values from the hash
    const r = (hash >> 16) & 255;
    const g = (hash >> 8) & 255;
    const b = hash & 255;
    
    // Use placehold.co to generate colored placeholders with text
    const initials = name.substring(0, 2).toUpperCase();
    return `https://placehold.co/${width}x${height}/${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}/white?text=${initials}`;
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 PGwala Integrated App Initialized');
    
    // Check if user is already logged in
    checkLoginStatus();
    
    // Setup event listeners
    setupEventListeners();
    
    // Smooth scrolling for navigation
    setupSmoothScrolling();
});

// Check login status
function checkLoginStatus() {
    const userData = localStorage.getItem('pgwalaUser');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
            updateAuthUI(true);
        } catch (e) {
            console.error('Error parsing user data:', e);
            localStorage.removeItem('pgwalaUser');
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    // Search form submission
    document.getElementById('location').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchPGs();
        }
    });
    
    // Filter changes
    document.getElementById('sortBy').addEventListener('change', applyFilters);
    
    // Amenity filters
    document.querySelectorAll('.amenity-filter').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
}

// Setup smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Update authentication UI
function updateAuthUI(isLoggedIn) {
    if (isLoggedIn && currentUser) {
        authSection.style.display = 'none';
        userSection.style.display = 'flex';
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    } else {
        authSection.style.display = 'flex';
        userSection.style.display = 'none';
        userName.textContent = '';
    }
}

// Search PGs function
async function searchPGs() {
    const location = document.getElementById('location').value.trim();
    const maxPrice = document.getElementById('maxPrice').value;
    const minRating = document.getElementById('minRating').value;
    const vegOnly = document.getElementById('vegOnly').checked;
    const femaleOnly = document.getElementById('femaleOnly').checked;
    const maleOnly = document.getElementById('maleOnly').checked;
    
    if (!location) {
        alert('Please enter a location');
        return;
    }
    
    // Show loading state
    showLoading(true);
    searchSection.style.display = 'block';
    resultsContainer.innerHTML = '';
    noResultsElement.style.display = 'none';
    
    try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append('location', location);
        
        if (maxPrice) params.append('maxPrice', maxPrice);
        if (minRating) params.append('minRating', minRating);
        if (vegOnly) params.append('foodType', 'veg');
        if (femaleOnly) params.append('gender', 'female');
        if (maleOnly) params.append('gender', 'male');
        
        // Try Phase 2 enhanced search first, fallback to Phase 1
        let response = await fetch(`${API_BASE}/v2/search?${params}`);
        let data;
        
        if (response.ok) {
            data = await response.json();
            if (data.success) {
                displayResults(data.data, 'Enhanced Search (Phase 2)');
                currentSearchResults = data.data;
                return;
            }
        }
        
        // Fallback to Phase 1 basic search
        response = await fetch(`${API_BASE}/pg/search?${params}`);
        data = await response.json();
        
        if (data.success) {
            displayResults(data.data, 'Basic Search (Phase 1)');
            currentSearchResults = data.data;
        } else {
            throw new Error(data.error || 'Search failed');
        }
        
    } catch (error) {
        console.error('Search error:', error);
        showError('Failed to search PGs. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Display search results
function displayResults(pgList, searchType = 'Search Results') {
    resultsContainer.innerHTML = '';
    
    if (!pgList || pgList.length === 0) {
        noResultsElement.style.display = 'block';
        return;
    }
    
    noResultsElement.style.display = 'none';
    
    // Add search type indicator
    const typeIndicator = document.createElement('div');
    typeIndicator.className = 'mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200';
    typeIndicator.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-info-circle text-blue-600 mr-2"></i>
            <span class="text-blue-800 font-medium">${searchType} - ${pgList.length} results found</span>
        </div>
    `;
    resultsContainer.appendChild(typeIndicator);
    
    // Display PG cards
    pgList.forEach(pg => {
        const card = createPGCard(pg);
        resultsContainer.appendChild(card);
    });
}

// Create PG card element
function createPGCard(pg) {
    const card = document.createElement('div');
    card.className = 'result-card bg-white rounded-xl shadow-sm border hover:shadow-lg transition overflow-hidden';
    
    // Calculate min/max prices
    const prices = Object.values(pg.occupancy_rent || {}).map(p => Number(p)).filter(p => !isNaN(p));
    const minPrice = prices.length > 0 ? Math.min(...prices) : 'N/A';
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 'N/A';
    
    // Generate image URL (use pg.image if available, otherwise generate placeholder)
    const imageUrl = pg.image || generatePlaceholderImage(pg.name || pg.pg_name, 400, 300);
    
    card.innerHTML = `
        <div class="p-6">
            <div class="flex flex-col md:flex-row gap-6">
                <div class="md:w-1/3">
                    <img src="${imageUrl}" alt="${pg.name || pg.pg_name || 'PG'}" class="w-full h-48 object-cover rounded-lg">
                </div>
                <div class="md:w-2/3">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-gray-900 mb-1">${pg.name || pg.pg_name || 'PG Name'}</h3>
                            <p class="text-gray-600 flex items-center">
                                <i class="fas fa-map-marker-alt mr-2 text-red-500"></i>
                                ${pg.location || pg.address || 'Location not specified'}
                            </p>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold text-blue-600">₹${minPrice}${minPrice !== maxPrice ? ` - ₹${maxPrice}` : ''}</div>
                            <div class="text-sm text-gray-500">per month</div>
                        </div>
                    </div>
            
            <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <div class="text-sm text-gray-500">Rating</div>
                    <div class="flex items-center">
                        <i class="fas fa-star text-yellow-400 mr-1"></i>
                        <span class="font-semibold">${pg.rating || 'N/A'}</span>
                        <span class="text-gray-400 text-sm ml-1">/5</span>
                    </div>
                </div>
                <div>
                    <div class="text-sm text-gray-500">Gender</div>
                    <div class="font-medium">${pg.gender || 'Any'}</div>
                </div>
            </div>
            
            ${pg.food ? `
            <div class="mb-4">
                <div class="text-sm text-gray-500 mb-1">Food</div>
                <div class="font-medium text-green-600">${pg.food}</div>
            </div>
            ` : ''}
            
            ${pg.amenities ? `
            <div class="mb-4">
                <div class="text-sm text-gray-500 mb-2">Amenities</div>
                <div class="flex flex-wrap gap-2">
                    ${pg.amenities.split(',').map(amenity => 
                        `<span class="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">${amenity.trim()}</span>`
                    ).join('')}
                </div>
            </div>
            ` : ''}
            
            <div class="flex justify-between items-center pt-4 border-t border-gray-100">
                <button onclick="viewPGDetails('${pg.id || Math.random()}')" 
                        class="text-blue-600 hover:text-blue-800 font-medium flex items-center">
                    <i class="fas fa-eye mr-2"></i>View Details
                </button>
                <button onclick="contactOwner('${pg.id || Math.random()}')" 
                        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center">
                    <i class="fas fa-phone mr-2"></i>Contact
                </button>
            </div>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

// Apply filters to current results
function applyFilters() {
    if (!currentSearchResults.length) return;
    
    const sortBy = document.getElementById('sortBy').value;
    const amenityFilters = Array.from(document.querySelectorAll('.amenity-filter:checked'))
        .map(cb => cb.value);
    
    let filteredResults = [...currentSearchResults];
    
    // Apply amenity filters
    if (amenityFilters.length > 0) {
        filteredResults = filteredResults.filter(pg => {
            const amenities = (pg.amenities || '').toLowerCase();
            return amenityFilters.every(amenity => 
                amenities.includes(amenity.toLowerCase())
            );
        });
    }
    
    // Apply sorting
    switch (sortBy) {
        case 'price-low':
            filteredResults.sort((a, b) => {
                const aMin = Math.min(...Object.values(a.occupancy_rent || {}).map(Number));
                const bMin = Math.min(...Object.values(b.occupancy_rent || {}).map(Number));
                return aMin - bMin;
            });
            break;
        case 'price-high':
            filteredResults.sort((a, b) => {
                const aMax = Math.max(...Object.values(a.occupancy_rent || {}).map(Number));
                const bMax = Math.max(...Object.values(b.occupancy_rent || {}).map(Number));
                return bMax - aMax;
            });
            break;
        case 'rating':
        default:
            filteredResults.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
    }
    
    displayResults(filteredResults, 'Filtered Results');
}

// Reset search
function resetSearch() {
    document.getElementById('location').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('minRating').value = '';
    document.getElementById('vegOnly').checked = false;
    document.getElementById('femaleOnly').checked = false;
    document.getElementById('maleOnly').checked = false;
    
    searchSection.style.display = 'none';
    currentSearchResults = [];
}

// Show loading state
function showLoading(show) {
    if (show) {
        loadingElement.style.display = 'block';
        document.getElementById('search-text').textContent = 'Searching...';
    } else {
        loadingElement.style.display = 'none';
        document.getElementById('search-text').textContent = 'Search PGs';
    }
}

// Show error message
function showError(message) {
    alert(message);
}

// View PG details
function viewPGDetails(pgId) {
    const pg = currentSearchResults.find(p => p.id == pgId);
    if (pg) {
        // Navigate to PG details page with the PG ID
        window.location.href = `pg-details.html?id=${encodeURIComponent(pgId)}&name=${encodeURIComponent(pg.name || pg.pg_name)}`;
    } else {
        alert('PG not found. Please try searching again.');
    }
}

// Contact owner
function contactOwner(pgId) {
    const pg = currentSearchResults.find(p => p.id == pgId);
    if (pg) {
        alert(`Contact Information:\n\nFor ${pg.name}\n\nIn a real implementation, this would:\n- Show owner contact details\n- Enable messaging\n- Provide booking options`);
    }
}

// Authentication functions
function showAuthModal(mode) {
    // Simple modal implementation
    const modalHtml = `
        <div id="auth-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold text-gray-900">${mode === 'login' ? 'Login' : 'Sign Up'}</h2>
                    <button onclick="closeAuthModal()" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                </div>
                
                <form id="auth-form" class="space-y-4">
                    ${mode === 'signup' ? `
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                        <input type="text" id="firstName" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                        <input type="text" id="lastName" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                        <input type="tel" id="phone" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    ` : ''}
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input type="email" id="email" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input type="password" id="password" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    ${mode === 'signup' ? `
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">User Type</label>
                        <select id="userType" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            <option value="tenant">Tenant (Looking for PG)</option>
                            <option value="pg_owner">PG Owner</option>
                        </select>
                    </div>
                    ` : ''}
                    <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium">
                        ${mode === 'login' ? 'Login' : 'Sign Up'}
                    </button>
                </form>
                
                <div class="mt-4 text-center">
                    <a href="#" onclick="toggleAuthMode('${mode}')" class="text-blue-600 hover:text-blue-800">
                        ${mode === 'login' ? 'Need an account? Sign Up' : 'Already have an account? Login'}
                    </a>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    document.getElementById('auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (mode === 'login') {
            await loginUser();
        } else {
            await registerUser();
        }
    });
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.remove();
}

function toggleAuthMode(currentMode) {
    closeAuthModal();
    showAuthModal(currentMode === 'login' ? 'signup' : 'login');
}

async function registerUser() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('userType').value;
    
    try {
        const response = await fetch(`${API_BASE}/v3/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email, password, firstName, lastName, phone, userType
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Registration successful! You can now login.');
            closeAuthModal();
            showAuthModal('login');
        } else {
            alert('Registration failed: ' + data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed. Please try again.');
    }
}

async function loginUser() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE}/v3/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.data;
            localStorage.setItem('pgwalaUser', JSON.stringify(currentUser));
            updateAuthUI(true);
            closeAuthModal();
            alert('Login successful! Welcome back.');
        } else {
            alert('Login failed: ' + data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('pgwalaUser');
        updateAuthUI(false);
        alert('You have been logged out.');
    }
}

// Health check
async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        console.log('API Health:', data);
    } catch (error) {
        console.error('Health check failed:', error);
    }
}

// Run health check on load
checkHealth();