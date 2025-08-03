const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Data file path
const dataFile = path.join(__dirname, 'data.json');

// Load data from file
async function loadData() {
    try {
        const data = await fs.readFile(dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading data.json:', error);
        return null;
    }
}

// Save data to file
async function saveData(data) {
    try {
        await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving data.json:', error);
        return false;
    }
}

// GET /api/data - Get all data
app.get('/api/data', async (req, res) => {
    try {
        const data = await loadData();
        if (data) {
            res.json(data);
        } else {
            res.status(500).json({ error: 'Failed to load data' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/submissions - Add new submission
app.post('/api/submissions', async (req, res) => {
    try {
        const { name, amount, email, referralCode } = req.body;
        
        if (!name || !amount || amount <= 0) {
            return res.status(400).json({ error: 'Invalid submission data' });
        }

        const data = await loadData();
        if (!data) {
            return res.status(500).json({ error: 'Failed to load data' });
        }

        // Create new submission
        const newSubmission = {
            id: Date.now(),
            name: name,
            amount: parseFloat(amount),
            date: new Date().toISOString(),
            email: email || 'user@example.com',
            referralCode: referralCode || name.toLowerCase().replace(/\s+/g, '') + '2025'
        };

        // Add to submissions
        data.submissions.push(newSubmission);

        // Update leaderboard
        updateLeaderboard(data);

        // Update current user if available
        if (email) {
            updateCurrentUser(data, email);
        }

        // Save to file
        const saved = await saveData(data);
        if (saved) {
            res.json({ success: true, submission: newSubmission });
        } else {
            res.status(500).json({ error: 'Failed to save data' });
        }
    } catch (error) {
        console.error('Error adding submission:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update leaderboard based on submissions
function updateLeaderboard(data) {
    const userTotals = {};
    
    data.submissions.forEach(submission => {
        if (!userTotals[submission.name]) {
            userTotals[submission.name] = {
                name: submission.name,
                amount: 0,
                referralCode: submission.referralCode
            };
        }
        userTotals[submission.name].amount += submission.amount;
    });
    
    data.leaderboard = Object.values(userTotals)
        .sort((a, b) => b.amount - a.amount)
        .map((entry, index) => ({
            rank: index + 1,
            ...entry
        }));
}

// Update current user data
function updateCurrentUser(data, email) {
    const userSubmissions = data.submissions.filter(sub => sub.email === email);
    const totalDonations = userSubmissions.reduce((sum, sub) => sum + sub.amount, 0);
    
    if (userSubmissions.length > 0) {
        const user = userSubmissions[0];
        data.currentUser = {
            name: user.name,
            email: user.email,
            referralCode: user.referralCode,
            totalDonations: totalDonations
        };
    }
}

// GET /api/leaderboard - Get leaderboard
app.get('/api/leaderboard', async (req, res) => {
    try {
        const data = await loadData();
        if (data) {
            res.json(data.leaderboard);
        } else {
            res.status(500).json({ error: 'Failed to load leaderboard' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/submissions - Get all submissions
app.get('/api/submissions', async (req, res) => {
    try {
        const data = await loadData();
        if (data) {
            res.json(data.submissions);
        } else {
            res.status(500).json({ error: 'Failed to load submissions' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/campaigns - Get all campaigns
app.get('/api/campaigns', async (req, res) => {
    try {
        const data = await loadData();
        if (data && data.campaigns) {
            res.json(data.campaigns);
        } else {
            res.json([]);
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/campaigns - Add new campaign
app.post('/api/campaigns', async (req, res) => {
    try {
        const { title, description, imageUrl, targetAmount, raisedAmount, createdBy } = req.body;
        
        if (!title || !description || !targetAmount || targetAmount <= 0) {
            return res.status(400).json({ error: 'Invalid campaign data' });
        }

        const data = await loadData();
        if (!data) {
            return res.status(500).json({ error: 'Failed to load data' });
        }

        // Initialize campaigns array if it doesn't exist
        if (!data.campaigns) {
            data.campaigns = [];
        }

        // Create new campaign
        const newCampaign = {
            id: req.body.id || 'CAMP' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase(),
            title: title,
            description: description,
            imageUrl: imageUrl || null,
            targetAmount: parseFloat(targetAmount),
            raisedAmount: parseFloat(raisedAmount || 0),
            createdAt: req.body.createdAt || new Date().toISOString(),
            createdBy: createdBy || 'Anonymous'
        };

        // Add to campaigns
        data.campaigns.unshift(newCampaign);

        // Save to file
        const saved = await saveData(data);
        if (saved) {
            res.json({ success: true, campaign: newCampaign });
        } else {
            res.status(500).json({ error: 'Failed to save data' });
        }
    } catch (error) {
        console.error('Error adding campaign:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/campaigns/:id - Update campaign (for donations)
app.put('/api/campaigns/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { raisedAmount } = req.body;

        const data = await loadData();
        if (!data || !data.campaigns) {
            return res.status(500).json({ error: 'Failed to load data' });
        }

        const campaignIndex = data.campaigns.findIndex(c => c.id === id);
        if (campaignIndex === -1) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        // Update raised amount
        data.campaigns[campaignIndex].raisedAmount = parseFloat(raisedAmount);

        // Save to file
        const saved = await saveData(data);
        if (saved) {
            res.json({ success: true, campaign: data.campaigns[campaignIndex] });
        } else {
            res.status(500).json({ error: 'Failed to save data' });
        }
    } catch (error) {
        console.error('Error updating campaign:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API endpoints:`);
    console.log(`  GET  /api/data - Get all data`);
    console.log(`  POST /api/submissions - Add new submission`);
    console.log(`  GET  /api/leaderboard - Get leaderboard`);
    console.log(`  GET  /api/submissions - Get all submissions`);
    console.log(`  GET  /api/campaigns - Get all campaigns`);
    console.log(`  POST /api/campaigns - Add new campaign`);
    console.log(`  PUT  /api/campaigns/:id - Update campaign`);
}); 