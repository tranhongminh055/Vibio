import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Tv,
  Box,
  Clock,
  Search,
  Bell,
  Play,
  Info,
  MessageCircle,
  Volume2,
  VolumeX,
  Star,
  X,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  CURATED_MOVIES,
  fetchPhimApiCatalog,
  fetchNguonCCatalog,
  searchAllMovies,
  stripVietnameseAccents
} from '../data/movieCatalog';
import './HomePage.css';

const HOME_ROW_CONFIGS = [
  {
    key: 'trending-1',
    title: 'Đang Trending Toàn Cầu Hôm Nay',
    seeAll: '/tv-shows',
    url: 'https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=1',
    limit: 24
  },
  {
    key: 'trending-2',
    title: 'Phim Hot Đề Xuất Toàn Thế Giới',
    seeAll: '/world',
    url: 'https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=2',
    limit: 24
  },
  {
    key: 'us-uk',
    title: 'Phim Âu Mỹ & Hollywood Bom Tấn',
    seeAll: '/world?country=au-my',
    url: 'https://phimapi.com/v1/api/quoc-gia/au-my?limit=36',
    limit: 36
  },
  {
    key: 'korea',
    title: 'Phim Hàn Quốc & K-Drama Hot',
    seeAll: '/world?country=han-quoc',
    url: 'https://phimapi.com/v1/api/quoc-gia/han-quoc?limit=36',
    limit: 36
  },
  {
    key: 'china',
    title: 'Phim Trung Quốc & Cổ Trang',
    seeAll: '/world?country=trung-quoc',
    url: 'https://phimapi.com/v1/api/quoc-gia/trung-quoc?limit=36',
    limit: 36
  },
  {
    key: 'japan',
    title: 'Phim Nhật Bản & Thế Giới Anime',
    seeAll: '/world?country=nhat-ban',
    url: 'https://phimapi.com/v1/api/quoc-gia/nhat-ban?limit=36',
    limit: 36
  },
  {
    key: 'movies',
    title: 'Phim Điện Ảnh Tuyển Chọn',
    seeAll: '/movies',
    url: 'https://phimapi.com/v1/api/danh-sach/phim-le?limit=36',
    limit: 36
  },
  {
    key: 'series',
    title: 'Phim Bộ Đang Hot',
    seeAll: '/series',
    url: 'https://phimapi.com/v1/api/danh-sach/phim-bo?limit=36',
    limit: 36
  },
  {
    key: 'anime',
    title: 'Hoạt Hình & Thiếu Nhi Toàn Cầu',
    seeAll: '/kids',
    url: 'https://phimapi.com/v1/api/danh-sach/hoat-hinh?limit=36',
    limit: 36
  },
  {
    key: 'vietnam',
    title: 'Phim Việt & Galaxy Play',
    seeAll: '/galaxy',
    url: 'https://phimapi.com/v1/api/quoc-gia/viet-nam?limit=36',
    limit: 36
  },
  {
    key: 'thailand',
    title: 'Phim Thái Lan Tuyển Chọn',
    seeAll: '/world?country=thai-lan',
    url: 'https://phimapi.com/v1/api/quoc-gia/thai-lan?limit=36',
    limit: 36
  },
  {
    key: 'uk-europe',
    title: 'Phim Anh & Châu Âu',
    seeAll: '/world?country=anh',
    url: 'https://phimapi.com/v1/api/quoc-gia/anh?limit=36',
    limit: 36
  },
  {
    key: 'action',
    title: 'Hành Động & Võ Thuật Nghẹt Thở',
    seeAll: '/events',
    url: 'https://phimapi.com/v1/api/the-loai/hanh-dong?limit=36',
    limit: 36
  },
  {
    key: 'scifi',
    title: 'Khoa Học Viễn Tưởng & HBO GO',
    seeAll: '/hbo',
    url: 'https://phimapi.com/v1/api/the-loai/vien-tuong?limit=36',
    limit: 36
  },
  {
    key: 'horror',
    title: 'Kinh Dị & Giật Gân',
    seeAll: '/world?genre=kinh-di',
    url: 'https://phimapi.com/v1/api/the-loai/kinh-di?limit=36',
    limit: 36
  },
  {
    key: 'nguonc-global',
    title: 'Kho Phim Tổng Hợp Toàn Cầu (NguonC)',
    seeAll: '/world',
    source: 'nguonc',
    url: 'https://phim.nguonc.com/api/films/phim-moi-cap-nhat?page=1',
    limit: 10
  }
];

const HomePage = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [showVipModal, setShowVipModal] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [rowsData, setRowsData] = useState({});
  const [rowsLoading, setRowsLoading] = useState(true);
  const heroVideoRef = useRef(null);
  const trackRefs = useRef({});

  const scrollRow = (key, direction) => {
    const el = trackRefs.current[key];
    if (!el) return;
    const offset = Math.max(el.clientWidth * 0.78, 420);
    el.scrollBy({ left: direction * offset, behavior: 'smooth' });
  };

  /* Tải nhiều danh sách phim toàn thế giới cho trang chủ (cập nhật dần từng hàng) */
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadCatalog() {
      setRowsLoading(true);
      await Promise.all(
        HOME_ROW_CONFIGS.map(async (cfg) => {
          try {
            const items = cfg.source === 'nguonc'
              ? await fetchNguonCCatalog(cfg.url, {
                  limit: cfg.limit,
                  signal: controller.signal
                })
              : await fetchPhimApiCatalog(cfg.url, {
                  limit: cfg.limit,
                  signal: controller.signal
                });
            if (active) {
              setRowsData((prev) => ({ ...prev, [cfg.key]: items }));
            }
          } catch (err) {
            if (err.name !== 'AbortError') {
              console.error(`Lỗi tải mục ${cfg.key}:`, err);
            }
            if (active) {
              setRowsData((prev) => ({ ...prev, [cfg.key]: [] }));
            }
          }
        })
      );

      if (active) {
        setRowsLoading(false);
      }
    }

    loadCatalog();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  /* Tìm kiếm trực tiếp trên kho phim nội bộ + PhimAPI + NguonC */
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const normQ = stripVietnameseAccents(q);
    const localMatches = CURATED_MOVIES.filter((m) =>
      stripVietnameseAccents(`${m.title || ''} ${m.rawTitle || ''} ${m.subtitle || ''}`).includes(normQ)
    );
    setSearchResults(localMatches);
    setIsSearching(true);

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { items } = await searchAllMovies(q, { signal: controller.signal });
        setSearchResults(items.slice(0, 24));
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Lỗi tìm kiếm:', err);
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  /* Auto-unmute video khi user tương tác lần đầu */
  useEffect(() => {
    const unmute = () => {
      if (heroVideoRef.current) {
        heroVideoRef.current.muted = false;
        setIsMuted(false);
        heroVideoRef.current.play().catch(() => { });
      }
      document.removeEventListener('click', unmute);
      document.removeEventListener('keydown', unmute);
      document.removeEventListener('touchstart', unmute);
    };
    document.addEventListener('click', unmute, { once: true });
    document.addEventListener('keydown', unmute, { once: true });
    document.addEventListener('touchstart', unmute, { once: true });
    return () => {
      document.removeEventListener('click', unmute);
      document.removeEventListener('keydown', unmute);
      document.removeEventListener('touchstart', unmute);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMute = () => {
    if (heroVideoRef.current) {
      heroVideoRef.current.muted = !heroVideoRef.current.muted;
      setIsMuted(heroVideoRef.current.muted);
    }
  };

  return (
    <div className="home-container">
      {/* Navbar */}
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-main">
          <div className="navbar-left">
            <Link to="/home" className="logo">
              <span className="logo-text">VIBI<span className="logo-highlight">O</span></span>
            </Link>
            <ul className="nav-links">
              <li className="active"><Link to="/home"><Home size={18} /> Trang chủ</Link></li>
              <li><Link to="/tv"><Tv size={18} /> Truyền hình</Link></li>
              <li><Link to="/hbo"><Box size={18} /> HBO GO</Link></li>
              <li><Link to="/kids"><Clock size={18} /> Thiếu nhi</Link></li>
            </ul>
          </div>

          <div className="navbar-right">
            <button className="vip-button" onClick={() => setShowVipModal(true)}>ĐẶC QUYỀN VIP</button>
            <a href="#" className="enter-code" onClick={(e) => { e.preventDefault(); setShowPromoModal(true); }}>Nhập mã VIBIO</a>

            <div className="search-container">
              {showSearch && (
                <input
                  type="text"
                  className="search-input"
                  placeholder="Tìm kiếm phim, diễn viên..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              )}
              <button
                className="icon-button"
                onClick={() => {
                  setShowSearch(!showSearch);
                  if (showSearch) setSearchQuery('');
                }}
              >
                {showSearch ? <X size={20} /> : <Search size={20} />}
              </button>

              {showSearch && searchQuery.trim() && (
                <div className="search-results-dropdown">
                  {isSearching && searchResults.length === 0 && (
                    <div className="search-status-msg">Đang tìm kiếm trên VIBIO...</div>
                  )}
                  {!isSearching && searchResults.length === 0 && (
                    <div className="search-status-msg">Không tìm thấy phim phù hợp.</div>
                  )}
                  {searchResults.map((movie) => (
                    <Link
                      to={`/watch/${movie.id}`}
                      state={{ movie, playlist: searchResults }}
                      className="search-result-item"
                      key={`search-${movie.id}`}
                      onClick={() => {
                        setShowSearch(false);
                        sessionStorage.setItem('vibio_active_playlist', JSON.stringify(searchResults));
                      }}
                    >
                      <img
                        src={movie.image}
                        className="search-result-img"
                        alt={movie.title}
                        onError={(e) => {
                          e.currentTarget.src = '/bg-posters.png';
                        }}
                      />
                      <div className="search-result-info">
                        <h4>{movie.title}</h4>
                        <p>{movie.subtitle || 'Full HD'}</p>
                      </div>
                    </Link>
                  ))}
                  {searchQuery.trim() && (
                    <Link
                      to={`/world?q=${encodeURIComponent(searchQuery.trim())}`}
                      className="search-result-item"
                      style={{ justifyContent: 'center', fontWeight: 700, color: '#00d23a' }}
                      onClick={() => setShowSearch(false)}
                    >
                      Xem tất cả kết quả cho &ldquo;{searchQuery.trim()}&rdquo; →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="dropdown-container">
              <button
                className="icon-button notification-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                }}
              >
                <Bell size={20} />
                <span className="notification-badge">1</span>
              </button>
              {showNotifications && (
                <div className="dropdown-menu notifications-menu">
                  <div className="dropdown-header">Thông báo</div>
                  <div className="dropdown-item">
                    <div className="notification-dot"></div>
                    <div className="notification-text">
                      <p>Kho phim VIBIO vừa cập nhật hàng loạt phim mới!</p>
                      <span>Vừa xong</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="navbar-sub">
          <ul className="sub-nav-links">
            <li><Link to="/series">Phim Bộ</Link></li>
            <li><Link to="/movies">Phim Điện Ảnh</Link></li>
            <li><Link to="/world">Toàn Thế Giới</Link></li>
            <li><Link to="/galaxy">Galaxy Play</Link></li>
            <li><Link to="/tv-shows">Phim Top Trend</Link></li>
            <li><Link to="/events">Phim Hành Động</Link></li>
            <li><Link to="/sports">Phim Xu Hướng</Link></li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-background">
          <video
            ref={heroVideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="hero-video"
          >
            <source src="/videos/Resident Evil 9 Requiem - Official Trailer  State of Play 2026 - IGN (1080p, h264).mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="hero-vignette"></div>
        </div>

        <div className="hero-content">
          <div className="exclusive-badge">
            <Star size={12} fill="currentColor" />
            ĐỘC QUYỀN
          </div>

          <h1 className="hero-title">
            <span className="title-main">Resident Evil</span>
            <span className="title-sub">2002</span>
          </h1>

          <div className="hero-tags">
            <span className="tag">Phim Zombie</span>
            <span className="tag-separator">•</span>
            <span className="tag">Phim Hành Động</span>
            <div className="top-10-badge">
              <span className="top-10-text">TOP 10</span>
              <span className="top-1-text">#1 tại VIBIO hôm nay</span>
            </div>
          </div>

          <div className="hero-actions">
            <Link to="/watch/1" className="btn-primary" style={{ textDecoration: 'none' }}>
              <Play size={24} fill="currentColor" />
              <span>Xem ngay</span>
            </Link>
            <Link to="/watch/1#details" className="btn-secondary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Info size={24} />
              <span>Chi tiết</span>
            </Link>
          </div>
        </div>

        {/* Floating elements */}
        <div className="floating-controls">
          <div className="age-rating">T13</div>
          <button className="mute-btn" onClick={toggleMute}>
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>

        <button className="chat-fab">
          <MessageCircle size={28} />
        </button>
      </div>

      {/* Movie Catalog Rows */}
      <main className="home-catalog">
        {[
          { key: 'curated', title: 'Độc Quyền & Bom Tấn VIBIO', seeAll: '/events', list: CURATED_MOVIES, isLoading: false },
          ...HOME_ROW_CONFIGS.map((cfg) => ({
            key: cfg.key,
            title: cfg.title,
            seeAll: cfg.seeAll,
            list: rowsData[cfg.key] || [],
            isLoading: rowsLoading && (rowsData[cfg.key] || []).length === 0
          }))
        ].map((row) => {
          if (!row.isLoading && row.list.length === 0) return null;
          return (
            <section className="movie-row-section" key={row.key}>
              <div className="movie-row-header">
                <h2 className="movie-row-title">{row.title}</h2>
                {row.seeAll && (
                  <Link to={row.seeAll} className="movie-row-see-all">
                    Xem tất cả <ChevronRight size={16} />
                  </Link>
                )}
              </div>

              <div className="movie-row-container">
                <button
                  type="button"
                  className="row-scroll-btn row-scroll-btn--left"
                  onClick={() => scrollRow(row.key, -1)}
                  aria-label={`Cuộn trái ${row.title}`}
                >
                  <ChevronLeft size={24} />
                </button>

                <div
                  className="movie-row-track"
                  ref={(el) => {
                    trackRefs.current[row.key] = el;
                  }}
                >
                  {row.isLoading
                    ? Array.from({ length: 8 }).map((_, idx) => (
                      <div className="home-movie-card home-movie-card--skeleton" key={idx}>
                        <div className="home-movie-poster" />
                        <div className="skeleton-line" />
                        <div className="skeleton-line skeleton-line--short" />
                      </div>
                    ))
                    : row.list.map((movie) => (
                      <Link
                        to={`/watch/${movie.id}`}
                        state={{ movie, playlist: row.list }}
                        onClick={() => {
                          const compact = row.list.slice(0, 30).map((m) => ({
                            id: m.id,
                            title: m.title,
                            rawTitle: m.rawTitle || '',
                            image: m.image || '',
                            to: m.to || ''
                          }));
                          sessionStorage.setItem('vibio_active_playlist', JSON.stringify(compact));
                        }}
                        className="home-movie-card"
                        key={`${row.key}-${movie.id}`}
                      >
                        <div className="home-movie-poster">
                          <img
                            src={movie.image}
                            alt={movie.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = '/bg-posters.png';
                            }}
                          />
                          {movie.badge && <span className="home-movie-badge">{movie.badge}</span>}
                          <div className="home-movie-overlay">
                            <span className="home-movie-play">
                              <Play size={20} fill="currentColor" />
                            </span>
                          </div>
                        </div>
                        <div className="home-movie-meta">
                          <h3 title={movie.title}>{movie.title}</h3>
                          <div className="home-movie-sub">
                            <span className="home-movie-rating">
                              <Star size={12} fill="#ffb400" color="#ffb400" /> {movie.rating}
                            </span>
                            {movie.subtitle && <span className="home-movie-tag">{movie.subtitle}</span>}
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>

                <button
                  type="button"
                  className="row-scroll-btn row-scroll-btn--right"
                  onClick={() => scrollRow(row.key, 1)}
                  aria-label={`Cuộn phải ${row.title}`}
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            </section>
          );
        })}
      </main>

      {/* --- MODALS --- */}
      {showVipModal && (
        <div className="vibio-modal-overlay" onClick={() => setShowVipModal(false)}>
          <div className="vibio-modal vip-modal" onClick={e => e.stopPropagation()}>
            <button className="vibio-modal-close" onClick={() => setShowVipModal(false)}><X size={20} /></button>
            <h2 className="vibio-modal-title">Đặc Quyền Trải Nghiệm VIBIO</h2>
            <p>Toàn bộ kho phim HD/4K, âm thanh vòm và chế độ không quảng cáo đang mở miễn phí cho bạn.</p>
            <div className="vip-plans">
              <div className="vip-plan-card popular" style={{ gridColumn: '1 / -1' }}>
                <div className="plan-name">Miễn Phí Toàn Bộ</div>
                <ul className="plan-features">
                  <li><Check size={16} color="#d4af37" /> Chất lượng sắc nét lên đến 4K HDR</li>
                  <li><Check size={16} color="#d4af37" /> Xem mượt trên mọi thiết bị</li>
                  <li><Check size={16} color="#d4af37" /> Kho phim Việt, phim bộ, anime cập nhật mỗi ngày</li>
                </ul>
                <button className="plan-btn" onClick={() => setShowVipModal(false)}>Tiếp tục xem phim</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPromoModal && (
        <div className="vibio-modal-overlay" onClick={() => setShowPromoModal(false)}>
          <div className="vibio-modal" onClick={e => e.stopPropagation()}>
            <button className="vibio-modal-close" onClick={() => setShowPromoModal(false)}><X size={20} /></button>
            <h2 className="vibio-modal-title">Nhập mã VIBIO</h2>
            <p style={{ marginBottom: '20px' }}>Nhập mã khuyến mãi hoặc mã sự kiện của bạn.</p>
            <div className="promo-input-wrapper">
              <input
                type="text"
                className="promo-input"
                placeholder="VÍ DỤ: VIBIO2026"
                value={promoCode}
                onChange={e => setPromoCode(e.target.value)}
              />
              <button className="plan-btn" onClick={() => {
                alert('Mã không hợp lệ hoặc đã hết hạn!');
                setPromoCode('');
              }}>Xác nhận mã</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
