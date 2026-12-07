import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  Calendar as CalendarIcon,
  Clock,
  Compass,
  Feather,
  Flame,
  Plus,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext';
import { useAchievements } from '../hooks/useAchievements';
import { getMetricsSnapshot, getWeeklyReadingSeries } from '../services/analyticsService';
import { getBookById, getRecommendedBooks } from '../services/bookService';
import { evaluateChallengeProgress } from '../services/challengeService';
import { formatReadableDate, getTodayISO, toLocalISODate } from '../utils/dateUtils';
import { formatMinutes } from '../utils/formatUtils';
import { clampPercent } from '../utils/progressUtils';
import BookCard from '../components/books/BookCard';
import BookCover from '../components/common/BookCover';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import ProgressRing from '../components/common/ProgressRing';

const DAILY_QUOTES = [
  'Reading is not only about finishing books. It is about discovering knowledge and becoming your best self.',
  'Ten quiet pages today build a wiser perspective tomorrow.',
  'Every chapter you read is a conversation with a thoughtful mind.',
  'Consistency beats speed—enjoy every page at your own pace.',
];

export default function DashboardPage() {
  const { state, updateLibraryEntry, addToast } = useApp();
  const { items: achItems, unlockedCount } = useAchievements();
  const navigate = useNavigate();

  const metrics = useMemo(() => getMetricsSnapshot(state), [state]);
  const weeklySeries = useMemo(() => getWeeklyReadingSeries(state), [state]);
  const recommended = useMemo(() => getRecommendedBooks(state, 3), [state]);

  const currentReadingEntry = useMemo(
    () =>
      (state.library || []).find((e) => e.status === 'Currently Reading') ||
      (state.library || [])[0] ||
      null,
    [state.library]
  );
  const currentBook = currentReadingEntry
    ? getBookById(currentReadingEntry.bookId, state.customBooks)
    : null;

  const [quickPage, setQuickPage] = useState('');
  const [selectedCalDate, setSelectedCalDate] = useState(getTodayISO());

  const dailyGoalMins = Number(state.settings?.dailyMinutesGoal) || 30;
  const dailyProgressPct = clampPercent((metrics.todayMinutes / dailyGoalMins) * 100);
  const remainingDailyMins = Math.max(0, dailyGoalMins - metrics.todayMinutes);

  const monthlyBooksGoal = Number(state.settings?.monthlyBooksGoal) || 2;
  const monthlyGoalPct = clampPercent((metrics.finishedThisMonth / monthlyBooksGoal) * 100);

  const activeChallenges = (state.challenges || []).filter((c) => c.joined).slice(0, 3);
  const recentJournal = (state.journalEntries || []).slice(0, 2);

  // Compact 14-day calendar strip
  const calendarDays = useMemo(() => {
    const today = new Date();
    const sessionDates = new Set((state.readingSessions || []).map((s) => s.date));
    const list = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = toLocalISODate(d);
      list.push({
        iso,
        dayNum: d.getDate(),
        weekday: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        hasSession: sessionDates.has(iso),
      });
    }
    return list;
  }, [state.readingSessions]);

  const selectedDateSessions = useMemo(
    () => (state.readingSessions || []).filter((s) => s.date === selectedCalDate),
    [state.readingSessions, selectedCalDate]
  );

  const handleQuickPageSave = (e) => {
    e.preventDefault();
    if (!currentReadingEntry || !currentBook) return;
    const val = Number(quickPage);
    const total = currentBook.pageCount || 250;
    if (Number.isNaN(val) || val < 0 || val > total) {
      addToast(`Enter a valid page number between 0 and ${total}.`, 'error');
      return;
    }
    updateLibraryEntry(currentReadingEntry.id, { currentPage: val });
    setQuickPage('');
  };

  const quote = DAILY_QUOTES[new Date().getDate() % DAILY_QUOTES.length];

  return (
    <div className="animate-fade-in">
      {/* Welcome Banner */}
      <section className="hero-banner">
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div
              className="avatar-circle"
              style={{
                width: 48,
                height: 48,
                fontSize: '1.4rem',
                background: 'rgba(255,255,255,0.2)',
                border: '2px solid rgba(255,255,255,0.35)',
              }}
            >
              {state.user?.avatar || '📚'}
            </div>
            <div>
              <h1 style={{ fontSize: '1.65rem' }}>Welcome back, {state.user?.name || 'Reader'}!</h1>
              <p style={{ opacity: 0.9, fontSize: '0.94rem' }}>
                Keep reading, keep learning, keep growing.
              </p>
            </div>
          </div>

          <p
            style={{
              marginTop: 10,
              fontSize: '0.88rem',
              fontStyle: 'italic',
              opacity: 0.9,
              maxWidth: 580,
            }}
          >
            &ldquo;{quote}&rdquo;
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '6px 12px' }}>
              <Flame size={14} color="#FDE047" /> {metrics.currentStreak} Day Streak
            </span>
            <Link to="/explore" className="btn btn-sm" style={{ background: '#ffffff', color: '#4C1D95' }}>
              <Compass size={15} /> Explore Books
            </Link>
            <Link to="/reading-tracker" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}>
              <Timer size={15} /> Start Reading
            </Link>
          </div>
        </div>

        {/* Mini literary illustration */}
        <svg width="136" height="112" viewBox="0 0 136 112" aria-hidden="true">
          <rect x="18" y="34" width="38" height="54" rx="6" fill="rgba(255,255,255,0.22)" transform="rotate(-10 37 61)" />
          <rect x="48" y="24" width="42" height="58" rx="6" fill="rgba(255,255,255,0.32)" />
          <rect x="82" y="36" width="36" height="52" rx="6" fill="rgba(245, 158, 11, 0.78)" transform="rotate(11 100 62)" />
          <circle cx="110" cy="18" r="6" fill="#FDE047" />
        </svg>
      </section>

      {/* 4 Stat Cards */}
      <section className="stats-grid">
        <button type="button" className="stat-card" onClick={() => navigate('/library')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-label">Books Read</div>
              <div className="stat-value" style={{ marginTop: 6 }}>{metrics.finishedBooksCount}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <BookCheck size={22} />
            </div>
          </div>
          <div className="stat-sub">{metrics.libraryCount} total books in library</div>
        </button>

        <button type="button" className="stat-card" onClick={() => navigate('/reading-tracker')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-label">Reading Time</div>
              <div className="stat-value" style={{ marginTop: 6 }}>{formatMinutes(metrics.totalMinutes)}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <Clock size={22} />
            </div>
          </div>
          <div className="stat-sub">{metrics.totalPagesRead} pages recorded</div>
        </button>

        <button type="button" className="stat-card" onClick={() => navigate('/goals')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-label">Monthly Book Goal</div>
              <div className="stat-value" style={{ marginTop: 6 }}>{monthlyGoalPct}%</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
              <Target size={22} />
            </div>
          </div>
          <ProgressBar value={monthlyGoalPct} />
          <div className="stat-sub">
            {metrics.finishedThisMonth} / {monthlyBooksGoal} books this month
          </div>
        </button>

        <button type="button" className="stat-card" onClick={() => navigate('/analytics')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-label">Reading Streak</div>
              <div className="stat-value" style={{ marginTop: 6 }}>{metrics.currentStreak}d</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
              <Flame size={22} />
            </div>
          </div>
          <div className="stat-sub">Best streak: {metrics.longestStreak} days</div>
        </button>
      </section>

      <div className="dashboard-grid">
        {/* Current Reading Section */}
        <div className="card col-span-7">
          <div className="card-header">
            <h2 className="card-title">
              <BookOpen size={18} color="var(--primary)" /> Currently Reading
            </h2>
            <Link to="/library" className="btn btn-soft btn-sm">
              My Library <ArrowRight size={14} />
            </Link>
          </div>

          {!currentReadingEntry || !currentBook ? (
            <EmptyState
              icon={BookOpen}
              title="No active book yet"
              description="Pick a book from Discover Books or add one manually to start tracking your pages."
              actionLabel="Discover Books"
              onAction={() => navigate('/explore')}
            />
          ) : (
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
              <Link to={`/book/${currentBook.id}`}>
                <BookCover book={currentBook} width={104} height={150} />
              </Link>
              <div style={{ flex: 1, minWidth: 220 }}>
                <span className="badge badge-purple">{currentBook.genre}</span>
                <h3 style={{ fontSize: '1.18rem', marginTop: 6 }}>{currentBook.title}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {currentBook.author}
                  {currentReadingEntry.lastReadDate
                    ? ` • Last read ${formatReadableDate(currentReadingEntry.lastReadDate)}`
                    : ''}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6 }}>
                  <span>
                    Page <strong>{currentReadingEntry.currentPage}</strong> of {currentBook.pageCount}
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>{currentReadingEntry.progress}%</strong>
                </div>
                <ProgressBar value={currentReadingEntry.progress} large />

                <form onSubmit={handleQuickPageSave} style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    min="0"
                    max={currentBook.pageCount}
                    className="form-control"
                    placeholder={`Page (0–${currentBook.pageCount})`}
                    aria-label="Update current page"
                    value={quickPage}
                    onChange={(e) => setQuickPage(e.target.value)}
                    style={{ width: 145, padding: '7px 10px' }}
                  />
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Update Page
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/reading-tracker?bookId=${currentBook.id}`)}
                  >
                    Continue Reading
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Daily Reading Goal */}
        <div className="card col-span-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-header">
            <h2 className="card-title">
              <Target size={18} color="var(--info)" /> Daily Reading Goal
            </h2>
            <Link to="/goals" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
              Manage
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
            <ProgressRing
              size={132}
              strokeWidth={11}
              progress={dailyProgressPct}
              label={`${dailyProgressPct}%`}
              sublabel={`${metrics.todayMinutes}m / ${dailyGoalMins}m`}
            />
            <div style={{ flex: 1, minWidth: 165 }}>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {remainingDailyMins === 0
                  ? 'Daily target complete!'
                  : `${formatMinutes(remainingDailyMins)} remaining today`}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {metrics.todayPages} pages read today. Even 10 quiet minutes keeps your habit alive!
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => navigate('/reading-tracker')}
              >
                <Timer size={14} /> Start Reading
              </button>
            </div>
          </div>
        </div>

        {/* Weekly Reading Progress Chart */}
        <div className="card col-span-8">
          <div className="card-header">
            <h2 className="card-title">Weekly Reading Activity</h2>
            <Link to="/analytics" className="btn btn-soft btn-sm">
              Analytics <ArrowRight size={14} />
            </Link>
          </div>

          {weeklySeries.every((d) => d.minutes === 0) ? (
            <EmptyState
              icon={Timer}
              title="No sessions recorded this week"
              description="Start a reading session in Reading Tracker to watch your weekly progress chart come alive."
              actionLabel="Log Session"
              onAction={() => navigate('/reading-tracker')}
            />
          ) : (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklySeries} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 12,
                      color: 'var(--text-main)',
                    }}
                  />
                  <Bar dataKey="minutes" name="Minutes" fill="var(--primary)" radius={[7, 7, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="pages" name="Pages" fill="var(--gold)" radius={[7, 7, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Compact Reading Calendar */}
        <div className="card col-span-4">
          <div className="card-header">
            <h2 className="card-title">
              <CalendarIcon size={18} color="var(--primary)" /> Reading Calendar
            </h2>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Last 14 days</span>
          </div>

          <div className="mini-calendar-grid">
            {calendarDays.map((d) => (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedCalDate(d.iso)}
                className={`mini-cal-day ${d.hasSession ? 'has-session' : ''} ${
                  selectedCalDate === d.iso ? 'selected' : ''
                }`}
                title={d.iso}
              >
                <div style={{ fontSize: '0.65rem', opacity: 0.75 }}>{d.weekday}</div>
                <div>{d.dayNum}</div>
              </button>
            ))}
          </div>

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
              Activity on {formatReadableDate(selectedCalDate)}
            </div>
            {selectedDateSessions.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                No sessions logged on this date.
              </p>
            ) : (
              <div className="list-stack" style={{ gap: 6 }}>
                {selectedDateSessions.map((s) => {
                  const bk = getBookById(s.bookId, state.customBooks);
                  return (
                    <div key={s.id} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>{bk?.title || 'Book'}</strong> —{' '}
                      {s.duration}m ({s.pagesRead} pages)
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recommended Books */}
        <div className="card col-span-12">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Sparkles size={18} color="var(--primary)" /> Recommended for Your Interests
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Matched locally to your preferred genres: {(state.user?.interests || []).slice(0, 4).join(', ')}
              </p>
            </div>
            <Link to="/explore" className="btn btn-soft btn-sm">
              Discover More <ArrowRight size={14} />
            </Link>
          </div>
          <div className="cards-grid-3">
            {recommended.map((bk) => (
              <BookCard key={bk.id} book={bk} />
            ))}
          </div>
        </div>

        {/* Reading Challenges Preview */}
        <div className="card col-span-4">
          <div className="card-header">
            <h2 className="card-title">
              <Flame size={18} color="var(--warning)" /> Active Challenges
            </h2>
            <Link to="/challenges" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {activeChallenges.length === 0 ? (
            <EmptyState
              icon={Flame}
              title="No active challenges"
              description="Join a fun reading challenge to build momentum."
              actionLabel="Browse Challenges"
              onAction={() => navigate('/challenges')}
            />
          ) : (
            <div className="list-stack">
              {activeChallenges.map((ch) => {
                const res = evaluateChallengeProgress(ch, state);
                return (
                  <div key={ch.id} className="activity-row" style={{ flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.86rem' }}>
                      <strong>{ch.title}</strong>
                      <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{res.pct}%</span>
                    </div>
                    <ProgressBar value={res.pct} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Achievement Preview */}
        <div className="card col-span-4">
          <div className="card-header">
            <h2 className="card-title">
              <Trophy size={18} color="var(--gold)" /> Achievements
            </h2>
            <Link to="/achievements" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
              {unlockedCount} / {achItems.length}
            </Link>
          </div>
          <div className="list-stack">
            {achItems.slice(0, 3).map((ach) => (
              <div key={ach.id} className="activity-row" style={{ padding: '10px 12px', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{ach.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{ach.condition}</div>
                </div>
                <span className={`badge ${ach.unlocked ? 'badge-green' : 'badge-muted'}`}>
                  {ach.unlocked ? 'Unlocked' : `${ach.current}/${ach.target}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Journal Preview */}
        <div className="card col-span-4">
          <div className="card-header">
            <h2 className="card-title">
              <Feather size={18} color="var(--primary)" /> Journal Preview
            </h2>
            <Link to="/journal" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
              Open Journal
            </Link>
          </div>
          {recentJournal.length === 0 ? (
            <EmptyState
              icon={Feather}
              title="No journal notes yet"
              description="Save quotes, reflections, and key takeaways as you read."
              actionLabel="Write Entry"
              onAction={() => navigate('/journal')}
            />
          ) : (
            <div className="list-stack">
              {recentJournal.map((j) => (
                <div key={j.id} className="activity-row" style={{ flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong style={{ fontSize: '0.88rem' }}>{j.title}</strong>
                    <span className="badge badge-purple">{j.category}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {j.content.slice(0, 95)}
                    {j.content.length > 95 ? '…' : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
