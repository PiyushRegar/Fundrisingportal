// DOM elements
const fundraisingForm = document.getElementById('fundraisingForm');
const submissionsList = document.getElementById('submissionsList');
const noSubmissions = document.getElementById('noSubmissions');
const submitBtn = document.querySelector('.submit-btn');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

// Local storage key
const STORAGE_KEY = 'fundraising_submissions';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadSubmissions();
    setupFormHandler();
    setupNavigation();
});

// Setup navigation
function setupNavigation() {
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });

        // Close menu when clicking on a link
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
}

// Setup form submission handler
function setupFormHandler() {
    fundraisingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleFormSubmission();
    });
}

// Handle form submission
function handleFormSubmission() {
    const formData = new FormData(fundraisingForm);
    const name = formData.get('name').trim();
    const amount = parseFloat(formData.get('amount'));

    // Validation
    if (!name || !amount || amount <= 0) {
        showMessage('Please fill in all fields with valid values.', 'error');
        return;
    }

    // Create submission object
    const submission = {
        id: Date.now(),
        name: name,
        amount: amount,
        date: new Date().toISOString()
    };

    // Add to storage and display
    addSubmission(submission);
    
    // Reset form
    fundraisingForm.reset();
    
    // Show success message
    showMessage('Submission added successfully!', 'success');
    
    // Add loading effect to button
    addButtonLoading();
}

// Add submission to storage and display
function addSubmission(submission) {
    // Get existing submissions
    const submissions = getSubmissions();
    
    // Add new submission
    submissions.unshift(submission);
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    
    // Update display
    displaySubmissions();
}

// Get submissions from localStorage
function getSubmissions() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Load and display submissions
function loadSubmissions() {
    displaySubmissions();
}

// Display submissions (show only recent 5 on home page)
function displaySubmissions() {
    const submissions = getSubmissions();
    
    if (submissions.length === 0) {
        submissionsList.style.display = 'none';
        noSubmissions.style.display = 'block';
        return;
    }
    
    submissionsList.style.display = 'flex';
    noSubmissions.style.display = 'none';
    
    // Clear existing content
    submissionsList.innerHTML = '';
    
    // Show only recent 5 submissions on home page
    const recentSubmissions = submissions.slice(0, 5);
    
    // Add each submission
    recentSubmissions.forEach(submission => {
        const submissionCard = createSubmissionCard(submission);
        submissionsList.appendChild(submissionCard);
    });
    
    // Show "View All" message if there are more submissions
    if (submissions.length > 5) {
        const viewAllMessage = document.createElement('div');
        viewAllMessage.className = 'view-all-message';
        viewAllMessage.innerHTML = `
            <p>Showing 5 of ${submissions.length} submissions</p>
            <a href="dashboard.html" class="view-all-link">View All Submissions →</a>
        `;
        submissionsList.appendChild(viewAllMessage);
    }
}

// Create submission card element
function createSubmissionCard(submission) {
    const card = document.createElement('div');
    card.className = 'submission-card';
    
    const date = new Date(submission.date);
    const formattedDate = date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(submission.amount);
    
    card.innerHTML = `
        <div class="submission-header">
            <div class="submission-name">${escapeHtml(submission.name)}</div>
            <div class="submission-amount">${formattedAmount}</div>
        </div>
        <div class="submission-date">${formattedDate}</div>
    `;
    
    return card;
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
    const formSection = document.querySelector('.form-section');
    formSection.appendChild(messageElement);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// Add loading effect to submit button
function addButtonLoading() {
    submitBtn.classList.add('loading');
    
    setTimeout(() => {
        submitBtn.classList.remove('loading');
    }, 1000);
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add some interactive features
document.addEventListener('DOMContentLoaded', function() {
    // Add focus effects to inputs
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to submit form
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            fundraisingForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // Add smooth scrolling for better UX
    const smoothScroll = (target) => {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };
    
    // Scroll to submissions after adding new one
    const originalAddSubmission = addSubmission;
    addSubmission = function(submission) {
        originalAddSubmission(submission);
        
        // Scroll to submissions section
        setTimeout(() => {
            const submissionsSection = document.querySelector('.submissions-section');
            smoothScroll(submissionsSection);
        }, 100);
    };
});

// Add data export functionality (bonus feature)
function exportData() {
    const submissions = getSubmissions();
    const dataStr = JSON.stringify(submissions, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'fundraising_data.json';
    link.click();
}

// Add clear all data functionality (bonus feature)
function clearAllData() {
    if (confirm('Are you sure you want to clear all submissions? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        displaySubmissions();
        showMessage('All data cleared successfully.', 'success');
    }
}

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    // Escape key to clear form
    if (e.key === 'Escape') {
        fundraisingForm.reset();
        showMessage('Form cleared.', 'info');
    }
});

// Add touch support for mobile
if ('ontouchstart' in window) {
    // Add touch feedback for buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
} 