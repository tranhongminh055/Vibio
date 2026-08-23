import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Star, ChevronDown, ChevronUp } from 'lucide-react';
import './HomePage.css'; // Reusing global styles for simplicity
import './WatchPage.css';

const CategoryPage = ({ title }) => {
  const [expandedSeason, setExpandedSeason] = useState(null);
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSrc, setModalSrc] = useState('');
  const [modalPlaying, setModalPlaying] = useState(false);
  const [modalControlsVisible, setModalControlsVisible] = useState(false);
  const controlsTimerRef = React.useRef(null);
  const bgVideoRef = useRef(null);

  const [dynamicMovies, setDynamicMovies] = useState([]);
  const [loadingDynamic, setLoadingDynamic] = useState(false);

  useEffect(() => {
    let url = '';
    if (title === 'Galaxy Play') {
      url = 'https://phimapi.com/v1/api/quoc-gia/viet-nam?limit=100';
    } else if (title === 'Phim Xu Hướng') {
      url = 'https://phimapi.com/v1/api/danh-sach/phim-bo?limit=100';
    } else if (title === 'Phim Hành Động') {
      url = 'https://phimapi.com/v1/api/the-loai/hanh-dong?limit=100';
    } else if (title === 'Truyền hình') {
      url = 'https://phimapi.com/v1/api/tim-kiem?keyword=John+Wick&limit=10';
    } else if (title === 'HBO GO') {
      url = 'https://phimapi.com/v1/api/tim-kiem?keyword=Thanh+Gươm+Diệt+Quỷ&limit=20';
    } else if (title === 'Thiếu nhi') {
      url = 'https://phimapi.com/v1/api/tim-kiem?keyword=Doraemon&limit=20';
    }

    if (url) {
      setLoadingDynamic(true);
      fetch(url)
        .then(res => res.json())
        .then(data => {
          const domainImage = data?.data?.APP_DOMAIN_CDN_IMAGE || 'https://phimimg.com';
          let available = data?.data?.items || [];
          
          if (title === 'Galaxy Play') {
            available = available.filter(item =>
              item.episode_current === 'Full' || (item.episode_current && item.episode_current.includes('Hoàn Tất'))
            );
          }

          const items = available.map((item, index) => ({
            id: `vn-${item.slug}`,
            title: item.name + (item.year ? ` (${item.year})` : ''),
            image: item.poster_url.startsWith('http') ? item.poster_url : `${domainImage}/${item.poster_url}`,
            rating: (Math.random() * (9.5 - 7.5) + 7.5).toFixed(1),
            isNew: index < 10
          }));
          setDynamicMovies(items);
        })
        .catch(err => console.error("Error fetching dynamic movies:", err))
        .finally(() => setLoadingDynamic(false));
    }
  }, [title]);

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

  const videoBg = (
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
  );
  let movies = [];
  if (title === 'Phim Bộ') {
    movies = [
      {
        id: 1,
        title: "Resident Evil (2002)",
        image: "https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Resident_evil_ver4.jpg/250px-Resident_evil_ver4.jpg",
        rating: "6.7",
        isNew: false
      },
      {
        id: 2,
        title: "Resident Evil: Apocalypse (2004)",
        image: "https://cdn.kinocheck.com/i/tyssb9apzs.jpg",
        rating: "6.2",
        isNew: false
      },
      {
        id: 3,
        title: "Resident Evil: Extinction (2007)",
        image: "https://m.media-amazon.com/images/M/MV5BYmJhOWZhNGEtZDg1YS00NmQ0LTljZDctYmMwYWE1Yjg5ZjdmXkEyXkFqcGc@._V1_.jpg",
        rating: "6.3",
        isNew: false
      },
      {
        id: 4,
        title: "Resident Evil: Afterlife (2010)",
        image: "https://cdn.kinocheck.com/i/18o52mu7dn.jpg",
        rating: "5.8",
        isNew: false
      },
      {
        id: 5,
        title: "Resident Evil: Retribution (2012)",
        image: "https://play-lh.googleusercontent.com/1w4jjGZGfOzMepFHSDRhQL7bsmQr-iy1kkwEmqg8DInmX4tZ5CbsqzWcJvHn4ryRscQ=w240-h480-rw",
        rating: "5.4",
        isNew: false
      },
      {
        id: 6,
        title: "Resident Evil: The Final Chapter (2016)",
        image: "https://tse4.mm.bing.net/th/id/OIP.CZrLQM7RdQORtA9AwsdSEgHaLH?pid=Api&h=220&P=0",
        rating: "5.5",
        isNew: false
      },
      {
        id: 7,
        title: "Resident Evil: Welcome to Raccoon City (2021)",
        image: "https://image.tmdb.org/t/p/original/7uRbWOXxpWDMtnsd2PF3clu65jc.jpg",
        rating: "5.2",
        isNew: true
      }
    ];
  } else if (title === 'Phim Điện Ảnh') {
    movies = [];
    const conanPosters = [
      "https://image.tmdb.org/t/p/w500/ksQ8uNgoWsVH6a0oPB6zx08pOwU.jpg",
      "https://image.tmdb.org/t/p/w500/d08RKnmdcoCwlHOezazli8hmJH6.jpg",
      "https://image.tmdb.org/t/p/w500/1wl6eAHbIDSz61tGwYTOKlSRvZb.jpg",
      "https://image.tmdb.org/t/p/w500/p1RaB4tvdPg49IlfIdI333ChtGs.jpg",
      "https://image.tmdb.org/t/p/w500/9bNsqXpPKSdcqPeBgWg9HsrwYJe.jpg",
      "https://image.tmdb.org/t/p/w500/pXYeXuomi8EpXsXO4cvt5mdfSCD.jpg",
      "https://image.tmdb.org/t/p/w500/9wUk85WRQrAxTOgxjdPwrmVQ2Se.jpg",
      "https://image.tmdb.org/t/p/w500/wowJzvF1KqEFSZoArkgngRy1r4L.jpg",
      "https://image.tmdb.org/t/p/w500/1rqrypnOq4cuwzobGW9gQgarkSr.jpg",
      "https://image.tmdb.org/t/p/w500/1X4oWU6r5IUO5e0ZgeT3GdvJbRC.jpg",
      "https://image.tmdb.org/t/p/w500/2VeFtO78EEeVvKDfDNsYoTmVL23.jpg",
      "https://image.tmdb.org/t/p/w500/phTv5vD6nLCLrtUKWRHMBJGU7Bi.jpg",
      "https://image.tmdb.org/t/p/w500/o0ta1yBaKQRjEWLhOU8jmE9TdGa.jpg",
      "https://image.tmdb.org/t/p/w500/AbgADjLIYoLAc3mayVWGBWSbjT.jpg",
      "https://image.tmdb.org/t/p/w500/4nWSBZBOP6NSGuBoGQEiIg03lJg.jpg",
      "https://image.tmdb.org/t/p/w500/42bSt7mjvbn5QvYzwsCYT3RDju4.jpg",
      "https://image.tmdb.org/t/p/w500/ctboIRYQHYJMge6M6fgcwrhREsj.jpg",
      "https://image.tmdb.org/t/p/w500/enhiUd7MOuLjKa4NkZmLaN7dDWH.jpg",
      "https://image.tmdb.org/t/p/w500/qxq2TfGy1Vfh9miCjKPo0nNxmW6.jpg",
      "https://image.tmdb.org/t/p/w500/zfsLhI6yAHH9pdhY6EConmUCumX.jpg",
      "https://image.tmdb.org/t/p/w500/yRUaLS5osgDO6AqiFVnNPK9sThZ.jpg",
      "https://image.tmdb.org/t/p/w500/q2v6JmGMVQR0UhUirXuuzXUcAnN.jpg",
      "https://image.tmdb.org/t/p/w500/qsP5o8Z5xPgjnerByjHzOq1MUI0.jpg",
      "https://image.tmdb.org/t/p/w500/y23gqg2y2ckCcqjhe4WKlIHq63B.jpg",
      "https://image.tmdb.org/t/p/w500/fPYveL8hkrymMzrUgTt9uIm652Q.jpg",
      "https://image.tmdb.org/t/p/w500/kthV4ZwXO37pfCFTbX1cHOYie4r.jpg",
      "https://image.tmdb.org/t/p/w500/hyLW346kEV7E8GgibUGeG7pNSFO.jpg",
      "https://image.tmdb.org/t/p/w500/3qiBRbIsfpw6O32TfD1FZ81MiKw.jpg",
      "https://image.tmdb.org/t/p/w500/4QtpfeGuxWbfLMgBiP3u3MVws9M.jpg",
      "https://image.tmdb.org/t/p/w500/1DHVPVYuTzNBh9dcga5wgGzpPpf.jpg",
      "https://image.tmdb.org/t/p/w500/58GjBFN6wMrArZrQ0OKdowE8cBD.jpg",
      "https://image.tmdb.org/t/p/w500/3q6Ao6VjDvDYBgLGtO302p9NS2g.jpg",
      "https://image.tmdb.org/t/p/w500/nwYRkqjrfISXN9vzpb6ws4j4k2h.jpg",
      "https://image.tmdb.org/t/p/w500/p2EGTldR2bMXGaCDjxVrZr3g1e9.jpg",
      "https://image.tmdb.org/t/p/w500/5oBVUUXDjURVTQ6x3aqiXG4GtHV.jpg",
      "https://image.tmdb.org/t/p/w500/uyiRtcWKUpAR8adqvf3j4sd0lT3.jpg",
      "https://image.tmdb.org/t/p/w500/sOsRgDExeL3MXGNAKhT7X0I8QPq.jpg",
      "https://image.tmdb.org/t/p/w500/7Vq3HGbKwCLxgAQURTUE4Ub5DdJ.jpg",
      "https://image.tmdb.org/t/p/w500/2Exgb8qGA0AoVdnA6bRZd48xxD.jpg",
      "https://image.tmdb.org/t/p/w500/d4GH7CBECElEzyaJrVZm0mOI06S.jpg"
    ];
    // Tự động tạo 100 tập phim Thám Tử Lừng Danh Conan
    for (let i = 1; i <= 100; i++) {
      movies.push({
        id: i + 7, // Bắt đầu từ ID 8
        title: `Thám Tử Lừng Danh Conan - Tập ${i}`,
        image: conanPosters[(i - 1) % conanPosters.length].replace('media.themoviedb.org', 'image.tmdb.org'), // Dùng luân phiên các poster Conan
        rating: (Math.random() * (9.5 - 8.0) + 8.0).toFixed(1),
        isNew: i >= 95
      });
    }
  } else if (title === 'Galaxy Play' || title === 'Phim Xu Hướng' || title === 'Phim Hành Động' || title === 'Truyền hình' || title === 'HBO GO' || title === 'Thiếu nhi') {
    // Load dynamically via useEffect
    movies = dynamicMovies;
  } else {
    // For any other unimplemented categories, show a generic grid
    if (title !== 'Phim Xu Hướng' && title !== 'Galaxy Play') {
      movies = Array.from({ length: 12 }).map((_, i) => ({
        id: i + 15,
        title: `${title} - Phim ${i + 1}`,
        image: `https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop&sig=${i}`,
        rating: (Math.random() * (5 - 3) + 3).toFixed(1),
        isNew: i < 3
      }));
    }
  }



  // If this page is 'TV Show', override the list with VTV channels
  if (title === 'TV Show') {
    // Show 30 episodes of Ông Trùm as individual tiles that link to the channel 900 with ?ep=N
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
  }



  return (
    <div className="home-container" style={{ padding: '100px 3rem 2rem 3rem', minHeight: '100vh', background: 'transparent', position: 'relative', zIndex: 1 }}>
      {videoBg}

      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>{title}</h1>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.2)', marginTop: '0.5rem' }}></div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1.5rem'
      }}>
        {movies.map(movie => (
          <Link to={movie.to || `/watch/${movie.id}`} key={movie.id} style={{ position: 'relative', cursor: 'pointer', transition: 'transform 0.3s', textDecoration: 'none', color: 'inherit' }} className="movie-card">
            <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '8px', aspectRatio: '2/3' }}>
              <img
                src={movie.image}
                alt={movie.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                top: 0, left: 0, width: '100%', height: '100%',
                background: 'rgba(0,0,0,0.5)',
                opacity: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'opacity 0.2s',
                className: 'movie-overlay' // Defined inline or in CSS
              }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
              >
                <div style={{ background: '#00d23a', borderRadius: '50%', padding: '15px' }}>
                  <Play size={24} fill="#000" color="#000" />
                </div>
              </div>
              {movie.isNew && (
                <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#e50914', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  MỚI
                </div>
              )}
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{movie.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ffb400', fontSize: '0.85rem' }}>
                <Star size={14} fill="currentColor" /> {movie.rating}
              </div>
            </div>
          </Link>
        ))}
      </div>





      {/* Quick and dirty floating back button since we reused the global Navbar */}
      <Link to="/home" style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        background: 'rgba(255,255,255,0.1)',
        padding: '0.8rem 1.5rem',
        borderRadius: '30px',
        color: 'white',
        fontWeight: 'bold',
        backdropFilter: 'blur(5px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        ← Trở về Trang chủ
      </Link>
    </div>
  );
};

export default CategoryPage;
