import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Copy, Check, MapPin, ExternalLink } from 'lucide-react';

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

const MapViewModal = ({ isOpen, onClose, lat, lng, address }) => {
    const [copied, setCopied] = useState(false);

    if (!isOpen) return null;

    const position = [lat || 20.5937, lng || 78.9629];
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    const handleCopy = () => {
        const textToCopy = address || `${lat}, ${lng}`;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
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
                width: '100%', maxWidth: '600px',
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
                        <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>Customer Location</div>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white',
                        borderRadius: '10px', padding: '0.5rem', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Map */}
                <div style={{ height: '350px', position: 'relative' }}>
                    {lat && lng ? (
                        <MapContainer
                            center={position}
                            zoom={15}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={position} icon={customIcon} />
                        </MapContainer>
                    ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', color: '#64748b' }}>
                            Coordinates not available for this order
                        </div>
                    )}
                </div>

                {/* Footer with Address & Copy */}
                <div style={{ padding: '1.5rem', background: 'var(--bg-secondary, #f8fafc)' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted, #64748b)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            Delivery Location
                        </div>
                        <div style={{
                            fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--text-main, #1e293b)',
                            background: 'white', padding: '0.75rem', borderRadius: '12px',
                            border: '1px solid var(--border, #e2e8f0)',
                            wordBreak: 'break-all'
                        }}>
                            {address || `${lat}, ${lng}`}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                            onClick={handleCopy}
                            style={{
                                flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                padding: '0.75rem', background: copied ? '#10b981' : 'var(--primary, #6366f1)',
                                color: 'white', border: 'none', borderRadius: '12px', fontWeight: '600',
                                cursor: 'pointer', transition: 'all 0.2s'
                            }}
                        >
                            {copied ? <Check size={18} /> : <Copy size={18} />}
                            {copied ? 'Copied!' : 'Copy Location'}
                        </button>
                        <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                padding: '0.75rem', background: 'white', color: 'var(--primary, #6366f1)',
                                border: '2px solid var(--primary, #6366f1)', borderRadius: '12px', fontWeight: '600',
                                cursor: 'pointer', textDecoration: 'none'
                            }}
                        >
                            <ExternalLink size={18} />
                            Maps
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MapViewModal;
