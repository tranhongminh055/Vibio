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

export async function fetchPhimApiCatalog(url, { limit, signal } = {}) {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`PhimAPI HTTP ${res.status}`);
  }
  const data = await res.json();
  return normalizePhimApiItems(data, limit);
}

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
    badge: 'Mới',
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
    title: 'Cyberpunk: Edgerunners (2022)',
    subtitle: 'Anime • Sci-Fi',
    image: 'https://m.media-amazon.com/images/M/MV5BN2E2YmVmMjItNDRlNy00NzczLTgwMGEtYzA1MWNlODIzZWQ4XkEyXkFqcGdeQXVyMTUzMTg2ODkz._V1_FMjpg_UX1000_.jpg',
    rating: '9.4',
    badge: '10 Tập',
    isNew: true
  },
  {
    id: 'wwz',
    title: 'World War Z (2013)',
    subtitle: 'Đại Dịch • Hành Động',
    image: 'https://image.tmdb.org/t/p/w500/1SWBSYjsnyEeNRf8bZ3R3lT4lF2.jpg',
    rating: '8.6',
    badge: 'Full HD',
    isNew: false
  },
  {
    id: 'ttb',
    title: 'Train to Busan (2016)',
    subtitle: 'Hàn Quốc • Sinh Tồn',
    image: 'https://image.tmdb.org/t/p/w500/3H1HGyQvJ6B6u9P8fJ2M0j9y9eA.jpg',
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

