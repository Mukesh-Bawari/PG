// PGwala Frontend Logic
document.addEventListener('DOMContentLoaded', () => {
    console.log('PGwala Frontend Initialized');

    // Login button functionality
    const loginLink = document.getElementById('login-link');
    if (loginLink) {
        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            showAuthModal('login');
        });
    }
    
    // Search functionality
    const searchInput = document.getElementById('locationSearch');
    const searchBtn = document.querySelector('button');

    if (searchBtn) {
        searchBtn.addEventListener('click', async () => {
            const location = searchInput.value;
            if (location) {
                // Navigate to search results page with location
                window.location.href = `../Phase1_Setup/pgwala-frontend/search-results.html?location=${encodeURIComponent(location)}`;
            } else {
                alert('Please enter a location to search.');
            }
        });
        
        // Also allow Enter key to trigger search
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
    }
});

// Show authentication modal
function showAuthModal(mode) {
    // Remove existing modal if present
    const existingModal = document.getElementById('auth-modal');
    if (existingModal) existingModal.remove();
    
    // Create modal HTML
    const modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl p-4 w-full max-w-md max-h-[90vh] overflow-y-auto relative">
            <button id="close-modal" class="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold z-10">&times;</button>
            <div class="flex justify-between items-center mb-4 pt-8">
                <h2 class="text-2xl font-bold text-navy">${mode === 'login' ? 'Login' : 'Sign Up'}</h2>
            </div>
            
            <!-- Social Login Buttons -->
            <div class="mb-6">
                <div class="grid grid-cols-2 gap-3">
                    <button id="google-login" class="flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        <span class="truncate">Google</span>
                    </button>
                    <button id="facebook-login" class="flex items-center justify-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                        <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        <span class="truncate">Facebook</span>
                    </button>
                </div>
                <div class="relative my-4">
                    <div class="absolute inset-0 flex items-center">
                        <div class="w-full border-t border-gray-300"></div>
                    </div>
                    <div class="relative flex justify-center text-sm">
                        <span class="px-2 bg-white text-gray-500">Or continue with</span>
                    </div>
                </div>
            </div>
            
            <form id="${mode}-form">
                ${mode === 'signup' ? `
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="firstName">First Name</label>
                    <input type="text" id="firstName" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
                </div>
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="lastName">Last Name</label>
                    <input type="text" id="lastName" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
                </div>
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="phone">Phone</label>
                    <input type="tel" id="phone" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
                </div>
                ` : ''}
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="email">${mode === 'login' ? 'Email' : 'Email'}</label>
                    <input type="email" id="${mode === 'login' ? 'loginEmail' : 'signupEmail'}" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
                </div>
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="password">${mode === 'login' ? 'Password' : 'Password'}</label>
                    <input type="password" id="${mode === 'login' ? 'loginPassword' : 'signupPassword'}" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" required>
                </div>
                ${mode === 'signup' ? `
                <div class="mb-3">
                    <label class="block text-gray-700 mb-1 text-sm" for="userType">User Type</label>
                    <select id="userType" class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                        <option value="tenant">Tenant (Looking for PG)</option>
                        <option value="pg_owner">PG Owner</option>
                    </select>
                </div>
                ` : ''}
                <button type="submit" class="w-full bg-navy text-white py-2 rounded-md hover:bg-black transition text-sm mt-4">${mode === 'login' ? 'Login' : 'Sign Up'}</button>
            </form>
            
            <div class="mt-4 text-center pb-2">
                <a href="#" id="toggle-mode" class="text-navy hover:underline text-sm">${mode === 'login' ? 'Need an account? Sign Up' : 'Already have an account? Login'}</a>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal event
    document.getElementById('close-modal').addEventListener('click', closeModal);
    
    // Social login buttons
    const googleBtn = document.getElementById('google-login');
    const facebookBtn = document.getElementById('facebook-login');
    
    if (googleBtn) {
        googleBtn.addEventListener('click', () => {
            handleSocialLogin('google', mode);
        });
    }
    
    if (facebookBtn) {
        facebookBtn.addEventListener('click', () => {
            handleSocialLogin('facebook', mode);
        });
    }
    
    // Toggle between login and signup
    document.getElementById('toggle-mode').addEventListener('click', (e) => {
        e.preventDefault();
        const newMode = mode === 'login' ? 'signup' : 'login';
        closeModal();
        showAuthModal(newMode);
    });
    
    // Form submission
    document.getElementById(`${mode}-form`).addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (mode === 'login') {
            await loginUser();
        } else {
            await registerUser();
        }
    });
}

// Close modal function
function closeModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.remove();
    }
}

// Login user function
async function loginUser() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch('http://localhost:3003/api/v3/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Login successful! Welcome back.');
            closeModal();
            // Store user info in localStorage
            localStorage.setItem('currentUser', JSON.stringify(data.data));
            // Update UI to show logged in state
            updateLoginUI(true, data.data.firstName);
        } else {
            alert('Login failed: ' + data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
}

// Register user function
async function registerUser() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const userType = document.getElementById('userType').value;
    
    try {
        const response = await fetch('http://localhost:3003/api/v3/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password,
                firstName,
                lastName,
                phone,
                userType
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Registration successful! You can now login.');
            closeModal();
            // Switch to login mode
            showAuthModal('login');
        } else {
            alert('Registration failed: ' + data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred during registration. Please try again.');
    }
}

// Update login UI based on login status
function updateLoginUI(isLoggedIn, userName = '') {
    const loginLink = document.getElementById('login-link');
    if (loginLink) {
        if (isLoggedIn) {
            loginLink.textContent = userName || 'Profile';
            loginLink.href = '#'; // In a real app, this would link to profile
            loginLink.onclick = null; // Remove previous event listener
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = '#';
            loginLink.onclick = (e) => {
                e.preventDefault();
                showAuthModal('login');
            };
        }
    }
}

// Check if user is already logged in on page load
window.addEventListener('load', () => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        try {
            const user = JSON.parse(currentUser);
            updateLoginUI(true, user.firstName);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    // Check for OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const user = urlParams.get('user');
    const error = urlParams.get('error');
    
    if (token && user) {
        try {
            const userData = JSON.parse(decodeURIComponent(user));
            localStorage.setItem('currentUser', JSON.stringify(userData));
            localStorage.setItem('authToken', token);
            updateLoginUI(true, userData.firstName);
            // Clear URL parameters
            window.history.replaceState({}, document.title, window.location.pathname);
            alert('Login successful with ' + (userData.provider || 'OAuth') + '!');
        } catch (e) {
            console.error('Error parsing OAuth user data:', e);
        }
    } else if (error) {
        alert('Authentication failed: ' + error);
        // Clear URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});

// Handle social login
function handleSocialLogin(provider, mode) {
    console.log(`Initiating ${provider} ${mode}...`);
    
    // In a real implementation, this would redirect to OAuth provider
    const baseUrl = window.location.origin;
    
    if (provider === 'google') {
        // Google OAuth - in production, you'd use your actual client ID
        const googleClientId = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
        const redirectUri = encodeURIComponent(`${baseUrl}/auth/google/callback`);
        const scope = encodeURIComponent('email profile');
        
        // This would be the actual Google OAuth URL in production:
        const authUrl = `https://accounts.google.com/oauth/authorize?client_id=${googleClientId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code&access_type=offline`;
        
        // For demo purposes, showing what would happen
        alert('Google OAuth would redirect to:\n' + authUrl + '\n\nIn production, replace "YOUR_GOOGLE_CLIENT_ID" with your actual Google OAuth client ID.');
        
        // Uncomment this line for actual implementation:
        // window.location.href = authUrl;
        
    } else if (provider === 'facebook') {
        // Facebook OAuth - in production, you'd use your actual app ID
        const facebookAppId = 'YOUR_FACEBOOK_APP_ID';
        const redirectUri = encodeURIComponent(`${baseUrl}/auth/facebook/callback`);
        const scope = 'email,public_profile';
        
        // This would be the actual Facebook OAuth URL in production:
        const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${facebookAppId}&redirect_uri=${redirectUri}&scope=${scope}`;
        
        // For demo purposes, showing what would happen
        alert('Facebook OAuth would redirect to:\n' + authUrl + '\n\nIn production, replace "YOUR_FACEBOOK_APP_ID" with your actual Facebook App ID.');
        
        // Uncomment this line for actual implementation:
        // window.location.href = authUrl;
    }
    
    // Close the modal after initiating OAuth
    closeModal();
}