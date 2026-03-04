// ============================================
// SIGNUP BUTTON DIAGNOSTIC SCRIPT
// Run this in browser DevTools Console (F12)
// ============================================

console.log('🔍 Starting Signup Button Diagnostics...\n');

// Test 1: Check if button exists
console.log('TEST 1: Button Existence');
const signupBtn = document.getElementById('signupBtn');
if (signupBtn) {
    console.log('✅ Signup button found:', signupBtn);
} else {
    console.error('❌ Signup button NOT found in DOM');
}

// Test 2: Check if required functions exist
console.log('\nTEST 2: Required Functions');
console.log('openAdminLogin:', typeof openAdminLogin === 'function' ? '✅' : '❌');
console.log('showRegister:', typeof showRegister === 'function' ? '✅' : '❌');
console.log('openModal:', typeof openModal === 'function' ? '❌ (old system)' : '✅ (new system)');
console.log('modalManager:', typeof modalManager !== 'undefined' ? '✅' : '❌');

// Test 3: Check modal elements
console.log('\nTEST 3: Modal Elements');
console.log('adminLoginModal:', document.getElementById('adminLoginModal') ? '✅' : '❌');
console.log('registerForm:', document.getElementById('registerForm') ? '✅' : '❌');
console.log('loginForm:', document.getElementById('loginForm') ? '✅' : '❌');
console.log('modalBackdrop:', document.getElementById('modalBackdrop') ? '✅' : '❌');

// Test 4: Check form fields
console.log('\nTEST 4: Form Fields');
console.log('regUsername:', document.getElementById('regUsername') ? '✅' : '❌');
console.log('regPassword:', document.getElementById('regPassword') ? '✅' : '❌');
console.log('adminUsername:', document.getElementById('adminUsername') ? '✅' : '❌');
console.log('adminPassword:', document.getElementById('adminPassword') ? '✅' : '❌');

// Test 5: Manual flow test
console.log('\nTEST 5: Manual Flow Test');
console.log('Running: openAdminLogin()...');
openAdminLogin();
console.log('Modal should now be visible. Check if.premium-modal.active has opacity: 1');

setTimeout(() => {
    console.log('\nRunning: showRegister()...');
    showRegister();
    console.log('Registration form should now be visible. Check #registerForm display: block');
    
    console.log('\n🎉 Manual test complete! Check the modal on screen.');
}, 500);

// Test 6: Click event simulation
console.log('\nTEST 6: Button Click Simulation');
if (signupBtn) {
    console.log('Simulating button click...');
    signupBtn.click();
    console.log('✅ Click event fired. Modal should update if listener is attached.');
} else {
    console.error('Cannot test click - button not found');
}

console.log('\n📋 Diagnostic complete! Review results above.');
