import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { HazardRecord, HazardSeverity } from '../types/hazard';
import { getSeverityColor } from '../data/demoHazards';

interface RoadNetworkMapProps {
  hazards: HazardRecord[];
  selectedHazardId: string | null;
  onSelectHazard: (hazard: HazardRecord) => void;
  heightClass?: string;
  compactLegend?: boolean;
}

const AHMEDABAD_CENTER: [number, number] = [23.0285, 72.548];
const DEFAULT_ZOOM = 12;

export const RoadNetworkMap: React.FC<RoadNetworkMapProps> = ({
  hazards,
  selectedHazardId,
  onSelectHazard,
  heightClass = 'h-[420px]',
  compactLegend = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: AHMEDABAD_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: true,
    });

    // CartoDB Positron (crisp corporate light street map tiles)
    const tileLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap &copy; CARTO · Demo Overlay',
        subdomains: 'abcd',
        maxZoom: 19,
      }
    );

    tileLayer.addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!markersLayerRef.current || !mapInstanceRef.current) return;

    const layer = markersLayerRef.current;
    layer.clearLayers();

    hazards.forEach((hazard) => {
      const color = getSeverityColor(hazard.severity);
      const isSelected = hazard.id === selectedHazardId;
      const size = isSelected ? 20 : 14;

      const icon = L.divIcon({
        className: 'rg-custom-marker',
        html: `
          <div style="
            width:${size}px;
            height:${size}px;
            border-radius:9999px;
            background:${color};
            border:2.5px solid ${isSelected ? '#0B1F3A' : '#FFFFFF'};
            box-shadow:0 0 0 ${isSelected ? '5px' : '2px'} ${color}40;
            transition:transform 150ms ease;
            cursor:pointer;
          "></div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([hazard.lat, hazard.lng], { icon });
      marker.bindTooltip(
        `<div style="font-family:Manrope,sans-serif;font-size:12px;color:#0F172A;background:#FFFFFF;padding:5px 9px;border:1px solid #CBD5E1;border-radius:4px;box-shadow:0 4px 12px rgba(15,23,42,0.08);">
          <strong style="color:#0B1F3A;">${hazard.category}</strong> · ${hazard.corridor}<br/>
          <span style="color:#475569">Severity: ${hazard.severity} · Risk ${hazard.riskScore}/100</span>
        </div>`,
        {
          direction: 'top',
          offset: [0, -8],
          opacity: 1,
          className: 'rg-tooltip-reset',
        }
      );

      marker.on('click', () => {
        onSelectHazard(hazard);
      });

      marker.addTo(layer);
    });
  }, [hazards, selectedHazardId, onSelectHazard]);

  useEffect(() => {
    if (!mapInstanceRef.current || !selectedHazardId) return;
    const found = hazards.find((h) => h.id === selectedHazardId);
    if (found) {
      mapInstanceRef.current.panTo([found.lat, found.lng], { animate: true, duration: 0.35 });
    }
  }, [selectedHazardId, hazards]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetView = () => {
    mapInstanceRef.current?.setView(AHMEDABAD_CENTER, DEFAULT_ZOOM, { animate: true });
  };

  const severityCounts = useMemo(() => {
    const counts: Record<HazardSeverity, number> = {
      Low: 0,
      Moderate: 0,
      High: 0,
      Critical: 0,
    };
    hazards.forEach((h) => {
      counts[h.severity] += 1;
    });
    return counts;
  }, [hazards]);

  return (
    <div
      className={`relative w-full ${heightClass} bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg overflow-hidden`}
    >
      <div ref={mapContainerRef} className="w-full h-full z-0 rg-leaflet-tiles" />

      {/* Top Left Demo Map Indicator */}
      <div className="absolute top-3 left-3 z-[400] flex items-center gap-2 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#CBD5E1] shadow-sm rounded-md px-3 py-1.5 text-xs">
        <span className="font-bold text-[#0B1F3A]">DEMO MAP</span>
        <span className="text-[#94A3B8]" aria-hidden="true">·</span>
        <span className="text-[#0F172A] font-medium">Ahmedabad Corridor</span>
        <span className="text-[#94A3B8] hidden sm:inline" aria-hidden="true">·</span>
        <span className="text-[#475569] hidden sm:inline tabular-nums">
          {hazards.length} simulated markers
        </span>
      </div>

      {/* Top Right Map Controls */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
        <div className="flex items-center bg-[#FFFFFF]/95 border border-[#CBD5E1] shadow-sm rounded-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="p-1.5 text-[#0B1F3A] hover:bg-[#F1F5F9] transition-colors border-r border-[#E2E8F0]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="p-1.5 text-[#0B1F3A] hover:bg-[#F1F5F9] transition-colors border-r border-[#E2E8F0]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map center to Ahmedabad"
            className="p-1.5 text-[#475569] hover:text-[#0B1F3A] hover:bg-[#F1F5F9] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Left Severity Legend */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-x-4 gap-y-1.5 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#CBD5E1] shadow-sm rounded-md px-3 py-2 text-[11px] text-[#475569]">
        {!compactLegend && (
          <span className="font-semibold text-[#0B1F3A] mr-1">Severity</span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
          <span>Low ({severityCounts.Low})</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#B45309]" />
          <span>Moderate ({severityCounts.Moderate})</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C]" />
          <span>High ({severityCounts.High})</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
          <span>Critical ({severityCounts.Critical})</span>
        </span>
      </div>
    </div>
  );
};
