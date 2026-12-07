import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Brain,
  ChevronDown,
  Compass,
  Feather,
  Flame,
  Lightbulb,
  MessageSquare,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';
import { BOOK_CATALOG } from '../data/books';
import BookCard from '../components/books/BookCard';
import HeroSection from '../components/landing/HeroSection';
import Footer from '../components/layout/Footer';
import PublicHeader from '../components/layout/PublicHeader';

const BENEFITS = [
  { title: 'Improve Knowledge', desc: 'Turn curiosity into practical insights across science, business, and life.', Icon: Lightbulb },
  { title: 'Develop Critical Thinking', desc: 'Question assumptions and evaluate ideas from multiple angles.', Icon: Brain },
  { title: 'Build Communication Skills', desc: 'Expand vocabulary, empathy, and clarity in speaking and writing.', Icon: MessageSquare },
  { title: 'Improve Focus', desc: 'Train sustained deep attention away from endless digital feeds.', Icon: Timer },
  { title: 'Discover New Perspectives', desc: 'Walk in different shoes through biographies, history, and fiction.', Icon: Compass },
  { title: 'Support Personal Growth', desc: 'Build consistent small habits that compound year after year.', Icon: Sparkles },
];

const STEPS = [
  { num: '01', title: 'Discover books that match your interests', desc: 'Browse curated collections by topic, reading difficulty, and learning purpose.' },
  { num: '02', title: 'Start reading and track your progress', desc: 'Use the refresh-safe reading timer, page tracker, and realistic daily goals.' },
  { num: '03', title: 'Save useful ideas and lessons', desc: 'Write reflections in your Reading Journal and store takeaways in Knowledge Vault.' },
  { num: '04', title: 'Build a lifelong reading habit', desc: 'Stay inspired with positive challenges, analytics, and community discussions.' },
];

const FEATURES = [
  { title: 'Personalized Book Discovery', desc: 'Explore genres, difficulty levels, and curated collections.', Icon: Compass },
  { title: 'Digital Reading Library', desc: 'Organize Want to Read, Currently Reading, Finished, and Favorites.', Icon: BookMarked },
  { title: 'Reading Progress Tracker', desc: 'Live reading stopwatch, session logs, and page progress rings.', Icon: Timer },
  { title: 'Reading Goals', desc: 'Daily, weekly, monthly, and annual targets without guilt mechanics.', Icon: Target },
  { title: 'Reading Journal', desc: 'Capture formatted notes, reflections, and favorite quotes.', Icon: Feather },
  { title: 'Knowledge Vault', desc: 'Revisit and apply key lessons long after finishing a book.', Icon: Lightbulb },
  { title: 'Reading Challenges', desc: 'Join fun milestones or craft your own personal challenges.', Icon: Flame },
  { title: 'Community', desc: 'Explore sample reader discussions, reviews, and shareable reflections.', Icon: Users },
  { title: 'Achievements', desc: 'Earn balanced XP and reader badges from Curious Beginner to Literary Champion.', Icon: Trophy },
  { title: 'AI Reading Assistant', desc: 'Frontend demo preview ready for future AI-powered recommendations.', Icon: Bot },
];

const FAQS = [
  {
    q: 'What is BookVerse?',
    a: 'BookVerse is a personal reading habit, book discovery, and knowledge retention platform designed to help you read consistently and apply what you learn.',
  },
  {
    q: 'Is BookVerse free?',
    a: 'Yes! This frontend platform runs completely locally in your browser with zero subscription fees or external API keys required.',
  },
  {
    q: 'Can I track books I already own?',
    a: 'Yes. You can add any physical book, eBook, or audiobook manually inside My Library with custom page counts and notes.',
  },
  {
    q: 'Can I set my own reading goals?',
    a: 'Absolutely. You can create daily minutes, pages per day, weekly, monthly, or annual book goals and track progress automatically.',
  },
  {
    q: 'Can I save book notes?',
    a: 'Yes! Both Reading Journal (with formatting tools & quote collection) and Knowledge Vault (with review reminders & application status) are built in.',
  },
  {
    q: 'Does BookVerse provide full books?',
    a: 'No. BookVerse respects authors and copyright—it provides concise original descriptions, metadata, and tools to track and reflect on books you read.',
  },
  {
    q: 'How does book discovery work?',
    a: 'Books can be filtered by 19 genres, difficulty, book length, rating, reading purpose, and curated collections, plus personalized based on your selected interests.',
  },
  {
    q: 'Will AI recommendations be available?',
    a: 'The app currently includes a clearly labeled AI Assistant Preview (Demo Mode) using local rule-based logic, structured cleanly for future backend LLM integration.',
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      <PublicHeader />
      <HeroSection />

      {/* Reading Motivation */}
      <section style={{ padding: '64px 0' }}>
        <div className="public-container">
          <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 38px' }}>
            <span className="badge badge-purple">Why Reading Matters</span>
            <h2 style={{ fontSize: '2rem', marginTop: 10 }}>
              Reading is not only about finishing books.
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
              It is about discovering knowledge, developing new perspectives, and becoming a better version of yourself.
            </p>
          </div>

          <div className="cards-grid-3">
            {BENEFITS.map((b) => {
              const Icon = b.Icon;
              return (
                <div key={b.title} className="card card-interactive">
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--primary-soft)', color: 'var(--primary)', marginBottom: 12 }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.06rem', marginBottom: 6 }}>{b.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How BookVerse Works */}
      <section style={{ padding: '56px 0', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="public-container">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 36px' }}>
            <span className="badge badge-blue">How BookVerse Works</span>
            <h2 style={{ fontSize: '1.9rem', marginTop: 10 }}>Four Simple Steps to a Lifelong Habit</h2>
          </div>

          <div className="cards-grid-4">
            {STEPS.map((st) => (
              <div key={st.num} className="card" style={{ background: 'var(--bg-app)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                  {st.num}
                </div>
                <h3 style={{ fontSize: '1rem', marginTop: 8, marginBottom: 6 }}>{st.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section style={{ padding: '64px 0' }}>
        <div className="public-container">
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 38px' }}>
            <span className="badge badge-purple">Complete Platform</span>
            <h2 style={{ fontSize: '1.95rem', marginTop: 10 }}>Everything You Need to Read &amp; Remember</h2>
          </div>

          <div className="cards-grid-3">
            {FEATURES.map((f) => {
              const Icon = f.Icon;
              return (
                <div key={f.title} className="card card-interactive" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.98rem', marginBottom: 4 }}>{f.title}</h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reading Inspiration (Illustrative Scenarios) */}
      <section style={{ padding: '56px 0', background: 'var(--primary-soft)' }}>
        <div className="public-container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 32px' }}>
            <span className="badge badge-gold">Reading Inspiration • Sample Scenarios</span>
            <h2 style={{ fontSize: '1.85rem', marginTop: 10 }}>Built for Every Type of Reader</h2>
          </div>

          <div className="cards-grid-3">
            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 6 }}>College &amp; Exam Learners</div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                &ldquo;Pairing 20-minute reading sessions with Knowledge Vault cards helps me turn textbook and non-fiction chapters into ideas I actually remember.&rdquo;
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 10, fontWeight: 600 }}>
                Illustrative Student Scenario
              </div>
            </div>
            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Busy Professionals</div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                &ldquo;Even 15 minutes before bed keeps my momentum alive without feeling pressured by rigid schedules.&rdquo;
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 10, fontWeight: 600 }}>
                Illustrative Career Reader Scenario
              </div>
            </div>
            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Returning Beginners</div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                &ldquo;Short beginner-friendly picks and positive challenges helped me finish my first two books after years away from reading.&rdquo;
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 10, fontWeight: 600 }}>
                Illustrative Beginner Scenario
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section style={{ padding: '64px 0' }}>
        <div className="public-container">
          <div className="page-header">
            <div>
              <h2 style={{ fontSize: '1.85rem' }}>Featured Books to Explore</h2>
              <p className="page-subtitle">Curated sample catalog across personal development, psychology, science, and fiction.</p>
            </div>
            <Link to="/explore" className="btn btn-primary">
              Browse Full Catalog
            </Link>
          </div>

          <div className="cards-grid-3">
            {BOOK_CATALOG.slice(0, 6).map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '56px 0', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)' }}>
        <div className="public-container" style={{ maxWidth: 820 }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span className="badge badge-purple">FAQ</span>
            <h2 style={{ fontSize: '1.85rem', marginTop: 8 }}>Frequently Asked Questions</h2>
          </div>

          <div className="list-stack">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="card" style={{ padding: '14px 18px' }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.96rem',
                    }}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && (
                    <p style={{ marginTop: 10, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
