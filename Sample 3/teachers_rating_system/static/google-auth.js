/* ==========================================
   GOOGLE AUTHENTICATION SYSTEM
   Google Identity Services (GIS) Integration
   ========================================== */

const GOOGLE_CLIENT_ID = '302935499557-8n0965gc9m9jj5qp2behf059hbiiqt1d.apps.googleusercontent.com';

// ===== Initialize Google Sign-In =====
function initGoogleAuth() {
    console.log('🔑 [GOOGLE AUTH] Initializing Google Sign-In...');

    if (typeof google === 'undefined' || !google.accounts) {
        console.warn('⚠️ [GOOGLE AUTH] Google Identity Services not loaded yet, retrying...');
        setTimeout(initGoogleAuth, 500);
        return;
    }

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true
    });

    // Render Google buttons in login and register forms
    renderGoogleButton('googleSignInBtn');
    renderGoogleButton('googleSignUpBtn');

    // Also render in navbar if element exists
    renderGoogleButton('googleNavBtn');

    console.log('✅ [GOOGLE AUTH] Google Sign-In initialized');
}

// ===== Render Google Sign-In Button =====
function renderGoogleButton(elementId) {
    const container = document.getElementById(elementId);
    if (!container) {
        console.log(`ℹ️ [GOOGLE AUTH] Element #${elementId} not found, skipping`);
        return;
    }

    google.accounts.id.renderButton(container, {
        theme: 'outline',
        size: 'large',
        width: container.offsetWidth || 300,
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left'
    });

    console.log(`✅ [GOOGLE AUTH] Google button rendered in #${elementId}`);
}

// ===== Handle Google Credential Response =====
function handleGoogleCredentialResponse(response) {
    console.log('🔑 [GOOGLE AUTH] Credential response received');

    try {
        // Decode the JWT token
        const payload = decodeJwtPayload(response.credential);
        console.log('✅ [GOOGLE AUTH] User info:', payload.name, payload.email);

        // Store user info
        const googleUser = {
            name: payload.name,
            email: payload.email,
            picture: payload.picture,
            sub: payload.sub,
            loginMethod: 'google'
        };

        localStorage.setItem('googleUser', JSON.stringify(googleUser));
        localStorage.setItem('userName', payload.name);
        localStorage.setItem('userEmail', payload.email);
        localStorage.setItem('loginMethod', 'google');

        // If user doesn't have a role, default to student
        if (!localStorage.getItem('userRole')) {
            localStorage.setItem('userRole', 'student');
        }

        // Close any open login/register modal
        if (typeof closeAdminLogin === 'function') {
            closeAdminLogin();
        }

        console.log('✅ [GOOGLE AUTH] Sign-in complete for', payload.email);

        // Redirect to dashboard
        window.location.href = 'admin_dashboard.html';

    } catch (error) {
        console.error('❌ [GOOGLE AUTH] Error processing credential:', error);
        alert('Google Sign-In failed. Please try again.');
    }
}

// ===== Decode JWT without external library =====
function decodeJwtPayload(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
        atob(base64).split('').map(c =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join('')
    );
    return JSON.parse(jsonPayload);
}

// ===== Update Navbar for Signed-In User =====
function updateNavbarForGoogleUser(user) {
    // Update login button in navbar to show user info
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.innerHTML = `<img src="${user.picture}" class="google-user-avatar" alt="${user.name}" onerror="this.style.display='none'"> ${user.name.split(' ')[0]}`;
        loginBtn.onclick = (e) => {
            e.preventDefault();
            showGoogleUserMenu(user);
        };
    }

    // Update signup button to show profile icon
    const signupBtn = document.getElementById('signupBtn');
    if (signupBtn) {
        signupBtn.style.display = 'none';
    }
}

// ===== Show User Menu =====
function showGoogleUserMenu(user) {
    // Remove existing menu
    const existingMenu = document.getElementById('googleUserMenu');
    if (existingMenu) { existingMenu.remove(); return; }

    const menu = document.createElement('div');
    menu.id = 'googleUserMenu';
    menu.className = 'google-user-menu';
    menu.innerHTML = `
        <div class="google-user-menu-header">
            <img src="${user.picture}" alt="${user.name}" class="google-menu-avatar" onerror="this.style.display='none'">
            <div class="google-menu-info">
                <strong>${user.name}</strong>
                <small>${user.email}</small>
            </div>
        </div>
        <div class="google-user-menu-actions">
            <button onclick="window.location.href='admin_dashboard.html'" class="google-menu-btn">
                <i class="fas fa-tachometer-alt"></i> Dashboard
            </button>
            <button onclick="googleSignOut()" class="google-menu-btn google-menu-logout">
                <i class="fas fa-sign-out-alt"></i> Sign Out
            </button>
        </div>
    `;
    document.body.appendChild(menu);

    // Close on outside click
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

// ===== Show Auth Success Toast =====
function showGoogleAuthSuccess(name) {
    const toast = document.createElement('div');
    toast.className = 'google-auth-toast';
    toast.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>Welcome, <strong>${name}</strong>! You're signed in with Google.</span>
    `;
    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => toast.classList.add('show'));

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ===== Google Sign-Up (triggered from navbar) =====
function handleGoogleSignUp(event) {
    if (event) event.preventDefault();
    console.log('🆕 [GOOGLE AUTH] Sign Up via Google triggered');

    if (typeof google === 'undefined' || !google.accounts) {
        console.warn('⚠️ [GOOGLE AUTH] GIS not loaded yet, retrying...');
        alert('Google Sign-In is loading. Please try again in a moment.');
        return;
    }

    // Trigger Google One Tap / popup
    google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            console.log('ℹ️ [GOOGLE AUTH] One Tap not shown, using popup fallback');
            // Fallback: use the button click approach
            const container = document.getElementById('googleSignInBtn');
            if (container) {
                const btn = container.querySelector('[role="button"]');
                if (btn) btn.click();
            }
        }
    });
}

// ===== Google Sign Out =====
function googleSignOut() {
    console.log('🚪 [GOOGLE AUTH] Signing out...');

    // Revoke Google token
    if (typeof google !== 'undefined' && google.accounts) {
        google.accounts.id.disableAutoSelect();
    }

    // Clear stored data
    localStorage.removeItem('googleUser');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('loginMethod');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userCollege');
    localStorage.removeItem('authToken');

    // Remove user menu
    const menu = document.getElementById('googleUserMenu');
    if (menu) menu.remove();

    console.log('✅ [GOOGLE AUTH] Signed out');

    // Redirect to index
    window.location.href = 'index.html';
}

// ===== Check if User is Already Signed In =====
function checkGoogleSession() {
    const storedUser = localStorage.getItem('googleUser');
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser);
            console.log('✅ [GOOGLE AUTH] Existing session found for', user.email);
            updateNavbarForGoogleUser(user);
            return user;
        } catch (e) {
            console.warn('⚠️ [GOOGLE AUTH] Bad stored user data');
            localStorage.removeItem('googleUser');
        }
    }
    return null;
}

// ===== Get Current Google User =====
function getGoogleUser() {
    const data = localStorage.getItem('googleUser');
    return data ? JSON.parse(data) : null;
}

// ===== Initialize on DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    checkGoogleSession();
    // small delay to let GIS library load
    setTimeout(initGoogleAuth, 300);
});

// ===== Export =====
window.initGoogleAuth = initGoogleAuth;
window.googleSignOut = googleSignOut;
window.getGoogleUser = getGoogleUser;
window.checkGoogleSession = checkGoogleSession;
window.handleGoogleCredentialResponse = handleGoogleCredentialResponse;
window.handleGoogleSignUp = handleGoogleSignUp;

console.log('✅ [GOOGLE AUTH] google-auth.js loaded');
