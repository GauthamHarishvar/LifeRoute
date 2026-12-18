import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { RankedHospital } from '../../../shared/routing';

interface EmergencyMapProps {
  crashLat: number;
  crashLng: number;
  rankedHospitals: RankedHospital[];
  selectedHospitalId: string;
  onPickLocation: (lat: number, lng: number) => void;
  onSelectHospital: (hospitalId: string) => void;
}

export function EmergencyMap({
  crashLat,
  crashLng,
  rankedHospitals,
  selectedHospitalId,
  onPickLocation,
  onSelectHospital,
}: EmergencyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const crashMarkerRef = useRef<L.Marker | null>(null);
  const hospitalLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [crashLat, crashLng],
      zoom: 10,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      onPickLocation(e.latlng.lat, e.latlng.lng);
    });

    hospitalLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update crash marker & pan smoothly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const crashIcon = L.divIcon({
      className: 'liferoute-crash-pin',
      html: `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
          <span style="position:absolute;width:28px;height:28px;border-radius:9999px;background:rgba(200,50,40,0.28);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
          <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#C83228;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    if (!crashMarkerRef.current) {
      const marker = L.marker([crashLat, crashLng], {
        icon: crashIcon,
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onPickLocation(pos.lat, pos.lng);
      });

      crashMarkerRef.current = marker;
    } else {
      crashMarkerRef.current.setLatLng([crashLat, crashLng]);
    }

    map.panTo([crashLat, crashLng], { animate: true, duration: 0.4 });
  }, [crashLat, crashLng]);

  // Update hospital markers & route line
  useEffect(() => {
    const map = mapRef.current;
    const layer = hospitalLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    rankedHospitals.forEach((item) => {
      const { hospital, etaMinutes, capable, isFull } = item;
      const isSelected = hospital.id === selectedHospitalId && !isFull;

      const bg = isFull ? '#F3EFE6' : isSelected ? '#133C2E' : '#FFFFFF';
      const color = isFull ? '#6E7772' : isSelected ? '#FFFFFF' : '#133C2E';
      const border = isFull ? '#D4CFC4' : isSelected ? '#133C2E' : capable ? '#133C2E' : '#D4CFC4';
      const badgeLabel = isFull ? 'FULL' : `${etaMinutes}m`;

      const hospIcon = L.divIcon({
        className: 'liferoute-hosp-pin',
        html: `
          <div style="
            display:inline-flex;align-items:center;gap:5px;
            background:${bg};color:${color};border:2px solid ${border};
            border-radius:9999px;padding:4px 9px;
            font-family:Inter,sans-serif;font-size:11px;font-weight:700;
            white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.18);
            opacity:${isFull ? '0.75' : '1'};
            transform:translate(-50%,-50%);
          ">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:9999px;background:${
              isFull ? '#E4DFD5' : isSelected ? 'rgba(255,255,255,0.2)' : '#EAF2EE'
            };color:${isFull ? '#6E7772' : isSelected ? '#FFFFFF' : '#133C2E'};font-size:10px;font-weight:800;">H</span>
            <span>${hospital.code}</span>
            <span style="opacity:0.85;">${badgeLabel}</span>
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([hospital.lat, hospital.lng], {
        icon: hospIcon,
        zIndexOffset: isSelected ? 900 : isFull ? 200 : 500,
      }).addTo(layer);

      if (!isFull) {
        marker.on('click', () => {
          onSelectHospital(hospital.id);
        });
      }

      if (isSelected) {
        routeLineRef.current = L.polyline(
          [
            [crashLat, crashLng],
            [hospital.lat, hospital.lng],
          ],
          {
            color: '#133C2E',
            weight: 3,
            dashArray: '6 6',
            opacity: 0.85,
          }
        ).addTo(map);
      }
    });
  }, [rankedHospitals, selectedHospitalId, crashLat, crashLng]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D4CFC4] bg-[#F3EFE6]">
      <div ref={containerRef} className="h-[260px] w-full sm:h-[300px]" />
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#1A1D1B] shadow-xs backdrop-blur-xs">
        <span className="h-2.5 w-2.5 rounded-full bg-[#C83228]" />
        Tap map or drag pin • Tap H to switch hospital
      </div>
    </div>
  );
}
