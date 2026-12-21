import { useState, useRef, useEffect } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { Play, Star, Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  CURATED_MOVIES,
  CONAN_CURATED,
  fetchPhimApiCatalog,
  fetchPhimApiPage
} from '../data/movieCatalog';
import './HomePage.css';
import './WatchPage.css';

function getCategoryEndpoint(title, page) {
  switch (title) {
    case 'Galaxy Play':
      return `https://phimapi.com/v1/api/quoc-gia/viet-nam?page=${page}&limit=30`;
    case 'Phim Xu Hướng':
      return `https://phimapi.com/danh-sach/phim-moi-cap-nhat?page=${page}`;
    case 'Phim Hành Động':
      return `https://phimapi.com/v1/api/the-loai/hanh-dong?page=${page}&limit=30`;
    case 'Phim Bộ':
      return `https://phimapi.com/v1/api/danh-sach/phim-bo?page=${page}&limit=30`;
    case 'Phim Điện Ảnh':
      return `https://phimapi.com/v1/api/danh-sach/phim-le?page=${page}&limit=30`;
    case 'Truyền hình':
      return `https://phimapi.com/v1/api/danh-sach/tv-shows?page=${page}&limit=30`;
    case 'HBO GO':
      return `https://phimapi.com/v1/api/the-loai/vien-tuong?page=${page}&limit=30`;
    case 'Thiếu nhi':
      return `https://phimapi.com/v1/api/danh-sach/hoat-hinh?page=${page}&limit=30`;
    default:
      return `https://phimapi.com/danh-sach/phim-moi-cap-nhat?page=${page}`;
  }
}

function getCuratedForCategory(title) {
  if (title === 'Phim Bộ') {
    return CURATED_MOVIES.filter((m) =>
      [
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        'vn-vung-dat-quy-du-2026',
        'wwz',
        'ttb',
        'cp-1',
        'cp2-1',
        'vn-bat-kha-chien-bai-phan-1',
        'vn-bat-kha-chien-bai-phan-2',
        'vn-bat-kha-chien-bai-phan-3',
        'vn-bat-kha-chien-bai-phan-4'
      ].includes(m.id)
    );
  }
  if (title === 'Phim Điện Ảnh') {
    return [
      ...CURATED_MOVIES.filter((m) => ['wwz', 'ttb', 'jp1', 'sat-thu-john-wick-phan-4'].includes(m.id)),
      ...CONAN_CURATED
    ];
  }
  if (title === 'Phim Hành Động') {
    return CURATED_MOVIES.filter((m) => m.id.toString().includes('john-wick') || ['1', '2', '7'].includes(m.id));
  }
  if (title === 'Thiếu nhi') {
    const kidsFeaturedIds = [
      'vn-sieu-dao-chich-kaito-kid',
      'vn-ao-thuat-gia-kaito-1412',
      'vn-dao-kiem-than-vuc-phan-1',
      'vn-dao-kiem-than-vuc-phan-2',
      'vn-dao-kiem-than-vuc-phan-3',
      'vn-dao-kiem-than-vuc-extra-edition',
      'vn-dao-kiem-than-vuc-ranh-gioi-hu-ao-ngoai-truyen-2',
      'vn-aria-in-the-starless-night-2021',
      'vn-sword-art-online-progressive-khuc-scherzo-duoi-hoang-hon-am-dam'
    ];
    return [
      ...CURATED_MOVIES.filter((m) => kidsFeaturedIds.includes(m.id)),
      ...CONAN_CURATED
    ];
  }
  return [];
}

// eslint-disable-next-line react/prop-types
const CategoryPage = ({ title }) => {
  const bgVideoRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const storagePageKey = `vibio_cat_page:${title}`;
  const urlPageRaw = searchParams.get('page');
  const savedPageRaw = typeof window !== 'undefined' ? sessionStorage.getItem(storagePageKey) : null;
  const parsedUrlPage = urlPageRaw ? parseInt(urlPageRaw, 10) : NaN;
  const parsedSavedPage = savedPageRaw ? parseInt(savedPageRaw, 10) : NaN;
  const page =
    !Number.isNaN(parsedUrlPage) && parsedUrlPage >= 1
      ? parsedUrlPage
      : (!Number.isNaN(parsedSavedPage) && parsedSavedPage >= 1 ? parsedSavedPage : 1);

  const [totalPages, setTotalPages] = useState(1);
  const [jumpInput, setJumpInput] = useState('');
  const [filterText, setFilterText] = useState('');
  const [dynamicMovies, setDynamicMovies] = useState([]);
  const [loadingDynamic, setLoadingDynamic] = useState(false);
  const [searchMovies, setSearchMovies] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const currentRoute = `${location.pathname}${page > 1 ? `?page=${page}` : ''}`;
  const scrollRestoredRef = useRef(false);

  useEffect(() => {
    setTotalPages(1);
    setJumpInput('');
    setFilterText('');
    scrollRestoredRef.current = false;
  }, [title]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(storagePageKey, String(page));
    }
    if (!urlPageRaw && page > 1) {
      setSearchParams({ page: String(page) }, { replace: true });
    }
    scrollRestoredRef.current = false;
  }, [page, storagePageKey, urlPageRaw, setSearchParams]);

  useEffect(() => {
    if (title === 'TV Show') return;

    const controller = new AbortController();
    const url = getCategoryEndpoint(title, page);
    setLoadingDynamic(true);

    fetchPhimApiPage(url, { signal: controller.signal })
      .then(({ items, pagination }) => {
        setDynamicMovies(items);
        if (pagination?.totalPages && Number(pagination.totalPages) >= 1) {
          setTotalPages(Number(pagination.totalPages));
        } else if (items.length > 0) {
          setTotalPages((prev) => Math.max(prev, page));
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Error fetching dynamic movies:', err);
          setDynamicMovies([]);
        }
      })
      .finally(() => setLoadingDynamic(false));

    return () => controller.abort();
  }, [title, page]);

  useEffect(() => {
    const q = filterText.trim();
    if (!q || title === 'TV Show') {
      setSearchMovies([]);
      setLoadingSearch(false);
      return;
    }

    const controller = new AbortController();
    setLoadingSearch(true);
    const timer = setTimeout(() => {
      fetchPhimApiCatalog(
        `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(q)}&limit=30`,
        { signal: controller.signal }
      )
        .then((items) => setSearchMovies(items))
        .catch((err) => {
          if (err.name !== 'AbortError') {
            console.error('Error searching movies:', err);
            setSearchMovies([]);
          }
        })
        .finally(() => setLoadingSearch(false));
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filterText, title]);

  /* Auto-unmute video nền khi user tương tác */
  useEffect(() => {
    const unmute = () => {
      if (bgVideoRef.current) {
        bgVideoRef.current.muted = false;
        bgVideoRef.current.play().catch(() => {});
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

  let movies = [];
  if (title === 'TV Show') {
    movies = Array.from({ length: 30 }).map((_, idx) => {
      const ep = idx + 1;
      return {
        id: `ongtrum-${ep}`,
        to: `/watch/900?ep=${ep}`,
        title: `Ông Trùm - Tập ${ep}`,
        image: 'https://img.youtube.com/vi/xT3qQO0jark/hqdefault.jpg',
        rating: `Tập ${ep}`,
        isNew: false
      };
    });
  } else {
    const curated = page === 1 ? getCuratedForCategory(title) : [];
    const seenIds = new Set(curated.map((m) => String(m.id)));
    const seenTitles = new Set(curated.map((m) => (m.rawTitle || m.title).toLowerCase()));
    const combined = [...curated];
    for (const item of dynamicMovies) {
      const itemId = String(item.id);
      const itemTitle = (item.rawTitle || item.title).toLowerCase();
      if (!seenIds.has(itemId) && !seenTitles.has(itemTitle)) {
        seenIds.add(itemId);
        seenTitles.add(itemTitle);
        combined.push(item);
      }
    }
    movies = combined;
  }

  const normalizedFilter = filterText.trim().toLowerCase();
  let visibleMovies = movies;
  if (normalizedFilter) {
    const categoryCurated = title === 'TV Show' ? movies : getCuratedForCategory(title);
    const allPool = [...categoryCurated, ...CURATED_MOVIES, ...dynamicMovies, ...searchMovies];
    const filteredIds = new Set();
    const filteredTitles = new Set();
    visibleMovies = [];

    for (const m of allPool) {
      const mTitle = (m.title || '').toLowerCase();
      const mRaw = (m.rawTitle || '').toLowerCase();
      const mSub = (m.subtitle || '').toLowerCase();
      const matches =
        mTitle.includes(normalizedFilter) ||
        mRaw.includes(normalizedFilter) ||
        mSub.includes(normalizedFilter) ||
        searchMovies.some((sm) => String(sm.id) === String(m.id));
      if (!matches) continue;

      const mId = String(m.id);
      const keyTitle = (m.rawTitle || m.title || '').toLowerCase();
      if (!filteredIds.has(mId) && !filteredTitles.has(keyTitle)) {
        filteredIds.add(mId);
        filteredTitles.add(keyTitle);
        visibleMovies.push(m);
      }
    }
  }

  const goToPage = (targetPage) => {
    const safeTotal = Math.max(1, totalPages || 1, page);
    const clamped = Math.min(Math.max(1, targetPage), safeTotal);
    if (clamped === page) return;
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(storagePageKey, String(clamped));
      sessionStorage.removeItem(`vibio_scroll:${location.pathname}${clamped > 1 ? `?page=${clamped}` : ''}`);
    }
    setSearchParams(clamped > 1 ? { page: String(clamped) } : {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (loadingDynamic || dynamicMovies.length === 0 || scrollRestoredRef.current) return;
    scrollRestoredRef.current = true;
    const savedY = sessionStorage.getItem(`vibio_scroll:${currentRoute}`);
    if (savedY) {
      const y = parseInt(savedY, 10);
      if (!Number.isNaN(y) && y > 0) {
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
      sessionStorage.removeItem(`vibio_scroll:${currentRoute}`);
    }
  }, [loadingDynamic, dynamicMovies.length, currentRoute]);

  const getPageNumbers = () => {
    const total = Math.max(1, totalPages || 1, page);
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, page - 2);
    const end = Math.min(total - 1, page + 2);
    if (start > 2) pages.push('ellipsis-left');
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < total - 1) pages.push('ellipsis-right');
    pages.push(total);
    return pages;
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isNaN(num)) {
      goToPage(num);
      setJumpInput('');
    }
  };

  return (
    <div className="home-container" style={{ padding: '100px 3rem 5rem 3rem', minHeight: '100vh', background: 'transparent', position: 'relative', zIndex: 1 }}>
      {/* Video Background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden' }}>
        <video
          ref={bgVideoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.25) saturate(0.7)',
          }}
        >
          <source src="/videos/Resident Evil 9 Requiem - Official Trailer  State of Play 2026 - IGN (1080p, h264).mp4" type="video/mp4" />
        </video>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 30%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.7) 100%)'
        }} />
      </div>

      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ marginBottom: '1.75rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
          <h1 style={{ fontSize: '2.3rem', fontWeight: '800' }}>{title}</h1>
          <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.08)', padding: '4px 12px', borderRadius: '999px' }}>
            {normalizedFilter
              ? `${visibleMovies.length} kết quả cho "${filterText.trim()}"`
              : `${visibleMovies.length} phim • Trang ${page}${totalPages > 1 ? ` / ${totalPages}` : ''}`}
          </span>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '999px', padding: '6px 14px' }}>
            <Search size={16} color="rgba(255,255,255,0.65)" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Lọc nhanh phim..."
              style={{ background: 'transparent', color: '#fff', fontSize: '0.9rem', width: '180px' }}
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText('')}
                aria-label="Xóa từ khóa lọc"
                style={{ background: 'transparent', color: 'rgba(255,255,255,0.65)', display: 'flex', alignItems: 'center' }}
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
          gap: '1.5rem'
        }}>
          {(loadingDynamic || loadingSearch) && visibleMovies.length === 0
            ? Array.from({ length: 12 }).map((_, idx) => (
                <div className="home-movie-card--skeleton" key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div className="home-movie-poster" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line skeleton-line--short" />
                </div>
              ))
            : visibleMovies.map((movie) => (
                <Link
                  to={movie.to || `/watch/${movie.id}`}
                  state={{ movie, returnTo: currentRoute }}
                  onClick={() => {
                    sessionStorage.setItem(`vibio_scroll:${currentRoute}`, String(window.scrollY));
                    sessionStorage.setItem(
                      'vibio_watch_return',
                      JSON.stringify({ id: String(movie.id), returnTo: currentRoute })
                    );
                    const compactPlaylist = visibleMovies
                      .filter((m) => m && m.id && !String(m.id).startsWith('ongtrum-'))
                      .slice(0, 40)
                      .map((m) => ({
                        id: m.id,
                        title: m.title,
                        rawTitle: m.rawTitle || '',
                        image: m.image || '',
                        to: m.to || ''
                      }));
                    sessionStorage.setItem('vibio_active_playlist', JSON.stringify(compactPlaylist));
                  }}
                  key={movie.id}
                  style={{ position: 'relative', cursor: 'pointer', transition: 'transform 0.3s', textDecoration: 'none', color: 'inherit' }}
                  className="movie-card"
                >
                  <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '10px', aspectRatio: '2/3', background: '#16161d' }}>
                    <img
                      src={movie.image}
                      alt={movie.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = '/bg-posters.png';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'rgba(0,0,0,0.5)',
                        opacity: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'opacity 0.2s'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = 1; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = 0; }}
                    >
                      <div style={{ background: '#00d23a', borderRadius: '50%', padding: '15px' }}>
                        <Play size={24} fill="#000" color="#000" />
                      </div>
                    </div>
                    {(movie.isNew || movie.badge) && (
                      <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#e50914', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold' }}>
                        {movie.badge || 'MỚI'}
                      </div>
                    )}
                  </div>
                  <div style={{ marginTop: '0.75rem' }}>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: '600', marginBottom: '0.25rem' }}>{movie.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ffb400', fontSize: '0.85rem' }}>
                      <Star size={14} fill="currentColor" /> {movie.rating}
                    </div>
                  </div>
                </Link>
              ))}
        </div>

        {!loadingDynamic && !loadingSearch && visibleMovies.length === 0 && (
          <div style={{ padding: '3rem 0', textAlign: 'center', color: 'rgba(255,255,255,0.65)' }}>
            <p style={{ marginBottom: '1rem' }}>Không tìm thấy phim phù hợp.</p>
            {(normalizedFilter || page > 1) && (
              <button
                type="button"
                onClick={() => {
                  setFilterText('');
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem(storagePageKey, '1');
                  }
                  setSearchParams({});
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  fontWeight: 600
                }}
              >
                {normalizedFilter ? 'Xóa bộ lọc' : 'Quay về Trang 1'}
              </button>
            )}
          </div>
        )}

        {title !== 'TV Show' && !normalizedFilter && (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0.55rem', marginTop: '3rem' }}>
            <button
              type="button"
              disabled={page <= 1 || loadingDynamic}
              onClick={() => goToPage(page - 1)}
              aria-label="Trang trước"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: page <= 1 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: page <= 1 ? 'rgba(255,255,255,0.3)' : '#fff',
                cursor: page <= 1 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <ChevronLeft size={18} />
            </button>

            {getPageNumbers().map((item, idx) =>
              typeof item === 'string' ? (
                <span
                  key={`${item}-${idx}`}
                  style={{
                    color: 'rgba(255,255,255,0.5)',
                    padding: '0 6px',
                    fontWeight: 700,
                    userSelect: 'none'
                  }}
                >
                  ...
                </span>
              ) : (
                <button
                  key={`page-${item}`}
                  type="button"
                  disabled={loadingDynamic}
                  onClick={() => goToPage(item)}
                  aria-current={item === page ? 'page' : undefined}
                  style={{
                    minWidth: '40px',
                    height: '40px',
                    padding: '0 12px',
                    borderRadius: '10px',
                    background:
                      item === page
                        ? 'linear-gradient(135deg, #e50914, #ff3b30)'
                        : 'rgba(255,255,255,0.08)',
                    border:
                      item === page
                        ? '1px solid #ff4d4d'
                        : '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontWeight: item === page ? 800 : 600,
                    fontSize: '0.92rem',
                    boxShadow: item === page ? '0 6px 18px rgba(229, 9, 20, 0.45)' : 'none',
                    cursor: loadingDynamic ? 'wait' : 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              disabled={loadingDynamic || page >= totalPages}
              onClick={() => goToPage(page + 1)}
              aria-label="Trang sau"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: page >= totalPages ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: page >= totalPages ? 'rgba(255,255,255,0.3)' : '#fff',
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <ChevronRight size={18} />
            </button>

            {totalPages > 7 && (
              <form
                onSubmit={handleJumpSubmit}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginLeft: '0.75rem',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  padding: '4px 8px'
                }}
              >
                <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>Đến trang</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  placeholder={String(page)}
                  style={{
                    width: '58px',
                    background: 'rgba(0,0,0,0.45)',
                    color: '#fff',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    fontSize: '0.85rem',
                    textAlign: 'center'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '5px 10px',
                    borderRadius: '6px',
                    background: 'rgba(255,255,255,0.16)',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  Đi
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      <Link to="/home" style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        zIndex: 5,
        background: 'rgba(15,15,20,0.8)',
        padding: '0.8rem 1.5rem',
        borderRadius: '30px',
        color: 'white',
        fontWeight: 'bold',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        ← Trở về Trang chủ
      </Link>
    </div>
  );
};

export default CategoryPage;
