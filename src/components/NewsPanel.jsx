import { useState, useEffect, useMemo } from 'react';
import { useNews } from '../hooks/useNews';
import { useToast } from '../context/ToastContext';
import NewsChart from './NewsChart';
import { formatDate } from '../utils/helpers';

export default function NewsPanel() {
  const { newsByCategory, loading, errors, fetchAllCategories, refreshCategory, CATEGORIES } = useNews();
  const toast = useToast();
  const [activeCategory, setActiveCategory] = useState('technology');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchAllCategories();
  }, []);

  const articles = useMemo(() => {
    const raw = newsByCategory[activeCategory] || [];
    let filtered = raw;

    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = raw.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.source?.name?.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'date') {
      filtered = [...filtered].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'source') {
      filtered = [...filtered].sort((a, b) => (a.source?.name || '').localeCompare(b.source?.name || ''));
    }

    return filtered;
  }, [newsByCategory, activeCategory, search, sortBy]);

  function handleRefresh() {
    refreshCategory(activeCategory);
    toast(`Refreshing ${activeCategory} news...`, 'info');
  }

  return (
    <>
      <NewsChart
        newsByCategory={newsByCategory}
        CATEGORIES={CATEGORIES}
        onCategoryClick={(cat) => setActiveCategory(cat)}
      />

      <div className="card col-12">
        <div className="card-header">
          <div className="card-title">📰 News Dashboard</div>
          <button className="btn" onClick={handleRefresh}>🔄 Refresh</button>
        </div>

        {/* Category Tabs */}
        <div className="tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
              {loading[cat] && <span style={{ marginLeft: '4px' }}>⏳</span>}
            </button>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="search-bar">
          <input
            className="search-input"
            type="text"
            placeholder="🔍 Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="search-input"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="date">Sort: Newest</option>
            <option value="source">Sort: Source</option>
          </select>
        </div>

        {/* Error */}
        {errors[activeCategory] && (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <div style={{ color: 'var(--accent-orange)', marginBottom: '10px' }}>
              {errors[activeCategory]}
            </div>
            <button className="btn btn-primary" onClick={handleRefresh}>Retry</button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading[activeCategory] && (
          <div className="news-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="news-card">
                <div className="skeleton" style={{ height: '160px' }} />
                <div className="news-card-body">
                  <div className="skeleton" style={{ height: '14px', marginBottom: '8px' }} />
                  <div className="skeleton" style={{ height: '14px', width: '60%', marginBottom: '12px' }} />
                  <div className="skeleton" style={{ height: '10px', marginBottom: '6px' }} />
                  <div className="skeleton" style={{ height: '10px', width: '80%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Articles */}
        {!loading[activeCategory] && !errors[activeCategory] && (
          <>
            {articles.length === 0 ? (
              <div className="error-state">
                <div>No articles found{search ? ` for "${search}"` : ''}.</div>
              </div>
            ) : (
              <div className="news-grid">
                {articles.map((article, i) => (
                  <ArticleCard key={i} article={article} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ArticleCard({ article }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="news-card fade-in">
      {article.urlToImage && !imgError ? (
        <img
          src={article.urlToImage}
          alt={article.title}
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <div className="news-img-placeholder">📰</div>
      )}
      <div className="news-card-body">
        <div className="news-meta">
          <span className="news-source-badge">{article.source?.name || 'Unknown'}</span>
          {article.author && <span>by {article.author.slice(0, 30)}</span>}
          <span>{formatDate(article.publishedAt)}</span>
        </div>
        <div className="news-title">{article.title}</div>
        {article.description && (
          <div className="news-desc">{article.description}</div>
        )}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          style={{ marginTop: 'auto', textDecoration: 'none', justifyContent: 'center' }}
        >
          Read More →
        </a>
      </div>
    </div>
  );
}
