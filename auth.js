// DOM elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

// Initialize authentication
document.addEventListener('DOMContentLoaded', function() {
    setupLoginForm();
    setupSignupForm();
});

// Setup login form
function setupLoginForm() {
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
}

// Setup signup form
function setupSignupForm() {
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSignup();
        });
    }
}

// Handle login
function handleLogin() {
    const formData = new FormData(loginForm);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password');

    // Validation
    if (!name || !email || !password) {
        showMessage('Please fill in all fields.', 'error');
        return;
    }

    // Simulate login process
    showMessage('Logging in...', 'info');
    
    // Store user info in localStorage
    const userInfo = {
        name: name,
        email: email,
        loginTime: new Date().toISOString()
    };
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
    
    // Redirect to dashboard after a short delay
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Handle signup
function handleSignup() {
    const formData = new FormData(signupForm);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showMessage('Please fill in all fields.', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match.', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long.', 'error');
        return;
    }

    // Simulate signup process
    showMessage('Creating your account...', 'info');
    
    // Store user info in localStorage
    const userInfo = {
        name: name,
        email: email,
        signupTime: new Date().toISOString()
    };
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
    
    // Show success message and redirect to login
    setTimeout(() => {
        showSuccessMessage();
    }, 1000);
}

// Show success message for signup
function showSuccessMessage() {
    const authCard = document.querySelector('.auth-card');
    authCard.innerHTML = `
        <div class="auth-header">
            <h1 class="auth-title">Account Created!</h1>
            <p class="auth-subtitle">Your account has been successfully created.</p>
        </div>
        <div style="text-align: center; padding: 20px;">
            <div style="font-size: 3rem; margin-bottom: 16px;">✅</div>
            <p style="color: #48bb78; font-weight: 600; margin-bottom: 20px;">Welcome to the Fundraising Intern Portal!</p>
            <p style="color: #718096; margin-bottom: 24px;">You can now sign in with your credentials.</p>
            <a href="login.html" class="auth-btn" style="text-decoration: none; display: inline-block;">
                Go to Login
            </a>
        </div>
    `;
}

// Show message to user
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}-message`;
    messageElement.textContent = message;
    
    // Insert after form
    const form = loginForm || signupForm;
    if (form) {
        form.appendChild(messageElement);
    }
    
    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// Check if user is logged in
function isLoggedIn() {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo !== null;
}

// Get current user info
function getCurrentUser() {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
}

// Logout function
function logout() {
    localStorage.removeItem('userInfo');
    window.location.href = 'login.html';
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Enter key to submit form
    if (e.key === 'Enter') {
        const activeForm = loginForm || signupForm;
        if (activeForm && document.activeElement.closest('form') === activeForm) {
            activeForm.dispatchEvent(new Event('submit'));
        }
    }
});

// Add focus effects to inputs
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
}); 