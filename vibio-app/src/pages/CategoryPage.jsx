import { useState, useRef, useEffect } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { Play, Star, Search, ChevronLeft, ChevronRight, X, Globe, Flame, MessageCircle } from 'lucide-react';
import WatermarkWaveBg from '../components/WatermarkWaveBg';
import NotificationBell from '../components/NotificationBell';
import {
  CURATED_MOVIES,
  CONAN_CURATED,
  WORLD_COUNTRIES,
  WORLD_GENRES,
  fetchPhimApiCatalog,
  fetchPhimApiPage,
  fetchNguonCMultiPage,
  mergeUniqueMovies,
  searchAllMovies,
  stripVietnameseAccents
} from '../data/movieCatalog';
import './HomePage.css';
import './WatchPage.css';

const SPECIAL_LIST_GENRES = new Set([
  'phim-thuyet-minh',
  'phim-long-tieng',
  'phim-vietsub',
  'phim-bo',
  'phim-le',
  'hoat-hinh',
  'tv-shows'
]);

function getNguonCCategoryBaseUrl(title) {
  switch (title) {
    case 'Phim Bộ':
      return 'https://phim.nguonc.com/api/films/danh-sach/phim-bo';
    case 'Phim Điện Ảnh':
      return 'https://phim.nguonc.com/api/films/danh-sach/phim-le';
    case 'Thiếu nhi':
      return 'https://phim.nguonc.com/api/films/danh-sach/hoat-hinh';
    case 'Truyền hình':
      return 'https://phim.nguonc.com/api/films/danh-sach/tv-shows';
    default:
      return 'https://phim.nguonc.com/api/films/phim-moi-cap-nhat';
  }
}

function getCategoryEndpoint(title, page, country = '', genre = '') {
  const params = new URLSearchParams({ page: String(page), limit: '64' });

  if (genre === '__trending__') {
    if (country) {
      return `https://phimapi.com/v1/api/quoc-gia/${country}?${params.toString()}`;
    }
    return `https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=${page}`;
  }

  if (SPECIAL_LIST_GENRES.has(genre)) {
    if (country) params.set('country', country);
    return `https://phimapi.com/v1/api/danh-sach/${genre}?${params.toString()}`;
  }

  let basePath = '';
  switch (title) {
    case 'Galaxy Play':
      basePath = country ? `/v1/api/quoc-gia/${country}` : '/v1/api/quoc-gia/viet-nam';
      break;
    case 'Phim Hành Động':
      basePath = '/v1/api/the-loai/hanh-dong';
      break;
    case 'Phim Bộ':
      basePath = '/v1/api/danh-sach/phim-bo';
      break;
    case 'Phim Điện Ảnh':
      basePath = '/v1/api/danh-sach/phim-le';
      break;
    case 'Truyền hình':
      basePath = '/v1/api/danh-sach/tv-shows';
      break;
    case 'HBO GO':
      basePath = '/v1/api/the-loai/vien-tuong';
      break;
    case 'Thiếu nhi':
      basePath = '/v1/api/danh-sach/hoat-hinh';
      break;
    case 'Phim Xu Hướng':
    case 'Phim Toàn Thế Giới':
    default:
      if (genre) {
        basePath = `/v1/api/the-loai/${genre}`;
      } else if (country) {
        basePath = `/v1/api/quoc-gia/${country}`;
      } else {
        return `https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=${page}`;
      }
  }

  if (country && !basePath.includes('/quoc-gia/')) {
    params.set('country', country);
  }
  if (genre && !basePath.includes('/the-loai/')) {
    params.set('category', genre);
  } else if (genre && basePath.includes('/the-loai/')) {
    basePath = `/v1/api/the-loai/${genre}`;
  }

  return `https://phimapi.com${basePath}?${params.toString()}`;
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
      'shaun-1',
      'shaun-2',
      'shaun-3',
      'vn-chu-cuu-shaun-phan-4',
      'shaun-5',
      'shaun-6',
      'shaun-7',
      'vn-cuu-que-ra-pho',
      'vn-chu-cuu-shaun-nguoi-ban-ngoai-hanh-tinh',
      'vn-shaun-the-sheep-the-flight-before-christmas',
      'vn-shaun-the-sheep-quai-la-ghe-nha',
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
  if (title === 'Phim Xu Hướng' || title === 'Phim Toàn Thế Giới') {
    return CURATED_MOVIES;
  }
  return [];
}

// eslint-disable-next-line react/prop-types
const CategoryPage = ({ title }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const storagePageKey = `vibio_cat_page:${title}`;
  const urlPageRaw = searchParams.get('page');
  const urlCountry = searchParams.get('country') || '';
  const urlGenre = searchParams.get('genre') || '';
  const urlSearchQuery = searchParams.get('q') || '';
  const savedPageRaw = typeof window !== 'undefined' ? sessionStorage.getItem(storagePageKey) : null;
  const parsedUrlPage = urlPageRaw ? parseInt(urlPageRaw, 10) : NaN;
  const parsedSavedPage = savedPageRaw ? parseInt(savedPageRaw, 10) : NaN;
  const page =
    !Number.isNaN(parsedUrlPage) && parsedUrlPage >= 1
      ? parsedUrlPage
      : (!Number.isNaN(parsedSavedPage) && parsedSavedPage >= 1 && !urlCountry && !urlGenre ? parsedSavedPage : 1);

  const [totalPages, setTotalPages] = useState(1);
  const [jumpInput, setJumpInput] = useState('');
  const [filterText, setFilterText] = useState(urlSearchQuery);
  const [dynamicMovies, setDynamicMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loadingDynamic, setLoadingDynamic] = useState(false);
  const [searchMovies, setSearchMovies] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [searchNextPage, setSearchNextPage] = useState(2);
  const currentParams = new URLSearchParams();
  if (page > 1) currentParams.set('page', String(page));
  if (urlCountry) currentParams.set('country', urlCountry);
  if (urlGenre) currentParams.set('genre', urlGenre);
  const currentQuery = currentParams.toString();
  const currentRoute = `${location.pathname}${currentQuery ? `?${currentQuery}` : ''}`;
  const scrollRestoredRef = useRef(false);

  useEffect(() => {
    setTotalPages(1);
    setJumpInput('');
    setFilterText(urlSearchQuery);
    scrollRestoredRef.current = false;
  }, [title, urlSearchQuery]);

  useEffect(() => {
    if (typeof window !== 'undefined' && !urlCountry && !urlGenre) {
      sessionStorage.setItem(storagePageKey, String(page));
    }
    if (!urlPageRaw && page > 1 && !urlCountry && !urlGenre) {
      setSearchParams({ page: String(page) }, { replace: true });
    }
    scrollRestoredRef.current = false;
  }, [page, storagePageKey, urlPageRaw, urlCountry, urlGenre, setSearchParams]);

  useEffect(() => {
    if (title === 'TV Show') return;

    const controller = new AbortController();
    let active = true;
    const apiPage1 = page * 2 - 1;
    const apiPage2 = page * 2;
    const url1 = getCategoryEndpoint(title, apiPage1, urlCountry, urlGenre);
    const url2 = getCategoryEndpoint(title, apiPage2, urlCountry, urlGenre);
    const isTrendingPrimary = url1.includes('phim-moi-cap-nhat');
    const shouldBlendGlobal = !urlCountry && !urlGenre;

    setLoadingDynamic(true);
    setDynamicMovies([]);
    setTrendingMovies([]);

    fetchPhimApiPage(url1, { signal: controller.signal })
      .then((res1) => {
        if (!active) return;
        setDynamicMovies((prev) => mergeUniqueMovies(res1.items, prev));
        const rawTotal = Number(res1.pagination?.totalPages || 0);
        if (rawTotal >= 1) {
          setTotalPages(Math.max(1, Math.ceil(rawTotal / 2)));
        } else if (res1.items.length > 0) {
          setTotalPages((prev) => Math.max(prev, page));
        }
        setLoadingDynamic(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.name !== 'AbortError') {
          console.error('Error fetching primary page 1:', err);
          setLoadingDynamic(false);
        }
      });

    fetchPhimApiPage(url2, { signal: controller.signal })
      .then((res2) => {
        if (!active) return;
        if (res2.items?.length) {
          setDynamicMovies((prev) => mergeUniqueMovies(prev, res2.items));
        }
      })
      .catch(() => {});

    if (shouldBlendGlobal) {
      const nguoncStart = (page - 1) * 3 + 1;
      const nguoncPages = [nguoncStart, nguoncStart + 1, nguoncStart + 2];
      const globalTasks = [
        !isTrendingPrimary
          ? fetchPhimApiCatalog(`https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=${apiPage1}`, {
            signal: controller.signal
          }).then((items) => items.map((t) => ({ ...t, badge: t.badge || 'Trending' }))).catch(() => [])
          : Promise.resolve([]),
        !isTrendingPrimary
          ? fetchPhimApiCatalog(`https://phimapi.com/danh-sach/phim-moi-cap-nhat-v3?page=${apiPage2}`, {
            signal: controller.signal
          }).then((items) => items.map((t) => ({ ...t, badge: t.badge || 'Trending' }))).catch(() => [])
          : Promise.resolve([]),
        fetchNguonCMultiPage(getNguonCCategoryBaseUrl(title), nguoncPages, {
          signal: controller.signal
        }).catch(() => [])
      ];

      Promise.all(globalTasks).then(([trend1, trend2, nguoncItems]) => {
        if (!active) return;
        setTrendingMovies(mergeUniqueMovies(trend1, trend2, nguoncItems));
        setLoadingDynamic(false);
      });
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [title, page, urlCountry, urlGenre]);

  useEffect(() => {
    const q = filterText.trim();
    if (!q || title === 'TV Show') {
      setSearchMovies([]);
      setSearchHasMore(false);
      setSearchNextPage(2);
      setLoadingSearch(false);
      return;
    }

    const controller = new AbortController();
    setLoadingSearch(true);
    const timer = setTimeout(() => {
      searchAllMovies(q, {
        page: 1,
        signal: controller.signal,
        extraLocal: getCuratedForCategory(title)
      })
        .then(({ items, hasMore }) => {
          setSearchMovies(items);
          setSearchHasMore(hasMore);
          setSearchNextPage(3);
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            console.error('Error searching movies:', err);
            setSearchMovies([]);
            setSearchHasMore(false);
          }
        })
        .finally(() => setLoadingSearch(false));
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filterText, title]);

  const handleLoadMoreSearch = () => {
    const q = filterText.trim();
    if (!q || loadingSearch || !searchHasMore) return;
    setLoadingSearch(true);
    searchAllMovies(q, { page: searchNextPage })
      .then(({ items, hasMore }) => {
        setSearchMovies((prev) => {
          const seenIds = new Set(prev.map((m) => String(m.id)));
          const seenTitles = new Set(prev.map((m) => stripVietnameseAccents(m.rawTitle || m.title || '')));
          const merged = [...prev];
          for (const item of items) {
            const itemId = String(item.id);
            const norm = stripVietnameseAccents(item.rawTitle || item.title || '');
            if (!seenIds.has(itemId) && (!norm || !seenTitles.has(norm))) {
              seenIds.add(itemId);
              if (norm) seenTitles.add(norm);
              merged.push(item);
            }
          }
          return merged;
        });
        setSearchHasMore(hasMore);
        setSearchNextPage((p) => p + 1);
      })
      .catch((err) => console.error('Error loading more search results:', err))
      .finally(() => setLoadingSearch(false));
  };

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
    const curated =
      page === 1 && !urlCountry && !urlGenre
        ? mergeUniqueMovies(getCuratedForCategory(title), CURATED_MOVIES, CONAN_CURATED)
        : [];
    movies = mergeUniqueMovies(curated, dynamicMovies, trendingMovies);
  }

  const normalizedFilter = stripVietnameseAccents(filterText);
  let visibleMovies = movies;
  if (normalizedFilter) {
    const categoryCurated = title === 'TV Show' ? movies : getCuratedForCategory(title);
    const localMatchPool = [...categoryCurated, ...CURATED_MOVIES, ...CONAN_CURATED, ...dynamicMovies, ...trendingMovies].filter((m) => {
      const hay = stripVietnameseAccents(`${m.title || ''} ${m.rawTitle || ''} ${m.subtitle || ''} ${m.id || ''}`);
      return hay.includes(normalizedFilter);
    });
    visibleMovies = mergeUniqueMovies(localMatchPool, searchMovies);
  }

  const updateCategoryQuery = ({ nextPage = 1, nextCountry = urlCountry, nextGenre = urlGenre }) => {
    const nextParams = {};
    if (nextPage > 1) nextParams.page = String(nextPage);
    if (nextCountry) nextParams.country = nextCountry;
    if (nextGenre) nextParams.genre = nextGenre;
    if (typeof window !== 'undefined' && !nextCountry && !nextGenre) {
      sessionStorage.setItem(storagePageKey, String(nextPage));
    }
    setSearchParams(nextParams);
  };

  const goToPage = (targetPage) => {
    const safeTotal = Math.max(1, totalPages || 1, page);
    const clamped = Math.min(Math.max(1, targetPage), safeTotal);
    if (clamped === page) return;
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams();
      if (clamped > 1) q.set('page', String(clamped));
      if (urlCountry) q.set('country', urlCountry);
      if (urlGenre) q.set('genre', urlGenre);
      const qs = q.toString();
      sessionStorage.removeItem(`vibio_scroll:${location.pathname}${qs ? `?${qs}` : ''}`);
    }
    updateCategoryQuery({ nextPage: clamped });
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
      {/* Animated Watermark Wave Background */}
      <WatermarkWaveBg variant="fixed wm-wave-bg--subtle" />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ marginBottom: '1.75rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
          <h1 style={{ fontSize: '2.3rem', fontWeight: '800' }}>{title}</h1>
          <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.08)', padding: '4px 12px', borderRadius: '999px' }}>
            {normalizedFilter
              ? `${visibleMovies.length} kết quả cho "${filterText.trim()}"`
              : `${visibleMovies.length} phim • Trang ${page}${totalPages > 1 ? ` / ${totalPages}` : ''}`}
          </span>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
            {title !== 'TV Show' && (
              <>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '999px', padding: '6px 12px' }}>
                  <Globe size={15} color="#00d23a" />
                  <select
                    value={urlCountry}
                    onChange={(e) => updateCategoryQuery({ nextPage: 1, nextCountry: e.target.value })}
                    aria-label="Lọc theo quốc gia"
                    style={{ background: 'transparent', color: '#fff', fontSize: '0.86rem', border: 'none', outline: 'none', cursor: 'pointer' }}
                  >
                    {WORLD_COUNTRIES.map((c) => (
                      <option key={c.slug || 'all'} value={c.slug} style={{ background: '#141418', color: '#fff' }}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '999px', padding: '6px 12px' }}>
                  <Flame size={15} color="#ff4d4d" />
                  <select
                    value={urlGenre}
                    onChange={(e) => updateCategoryQuery({ nextPage: 1, nextGenre: e.target.value })}
                    aria-label="Lọc theo thể loại"
                    style={{ background: 'transparent', color: '#fff', fontSize: '0.86rem', border: 'none', outline: 'none', cursor: 'pointer' }}
                  >
                    {WORLD_GENRES.map((g) => (
                      <option key={g.slug || 'default'} value={g.slug} style={{ background: '#141418', color: '#fff' }}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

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
            <NotificationBell />
          </div>
        </div>

        {title !== 'TV Show' && (
          <div className="cat-quick-pills" aria-label="Lọc nhanh quốc gia và thể loại">
            <button
              type="button"
              onClick={() => updateCategoryQuery({ nextPage: 1, nextCountry: '', nextGenre: '' })}
              className={`cat-quick-pill ${!urlCountry && !urlGenre ? 'cat-quick-pill--active' : ''}`}
            >
              Tất cả thế giới
            </button>
            {WORLD_GENRES.filter((g) => g.slug).map((g) => (
              <button
                key={`cat-g-${g.slug}`}
                type="button"
                onClick={() => updateCategoryQuery({ nextPage: 1, nextGenre: urlGenre === g.slug ? '' : g.slug })}
                className={`cat-quick-pill ${urlGenre === g.slug ? 'cat-quick-pill--active' : ''}`}
              >
                {g.label}
              </button>
            ))}
            {WORLD_COUNTRIES.filter((c) => c.slug).map((c) => (
              <button
                key={`cat-c-${c.slug}`}
                type="button"
                onClick={() => updateCategoryQuery({ nextPage: 1, nextCountry: urlCountry === c.slug ? '' : c.slug })}
                className={`cat-quick-pill cat-quick-pill--country ${urlCountry === c.slug ? 'cat-quick-pill--active' : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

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
                <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '10px', width: '100%', aspectRatio: '2/3', background: '#16161d' }}>
                  <img
                    src={movie.image}
                    alt={movie.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/bg-posters.png';
                    }}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', objectFit: 'cover', objectPosition: 'center' }}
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
                  <h3 style={{ fontSize: '0.98rem', fontWeight: '600', marginBottom: '0.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '2.5em' }}>{movie.title}</h3>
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

        {normalizedFilter && searchHasMore && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem' }}>
            <button
              type="button"
              disabled={loadingSearch}
              onClick={handleLoadMoreSearch}
              style={{
                padding: '12px 26px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #e50914, #ff3b30)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: loadingSearch ? 'wait' : 'pointer'
              }}
            >
              {loadingSearch ? 'Đang tải thêm phim...' : 'Tải thêm kết quả tìm kiếm'}
            </button>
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

      <Link
        to="/support"
        className="chat-fab"
        style={{ bottom: '5.5rem', right: '2rem' }}
        title="Chat hỗ trợ VIBIO"
        aria-label="Mở trang chat hỗ trợ"
      >
        <MessageCircle size={26} />
      </Link>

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
