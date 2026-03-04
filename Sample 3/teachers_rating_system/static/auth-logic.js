/* ==========================================
   AUTHENTICATION LOGIC - ENHANCED
   Admin Login with Password Toggle & Validation
   ========================================== */

// ========== AUTHENTICATION CONFIG ==========
const AUTH_CONFIG = {
    credentials: {
        'admin': '123',
        'principal': '123'
    },
    maxAttempts: 3,
    lockoutDuration: 300000, // 5 minutes (300,000 ms)
    sessionTimeout: 1800000  // 30 minutes (1,800,000 ms)
};

// Create a normalized (lowercase) credentials map for case-insensitive checks
const NORMALIZED_CREDENTIALS = {};
Object.keys(AUTH_CONFIG.credentials).forEach(k => {
    NORMALIZED_CREDENTIALS[k.toLowerCase()] = AUTH_CONFIG.credentials[k];
});

let loginAttempts = {};
let lockedOutUsers = {};

console.log('🔐 Authentication module loaded');

// ========== PASSWORD TOGGLE (EYE ICON) ==========
function initPasswordToggle() {
    console.log('🔐 Initializing password eye toggle...');

    const toggleButtons = document.querySelectorAll('.password-toggle');
    console.log(`Found ${toggleButtons.length} password toggle buttons`);

    if (toggleButtons.length === 0) {
        console.warn('⚠️ No password toggle buttons found. Retrying in 500ms...');
        setTimeout(initPasswordToggle, 500);
        return;
    }

    toggleButtons.forEach((button, index) => {
        button.addEventListener('click', function (e) {
            e.preventDefault();
            console.log(`🔐 Password toggle button clicked (index: ${index})`);

            // Find associated input
            const inputWrapper = this.closest('.input-wrapper');
            if (!inputWrapper) {
                console.warn(`⚠️ Could not find input-wrapper for button ${index}`);
                return;
            }

            const input = inputWrapper.querySelector('input[type="password"], input[type="text"]');
            if (!input) {
                console.warn(`⚠️ Could not find input field for button ${index}`);
                return;
            }

            // Toggle input type
            const isPassword = input.type === 'password';
            const newType = isPassword ? 'text' : 'password';
            input.type = newType;

            console.log(`🔐 Password visibility toggled: ${newType} (was: ${isPassword ? 'password' : 'text'})`);

            // Update icon
            const icon = this.querySelector('i');
            if (icon) {
                if (isPassword) {
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                    this.classList.add('active');
                    console.log('👁️ Icon changed to eye-slash (show password)');
                } else {
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                    this.classList.remove('active');
                    console.log('👁️ Icon changed to eye (hide password)');
                }
            }

            // Add smooth animation
            this.style.animation = 'pulse 300ms ease';
            setTimeout(() => {
                this.style.animation = '';
            }, 300);
        });

        console.log(`✅ Password toggle listener attached to button ${index}`);
    });

    console.log('✅ Password toggle initialization complete');
}

// ========== ADMIN LOGIN HANDLER ==========
function handleAdminLogin(event) {
    if (event) event.preventDefault();

    console.log('🔑 ========== ADMIN LOGIN ATTEMPT ==========');

    // Get form inputs
    const usernameField = document.getElementById('adminUsername');
    const passwordField = document.getElementById('adminPassword');
    const submitBtn = document.querySelector('#adminLoginForm button[type="submit"]');

    if (!usernameField || !passwordField) {
        console.error('❌ Login form elements not found!');
        showLoginError('Form elements not found. Please refresh the page.');
        return;
    }

    const username = usernameField.value.trim();
    const password = passwordField.value;

    console.log(`📝 Username entered: "${username}"`);
    console.log(`🔒 Password length: ${password.length} characters`);

    // Validate input format
    if (!username || username === '') {
        console.warn('❌ Username is empty');
        showLoginError('Please enter a username.');
        return;
    }

    if (!password || password === '') {
        console.warn('❌ Password is empty');
        showLoginError('Please enter a password.');
        return;
    }

    // Check if user is locked out
    if (isLockedOut(username)) {
        const lockoutTime = lockedOutUsers[username];
        const remainingTime = Math.ceil((lockoutTime + AUTH_CONFIG.lockoutDuration - Date.now()) / 1000);
        console.error(`🚫 User "${username}" is locked out for ${remainingTime} more seconds`);
        showLoginError(`Too many failed attempts. Please try again in ${remainingTime} seconds.`);
        return;
    }

    // Validate credentials
    const isValid = validateCredentials(username, password);
    console.log(`🔍 Credentials validation result: ${isValid ? '✅ VALID' : '❌ INVALID'}`);

    if (!isValid) {
        recordFailedAttempt(username);
        const attemptsLeft = AUTH_CONFIG.maxAttempts - (loginAttempts[username] || 0);
        const message = attemptsLeft > 0
            ? `Invalid credentials. ${attemptsLeft} attempt${attemptsLeft > 1 ? 's' : ''} remaining.`
            : 'Too many failed attempts. Account locked for 5 minutes.';
        console.warn(`❌ Login failed. ${message}`);
        showLoginError(message);

        // Shake animation
        if (passwordField.parentElement) {
            passwordField.parentElement.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                passwordField.parentElement.style.animation = '';
            }, 500);
        }
        return;
    }

    // Login successful
    console.log('✅ ========== LOGIN SUCCESSFUL ==========');
    console.log(`🎉 User "${username}" authenticated!`);

    // Show loading state
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        console.log('⏳ Showing loading state...');
    }

    // Create session
    const sessionData = {
        username: username,
        loginTime: new Date().toISOString(),
        expiresAt: new Date(Date.now() + AUTH_CONFIG.sessionTimeout).toISOString()
    };

    sessionStorage.setItem('adminSession', JSON.stringify(sessionData));
    console.log('💾 Session stored:', sessionData);

    // Show success message
    showLoginSuccess('Login successful! Redirecting to admin dashboard...');

    // Redirect after 1.5 seconds to the admin page
    setTimeout(() => {
        console.log('🚀 Redirecting to admin dashboard...');
        // Resolve a proper server URL. If page is served over HTTP(S) use the current host,
        // otherwise fall back to localhost:5000 so opening the file locally doesn't try to
        // navigate to a file:// path.
        function getServerBaseUrl() {
            try {
                if (location && location.protocol && location.protocol.startsWith('http') && location.host) {
                    return `${location.protocol}//${location.host}`;
                }
            } catch (e) {
                // ignore and fall back
            }
            return 'http://localhost:5000';
        }

        window.location.href = `${getServerBaseUrl()}/admin`;
    }, 1500);
}

// ========== HELPER FUNCTIONS ==========

function validateCredentials(username, password) {
    console.log(`🔍 Validating credentials for user: "${username}"`);
    const uname = (username || '').toString().toLowerCase();
    if (!NORMALIZED_CREDENTIALS.hasOwnProperty(uname)) {
        console.warn(`⚠️ Username "${username}" not found (case-insensitive)`);
        return false;
    }

    const storedPassword = NORMALIZED_CREDENTIALS[uname];
    const passwordMatch = storedPassword === password;
    console.log(`   Password match: ${passwordMatch ? '✅ YES' : '❌ NO'}`);
    return passwordMatch;
}

function recordFailedAttempt(username) {
    console.log(`📊 Recording failed login attempt for "${username}"`);

    if (!loginAttempts[username]) {
        loginAttempts[username] = 0;
    }

    loginAttempts[username]++;
    console.log(`   Total failed attempts: ${loginAttempts[username]} / ${AUTH_CONFIG.maxAttempts}`);

    if (loginAttempts[username] >= AUTH_CONFIG.maxAttempts) {
        lockedOutUsers[username] = Date.now();
        console.error(`🚫 User "${username}" locked out until ${new Date(Date.now() + AUTH_CONFIG.lockoutDuration).toLocaleTimeString()}`);

        // Clear lock after duration
        setTimeout(() => {
            delete lockedOutUsers[username];
            delete loginAttempts[username];
            console.log(`🔓 User "${username}" lockout expired`);
        }, AUTH_CONFIG.lockoutDuration);
    }
}

function isLockedOut(username) {
    const isLocked = lockedOutUsers.hasOwnProperty(username);
    if (isLocked) {
        console.warn(`🚫 User "${username}" is currently locked out`);
    }
    return isLocked;
}

function validateAdminSession() {
    console.log('🔐 Validating admin session...');

    const sessionData = sessionStorage.getItem('adminSession');
    if (!sessionData) {
        console.warn('⚠️ No admin session found');
        return false;
    }

    try {
        const session = JSON.parse(sessionData);
        const expiryTime = new Date(session.expiresAt).getTime();
        const currentTime = Date.now();

        if (currentTime > expiryTime) {
            console.warn('⏱️ Session has expired');
            sessionStorage.removeItem('adminSession');
            return false;
        }

        console.log(`✅ Session valid for user: "${session.username}"`);
        return true;
    } catch (error) {
        console.error('❌ Error parsing session:', error);
        return false;
    }
}

function logoutAdmin() {
    console.log('🚪 Admin logout initiated');
    sessionStorage.removeItem('adminSession');
    console.log('✅ Session cleared');
    // Navigate back to the server root (use same server resolution as login)
    function getServerBaseUrl() {
        try {
            if (location && location.protocol && location.protocol.startsWith('http') && location.host) {
                return `${location.protocol}//${location.host}`;
            }
        } catch (e) {
            // ignore and fall back
        }
        return 'http://localhost:5000';
    }

    window.location.href = `${getServerBaseUrl()}/`;
}

// ========== UI FEEDBACK FUNCTIONS ==========

function showLoginError(message) {
    console.error(`❌ Error: ${message}`);
    const errorContainer = document.getElementById('loginError');
    const errorText = document.getElementById('errorText');
    if (!errorContainer || !errorText) {
        console.warn('⚠️ Error container or text element not found');
        alert(message);
        return;
    }

    // Show inline error
    errorText.textContent = message;
    errorContainer.style.display = 'flex';
    errorContainer.style.backgroundColor = '#E74C3C';
    errorContainer.style.color = 'white';
    errorContainer.style.padding = '12px 16px';
    errorContainer.style.borderRadius = '8px';
    errorContainer.style.marginTop = '12px';

    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorContainer.style.display = 'none';
    }, 5000);
}

function showLoginSuccess(message) {
    console.log(`✅ Success: ${message}`);
    const errorContainer = document.getElementById('loginError');
    const errorText = document.getElementById('errorText');
    if (!errorContainer || !errorText) {
        console.warn('⚠️ Error container or text element not found');
        return;
    }

    errorText.textContent = message;
    errorContainer.style.display = 'flex';
    errorContainer.style.backgroundColor = '#27AE60';
    errorContainer.style.color = 'white';
    errorContainer.style.padding = '12px 16px';
    errorContainer.style.borderRadius = '8px';
    errorContainer.style.marginTop = '12px';
    setTimeout(() => errorContainer.style.display = 'none', 2000);
}

// ========== INITIALIZATION ==========
console.log('📜 auth-logic.js loaded');

function initAuth() {
    if (window._authInitialized) return;
    window._authInitialized = true;

    console.log('📄 Initializing authentication...');
    initPasswordToggle();

    // Attach login form handler
    const loginForm = document.getElementById('adminLoginForm');
    // Clear any previous failed attempts for development convenience
    if (loginAttempts['admin']) delete loginAttempts['admin'];
    if (lockedOutUsers['admin']) delete lockedOutUsers['admin'];
    if (loginAttempts['principal']) delete loginAttempts['principal'];
    if (lockedOutUsers['principal']) delete lockedOutUsers['principal'];
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
        console.log('✅ Login form listener attached');
    }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth);
} else {
    initAuth();
}

// Export functions for use in other modules
window.handleAdminLogin = handleAdminLogin;
window.logoutAdmin = logoutAdmin;
window.validateAdminSession = validateAdminSession;
window.AUTH_CONFIG = AUTH_CONFIG;
