import { useEffect, useRef } from 'react';

export default function ISSMap({ position, positions }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const polylineRef = useRef(null);

  useEffect(() => {
    // Dynamically import Leaflet to avoid SSR issues
    let L;
    async function initMap() {
      L = await import('leaflet');

      if (mapInstanceRef.current) return;

      const map = L.map(mapRef.current, {
        center: [0, 0],
        zoom: 3,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© CartoDB',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    initMap();
  }, []);

  useEffect(() => {
    if (!position || !mapInstanceRef.current) return;

    async function updateMap() {
      const L = await import('leaflet');
      const map = mapInstanceRef.current;

      // Custom ISS icon
      const issIcon = L.divIcon({
        html: `<div style="
          width:36px;height:36px;
          display:flex;align-items:center;justify-content:center;
          font-size:24px;
          filter: drop-shadow(0 0 8px #00d4ff);
          animation: none;
        ">🛸</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        className: '',
      });

      if (markerRef.current) {
        markerRef.current.setLatLng([position.latitude, position.longitude]);
        markerRef.current.setPopupContent(
          `<div style="font-family:monospace;font-size:12px;color:#00d4ff;background:#0a0e1a;padding:8px;border-radius:6px;">
            <b>🛸 ISS Position</b><br/>
            Lat: ${position.latitude.toFixed(4)}°<br/>
            Lng: ${position.longitude.toFixed(4)}°<br/>
            Speed: ~${Math.round(position.speed || 27600).toLocaleString()} km/h
          </div>`
        );
      } else {
        markerRef.current = L.marker([position.latitude, position.longitude], { icon: issIcon })
          .addTo(map)
          .bindPopup(
            `<div style="font-family:monospace;font-size:12px;color:#00d4ff;background:#0a0e1a;padding:8px;border-radius:6px;">
              <b>🛸 ISS Position</b><br/>
              Lat: ${position.latitude.toFixed(4)}°<br/>
              Lng: ${position.longitude.toFixed(4)}°
            </div>`
          );
      }

      // Update trajectory polyline
      if (positions.length > 1) {
        const latlngs = positions.map(p => [p.latitude, p.longitude]);
        if (polylineRef.current) {
          polylineRef.current.setLatLngs(latlngs);
        } else {
          polylineRef.current = L.polyline(latlngs, {
            color: '#00d4ff',
            weight: 2,
            opacity: 0.7,
            dashArray: '6, 8',
          }).addTo(map);
        }
      }

      map.panTo([position.latitude, position.longitude], { animate: true, duration: 1 });
    }

    updateMap();
  }, [position, positions]);

  return (
    <div
      ref={mapRef}
      className="map-container"
      style={{ height: '350px' }}
    />
  );
}
