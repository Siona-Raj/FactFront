# How to Run FactFront

## Quick Setup Guide

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Get Free API Keys

#### NewsAPI (Free - 100 requests/day)
1. Go to https://newsapi.org/
2. Sign up for a free account
3. Copy your API key

#### Groq API (FREE - No credit card needed!)
1. Go to https://console.groq.com/
2. Sign up (no credit card required)
3. Go to API Keys section
4. Create a new API key
5. Copy the key

### Step 3: Configure Environment Variables

Create a file named `.env` in the `backend` folder:

```bash
cd backend
```

Create `.env` file with this content:
```env
PORT=5000
NEWSAPI_KEY=your_newsapi_key_here
GROQ_API_KEY=your_groq_api_key_here
```

**Replace the placeholder values with your actual API keys!**

### Step 4: Start the Backend Server

```bash
cd backend
npm start
```

You should see:
```
Backend running on http://localhost:5000
⚠️  NEWSAPI_KEY not found in .env - using mock data
⚠️  GROQ_API_KEY not found - AI summarization disabled
```

(If you see warnings, check your `.env` file)

### Step 5: Start the Frontend (New Terminal)

Open a **new terminal window** and run:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

### Step 6: Use the Application

1. Open your browser and go to: **http://localhost:5173**
2. Enter any email address to login
3. Select a news category (Technology, Business, Health, Science, Sports)
4. View AI-generated summaries with multiple source links!

## Troubleshooting

### Backend won't start
- Make sure you're in the `backend` directory
- Check that `node_modules` exists (run `npm install` if not)
- Verify port 5000 is not in use by another application

### Frontend can't connect
- Make sure backend is running on port 5000
- Check that `frontend/src/services/api.js` has `baseURL: 'http://localhost:5000'`
- Look for CORS errors in browser console

### No stories showing
- Check your NewsAPI key is correct in `backend/.env`
- Verify you haven't exceeded NewsAPI rate limits (100/day free)
- Check backend console for error messages

### AI summaries not working
- Verify GROQ_API_KEY is set in `backend/.env`
- Get a free key from https://console.groq.com/
- Check backend console for Groq API errors
- Groq is completely free - no payment needed!

### Mock Data Mode
If you don't have API keys yet, the app will work with mock data so you can test the UI. Just add your keys later to get real news and AI summaries.

## File Structure

```
FactFront/
├── backend/
│   ├── .env              ← Create this file with your API keys
│   ├── server.js         ← Backend server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/        ← Login, DomainSelect, TopStories
│   │   └── services/     ← API calls
│   └── package.json
└── README.md
```

## Important Notes

- **Groq is FREE** - No credit card or payment required
- **NewsAPI free tier** - 100 requests per day
- Both servers must be running simultaneously
- Backend runs on port 5000
- Frontend runs on port 5173 (or next available)

## Need Help?

1. Check backend console for errors
2. Check browser console (F12) for frontend errors
3. Verify all API keys are correct in `backend/.env`
4. Make sure both servers are running

Enjoy your unbiased news summaries! 🎉

