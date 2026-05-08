import { useEffect, useState } from 'react';

export default function Header() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="app-header">
      <div className="app-logo">
        <span style={{ fontSize: '1.4rem' }}>🛸</span>
        <div>
          <div>ISS DASHBOARD</div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontWeight: 400 }}>
            Real-Time Tracking & News
          </div>
        </div>
      </div>

      <div className="header-actions">
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span className="live-dot" />
          {time.toUTCString().slice(17, 25)} UTC
        </div>

        <button
          className="btn btn-icon"
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          title="Toggle theme"
          style={{ fontSize: '1rem' }}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
