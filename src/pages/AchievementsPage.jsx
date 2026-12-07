import React from 'react';
import {
  Award,
  BookPlus,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Feather,
  Flame,
  Layers,
  Lightbulb,
  Lock,
  Sparkles,
  Star,
  Sunrise,
  Trophy,
} from 'lucide-react';
import { READER_LEVELS, XP_RULES } from '../data/achievements';
import { useAchievements } from '../hooks/useAchievements';
import { formatReadableDate } from '../utils/dateUtils';
import { clampPercent } from '../utils/progressUtils';
import ProgressBar from '../components/common/ProgressBar';

const BADGE_ICONS = {
  BookPlus,
  Clock,
  CheckCircle2,
  Sunrise,
  Compass,
  Sparkles,
  Flame,
  Trophy,
  Lightbulb,
  Feather,
  Star,
  Award,
  Layers,
  CalendarCheck,
};

export default function AchievementsPage() {
  const { items, unlockedCount, totalCount, levelInfo } = useAchievements();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Achievements &amp; Reading Rewards</h1>
          <p className="page-subtitle">
            Earn balanced XP and unlock reader milestones automatically as you read, reflect, and grow.
          </p>
        </div>
        <span className="badge badge-purple" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
          <Trophy size={16} /> {unlockedCount} / {totalCount} Unlocked
        </span>
      </div>

      {/* Level & XP Overview */}
      <div className="cards-grid-2" style={{ marginBottom: 22 }}>
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--indigo) 100%)',
            color: '#ffffff',
            border: 'none',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              Level {levelInfo.current.level}
            </span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{levelInfo.xp} XP</span>
          </div>
          <h2 style={{ color: '#ffffff', fontSize: '1.55rem', marginTop: 10 }}>{levelInfo.current.name}</h2>
          <p style={{ opacity: 0.88, fontSize: '0.86rem', marginTop: 4, marginBottom: 14 }}>
            {levelInfo.next
              ? `${levelInfo.xpToNext} XP to reach "${levelInfo.next.name}"`
              : 'You reached the highest Literary Champion tier!'}
          </p>
          <ProgressBar value={levelInfo.progressPct} large color="#F59E0B" />
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 12 }}>Reader Levels &amp; XP Rewards</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
            {READER_LEVELS.map((l) => (
              <span
                key={l.level}
                className={`badge ${levelInfo.xp >= l.minXP ? 'badge-green' : 'badge-muted'}`}
              >
                L{l.level}: {l.name} ({l.minXP}+)
              </span>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>• First book added: +{XP_RULES.ADD_FIRST_BOOK} XP</span>
            <span>• Reading session: +{XP_RULES.COMPLETE_SESSION} XP</span>
            <span>• Save knowledge card: +{XP_RULES.SAVE_KNOWLEDGE} XP</span>
            <span>• Complete reading goal: +{XP_RULES.COMPLETE_GOAL} XP</span>
            <span>• Finish challenge: +{XP_RULES.FINISH_CHALLENGE} XP</span>
            <span>• Finish a book: +{XP_RULES.FINISH_BOOK} XP</span>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="cards-grid-3">
        {items.map((ach) => {
          const Icon = BADGE_ICONS[ach.icon] || Award;
          const pct = clampPercent((ach.current / ach.target) * 100);
          return (
            <div
              key={ach.id}
              className="card card-interactive"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                opacity: ach.unlocked ? 1 : 0.8,
                borderColor: ach.unlocked ? 'rgba(var(--primary-rgb), 0.45)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div
                  className="stat-icon"
                  style={{
                    background: ach.unlocked ? 'var(--primary-soft)' : 'var(--bg-surface-muted)',
                    color: ach.unlocked ? 'var(--primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon size={22} />
                </div>
                <span className={`badge ${ach.unlocked ? 'badge-green' : 'badge-muted'}`}>
                  {ach.unlocked ? 'Unlocked' : <><Lock size={11} /> Locked</>}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '1.02rem' }}>{ach.name}</h3>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 4 }}>{ach.description}</p>
              </div>

              <div style={{ marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: 5 }}>
                  <span>{ach.condition}</span>
                  <span>
                    {ach.current} / {ach.target}
                  </span>
                </div>
                <ProgressBar value={pct} />
                {ach.unlocked && ach.unlockedAt && (
                  <div style={{ fontSize: '0.74rem', color: 'var(--success)', fontWeight: 600, marginTop: 7 }}>
                    Earned on {formatReadableDate(ach.unlockedAt.slice(0, 10))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
