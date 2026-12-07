import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Sparkles,
  Tv,
  Smartphone,
  Laptop,
  Zap,
  ShieldCheck,
  Film,
  Star,
  Volume2,
  VolumeX,
  ChevronDown,
  ArrowRight,
  Check,
  Crown,
  Flame,
  Clapperboard
} from 'lucide-react';
import './LandingPage.css';

const MARQUEE_ROW_1 = [
  {
    id: '1',
    title: 'Resident Evil (2002)',
    genre: 'Hành Động • Zombie',
    rating: '8.7',
    image: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Resident_evil_ver4.jpg/250px-Resident_evil_ver4.jpg'
  },
  {
    id: 'sat-thu-john-wick',
    title: 'Sát Thủ John Wick',
    genre: 'Hành Động • Tội Phạm',
    rating: '9.2',
    image: 'https://img.ophim.live/uploads/movies/sat-thu-john-wick-poster.jpg'
  },
  {
    id: 'cp-1',
    title: 'Cyberpunk: Edgerunners',
    genre: 'Anime • Sci-Fi',
    rating: '9.4',
    image: 'https://m.media-amazon.com/images/M/MV5BN2E2YmVmMjItNDRlNy00NzczLTgwMGEtYzA1MWNlODIzZWQ4XkEyXkFqcGdeQXVyMTUzMTg2ODkz._V1_FMjpg_UX1000_.jpg'
  },
  {
    id: '7',
    title: 'Welcome to Raccoon City',
    genre: 'Kinh Dị • Sinh Tồn',
    rating: '8.1',
    image: 'https://image.tmdb.org/t/p/original/7uRbWOXxpWDMtnsd2PF3clu65jc.jpg'
  },
  {
    id: '8',
    title: 'Thám Tử Lừng Danh Conan',
    genre: 'Hoạt Hình • Trinh Thám',
    rating: '9.1',
    image: 'https://image.tmdb.org/t/p/w500/ksQ8uNgoWsVH6a0oPB6zx08pOwU.jpg'
  },
  {
    id: '2',
    title: 'Resident Evil: Apocalypse',
    genre: 'Hành Động • Kinh Dị',
    rating: '8.3',
    image: 'https://cdn.kinocheck.com/i/tyssb9apzs.jpg'
  }
];

const MARQUEE_ROW_2 = [
  {
    id: '3',
    title: 'Resident Evil: Extinction',
    genre: 'Hành Động • Hậu Tận Thế',
    rating: '8.4',
    image: 'https://m.media-amazon.com/images/M/MV5BYmJhOWZhNGEtZDg1YS00NmQ0LTljZDctYmMwYWE1Yjg5ZjdmXkEyXkFqcGc@._V1_.jpg'
  },
  {
    id: '4',
    title: 'Resident Evil: Afterlife',
    genre: 'Khoa Học Viễn Tưởng',
    rating: '8.0',
    image: 'https://cdn.kinocheck.com/i/18o52mu7dn.jpg'
  },
  {
    id: '9',
    title: 'Conan Movie Collection',
    genre: 'Anime • Điện Ảnh',
    rating: '9.0',
    image: 'https://image.tmdb.org/t/p/w500/d08RKnmdcoCwlHOezazli8hmJH6.jpg'
  },
  {
    id: '10',
    title: 'Conan: Bản Giao Hưởng',
    genre: 'Trinh Thám • Phiêu Lưu',
    rating: '8.9',
    image: 'https://image.tmdb.org/t/p/w500/1wl6eAHbIDSz61tGwYTOKlSRvZb.jpg'
  },
  {
    id: '11',
    title: 'Conan: Bóng Ma Đường Baker',
    genre: 'Kinh Điển • Anime',
    rating: '9.3',
    image: 'https://image.tmdb.org/t/p/w500/p1RaB4tvdPg49IlfIdI333ChtGs.jpg'
  },
  {
    id: '12',
    title: 'Conan: Mục Tiêu Thứ 14',
    genre: 'Bí Ẩn • Hành Động',
    rating: '8.8',
    image: 'https://image.tmdb.org/t/p/w500/9bNsqXpPKSdcqPeBgWg9HsrwYJe.jpg'
  }
];

const SHOWCASE_CATEGORIES = [
  {
    key: 'trending',
    label: 'Phim Top Trend',
    route: '/tv-shows',
    tagline: 'Cập nhật nhanh nhất những bộ phim bộ đang gây bão mạng xã hội.',
    highlights: ['Cập nhật tập mới mỗi ngày', 'Vietsub & Thuyết minh chuẩn', 'Chất lượng Full HD - 4K'],
    featuredTitle: 'Resident Evil Series',
    featuredDesc: 'Trải nghiệm trọn bộ series sinh tồn hành động đình đám với chất lượng hình ảnh sắc nét.',
    featuredPoster: 'https://image.tmdb.org/t/p/original/7uRbWOXxpWDMtnsd2PF3clu65jc.jpg',
    watchId: '/watch/1'
  },
  {
    key: 'movies',
    label: 'Phim Điện Ảnh',
    route: '/movies',
    tagline: 'Bom tấn rạp chiếu và bộ sưu tập điện ảnh kinh điển không thể bỏ lỡ.',
    highlights: ['Tuyển tập 100+ tập Conan Movie', 'Âm thanh vòm sống động', 'Tốc độ tải tức thì'],
    featuredTitle: 'Thám Tử Lừng Danh Conan',
    featuredDesc: 'Theo chân Shinichi Kudo giải mã hàng loạt vụ án hóc búa qua tuyển tập điện ảnh đặc sắc.',
    featuredPoster: 'https://image.tmdb.org/t/p/w500/ksQ8uNgoWsVH6a0oPB6zx08pOwU.jpg',
    watchId: '/movies'
  },
  {
    key: 'galaxy',
    label: 'Galaxy Play',
    route: '/galaxy',
    tagline: 'Kho phim Việt chiếu rạp bản quyền chọn lọc và phim Á Đông ăn khách.',
    highlights: ['Phim Việt chiếu rạp độc quyền', 'Hình ảnh 4K nguyên bản', 'Xem mượt trên mọi đường truyền'],
    featuredTitle: 'Kho Phim Việt Tuyển Chọn',
    featuredDesc: 'Khám phá hàng loạt tác phẩm điện ảnh Việt Nam ăn khách nhất ngay tại nhà.',
    featuredPoster: '/bg-posters.png',
    watchId: '/galaxy'
  },
  {
    key: 'kids',
    label: 'Thiếu Nhi & Anime',
    route: '/kids',
    tagline: 'Thế giới hoạt hình rực rỡ sắc màu, an toàn và đầy cảm hứng cho mọi lứa tuổi.',
    highlights: ['Doraemon, Conan, Anime hot', 'Nội dung chọn lọc an toàn', 'Giao diện thân thiện'],
    featuredTitle: 'Thế Giới Anime & Doraemon',
    featuredDesc: 'Đắm chìm trong thế giới hoạt hình sống động cùng gia đình vào mỗi cuối tuần.',
    featuredPoster: 'https://m.media-amazon.com/images/M/MV5BN2E2YmVmMjItNDRlNy00NzczLTgwMGEtYzA1MWNlODIzZWQ4XkEyXkFqcGdeQXVyMTUzMTg2ODkz._V1_FMjpg_UX1000_.jpg',
    watchId: '/kids'
  }
];

const FAQ_ITEMS = [
  {
    q: 'VIBIO có gì nổi bật so với các nền tảng xem phim khác?',
    a: 'VIBIO kết hợp giao diện điện ảnh tối giản, phát video HLS thích ứng băng thông mượt mà, kho phim đa dạng từ bom tấn hành động, anime đến phim Việt chiếu rạp và truyền hình trực tuyến.'
  },
  {
    q: 'Tôi có cần đăng ký tài khoản mới xem được phim không?',
    a: 'Không cần! Bạn có thể bấm "Vào xem ngay" để khám phá trực tiếp kho phim, chuyên mục và trình phát video trên VIBIO ngay lập tức.'
  },
  {
    q: 'VIBIO hỗ trợ những thiết bị nào?',
    a: 'Bạn có thể xem mượt mà trên trình duyệt máy tính, laptop, điện thoại di động, máy tính bảng và Smart TV với giao diện tự động tối ưu theo kích thước màn hình.'
  },
  {
    q: 'VIBIO có thu phí hay yêu cầu đăng ký gói không?',
    a: 'Không. VIBIO hoàn toàn miễn phí và không mua bán bất kỳ gói cước nào — bạn có thể xem phim trực tiếp với đầy đủ tính năng ngay trên trang web.'
  }
];

function useCountUp(target, suffix = '') {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1400;
          const startTime = performance.now();

          const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setCount(target);
            }
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return { ref, display: `${count.toLocaleString('vi-VN')}${suffix}` };
}

const LandingPage = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('trending');
  const [openFaq, setOpenFaq] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 50, y: 30 });
  const videoRef = useRef(null);
  const moviesStat = useCountUp(10000, '+');
  const fpsStat = useCountUp(60, ' FPS');
  const deviceStat = useCountUp(4, ' Thiết bị');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min((y / docHeight) * 100, 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const revealEls = document.querySelectorAll('.lp-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setMousePos({ x, y });
  };

  const toggleSound = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
    if (!videoRef.current.muted) {
      videoRef.current.play().catch(() => {});
    }
  };

  const currentShowcase =
    SHOWCASE_CATEGORIES.find((c) => c.key === activeTab) || SHOWCASE_CATEGORIES[0];

  return (
    <div
      className="landing-page"
      onMouseMove={handleMouseMove}
      style={{
        '--mx': `${mousePos.x}%`,
        '--my': `${mousePos.y}%`
      }}
    >
      {/* Top Scroll Progress Line */}
      <div className="lp-scroll-progress" style={{ width: `${scrollProgress}%` }} />

      {/* Interactive Cursor Spotlight & Ambient Orbs */}
      <div className="lp-ambient-layer" aria-hidden="true">
        <div className="lp-spotlight" />
        <div className="lp-orb lp-orb--red" />
        <div className="lp-orb lp-orb--emerald" />
        <div className="lp-orb lp-orb--gold" />
        <div className="lp-grain" />
      </div>

      {/* Sticky Glass Navbar */}
      <header className={`lp-navbar ${scrolled ? 'lp-navbar--scrolled' : ''}`}>
        <div className="lp-navbar__inner">
          <Link to="/" className="lp-logo">
            <span className="lp-logo__badge">
              <Film size={18} />
            </span>
            <span className="lp-logo__text">
              VIBI<span className="lp-logo__o">O</span>
            </span>
          </Link>

          <nav className="lp-nav-links">
            <a href="#features">Trải nghiệm</a>
            <a href="#catalog">Kho phim</a>
            <a href="#vip">Đặc quyền</a>
            <a href="#faq">Hỏi đáp</a>
          </nav>

          <div className="lp-nav-actions">
            <Link to="/watch/1" className="lp-btn-ghost">
              <Play size={15} fill="currentColor" />
              Trailer Hot
            </Link>
            <Link to="/home" className="lp-btn-primary lp-btn-shimmer">
              Vào xem ngay
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="lp-hero">
        <div className="lp-hero__media">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/bg-posters.png"
            className="lp-hero__video"
          >
            <source
              src="/videos/Resident Evil 9 Requiem - Official Trailer  State of Play 2026 - IGN (1080p, h264).mp4"
              type="video/mp4"
            />
          </video>
          <div className="lp-hero__overlay" />
          <div className="lp-hero__vignette" />
        </div>

        <div className="lp-hero__content">
          <div className="lp-pill-badge lp-anim-fade-up" style={{ '--delay': '0.05s' }}>
            <span className="lp-live-dot" />
            <Sparkles size={14} />
            <span>4K HDR • ÂM THANH VÒM • KHÔNG CẦN CHỜ ĐỢI</span>
          </div>

          <h1 className="lp-hero__title lp-anim-fade-up" style={{ '--delay': '0.15s' }}>
            Rạp Chiếu Phim <br />
            <span className="lp-gradient-text">Đỉnh Cao Tại Gia</span>
          </h1>

          <p className="lp-hero__subtitle lp-anim-fade-up" style={{ '--delay': '0.28s' }}>
            Đắm chìm trong hàng nghìn bộ phim điện ảnh, series độc quyền, anime bom tấn và truyền
            hình trực tuyến với công nghệ streaming HLS siêu mượt trên mọi thiết bị.
          </p>

          <div className="lp-hero__cta lp-anim-fade-up" style={{ '--delay': '0.4s' }}>
            <Link to="/home" className="lp-cta-main lp-btn-shimmer">
              <span className="lp-cta-main__icon">
                <Play size={20} fill="currentColor" />
              </span>
              <span>Khám phá kho phim ngay</span>
              <ArrowRight size={18} className="lp-cta-arrow" />
            </Link>

            <a href="#catalog" className="lp-cta-secondary">
              <Clapperboard size={19} />
              <span>Xem danh mục nổi bật</span>
            </a>
          </div>

          {/* Animated Metrics Strip */}
          <div className="lp-stats-grid lp-anim-fade-up" style={{ '--delay': '0.55s' }}>
            <div className="lp-stat-card">
              <div className="lp-stat-value" ref={moviesStat.ref}>
                {moviesStat.display}
              </div>
              <div className="lp-stat-label">Phim &amp; Tập phim HD/4K</div>
            </div>
            <div className="lp-stat-card">
              <div className="lp-stat-value" ref={fpsStat.ref}>
                {fpsStat.display}
              </div>
              <div className="lp-stat-label">Phát mượt chuẩn điện ảnh</div>
            </div>
            <div className="lp-stat-card">
              <div className="lp-stat-value" ref={deviceStat.ref}>
                {deviceStat.display}
              </div>
              <div className="lp-stat-label">TV, Laptop, Tablet, Mobile</div>
            </div>
            <div className="lp-stat-card">
              <div className="lp-stat-value">24/7</div>
              <div className="lp-stat-label">Cập nhật phim mới mỗi ngày</div>
            </div>
          </div>
        </div>

        {/* Floating Sound Toggle & Scroll Indicator */}
        <button
          type="button"
          className="lp-sound-btn"
          onClick={toggleSound}
          aria-label={isMuted ? 'Bật âm thanh nền' : 'Tắt âm thanh nền'}
          title={isMuted ? 'Bật âm thanh trailer' : 'Tắt âm thanh trailer'}
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          <span>{isMuted ? 'Bật âm thanh' : 'Đang phát âm thanh'}</span>
        </button>

        <a href="#marquee" className="lp-scroll-hint" aria-label="Cuộn xuống">
          <span className="lp-scroll-mouse">
            <span className="lp-scroll-wheel" />
          </span>
          <span>Cuộn xuống để khám phá</span>
        </a>
      </section>

      {/* Infinite 3D Poster Marquee */}
      <section id="marquee" className="lp-marquee-section">
        <div className="lp-section-head lp-reveal">
          <span className="lp-eyebrow">
            <Flame size={14} /> ĐANG THỊNH HÀNH TRÊN VIBIO
          </span>
          <h2>Kho phim đa vũ trụ không giới hạn</h2>
        </div>

        <div className="lp-marquee-wrapper">
          <div className="lp-marquee-track lp-marquee-track--left">
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
              <Link to={`/watch/${item.id}`} className="lp-poster-card" key={`r1-${idx}`}>
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = '/bg-posters.png';
                  }}
                />
                <div className="lp-poster-card__rating">
                  <Star size={12} fill="#f5c518" color="#f5c518" />
                  <span>{item.rating}</span>
                </div>
                <div className="lp-poster-card__overlay">
                  <div className="lp-poster-play">
                    <Play size={18} fill="currentColor" />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.genre}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="lp-marquee-track lp-marquee-track--right">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => (
              <Link to={`/watch/${item.id}`} className="lp-poster-card" key={`r2-${idx}`}>
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = '/bg-posters.png';
                  }}
                />
                <div className="lp-poster-card__rating">
                  <Star size={12} fill="#f5c518" color="#f5c518" />
                  <span>{item.rating}</span>
                </div>
                <div className="lp-poster-card__overlay">
                  <div className="lp-poster-play">
                    <Play size={18} fill="currentColor" />
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.genre}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="lp-section lp-features-section">
        <div className="lp-section-head lp-reveal">
          <span className="lp-eyebrow">
            <Zap size={14} /> CÔNG NGHỆ &amp; TRẢI NGHIỆM
          </span>
          <h2>Thiết kế cho những tín đồ điện ảnh thực thụ</h2>
          <p>
            Mỗi khung hình, chuyển động và thao tác trên VIBIO được tinh chỉnh để mang lại cảm giác
            điện ảnh sống động ngay từ giây đầu tiên.
          </p>
        </div>

        <div className="lp-bento-grid">
          <article className="lp-bento-card lp-bento-card--wide lp-reveal">
            <div className="lp-bento-icon lp-bento-icon--red">
              <Zap size={24} />
            </div>
            <h3>Streaming HLS Siêu Tốc, Không Giật Lag</h3>
            <p>
              Tự động điều chỉnh độ phân giải từ HD đến 4K theo tốc độ mạng, cho phép tua nhanh tức
              thì và chuyển tập mượt mà không gián đoạn cảm xúc.
            </p>
            <div className="lp-wave-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </article>

          <article className="lp-bento-card lp-reveal" style={{ '--stagger': '0.1s' }}>
            <div className="lp-bento-icon lp-bento-icon--emerald">
              <ShieldCheck size={24} />
            </div>
            <h3>Không Quảng Cáo Làm Phiền</h3>
            <p>
              Tận hưởng mạch phim liền mạch từ cảnh mở đầu đến đoạn credit cuối cùng với chế độ
              rạp hát tối giản.
            </p>
          </article>

          <article className="lp-bento-card lp-reveal" style={{ '--stagger': '0.2s' }}>
            <div className="lp-bento-icon lp-bento-icon--gold">
              <Crown size={24} />
            </div>
            <h3>Chất Lượng 4K HDR &amp; Dolby</h3>
            <p>
              Độ tương phản sâu, dải màu rực rỡ và âm thanh đa chiều chân thực như đang ngồi tại
              hàng ghế VIP.
            </p>
          </article>

          <article className="lp-bento-card lp-bento-card--wide lp-reveal" style={{ '--stagger': '0.25s' }}>
            <div className="lp-bento-devices">
              <div className="lp-device-pill">
                <Tv size={20} /> Smart TV
              </div>
              <div className="lp-device-pill">
                <Laptop size={20} /> Laptop
              </div>
              <div className="lp-device-pill">
                <Smartphone size={20} /> Mobile
              </div>
            </div>
            <h3>Đồng Bộ Đa Thiết Bị Tức Thì</h3>
            <p>
              Bắt đầu xem trên máy tính, tiếp tục thưởng thức trên điện thoại hoặc Smart TV chỉ
              với một cú chạm.
            </p>
          </article>
        </div>
      </section>

      {/* Interactive Category Showcase */}
      <section id="catalog" className="lp-section lp-showcase-section">
        <div className="lp-section-head lp-reveal">
          <span className="lp-eyebrow">
            <Film size={14} /> KHÁM PHÁ CHUYÊN MỤC
          </span>
          <h2>Chọn gu phim của riêng bạn</h2>
        </div>

        <div className="lp-tabs-bar lp-reveal">
          {SHOWCASE_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`lp-tab-btn ${activeTab === cat.key ? 'is-active' : ''}`}
              onClick={() => setActiveTab(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="lp-showcase-panel lp-reveal" key={currentShowcase.key}>
          <div className="lp-showcase-panel__info">
            <span className="lp-showcase-tag">{currentShowcase.label}</span>
            <h3>{currentShowcase.featuredTitle}</h3>
            <p className="lp-showcase-desc">{currentShowcase.tagline}</p>
            <p className="lp-showcase-subdesc">{currentShowcase.featuredDesc}</p>

            <ul className="lp-showcase-list">
              {currentShowcase.highlights.map((h) => (
                <li key={h}>
                  <Check size={16} color="#00d23a" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="lp-showcase-actions">
              <Link to={currentShowcase.watchId} className="lp-btn-primary lp-btn-shimmer">
                <Play size={16} fill="currentColor" />
                Xem ngay
              </Link>
              <Link to={currentShowcase.route} className="lp-btn-ghost">
                Mở danh mục {currentShowcase.label}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="lp-showcase-panel__visual">
            <div className="lp-showcase-card-3d">
              <img
                src={currentShowcase.featuredPoster}
                alt={currentShowcase.featuredTitle}
                onError={(e) => {
                  e.currentTarget.src = '/bg-posters.png';
                }}
              />
              <div className="lp-showcase-card-glow" />
            </div>
          </div>
        </div>
      </section>

      {/* Experience Highlights Section (Non-commercial) */}
      <section id="vip" className="lp-section lp-vip-section">
        <div className="lp-section-head lp-reveal">
          <span className="lp-eyebrow">
            <Crown size={14} /> ĐẶC QUYỀN TRẢI NGHIỆM
          </span>
          <h2>Nâng tầm trải nghiệm giải trí</h2>
          <p>Mọi tính năng đều được mở sẵn miễn phí — chỉ cần chọn phim và thưởng thức ngay tại trang chủ.</p>
        </div>

        <div className="lp-pricing-grid">
          <div className="lp-price-card lp-reveal">
            <div className="lp-price-card__name">Xem Nhanh Trên Web</div>
            <div className="lp-price-card__price">
              HD 1080p
            </div>
            <p className="lp-price-card__note">Trải nghiệm ngay lập tức, không cần đăng ký hay cài đặt.</p>
            <ul className="lp-price-features">
              <li>
                <Check size={16} color="#00d23a" /> Truy cập kho phim chọn lọc
              </li>
              <li>
                <Check size={16} color="#00d23a" /> Tải trang nhanh, phát ổn định
              </li>
              <li>
                <Check size={16} color="#00d23a" /> Xem ngay lập tức trên trình duyệt
              </li>
            </ul>
            <Link to="/home" className="lp-price-btn lp-price-btn--outline">
              Vào xem ngay
            </Link>
          </div>

          <div className="lp-price-card lp-price-card--popular lp-reveal" style={{ '--stagger': '0.1s' }}>
            <div className="lp-popular-ribbon">NỔI BẬT NHẤT</div>
            <div className="lp-price-card__name">VIBIO Cinema</div>
            <div className="lp-price-card__price lp-price-card__price--gold">
              4K HDR
            </div>
            <p className="lp-price-card__note">Trải nghiệm điện ảnh không giới hạn, hoàn toàn miễn phí.</p>
            <ul className="lp-price-features">
              <li>
                <Check size={16} color="#d4af37" /> Chất lượng 4K HDR &amp; âm thanh sống động
              </li>
              <li>
                <Check size={16} color="#d4af37" /> Xem mượt trên nhiều thiết bị
              </li>
              <li>
                <Check size={16} color="#d4af37" /> Không quảng cáo làm phiền
              </li>
              <li>
                <Check size={16} color="#d4af37" /> Kho phim Galaxy Play &amp; HBO GO
              </li>
            </ul>
            <Link to="/home" className="lp-price-btn lp-price-btn--gold lp-btn-shimmer">
              Trải nghiệm VIBIO ngay
            </Link>
          </div>

          <div className="lp-price-card lp-reveal" style={{ '--stagger': '0.2s' }}>
            <div className="lp-price-card__name">Kho Phim Đa Dạng</div>
            <div className="lp-price-card__price">
              24/7
            </div>
            <p className="lp-price-card__note">Nội dung phong phú cho nhu cầu giải trí mỗi ngày.</p>
            <ul className="lp-price-features">
              <li>
                <Check size={16} color="#00d8ff" /> Phim bộ, phim lẻ, anime &amp; thiếu nhi
              </li>
              <li>
                <Check size={16} color="#00d8ff" /> Hỗ trợ phụ đề &amp; thuyết minh
              </li>
              <li>
                <Check size={16} color="#00d8ff" /> Cập nhật phim mới liên tục
              </li>
            </ul>
            <Link to="/home" className="lp-price-btn lp-price-btn--outline">
              Khám phá ngay
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="lp-section lp-faq-section">
        <div className="lp-section-head lp-reveal">
          <span className="lp-eyebrow">CÂU HỎI THƯỜNG GẶP</span>
          <h2>Mọi điều bạn cần biết về VIBIO</h2>
        </div>

        <div className="lp-faq-list lp-reveal">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div className={`lp-faq-item ${isOpen ? 'is-open' : ''}`} key={item.q}>
                <button
                  type="button"
                  className="lp-faq-trigger"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={20} className="lp-faq-chevron" />
                </button>
                <div className="lp-faq-body">
                  <div className="lp-faq-body__inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="lp-final-cta lp-reveal">
        <div className="lp-final-cta__box">
          <span className="lp-eyebrow">SẴN SÀNG THƯỞNG THỨC?</span>
          <h2>Bấm Play và bước vào thế giới điện ảnh ngay bây giờ</h2>
          <p>Không cần đăng ký rườm rà — toàn bộ kho phim VIBIO đã sẵn sàng chờ bạn khám phá.</p>
          <Link to="/home" className="lp-cta-main lp-btn-shimmer">
            <span className="lp-cta-main__icon">
              <Play size={20} fill="currentColor" />
            </span>
            <span>Mở VIBIO Trang Chủ</span>
            <ArrowRight size={18} className="lp-cta-arrow" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-footer__inner">
          <div className="lp-logo">
            <span className="lp-logo__text">
              VIBI<span className="lp-logo__o">O</span>
            </span>
          </div>
          <p>© 2026 VIBIO Streaming Platform. Trải nghiệm điện ảnh trực tuyến đỉnh cao.</p>
          <div className="lp-footer__links">
            <Link to="/home">Trang chủ</Link>
            <Link to="/movies">Phim Điện Ảnh</Link>
            <Link to="/series">Phim Bộ</Link>
            <Link to="/galaxy">Galaxy Play</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

