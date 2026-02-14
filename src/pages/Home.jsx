import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, MapPin, AlertCircle, TrendingUp } from 'lucide-react';

const Home = () => {
    return (
        <div className="container">
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', marginBottom: '2rem', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', color: 'white' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--secondary)' }}>Smart Road Damage Detection System</h1>
                <p style={{ fontSize: '1.1rem', marginBottom: '2rem', opacity: 0.9 }}>Improving infrastructure through citizen participation and intelligent priority ranking.</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <Link to="/register" className="btn btn-secondary" style={{ padding: '0.8rem 2rem' }}>Get Started</Link>
                    <Link to="/login" className="btn" style={{ border: '1px solid white', color: 'white' }}>Citizen Login</Link>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                <FeatureCard
                    icon={<Camera size={40} />}
                    title="Easy Reporting"
                    description="Capture road damage photos and upload them instantly from your mobile or desktop."
                />
                <FeatureCard
                    icon={<MapPin size={40} />}
                    title="Auto Geo-Tagging"
                    description="Integrated GPS automatically captures the exact location of the damage for precise repair mapping."
                />
                <FeatureCard
                    icon={<AlertCircle size={40} />}
                    title="Real-time Status"
                    description="Track your complaints from 'Pending' to 'In Progress' and finally 'Solved' in real-time."
                />
                <FeatureCard
                    icon={<TrendingUp size={40} />}
                    title="Priority Ranking"
                    description="Our system automatically ranks complaints based on severity, location, and duplicate report count."
                />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ color: 'var(--primary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>{icon}</div>
        <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)' }}>{description}</p>
    </div>
);

export default Home;
