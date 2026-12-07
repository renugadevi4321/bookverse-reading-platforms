import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, CheckCircle2, Flame, Lightbulb, Target, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NOTIF_META = {
  reminder: { Icon: Bell, color: 'var(--primary)', bg: 'var(--primary-soft)' },
  streak: { Icon: Flame, color: 'var(--warning)', bg: 'var(--warning-soft)' },
  knowledge: { Icon: Lightbulb, color: 'var(--gold)', bg: 'var(--gold-soft)' },
  goal: { Icon: Target, color: 'var(--success)', bg: 'var(--success-soft)' },
};

export default function NotificationPanel() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    addToast,
  } = useApp();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const enableBrowserAlerts = async () => {
    if (typeof Notification === 'undefined') {
      addToast('Browser notifications are unavailable here.', 'warning');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      addToast('Browser reminders enabled while BookVerse is open.', 'success');
    } else {
      addToast('In-app reminders remain active without browser permission.', 'info');
    }
  };

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="icon-circle-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unread} unread)`}
      >
        <Bell size={18} />
        {unread > 0 && <span className="notif-count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="dropdown-panel" role="region" aria-label="Notifications panel">
          <div
            style={{
              padding: '13px 16px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <strong style={{ fontSize: '0.94rem' }}>Notifications</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: 8 }}>
                {unread} unread
              </span>
            </div>
            {notifications.length > 0 && (
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={markAllNotificationsRead}>
                  <CheckCheck size={14} /> Read all
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={clearNotifications}
                  aria-label="Clear all notifications"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>

          <div style={{ maxHeight: 320, overflowY: 'auto', padding: 8 }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '26px 14px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <CheckCircle2 size={28} color="var(--success)" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>All caught up!</div>
                <div style={{ fontSize: '0.8rem', marginTop: 2 }}>No new reminders right now.</div>
              </div>
            ) : (
              notifications.map((n) => {
                const cfg = NOTIF_META[n.type] || NOTIF_META.reminder;
                const Icon = cfg.Icon;
                return (
                  <div
                    key={n.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      markNotificationRead(n.id);
                      setOpen(false);
                      navigate(n.route);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        markNotificationRead(n.id);
                        setOpen(false);
                        navigate(n.route);
                      }
                    }}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: 10,
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: n.read ? 'transparent' : 'var(--bg-surface-muted)',
                      marginBottom: 4,
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: cfg.bg,
                        color: cfg.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={16} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: n.read ? 500 : 700 }}>{n.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {n.message}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {typeof Notification !== 'undefined' && Notification.permission !== 'granted' && (
            <div
              style={{
                padding: '9px 14px',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Optional browser reminders while open
              </span>
              <button type="button" className="btn btn-soft btn-sm" onClick={enableBrowserAlerts}>
                Enable
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
