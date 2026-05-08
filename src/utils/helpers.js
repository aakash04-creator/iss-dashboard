// Haversine formula to calculate distance between two lat/lng points in km
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate speed in km/h given two positions and timestamps
export function calculateSpeed(pos1, pos2) {
  if (!pos1 || !pos2) return 0;
  const dist = haversineDistance(pos1.latitude, pos1.longitude, pos2.latitude, pos2.longitude);
  const timeDiff = (pos2.timestamp - pos1.timestamp) / 3600000; // ms to hours
  if (timeDiff <= 0) return 27600; // ISS average speed fallback
  const speed = dist / timeDiff;
  // ISS speed is ~27600 km/h, clamp to reasonable range
  return Math.min(Math.max(speed, 25000), 30000);
}

// localStorage helpers
export function lsGet(key) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    return JSON.parse(item);
  } catch {
    return null;
  }
}

export function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Check if cached data is still valid (within maxAge ms)
export function isCacheValid(cacheKey, maxAge = 15 * 60 * 1000) {
  const cached = lsGet(cacheKey);
  if (!cached || !cached.timestamp) return false;
  return Date.now() - cached.timestamp < maxAge;
}

export function formatDate(dateStr) {
  if (!dateStr) return 'Unknown';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

export function truncate(str, len = 120) {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
}
