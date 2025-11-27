# FactFront

FactFront is a modern web application designed to present users with unbiased, AI-generated summaries of trending news stories. The system retrieves the latest headlines from NewsAPI and gathers articles about the same event from multiple reputable sources. These articles are then processed by an AI model to generate a single, neutral, fact-focused overview that avoids sensationalism, political leaning, or emotional bias.

## Features

- **Multi-Source Aggregation**: Gathers articles about the same event from multiple reputable news sources
- **AI-Powered Summarization**: Uses Groq (free AI) to generate unbiased, fact-focused summaries
- **Key Fact Extraction**: Identifies consistent factual points across multiple sources
- **Category-Based Browsing**: Browse news by category (Technology, Business, Health, Science, Sports)
- **Clean, Modern UI**: Beautiful card-based interface with responsive design
- **Source Links**: Access to original articles from multiple publishers

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Express.js
- **News API**: NewsAPI.org
- **AI**: Groq (Free AI inference service)
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- NewsAPI key ([Get one here](https://newsapi.org/) - Free tier: 100 requests/day)
- Groq API key ([Get one here](https://console.groq.com/) - **FREE**, no credit card required)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd FactFront
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
NEWSAPI_KEY=your_newsapi_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm start
```

The backend will run on `http://localhost:5000`

### Start the Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is occupied)

## Usage

1. **Login**: Enter your email address (simple authentication, no password required)
2. **Select Category**: Choose a news category (Technology, Business, Health, Science, or Sports)
3. **View Stories**: Browse top stories with:
   - AI-generated unbiased summaries
   - Key factual points extracted from multiple sources
   - Links to original articles from various publishers

## How It Works

1. **Article Collection**: The system fetches top headlines from NewsAPI for the selected category
2. **Multi-Source Search**: For each headline, it searches for related articles from different sources
3. **Topic Grouping**: Articles about the same event are grouped together
4. **AI Summarization**: All articles about an event are sent to Groq AI with instructions to:
   - Create a neutral, fact-focused summary
   - Extract key points that are consistent across sources
   - Avoid bias, sensationalism, and emotional language
5. **Presentation**: Users see the AI summary, key facts, and links to all source articles

## Project Structure

```
FactFront/
├── backend/
│   ├── server.js          # Express server with NewsAPI and OpenAI integration
│   ├── package.json
│   └── .env               # Environment variables (create from .env.example)
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── DomainSelect.jsx  # Category selection
│   │   │   └── TopStories.jsx    # News stories display
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Authentication context
│   │   ├── services/
│   │   │   └── api.js            # API service functions
│   │   └── App.jsx               # Main app component
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API Endpoints

- `POST /login` - User authentication (mock)
- `GET /domains` - Get available news categories
- `GET /topstories/:domain` - Get top stories for a category with AI summaries

## Environment Variables

### Backend (.env)

- `PORT` - Server port (default: 5000)
- `NEWSAPI_KEY` - Your NewsAPI.org API key (free tier available)
- `GROQ_API_KEY` - Your Groq API key (free, get from https://console.groq.com/)
- `GROQ_MODEL` - Optional, Groq model to use (default: llama-3.1-8b-instant)
  - Other available models: `mixtral-8x7b-32768`, `llama-3.3-70b-versatile`, `llama-3.1-405b-reasoning`
  - Note: `llama-3.1-70b-versatile` has been deprecated

## Notes

- The application uses mock authentication (email-only login) for simplicity
- NewsAPI free tier has rate limits (100 requests/day)
- OpenAI API usage will incur costs based on your usage
- The system works best with multiple articles about the same event

## Troubleshooting

### Backend Issues

- **"NEWSAPI_KEY not found"**: Make sure you've created a `.env` file in the `backend` directory with your NewsAPI key
- **"OPENAI_API_KEY not found"**: Add your OpenAI API key to the `.env` file
- **CORS errors**: Ensure the backend is running and the frontend is pointing to the correct URL

### Frontend Issues

- **Cannot connect to backend**: Check that the backend is running on port 5000, or update the baseURL in `frontend/src/services/api.js`
- **No stories displayed**: Verify your NewsAPI key is valid and you haven't exceeded rate limits

## License

This project is open source and available for educational purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

