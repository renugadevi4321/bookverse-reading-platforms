import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookCheck,
  BookOpen,
  Clock,
  Flame,
  Info,
  Layers,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import {
  buildRuleBasedInsights,
  getFilteredAnalyticsSeries,
  getGenreDistribution,
  getMetricsSnapshot,
} from '../services/analyticsService';
import { formatMinutes } from '../utils/formatUtils';
import EmptyState from '../components/common/EmptyState';

const PIE_COLORS = ['#7C3AED', '#4338CA', '#2563EB', '#16A34A', '#F59E0B', '#EA580C', '#DB2777'];

const TIMEFRAMES = [
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
];

export default function AnalyticsPage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState('week');

  const metrics = useMemo(() => getMetricsSnapshot(state), [state]);
  const series = useMemo(() => getFilteredAnalyticsSeries(state, timeframe), [state, timeframe]);
  const genreDist = useMemo(() => getGenreDistribution(state), [state]);
  const insights = useMemo(() => buildRuleBasedInsights(state), [state]);

  const hasSessions = series.some((d) => d.minutes > 0 || d.pages > 0);
  const tooltipStyle = {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    borderRadius: 12,
    color: 'var(--text-main)',
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Personal Reading Analytics</h1>
          <p className="page-subtitle">
            Every metric and chart is calculated live from your saved books and reading sessions.
          </p>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Analytics time filter">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.key}
              type="button"
              role="tab"
              aria-selected={timeframe === tf.key}
              className={`filter-tab ${timeframe === tf.key ? 'active' : ''}`}
              onClick={() => setTimeframe(tf.key)}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Books Added / Finished</span>
            <BookCheck size={18} color="var(--success)" />
          </div>
          <div className="stat-value" style={{ marginTop: 8 }}>
            {metrics.libraryCount} / {metrics.finishedBooksCount}
          </div>
          <div className="stat-sub">{metrics.finishedThisMonth} finished this month</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Total Reading Time</span>
            <Clock size={18} color="var(--primary)" />
          </div>
          <div className="stat-value" style={{ marginTop: 8 }}>{formatMinutes(metrics.totalMinutes)}</div>
          <div className="stat-sub">
            {metrics.sessionCount} sessions • Avg {metrics.avgSessionMinutes}m
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Total Pages Read</span>
            <Layers size={18} color="var(--info)" />
          </div>
          <div className="stat-value" style={{ marginTop: 8 }}>{metrics.totalPagesRead}</div>
          <div className="stat-sub">{metrics.weekPages} pages this week</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Current / Longest Streak</span>
            <Flame size={18} color="var(--gold)" />
          </div>
          <div className="stat-value" style={{ marginTop: 8 }}>
            {metrics.currentStreak}d / {metrics.longestStreak}d
          </div>
          <div className="stat-sub">Consistent daily habit</div>
        </div>
      </div>

      {/* Rule-Based Summary Insights */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ marginBottom: 10 }}>
          <h2 className="card-title">
            <Info size={18} color="var(--info)" /> Reading Pattern Summary (Calculated Locally)
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {insights.map((msg, i) => (
            <div
              key={i}
              style={{
                padding: '9px 13px',
                borderRadius: 10,
                background: 'var(--bg-surface-muted)',
                fontSize: '0.86rem',
                color: 'var(--text-main)',
              }}
            >
              {msg}
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Reading Time Chart */}
        <div className="card col-span-8">
          <div className="card-header">
            <h2 className="card-title">
              <BarChart3 size={18} color="var(--primary)" /> Reading Minutes ({TIMEFRAMES.find((t) => t.key === timeframe)?.label})
            </h2>
          </div>
          {!hasSessions ? (
            <EmptyState
              icon={Timer}
              title="No reading activity in this period"
              description="Log a reading session in Reading Tracker to see your minutes and pages trend."
              actionLabel="Go to Reading Tracker"
              onAction={() => navigate('/reading-tracker')}
            />
          ) : (
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} unit="m" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="minutes" name="Minutes" fill="var(--primary)" radius={[7, 7, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Genre Distribution */}
        <div className="card col-span-4">
          <div className="card-header">
            <h2 className="card-title">
              <BookOpen size={18} color="var(--gold)" /> Genre Distribution
            </h2>
          </div>
          {genreDist.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No books in library yet"
              description="Add books to My Library to view your genre balance."
              actionLabel="Discover Books"
              onAction={() => navigate('/explore')}
            />
          ) : (
            <>
              <div style={{ width: '100%', height: 190 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={genreDist} dataKey="count" nameKey="genre" innerRadius={44} outerRadius={76} paddingAngle={3}>
                      {genreDist.map((entry, idx) => (
                        <Cell key={entry.genre} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {genreDist.map((g, idx) => (
                  <span key={g.genre} className="badge badge-muted">
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: PIE_COLORS[idx % PIE_COLORS.length],
                      }}
                    />
                    {g.genre} ({g.count})
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Pages Over Time */}
        <div className="card col-span-12">
          <div className="card-header">
            <h2 className="card-title">Pages Read Over Time</h2>
          </div>
          {!hasSessions ? (
            <EmptyState
              icon={Layers}
              title="No page logs recorded yet"
              description="Log starting and ending pages in Reading Tracker to chart your pace."
            />
          ) : (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="pages" name="Pages Read" stroke="#16A34A" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
