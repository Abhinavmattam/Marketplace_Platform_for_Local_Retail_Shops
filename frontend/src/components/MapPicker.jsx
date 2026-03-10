import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, X, Check, Loader } from 'lucide-react';

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

// Component to handle map click events
const MapClickHandler = ({ onMapClick }) => {
    useMapEvents({
        click(e) {
            onMapClick(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
};

// Component to fly to a location
const MapFlyTo = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.flyTo(position, 16, { animate: true, duration: 1.2 });
        }
    }, [position, map]);
    return null;
};

const MapPicker = ({ onConfirm, onClose }) => {
    const [markerPos, setMarkerPos] = useState(null);
    const [flyTo, setFlyTo] = useState(null);
    const [address, setAddress] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [reverseLoading, setReverseLoading] = useState(false);
    const searchTimeout = useRef(null);
    const defaultCenter = [20.5937, 78.9629]; // Center of India

    const reverseGeocode = useCallback(async (lat, lng) => {
        setReverseLoading(true);
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await res.json();
            setAddress(data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        } catch {
            setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        } finally {
            setReverseLoading(false);
        }
    }, []);

    const handleMapClick = useCallback((lat, lng) => {
        setMarkerPos([lat, lng]);
        reverseGeocode(lat, lng);
    }, [reverseGeocode]);

    const handleSearchChange = (e) => {
        const q = e.target.value;
        setSearchQuery(q);
        setSuggestions([]);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        if (q.length < 3) return;
        searchTimeout.current = setTimeout(async () => {
            setSearchLoading(true);
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&addressdetails=1`,
                    { headers: { 'Accept-Language': 'en' } }
                );
                const data = await res.json();
                setSuggestions(data);
            } catch { /* ignore */ } finally {
                setSearchLoading(false);
            }
        }, 400);
    };

    const handleSuggestionClick = (place) => {
        const lat = parseFloat(place.lat);
        const lng = parseFloat(place.lon);
        setMarkerPos([lat, lng]);
        setFlyTo([lat, lng]);
        setAddress(place.display_name);
        setSearchQuery(place.display_name);
        setSuggestions([]);
    };

    const handleConfirm = () => {
        if (!markerPos) return;
        onConfirm({
            lat: markerPos[0],
            lng: markerPos[1],
            address,
        });
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem',
            backdropFilter: 'blur(4px)',
        }}>
            <div style={{
                background: 'var(--bg-card, #fff)',
                borderRadius: '20px',
                width: '100%', maxWidth: '780px',
                maxHeight: '90vh',
                display: 'flex', flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid var(--border, #e2e8f0)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: 'var(--primary, #6366f1)',
                    color: 'white',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <MapPin size={22} />
                        <div>
                            <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>Select Location on Map</div>
                            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>Search or click anywhere on the map</div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white',
                        borderRadius: '10px', padding: '0.5rem', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.2s',
                    }}
                        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.35)'}
                        onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.2)'}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Search Bar */}
                <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border, #e2e8f0)', position: 'relative' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted, #94a3b8)' }} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={handleSearchChange}
                            placeholder="Search for a place, area, city..."
                            style={{
                                width: '100%', padding: '0.75rem 0.875rem 0.75rem 2.75rem',
                                border: '2px solid var(--border, #e2e8f0)',
                                borderRadius: '12px', fontSize: '0.95rem',
                                outline: 'none', boxSizing: 'border-box',
                                background: 'var(--bg-secondary, #f8fafc)',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={e => e.target.style.borderColor = 'var(--primary, #6366f1)'}
                            onBlur={e => e.target.style.borderColor = 'var(--border, #e2e8f0)'}
                        />
                        {searchLoading && (
                            <div style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)' }}>
                                <Loader size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--primary, #6366f1)' }} />
                            </div>
                        )}
                    </div>
                    {suggestions.length > 0 && (
                        <div style={{
                            position: 'absolute', top: '100%', left: '1.5rem', right: '1.5rem',
                            background: 'white', border: '1px solid var(--border, #e2e8f0)',
                            borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                            zIndex: 1000, overflow: 'hidden',
                        }}>
                            {suggestions.map((s, i) => (
                                <div key={i}
                                    onClick={() => handleSuggestionClick(s)}
                                    style={{
                                        padding: '0.75rem 1rem', cursor: 'pointer',
                                        borderBottom: i < suggestions.length - 1 ? '1px solid #f1f5f9' : 'none',
                                        fontSize: '0.875rem', transition: 'background 0.15s',
                                        display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'white'}
                                >
                                    <MapPin size={14} style={{ marginTop: '2px', flexShrink: 0, color: 'var(--primary, #6366f1)' }} />
                                    <span style={{ lineHeight: 1.4 }}>{s.display_name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Map */}
                <div style={{ flex: 1, minHeight: '380px', position: 'relative' }}>
                    <MapContainer
                        center={defaultCenter}
                        zoom={5}
                        style={{ height: '100%', width: '100%', minHeight: '380px' }}
                        zoomControl={true}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <MapClickHandler onMapClick={handleMapClick} />
                        {flyTo && <MapFlyTo position={flyTo} />}
                        {markerPos && (
                            <Marker position={markerPos} icon={customIcon} />
                        )}
                    </MapContainer>
                    {!markerPos && (
                        <div style={{
                            position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
                            background: 'rgba(0,0,0,0.65)', color: 'white',
                            padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.8rem',
                            pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 500,
                        }}>
                            Click on the map to drop a pin
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{
                    padding: '1rem 1.5rem',
                    borderTop: '1px solid var(--border, #e2e8f0)',
                    background: 'var(--bg-secondary, #f8fafc)',
                }}>
                    {markerPos && (
                        <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.35rem' }}>
                                <span style={{ color: 'var(--text-muted, #64748b)' }}>
                                    📍 <strong>Lat:</strong> {markerPos[0].toFixed(6)} &nbsp;
                                    <strong>Lng:</strong> {markerPos[1].toFixed(6)}
                                </span>
                            </div>
                            <div style={{ color: 'var(--text-muted, #64748b)', lineHeight: 1.4 }}>
                                {reverseLoading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Getting address...
                                    </span>
                                ) : (
                                    <span>🏠 {address}</span>
                                )}
                            </div>
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button onClick={onClose} style={{
                            padding: '0.65rem 1.25rem', borderRadius: '10px',
                            border: '1px solid var(--border, #e2e8f0)',
                            background: 'white', cursor: 'pointer', fontWeight: '500',
                            fontSize: '0.9rem',
                        }}>
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!markerPos || reverseLoading}
                            style={{
                                padding: '0.65rem 1.5rem', borderRadius: '10px',
                                background: markerPos ? 'var(--primary, #6366f1)' : '#cbd5e1',
                                color: 'white', border: 'none', cursor: markerPos ? 'pointer' : 'not-allowed',
                                fontWeight: '600', fontSize: '0.9rem',
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                transition: 'background 0.2s',
                            }}
                        >
                            <Check size={18} />
                            Confirm Location
                        </button>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default MapPicker;
