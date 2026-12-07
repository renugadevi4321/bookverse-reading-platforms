import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ONBOARDING_INTERESTS } from '../data/genres';
import PublicHeader from '../components/layout/PublicHeader';

const AVATARS = ['📚', '🌿', '🚀', '🦉', '💡', '✨', '🧠', '📖'];

export default function OnboardingPage() {
  const { state, completeOnboarding } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(0); // 0 Welcome, 1 Interests, 2 Experience, 3 Goal, 4 Personalization, 5 Done
  const [form, setForm] = useState({
    name: state.user?.name || 'Reader',
    avatar: state.user?.avatar || '📚',
    interests: state.user?.interests || ['Personal Development', 'Psychology'],
    experienceLevel: state.user?.experienceLevel || 'Occasional Reader',
    bookLengthPref: state.user?.bookLengthPref || 'Balanced (200–350 pages)',
    readingPurpose: state.user?.readingPurpose || 'Personal Development',
    monthlyBooksGoal: state.settings?.monthlyBooksGoal || 2,
    dailyPagesGoal: state.settings?.dailyPagesGoal || 15,
    dailyMinutesGoal: state.settings?.dailyMinutesGoal || 25,
    weeklySessionsGoal: state.settings?.weeklySessionsGoal || 5,
    preferredDurationMinutes: state.settings?.preferredDurationMinutes || 25,
  });

  const toggleInterest = (item) => {
    const exists = form.interests.includes(item);
    setForm({
      ...form,
      interests: exists ? form.interests.filter((i) => i !== item) : [...form.interests, item],
    });
  };

  const finish = () => {
    completeOnboarding({
      ...form,
      preferredGenres: form.interests.slice(0, 4),
    });
    setStep(5);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />
      <div className="public-container" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px' }}>
        <div className="card" style={{ width: '100%', maxWidth: 740, padding: 30 }}>
          {step > 0 && step < 5 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                <span>Step {step} of 4</span>
                <span>{Math.round((step / 4) * 100)}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${(step / 4) * 100}%` }} />
              </div>
            </div>
          )}

          {step === 0 && (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <span className="badge badge-purple" style={{ marginBottom: 12 }}>
                <Sparkles size={14} /> Onboarding
              </span>
              <h1 style={{ fontSize: '1.85rem' }}>
                Welcome to BookVerse – Your Personal Reading Journey Begins Here.
              </h1>
              <p style={{ color: 'var(--text-secondary)', marginTop: 12, maxWidth: 540, margin: '12px auto 26px' }}>
                Tell us what topics spark your curiosity and how you like to read. We&apos;ll tailor your dashboard recommendations, daily goals, and bookshelf right away.
              </p>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => setStep(1)}>
                Personalize My Experience <ArrowRight size={18} />
              </button>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}>Choose Your Reading Interests</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                Select as many categories as you enjoy ({form.interests.length} selected).
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                {ONBOARDING_INTERESTS.map((cat) => {
                  const active = form.interests.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-tab ${active ? 'active' : ''}`}
                      onClick={() => toggleInterest(cat)}
                    >
                      {active && <Check size={13} style={{ display: 'inline', marginRight: 4 }} />}
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="list-stack" style={{ gap: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.45rem', marginBottom: 4 }}>Your Reading Experience</h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Helps us recommend pacing and book lengths that fit your schedule.
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">How often do you currently read?</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Beginner', 'Occasional Reader', 'Regular Reader'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className={`filter-tab ${form.experienceLevel === lvl ? 'active' : ''}`}
                      onClick={() => setForm({ ...form, experienceLevel: lvl })}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Do you prefer short books or detailed books?</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Short & Concise (<220p)', 'Balanced (200–350 pages)', 'Detailed Deep Dives (350p+)'].map((len) => (
                    <button
                      key={len}
                      type="button"
                      className={`filter-tab ${form.bookLengthPref === len ? 'active' : ''}`}
                      onClick={() => setForm({ ...form, bookLengthPref: len })}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Primary Reading Purpose</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Entertainment', 'Learning', 'Career Growth', 'Personal Development'].map((purp) => (
                    <button
                      key={purp}
                      type="button"
                      className={`filter-tab ${form.readingPurpose === purp ? 'active' : ''}`}
                      onClick={() => setForm({ ...form, readingPurpose: purp })}
                    >
                      {purp}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}>Set Comfortable Reading Goals</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                Suggested defaults are pre-filled—you can change them anytime in Settings.
              </p>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="ob-books-month">Books per month</label>
                  <input
                    id="ob-books-month"
                    type="number"
                    min="1"
                    className="form-control"
                    value={form.monthlyBooksGoal}
                    onChange={(e) => setForm({ ...form, monthlyBooksGoal: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ob-pages-day">Pages per day</label>
                  <input
                    id="ob-pages-day"
                    type="number"
                    min="1"
                    className="form-control"
                    value={form.dailyPagesGoal}
                    onChange={(e) => setForm({ ...form, dailyPagesGoal: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ob-mins-day">Minutes per day</label>
                  <input
                    id="ob-mins-day"
                    type="number"
                    min="5"
                    className="form-control"
                    value={form.dailyMinutesGoal}
                    onChange={(e) => setForm({ ...form, dailyMinutesGoal: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ob-wk-sess">Weekly reading sessions</label>
                  <input
                    id="ob-wk-sess"
                    type="number"
                    min="1"
                    className="form-control"
                    value={form.weeklySessionsGoal}
                    onChange={(e) => setForm({ ...form, weeklySessionsGoal: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}>Personalize Your Profile</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                Choose your display name, avatar, and preferred reading session length.
              </p>
              <div className="form-grid">
                <div className="form-group form-full">
                  <label className="form-label" htmlFor="ob-name">Display Name</label>
                  <input
                    id="ob-name"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Choose Avatar</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {AVATARS.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => setForm({ ...form, avatar: av })}
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 12,
                          fontSize: '1.25rem',
                          border: form.avatar === av ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                          background: form.avatar === av ? 'var(--primary-soft)' : 'var(--bg-surface-muted)',
                        }}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group form-full">
                  <label className="form-label" htmlFor="ob-dur">Preferred Session Duration (minutes)</label>
                  <input
                    id="ob-dur"
                    type="number"
                    min="5"
                    className="form-control"
                    value={form.preferredDurationMinutes}
                    onChange={(e) => setForm({ ...form, preferredDurationMinutes: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div style={{ textAlign: 'center', padding: '20px 8px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 10 }}>{form.avatar}</div>
              <h1 style={{ fontSize: '1.85rem' }}>Your Reading Journey Is Ready!</h1>
              <p style={{ color: 'var(--text-secondary)', marginTop: 10, maxWidth: 480, margin: '10px auto 24px' }}>
                Every small page moves you forward. Your personalized bookshelf, reading goals, and discoveries are waiting for you.
              </p>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
                Open My Dashboard <ArrowRight size={18} />
              </button>
            </div>
          )}

          {step >= 1 && step <= 4 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={16} /> Back
              </button>
              {step < 4 ? (
                <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={finish}>
                  Finish Setup <Check size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
