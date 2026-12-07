import React, { useRef, useState } from 'react';
import { Bell, Download, Palette, RotateCcw, Save, Trash2, Upload, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateImportedBackup } from '../services/storageService';
import ConfirmationDialog from '../components/common/ConfirmationDialog';

const ACCENT_OPTIONS = [
  { hex: '#7C3AED', label: 'Royal Purple' },
  { hex: '#4338CA', label: 'Deep Indigo' },
  { hex: '#2563EB', label: 'Cobalt Blue' },
  { hex: '#0D9488', label: 'Teal' },
  { hex: '#DB2777', label: 'Berry Rose' },
];

export default function SettingsPage() {
  const {
    state,
    updateUser,
    updateSettings,
    importBackupData,
    resetDemoData,
    clearAllLocalData,
    addToast,
  } = useApp();

  const [userForm, setUserForm] = useState({ ...state.user });
  const [prefForm, setPrefForm] = useState({ ...state.settings });
  const [confirmMode, setConfirmMode] = useState(null); // reset | clear
  const fileRef = useRef(null);

  const handleSaveAll = (e) => {
    e.preventDefault();
    if (!userForm.name.trim()) {
      addToast('Display name cannot be empty.', 'error');
      return;
    }
    updateUser(userForm);
    updateSettings({
      ...prefForm,
      dailyMinutesGoal: Math.max(5, Number(prefForm.dailyMinutesGoal) || 30),
      dailyPagesGoal: Math.max(1, Number(prefForm.dailyPagesGoal) || 15),
      weeklySessionsGoal: Math.max(1, Number(prefForm.weeklySessionsGoal) || 5),
      monthlyBooksGoal: Math.max(1, Number(prefForm.monthlyBooksGoal) || 2),
      preferredDurationMinutes: Math.max(5, Number(prefForm.preferredDurationMinutes) || 25),
    });
    addToast('BookVerse settings saved!', 'success');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported BookVerse data backup!', 'success');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const res = validateImportedBackup(parsed);
        if (!res.valid) {
          addToast(res.error, 'error');
          return;
        }
        importBackupData(res.data);
        setUserForm({ ...res.data.user });
        setPrefForm({ ...res.data.settings });
      } catch {
        addToast('Could not parse JSON file. Please upload a valid BookVerse export.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your reader preferences, appearance, reminders, and local JSON backups.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveAll} className="dashboard-grid">
        {/* Account & Reading Preferences */}
        <div className="card col-span-6">
          <div className="card-header">
            <h2 className="card-title">
              <User size={18} color="var(--primary)" /> Account &amp; Reading Preferences
            </h2>
          </div>

          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">Display Name *</label>
              <input
                className="form-control"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Short Bio</label>
              <textarea
                rows={2}
                className="form-control"
                value={userForm.bio}
                onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Daily Reading Goal (mins)</label>
              <input
                type="number"
                min="5"
                className="form-control"
                value={prefForm.dailyMinutesGoal}
                onChange={(e) => setPrefForm({ ...prefForm, dailyMinutesGoal: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Monthly Book Goal</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={prefForm.monthlyBooksGoal}
                onChange={(e) => setPrefForm({ ...prefForm, monthlyBooksGoal: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Reading Time</label>
              <input
                type="time"
                className="form-control"
                value={prefForm.preferredReadingTime}
                onChange={(e) => setPrefForm({ ...prefForm, preferredReadingTime: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Session Duration (mins)</label>
              <input
                type="number"
                min="5"
                className="form-control"
                value={prefForm.preferredDurationMinutes}
                onChange={(e) => setPrefForm({ ...prefForm, preferredDurationMinutes: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Appearance & Notifications */}
        <div className="col-span-6" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Palette size={18} color="var(--primary)" /> Appearance
              </h2>
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Theme Mode</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['light', 'dark'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`filter-tab ${state.settings?.themeMode === mode ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize' }}
                    onClick={() => {
                      setPrefForm({ ...prefForm, themeMode: mode });
                      updateSettings({ themeMode: mode });
                    }}
                  >
                    {mode} Mode
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Layout Density</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['comfortable', 'compact'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`filter-tab ${state.settings?.density === d ? 'active' : ''}`}
                    style={{ textTransform: 'capitalize' }}
                    onClick={() => {
                      setPrefForm({ ...prefForm, density: d });
                      updateSettings({ density: d });
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Accent Color</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {ACCENT_OPTIONS.map((c) => {
                  const active = state.settings?.accentColor === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.label}
                      aria-label={`Select ${c.label}`}
                      onClick={() => {
                        setPrefForm({ ...prefForm, accentColor: c.hex });
                        updateSettings({ accentColor: c.hex });
                      }}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: c.hex,
                        border: active ? '3px solid var(--text-main)' : '2px solid transparent',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Bell size={18} color="var(--gold)" /> Notification Preferences
              </h2>
            </div>
            <div className="list-stack" style={{ gap: 8 }}>
              {[
                { key: 'dailyReminder', label: 'Daily Reading Reminders' },
                { key: 'achievements', label: 'Achievement Unlock Alerts' },
                { key: 'goals', label: 'Goal Completion Alerts' },
                { key: 'knowledgeReview', label: 'Knowledge Vault Review Reminders' },
              ].map((item) => (
                <label
                  key={item.key}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.88rem', cursor: 'pointer' }}
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={prefForm.notifications?.[item.key] !== false}
                    onChange={(e) =>
                      setPrefForm({
                        ...prefForm,
                        notifications: { ...prefForm.notifications, [item.key]: e.target.checked },
                      })
                    }
                    style={{ width: 17, height: 17, accentColor: 'var(--primary)' }}
                  />
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            <Save size={18} /> Save Preferences
          </button>
        </div>

        {/* Privacy & Data Management */}
        <div className="card col-span-12">
          <div className="card-header">
            <h2 className="card-title">Privacy &amp; Local Data</h2>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Your library, sessions, goals, journal, and knowledge cards live locally in browser localStorage. This frontend demo is not synced to an external server or protected by server-side authentication.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={16} /> Export Application Data (JSON)
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleImport}
            />
            <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Import Application Data
            </button>

            <button type="button" className="btn btn-soft" onClick={() => setConfirmMode('reset')}>
              <RotateCcw size={16} /> Reset Demo Data
            </button>

            <button type="button" className="btn btn-danger" onClick={() => setConfirmMode('clear')}>
              <Trash2 size={16} /> Clear Local Application Data
            </button>
          </div>
        </div>
      </form>

      <ConfirmationDialog
        isOpen={confirmMode === 'reset'}
        onClose={() => setConfirmMode(null)}
        onConfirm={() => {
          resetDemoData();
        }}
        title="Reset Demo Data"
        message="Restore the default BookVerse demo catalog, library, sessions, journal entries, and knowledge cards?"
        confirmLabel="Reset Demo Data"
        danger={false}
      />

      <ConfirmationDialog
        isOpen={confirmMode === 'clear'}
        onClose={() => setConfirmMode(null)}
        onConfirm={() => {
          clearAllLocalData();
        }}
        title="Clear All Local Data"
        message="This will erase your current library, sessions, goals, journal entries, knowledge cards, reviews, and XP from localStorage so you can start completely blank."
        confirmLabel="Clear Everything"
        danger
      />
    </div>
  );
}
