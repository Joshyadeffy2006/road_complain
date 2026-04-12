import React, { useState, useEffect } from 'react';
import { complaintService } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { LayoutList, Map as MapIcon, Filter, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import L from 'leaflet';

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [view, setView] = useState('table'); // 'table' or 'map'
    const [filter, setFilter] = useState('All');
    const [severityFilter, setSeverityFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const { data } = await complaintService.getAll();
            setComplaints(data || []);
        } catch (err) {
            console.error('Error fetching complaints:', err);
            setComplaints([]);
        } finally {
            setLoading(false);
        }
    };

    const updateComplaint = async (id, updates) => {
        try {
            console.log('Updating complaint:', id, updates);
            const response = await complaintService.update(id, updates);
            console.log('Update response:', response);
            fetchComplaints();
        } catch (err) {
            console.error('Update error details:', err);
            console.error('Error response:', err.response?.data);
            const errorMsg = err.response?.data?.message || err.message || 'Failed to update complaint';
            alert(`Failed to update complaint: ${errorMsg}`);
        }
    };

    const filteredComplaints = complaints.filter(c => {
        const statusMatch = filter === 'All' || c.status === filter;
        const severityMatch = severityFilter === 'All' || c.severity === parseInt(severityFilter);
        return statusMatch && severityMatch;
    });

    const getPriorityColor = (score) => {
        if (score > 3.5) return '#E63946'; // Red - High
        if (score > 2.0) return '#F1C40F'; // Yellow - Medium
        return '#27AE60'; // Green - Low
    };

    if (loading) return <div className="container" style={{ textAlign: 'center', padding: '5rem' }}>Loading Government Data...</div>;

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>Authority Control Panel</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className={`btn ${view === 'table' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setView('table')}
                    >
                        <LayoutList size={18} /> Table View
                    </button>
                    <button
                        className={`btn ${view === 'map' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setView('map')}
                    >
                        <MapIcon size={18} /> Spatial Map
                    </button>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Filter size={18} />
                <span>Filter Status:</span>
                {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map(s => (
                    <button
                        key={s}
                        className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem' }}
                        onClick={() => setFilter(s)}
                    >
                        {s}
                    </button>
                ))}

                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Severity:</span>
                    <select
                        className="form-control"
                        style={{ width: '100px', padding: '0.3rem' }}
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="1">1 (Low)</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5 (High)</option>
                    </select>
                </div>
            </div>

            {view === 'table' ? (
                <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'var(--primary)', color: 'white' }}>
                            <tr>
                                <th style={{ padding: '1rem' }}>ID</th>
                                <th style={{ padding: '1rem' }}>Priority</th>
                                <th style={{ padding: '1rem' }}>Description</th>
                                <th style={{ padding: '1rem' }}>Severity (User)</th>
                                <th style={{ padding: '1rem' }}>Road Importance</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredComplaints.map(c => (
                                <tr key={c._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '1rem' }}>#{c._id}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            background: getPriorityColor(c.priorityScore),
                                            color: 'white',
                                            padding: '0.2rem 0.6rem',
                                            borderRadius: '4px',
                                            fontWeight: 700
                                        }}>
                                            {c.priorityScore}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            {c.photo && <img src={`http://localhost:5000${c.photo}`} alt="Road" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />}
                                            {c.description}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <select
                                            className="form-control"
                                            style={{ padding: '0.3rem', width: '70px' }}
                                            value={c.severity}
                                            onChange={(e) => updateComplaint(c._id, { severity: e.target.value })}
                                        >
                                            {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <select
                                            className="form-control"
                                            style={{ padding: '0.3rem', width: '70px' }}
                                            value={c.roadImportance}
                                            onChange={(e) => updateComplaint(c._id, { roadImportance: e.target.value })}
                                        >
                                            {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <select
                                            className="form-control"
                                            style={{ padding: '0.3rem', width: '120px' }}
                                            value={c.status}
                                            onChange={(e) => updateComplaint(c._id, { status: e.target.value })}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card" style={{ height: '500px', padding: 0, overflow: 'hidden' }}>
                    <MapContainer center={[13.0827, 80.2707]} zoom={11} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {filteredComplaints.map(c => (
                            <Marker key={c._id} position={[c.lat, c.lng]}>
                                <Popup>
                                    <div style={{ width: '200px' }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0' }}>Complaint #{c._id}</h4>
                                        <p>{c.description}</p>
                                        <p>Priority: <strong>{c.priorityScore}</strong></p>
                                        <p>Status: <strong>{c.status}</strong></p>
                                        {c.photo && <img src={`http://localhost:5000${c.photo}`} alt="Road" style={{ width: '100%', borderRadius: '4px', marginTop: '0.5rem' }} />}
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            )}

            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                <StatCard icon={<AlertTriangle color="#E63946" />} label="High Priority" value={complaints.filter(c => c.priorityScore > 3.5).length} />
                <StatCard icon={<Clock color="#2980B9" />} label="In Progress" value={complaints.filter(c => c.status === 'In Progress').length} />
                <StatCard icon={<CheckCircle color="#27AE60" />} label="Total Resolved" value={complaints.filter(c => c.status === 'Resolved').length} />
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ background: 'var(--bg-light)', padding: '1rem', borderRadius: '50%' }}>{icon}</div>
        <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{value}</div>
        </div>
    </div>
);

export default AdminDashboard;
