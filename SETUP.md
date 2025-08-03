# Fundraising Portal Setup Guide

## Problem Solved

The issue where new user funds weren't appearing in the admin dashboard and leaderboard has been fixed. The problem was that:

1. **Admin Dashboard** and **Leaderboard** were primarily reading from the static `data.json` file
2. **Intern Dashboard** was saving new submissions only to localStorage
3. There was no synchronization between the two data sources

## Solution Implemented

### 1. Centralized Data Management
- Created `data-manager.js` that handles all data operations
- Merges data from both `data.json` and localStorage
- Ensures all components use the same data source

### 2. Real-time Data Synchronization
- Added Node.js server (`server.js`) with REST API endpoints
- New submissions are saved to both localStorage and the server
- Server updates the `data.json` file automatically
- All components now read from the synchronized data

### 3. Updated Components
- **Intern Dashboard**: Now uses data manager for submissions
- **Admin Dashboard**: Now uses data manager for displaying submissions
- **Leaderboard**: Now uses data manager for leaderboard data
- All components automatically reflect new submissions

## How to Run

### Option 1: With Server (Recommended)
1. Install Node.js dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. Open the application:
   - Go to `http://localhost:3000`
   - The server will serve all files and handle API requests

### Option 2: Without Server (Fallback)
1. Open the HTML files directly in a browser
2. The system will work with localStorage only
3. Data won't persist to `data.json` but will work for testing

## How It Works Now

### When a new user raises funds:

1. **User submits funds** on the intern dashboard
2. **Data Manager** processes the submission
3. **Server API** receives the submission and updates `data.json`
4. **Admin Dashboard** and **Leaderboard** automatically show the new data
5. **All components** stay synchronized

### Data Flow:
```
User Submission → Data Manager → Server API → data.json → All Components
```

## API Endpoints

- `GET /api/data` - Get all data
- `POST /api/submissions` - Add new submission
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/submissions` - Get all submissions

## Files Modified

### New Files:
- `data-manager.js` - Centralized data management
- `server.js` - Node.js server with API endpoints
- `package.json` - Server dependencies
- `SETUP.md` - This setup guide

### Modified Files:
- `intern-dashboard.js` - Now uses data manager
- `dashboard.js` - Now uses data manager
- `leaderboard.js` - Now uses data manager
- `index.html` - Added data-manager.js script
- `dashboard.html` - Added data-manager.js script
- `leaderboard.html` - Added data-manager.js script

## Testing the Fix

1. Start the server: `npm start`
2. Open `http://localhost:3000`
3. Sign up as a new user
4. Add a fundraising submission
5. Check the admin dashboard (`http://localhost:3000/dashboard.html`)
6. Check the leaderboard (`http://localhost:3000/leaderboard.html`)

You should now see the new submission appearing in both the admin dashboard and leaderboard immediately!

## Troubleshooting

### If the server won't start:
- Make sure Node.js is installed
- Run `npm install` to install dependencies
- Check if port 3000 is available

### If data isn't syncing:
- Check browser console for errors
- Make sure the server is running
- Try refreshing the pages

### If you see CORS errors:
- The server includes CORS middleware
- Make sure you're accessing via `http://localhost:3000`

## Benefits of This Solution

1. **Real-time Updates**: New submissions appear immediately everywhere
2. **Data Persistence**: Data is saved to both localStorage and server
3. **Scalable**: Easy to add more features and endpoints
4. **Fallback Support**: Works even without the server
5. **Centralized Management**: All data operations go through one system 