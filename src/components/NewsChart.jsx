import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const COLORS = ['#00d4ff', '#00ff88', '#ff6b35', '#a855f7', '#fbbf24'];

export default function NewsChart({ newsByCategory, CATEGORIES, onCategoryClick }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const counts = CATEGORIES.map(cat => (newsByCategory[cat] || []).length);
  const labels = CATEGORIES.map(c => c.charAt(0).toUpperCase() + c.slice(1));

  useEffect(() => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');

    if (chartRef.current) {
      chartRef.current.data.datasets[0].data = counts;
      chartRef.current.update();
      return;
    }

    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: counts,
          backgroundColor: COLORS.map(c => c + 'bb'),
          borderColor: COLORS,
          borderWidth: 2,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#94a3b8',
              font: { size: 11, family: 'Exo 2' },
              padding: 12,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: '#141c2e',
            borderColor: '#1e3a5f',
            borderWidth: 1,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.raw} articles`,
            },
          },
        },
        onClick: (e, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            onCategoryClick && onCategoryClick(CATEGORIES[idx]);
          }
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [counts]);

  const total = counts.reduce((a, b) => a + b, 0);

  return (
    <div className="card col-12">
      <div className="card-header">
        <div className="card-title">📰 News Distribution</div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          {total} articles
        </div>
      </div>
      <div className="chart-wrapper" style={{ height: '200px' }}>
        {total === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Loading news data...
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px' }}>
        Click a slice to filter articles
      </div>
    </div>
  );
}
