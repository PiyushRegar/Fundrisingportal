// DOM elements
const submissionsList = document.getElementById('submissionsList');
const noSubmissions = document.getElementById('noSubmissions');
const totalAmount = document.getElementById('totalAmount');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const addSubmissionForm = document.getElementById('addSubmissionForm');

// Local storage key
const STORAGE_KEY = 'fundraising_submissions';

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await dataManager.initialize();
    loadDashboard();
    setupNavigation();
    setupAddSubmissionForm();
});

// Check if user is authenticated
function checkAuth() {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
        window.location.href = 'login.html';
        return;
    }
}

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

// Setup add submission form
function setupAddSubmissionForm() {
    if (addSubmissionForm) {
        addSubmissionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleAddSubmission();
        });
    }
}

// Handle adding new submission
async function handleAddSubmission() {
    const formData = new FormData(addSubmissionForm);
    const name = formData.get('name').trim();
    const amount = parseFloat(formData.get('amount'));

    // Validation
    if (!name || !amount || amount <= 0) {
        showMessage('Please fill in all fields with valid values.', 'error');
        return;
    }

    // Create new submission
    const newSubmission = {
        id: Date.now(),
        name: name,
        amount: amount,
        date: new Date().toISOString(),
        email: 'admin@example.com',
        referralCode: name.toLowerCase().replace(/\s+/g, '') + '2025'
    };

    // Add submission using data manager
    await dataManager.addSubmission(newSubmission);

    // Update display
    displaySubmissions(dataManager.getSubmissions());
    updateTotalAmount(dataManager.getSubmissions());

    // Reset form
    addSubmissionForm.reset();

    showMessage('Submission added successfully!', 'success');
}

// Load dashboard data
async function loadDashboard() {
    try {
        // Use data manager to get submissions
        const submissions = dataManager.getSubmissions();
        displaySubmissions(submissions);
        updateTotalAmount(submissions);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Fallback to localStorage data
        const submissions = getSubmissions();
        displaySubmissions(submissions);
        updateTotalAmount(submissions);
    }
}

// Get submissions from data manager
function getSubmissions() {
    return dataManager.getSubmissions();
}

// Display all submissions
function displaySubmissions(submissions = null) {
    // If no submissions provided, get from localStorage
    if (!submissions) {
        submissions = getSubmissions();
    }
    
    if (submissions.length === 0) {
        submissionsList.style.display = 'none';
        noSubmissions.style.display = 'block';
        return;
    }
    
    submissionsList.style.display = 'flex';
    noSubmissions.style.display = 'none';
    
    // Clear existing content
    submissionsList.innerHTML = '';
    
    // Add each submission
    submissions.forEach(submission => {
        const submissionCard = createSubmissionCard(submission);
        submissionsList.appendChild(submissionCard);
    });
}

// Create submission card with edit/delete functionality
function createSubmissionCard(submission) {
    const card = document.createElement('div');
    card.className = 'submission-card';
    card.dataset.id = submission.id;
    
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
        <div class="action-buttons">
            <button class="edit-btn" onclick="editSubmission(${submission.id})">Edit</button>
            <button class="delete-btn" onclick="deleteSubmission(${submission.id})">Delete</button>
        </div>
    `;
    
    return card;
}

// Edit submission
function editSubmission(id) {
    // Get submissions from both sources
    let submissions = getSubmissions();
    
    // If no localStorage data, try to get from mock backend
    if (submissions.length === 0) {
        fetch('data.json')
            .then(response => response.json())
            .then(data => {
                submissions = data.submissions;
                const submission = submissions.find(s => s.id === id);
                if (submission) {
                    startEditSubmission(submission);
                }
            })
            .catch(error => {
                console.error('Error fetching submission:', error);
                showMessage('Could not load submission data.', 'error');
            });
    } else {
        const submission = submissions.find(s => s.id === id);
        if (submission) {
            startEditSubmission(submission);
        }
    }
}

// Start editing a submission
function startEditSubmission(submission) {
    const card = document.querySelector(`[data-id="${submission.id}"]`);
    if (!card) return;
    
    card.classList.add('editing');
    
    const date = new Date(submission.date);
    const formattedDate = date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    card.innerHTML = `
        <form class="edit-form" onsubmit="saveSubmission(${submission.id}, event)">
            <div class="form-group">
                <label class="form-label">Name</label>
                <input type="text" class="form-input" value="${escapeHtml(submission.name)}" name="name" required>
            </div>
            <div class="form-group">
                <label class="form-label">Amount (₹)</label>
                <input type="number" class="form-input" value="${submission.amount}" name="amount" min="0" step="0.01" required>
            </div>
            <div class="submission-date">${formattedDate}</div>
            <div class="action-buttons">
                <button type="submit" class="save-btn">Save</button>
                <button type="button" class="cancel-btn" onclick="cancelEdit(${submission.id})">Cancel</button>
            </div>
        </form>
    `;
}

// Save edited submission
function saveSubmission(id, event) {
    event.preventDefault();
    
    const card = document.querySelector(`[data-id="${id}"]`);
    const form = card.querySelector('.edit-form');
    const formData = new FormData(form);
    
    const name = formData.get('name').trim();
    const amount = parseFloat(formData.get('amount'));
    
    // Validation
    if (!name || !amount || amount <= 0) {
        showMessage('Please fill in all fields with valid values.', 'error');
        return;
    }
    
    // Update submission in localStorage
    const submissions = getSubmissions();
    const submissionIndex = submissions.findIndex(s => s.id === id);
    
    if (submissionIndex !== -1) {
        submissions[submissionIndex] = {
            ...submissions[submissionIndex],
            name: name,
            amount: amount
        };
        
        // Save to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
        
        // Update display
        displaySubmissions(submissions);
        updateTotalAmount(submissions);
        
        showMessage('Submission updated successfully!', 'success');
    } else {
        // If not in localStorage, add it
        const newSubmission = {
            id: id,
            name: name,
            amount: amount,
            date: new Date().toISOString(),
            email: 'user@example.com',
            referralCode: 'user2025'
        };
        
        submissions.push(newSubmission);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
        
        displaySubmissions(submissions);
        updateTotalAmount(submissions);
        
        showMessage('Submission added successfully!', 'success');
    }
}

// Cancel edit
function cancelEdit(id) {
    displaySubmissions();
}

// Delete submission
function deleteSubmission(id) {
    if (confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
        const submissions = getSubmissions();
        const filteredSubmissions = submissions.filter(s => s.id !== id);
        
        // Save to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredSubmissions));
        
        // Update display
        displaySubmissions(filteredSubmissions);
        updateTotalAmount(filteredSubmissions);
        
        showMessage('Submission deleted successfully!', 'success');
    }
}

// Update total amount
function updateTotalAmount(submissions = null) {
    if (!submissions) {
        submissions = getSubmissions();
    }
    
    const total = submissions.reduce((sum, submission) => sum + submission.amount, 0);
    
    const formattedTotal = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(total);
    
    if (totalAmount) {
        totalAmount.textContent = formattedTotal;
    }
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
    
    // Insert after stats section
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        statsSection.appendChild(messageElement);
    }
    
    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to cancel any active edit
    if (e.key === 'Escape') {
        const editingCard = document.querySelector('.submission-card.editing');
        if (editingCard) {
            const id = parseInt(editingCard.dataset.id);
            cancelEdit(id);
        }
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

// Add smooth animations
function addCardAnimation(card) {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        card.style.transition = 'all 0.4s ease-out';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, 100);
}

// Export data functionality
function exportData() {
    const submissions = getSubmissions();
    const dataStr = JSON.stringify(submissions, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'fundraising_data.json';
    link.click();
}

// Clear all data functionality
function clearAllData() {
    if (confirm('Are you sure you want to clear all submissions? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        displaySubmissions();
        updateTotalAmount();
        showMessage('All data cleared successfully.', 'success');
    }
} 