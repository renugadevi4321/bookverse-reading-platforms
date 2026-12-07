import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, Feather, Lightbulb, Target, Timer, Trophy, Users } from 'lucide-react';
import Footer from '../components/layout/Footer';
import PublicHeader from '../components/layout/PublicHeader';

export default function AboutPage() {
  const pillars = [
    { icon: Compass, title: 'Intentional Discovery', desc: 'Find books matched to your goals, pace, and curiosity—not noisy algorithms.' },
    { icon: Timer, title: 'Habit Without Pressure', desc: 'Track sessions and streaks gently with positive reinforcement.' },
    { icon: Lightbulb, title: 'Knowledge Retention', desc: 'Capture notes in Reading Journal and revisit applied ideas in Knowledge Vault.' },
    { icon: Trophy, title: 'Rewarding Growth', desc: 'Celebrate milestones with challenges, reader levels, and personal analytics.' },
    { icon: Feather, title: 'Thoughtful Reflection', desc: 'Record quotes, questions, and lessons that stay with you.' },
    { icon: Users, title: 'Shared Inspiration', desc: 'Preview community book notes, reviews, and topic discussions.' },
  ];

  return (
    <div>
      <PublicHeader />
      <div className="public-container" style={{ padding: '48px 24px 20px' }}>
        <div className="hero-banner" style={{ marginBottom: 34 }}>
          <div style={{ maxWidth: 680 }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 10 }}>
              <BookOpen size={14} /> About BookVerse
            </span>
            <h1 style={{ fontSize: '2.1rem' }}>Read More. Learn More. Become More.</h1>
            <p style={{ marginTop: 10, opacity: 0.9, lineHeight: 1.6 }}>
              Reading is not only about finishing books. It is about discovering knowledge, developing new perspectives, and becoming a better version of yourself.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/onboarding" className="btn" style={{ background: '#ffffff', color: '#4C1D95' }}>
              Personalize Journey
            </Link>
            <Link to="/dashboard" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
              Open Dashboard
            </Link>
          </div>
        </div>

        <h2 style={{ fontSize: '1.55rem', marginBottom: 18 }}>Platform Pillars &amp; Capabilities</h2>
        <div className="cards-grid-3" style={{ marginBottom: 34 }}>
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card">
                <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)', marginBottom: 12 }}>
                  <Icon size={21} />
                </div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{p.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{p.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={19} color="var(--primary)" /> Ready to explore BookVerse?
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              All data is saved locally in your browser so you can try every feature immediately.
            </p>
          </div>
          <Link to="/explore" className="btn btn-primary">
            Explore Book Catalog
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
