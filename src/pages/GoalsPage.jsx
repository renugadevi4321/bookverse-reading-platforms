import React, { useMemo, useState } from 'react';
import { CheckCircle2, Edit2, Pause, Play, Plus, Target, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext';
import { evaluateGoalProgress, getGoalUnit, GOAL_TYPES } from '../services/goalService';
import { addDaysISO, getDaysDifference, getTodayISO } from '../utils/dateUtils';
import { validateGoalInput } from '../utils/validationUtils';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';

export default function GoalsPage() {
  const { state, addGoal, updateGoal, deleteGoal } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    type: GOAL_TYPES[0].type,
    metric: GOAL_TYPES[0].defaultMetric,
    target: 30,
    startDate: getTodayISO(),
    endDate: addDaysISO(getTodayISO(), 30),
    preferredTime: '20:00',
    description: '',
  });
  const [errors, setErrors] = useState({});

  const evaluatedGoals = useMemo(
    () =>
      (state.goals || []).map((g) => ({
        goal: g,
        evalRes: evaluateGoalProgress(g, state),
        unit: getGoalUnit(g),
      })),
    [state]
  );

  const activeGoals = evaluatedGoals.filter(
    ({ goal, evalRes }) => goal.status !== 'Cancelled' && !evalRes.completed
  );
  const completedGoals = evaluatedGoals.filter(({ evalRes }) => evalRes.completed);

  const chartData = evaluatedGoals.map(({ goal, evalRes }) => ({
    name: goal.title.length > 16 ? `${goal.title.slice(0, 15)}…` : goal.title,
    progress: evalRes.pct,
  }));

  const openModal = (goal = null) => {
    if (goal) {
      setEditingGoal(goal);
      setForm({
        title: goal.title,
        type: goal.type,
        metric: goal.metric,
        target: goal.target,
        startDate: goal.startDate,
        endDate: goal.endDate,
        preferredTime: goal.preferredTime || '20:00',
        description: goal.description || '',
      });
    } else {
      setEditingGoal(null);
      setForm({
        title: '',
        type: GOAL_TYPES[0].type,
        metric: GOAL_TYPES[0].defaultMetric,
        target: 30,
        startDate: getTodayISO(),
        endDate: addDaysISO(getTodayISO(), 30),
        preferredTime: '20:00',
        description: '',
      });
    }
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateGoalInput(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (editingGoal) {
      updateGoal(editingGoal.id, form);
    } else {
      addGoal(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reading Goals</h1>
          <p className="page-subtitle">
            Set encouraging, realistic goals. Progress updates automatically from your reading sessions and finished books (+25 XP per completed goal).
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={17} /> Create Reading Goal
          </button>
        </div>
      </div>

      {/* Summary & Chart */}
      {evaluatedGoals.length > 0 && (
        <div className="cards-grid-2" style={{ marginBottom: 22 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
            <h2 className="card-title">Goal Overview</h2>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1, padding: 14, borderRadius: 12, background: 'var(--primary-soft)' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                  {activeGoals.length}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Active Goals</div>
              </div>
              <div style={{ flex: 1, padding: 14, borderRadius: 12, background: 'var(--success-soft)' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>
                  {completedGoals.length}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Completed Goals</div>
              </div>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Take your time—missed targets never carry penalties. Adjust goals whenever life gets busy.
            </p>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 10 }}>Goal Completion Progress (%)</h2>
            <div style={{ width: '100%', height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 10,
                    }}
                  />
                  <Bar dataKey="progress" fill="var(--primary)" radius={[7, 7, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {evaluatedGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No reading goals created yet"
          description="Set a gentle daily, weekly, or monthly reading goal to stay inspired."
          actionLabel="Create Reading Goal"
          onAction={() => openModal()}
        />
      ) : (
        <div className="cards-grid-2">
          {evaluatedGoals.map(({ goal, evalRes, unit }) => {
            const daysLeft = Math.max(0, getDaysDifference(getTodayISO(), goal.endDate));
            return (
              <div key={goal.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-purple">{goal.type}</span>
                      {evalRes.completed ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={12} /> Achieved
                        </span>
                      ) : (
                        <span className="badge badge-muted">{goal.status}</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.08rem', marginTop: 6 }}>{goal.title}</h3>
                  </div>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="btn-ghost" onClick={() => openModal(goal)} aria-label="Edit goal">
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteTarget(goal)}
                      aria-label="Delete goal"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{goal.description}</p>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 5 }}>
                    <span>
                      <strong>{evalRes.current}</strong> / {evalRes.target} {unit}
                    </span>
                    <strong style={{ color: 'var(--primary)' }}>{evalRes.pct}%</strong>
                  </div>
                  <ProgressBar value={evalRes.pct} large />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)', flexWrap: 'wrap', gap: 8 }}>
                  <span>
                    {evalRes.completed
                      ? 'Target reached!'
                      : `${evalRes.remaining} ${unit} remaining • ${daysLeft}d left`}
                  </span>
                  {!evalRes.completed && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        updateGoal(goal.id, {
                          status: goal.status === 'Paused' ? 'Active' : 'Paused',
                        })
                      }
                    >
                      {goal.status === 'Paused' ? (
                        <>
                          <Play size={13} /> Resume
                        </>
                      ) : (
                        <>
                          <Pause size={13} /> Pause
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Goal Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Reading Goal' : 'Create Reading Goal'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="goal-form" className="btn btn-primary">
              {editingGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </>
        }
      >
        <form id="goal-form" onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="form-group form-full">
            <label className="form-label">Goal Name *</label>
            <input
              className="form-control"
              placeholder="e.g., Read 20 Minutes Before Bed"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Goal Type</label>
            <select
              className="form-control"
              value={form.type}
              onChange={(e) => {
                const chosen = GOAL_TYPES.find((g) => g.type === e.target.value) || GOAL_TYPES[0];
                setForm({ ...form, type: chosen.type, metric: chosen.defaultMetric });
              }}
            >
              {GOAL_TYPES.map((g) => (
                <option key={g.type} value={g.type}>{g.type}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Target Value *</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
            />
            {errors.target && <span className="form-error">{errors.target}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Start Date *</label>
            <input
              type="date"
              className="form-control"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date *</label>
            <input
              type="date"
              className="form-control"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
            {errors.endDate && <span className="form-error">{errors.endDate}</span>}
          </div>

          <div className="form-group form-full">
            <label className="form-label">Preferred Reading Time</label>
            <input
              type="time"
              className="form-control"
              value={form.preferredTime}
              onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteGoal(deleteTarget.id);
        }}
        title="Delete Goal"
        message={`Delete reading goal "${deleteTarget?.title}"?`}
        confirmLabel="Delete Goal"
      />
    </div>
  );
}
