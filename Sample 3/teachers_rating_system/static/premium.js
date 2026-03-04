/* ==========================================
   PREMIUM.JS - Modal & Core Interactions
   ========================================== */

class ModalManager {
    constructor() {
        this.activeModal = null;
        this.backdrop = null;
        this.initializeBackdrop();
    }

    initializeBackdrop() {
        this.backdrop = document.getElementById('modalBackdrop');
        if (!this.backdrop) {
            this.backdrop = document.createElement('div');
            this.backdrop.id = 'modalBackdrop';
            this.backdrop.className = 'modal-backdrop';
            document.body.appendChild(this.backdrop);
        }
        this.backdrop.addEventListener('click', () => this.closeAllModals());
    }

    openModal(modalId) {
        // Close any currently open modal
        if (this.activeModal && this.activeModal !== modalId) {
            this.closeModal(this.activeModal);
        }

        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            this.backdrop.classList.add('active');
            this.activeModal = modalId;
            document.body.style.overflow = 'hidden';

            // Trigger animation
            modal.style.animation = 'none';
            setTimeout(() => {
                modal.style.animation = '';
            }, 10);
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            if (this.activeModal === modalId) {
                this.backdrop.classList.remove('active');
                this.activeModal = null;
                document.body.style.overflow = '';
            }
        }
    }

    closeAllModals() {
        if (this.activeModal) {
            this.closeModal(this.activeModal);
        }
    }
}

// Initialize modal manager
const modalManager = new ModalManager();

// ========== MODAL FUNCTIONS ==========
function openAboutUs(event) {
    event?.preventDefault();
    modalManager.openModal('aboutModal');
}

function closeAboutUs() {
    modalManager.closeModal('aboutModal');
}

function openContactUs(event) {
    event?.preventDefault();
    modalManager.openModal('contactModal');
}

function closeContactUs() {
    modalManager.closeModal('contactModal');
}

function openSupportUs(event) {
    event?.preventDefault();
    modalManager.openModal('supportModal');
}

function closeSupportUs() {
    modalManager.closeModal('supportModal');
}

function openAdminLogin(event) {
    event?.preventDefault();
    console.log('🔐 [MODAL] openAdminLogin() called');

    try {
        // Ensure login form is visible (reset to login view)
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm && registerForm) {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
            console.log('✅ [MODAL] Login form is now visible');
        } else {
            console.warn('⚠️  [MODAL] Form elements not found yet (DOM may not be ready)');
        }

        // Open the modal
        modalManager.openModal('adminLoginModal');
        console.log('✅ [MODAL] Modal opened');

        // Reset login form and hide error messages
        const loginErrorEl = document.getElementById('loginError');
        if (loginErrorEl) loginErrorEl.style.display = 'none';

        const loginForm2 = document.getElementById('loginForm');
        if (loginForm2) {
            loginForm2.reset();
            console.log('✅ [MODAL] Login form reset');
        }

        // Set default role and trigger its visibility logic
        const roleSelect = document.getElementById('loginRole');
        if (roleSelect) {
            roleSelect.value = 'superAdmin';
            // Trigger college field visibility check
            const changeEvent = new Event('change');
            roleSelect.dispatchEvent(changeEvent);
            console.log('✅ [MODAL] Role set to superAdmin');
        }

        console.log('✅ [MODAL] ========== openAdminLogin() complete ==========');
    } catch (error) {
        console.error('❌ [MODAL] Error in openAdminLogin():', error);
    }
}

function closeAdminLogin() {
    modalManager.closeModal('adminLoginModal');
}

function openRateTeacher(event) {
    event?.preventDefault();
    // refresh college dropdown each time modal opens
    if (window.dynamicRatingForm && typeof window.dynamicRatingForm.populateColleges === 'function') {
        window.dynamicRatingForm.populateColleges();
    }
    modalManager.openModal('rateTeacherModal');
}

function closeRateTeacher() {
    modalManager.closeModal('rateTeacherModal');
}

function closeAllModals() {
    modalManager.closeAllModals();
}

function closeSuccess() {
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.classList.remove('show');
    }
}

// ========== KEYBOARD EVENTS ==========
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeAllModals();
        closeSuccess();
    }
});

// ========== PASSWORD VISIBILITY TOGGLE ==========
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = event.target;

    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        button.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

// ========== DONATION SELECTION ==========
let selectedDonationAmount = 0;
let selectedPaymentMethod = '';

function selectDonation(amount, element) {
    selectedDonationAmount = amount;
    // Remove selection from all cards
    document.querySelectorAll('.donation-card').forEach(card => {
        card.classList.remove('active');
    });

    // Add selection to clicked card
    element.classList.add('active');

    // Show Payment Methods section and update button text
    const paymentSection = document.getElementById('paymentSection');
    if (paymentSection) paymentSection.style.display = 'block';

    const payAmountBtnText = document.getElementById('payAmountBtnText');
    if (payAmountBtnText) payAmountBtnText.textContent = `₹${amount}`;

    // Optionally update hidden input if exists
    const donationInput = document.getElementById('donationAmount');
    if (donationInput) donationInput.value = amount;
}

// ========== PAYMENT METHOD SELECTION ==========
function selectPaymentMethod(method, element) {
    selectedPaymentMethod = method;

    // Remove selection from all payment methods
    document.querySelectorAll('.payment-method-card').forEach(card => {
        card.classList.remove('active');
    });

    // Add selection to clicked method
    element.classList.add('active');

    // Show dynamic forms container
    const formsContainer = document.getElementById('paymentFormsContainer');
    if (formsContainer) formsContainer.style.display = 'block';

    // Hide all forms initially
    document.querySelectorAll('.pay-form').forEach(form => form.style.display = 'none');

    // Show corresponding format based on selection
    if (['UPI', 'GPAY', 'PHONEPE', 'PAYTM'].includes(method)) {
        document.getElementById('formUPI').style.display = 'block';
    } else if (method === 'PAYPAL') {
        document.getElementById('formPayPal').style.display = 'block';
    } else if (method === 'CARD') {
        document.getElementById('formCard').style.display = 'block';
    } else if (method === 'NET_BANKING') {
        // Net banking usually redirects, no form needed
        showAlert('You will be redirected to your bank portal.', 'info');
    }
}

// ========== MOCK PAYMENT PROCESSING ==========
function processMockPayment() {
    if (!selectedDonationAmount) {
        showAlert('Please select a donation amount.', 'error');
        return;
    }
    if (!selectedPaymentMethod) {
        showAlert('Please select a payment method.', 'error');
        return;
    }

    const btn = event.currentTarget;
    const originalText = btn.innerHTML;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Processing...`;
    btn.disabled = true;

    // Simulate Network Request
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;

        // Reset state
        selectedDonationAmount = 0;
        selectedPaymentMethod = '';
        document.querySelectorAll('.donation-card, .payment-method-card').forEach(c => c.classList.remove('active'));
        document.getElementById('paymentSection').style.display = 'none';
        document.getElementById('paymentFormsContainer').style.display = 'none';

        // Close Support Modal and Open Thank You Modal
        closeSupportUs();
        modalManager.openModal('thankYouModal');
    }, 2000);
}

function closeThankYou() {
    modalManager.closeModal('thankYouModal');
}

// ========== ADMIN LOGIN ==========
function handleAdminLogin(event) {
    event.preventDefault();
    // prefer the new generic login handler if present
    if (window.handleLogin) {
        return window.handleLogin(event);
    }
    // fallback to simple super admin check
    const username = (document.getElementById('adminUsername')?.value || '').toLowerCase();
    const password = document.getElementById('adminPassword')?.value || '';
    if (username === 'principal' && password === 'admin123') {
        localStorage.setItem('userRole', 'superAdmin');
        showAlert('Login successful! Redirecting to admin dashboard...', 'success');
        setTimeout(() => { window.location.href = '/admin'; }, 800);
    } else {
        const errorAlert = document.getElementById('loginError');
        const errorText = document.getElementById('errorText');
        if (errorAlert && errorText) {
            errorText.textContent = 'Invalid credentials. Use principal / admin123';
            errorAlert.style.display = 'flex';
            setTimeout(() => { errorAlert.style.display = 'none'; }, 3000);
        } else {
            showAlert('Invalid username or password', 'error');
        }
    }
}

function mockGoogleInstitutionSignUp() {
    showAlert('Authenticating with Google...', 'info');

    // Simulate API delay
    setTimeout(() => {
        // Set a mock user session in localStorage
        localStorage.setItem('institutionUser', JSON.stringify({
            name: "Institution Admin",
            email: "admin@institution.edu",
            role: "institutionAdmin"
        }));

        showAlert('Google Sign-In Successful! Redirecting to setup...', 'success');
        setTimeout(() => {
            window.location.href = 'create-institution.html';
        }, 1200);
    }, 1500);
}

// ========== FORM STEP NAVIGATION ==========
let currentStep = 1;

function goToStep(step) {
    const steps = document.querySelectorAll('.form-steps .step');
    const formContent = document.getElementById('rateFormContent');

    if (step >= 1 && step <= steps.length) {
        // Update step indicators
        steps.forEach((s, index) => {
            s.classList.remove('active', 'completed');
            if (index + 1 < step) {
                s.classList.add('completed');
            } else if (index + 1 === step) {
                s.classList.add('active');
            }
        });

        // Update step lines
        const stepLines = document.querySelectorAll('.form-steps .step-line');
        stepLines.forEach((line, index) => {
            if (index + 1 < step) {
                line.classList.add('active');
            } else {
                line.classList.remove('active');
            }
        });

        currentStep = step;
    }
}

// ========== STAR RATING ==========
function updateStarDisplay(rating) {
    const feedbackText = document.getElementById('ratingText');
    const feedbackEmoji = {
        1: '😞',
        2: '😐',
        3: '🙂',
        4: '😊',
        5: '😍'
    };
    const feedbackMessages = {
        1: 'Poor - Needs improvement',
        2: 'Fair - Could be better',
        3: 'Good - Satisfactory',
        4: 'Excellent - Very good',
        5: 'Outstanding - Exceptional'
    };

    if (feedbackText) {
        feedbackText.textContent = `${feedbackEmoji[rating]} ${feedbackMessages[rating]}`;
    }
}

// ========== TEXTAREA CHARACTER COUNT ==========
function updateCharCount() {
    const textarea = event.target;
    const charCount = document.getElementById('charCount');
    if (charCount) {
        charCount.textContent = `${textarea.value.length}/500`;
    }
}

// ========== FORM SUBMISSION ==========
function submitRating(event) {
    event.preventDefault();

    const department = document.getElementById('department')?.value;
    const teacher = document.getElementById('teacher')?.value;
    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    const feedback = document.getElementById('feedback')?.value;
    const anonymous = document.getElementById('anonymous')?.checked;

    // Validation
    if (!department || !teacher || !rating) {
        showAlert('Please fill all required fields', 'error');
        return;
    }

    if (feedback && feedback.length > 500) {
        showAlert('Feedback cannot exceed 500 characters', 'error');
        return;
    }

    // Prepare data
    const ratingData = {
        department: department,
        teacher: teacher,
        rating: parseInt(rating),
        feedback: feedback,
        anonymous: anonymous,
        timestamp: new Date().toISOString()
    };

    // Send to server
    apiFetch('/submit-rating', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(ratingData)
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccessModal();
                closeRateTeacher();
                // Reset form
                document.getElementById('ratingForm')?.reset();
            } else {
                showAlert(data.message || 'Error submitting rating', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Network error. Please try again.', 'error');
        });
}

function showSuccessModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.classList.add('show');
        setTimeout(() => {
            successModal.classList.remove('show');
        }, 3000);
    }
}

// ========== LOAD TEACHERS BY DEPARTMENT ==========
function loadTeachers() {
    const department = document.getElementById('department')?.value;
    const teacherSelect = document.getElementById('teacherName');

    if (!department || !teacherSelect) return;

    // Placeholder data - replace with actual data from server
    const teachersByDept = {
        'english': ['Ms. Sarah Johnson', 'Mr. David Miller', 'Mrs. Emily Brown'],
        'mathematics': ['Dr. Michael Chen', 'Mr. Robert Davis', 'Ms. Lisa Anderson'],
        'science': ['Dr. James Wilson', 'Mrs. Patricia Lee', 'Mr. Mark Taylor'],
        'history': ['Mr. Christopher White', 'Ms. Jennifer Martinez', 'Mr. Daniel Garcia'],
        'computer-science': ['Dr. Andrew Kumar', 'Mr. Steven Moore', 'Ms. Rachel Green']
    };

    // Clear current options
    teacherSelect.innerHTML = '<option value="">Select a teacher</option>';

    // Add new options
    const teachers = teachersByDept[department] || [];
    teachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher;
        option.textContent = teacher;
        teacherSelect.appendChild(option);
    });
}

// ========== ALERTS ==========
function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${getAlertColor(type)};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideInDown 300ms ease;
        max-width: 350px;
    `;
    alert.textContent = message;

    document.body.appendChild(alert);

    // Remove after 3 seconds
    setTimeout(() => {
        alert.style.animation = 'slideInDown 300ms ease reverse';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function getAlertColor(type) {
    const colors = {
        'success': '#10b981',
        'error': '#ef4444',
        'warning': '#f59e0b',
        'info': '#3b82f6'
    };
    return colors[type] || colors['info'];
}

// ========== HAMBURGER MENU TOGGLE ==========
function toggleHamburger() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    }
}

document.getElementById('hamburger')?.addEventListener('click', toggleHamburger);

// Close menu when clicking on a nav item
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('navMenu');
        if (hamburger && navMenu) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});

// ========== THEME TOGGLE ==========
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
}

document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

// ========== LANGUAGE TOGGLE ==========
function toggleLanguage() {
    const currentLang = document.body.dataset.lang || 'en';
    const newLang = currentLang === 'en' ? 'tn' : 'en';
    document.body.dataset.lang = newLang;
    localStorage.setItem('language', newLang);

    // In a real app, you would reload the page or update text via translation API
    showAlert(`Language changed to ${newLang === 'en' ? 'English' : 'Tamil'}`, 'info');
}

document.getElementById('langToggle')?.addEventListener('click', toggleLanguage);

// Load saved language
const savedLang = localStorage.getItem('language');
if (savedLang) {
    document.body.dataset.lang = savedLang;
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    // Add event listeners to modal dismiss buttons
    document.querySelectorAll('.modal-dismiss').forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.premium-modal');
            if (modal) {
                modalManager.closeModal(modal.id);
            }
        });
    });

    // Initialize form if present
    const rateForm = document.getElementById('rateForm');
    if (rateForm) {
        rateForm.addEventListener('submit', submitRating);
    }

    // Initialize department dropdown
    const departmentSelect = document.getElementById('department');
    if (departmentSelect) {
        departmentSelect.addEventListener('change', loadTeachers);
    }

    // Initialize star rating
    document.querySelectorAll('input[name="rating"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            updateStarDisplay(e.target.value);
        });
    });

    // Initialize character counter
    const feedbackArea = document.getElementById('feedback');
    if (feedbackArea) {
        feedbackArea.addEventListener('input', updateCharCount);
    }

    // Initialize donation cards
    document.querySelectorAll('.donation-card').forEach(card => {
        card.addEventListener('click', () => {
            const amount = card.dataset.amount;
            selectDonation(amount, card);
        });
    });

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const element = document.querySelector(href);
                if (element) {
                    element.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    console.log('✅ Premium.js loaded successfully');
});
