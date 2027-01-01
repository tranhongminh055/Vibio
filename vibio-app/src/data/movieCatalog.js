import { mediaProxyUrl } from '../utils/mediaApi';

const PHIMAPI_IMAGE_DOMAIN = 'https://phimimg.com';

export function resolvePosterUrl(url, domain = PHIMAPI_IMAGE_DOMAIN) {
  if (!url) return '/bg-posters.png';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url.replace('media.themoviedb.org', 'image.tmdb.org');
  }
  const cleanDomain = domain.replace(/\/$/, '');
  const cleanPath = url.replace(/^\//, '');
  return `${cleanDomain}/${cleanPath}`;
}

export function normalizePhimApiItems(rawData, limit) {
  const domainImage = rawData?.data?.APP_DOMAIN_CDN_IMAGE || PHIMAPI_IMAGE_DOMAIN;
  const items = rawData?.data?.items || rawData?.items || [];
  const sliced = typeof limit === 'number' ? items.slice(0, limit) : items;

  return sliced.map((item, idx) => {
    const ratingVal = (8.1 + ((item.slug?.length || idx) % 14) * 0.1).toFixed(1);
    return {
      id: `vn-${item.slug}`,
      title: item.name + (item.year ? ` (${item.year})` : ''),
      rawTitle: item.name,
      subtitle: item.origin_name || item.episode_current || 'Full HD',
      image: resolvePosterUrl(item.poster_url || item.thumb_url, domainImage),
      rating: ratingVal,
      badge: item.episode_current || item.quality || 'HD',
      isNew: idx < 6
    };
  });
}

export async function fetchPhimApiCatalog(pathOrUrl, { limit, signal } = {}) {
  const target = pathOrUrl.startsWith('/') ? mediaProxyUrl('s1', pathOrUrl) : pathOrUrl;
  const res = await fetch(target, { signal });
  if (!res.ok) {
    throw new Error(`Catalog HTTP ${res.status}`);
  }
  const data = await res.json();
  return normalizePhimApiItems(data, limit);
}

export async function fetchPhimApiPage(pathOrUrl, { limit, signal } = {}) {
  const target = pathOrUrl.startsWith('/') ? mediaProxyUrl('s1', pathOrUrl) : pathOrUrl;
  const res = await fetch(target, { signal });
  if (!res.ok) {
    throw new Error(`Catalog HTTP ${res.status}`);
  }
  const data = await res.json();
  return {
    items: normalizePhimApiItems(data, limit),
    pagination: data?.data?.params?.pagination || data?.pagination || null
  };
}

export function stripVietnameseAccents(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function normalizeNguonCItems(rawData) {
  const items = rawData?.items || [];
  return items
    .filter((item) => item && item.slug && item.name)
    .map((item, idx) => {
      const yearMatch = String(item.created || '').match(/\d{4}/);
      const year = item.year || (yearMatch ? yearMatch[0] : '');
      const ratingVal = (8.1 + ((item.slug?.length || idx) % 14) * 0.1).toFixed(1);
      return {
        id: `nc-${item.slug}`,
        title: item.name + (year ? ` (${year})` : ''),
        rawTitle: item.name,
        subtitle: item.original_name || item.current_episode || 'Full HD',
        image: resolvePosterUrl(item.poster_url || item.thumb_url),
        rating: ratingVal,
        badge: item.current_episode || item.quality || 'HD',
        isNew: idx < 4
      };
    });
}

export function mergeUniqueMovies(...lists) {
  const seenIds = new Set();
  const seenTitles = new Set();
  const merged = [];

  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || !item.id) continue;
      const itemId = String(item.id);
      const normTitle = stripVietnameseAccents(item.rawTitle || item.title || '');
      if (seenIds.has(itemId) || (normTitle && seenTitles.has(normTitle))) continue;
      seenIds.add(itemId);
      if (normTitle) seenTitles.add(normTitle);
      merged.push(item);
    }
  }

  return merged;
}

export async function fetchNguonCCatalog(pathOrUrl, { limit, signal } = {}) {
  const target = pathOrUrl.startsWith('/') ? mediaProxyUrl('s2', pathOrUrl) : pathOrUrl;
  const res = await fetch(target, { signal });
  if (!res.ok) {
    throw new Error(`Catalog HTTP ${res.status}`);
  }
  const data = await res.json();
  const items = normalizeNguonCItems(data);
  return typeof limit === 'number' ? items.slice(0, limit) : items;
}

export async function fetchNguonCMultiPage(baseUrl, pages = [1, 2], { signal } = {}) {
  const results = await Promise.all(
    pages.map((p) => {
      const sep = baseUrl.includes('?') ? '&' : '?';
      return fetchNguonCCatalog(`${baseUrl}${sep}page=${p}`, { signal }).catch(() => []);
    })
  );
  return mergeUniqueMovies(...results);
}

export async function searchAllMovies(keyword, { page = 1, signal, extraLocal = [] } = {}) {
  const q = String(keyword || '').trim();
  if (!q) return { items: [], hasMore: false };

  const normQ = stripVietnameseAccents(q);
  const localPool = [...extraLocal, ...CURATED_MOVIES, ...CONAN_CURATED];
  const localMatches =
    page === 1
      ? localPool.filter((m) => {
        const hay = stripVietnameseAccents(
          `${m.title || ''} ${m.rawTitle || ''} ${m.subtitle || ''} ${m.id || ''}`
        );
        return hay.includes(normQ);
      })
      : [];

  const phimApiPage1Promise = fetchPhimApiPage(
    `/v1/api/tim-kiem?keyword=${encodeURIComponent(q)}&page=${page}&limit=64`,
    { signal }
  ).catch(() => ({ items: [], pagination: null }));

  const nguonCPromise = fetch(
    mediaProxyUrl('s2', `/api/films/search?keyword=${encodeURIComponent(q)}&page=${page}`),
    { signal }
  )
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => normalizeNguonCItems(data))
    .catch(() => []);

  const [phimPage1, nguonCItems] = await Promise.all([phimApiPage1Promise, nguonCPromise]);

  let phimItems = phimPage1.items || [];
  const totalPages = Number(phimPage1.pagination?.totalPages || 1);

  if (page === 1 && totalPages >= 2) {
    try {
      const phimPage2 = await fetchPhimApiPage(
        `/v1/api/tim-kiem?keyword=${encodeURIComponent(q)}&page=2&limit=64`,
        { signal }
      );
      phimItems = [...phimItems, ...(phimPage2.items || [])];
    } catch {
      /* ignore page 2 error */
    }
  }

  let broadenedItems = [];
  if (page === 1 && phimItems.length + nguonCItems.length < 4) {
    const words = q.replace(/\b\d+\b/g, '').trim().split(/\s+/).filter(Boolean);
    const shortQ = words.slice(0, 2).join(' ');
    if (shortQ && shortQ.toLowerCase() !== q.toLowerCase() && shortQ.length >= 3) {
      const [pShort, nShort] = await Promise.all([
        fetchPhimApiCatalog(
          `/v1/api/tim-kiem?keyword=${encodeURIComponent(shortQ)}&page=1&limit=24`,
          { signal }
        ).catch(() => []),
        fetchNguonCCatalog(
          `/api/films/search?keyword=${encodeURIComponent(shortQ)}&page=1`,
          { signal }
        ).catch(() => [])
      ]);
      broadenedItems = [...pShort, ...nShort];
    }
  }

  const seenIds = new Set();
  const seenKeys = new Set();
  const merged = [];

  for (const item of [...localMatches, ...phimItems, ...nguonCItems, ...broadenedItems]) {
    if (!item || !item.id) continue;
    const itemId = String(item.id);
    const normTitle = stripVietnameseAccents(item.rawTitle || item.title || '');
    if (seenIds.has(itemId) || (normTitle && seenKeys.has(normTitle))) continue;
    seenIds.add(itemId);
    if (normTitle) seenKeys.add(normTitle);
    merged.push(item);
  }

  const hasMore = (page === 1 ? totalPages > 2 : page < totalPages) || nguonCItems.length >= 10;
  return { items: merged, hasMore };
}

export const WORLD_COUNTRIES = [
  { slug: '', label: 'Tất cả quốc gia' },
  { slug: 'au-my', label: 'Âu Mỹ' },
  { slug: 'han-quoc', label: 'Hàn Quốc' },
  { slug: 'trung-quoc', label: 'Trung Quốc' },
  { slug: 'nhat-ban', label: 'Nhật Bản' },
  { slug: 'viet-nam', label: 'Việt Nam' },
  { slug: 'thai-lan', label: 'Thái Lan' },
  { slug: 'an-do', label: 'Ấn Độ' },
  { slug: 'anh', label: 'Anh' },
  { slug: 'phap', label: 'Pháp' },
  { slug: 'dai-loan', label: 'Đài Loan' },
  { slug: 'hong-kong', label: 'Hồng Kông' },
  { slug: 'duc', label: 'Đức' },
  { slug: 'tay-ban-nha', label: 'Tây Ban Nha' },
  { slug: 'nga', label: 'Nga' },
  { slug: 'canada', label: 'Canada' },
  { slug: 'uc', label: 'Úc' },
  { slug: 'y', label: 'Ý' },
  { slug: 'indonesia', label: 'Indonesia' },
  { slug: 'philippines', label: 'Philippines' },
  { slug: 'malaysia', label: 'Malaysia' },
  { slug: 'tho-nhi-ky', label: 'Thổ Nhĩ Kỳ' },
  { slug: 'brazil', label: 'Brazil' },
  { slug: 'mexico', label: 'Mexico' },
  { slug: 'ba-lan', label: 'Ba Lan' },
  { slug: 'bo-dao-nha', label: 'Bồ Đào Nha' },
  { slug: 'thuy-dien', label: 'Thụy Điển' },
  { slug: 'thuy-si', label: 'Thụy Sĩ' },
  { slug: 'na-uy', label: 'Na Uy' },
  { slug: 'dan-mach', label: 'Đan Mạch' },
  { slug: 'ha-lan', label: 'Hà Lan' },
  { slug: 'ukraina', label: 'Ukraina' },
  { slug: 'uae', label: 'UAE' },
  { slug: 'a-rap-xe-ut', label: 'Ả Rập Xê Út' },
  { slug: 'chau-phi', label: 'Châu Phi' },
  { slug: 'nam-phi', label: 'Nam Phi' },
  { slug: 'quoc-gia-khac', label: 'Quốc gia khác' }
];

export const WORLD_GENRES = [
  { slug: '', label: 'Theo danh mục' },
  { slug: '__trending__', label: 'Đang Trending Hot' },
  { slug: 'phim-thuyet-minh', label: 'Phim Thuyết Minh' },
  { slug: 'phim-long-tieng', label: 'Phim Lồng Tiếng' },
  { slug: 'phim-vietsub', label: 'Phim Vietsub' },
  { slug: 'hanh-dong', label: 'Hành Động' },
  { slug: 'vien-tuong', label: 'Viễn Tưởng' },
  { slug: 'kinh-di', label: 'Kinh Dị' },
  { slug: 'tinh-cam', label: 'Tình Cảm' },
  { slug: 'hai-huoc', label: 'Hài Hước' },
  { slug: 'tam-ly', label: 'Tâm Lý' },
  { slug: 'hinh-su', label: 'Hình Sự' },
  { slug: 'phieu-luu', label: 'Phiêu Lưu' },
  { slug: 'co-trang', label: 'Cổ Trang' },
  { slug: 'vo-thuat', label: 'Võ Thuật' },
  { slug: 'bi-an', label: 'Bí Ẩn' },
  { slug: 'khoa-hoc', label: 'Khoa Học' },
  { slug: 'chien-tranh', label: 'Chiến Tranh' },
  { slug: 'than-thoai', label: 'Thần Thoại' },
  { slug: 'gia-dinh', label: 'Gia Đình' },
  { slug: 'hoc-duong', label: 'Học Đường' },
  { slug: 'chinh-kich', label: 'Chính Kịch' },
  { slug: 'lich-su', label: 'Lịch Sử' },
  { slug: 'am-nhac', label: 'Âm Nhạc' },
  { slug: 'tai-lieu', label: 'Tài Liệu' },
  { slug: 'kinh-dien', label: 'Kinh Điển' },
  { slug: 'mien-tay', label: 'Miền Tây' },
  { slug: 'the-thao', label: 'Thể Thao' },
  { slug: 'tre-em', label: 'Trẻ Em' },
  { slug: 'phim-ngan', label: 'Phim Ngắn' }
];

export const CURATED_MOVIES = [
  {
    id: '1',
    title: 'Resident Evil (2002)',
    subtitle: 'Hành Động • Zombie',
    image: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Resident_evil_ver4.jpg/250px-Resident_evil_ver4.jpg',
    rating: '8.7',
    badge: 'Độc quyền',
    isNew: false
  },
  {
    id: '2',
    title: 'Resident Evil: Apocalypse (2004)',
    subtitle: 'Hành Động • Kinh Dị',
    image: 'https://cdn.kinocheck.com/i/tyssb9apzs.jpg',
    rating: '8.3',
    badge: 'HD',
    isNew: false
  },
  {
    id: '3',
    title: 'Resident Evil: Extinction (2007)',
    subtitle: 'Hậu Tận Thế • Sinh Tồn',
    image: 'https://m.media-amazon.com/images/M/MV5BYmJhOWZhNGEtZDg1YS00NmQ0LTljZDctYmMwYWE1Yjg5ZjdmXkEyXkFqcGc@._V1_.jpg',
    rating: '8.4',
    badge: 'HD',
    isNew: false
  },
  {
    id: '4',
    title: 'Resident Evil: Afterlife (2010)',
    subtitle: 'Hành Động • Viễn Tưởng',
    image: 'https://cdn.kinocheck.com/i/18o52mu7dn.jpg',
    rating: '8.0',
    badge: 'HD',
    isNew: false
  },
  {
    id: '5',
    title: 'Resident Evil: Retribution (2012)',
    subtitle: 'Hành Động • Sci-Fi',
    image: 'https://play-lh.googleusercontent.com/1w4jjGZGfOzMepFHSDRhQL7bsmQr-iy1kkwEmqg8DInmX4tZ5CbsqzWcJvHn4ryRscQ=w240-h480-rw',
    rating: '7.9',
    badge: 'HD',
    isNew: false
  },
  {
    id: '6',
    title: 'Resident Evil: The Final Chapter (2016)',
    subtitle: 'Hành Động • Zombie',
    image: 'https://tse4.mm.bing.net/th/id/OIP.CZrLQM7RdQORtA9AwsdSEgHaLH?pid=Api&h=220&P=0',
    rating: '8.1',
    badge: 'HD',
    isNew: false
  },
  {
    id: '7',
    title: 'Resident Evil: Welcome to Raccoon City (2021)',
    subtitle: 'Kinh Dị • Sinh Tồn',
    image: 'https://image.tmdb.org/t/p/original/7uRbWOXxpWDMtnsd2PF3clu65jc.jpg',
    rating: '8.2',
    badge: 'HD',
    isNew: false
  },
  {
    id: 'vn-vung-dat-quy-du-2026',
    title: 'Resident Evil (2026)',
    rawTitle: 'Vùng Đất Quỷ Dữ (Resident Evil)',
    subtitle: 'Kinh Dị • Hành Động',
    image: 'https://phimimg.com/uploads/movies/20261102/vung-dat-quy-du-2026-poster.webp',
    rating: '8.9',
    badge: 'Mới 2026',
    isNew: true
  },
  {
    id: 'sat-thu-john-wick',
    title: 'Sát Thủ John Wick (2014)',
    subtitle: 'Hành Động • Sát Thủ',
    image: 'https://img.ophim.live/uploads/movies/sat-thu-john-wick-poster.jpg',
    rating: '9.2',
    badge: 'Hot',
    isNew: false
  },
  {
    id: 'sat-thu-john-wick-2',
    title: 'Sát Thủ John Wick 2 (2017)',
    subtitle: 'Hành Động • Tội Phạm',
    image: 'https://image.tmdb.org/t/p/w500/hXWBc0ioZP3cN4zCu6SN3YHXZVO.jpg',
    rating: '9.1',
    badge: 'HD',
    isNew: false
  },
  {
    id: 'sat-thu-john-wick-3-chuan-bi-chien-tranh',
    title: 'Sát Thủ John Wick 3 (2019)',
    subtitle: 'Hành Động • Gay Cấn',
    image: 'https://image.tmdb.org/t/p/w500/ziEuG1essDuWuC5lpWUaw1uXY2O.jpg',
    rating: '9.0',
    badge: 'HD',
    isNew: false
  },
  {
    id: 'sat-thu-john-wick-phan-4',
    title: 'Sát Thủ John Wick 4 (2023)',
    subtitle: 'Hành Động • Bom Tấn',
    image: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
    rating: '9.3',
    badge: '4K',
    isNew: true
  },
  {
    id: 'cp-1',
    title: 'Cyberpunk: Edgerunners - Phần 1 (2022)',
    subtitle: 'Anime • Sci-Fi • 10 Tập',
    image: 'https://phimimg.com/uploads/movies/20261021/cyberpunk-edgerunners-phan-1-poster.webp',
    rating: '9.4',
    badge: 'Phần 1 • 10 Tập',
    isNew: false
  },
  {
    id: 'cp2-1',
    title: 'Cyberpunk: Edgerunners - Phần 2 (2026)',
    subtitle: 'Anime • Sci-Fi • 10 Tập',
    image: 'https://phimimg.com/uploads/movies/20261021/cyberpunk-edgerunners-phan-2-poster.webp',
    rating: '9.5',
    badge: 'Phần 2 • 10 Tập',
    isNew: true
  },
  {
    id: 'vn-bat-kha-chien-bai-phan-1',
    title: 'Invincible: Bất Khả Chiến Bại - Phần 1 (2021)',
    rawTitle: 'Bất Khả Chiến Bại (Phần 1)',
    subtitle: 'Hoạt Hình • Siêu Anh Hùng • 8 Tập',
    image: 'https://phimimg.com/upload/vod/20260322-1/80bd0f16deb492616f9fe360285a8f77.jpg',
    rating: '9.4',
    badge: 'Phần 1 • 8 Tập',
    isNew: false
  },
  {
    id: 'vn-bat-kha-chien-bai-phan-2',
    title: 'Invincible: Bất Khả Chiến Bại - Phần 2 (2023)',
    rawTitle: 'Bất Khả Chiến Bại (Phần 2)',
    subtitle: 'Hoạt Hình • Siêu Anh Hùng • 8 Tập',
    image: 'https://phimimg.com/upload/vod/20260322-1/8985dfaeb574059c9bb7bcdb5f40acd3.jpg',
    rating: '9.3',
    badge: 'Phần 2 • 8 Tập',
    isNew: false
  },
  {
    id: 'vn-bat-kha-chien-bai-phan-3',
    title: 'Invincible: Bất Khả Chiến Bại - Phần 3 (2025)',
    rawTitle: 'Bất Khả Chiến Bại (Phần 3)',
    subtitle: 'Hoạt Hình • Siêu Anh Hùng • 8 Tập',
    image: 'https://phimimg.com/upload/vod/20260322-1/9e26425c4f1adf4d1704755ae0c267f6.jpg',
    rating: '9.5',
    badge: 'Phần 3 • 8 Tập',
    isNew: false
  },
  {
    id: 'vn-bat-kha-chien-bai-phan-4',
    title: 'Invincible: Bất Khả Chiến Bại - Phần 4 (2026)',
    rawTitle: 'Bất Khả Chiến Bại (Phần 4)',
    subtitle: 'Hoạt Hình • Siêu Anh Hùng • 8 Tập',
    image: 'https://phimimg.com/upload/vod/20260322-1/070b9d4fa73fa1fc799a0bcdfede7f4d.jpg',
    rating: '9.6',
    badge: 'Mới 2026',
    isNew: true
  },
  {
    id: 'vn-sieu-dao-chich-kaito-kid',
    title: 'Siêu Đạo Chích Kaito Kid (2010)',
    rawTitle: 'Siêu Đạo Chích Kaito Kid',
    subtitle: 'Anime • Trinh Thám • 12 Tập',
    image: 'https://phimimg.com/upload/vod/20250820-1/76fec321d58cd1b13093f57f5c232676.jpg',
    rating: '9.3',
    badge: 'Full 12 Tập',
    isNew: false
  },
  {
    id: 'vn-ao-thuat-gia-kaito-1412',
    title: 'Ảo Thuật Gia Kaito 1412 (2014)',
    rawTitle: 'Ảo Thuật Gia Kaito 1412',
    subtitle: 'Anime • Trinh Thám • 24 Tập',
    image: 'https://phimimg.com/upload/vod/20250820-1/c23e000d36add943b8d7b59b17160665.jpg',
    rating: '9.4',
    badge: 'Full 24 Tập',
    isNew: true
  },
  {
    id: 'shaun-1',
    title: 'Shaun the Sheep - Phần 1 (2007)',
    rawTitle: 'Chú Cừu Thông Minh Shaun the Sheep Phần 1 Season 1',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 27 Tập',
    image: 'https://static.tvmaze.com/uploads/images/original_untouched/594/1486166.jpg',
    rating: '9.4',
    badge: 'Phần 1 • 27 Tập',
    isNew: true
  },
  {
    id: 'shaun-2',
    title: 'Shaun the Sheep - Phần 2 (2009)',
    rawTitle: 'Chú Cừu Thông Minh Shaun the Sheep Phần 2 Season 2',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 40 Tập',
    image: 'https://static.tvmaze.com/uploads/images/original_untouched/594/1486166.jpg',
    rating: '9.3',
    badge: 'Phần 2 • 40 Tập',
    isNew: true
  },
  {
    id: 'shaun-3',
    title: 'Shaun the Sheep - Phần 3 (2012)',
    rawTitle: 'Chú Cừu Thông Minh Shaun the Sheep Phần 3 Season 3',
    subtitle: 'Hoạt Hình • Thiếu Nhi • Trọn Bộ 20 Tập',
    image: 'https://phimimg.com/upload/vod/20240209-1/771b2e0d8b6616b02f7551c24e9edacf.jpg',
    rating: '9.2',
    badge: 'Phần 3 • Full 20 Tập',
    isNew: false
  },
  {
    id: 'vn-chu-cuu-shaun-phan-4',
    title: 'Shaun the Sheep - Phần 4 (2015)',
    rawTitle: 'Chú Cừu Shaun Phần 4 Shaun the Sheep Season 4',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 20 Tập',
    image: 'https://phimimg.com/upload/vod/20240209-1/771b2e0d8b6616b02f7551c24e9edacf.jpg',
    rating: '9.2',
    badge: 'Phần 4 • 20 Tập',
    isNew: false
  },
  {
    id: 'shaun-5',
    title: 'Shaun the Sheep - Phần 5 (2016)',
    rawTitle: 'Chú Cừu Thông Minh Shaun the Sheep Phần 5 Season 5',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 20 Tập HD',
    image: 'https://phimimg.com/upload/vod/20240121-1/3e95dea5e0f89c0da4373ef3ceddfe27.jpg',
    rating: '9.3',
    badge: 'Phần 5 • 20 Tập',
    isNew: false
  },
  {
    id: 'shaun-6',
    title: 'Shaun the Sheep - Phần 6: Trang Trại Mossy (2020)',
    rawTitle: 'Cừu Quê Ra Phố Cuộc Phiêu Lưu Từ Trang Trại Shaun the Sheep Season 6 Adventures from Mossy Bottom',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 20 Tập HD',
    image: 'https://phimimg.com/upload/vod/20241216-1/c74fd9803b88c90f8653a68be75a7f15.jpg',
    rating: '9.4',
    badge: 'Phần 6 • 20 Tập',
    isNew: true
  },
  {
    id: 'shaun-7',
    title: 'Shaun the Sheep - Phần 7 (2025)',
    rawTitle: 'Chú Cừu Thông Minh Shaun the Sheep Phần 7 Season 7 Series 7',
    subtitle: 'Hoạt Hình • Thiếu Nhi • 18 Tập HD',
    image: 'https://phimimg.com/uploads/movies/20261028/shaun-the-sheep-quai-la-ghe-nha-poster.webp',
    rating: '9.5',
    badge: 'Phần 7 • 18 Tập',
    isNew: true
  },
  {
    id: 'vn-cuu-que-ra-pho',
    title: 'Shaun the Sheep Movie: Cừu Quê Ra Phố (2015)',
    rawTitle: 'Cừu Quê Ra Phố Shaun the Sheep Movie 2015',
    subtitle: 'Hoạt Hình • Điện Ảnh • Full HD',
    image: 'https://phimimg.com/upload/vod/20240121-1/3e95dea5e0f89c0da4373ef3ceddfe27.jpg',
    rating: '9.1',
    badge: 'Movie 1',
    isNew: false
  },
  {
    id: 'vn-chu-cuu-shaun-nguoi-ban-ngoai-hanh-tinh',
    title: 'Shaun the Sheep: Người Bạn Ngoài Hành Tinh (2019)',
    rawTitle: 'Chú Cừu Shaun Người Bạn Ngoài Hành Tinh Farmageddon',
    subtitle: 'Hoạt Hình • Điện Ảnh • Full HD',
    image: 'https://phimimg.com/upload/vod/20231115-1/47f642bd07a6720df23e736cbf4d9ac1.jpg',
    rating: '9.0',
    badge: 'Movie 2',
    isNew: false
  },
  {
    id: 'vn-shaun-the-sheep-the-flight-before-christmas',
    title: 'Shaun the Sheep: Chuyến Bay Trước Giáng Sinh (2021)',
    rawTitle: 'Shaun the Sheep The Flight Before Christmas Giáng Sinh',
    subtitle: 'Hoạt Hình • Tập Đặc Biệt',
    image: 'https://phimimg.com/upload/vod/20231110-1/719e7fe6e9f0857c67e3bad2b39e5f47.jpg',
    rating: '8.9',
    badge: 'Đặc Biệt',
    isNew: false
  },
  {
    id: 'vn-shaun-the-sheep-quai-la-ghe-nha',
    title: 'Shaun the Sheep: "Quái Lạ" Ghé Nhà (2026)',
    rawTitle: 'Shaun the Sheep The Beast of Mossy Bottom Quái Lạ Ghé Nhà 2026',
    subtitle: 'Hoạt Hình • Điện Ảnh • Mới 2026',
    image: 'https://phimimg.com/uploads/movies/20261028/shaun-the-sheep-quai-la-ghe-nha-poster.webp',
    rating: '9.3',
    badge: 'Movie 2026',
    isNew: true
  },
  {
    id: 'vn-dao-kiem-than-vuc-phan-1',
    title: 'Sword Art Online - Phần 1 (2012)',
    rawTitle: 'Đao Kiếm Thần Vực (Phần 1)',
    subtitle: 'Anime • Hành Động • 25 Tập',
    image: 'https://phimimg.com/upload/vod/20250316-1/dc71c8a99074fd5ad2818640d7196ecd.jpg',
    rating: '9.5',
    badge: 'Phần 1 • 25 Tập',
    isNew: false
  },
  {
    id: 'vn-dao-kiem-than-vuc-phan-2',
    title: 'Sword Art Online - Phần 2 (2014)',
    rawTitle: 'Đao Kiếm Thần Vực (Phần 2)',
    subtitle: 'Anime • Hành Động • 24 Tập',
    image: 'https://phimimg.com/upload/vod/20250316-1/837349c8d0d02b2f8bf32d447d1d2588.jpg',
    rating: '9.2',
    badge: 'Phần 2 • 24 Tập',
    isNew: false
  },
  {
    id: 'vn-dao-kiem-than-vuc-phan-3',
    title: 'Sword Art Online - Phần 3 (2018)',
    rawTitle: 'Đao Kiếm Thần Vực (Phần 3)',
    subtitle: 'Anime • Alicization • 47 Tập',
    image: 'https://phimimg.com/upload/vod/20250316-1/b81152bf7a72a80bd458007a599f1d95.jpg',
    rating: '9.4',
    badge: 'Phần 3 • 47 Tập',
    isNew: true
  },
  {
    id: 'vn-dao-kiem-than-vuc-extra-edition',
    title: 'Sword Art Online: Extra Edition (2013)',
    rawTitle: 'Đao Kiếm Thần Vực: Extra Edition',
    subtitle: 'Anime • Đặc Biệt',
    image: 'https://phimimg.com/upload/vod/20231109-1/73d4eed1f17e91db443f9ed4e4aacb5c.jpg',
    rating: '8.7',
    badge: 'Extra',
    isNew: false
  },
  {
    id: 'vn-dao-kiem-than-vuc-ranh-gioi-hu-ao-ngoai-truyen-2',
    title: 'Sword Art Online: Ordinal Scale (2017)',
    rawTitle: 'Đao Kiếm Thần Vực: Ranh Giới Hư Ảo (Ngoại Truyện 2)',
    subtitle: 'Anime • Movie',
    image: 'https://phimimg.com/upload/vod/20231107-1/85a9b91a445bad3542ddb11213616a31.jpg',
    rating: '9.1',
    badge: 'Movie',
    isNew: false
  },
  {
    id: 'vn-aria-in-the-starless-night-2021',
    title: 'SAO Progressive: Đêm Vắng Sao (2021)',
    rawTitle: 'Sword Art Online: Progressive - Khúc Độc Tấu Trong Đêm Vắng Sao',
    subtitle: 'Anime • Progressive',
    image: 'https://phimimg.com/uploads/movies/20261215/aria-in-the-starless-night-2021-poster.webp',
    rating: '9.2',
    badge: 'Movie',
    isNew: false
  },
  {
    id: 'vn-sword-art-online-progressive-khuc-scherzo-duoi-hoang-hon-am-dam',
    title: 'SAO Progressive: Hoàng Hôn Ảm Đạm (2022)',
    rawTitle: 'Sword Art Online: Progressive - Khúc Scherzo Dưới Hoàng Hôn Ảm Đạm',
    subtitle: 'Anime • Progressive',
    image: 'https://phimimg.com/upload/vod/20231018-1/1fdd8849d7906a7aca3bf90e64c9df43.jpg',
    rating: '9.1',
    badge: 'Movie',
    isNew: false
  },
  {
    id: 'wwz',
    title: 'World War Z (2013)',
    subtitle: 'Đại Dịch • Hành Động',
    image: 'https://phimimg.com/upload/vod/20230910-1/c22f13113f394fdf5d1900acdfc9766a.jpg',
    rating: '8.6',
    badge: 'Full HD',
    isNew: false
  },
  {
    id: 'ttb',
    title: 'Train to Busan (2016)',
    subtitle: 'Hàn Quốc • Sinh Tồn',
    image: 'https://phimimg.com/upload/vod/20230930-1/ce7f187328a4da4b11aa28e628496b4a.jpg',
    rating: '9.2',
    badge: 'Kinh điển',
    isNew: false
  },
  {
    id: 'jp1',
    title: 'Công Viên Kỷ Jura (1993)',
    subtitle: 'Phiêu Lưu • Viễn Tưởng',
    image: 'https://image.tmdb.org/t/p/w500/oU7Oq2kFAAlGqbU4VoAE36g4hoI.jpg',
    rating: '9.1',
    badge: 'Full HD',
    isNew: false
  },
  {
    id: 'thanh-guom-diet-quy-chuyen-tau-vo-tan',
    title: 'Thanh Gươm Diệt Quỷ: Chuyến Tàu Vô Tận',
    subtitle: 'Anime • Hành Động',
    image: 'https://image.tmdb.org/t/p/w500/h8Rb9gBr48ODIwYUttZNYeMWeUU.jpg',
    rating: '9.4',
    badge: 'Anime Hot',
    isNew: true
  },
  {
    id: '8',
    title: 'Thám Tử Lừng Danh Conan',
    subtitle: 'Anime • Trinh Thám',
    image: 'https://image.tmdb.org/t/p/w500/ksQ8uNgoWsVH6a0oPB6zx08pOwU.jpg',
    rating: '9.1',
    badge: '100 Tập',
    isNew: true
  }
];

export const CONAN_CURATED = [
  'https://image.tmdb.org/t/p/w500/ksQ8uNgoWsVH6a0oPB6zx08pOwU.jpg',
  'https://image.tmdb.org/t/p/w500/d08RKnmdcoCwlHOezazli8hmJH6.jpg',
  'https://image.tmdb.org/t/p/w500/1wl6eAHbIDSz61tGwYTOKlSRvZb.jpg',
  'https://image.tmdb.org/t/p/w500/p1RaB4tvdPg49IlfIdI333ChtGs.jpg',
  'https://image.tmdb.org/t/p/w500/9bNsqXpPKSdcqPeBgWg9HsrwYJe.jpg',
  'https://image.tmdb.org/t/p/w500/pXYeXuomi8EpXsXO4cvt5mdfSCD.jpg'
].map((image, idx) => ({
  id: idx + 8,
  title: `Thám Tử Lừng Danh Conan - Tập ${idx + 1}`,
  subtitle: 'Hoạt Hình • Trinh Thám',
  image,
  rating: (9.2 - idx * 0.1).toFixed(1),
  badge: `Tập ${idx + 1}`,
  isNew: idx === 0
}));

