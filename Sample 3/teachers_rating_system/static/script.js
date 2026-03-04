// ===== TEACHERS DATABASE =====
const teachersData = {
    'Computer Science': [
        'Dr. Rajesh Kumar',
        'Ms. Priya Devi',
        'Mr. Arun Kumar'
    ],
    'Mechanical': [
        'Mr. Suresh Babu',
        'Dr. Karthik'
    ],
    'Electronics': [
        'Ms. Lakshmi',
        'Mr. Vinoth'
    ]
};

// ===== DOM READY SETUP =====
document.addEventListener('DOMContentLoaded', function () {
    // Theme toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
            updateThemeIcon();
        });
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') document.body.classList.add('dark-mode');
    updateThemeIcon();

    // Initialization
    try { updateStats(); } catch (e) { console.warn('updateStats failed', e); }
    try { populateCollegeOptions(); } catch (e) { console.warn('populateCollegeOptions failed', e); }

    // Signup button
    const signupBtn = document.getElementById('signupBtn');
    if (signupBtn) {
        // Prevent duplicate instances by safely recreating listener
        signupBtn.replaceWith(signupBtn.cloneNode(true));
        const newSignupBtn = document.getElementById('signupBtn');

        newSignupBtn.addEventListener('click', handleSignupClick);
        console.log('✅ Signup button listener attached');
    } else {
        console.warn('⚠️ Signup button (id="signupBtn") not found in DOM');
    }
});

function updateThemeIcon() {
    const themeBtn = document.getElementById('themeToggle');
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('i');
    if (document.body.classList.contains('dark-mode')) {
        if (icon) { icon.classList.remove('fa-moon'); icon.classList.add('fa-sun'); }
    } else {
        if (icon) { icon.classList.remove('fa-sun'); icon.classList.add('fa-moon'); }
    }
}

function updateStats() {
    let ratings = JSON.parse(localStorage.getItem('teacherRatings') || '[]');
    const role = localStorage.getItem('userRole');
    if (role === 'collegeAdmin') {
        const idx = parseInt(localStorage.getItem('userCollege'), 10);
        ratings = ratings.filter(r => parseInt(r.college, 10) === idx);
    }
    const teachers = new Set(ratings.map(r => r.teacher));
    const statRatingsEl = document.getElementById('statRatings');
    if (statRatingsEl) statRatingsEl.textContent = ratings.length;
    const statTeachersEl = document.getElementById('statTeachers');
    if (statTeachersEl) statTeachersEl.textContent = teachers.size;
    const cols = JSON.parse(localStorage.getItem('colleges') || '[]');
    const statColsEl = document.getElementById('statColleges');
    if (statColsEl) {
        if (role === 'collegeAdmin') {
            const idx = parseInt(localStorage.getItem('userCollege'), 10);
            statColsEl.textContent = isNaN(idx) ? 0 : 1;
        } else {
            statColsEl.textContent = cols.length;
        }
    }
}

// ===== SIGNUP BUTTON HANDLER =====
function handleSignupClick(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    console.log('📌 [SIGNUP] Signup button clicked (listener)');

    if (typeof openAdminLogin !== 'function') {
        console.error('❌ [SIGNUP] openAdminLogin is not defined');
        alert('Error: Login modal system not initialized. Please refresh the page.');
        return;
    }
    if (typeof showRegister !== 'function') {
        console.error('❌ [SIGNUP] showRegister is not defined');
        alert('Error: Registration form not available. Please refresh the page.');
        return;
    }

    console.log('📂 [SIGNUP] Opening admin login modal then showing register form');
    // Open the modal first
    openAdminLogin();

    // Wait for the modal animation (100ms) before switching forms
    setTimeout(() => {
        showRegister();
        console.log('✅ Registration form displayed');
    }, 100);
}

// ===== LANGUAGE TOGGLE =====
const langBtn = document.getElementById('langBtn');
let currentLang = 'en';

if (langBtn) {
    langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ta' : 'en';
        updateLanguage();
    });
}

function updateLanguage() {
    if (currentLang === 'ta') {
        // Tamil translations (simplified for demo)
        document.querySelector('.hero-title').textContent = 'தமிழ்நாடு ஆசிரியர் மதிப்பீட்டு முறை';
        langBtn.textContent = 'EN / TN';
    } else {
        document.querySelector('.hero-title').textContent = 'Tamil Nadu Teachers Rating & Feedback System';
        langBtn.textContent = 'EN / TN';
    }
}

// ===== MODAL CONTROL FUNCTIONS =====
// Fully migrated to premium.js for modalManager. Overly broad or conflicting modal functions removed from here.

// ADMIN LOGIN/ROLE SELECTION HELPERS
function toggleCollegeField() {
    console.log('🔄 [FORM] toggleCollegeField() called');
    const role = document.getElementById('loginRole').value;
    const collegeField = document.getElementById('collegeSelectField');
    const collegeSelect = document.getElementById('loginCollege');

    if (role === 'collegeAdmin') {
        console.log('✅ [FORM] Showing college field for collegeAdmin role');
        collegeField.style.display = '';
        if (collegeSelect) {
            collegeSelect.required = true;
            console.log('✅ [FORM] Set loginCollege as required');
        }
        populateCollegeOptions();
    } else {
        console.log('✅ [FORM] Hiding college field for non-collegeAdmin role');
        collegeField.style.display = 'none';
        if (collegeSelect) {
            collegeSelect.required = false;
            console.log('✅ [FORM] Removed required from loginCollege');
        }
    }
}

function populateCollegeOptions() {
    // always attempt to refresh college list from server for use across the app
    const select = document.getElementById('loginCollege');
    if (select) select.innerHTML = '<option value="">Select college</option>';
    select.innerHTML = '<option value="">Select college</option>';
    let cols = JSON.parse(localStorage.getItem('colleges') || '[]');
    // try to get latest list from server
    apiFetch('/api/colleges').then(res => res.json()).then(data => {
        if (data.success && data.colleges) {
            cols = data.colleges;
            localStorage.setItem('colleges', JSON.stringify(cols));
            fillOptions();
        }
    }).catch(() => {
        // fallback to local data
        fillOptions();
    });

    function fillOptions() {
        cols.forEach((c, idx) => {
            const opt = document.createElement('option');
            opt.value = idx;
            opt.textContent = c.name || `College ${idx + 1}`;
            select.appendChild(opt);
        });
    }
}

// openAdminLogin and closeAdminLogin moved to premium.js for consistency
// Using modalManager system for all modal operations

// Rate Teacher Modal functions also moved to premium.js

// ===== PASSWORD TOGGLE =====
function togglePassword(event) {
    // determine which password field is visible
    let passwordInput = document.getElementById('adminPassword');
    let toggleBtn = event ? event.currentTarget : document.querySelector('.password-toggle');
    if (!passwordInput || passwordInput.closest('form').style.display === 'none') {
        passwordInput = document.getElementById('regPassword');
    }
    if (!toggleBtn) return;
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        passwordInput.type = 'password';
        toggleBtn.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

// helper to switch to registration form
function showRegister() {
    console.log('📝 [FORM] showRegister() called');
    try {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const modalHeader = document.querySelector('#adminLoginModal .modal-header');

        if (!loginForm) {
            console.error('❌ [FORM] loginForm element not found');
            return;
        }
        if (!registerForm) {
            console.error('❌ [FORM] registerForm element not found');
            return;
        }

        console.log('✅ [FORM] Both forms found in DOM');

        // Hide login, show register
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        console.log('✅ [FORM] Login form hidden, register form shown');

        // Update modal header if it exists
        if (modalHeader) {
            const h2 = modalHeader.querySelector('h2');
            const p = modalHeader.querySelector('p');
            if (h2) h2.textContent = 'Register';
            if (p) p.textContent = 'Create a student account';
            console.log('✅ [FORM] Modal header updated');
        }

        clearErrors();
        console.log('✅ [FORM] ========== showRegister() complete ==========');
    } catch (error) {
        console.error('❌ [FORM] Error in showRegister():', error);
    }
}

function showLogin() {
    console.log('📝 [FORM] showLogin() called');
    try {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const modalHeader = document.querySelector('#adminLoginModal .modal-header');

        if (!loginForm) {
            console.error('❌ [FORM] loginForm element not found');
            return;
        }
        if (!registerForm) {
            console.error('❌ [FORM] registerForm element not found');
            return;
        }

        // Hide register, show login
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
        console.log('✅ [FORM] Register form hidden, login form shown');

        // Update modal header if it exists
        if (modalHeader) {
            const h2 = modalHeader.querySelector('h2');
            const p = modalHeader.querySelector('p');
            if (h2) h2.textContent = 'Dashboard Login';
            if (p) p.textContent = 'Secure Access Portal';
            console.log('✅ [FORM] Modal header updated');
        }

        clearErrors();
        console.log('✅ [FORM] ========== showLogin() complete ==========');
    } catch (error) {
        console.error('❌ [FORM] Error in showLogin():', error);
    }
}

function clearErrors() {
    const loginErrorEl = document.getElementById('loginError');
    const registerErrorEl = document.getElementById('registerError');
    if (loginErrorEl) loginErrorEl.style.display = 'none';
    if (registerErrorEl) registerErrorEl.style.display = 'none';
}

// ===== LOGIN HANDLER =====
// Single, robust login handler: prefer server auth; show server errors; only fallback on network failure.
async function handleLogin(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    clearErrors();

    console.log('🔐 [LOGIN] handleLogin() called');

    const loginForm = document.getElementById('loginForm');
    const role = document.getElementById('loginRole').value;
    const username = document.getElementById('adminUsername')?.value.trim().toLowerCase() || '';
    const password = document.getElementById('adminPassword')?.value || '';
    const collegeField = document.getElementById('collegeSelectField');
    const collegeSelect = document.getElementById('loginCollege');

    // Only require college if field is visible and role is collegeAdmin
    let collegeIdx = '';
    if (collegeField && collegeField.style.display !== 'none' && collegeSelect) {
        collegeIdx = collegeSelect.value || '';
        if (!collegeIdx) {
            console.warn('⚠️ [LOGIN] College required but not selected');
            const loginErrorEl = document.getElementById('loginError');
            if (loginErrorEl) {
                document.getElementById('errorText').textContent = 'Please select a college';
                loginErrorEl.style.display = 'block';
            }
            return;
        }
    }

    console.log('🔐 [LOGIN] Credentials:', { role, username, collegeIdx });

    // attempt server authentication first
    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role, username, password, college: collegeIdx })
        });

        let data = {};
        try { data = await res.json(); } catch (e) { /* non-json response */ }

        if (res.ok) {
            if (data && data.token) {
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('userRole', role);
                if (role === 'collegeAdmin') localStorage.setItem('userCollege', collegeIdx);
                if (role === 'student') localStorage.setItem('userName', username);
                // redirect to dashboard (client-side file)
                console.log('🚀 [LOGIN] Server auth successful, redirecting to admin_dashboard.html');
                window.location.href = 'admin_dashboard.html';
                return;
            }
            // server responded ok but didn't provide token
            const msg = (data && data.message) ? data.message : 'Login failed: no token returned';
            console.warn('⚠️ [LOGIN]', msg);
            document.getElementById('loginError').style.display = 'block';
            document.getElementById('errorText').textContent = msg;
            return;
        } else {
            // server explicitly returned an error (e.g., 401)
            const msg = (data && data.message) ? data.message : `Login failed (${res.status})`;
            console.warn('⚠️ [LOGIN]', msg);
            document.getElementById('loginError').style.display = 'block';
            document.getElementById('errorText').textContent = msg;
            return;
        }
    } catch (networkErr) {
        console.warn('⚠️ [LOGIN] Network error during /api/login, falling back to demo auth', networkErr);
        // show a non-blocking message to the user that server is unreachable
        const errEl = document.getElementById('loginError');
        if (errEl) {
            const txt = document.getElementById('errorText');
            if (txt) txt.textContent = 'Server unreachable — using local demo fallback';
            errEl.style.display = 'flex';
            setTimeout(() => { errEl.style.display = 'none'; }, 2500);
        }
    }

    // Client-side fallback only on network failure
    if (role === 'superAdmin') {
        // tolerate tiny typos for local demo: accept usernames containing 'prin' as 'principal'
        const unameOk = (username === 'principal') || (username.indexOf('prin') !== -1 && username.length >= 5);
        if (unameOk && password === 'admin123') {
            console.log('✅ [LOGIN] Local fallback superAdmin auth successful');
            localStorage.setItem('userRole', 'superAdmin');
            console.log('🚀 [LOGIN] Local fallback, redirecting to admin_dashboard.html');
            window.location.href = 'admin_dashboard.html';
            return;
        }
    } else if (role === 'collegeAdmin') {
        if (collegeIdx !== '') {
            const cols = JSON.parse(localStorage.getItem('colleges') || '[]');
            const col = cols[collegeIdx] || {};
            const admins = col.admins || [];
            const match = admins.find(a => a.username.toLowerCase() === username && a.password === password);
            if (match) {
                console.log('✅ [LOGIN] Local fallback collegeAdmin auth successful');
                localStorage.setItem('userRole', 'collegeAdmin');
                localStorage.setItem('userCollege', collegeIdx);
                console.log('🚀 [LOGIN] Local fallback, redirecting to admin_dashboard.html');
                window.location.href = 'admin_dashboard.html';
                return;
            }
        }
    } else if (role === 'student') {
        // demo fallback: require non-empty username/password
        if (username && password) {
            console.log('✅ [LOGIN] Local fallback student auth successful');
            localStorage.setItem('userRole', 'student');
            localStorage.setItem('userName', username);
            console.log('🚀 [LOGIN] Local fallback, redirecting to admin_dashboard.html');
            window.location.href = 'admin_dashboard.html';
            return;
        }
    }

    // show final error
    console.error('❌ [LOGIN] Invalid credentials for selected role');
    const errorDiv = document.getElementById('loginError');
    if (errorDiv) {
        const txt = document.getElementById('errorText');
        if (txt) txt.textContent = '❌ Invalid credentials for selected role!';
        errorDiv.style.display = 'flex';
        setTimeout(() => { errorDiv.style.display = 'none'; }, 3000);
    } else {
        alert('❌ Invalid credentials!');
    }
}

// ===== REGISTRATION HANDLER =====
// Adds client-side duplicate check, robust logging and redirects to admin_dashboard.html on success.
async function handleRegister(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    clearErrors();

    console.log('📝 [REGISTER] handleRegister() called');

    const usernameEl = document.getElementById('regUsername');
    const passwordEl = document.getElementById('regPassword');

    if (!usernameEl || !passwordEl) {
        console.error('❌ [REGISTER] Form fields not found in DOM');
        alert('Error: Registration fields not found. Please refresh the page.');
        return;
    }

    const username = usernameEl.value.trim().toLowerCase() || '';
    const password = passwordEl.value || '';

    console.log('📝 [REGISTER] Validating credentials:', { username, password: '***' });

    if (!username || !password) {
        console.warn('⚠️ [REGISTER] Username or password empty');
        const regErrorEl = document.getElementById('registerError');
        if (regErrorEl) {
            const errorTextEl = document.getElementById('registerErrorText');
            if (errorTextEl) errorTextEl.textContent = 'Please provide username and password';
            regErrorEl.style.display = 'block';
        }
        return;
    }

    if (username.length < 3) {
        console.warn('⚠️ [REGISTER] Username too short');
        const regErrorEl = document.getElementById('registerError');
        if (regErrorEl) {
            const errorTextEl = document.getElementById('registerErrorText');
            if (errorTextEl) errorTextEl.textContent = 'Username must be at least 3 characters';
            regErrorEl.style.display = 'block';
        }
        return;
    }

    if (password.length < 5) {
        console.warn('⚠️ [REGISTER] Password too short');
        const regErrorEl = document.getElementById('registerError');
        if (regErrorEl) {
            const errorTextEl = document.getElementById('registerErrorText');
            if (errorTextEl) errorTextEl.textContent = 'Password must be at least 5 characters';
            regErrorEl.style.display = 'block';
        }
        return;
    }

    // Client-side existing-user check (local fallback)
    const localUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (localUsers.find(u => u.username === username)) {
        console.warn('⚠️ [REGISTER] Username already exists (local check)');
        const regErrorEl = document.getElementById('registerError');
        if (regErrorEl) {
            const errorTextEl = document.getElementById('registerErrorText');
            if (errorTextEl) errorTextEl.textContent = 'Username already exists';
            regErrorEl.style.display = 'block';
        }
        return;
    }

    try {
        console.log('📤 [REGISTER] Sending registration request to /api/register');
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        let data = {};
        try { data = await res.json(); } catch (e) {
            console.warn('⚠️ [REGISTER] Non-JSON response from server');
        }

        if (res.ok) {
            console.log('✅ [REGISTER] Server returned 200 OK');
            // store locally as well for offline/demo scenarios
            localUsers.push({ username, password });
            localStorage.setItem('registeredUsers', JSON.stringify(localUsers));
            console.log('💾 [REGISTER] Stored user locally');

            // If server returns an auth token after registration, use it and redirect
            if (data && data.token) {
                console.log('✅ [REGISTER] Token received from server');
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('userRole', 'student');
                localStorage.setItem('userName', username);
                console.log('💾 [REGISTER] Stored auth token and credentials');
                console.log('🚀 [REGISTER] Redirecting to admin_dashboard.html');
                window.location.href = 'admin_dashboard.html';
                return;
            }

            // Default behavior: registration succeeded, prompt login
            console.log('✅ [REGISTER] Registration successful, showing login form');
            alert('✅ Registration successful! Please log in with your credentials.');
            if (typeof openAdminLogin === 'function') {
                openAdminLogin();
                setTimeout(() => showLogin(), 150);
            }
            return;
        } else {
            console.error('❌ [REGISTER] Server returned error:', res.status, data);
            const regErrorEl = document.getElementById('registerError');
            const message = data && data.message ? data.message : (res.status === 400 ? 'Username already exists' : 'Registration failed');
            if (regErrorEl) {
                const errorTextEl = document.getElementById('registerErrorText');
                if (errorTextEl) errorTextEl.textContent = message;
                regErrorEl.style.display = 'block';
            } else {
                alert(message);
            }
            return;
        }
    } catch (error) {
        console.error('❌ [REGISTER] Network error:', error);
        // fallback: persist locally and auto-login for demo
        localUsers.push({ username, password });
        localStorage.setItem('registeredUsers', JSON.stringify(localUsers));
        console.log('💾 [REGISTER] Stored user locally (network fallback)');
        localStorage.setItem('userRole', 'student');
        localStorage.setItem('userName', username);
        console.log('✅ [REGISTER] Local fallback, auto-login successful');
        console.warn('ℹ️ [REGISTER] Network error, using local fallback, redirecting to admin_dashboard.html');
        window.location.href = 'admin_dashboard.html';
    }
}

// (login handler implemented above)

// keep user on dashboard if already logged in (any role)
window.addEventListener('DOMContentLoaded', () => {
    const role = localStorage.getItem('userRole');
    const loginMethod = localStorage.getItem('loginMethod');
    if (role === 'superAdmin' || role === 'collegeAdmin' || (role === 'student' && loginMethod === 'google')) {
        if (window.location.pathname.endsWith('index.html') ||
            window.location.pathname === '' ||
            window.location.pathname === '/' ||
            window.location.pathname.endsWith('/')) {
            window.location.href = 'admin_dashboard.html';
        }
    }
});

// ===== API FETCH HELPER =====
function apiFetch(url, options = {}) {
    const token = localStorage.getItem('authToken');
    options.headers = options.headers || {};
    if (token) options.headers['Authorization'] = 'Bearer ' + token;
    return fetch(url, options);
}

// ===== STAR RATING =====
function setRating(rating) {
    document.getElementById('rating').value = rating;
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// ===== LOAD TEACHERS BY DEPARTMENT =====
function loadTeachers() {
    const department = document.getElementById('department').value;
    const teacherSelect = document.getElementById('teacherName');

    teacherSelect.innerHTML = '<option value="">Select Teacher</option>';

    if (department && teachersData[department]) {
        teachersData[department].forEach(teacher => {
            const option = document.createElement('option');
            option.value = teacher;
            option.textContent = teacher;
            teacherSelect.appendChild(option);
        });
    }
}

// ===== SUBMIT RATING =====
function submitRating(event) {
    event.preventDefault();

    const formData = {
        date: new Date().toISOString().split('T')[0],
        department: document.getElementById('department').value,
        teacher: document.getElementById('teacherName').value,
        subject: document.getElementById('subject').value,
        rating: document.getElementById('rating').value,
        feedback: document.getElementById('feedback').value
    };

    // Validate rating
    if (formData.rating == 0) {
        alert('⭐ Please select a rating!');
        return;
    }

    // Send to backend
    apiFetch('/api/submit-rating', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                closeRateTeacher();
                openModal('successModal');

                // Close success modal after 2 seconds
                setTimeout(() => {
                    closeSuccess();
                }, 2000);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error submitting rating. Please try again.');
        });
}

// ===== DONATION HANDLER =====
function selectDonation(amount) {
    const donationButtons = document.querySelectorAll('.donation-btn');
    donationButtons.forEach(btn => btn.classList.remove('active'));

    event.target.classList.add('active');

    // Show payment methods
    document.getElementById('paymentMethods').style.display = 'block';
}

function showThankYou() {
    closeAllModals();
    openModal('thankYouModal');

    // Auto close after 3 seconds
    setTimeout(() => {
        closeThankYou();
    }, 3000);
}

function closeThankYou() {
    closeModal('thankYouModal');
}

// ===== VIEW TOP TEACHERS =====
function viewTopTeachers() {
    apiFetch('/api/top-teachers')
        .then(response => response.json())
        .then(data => {
            let content = '<h2 style="text-align: center; margin-bottom: 20px;">Top Rated Teachers</h2>';
            content += '<div style="max-height: 400px; overflow-y: auto;">';

            if (data.teachers && data.teachers.length > 0) {
                data.teachers.forEach((teacher, index) => {
                    const stars = '⭐'.repeat(Math.round(teacher.average_rating));
                    content += `
                    <div style="padding: 15px; background: rgba(255, 255, 255, 0.1); border-radius: 10px; margin-bottom: 10px;">
                        <strong>${index + 1}. ${teacher.name}</strong><br>
                        Rating: ${stars} (${teacher.average_rating.toFixed(2)}/5)<br>
                        Total Ratings: ${teacher.count}
                    </div>
                `;
                });
            } else {
                content += '<p style="text-align: center;">No ratings yet. Be the first to rate a teacher!</p>';
            }

            content += '</div>';

            // Create a temporary modal-like div
            const tempDiv = document.createElement('div');
            tempDiv.className = 'modal active';
            tempDiv.innerHTML = `
            <div class="modal-content modal-center" style="max-width: 600px;">
                <button class="modal-close" onclick="this.parentElement.parentElement.remove(); document.getElementById('bgBlur').classList.remove('active');"><i class="fas fa-times"></i></button>
                ${content}
            </div>
        `;

            document.body.appendChild(tempDiv);
            document.getElementById('bgBlur').classList.add('active');

            // Remove on background click
            document.getElementById('bgBlur').addEventListener('click', () => {
                tempDiv.remove();
            });
        });
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeAllModals();
    }
});

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideUp 0.6s ease-out forwards';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.hero-buttons button').forEach(btn => {
        observer.observe(btn);
    });
});

// ===== RIPPLE EFFECT ON BUTTONS =====
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    });
});

// CSS for ripple effect
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleAnimation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes rippleAnimation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        // Validate href before using in querySelector
        if (!href || href === '#' || href.includes('#"') || href.includes('"')) {
            console.warn('⚠️ Invalid href detected:', href);
            return;
        }
        try {
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        } catch (error) {
            console.error('❌ querySelector error with href:', href, error);
        }
    });
});
// ===== EXPORT FUNCTIONS TO GLOBAL SCOPE =====
// Ensure critical functions are globally accessible
window.handleSignupClick = handleSignupClick;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.showLogin = showLogin;
window.showRegister = showRegister;
window.togglePassword = togglePassword;
window.clearErrors = clearErrors;
window.toggleCollegeField = toggleCollegeField;
window.populateCollegeOptions = populateCollegeOptions;

console.log('✅ [SCRIPT] script.js fully loaded and all functions exported to window');