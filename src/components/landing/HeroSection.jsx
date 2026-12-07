import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';

export default function HeroSection() {
  return (
    <section
      style={{
        background: 'linear-gradient(155deg, #F3E8FF 0%, #EEF2FF 48%, #F8FAFC 100%)',
        borderBottom: '1px solid var(--border-color)',
        padding: '56px 0 64px',
        overflow: 'hidden',
      }}
    >
      <div
        className="public-container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <div className="animate-fade-in">
          <span
            className="badge badge-purple"
            style={{ padding: '6px 13px', fontSize: '0.8rem', marginBottom: 16 }}
          >
            <Sparkles size={14} /> BookVerse • Read More. Learn More. Become More.
          </span>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.05rem)',
              fontWeight: 800,
              color: '#172554',
              letterSpacing: '-0.03em',
              lineHeight: 1.14,
            }}
          >
            Discover Books. Build Knowledge. Become Your Best Self.
          </h1>

          <p
            style={{
              marginTop: 18,
              fontSize: '1.05rem',
              color: '#475569',
              maxWidth: 540,
              lineHeight: 1.65,
            }}
          >
            BookVerse helps you discover meaningful books, build a reading habit, remember what you
            learn, and turn knowledge into personal growth.
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Start Your Reading Journey <ArrowRight size={18} />
            </Link>
            <Link to="/explore" className="btn btn-secondary btn-lg" style={{ background: '#ffffff', color: '#172554' }}>
              <BookOpen size={18} /> Explore Books
            </Link>
          </div>
        </div>

        {/* Cozy Literary Hero Illustration */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <svg
            viewBox="0 0 460 360"
            width="100%"
            style={{ maxWidth: 460 }}
            aria-label="Cozy reading scene with floating books and knowledge sparks"
          >
            <defs>
              <linearGradient id="heroBgGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#4338CA" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id="bookGrad1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#4C1D95" />
              </linearGradient>
              <linearGradient id="bookGrad2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#4338CA" />
              </linearGradient>
            </defs>

            {/* Soft backdrop blob */}
            <circle cx="235" cy="185" r="150" fill="url(#heroBgGrad)" />

            {/* Bookshelf */}
            <rect x="65" y="255" width="330" height="12" rx="6" fill="#4C1D95" opacity="0.85" />
            <rect x="95" y="195" width="24" height="60" rx="4" fill="#7C3AED" />
            <rect x="123" y="205" width="20" height="50" rx="4" fill="#4338CA" />
            <rect x="147" y="198" width="24" height="57" rx="4" fill="#F59E0B" />
            <rect x="305" y="202" width="22" height="53" rx="4" fill="#16A34A" />
            <rect x="331" y="192" width="26" height="63" rx="4" fill="#2563EB" />

            {/* Stylized Cozy Reader Silhouette */}
            <circle cx="232" cy="145" r="24" fill="#172554" />
            <path d="M192 255 C192 195 272 195 272 255 Z" fill="#7C3AED" />
            {/* Open Book in hands */}
            <path d="M188 212 L232 222 L232 252 L188 242 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M276 212 L232 222 L232 252 L276 242 Z" fill="#F3E8FF" stroke="#CBD5E1" strokeWidth="2" />

            {/* Floating Books & Knowledge Sparks */}
            <g className="animate-float">
              <rect x="74" y="88" width="52" height="72" rx="8" fill="url(#bookGrad1)" transform="rotate(-12 100 124)" />
              <rect x="334" y="76" width="52" height="72" rx="8" fill="url(#bookGrad2)" transform="rotate(10 360 112)" />
              <circle cx="170" cy="72" r="7" fill="#F59E0B" />
              <circle cx="298" cy="64" r="5" fill="#7C3AED" />
              <path d="M232 45 L236 56 L247 60 L236 64 L232 75 L228 64 L217 60 L228 56 Z" fill="#F59E0B" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
