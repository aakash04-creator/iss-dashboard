import { useISSTracking } from '../hooks/useISS';
import { useToast } from '../context/ToastContext';
import ISSMap from './ISSMap';

function getLocationName(lat, lng) {
  if (lat > 60) return 'Arctic Region';
  if (lat < -60) return 'Antarctic Region';
  if (Math.abs(lng) > 150 || (lng > 100 && lat < 0)) return 'Pacific Ocean';
  if (lng > -80 && lng < 45 && lat > -40 && lat < 40) return 'Atlantic / Africa Region';
  if (lng > 45 && lng < 180 && lat > 0) return 'Asia / Indian Ocean';
  if (lng > -130 && lng < -60 && lat > 15 && lat < 50) return 'North America';
  if (lng > -80 && lng < -35 && lat < 15) return 'South America';
  return 'Ocean';
}

export default function ISSPanel() {
  const { position, positions, speeds, people, loading, error, refresh } = useISSTracking();
  const toast = useToast();

  function handleRefresh() {
    refresh();
    toast('Refreshing ISS location...', 'info');
  }

  return (
    <>
      {/* ISS Stats Card */}
      <div className="card col-12">
        <div className="card-header">
          <div className="card-title">
            <span className="live-dot" />
            ISS Live Tracking
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {loading && <div className="spinner" />}
            <button className="btn" onClick={handleRefresh}>🔄 Refresh</button>
          </div>
        </div>

        {error ? (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <div style={{ color: 'var(--accent-orange)', marginBottom: '10px' }}>
              Failed to fetch ISS data: {error}
            </div>
            <button className="btn btn-primary" onClick={handleRefresh}>Retry</button>
          </div>
        ) : (
          <>
            <div className="stat-grid" style={{ marginBottom: '16px' }}>
              <div className="stat-item">
                <div className="stat-label">Latitude</div>
                <div className="stat-value" style={{ fontSize: '1rem' }}>
                  {loading ? <div className="skeleton" style={{ height: '20px', width: '80%', margin: '0 auto' }} /> :
                    `${position?.latitude?.toFixed(4) || '--'}°`}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Longitude</div>
                <div className="stat-value" style={{ fontSize: '1rem' }}>
                  {loading ? <div className="skeleton" style={{ height: '20px', width: '80%', margin: '0 auto' }} /> :
                    `${position?.longitude?.toFixed(4) || '--'}°`}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Speed</div>
                <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>
                  {loading ? <div className="skeleton" style={{ height: '20px', width: '80%', margin: '0 auto' }} /> :
                    `~${Math.round(position?.speed || 27600).toLocaleString()}`}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>km/h</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Location</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-yellow)', fontWeight: 600, marginTop: '4px' }}>
                  {loading ? <div className="skeleton" style={{ height: '20px', width: '80%', margin: '0 auto' }} /> :
                    position ? getLocationName(position.latitude, position.longitude) : '--'}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Positions Tracked</div>
                <div className="stat-value">{positions.length}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">In Space</div>
                <div className="stat-value" style={{ color: 'var(--accent-purple)' }}>
                  {people?.number || '--'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>people</div>
              </div>
            </div>

            <ISSMap position={position} positions={positions} />
          </>
        )}
      </div>

      {/* People in Space */}
      {people && (
        <div className="card col-12">
          <div className="card-header">
            <div className="card-title">👨‍🚀 People in Space Right Now</div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.8rem',
              color: 'var(--accent-purple)',
            }}>
              {people.number} Total
            </div>
          </div>
          <div className="astronaut-list">
            {people.people?.map((p, i) => (
              <div key={i} className="astronaut-chip">
                👨‍🚀 {p.name}
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {p.craft}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
