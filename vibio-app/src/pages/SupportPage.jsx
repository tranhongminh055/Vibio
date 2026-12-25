import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Plus,
  Mail,
  User,
  Pin,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import WatermarkWaveBg from '../components/WatermarkWaveBg';
import NotificationBell from '../components/NotificationBell';
import {
  getSupportClientIdentity,
  saveSupportClientIdentity,
  emitSupportUpdated
} from '../utils/supportClient';
import './SupportPage.css';

function formatClock(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  } catch {
    return '';
  }
}

const SupportPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialIdentity = getSupportClientIdentity();
  const [userName, setUserName] = useState(initialIdentity.userName);
  const [userEmail, setUserEmail] = useState(initialIdentity.userEmail);
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [tickets, setTickets] = useState([]);
  const [activeCode, setActiveCode] = useState(searchParams.get('ticket') || '');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);
  const [missingEnv, setMissingEnv] = useState([]);
  const messagesEndRef = useRef(null);

  const loadTickets = useCallback(async ({ sync = false } = {}) => {
    const identity = getSupportClientIdentity();
    const token = identity.clientToken;
    const email = (userEmail || identity.userEmail || '').trim().toLowerCase();
    if (!token && !email) return;

    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (token) params.set('clientToken', token);
      if (email) params.set('email', email);
      if (sync) params.set('sync', '1');

      const res = await fetch(`/api/support/tickets?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể tải hội thoại');

      setMissingEnv(Array.isArray(data.missing) ? data.missing : []);
      const list = Array.isArray(data.tickets) ? data.tickets : [];
      setTickets(list);

      const urlTicket = searchParams.get('ticket');
      if (urlTicket && list.some((t) => t.ticket_code === urlTicket)) {
        setActiveCode(urlTicket);
      } else if (!activeCode && list.length > 0 && !searchParams.get('new')) {
        setActiveCode(list[0].ticket_code);
      }
      if (sync) emitSupportUpdated();
    } catch (err) {
      setStatusNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [activeCode, searchParams, userEmail]);

  useEffect(() => {
    loadTickets();
    const timer = setInterval(() => loadTickets({ sync: true }), 15000);
    return () => clearInterval(timer);
  }, [loadTickets]);

  const activeTicket = tickets.find((t) => t.ticket_code === activeCode) || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.messages?.length]);

  const handleNewTicket = () => {
    setActiveCode('');
    setSubject('');
    setSearchParams({ new: '1' });
  };

  const handleSelectTicket = (code) => {
    setActiveCode(code);
    setSearchParams({ ticket: code });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = userName.trim();
    const cleanEmail = userEmail.trim().toLowerCase();
    const cleanMsg = messageText.trim();

    if (!cleanName || !cleanEmail || !cleanMsg) {
      setStatusNotice({
        type: 'error',
        text: 'Vui lòng nhập đầy đủ Tên của bạn, Email nhận phản hồi và Nội dung cần hỗ trợ.'
      });
      return;
    }

    const savedIdentity = saveSupportClientIdentity({
      userName: cleanName,
      userEmail: cleanEmail
    });

    try {
      setSending(true);
      setStatusNotice(null);
      const res = await fetch('/api/support/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientToken: savedIdentity.clientToken,
          userName: cleanName,
          userEmail: cleanEmail,
          subject: activeTicket ? activeTicket.subject : (subject.trim() || 'Hỗ trợ từ VIBIO'),
          message: cleanMsg,
          ticketCode: activeTicket ? activeTicket.ticket_code : ''
        })
      });

      const data = await res.json();
      if (!res.ok) {
        if (Array.isArray(data?.missing)) setMissingEnv(data.missing);
        throw new Error(data?.error || 'Gửi yêu cầu thất bại');
      }

      setMessageText('');
      setSubject('');
      if (data.ticket?.ticket_code) {
        setActiveCode(data.ticket.ticket_code);
        setSearchParams({ ticket: data.ticket.ticket_code });
      }
      setStatusNotice({
        type: 'success',
        text: `Đã gửi tới Gmail hỗ trợ & ghim mã #${data.ticket?.ticket_code}. Khi quản trị viên trả lời, thông báo sẽ hiện trên chuông và gửi về ${cleanEmail}.`
      });
      await loadTickets();
      emitSupportUpdated();
    } catch (err) {
      setStatusNotice({ type: 'error', text: err.message });
    } finally {
      setSending(false);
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
              <span>Quay lại VIBIO</span>
            </Link>
            <div className="support-brand">
              <span className="support-brand-logo">VIBIO</span>
              <span className="support-brand-tag">Trung Tâm Hỗ Trợ Trực Tuyến</span>
            </div>
          </div>

          <div className="support-topbar-right">
            <button
              type="button"
              className="support-refresh-btn"
              onClick={() => loadTickets({ sync: true })}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'vibio-spin' : ''} />
              <span>Đồng bộ phản hồi</span>
            </button>
            <NotificationBell />
          </div>
        </header>

        {missingEnv.length > 0 && (
          <div className="support-alert support-alert--warn">
            <AlertCircle size={18} />
            <span>
              Chức năng gửi/nhận Gmail cần cấu hình thêm biến môi trường trên Vercel:{' '}
              <strong>{missingEnv.join(', ')}</strong>.
            </span>
          </div>
        )}

        <div className="support-layout">
          <aside className="support-sidebar">
            <div className="support-sidebar-head">
              <h2>Cuộc trò chuyện</h2>
              <button
                type="button"
                className="support-new-btn"
                onClick={handleNewTicket}
              >
                <Plus size={15} />
                <span>Tạo mới</span>
              </button>
            </div>

            <div className="support-identity-card">
              <label>
                <span><User size={13} /> Tên của bạn</span>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="VD: Minh Trần"
                />
              </label>
              <label>
                <span><Mail size={13} /> Email nhận phản hồi</span>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="emailcuaban@gmail.com"
                />
              </label>
            </div>

            <div className="support-ticket-list">
              {tickets.length === 0 ? (
                <div className="support-ticket-empty">
                  <MessageSquare size={22} />
                  <p>Chưa có yêu cầu hỗ trợ nào. Nhập tin nhắn bên phải để bắt đầu.</p>
                </div>
              ) : (
                tickets.map((t) => {
                  const lastMsg = t.messages?.[t.messages.length - 1];
                  const isActive = t.ticket_code === activeCode;
                  return (
                    <button
                      key={t.ticket_code}
                      type="button"
                      className={`support-ticket-item ${isActive ? 'support-ticket-item--active' : ''}`}
                      onClick={() => handleSelectTicket(t.ticket_code)}
                    >
                      <div className="support-ticket-row">
                        <span className="support-ticket-code">
                          {t.is_pinned && <Pin size={12} color="#ffb400" />} #{t.ticket_code}
                        </span>
                        <span className={`support-status support-status--${t.status}`}>
                          {t.status === 'replied' ? 'Đã phản hồi' : 'Đã ghim'}
                        </span>
                      </div>
                      <h4>{t.subject || 'Hỗ trợ người dùng'}</h4>
                      <p>{lastMsg?.body || '...'}</p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <main className="support-chat-main">
            <div className="support-chat-header">
              <div>
                <h3>
                  {activeTicket
                    ? `[#${activeTicket.ticket_code}] ${activeTicket.subject}`
                    : 'Gửi tin nhắn hỗ trợ mới'}
                </h3>
                <p>
                  Tin nhắn sẽ được gửi thẳng tới <strong>mt1479233@gmail.com</strong> và tự gắn dấu sao chống trôi.
                  Phản hồi sẽ hiện ở chuông thông báo &amp; gửi về email của bạn.
                </p>
              </div>
            </div>

            <div className="support-messages-box">
              {!activeTicket ? (
                <div className="support-welcome-box">
                  <h3>Chào mừng bạn đến với Hỗ Trợ VIBIO</h3>
                  <p>
                    Hãy mô tả lỗi phim, yêu cầu thêm phim mới hoặc góp ý của bạn. Quản trị viên sẽ nhận được email ghim ưu tiên và trả lời sớm nhất.
                  </p>
                </div>
              ) : (
                (activeTicket.messages || []).map((msg) => (
                  <div
                    key={msg.id}
                    className={`support-bubble-row support-bubble-row--${msg.sender_role}`}
                  >
                    <div className={`support-bubble support-bubble--${msg.sender_role}`}>
                      <div className="support-bubble-meta">
                        <span>{msg.sender_role === 'admin' ? 'Hỗ trợ VIBIO' : msg.sender_name}</span>
                        <span>{formatClock(msg.created_at)}</span>
                      </div>
                      <p>{msg.body}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {statusNotice && (
              <div className={`support-alert support-alert--${statusNotice.type}`}>
                {statusNotice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span>{statusNotice.text}</span>
              </div>
            )}

            <form className="support-composer" onSubmit={handleSubmit}>
              {!activeTicket && (
                <input
                  type="text"
                  className="support-subject-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Tiêu đề (VD: Yêu cầu thêm phim / Báo lỗi tập phim...)"
                />
              )}
              <div className="support-composer-row">
                <textarea
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Nhập nội dung cần hỗ trợ..."
                />
                <button type="submit" className="support-send-btn" disabled={sending}>
                  <Send size={18} />
                  <span>{sending ? 'Đang gửi...' : 'Gửi hỗ trợ'}</span>
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;

