// DOM elements
const userName = document.getElementById('userName');
const referralCode = document.getElementById('referralCode');
const totalDonations = document.getElementById('totalDonations');
const rewardsGrid = document.getElementById('rewardsGrid');
const recentActivity = document.getElementById('recentActivity');
const noActivity = document.getElementById('noActivity');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const addSubmissionForm = document.getElementById('addSubmissionForm');

// Initialize the intern dashboard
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
        
        // Pre-fill the name field with user's name
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const nameInput = addSubmissionForm.querySelector('#name');
        if (nameInput && userInfo.name) {
            nameInput.value = userInfo.name;
        }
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

    // Get current user info
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    
    // Create new submission
    const newSubmission = {
        id: Date.now(),
        name: name,
        amount: amount,
        date: new Date().toISOString(),
        email: userInfo.email || 'user@example.com',
        referralCode: userInfo.name ? userInfo.name.toLowerCase().replace(/\s+/g, '') + '2025' : 'user2025'
    };

    // Add submission using data manager
    await dataManager.addSubmission(newSubmission);

    // Update display
    updateRecentActivity(dataManager.getSubmissions());
    updateUserStats(dataManager.getSubmissions());

    // Reset form
    addSubmissionForm.reset();

    showMessage('Submission added successfully!', 'success');
}

// Update user stats based on submissions
function updateUserStats(submissions) {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const userSubmissions = submissions.filter(sub => 
        sub.name.toLowerCase() === userInfo.name?.toLowerCase() ||
        sub.email === userInfo.email
    );
    
    const total = userSubmissions.reduce((sum, sub) => sum + sub.amount, 0);
    
    if (totalDonations) {
        const formattedAmount = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(total);
        totalDonations.textContent = formattedAmount;
    }
    
    // Update rewards based on total
    updateRewards(dataManager.getRewards(), total);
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
    
    // Insert after form section
    const formSection = document.querySelector('.form-section');
    if (formSection) {
        formSection.appendChild(messageElement);
    }
    
    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// Load dashboard data
async function loadDashboard() {
    try {
        // Use data manager to get current user
        const currentUser = dataManager.getCurrentUser();
        if (currentUser) {
            updateUserInfo(currentUser);
            updateRewards(dataManager.getRewards(), currentUser.totalDonations);
        }
        
        // Update recent activity
        updateRecentActivity(dataManager.getSubmissions());
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Fallback to localStorage data
        loadFromLocalStorage();
    }
}

// Update user information
function updateUserInfo(user) {
    if (userName) {
        userName.textContent = user.name;
    }
    
    if (referralCode) {
        referralCode.textContent = user.referralCode;
    }
    
    if (totalDonations) {
        const formattedAmount = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(user.totalDonations);
        totalDonations.textContent = formattedAmount;
    }
}

// Update rewards section
function updateRewards(rewards, userTotal) {
    if (!rewardsGrid) return;
    
    rewardsGrid.innerHTML = '';
    
    rewards.forEach(reward => {
        const isAchieved = userTotal >= reward.amount;
        const rewardCard = createRewardCard(reward, isAchieved);
        rewardsGrid.appendChild(rewardCard);
    });
}

// Create reward card
function createRewardCard(reward, isAchieved) {
    const card = document.createElement('div');
    card.className = `reward-card ${isAchieved ? 'achieved' : ''}`;
    
    const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(reward.amount);
    
    card.innerHTML = `
        <div class="reward-icon">${reward.icon}</div>
        <div class="reward-name">${reward.name}</div>
        <div class="reward-amount">${formattedAmount}</div>
        <div class="reward-description">${reward.description}</div>
    `;
    
    return card;
}

// Update recent activity
function updateRecentActivity(submissions) {
    if (!recentActivity || !noActivity) return;
    
    if (submissions.length === 0) {
        recentActivity.style.display = 'none';
        noActivity.style.display = 'block';
        return;
    }
    
    recentActivity.style.display = 'flex';
    noActivity.style.display = 'none';
    
    // Clear existing content
    recentActivity.innerHTML = '';
    
    // Show only recent 5 submissions
    const recentSubmissions = submissions.slice(0, 5);
    
    recentSubmissions.forEach(submission => {
        const activityItem = createActivityItem(submission);
        recentActivity.appendChild(activityItem);
    });
}

// Create activity item
function createActivityItem(submission) {
    const item = document.createElement('div');
    item.className = 'activity-item';
    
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
    
    item.innerHTML = `
        <div class="activity-header">
            <div class="activity-title">${escapeHtml(submission.name)}</div>
            <div class="activity-amount">${formattedAmount}</div>
        </div>
        <div class="activity-date">${formattedDate}</div>
    `;
    
    return item;
}

// Load data from localStorage as fallback
function loadFromLocalStorage() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    
    if (userName) {
        userName.textContent = userInfo.name || 'Intern';
    }
    
    if (referralCode) {
        // Generate referral code from name
        const name = userInfo.name || 'intern';
        const referralCodeValue = name.toLowerCase().replace(/\s+/g, '') + '2025';
        referralCode.textContent = referralCodeValue;
    }
    
    // Load submissions from data manager
    const submissions = dataManager.getSubmissions();
    
    // Update user stats based on their submissions
    updateUserStats(submissions);
    
    // Get rewards from data manager
    const rewards = dataManager.getRewards();
    
    // Get user's total donations
    const userSubmissions = submissions.filter(sub => 
        sub.name.toLowerCase() === userInfo.name?.toLowerCase() ||
        sub.email === userInfo.email
    );
    const userTotal = userSubmissions.reduce((sum, sub) => sum + sub.amount, 0);
    
    updateRewards(rewards, userTotal);
    updateRecentActivity(submissions);
}

// Get default rewards
function getDefaultRewards() {
    return [
        {
            name: "Silver Badge",
            amount: 10000,
            description: "Achieve ₹10,000 in donations",
            icon: "🥈"
        },
        {
            name: "Gold Badge",
            amount: 50000,
            description: "Achieve ₹50,000 in donations",
            icon: "🥇"
        },
        {
            name: "Internship Certificate",
            amount: 100000,
            description: "Achieve ₹1,00,000 in donations",
            icon: "🎓"
        }
    ];
}

// Get submissions from data manager
function getSubmissions() {
    return dataManager.getSubmissions();
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to close mobile menu
    if (e.key === 'Escape') {
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        }
    }
});

// Add touch support for mobile
if ('ontouchstart' in window) {
    // Add touch feedback for cards
    const cards = document.querySelectorAll('.reward-card, .activity-item');
    cards.forEach(card => {
        card.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
        });
        
        card.addEventListener('touchend', function() {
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