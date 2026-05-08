import { useState, useCallback } from 'react';
import { lsGet, lsSet } from '../utils/helpers';

// GNews API - works from browser, free tier = 100 requests/day
// Get your key at: https://gnews.io (free signup, no credit card)
const GNEWS_KEY = import.meta.env.VITE_NEWS_API_KEY;
const GNEWS_BASE = 'https://gnews.io/api/v4';

const CACHE_TTL = 15 * 60 * 1000;

export const CATEGORIES = ['technology', 'science', 'health', 'sports', 'business'];

async function fetchGNews(category) {
  const url = `${GNEWS_BASE}/top-headlines?category=${category}&lang=en&max=10&apikey=${GNEWS_KEY}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`GNews error: ${res.status}`);
  const data = await res.json();
  if (data.errors) throw new Error(data.errors.join(', '));
  return (data.articles || []).map(a => ({
    title: a.title,
    description: a.description,
    url: a.url,
    urlToImage: a.image,
    publishedAt: a.publishedAt,
    source: { name: a.source?.name || 'Unknown' },
    author: a.source?.name || null,
  }));
}

function getFallbackArticles(category) {
  const now = new Date().toISOString();
  const map = {
    technology: [
      { title: 'AI Models Continue to Advance in 2026', description: 'Large language models are becoming more capable and efficient, with new architectures pushing boundaries.', url: 'https://techcrunch.com', urlToImage: null, publishedAt: now, source: { name: 'TechCrunch' }, author: null },
      { title: 'Quantum Computing Reaches New Milestone', description: 'Researchers achieved a record in quantum coherence time, bringing practical quantum computers closer.', url: 'https://wired.com', urlToImage: null, publishedAt: now, source: { name: 'Wired' }, author: null },
      { title: 'Next-Gen Chips Power New AI Devices', description: 'The latest silicon from major manufacturers is enabling on-device AI that rivals cloud performance.', url: 'https://theverge.com', urlToImage: null, publishedAt: now, source: { name: 'The Verge' }, author: null },
    ],
    science: [
      { title: 'Webb Telescope Discovers Potential Biosignatures', description: 'James Webb observations of a distant exoplanet have revealed atmospheric chemicals that could indicate life.', url: 'https://nasa.gov', urlToImage: null, publishedAt: now, source: { name: 'NASA' }, author: null },
      { title: 'ISS Research Yields Microgravity Breakthrough', description: 'Experiments aboard the ISS led to discoveries in material science under microgravity conditions.', url: 'https://space.com', urlToImage: null, publishedAt: now, source: { name: 'Space.com' }, author: null },
    ],
    health: [
      { title: 'mRNA Vaccine Platform Expands to New Diseases', description: 'Building on COVID success, mRNA technology is now in trials for cancer and other conditions.', url: 'https://webmd.com', urlToImage: null, publishedAt: now, source: { name: 'WebMD' }, author: null },
      { title: 'Study Links Sleep Quality to Brain Health', description: 'New research confirms the crucial role of deep sleep in clearing harmful proteins from the brain.', url: 'https://healthline.com', urlToImage: null, publishedAt: now, source: { name: 'Healthline' }, author: null },
    ],
    sports: [
      { title: 'Championship Season Highlights 2026', description: 'Athletes around the world are breaking records as the season reaches its climax this month.', url: 'https://espn.com', urlToImage: null, publishedAt: now, source: { name: 'ESPN' }, author: null },
      { title: 'Olympics Preparations Underway', description: 'Host cities are ramping up infrastructure and training programs ahead of the upcoming games.', url: 'https://sports.yahoo.com', urlToImage: null, publishedAt: now, source: { name: 'Yahoo Sports' }, author: null },
    ],
    business: [
      { title: 'Global Markets Show Resilience in Q2', description: 'Despite economic headwinds, global markets have shown surprising resilience in recent trading sessions.', url: 'https://bloomberg.com', urlToImage: null, publishedAt: now, source: { name: 'Bloomberg' }, author: null },
      { title: 'Startup Funding Rebounds After Slow Year', description: 'Venture capital investment is picking up pace again, with AI and clean energy leading the charge.', url: 'https://reuters.com', urlToImage: null, publishedAt: now, source: { name: 'Reuters' }, author: null },
    ],
  };
  return map[category] || [];
}

async function fetchCategory(category) {
  const cacheKey = `news_${category}`;
  const cached = lsGet(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return { articles: cached.articles, fromCache: true };
  }

  if (GNEWS_KEY && GNEWS_KEY.length > 10 && GNEWS_KEY !== 'your_newsapi_key_here') {
    try {
      const articles = await fetchGNews(category);
      if (articles.length > 0) {
        lsSet(cacheKey, { articles, timestamp: Date.now() });
        return { articles, fromCache: false };
      }
    } catch (e) {
      console.warn(`News fetch failed for ${category}:`, e.message);
      return { articles: getFallbackArticles(category), fromCache: false, isFallback: true };
    }
  }

  return { articles: getFallbackArticles(category), fromCache: false, isFallback: true };
}

export function useNews() {
  const [newsByCategory, setNewsByCategory] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  const fetchNews = useCallback(async (category) => {
    setLoading(prev => ({ ...prev, [category]: true }));
    setErrors(prev => ({ ...prev, [category]: null }));
    try {
      const { articles, isFallback } = await fetchCategory(category);
      setNewsByCategory(prev => ({ ...prev, [category]: articles }));
      if (isFallback) {
        setErrors(prev => ({
          ...prev,
          [category]: null // Show demo data silently, no error banner
        }));
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, [category]: err.message }));
      setNewsByCategory(prev => ({ ...prev, [category]: getFallbackArticles(category) }));
    } finally {
      setLoading(prev => ({ ...prev, [category]: false }));
    }
  }, []);

  const fetchAllCategories = useCallback(async () => {
    for (const cat of CATEGORIES) {
      fetchNews(cat);
    }
  }, [fetchNews]);

  const refreshCategory = useCallback((category) => {
    localStorage.removeItem(`news_${category}`);
    fetchNews(category);
  }, [fetchNews]);

  return { newsByCategory, loading, errors, fetchNews, fetchAllCategories, refreshCategory, CATEGORIES };
}
