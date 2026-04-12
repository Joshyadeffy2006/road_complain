import React, { useState, useEffect } from 'react';
import { complaintService } from '../services/api';
import { Camera, MapPin, Send, Loader2, Map as MapIcon, List as ListIcon } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CitizenDashboard = () => {
    const [description, setDescription] = useState('');
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [location, setLocation] = useState({ lat: '', lng: '' });
    const [severity, setSeverity] = useState(1);
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [view, setView] = useState('list'); // 'list' or 'map'

    useEffect(() => {
        fetchComplaints();
        autoTagLocation();
    }, []);

    const fetchComplaints = async () => {
        try {
            const { data } = await complaintService.getAll();
            setComplaints(data || []);
        } catch (err) {
            console.error('Error fetching complaints:', err);
            setComplaints([]);
        } finally {
            setFetching(false);
        }
    };

    const autoTagLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation({ lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }),
                (err) => {
                    console.error('Location error:', err);
                    setLocation({ lat: '0', lng: '0' }); // Default location
                },
                { timeout: 5000 } // 5 second timeout
            );
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData();
        formData.append('description', description);
        formData.append('photo', photo);
        formData.append('lat', location.lat);
        formData.append('lng', location.lng);
        formData.append('severity', severity);
        formData.append('roadImportance', 1); // Default for users

        try {
            await complaintService.submit(formData);
            setDescription('');
            setPhoto(null);
            setPhotoPreview(null);
            fetchComplaints();
            alert('Complaint submitted successfully!');
        } catch (err) {
            alert('Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Upload Section */}
                <section>
                    <div className="card">
                        <h2 style={{ marginBottom: '1.5rem' }}>Report Road Damage</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Photo of Damage</label>
                                <div
                                    onClick={() => document.getElementById('photo-input').click()}
                                    style={{
                                        border: '2px dashed var(--border)',
                                        borderRadius: '8px',
                                        height: '200px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        background: photoPreview ? `url(${photoPreview}) center/cover` : 'var(--bg-light)',
                                        color: photoPreview ? 'transparent' : 'var(--text-muted)'
                                    }}
                                >
                                    {!photoPreview && <><Camera size={32} /> <span>Click to Upload</span></>}
                                </div>
                                <input id="photo-input" type="file" hidden onChange={handlePhotoChange} accept="image/*" required />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Describe the issue (e.g., Deep pothole, large crack...)"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                ></textarea>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Latitude</label>
                                    <input type="text" className="form-control" value={location.lat} readOnly />
                                </div>
                                <div className="form-group">
                                    <label>Longitude</label>
                                    <input type="text" className="form-control" value={location.lng} readOnly />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Severity (1-5)</label>
                                <input
                                    type="range"
                                    min="1" max="5"
                                    className="form-control"
                                    value={severity}
                                    onChange={(e) => setSeverity(e.target.value)}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                    <span>Low</span>
                                    <span>High</span>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                                {loading ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Submit Complaint</>}
                            </button>
                        </form>
                    </div>
                </section>

                {/* Status Section */}
                <section>
                    <div className="card" style={{ height: '100%', minHeight: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Your Complaints</h2>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className={`btn ${view === 'list' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.3rem 0.6rem' }} onClick={() => setView('list')}>
                                    <ListIcon size={16} />
                                </button>
                                <button className={`btn ${view === 'map' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.3rem 0.6rem' }} onClick={() => setView('map')}>
                                    <MapIcon size={16} />
                                </button>
                            </div>
                        </div>

                        {fetching ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading complaints...</div>
                        ) : complaints.length === 0 ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No complaints found.</div>
                        ) : view === 'list' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                                {complaints.map(c => (
                                    <div key={c.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                                            <span className={`badge badge-${c.status.toLowerCase().replace(' ', '')}`}>
                                                {c.status}
                                            </span>
                                            <small style={{ color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</small>
                                        </div>
                                        <strong>{c.description}</strong>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><MapPin size={14} /> {c.lat}, {c.lng}</span>
                                            <span>Priority: <strong>{c.priorityScore}</strong></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ height: '500px', borderRadius: '8px', overflow: 'hidden' }}>
                                <MapContainer 
                                    center={[location.lat || 13.0827, location.lng || 80.2707]} 
                                    zoom={13} 
                                    style={{ height: '100%', width: '100%' }}
                                    onClick={(e) => setLocation({ lat: e.latlng.lat.toFixed(6), lng: e.latlng.lng.toFixed(6) })}
                                >
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    {/* Show current selected location */}
                                    {location.lat && location.lng && (
                                        <Marker position={[location.lat, location.lng]}>
                                            <Popup>
                                                <div>
                                                    <strong>Selected Location</strong><br />
                                                    Click map to change location
                                                </div>
                                            </Popup>
                                        </Marker>
                                    )}
                                    {complaints.map(c => (
                                        <Marker key={c.id} position={[c.lat, c.lng]}>
                                            <Popup>
                                                <div>
                                                    <strong>{c.description}</strong><br />
                                                    Status: {c.status}<br />
                                                    Priority: {c.priorityScore}
                                                </div>
                                            </Popup>
                                        </Marker>
                                    ))}
                                </MapContainer>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default CitizenDashboard;
