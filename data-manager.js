// Data Manager - Centralized data management for the fundraising portal
class DataManager {
    constructor() {
        this.dataFile = 'data.json';
        this.storageKey = 'fundraising_submissions';
        this.data = null;
    }

    // Initialize data manager
    async initialize() {
        try {
            // Try to load from data.json first
            const response = await fetch(this.dataFile);
            this.data = await response.json();
            
            // Merge with localStorage data
            const localStorageData = this.getLocalStorageData();
            if (localStorageData.length > 0) {
                this.mergeData(localStorageData);
            }
        } catch (error) {
            console.error('Error loading data.json:', error);
            // Fallback to localStorage only
            this.data = this.createDefaultData();
        }
    }

    // Get data from localStorage
    getLocalStorageData() {
        const stored = localStorage.getItem(this.storageKey);
        return stored ? JSON.parse(stored) : [];
    }

    // Create default data structure
    createDefaultData() {
        return {
            currentUser: {
                name: "New User",
                email: "user@example.com",
                referralCode: "newuser2025",
                totalDonations: 0
            },
            submissions: [],
            leaderboard: [],
            rewards: [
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
            ]
        };
    }

    // Merge localStorage data with existing data
    mergeData(localStorageSubmissions) {
        if (!this.data) {
            this.data = this.createDefaultData();
        }

        // Add new submissions that don't exist in data.json
        const existingIds = new Set(this.data.submissions.map(s => s.id));
        const newSubmissions = localStorageSubmissions.filter(sub => !existingIds.has(sub.id));
        
        this.data.submissions = [...this.data.submissions, ...newSubmissions];
        
        // Update leaderboard
        this.updateLeaderboard();
        
        // Update current user if available
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (userInfo.name) {
            this.updateCurrentUser(userInfo);
        }
    }

    // Update current user data
    updateCurrentUser(userInfo) {
        if (!this.data) return;

        const userSubmissions = this.data.submissions.filter(sub => 
            sub.name.toLowerCase() === userInfo.name?.toLowerCase() ||
            sub.email === userInfo.email
        );
        
        const totalDonations = userSubmissions.reduce((sum, sub) => sum + sub.amount, 0);
        
        this.data.currentUser = {
            name: userInfo.name || "New User",
            email: userInfo.email || "user@example.com",
            referralCode: userInfo.name ? userInfo.name.toLowerCase().replace(/\s+/g, '') + '2025' : 'newuser2025',
            totalDonations: totalDonations
        };
    }

    // Update leaderboard based on submissions
    updateLeaderboard() {
        if (!this.data || !this.data.submissions) return;

        // Group submissions by name and calculate totals
        const userTotals = {};
        
        this.data.submissions.forEach(submission => {
            if (!userTotals[submission.name]) {
                userTotals[submission.name] = {
                    name: submission.name,
                    amount: 0,
                    referralCode: submission.referralCode || this.generateReferralCode(submission.name)
                };
            }
            userTotals[submission.name].amount += submission.amount;
        });
        
        // Convert to array and sort by amount
        this.data.leaderboard = Object.values(userTotals)
            .sort((a, b) => b.amount - a.amount)
            .map((entry, index) => ({
                rank: index + 1,
                ...entry
            }));
    }

    // Generate referral code from name
    generateReferralCode(name) {
        return name.toLowerCase().replace(/\s+/g, '') + '2025';
    }

    // Add new submission
    async addSubmission(submission) {
        if (!this.data) {
            this.data = this.createDefaultData();
        }

        // Add to submissions
        this.data.submissions.push(submission);
        
        // Update leaderboard
        this.updateLeaderboard();
        
        // Update current user if this is their submission
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        if (userInfo.name && (submission.name.toLowerCase() === userInfo.name.toLowerCase() || submission.email === userInfo.email)) {
            this.updateCurrentUser(userInfo);
        }
        
        // Save to localStorage
        this.saveToLocalStorage();
        
        // Try to update data.json
        await this.saveToDataFile();
    }

    // Save to localStorage
    saveToLocalStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.data.submissions));
    }

    // Save to data.json file via API
    async saveToDataFile() {
        try {
            // Try to save via API if server is running
            const response = await fetch('/api/submissions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: this.data.submissions[this.data.submissions.length - 1].name,
                    amount: this.data.submissions[this.data.submissions.length - 1].amount,
                    email: this.data.submissions[this.data.submissions.length - 1].email,
                    referralCode: this.data.submissions[this.data.submissions.length - 1].referralCode
                })
            });
            
            if (response.ok) {
                console.log('Successfully saved to server');
            } else {
                console.log('Server not available, using localStorage only');
            }
        } catch (error) {
            console.log('Server not available, using localStorage only');
        }
    }

    // Get all submissions
    getSubmissions() {
        return this.data ? this.data.submissions : [];
    }

    // Get leaderboard
    getLeaderboard() {
        return this.data ? this.data.leaderboard : [];
    }

    // Get current user
    getCurrentUser() {
        return this.data ? this.data.currentUser : null;
    }

    // Get rewards
    getRewards() {
        return this.data ? this.data.rewards : [];
    }

    // Get total amount raised
    getTotalAmount() {
        const submissions = this.getSubmissions();
        return submissions.reduce((sum, submission) => sum + submission.amount, 0);
    }

               // Get user's total donations
           getUserTotalDonations(userName) {
               const submissions = this.getSubmissions();
               const userSubmissions = submissions.filter(sub => 
                   sub.name.toLowerCase() === userName.toLowerCase()
               );
               return userSubmissions.reduce((sum, sub) => sum + sub.amount, 0);
           }

           // Get all campaigns
           getCampaigns() {
               return this.data && this.data.campaigns ? this.data.campaigns : [];
           }

           // Add new campaign
           async addCampaign(campaign) {
               if (!this.data) {
                   this.data = this.createDefaultData();
               }

               // Initialize campaigns array if it doesn't exist
               if (!this.data.campaigns) {
                   this.data.campaigns = [];
               }

               // Add to campaigns
               this.data.campaigns.unshift(campaign);

               // Save to localStorage
               this.saveCampaignsToLocalStorage();

               // Try to update data.json
               await this.saveCampaignToDataFile(campaign);
           }

           // Update campaign (for donations)
           async updateCampaign(campaignId, updates) {
               if (!this.data || !this.data.campaigns) return;

               const campaignIndex = this.data.campaigns.findIndex(c => c.id === campaignId);
               if (campaignIndex === -1) return;

               // Update campaign
               this.data.campaigns[campaignIndex] = { ...this.data.campaigns[campaignIndex], ...updates };

               // Save to localStorage
               this.saveCampaignsToLocalStorage();

               // Try to update data.json
               await this.saveCampaignToDataFile(this.data.campaigns[campaignIndex]);
           }

           // Save campaigns to localStorage
           saveCampaignsToLocalStorage() {
               localStorage.setItem('fundraising_campaigns', JSON.stringify(this.data.campaigns));
           }

           // Save campaign to data.json file via API
           async saveCampaignToDataFile(campaign) {
               try {
                   // Try to save via API if server is running
                   const response = await fetch('/api/campaigns', {
                       method: 'POST',
                       headers: {
                           'Content-Type': 'application/json',
                       },
                       body: JSON.stringify(campaign)
                   });
                   
                   if (response.ok) {
                       console.log('Successfully saved campaign to server');
                   } else {
                       console.log('Server not available, using localStorage only');
                   }
               } catch (error) {
                   console.log('Server not available, using localStorage only');
               }
           }
       }

// Create global instance
const dataManager = new DataManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataManager;
} 