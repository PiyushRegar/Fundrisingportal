// DOM elements
const leaderboardList = document.getElementById('leaderboardList');
const noLeaderboard = document.getElementById('noLeaderboard');
const totalParticipants = document.getElementById('totalParticipants');
const totalRaised = document.getElementById('totalRaised');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

// Initialize the leaderboard
document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await dataManager.initialize();
    loadLeaderboard();
    setupNavigation();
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

// Load leaderboard data
async function loadLeaderboard() {
    try {
        // Use data manager to get leaderboard
        const leaderboard = dataManager.getLeaderboard();
        
        // Update leaderboard
        updateLeaderboard(leaderboard);
        
        // Update stats
        updateStats(leaderboard);
        
    } catch (error) {
        console.error('Error loading leaderboard data:', error);
        // Fallback to localStorage data
        loadFromLocalStorage();
    }
}

// Update leaderboard display
function updateLeaderboard(leaderboard) {
    if (!leaderboardList || !noLeaderboard) return;
    
    if (leaderboard.length === 0) {
        leaderboardList.style.display = 'none';
        noLeaderboard.style.display = 'block';
        return;
    }
    
    leaderboardList.style.display = 'flex';
    noLeaderboard.style.display = 'none';
    
    // Clear existing content
    leaderboardList.innerHTML = '';
    
    // Add each leaderboard entry
    leaderboard.forEach(entry => {
        const leaderboardItem = createLeaderboardItem(entry);
        leaderboardList.appendChild(leaderboardItem);
    });
}

// Create leaderboard item
function createLeaderboardItem(entry) {
    const item = document.createElement('div');
    item.className = `leaderboard-item rank-${entry.rank}`;
    
    const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(entry.amount);
    
    item.innerHTML = `
        <div class="rank-number">${entry.rank}</div>
        <div class="leaderboard-info">
            <div class="leaderboard-name">${escapeHtml(entry.name)}</div>
            <div class="leaderboard-code">${entry.referralCode}</div>
        </div>
        <div class="leaderboard-amount">${formattedAmount}</div>
    `;
    
    return item;
}

// Update leaderboard stats
function updateStats(leaderboard) {
    if (totalParticipants) {
        totalParticipants.textContent = leaderboard.length;
    }
    
    if (totalRaised) {
        const total = leaderboard.reduce((sum, entry) => sum + entry.amount, 0);
        const formattedTotal = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(total);
        totalRaised.textContent = formattedTotal;
    }
}

// Load data from localStorage as fallback
function loadFromLocalStorage() {
    const submissions = dataManager.getSubmissions();
    
    if (submissions.length === 0) {
        if (leaderboardList) leaderboardList.style.display = 'none';
        if (noLeaderboard) noLeaderboard.style.display = 'block';
        return;
    }
    
    // Create leaderboard from submissions
    const leaderboard = createLeaderboardFromSubmissions(submissions);
    
    updateLeaderboard(leaderboard);
    updateStats(leaderboard);
}

// Create leaderboard from submissions
function createLeaderboardFromSubmissions(submissions) {
    // Group submissions by name and calculate totals
    const userTotals = {};
    
    submissions.forEach(submission => {
        if (!userTotals[submission.name]) {
            userTotals[submission.name] = {
                name: submission.name,
                amount: 0,
                referralCode: generateReferralCode(submission.name)
            };
        }
        userTotals[submission.name].amount += submission.amount;
    });
    
    // Convert to array and sort by amount
    const leaderboard = Object.values(userTotals)
        .sort((a, b) => b.amount - a.amount)
        .map((entry, index) => ({
            rank: index + 1,
            ...entry
        }));
    
    return leaderboard;
}

// Generate referral code from name
function generateReferralCode(name) {
    return name.toLowerCase().replace(/\s+/g, '') + '2025';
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
    // Add touch feedback for leaderboard items
    const items = document.querySelectorAll('.leaderboard-item');
    items.forEach(item => {
        item.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
        });
        
        item.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
}

// Add smooth animations
function addItemAnimation(item) {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        item.style.transition = 'all 0.4s ease-out';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
    }, 100);
}

// Add search functionality (bonus feature)
function addSearchFunctionality() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search by name...';
    searchInput.className = 'form-input';
    searchInput.style.marginBottom = '20px';
    
    const leaderboardHeader = document.querySelector('.leaderboard-header');
    if (leaderboardHeader) {
        leaderboardHeader.appendChild(searchInput);
        
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const items = document.querySelectorAll('.leaderboard-item');
            
            items.forEach(item => {
                const name = item.querySelector('.leaderboard-name').textContent.toLowerCase();
                if (name.includes(searchTerm)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
}

// Add export functionality (bonus feature)
function exportLeaderboard() {
    const items = document.querySelectorAll('.leaderboard-item');
    const data = [];
    
    items.forEach(item => {
        const rank = item.querySelector('.rank-number').textContent;
        const name = item.querySelector('.leaderboard-name').textContent;
        const code = item.querySelector('.leaderboard-code').textContent;
        const amount = item.querySelector('.leaderboard-amount').textContent;
        
        data.push({
            rank: rank,
            name: name,
            referralCode: code,
            amount: amount
        });
    });
    
    const csv = [
        ['Rank', 'Name', 'Referral Code', 'Amount'],
        ...data.map(row => [row.rank, row.name, row.referralCode, row.amount])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leaderboard.csv';
    a.click();
} 