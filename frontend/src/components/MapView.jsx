import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';

// Leaflet is loaded via CDN in index.html
// We import it lazily to avoid SSR issues
let L = null;

function getLeaflet() {
  if (typeof window !== 'undefined' && !L) {
    L = window.L || require('leaflet');
  }
  return L;
}

const DEFAULT_CENTER = [12.9165, 79.1325]; // Vellore, Tamil Nadu

export default function MapView({
  originLat, originLng, originName = 'Vellore',
  destLat, destLng, destName = 'Chennai',
  members = [],
  height = 300,
  zoom = 8,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Dynamically import leaflet
    import('leaflet').then((leaflet) => {
      const Leaflet = leaflet.default;

      // Fix default marker icons
      delete Leaflet.Icon.Default.prototype._getIconUrl;
      Leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const hasOrigin = originLat && originLng;
      const hasDest = destLat && destLng;

      const center = hasOrigin ? [originLat, originLng] : DEFAULT_CENTER;
      const map = Leaflet.map(mapRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const greenIcon = new Leaflet.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
      });

      const blueIcon = new Leaflet.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
      });

      const bounds = [];

      if (hasOrigin) {
        Leaflet.marker([originLat, originLng], { icon: greenIcon })
          .addTo(map)
          .bindPopup(`<b>📍 Origin</b><br/>${originName}`);
        bounds.push([originLat, originLng]);
      }

      if (hasDest) {
        Leaflet.marker([destLat, destLng], { icon: blueIcon })
          .addTo(map)
          .bindPopup(`<b>🏁 Destination</b><br/>${destName}`);
        bounds.push([destLat, destLng]);
      }

      // Draw route line between origin and destination
      if (hasOrigin && hasDest) {
        Leaflet.polyline(
          [[originLat, originLng], [destLat, destLng]],
          {
            color: '#00E676',
            weight: 3,
            opacity: 0.8,
            dashArray: '8, 6',
          }
        ).addTo(map);
      }

      // Fit bounds if we have multiple points
      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [40, 40] });
      }

      mapInstanceRef.current = map;
    }).catch(console.error);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [originLat, originLng, destLat, destLng, zoom]);

  return (
    <Box sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(0,230,118,0.2)' }}>
      <div ref={mapRef} style={{ height, width: '100%' }} />
    </Box>
  );
}
