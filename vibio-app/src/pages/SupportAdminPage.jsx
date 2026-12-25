import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock, Pin, RefreshCw, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import WatermarkWaveBg from '../components/WatermarkWaveBg';
import './SupportPage.css';

const ADMIN_SECRET_KEY = 'vibio_support_admin_secret';

const SupportAdminPage = () => {
  const [searchParams] = useSearchParams();
  const [secretInput, setSecretInput] = useState(
    () => (typeof window !== 'undefined' ? sessionStorage.getItem(ADMIN_SECRET_KEY) || '' : '')
  );
  const [authedSecret, setAuthedSecret] = useState(
    () => (typeof window !== 'undefined' ? sessionStorage.getItem(ADMIN_SECRET_KEY) || '' : '')
  );
  const [tickets, setTickets] = useState([]);
  const [activeCode, setActiveCode] = useState(searchParams.get('ticket') || '');
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadAdminTickets = useCallback(async (secret, { sync = false } = {}) => {
    if (!secret) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/support/tickets?admin=1${sync ? '&sync=1' : ''}`, {
        headers: { 'x-admin-secret': secret }
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem(ADMIN_SECRET_KEY);
          setAuthedSecret('');
        }
        throw new Error(data?.error || 'Không thể tải danh sách hỗ trợ');
      }

      sessionStorage.setItem(ADMIN_SECRET_KEY, secret);
      setAuthedSecret(secret);
      const list = Array.isArray(data.tickets) ? data.tickets : [];
      setTickets(list);
      const requested = searchParams.get('ticket');
      if (requested && list.some((t) => t.ticket_code === requested)) {
        setActiveCode(requested);
      } else if (!activeCode && list.length > 0) {
        setActiveCode(list[0].ticket_code);
      }
      setNotice(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [activeCode, searchParams]);

  useEffect(() => {
    if (authedSecret) {
      loadAdminTickets(authedSecret);
    }
  }, [authedSecret, loadAdminTickets]);

  const activeTicket = tickets.find((t) => t.ticket_code === activeCode) || null;

  const handleLogin = (e) => {
    e.preventDefault();
    loadAdminTickets(secretInput.trim(), { sync: true });
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    try {
      setSending(true);
      setNotice(null);
      const res = await fetch('/api/support/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': authedSecret
        },
        body: JSON.stringify({
          ticketCode: activeTicket.ticket_code,
          replyBody: replyText.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Gửi phản hồi thất bại');

      setReplyText('');
      setNotice({
        type: 'success',
        text: `Đã gửi email phản hồi tới ${activeTicket.user_email} và đẩy thông báo lên chuông web.`
      });
      await loadAdminTickets(authedSecret);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  const handleTogglePin = async (ticketCode) => {
    try {
      const res = await fetch('/api/support/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': authedSecret
        },
        body: JSON.stringify({ ticketCode, action: 'togglePin' })
      });
      if (res.ok) await loadAdminTickets(authedSecret);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="support-page">
      <WatermarkWaveBg variant="fixed wm-wave-bg--subtle" />

      <div className="support-shell">
        <header className="support-topbar">
          <div className="support-topbar-left">
            <Link to="/home" className="support-back-btn">
              <ArrowLeft size={18} />
              <span>Trang chủ VIBIO</span>
            </Link>
            <div className="support-brand">
              <span className="support-brand-logo">VIBIO ADMIN</span>
              <span className="support-brand-tag">Quản lý &amp; Phản hồi Hỗ Trợ (mt1479233@gmail.com)</span>
            </div>
          </div>

          {authedSecret && (
            <button
              type="button"
              className="support-refresh-btn"
              onClick={() => loadAdminTickets(authedSecret, { sync: true })}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'vibio-spin' : ''} />
              <span>Đồng bộ Gmail</span>
            </button>
          )}
        </header>

        {!authedSecret ? (
          <form className="support-admin-login" onSubmit={handleLogin}>
            <Lock size={34} color="#00d23a" />
            <h2>Đăng nhập Quản trị Hỗ Trợ</h2>
            <p>Nhập mật khẩu quản trị (`ADMIN_REPLY_SECRET` hoặc Gmail App Password đã cài trên Vercel).</p>
            <input
              type="password"
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              placeholder="Nhập mật khẩu quản trị..."
              required
            />
            {notice && (
              <div className={`support-alert support-alert--${notice.type}`}>
                <AlertCircle size={16} />
                <span>{notice.text}</span>
              </div>
            )}
            <button type="submit" className="support-send-btn" disabled={loading}>
              {loading ? 'Đang kiểm tra...' : 'Mở bảng điều khiển'}
            </button>
          </form>
        ) : (
          <div className="support-layout">
            <aside className="support-sidebar">
              <div className="support-sidebar-head">
                <h2>Hộp thư khách ({tickets.length})</h2>
              </div>
              <div className="support-ticket-list">
                {tickets.map((t) => (
                  <button
                    key={t.ticket_code}
                    type="button"
                    className={`support-ticket-item ${t.ticket_code === activeCode ? 'support-ticket-item--active' : ''}`}
                    onClick={() => setActiveCode(t.ticket_code)}
                  >
                    <div className="support-ticket-row">
                      <span className="support-ticket-code">
                        {t.is_pinned && <Pin size={12} color="#ffb400" />} #{t.ticket_code}
                      </span>
                      <span className={`support-status support-status--${t.status}`}>
                        {t.status === 'replied' ? 'Đã trả lời' : 'Chờ xử lý'}
                      </span>
                    </div>
                    <h4>{t.user_name} ({t.user_email})</h4>
                    <p>{t.subject}</p>
                  </button>
                ))}
              </div>
            </aside>

            <main className="support-chat-main">
              {activeTicket ? (
                <>
                  <div className="support-chat-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3>[#{activeTicket.ticket_code}] {activeTicket.subject}</h3>
                      <p>Khách hàng: <strong>{activeTicket.user_name}</strong> — {activeTicket.user_email}</p>
                    </div>
                    <button
                      type="button"
                      className="support-refresh-btn"
                      onClick={() => handleTogglePin(activeTicket.ticket_code)}
                    >
                      <Pin size={15} color={activeTicket.is_pinned ? '#ffb400' : '#fff'} />
                      <span>{activeTicket.is_pinned ? 'Đang ghim' : 'Ghim lên đầu'}</span>
                    </button>
                  </div>

                  <div className="support-messages-box">
                    {(activeTicket.messages || []).map((msg) => (
                      <div key={msg.id} className={`support-bubble-row support-bubble-row--${msg.sender_role}`}>
                        <div className={`support-bubble support-bubble--${msg.sender_role}`}>
                          <div className="support-bubble-meta">
                            <span>{msg.sender_role === 'admin' ? 'Bạn (Admin)' : msg.sender_name}</span>
                            <span>{new Date(msg.created_at).toLocaleString('vi-VN')}</span>
                          </div>
                          <p>{msg.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {notice && (
                    <div className={`support-alert support-alert--${notice.type}`}>
                      {notice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                      <span>{notice.text}</span>
                    </div>
                  )}

                  <form className="support-composer" onSubmit={handleReply}>
                    <div className="support-composer-row">
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Nhập phản hồi gửi tới ${activeTicket.user_email} và chuông thông báo web...`}
                      />
                      <button type="submit" className="support-send-btn" disabled={sending}>
                        <Send size={18} />
                        <span>{sending ? 'Đang gửi...' : 'Gửi phản hồi'}</span>
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="support-welcome-box">
                  <h3>Chọn một yêu cầu hỗ trợ bên trái để trả lời</h3>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupportAdminPage;

