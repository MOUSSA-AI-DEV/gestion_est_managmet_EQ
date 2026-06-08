import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, CheckCheck, X, BellOff } from 'lucide-react';
import api from '../api/axios';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const dropdownRef = useRef(null);

  // ─── Fetch notifications ───────────────────────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data ?? res.data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount + every 60 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ─── Mark single as read ───────────────────────────────────────────────────
  const markAsRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  // ─── Mark all as read ─────────────────────────────────────────────────────
  const markAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() }))
      );
    } catch (err) {
      console.error('Failed to mark all as read', err);
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  // ─── Helpers ───────────────────────────────────────────────────────────────
  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return date.toLocaleDateString();
  };

  const getNotificationMessage = (n) => {
    // Laravel notifications store data in the `data` field
    if (n.data?.message) return n.data.message;
    if (n.data?.body) return n.data.body;
    return 'Nouvelle notification';
  };

  const getNotificationTitle = (n) => {
    if (n.data?.title) return n.data.title;
    // Derive from type name e.g. "App\Notifications\ControlDueSoon" → "Control Due Soon"
    if (n.type) {
      return n.type.split('\\').pop().replace(/([A-Z])/g, ' $1').trim();
    }
    return 'Notification';
  };

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {/* ── Bell Button ── */}
      <button
        className="btn"
        onClick={() => { setOpen((o) => !o); if (!open) fetchNotifications(); }}
        style={{
          background: open ? 'rgba(59,130,246,0.15)' : 'transparent',
          color: open ? 'var(--primary-color)' : 'var(--text-secondary)',
          padding: '0.5rem',
          position: 'relative',
          transition: 'all 0.2s',
          borderRadius: '8px',
        }}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            width: unreadCount > 9 ? '18px' : '16px',
            height: '16px',
            borderRadius: '9999px',
            background: 'var(--danger-color)',
            color: 'white',
            fontSize: '0.6rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1,
            animation: 'pulse-badge 2s ease-in-out infinite',
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <div style={{
          position: 'absolute',
          right: 0,
          top: 'calc(100% + 8px)',
          width: '360px',
          maxHeight: '480px',
          background: 'var(--surface-color)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 9999,
          animation: 'dropdown-in 0.2s ease',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={16} color="var(--primary-color)" />
              <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>Notifications</span>
              {unreadCount > 0 && (
                <span style={{
                  background: 'rgba(59,130,246,0.2)',
                  color: 'var(--primary-color)',
                  borderRadius: '9999px',
                  padding: '0.1rem 0.5rem',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                }}>
                  {unreadCount} non lues
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={markingAll}
                  title="Tout marquer comme lu"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--primary-color)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.75rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '6px',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {markingAll
                    ? <span className="spinner" style={{ width: '12px', height: '12px', margin: 0 }} />
                    : <CheckCheck size={14} />}
                  Tout lire
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.25rem',
                  borderRadius: '6px',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{
                    height: '60px',
                    borderRadius: '8px',
                    marginBottom: '0.5rem',
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
                    backgroundSize: '200% 100%',
                    animation: 'skeleton-pulse 1.5s ease infinite',
                  }} />
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div style={{
                padding: '3rem 1rem',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.75rem',
              }}>
                <BellOff size={36} strokeWidth={1.5} />
                <p style={{ fontSize: '0.875rem' }}>Aucune notification</p>
              </div>
            ) : (
              notifications.map((n) => {
                const isUnread = !n.read_at;
                return (
                  <div
                    key={n.id}
                    onClick={() => isUnread && markAsRead(n.id)}
                    style={{
                      padding: '0.875rem 1.25rem',
                      borderBottom: '1px solid rgba(51,65,85,0.5)',
                      cursor: isUnread ? 'pointer' : 'default',
                      background: isUnread ? 'rgba(59,130,246,0.06)' : 'transparent',
                      transition: 'background 0.2s',
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'flex-start',
                    }}
                    onMouseEnter={e => {
                      if (isUnread) e.currentTarget.style.background = 'rgba(59,130,246,0.12)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = isUnread ? 'rgba(59,130,246,0.06)' : 'transparent';
                    }}
                  >
                    {/* Unread dot */}
                    <div style={{ marginTop: '5px', flexShrink: 0 }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: isUnread ? 'var(--primary-color)' : 'transparent',
                        transition: 'background 0.3s',
                      }} />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: '0.8rem',
                        fontWeight: isUnread ? '600' : '400',
                        color: isUnread ? 'var(--text-primary)' : 'var(--text-secondary)',
                        marginBottom: '0.2rem',
                      }}>
                        {getNotificationTitle(n)}
                      </p>
                      <p style={{
                        fontSize: '0.775rem',
                        color: 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {getNotificationMessage(n)}
                      </p>
                      <p style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                        marginTop: '0.3rem',
                        opacity: 0.7,
                      }}>
                        {formatTime(n.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
