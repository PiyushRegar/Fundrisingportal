// DOM elements
const campaignForm = document.getElementById('campaignForm');
const campaignsList = document.getElementById('campaignsList');
const noCampaigns = document.getElementById('noCampaigns');
const totalCampaigns = document.getElementById('totalCampaigns');
const totalRaised = document.getElementById('totalRaised');

// Storage key for campaigns
const CAMPAIGNS_STORAGE_KEY = 'fundraising_campaigns';

// Initialize the campaigns page
document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await dataManager.initialize();
    loadCampaigns();
    setupNavigation();
});

// Check authentication
function checkAuth() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    if (!userInfo.name) {
        window.location.href = 'login.html';
    }
}

// Setup navigation
function setupNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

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

    // Escape key to close mobile menu
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        }
    });
}

// Load campaigns from localStorage
function loadCampaigns() {
    const campaigns = getCampaigns();
    displayCampaigns(campaigns);
    updateCampaignStats(campaigns);
}

// Get campaigns from localStorage
function getCampaigns() {
    // Try to get from data manager first, then fallback to localStorage
    const dataManagerCampaigns = dataManager.getCampaigns();
    if (dataManagerCampaigns.length > 0) {
        return dataManagerCampaigns;
    }
    
    const stored = localStorage.getItem(CAMPAIGNS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Save campaigns to localStorage
function saveCampaigns(campaigns) {
    localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(campaigns));
}

// Display campaigns
function displayCampaigns(campaigns) {
    if (campaigns.length === 0) {
        campaignsList.style.display = 'none';
        noCampaigns.style.display = 'block';
        return;
    }

    campaignsList.style.display = 'grid';
    noCampaigns.style.display = 'none';

    campaignsList.innerHTML = campaigns.map(campaign => `
        <div class="campaign-card" data-campaign-id="${campaign.id}">
            <div class="campaign-image">
                ${campaign.imageUrl ? 
                    `<img src="${campaign.imageUrl}" alt="${campaign.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                     <div style="display: none;">📸</div>` : 
                    '📸'
                }
            </div>
            <div class="campaign-content">
                <h3 class="campaign-title">${campaign.title}</h3>
                <p class="campaign-description">${campaign.description}</p>
                
                <div class="campaign-amounts">
                    <span class="campaign-target">Target: ₹${campaign.targetAmount.toLocaleString()}</span>
                    <span class="campaign-raised">₹${campaign.raisedAmount.toLocaleString()}</span>
                </div>
                
                <div class="progress-container">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100)}%"></div>
                    </div>
                    <div class="progress-text">
                        ${Math.round((campaign.raisedAmount / campaign.targetAmount) * 100)}% raised
                    </div>
                </div>
                
                <div class="campaign-actions">
                    <button class="donate-btn" onclick="donateToCampaign('${campaign.id}')">
                        Donate ₹100
                    </button>
                    <button class="share-btn" onclick="shareCampaign('${campaign.id}')">
                        <span class="share-icon">📤</span>
                        Share
                    </button>
                </div>
            </div>
            <div class="campaign-stats">
                <span class="campaign-date">Created: ${new Date(campaign.createdAt).toLocaleDateString()}</span>
                <span class="campaign-id">#${campaign.id}</span>
            </div>
        </div>
    `).join('');
}

// Update campaign statistics
function updateCampaignStats(campaigns) {
    const totalCampaignsCount = campaigns.length;
    const totalRaisedAmount = campaigns.reduce((sum, campaign) => sum + campaign.raisedAmount, 0);
    
    totalCampaigns.textContent = `${totalCampaignsCount} Campaign${totalCampaignsCount !== 1 ? 's' : ''}`;
    totalRaised.textContent = `₹${totalRaisedAmount.toLocaleString()} Raised`;
}

// Handle campaign form submission
campaignForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(campaignForm);
    const title = formData.get('title').trim();
    const description = formData.get('description').trim();
    const imageUrl = formData.get('imageUrl').trim();
    const targetAmount = parseFloat(formData.get('targetAmount'));

    if (!title || !description || !targetAmount || targetAmount < 100) {
        showMessage('Please fill in all required fields correctly.', 'error');
        return;
    }

    // Show loading state
    campaignForm.classList.add('loading');

    try {
        // Create new campaign
        const newCampaign = {
            id: generateCampaignId(),
            title: title,
            description: description,
            imageUrl: imageUrl || null,
            targetAmount: targetAmount,
            raisedAmount: 0,
            createdAt: new Date().toISOString(),
            createdBy: JSON.parse(localStorage.getItem('userInfo') || '{}').name || 'Anonymous'
        };

        // Add campaign using data manager
        await dataManager.addCampaign(newCampaign);

        // Clear form
        campaignForm.reset();

        // Reload campaigns
        loadCampaigns();

        // Show success message
        showMessage('Campaign created successfully!', 'success');

    } catch (error) {
        console.error('Error creating campaign:', error);
        showMessage('Error creating campaign. Please try again.', 'error');
    } finally {
        // Remove loading state
        campaignForm.classList.remove('loading');
    }
});

// Generate unique campaign ID
function generateCampaignId() {
    return 'CAMP' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// Donate to a campaign
async function donateToCampaign(campaignId) {
    const campaigns = getCampaigns();
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (!campaign) {
        showMessage('Campaign not found.', 'error');
        return;
    }

    const donationAmount = 100;

    // Update raised amount
    const updatedCampaign = {
        ...campaign,
        raisedAmount: campaign.raisedAmount + donationAmount
    };
    
    // Update campaign using data manager
    await dataManager.updateCampaign(campaignId, { raisedAmount: updatedCampaign.raisedAmount });
    
    // Reload display
    loadCampaigns();
    
    // Show success message
    showMessage(`Thank you for donating ₹${donationAmount} to "${campaign.title}"!`, 'success');
}

// Share campaign
function shareCampaign(campaignId) {
    const campaigns = getCampaigns();
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (!campaign) {
        showMessage('Campaign not found.', 'error');
        return;
    }

    const shareText = `Check out this fundraising campaign: "${campaign.title}" - ${Math.round((campaign.raisedAmount / campaign.targetAmount) * 100)}% funded!`;
    const shareUrl = window.location.href;
    
    // Create share links
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
    
    // Show share options
    const shareOptions = confirm(`Share "${campaign.title}"?\n\nClick OK for Twitter, Cancel for WhatsApp`);
    
    if (shareOptions) {
        window.open(twitterUrl, '_blank');
    } else {
        window.open(whatsappUrl, '_blank');
    }
}



// Show message
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.success-message, .error-message, .info-message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;

    // Insert at the top of the form section
    const formSection = document.querySelector('.campaign-form-section');
    formSection.insertBefore(messageDiv, formSection.firstChild);

    // Remove message after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCampaigns,
        saveCampaigns,
        displayCampaigns,
        updateCampaignStats
    };
} 