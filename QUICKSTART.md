# Quick Start Guide

## Prerequisites

Before you begin, make sure you have:
- Node.js installed (v16 or higher)
- API keys for:
  - [NewsAPI](https://newsapi.org/) - Free tier: 100 requests/day
  - [Groq](https://console.groq.com/) - **FREE**, no credit card required!

## Setup Steps

### 1. Install Dependencies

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

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
PORT=5000
NEWSAPI_KEY=your_actual_newsapi_key
GROQ_API_KEY=your_actual_groq_api_key
```

**Getting your Groq API key (FREE):**
1. Go to https://console.groq.com/
2. Sign up (no credit card needed!)
3. Create an API key
4. Copy it to your `.env` file

### 3. Start the Backend

```bash
cd backend
npm start
```

You should see: `Backend running on http://localhost:5000`

### 4. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` (or another port)

### 5. Use the Application

1. Open your browser and go to `http://localhost:5173`
2. Enter any email address to login
3. Select a news category
4. Browse stories with AI-generated summaries!

## Troubleshooting

### Backend won't start
- Check that port 5000 is not in use
- Verify your `.env` file exists in the `backend` directory
- Make sure all dependencies are installed (`npm install`)

### Frontend can't connect to backend
- Ensure the backend is running on port 5000
- Check the console for CORS errors
- Verify `frontend/src/services/api.js` has the correct baseURL

### No stories showing
- Check your NewsAPI key is valid
- Verify you haven't exceeded NewsAPI rate limits (100/day for free tier)
- Check backend console for error messages

### AI summaries not generating
- Verify your Groq API key is correct
- Get a free API key from https://console.groq.com/ (no credit card needed)
- Check backend console for Groq API errors
- Groq is completely free to use

## Notes

- The app works with mock data if API keys are missing (for testing UI)
- NewsAPI free tier is limited to 100 requests per day
- **Groq is completely FREE** - unlimited free usage, no credit card required
- The application groups articles by topic similarity automatically

