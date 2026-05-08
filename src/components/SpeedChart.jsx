import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default function SpeedChart({ speeds }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || speeds.length === 0) return;

    const ctx = canvasRef.current.getContext('2d');

    if (chartRef.current) {
      chartRef.current.data.labels = speeds.map(s => s.time);
      chartRef.current.data.datasets[0].data = speeds.map(s => s.speed);
      chartRef.current.update('none');
      return;
    }

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: speeds.map(s => s.time),
        datasets: [{
          label: 'Speed (km/h)',
          data: speeds.map(s => s.speed),
          borderColor: '#00d4ff',
          backgroundColor: 'rgba(0, 212, 255, 0.08)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#00d4ff',
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#141c2e',
            borderColor: '#1e3a5f',
            borderWidth: 1,
            titleColor: '#00d4ff',
            bodyColor: '#94a3b8',
            callbacks: {
              label: (ctx) => ` ${Math.round(ctx.raw).toLocaleString()} km/h`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: '#64748b', font: { size: 9 }, maxTicksLimit: 6 },
            grid: { color: '#1e3a5f44' },
          },
          y: {
            ticks: {
              color: '#64748b',
              font: { size: 9 },
              callback: v => `${(v / 1000).toFixed(0)}k`,
            },
            grid: { color: '#1e3a5f44' },
            min: 25000,
            max: 30000,
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [speeds]);

  return (
    <div className="card col-12">
      <div className="card-header">
        <div className="card-title">📈 ISS Speed Chart</div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          Last {speeds.length} readings
        </div>
      </div>
      <div className="chart-wrapper">
        {speeds.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Collecting data...
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>
    </div>
  );
}
