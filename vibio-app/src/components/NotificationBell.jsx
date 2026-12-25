import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, MessageCircle, RefreshCw } from 'lucide-react';
import {
  getSupportClientIdentity,
  SUPPORT_UPDATED_EVENT
} from '../utils/supportClient';
import './NotificationBell.css';

function formatRelativeTime(iso) {
  if (!iso) return 'Vừa xong';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.floor(hours / 24)} ngày trước`;
}

// eslint-disable-next-line react/prop-types
const NotificationBell = ({ className = '' }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async ({ force = false } = {}) => {
    const { clientToken, userEmail } = getSupportClientIdentity();
    if (!clientToken && !userEmail) return;

    try {
      if (force) setSyncing(true);
      const params = new URLSearchParams();
      if (clientToken) params.set('clientToken', clientToken);
      if (userEmail) params.set('email', userEmail);
      if (force) params.set('force', '1');

      const res = await fetch(`/api/support/notifications?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(Number(data.unreadCount || 0));
    } catch {
      /* ignore network hiccups during background poll */
    } finally {
      if (force) setSyncing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(() => {
      fetchNotifications();
    }, 25000);

    const onUpdated = () => fetchNotifications({ force: true });
    const onFocus = () => fetchNotifications();

    window.addEventListener(SUPPORT_UPDATED_EVENT, onUpdated);
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener(SUPPORT_UPDATED_EVENT, onUpdated);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchNotifications({ force: true });
    }
  };

  const markRead = async (notificationId = null) => {
    const { clientToken, userEmail } = getSupportClientIdentity();
    try {
      const res = await fetch('/api/support/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientToken,
          email: userEmail,
          notificationId
        })
      });
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(Number(data.unreadCount || 0));
    } catch {
      /* ignore */
    }
  };

  const handleItemClick = async (item) => {
    if (!item.is_read) {
      await markRead(item.id);
    }
    setOpen(false);
    const code = item.support_tickets?.ticket_code;
    navigate(code ? `/support?ticket=${encodeURIComponent(code)}` : '/support');
  };

  return (
    <div className={`dropdown-container vibio-bell-wrap ${className}`} ref={containerRef}>
      <button
        type="button"
        className="icon-button notification-btn"
        onClick={handleToggle}
        aria-label={`Thông báo (${unreadCount} chưa đọc)`}
        title="Thông báo phản hồi hỗ trợ"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge vibio-bell-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="dropdown-menu notifications-menu vibio-bell-menu">
          <div className="dropdown-header vibio-bell-header">
            <span>Thông báo ({unreadCount})</span>
            <div className="vibio-bell-actions">
              <button
                type="button"
                className="vibio-bell-action-btn"
                onClick={() => fetchNotifications({ force: true })}
                title="Đồng bộ phản hồi từ Gmail"
              >
                <RefreshCw size={14} className={syncing ? 'vibio-spin' : ''} />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="vibio-bell-action-btn"
                  onClick={() => markRead(null)}
                  title="Đánh dấu đã đọc tất cả"
                >
                  <CheckCheck size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="vibio-bell-list">
            {notifications.length === 0 ? (
              <div className="dropdown-item vibio-bell-empty">
                <div className="notification-text">
                  <p>Chưa có phản hồi mới từ hỗ trợ.</p>
                  <span>Nhắn cho chúng tôi qua biểu tượng Chat nếu bạn cần trợ giúp.</span>
                </div>
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`dropdown-item vibio-bell-item ${!item.is_read ? 'vibio-bell-item--unread' : ''}`}
                  onClick={() => handleItemClick(item)}
                >
                  <div className={`notification-dot ${item.is_read ? 'vibio-dot--read' : ''}`} />
                  <div className="notification-text">
                    <p><strong>{item.title}</strong></p>
                    <p className="vibio-bell-preview">{item.preview}</p>
                    <span>{formatRelativeTime(item.created_at)}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <Link
            to="/support"
            className="vibio-bell-footer"
            onClick={() => setOpen(false)}
          >
            <MessageCircle size={15} />
            <span>Mở trang Chat Hỗ Trợ</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

