require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const NEWSAPI_KEY = process.env.NEWSAPI_KEY || '';

// Groq config (free AI service for summaries)
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant'; // Free model from Groq (updated from deprecated model)
const GROQ_BASE = 'https://api.groq.com/openai/v1'; // Groq API endpoint

const DOMAINS = [
  { id: 'technology', name: 'Technology' },
  { id: 'business', name: 'Business' },
  { id: 'health', name: 'Health' },
  { id: 'science', name: 'Science' },
  { id: 'sports', name: 'Sports' }
];

// Function to check if an article is an ad or promotional content
function isAdOrPromotional(article) {
  if (!article) return true;
  
  const title = (article.title || '').toLowerCase();
  const description = (article.description || '').toLowerCase();
  const url = (article.url || '').toLowerCase();
  const sourceName = (article.source?.name || '').toLowerCase();
  
  // Ad keywords to filter out
  const adKeywords = [
    'sponsored', 'advertisement', 'advert', 'promo', 'promotion', 
    'buy now', 'shop now', 'click here', 'limited time', 'act now',
    'special offer', 'discount', 'sale', 'deal', 'coupon', 'voucher',
    'affiliate', 'partner content', 'paid post', 'native ad'
  ];
  
  // Check title and description for ad keywords
  const textToCheck = `${title} ${description}`;
  if (adKeywords.some(keyword => textToCheck.includes(keyword))) {
    return true;
  }
  
  // Filter out very short titles (likely ads)
  if (title.length < 10) return true;
  
  // Filter out articles with no description or very short description
  if (!description || description.length < 20) return true;
  
  // Filter out known ad/spam sources (add more as needed)
  const spamSources = ['adweek', 'adage'];
  if (spamSources.some(spam => sourceName.includes(spam))) {
    return true;
  }
  
  // Filter out URL patterns that indicate ads
  if (url.includes('/ad/') || url.includes('/sponsored/') || url.includes('/promo/')) {
    return true;
  }
  
  // Filter out articles that are just product names or brand names
  if (title.split(' ').length < 4 && !title.includes(':')) {
    // Very short titles without colons are often ads
    if (title.length < 30) return true;
  }
  
  return false;
}

function extractKeywords(title) {
  if (!title) return '';
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were'];
  const words = title.toLowerCase().split(/\s+/).filter(w => w.length > 3 && !stopWords.includes(w));
  return words.slice(0, 5).join(' ');
}

function groupArticlesByTopic(articles) {
  const groups = [];
  const used = new Set();

  articles.forEach((article, idx) => {
    if (used.has(idx)) return;
    const group = [article];
    used.add(idx);
    const keywords = extractKeywords(article.title).toLowerCase();

    articles.forEach((otherArticle, otherIdx) => {
      if (idx === otherIdx || used.has(otherIdx)) return;
      const otherKeywords = extractKeywords(otherArticle.title).toLowerCase();
      const sharedWords = keywords.split(' ').filter(w => otherKeywords.includes(w));
      if (sharedWords.length >= 2) {
        group.push(otherArticle);
        used.add(otherIdx);
      }
    });

    groups.push(group);
  });

  return groups;
}

// Helper function to sleep/wait
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Use Groq via its OpenAI-compatible chat completions endpoint with retry logic
async function generateSummary(articles, topic, region = 'global', retries = 3) {
  if (!GROQ_API_KEY) {
    return {
      summary: 'AI summarization requires GROQ_API_KEY. Add it to your .env file.',
      keyPoints: ['Add GROQ_API_KEY to enable AI-generated summaries'],
      explainer: '',
      talkingPoints: [],
      questions: [],
      indiaAngle: region === 'in' ? '' : undefined,
      contextAngle: region === 'global' ? '' : undefined,
      articles: []
    };
  }

  // Limit articles to reduce token usage
  const limitedArticles = articles.slice(0, 5);

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      // Format articles for the prompt (limit content length to reduce tokens)
      const formattedArticles = limitedArticles.map((article, idx) => ({
        title: article.title || 'N/A',
        source: article.source?.name || 'Unknown',
        publishedAt: article.publishedAt || new Date().toISOString(),
        description: (article.description || 'N/A').substring(0, 300), // Limit description length
        content: (article.content || article.description || 'N/A').substring(0, 500), // Limit content length
        url: article.url || '#'
      }));

    const prompt = `You are an unbiased news analyst. Input: a list of news articles (title, source name, publishedAt, description, content, url), a "topic" string, and a "region" value that is either "in" or "global".

Task (strict rules):
1. Remove any ad/sponsored/press-release items. Ignore articles that are purely promotional.
2. Produce a single neutral, fact-based summary (3–5 sentences).
3. Extract 3–5 factual keyPoints that are supported by multiple articles (short bullets).
4. Write a plain-language "explainer" (one short paragraph, simple words, short sentences) for a reader who knows nothing about the topic.
5. Provide 3 short "talkingPoints" — one-line, conversation-ready sentences someone in India could use.
6. Provide 2 "questions" — short follow-up questions a curious listener could ask.
7. If region == "in", add one short "indiaAngle" sentence explaining why this story matters to people in India (effects, policy, economy, travel, trade, diaspora, security, or other direct links). If region == "global", add "contextAngle" one sentence explaining global importance.
8. Do not speculate. Only report verifiable facts across sources. No opinion, no emotional language.
9. Output JSON only, exactly with these keys:
{
  "summary": "...",
  "keyPoints": ["...","...", "..."],
  "explainer": "...",
  "talkingPoints": ["...", "...", "..."],
  "questions": ["...", "..."],
  ${region === 'in' ? '"indiaAngle": "..."' : '"contextAngle": "..."'},
  "articles": [{"title":"", "source":"", "url":"", "publishedAt":""}]
}
10. Keep each field concise. summary ≤ 5 sentences, explainer ≤ 6 short sentences, talkingPoints exactly 3 items, questions exactly 2 items, keyPoints 3–5 items.
11. Also return an "articles" array with up to 6 source objects used for the summary.

Input:
{
  "topic": "${topic}",
  "region": "${region}",
  "articles": ${JSON.stringify(formattedArticles)}
}

Respond only with valid JSON and nothing else.`;

      const url = `${GROQ_BASE}/chat/completions`;
      const resp = await axios.post(
        url,
        {
          model: GROQ_MODEL,
          messages: [
            { 
              role: 'system', 
              content: 'You are an unbiased news analyst. Always respond with valid JSON only, no additional text or markdown formatting.' 
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          max_tokens: 1500, // Reduced to avoid rate limits
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
          },
          timeout: 30000
        }
      );

      const choice = resp.data?.choices?.[0];
      if (!choice || !choice.message?.content) {
        throw new Error('Invalid response from Groq API');
      }

      const responseText = choice.message.content.trim();

      let result;
      try {
        // Try to parse as JSON directly
        let jsonText = responseText;
        
        // Remove markdown code blocks if present
        if (jsonText.includes('```')) {
          const jsonMatch = jsonText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
          if (jsonMatch) {
            jsonText = jsonMatch[1];
          } else {
            // Try to extract JSON object
            const objMatch = jsonText.match(/\{[\s\S]*\}/);
            if (objMatch) jsonText = objMatch[0];
          }
        } else {
          // Try to find JSON object in response
          const objMatch = jsonText.match(/\{[\s\S]*\}/);
          if (objMatch) jsonText = objMatch[0];
        }
        
        result = JSON.parse(jsonText);
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        console.error('Response text:', responseText.substring(0, 200));
        // Fallback: create summary from text
        const lines = responseText.split('\n').filter(line => line.trim());
        result = {
          summary: lines[0] || 'Summary generated successfully.',
          keyPoints: lines.slice(1, 6).filter(line => line.trim() && !line.match(/^[{}[\]]/))
        };
      }

      // Ensure all required fields are present
      const response = {
        summary: result.summary || 'Summary generated successfully.',
        keyPoints: Array.isArray(result.keyPoints) ? result.keyPoints : (result.keyPoints ? [result.keyPoints] : []),
        explainer: result.explainer || '',
        talkingPoints: Array.isArray(result.talkingPoints) ? result.talkingPoints : [],
        questions: Array.isArray(result.questions) ? result.questions : [],
        articles: Array.isArray(result.articles) ? result.articles.slice(0, 6) : []
      };

      // Add region-specific angle
      if (region === 'in') {
        response.indiaAngle = result.indiaAngle || '';
      } else {
        response.contextAngle = result.contextAngle || '';
      }

      return response;
    } catch (error) {
      const errorData = error?.response?.data?.error;
      const errorMsg = errorData?.message || error?.message || 'Unknown error';
      
      // Check if it's a rate limit error
      if (errorData?.code === 'rate_limit_exceeded' && attempt < retries - 1) {
        // Extract wait time from error message if available
        const waitMatch = errorMsg.match(/try again in ([\d.]+)s/);
        const waitTime = waitMatch ? parseFloat(waitMatch[1]) * 1000 : Math.pow(2, attempt) * 1000;
        
        console.log(`Rate limit hit. Waiting ${waitTime / 1000}s before retry ${attempt + 1}/${retries}...`);
        await sleep(waitTime);
        continue; // Retry
      }
      
      // If last attempt or non-rate-limit error, return error response
      if (attempt === retries - 1) {
        console.error('Groq API error (final attempt):', errorData || error?.message || error);
        return {
          summary: `Failed to generate AI summary: ${errorMsg}. Please check your GROQ_API_KEY in .env file.`,
          keyPoints: [
            'Verify GROQ_API_KEY is set in backend/.env',
            'Get free API key from https://console.groq.com/',
            'Check API key has proper permissions'
          ],
          explainer: '',
          talkingPoints: [],
          questions: [],
          articles: [],
          ...(region === 'in' ? { indiaAngle: '' } : { contextAngle: '' })
        };
      }
    }
  }
}

async function fetchMultiSourceArticles(topic, category, region = 'global', maxPerSource = 3) {
  if (!NEWSAPI_KEY) return [];

  try {
    const headlinesResponse = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: {
        category: category,
        pageSize: 10,
        apiKey: NEWSAPI_KEY,
        country: region === 'in' ? 'in' : 'us' // Use India for 'in' region
      }
    });

    let headlines = headlinesResponse.data.articles || [];

    // Fallback for Indian region if no results
    if (headlines.length === 0 && region === 'in') {
      try {
        const fallbackResp = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: `India ${category}`,
            language: 'en',
            sortBy: 'publishedAt',
            pageSize: 10,
            apiKey: NEWSAPI_KEY
          }
        });
        headlines = fallbackResp.data.articles || [];
      } catch (fallbackErr) {
        console.warn('Fallback India search failed:', fallbackErr.message);
      }
    }

    const allArticles = [];
    const seenUrls = new Set();

    headlines.forEach(article => {
      if (article.url && article.title && !seenUrls.has(article.url) && !isAdOrPromotional(article)) {
        allArticles.push({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source,
          publishedAt: article.publishedAt,
          content: article.content,
          imageUrl: article.urlToImage || null // Add image URL
        });
        seenUrls.add(article.url);
      }
    });

    const keywords = extractKeywords(topic);
    if (keywords) {
      try {
        const searchResponse = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: region === 'in' ? `India ${keywords}` : keywords,
            language: 'en',
            sortBy: 'publishedAt', // Get most recent
            pageSize: 20, // Get more to account for filtering
            apiKey: NEWSAPI_KEY,
            excludeDomains: 'adweek.com,adage.com' // Exclude known ad sites
          }
        });

        (searchResponse.data.articles || []).forEach(article => {
          if (article.url && article.title && !seenUrls.has(article.url) && !isAdOrPromotional(article)) {
            allArticles.push({
              title: article.title,
              description: article.description,
              url: article.url,
              source: article.source,
              publishedAt: article.publishedAt,
              content: article.content,
              imageUrl: article.urlToImage || null // Add image URL
            });
            seenUrls.add(article.url);
          }
        });
      } catch (searchError) {
        console.error('Error searching for additional articles:', searchError.message);
      }
    }

    return allArticles;
  } catch (error) {
    console.error('Error fetching articles:', error.message);
    return [];
  }
}

app.get('/', (req, res) => res.json({ message: 'FactFront API is running' }));

app.post('/login', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'email required' });
  res.json({ token: 'mock-token-123', user: { id: 1, email } });
});

app.get('/domains', (req, res) => res.json(DOMAINS));

app.get('/topstories/:domain', async (req, res) => {
  const domain = req.params.domain;
  const count = parseInt(req.query.count || '5', 10);
  const region = req.query.region || 'global'; // 'in' or 'global'

  if (!DOMAINS.find(d => d.id === domain)) {
    return res.status(400).json({ error: 'invalid domain' });
  }

  try {
    if (!NEWSAPI_KEY) {
      const mockStories = Array.from({ length: count }).map((_, i) => ({
        id: `mock-${domain}-${i+1}`,
        title: `Mock ${domain} story ${i+1}`,
        summary: 'This is mock data. Add NEWSAPI_KEY to .env to fetch real articles and generate AI summaries.',
        keyPoints: [
          'Add NEWSAPI_KEY to your .env file',
          'Add GROQ_API_KEY for AI summarization',
          'Restart the server after adding keys'
        ],
        articles: [
          {
            title: `Mock ${domain} story ${i+1}`,
            url: '#',
            source: { id: 'mock', name: 'Mock Source' }
          }
        ],
        publishedAt: new Date().toISOString()
      }));
      return res.json({ stories: mockStories });
    }

    const headlinesResponse = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: {
        category: domain,
        pageSize: count * 3, // Get more to account for filtering
        apiKey: NEWSAPI_KEY,
        country: region === 'in' ? 'in' : 'us', // Use India for 'in' region
        sortBy: 'publishedAt' // Get most recent articles
      }
    });

    // Filter out ads and promotional content, and ensure articles have valid data
    // Also add imageUrl to each article
    let headlines = (headlinesResponse.data.articles || [])
      .filter(a => a.title && a.url && a.description)
      .filter(a => !isAdOrPromotional(a))
      .map(a => ({
        ...a,
        imageUrl: a.urlToImage || null
      }));

    // Fallback search for India if no headlines returned
    if (headlines.length === 0 && region === 'in') {
      try {
        const fallbackResp = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: `India ${domain}`,
            language: 'en',
            sortBy: 'publishedAt',
            pageSize: count * 3,
            apiKey: NEWSAPI_KEY
          }
        });

        headlines = (fallbackResp.data.articles || [])
          .filter(a => a.title && a.url && a.description)
          .filter(a => !isAdOrPromotional(a))
          .map(a => ({
            ...a,
            imageUrl: a.urlToImage || null
          }));
      } catch (fallbackErr) {
        console.warn('Fallback India headlines failed:', fallbackErr.message);
      }
    }
    
    if (headlines.length === 0) return res.json({ stories: [] });

    const articleGroups = groupArticlesByTopic(headlines);
    const stories = [];

    for (let i = 0; i < Math.min(count, articleGroups.length); i++) {
      const group = articleGroups[i];
      const mainArticle = group[0];
      const allArticles = await fetchMultiSourceArticles(mainArticle.title, domain, region);

      const articlesForSummary = [...group, ...allArticles]
        .filter((article, idx, self) => idx === self.findIndex(a => a.url === article.url))
        .slice(0, 8);

      // Generate topic from main article title
      const topic = mainArticle.title || `${domain} news`;
      
      // Generate summary with new format
      const summaryData = await generateSummary(articlesForSummary, topic, region);

      // Use articles from AI response if available, otherwise use formatted articles
      const sourceArticles = summaryData.articles && summaryData.articles.length > 0
        ? summaryData.articles.map(article => ({
            title: article.title || '',
            source: typeof article.source === 'string' ? article.source : (article.source?.name || 'Unknown'),
            url: article.url || '#',
            publishedAt: article.publishedAt || '',
            imageUrl: article.imageUrl || null
          }))
        : articlesForSummary.slice(0, 6).map(article => ({
            title: article.title,
            source: article.source?.name || 'Unknown',
            url: article.url,
            publishedAt: article.publishedAt,
            imageUrl: article.imageUrl || null
          }));

      stories.push({
        id: mainArticle.url || `${domain}-${i+1}`,
        title: mainArticle.title,
        summary: summaryData.summary,
        keyPoints: summaryData.keyPoints,
        explainer: summaryData.explainer,
        talkingPoints: summaryData.talkingPoints,
        questions: summaryData.questions,
        ...(region === 'in' 
          ? { indiaAngle: summaryData.indiaAngle } 
          : { contextAngle: summaryData.contextAngle }),
        articles: sourceArticles,
        imageUrl: mainArticle.imageUrl || null, // Add main article image
        publishedAt: mainArticle.publishedAt
      });
    }

    res.json({ stories });
  } catch (err) {
    console.error('Error fetching news:', err?.message || err);
    res.status(500).json({ error: 'failed to fetch news', details: err?.message || String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  if (!NEWSAPI_KEY) console.warn('⚠️  NEWSAPI_KEY not found in .env - using mock data');
  if (!GROQ_API_KEY) console.warn('⚠️  GROQ_API_KEY not found - AI summarization disabled');
});
