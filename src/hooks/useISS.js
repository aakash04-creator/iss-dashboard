import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateSpeed } from '../utils/helpers';

// Multiple fallback endpoints to handle CORS issues
const ISS_POSITION_URLS = [
  'https://api.wheretheiss.at/v1/satellites/25544',         // primary - has CORS headers
  'https://corsproxy.io/?http://api.open-notify.org/iss-now.json', // fallback via proxy
];

const ASTROS_URLS = [
  'https://corsproxy.io/?http://api.open-notify.org/astros.json',
  'http://api.open-notify.org/astros.json',
];

async function fetchWithFallback(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) return { data: await res.json(), url };
    } catch {}
  }
  throw new Error('All ISS API endpoints failed. Check your internet connection.');
}

function parseISSPosition(data, url) {
  // wheretheiss.at format: { latitude, longitude, timestamp, velocity, ... }
  if (data.latitude !== undefined) {
    return {
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
      timestamp: data.timestamp * 1000,
      velocity: data.velocity, // km/h already!
    };
  }
  // open-notify format: { iss_position: { latitude, longitude }, timestamp }
  return {
    latitude: parseFloat(data.iss_position.latitude),
    longitude: parseFloat(data.iss_position.longitude),
    timestamp: data.timestamp * 1000,
    velocity: null,
  };
}

export function useISSTracking() {
  const [position, setPosition] = useState(null);
  const [positions, setPositions] = useState([]);
  const [speeds, setSpeeds] = useState([]);
  const [people, setPeople] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);
  const prevPosRef = useRef(null);

  const fetchPosition = useCallback(async () => {
    try {
      const { data } = await fetchWithFallback(ISS_POSITION_URLS);
      const parsed = parseISSPosition(data);
      const { latitude, longitude, timestamp, velocity } = parsed;

      const newPos = { latitude, longitude, timestamp };

      // Use API-provided velocity if available, else calculate via Haversine
      let speed = velocity || 27600;
      if (!velocity && prevPosRef.current) {
        speed = calculateSpeed(prevPosRef.current, newPos);
      }
      prevPosRef.current = newPos;

      setPosition({ ...newPos, speed });
      setPositions(prev => [...prev, newPos].slice(-15));
      setSpeeds(prev => [
        ...prev,
        { time: new Date(timestamp).toLocaleTimeString(), speed }
      ].slice(-30));
      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const fetchPeople = useCallback(async () => {
    try {
      const { data } = await fetchWithFallback(ASTROS_URLS);
      setPeople(data);
    } catch (err) {
      console.error('People fetch error:', err);
    }
  }, []);

  useEffect(() => {
    fetchPosition();
    fetchPeople();
    intervalRef.current = setInterval(fetchPosition, 15000);
    return () => clearInterval(intervalRef.current);
  }, [fetchPosition, fetchPeople]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchPosition();
  }, [fetchPosition]);

  return { position, positions, speeds, people, loading, error, refresh };
}
