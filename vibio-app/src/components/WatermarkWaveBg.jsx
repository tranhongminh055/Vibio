import './WatermarkWaveBg.css';

const YT_BG_VIDEO_ID = 'A1RNelI79yI';
const YT_BG_EMBED_SRC =
  `https://www.youtube.com/embed/${YT_BG_VIDEO_ID}` +
  `?autoplay=1&mute=1&loop=1&playlist=${YT_BG_VIDEO_ID}` +
  `&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&disablekb=1&fs=0`;

// eslint-disable-next-line react/prop-types
const WatermarkWaveBg = ({ variant = 'hero' }) => {
  return (
    <div className={`wm-wave-bg wm-wave-bg--${variant}`} aria-hidden="true">
      <div className="wm-yt-video-wrap">
        <iframe
          className="wm-yt-iframe"
          src={YT_BG_EMBED_SRC}
          title="VIBIO Background Video"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
        />
      </div>

      {/* Subtle edge vignette so hero text & cards remain legible */}
      <div className="wm-vignette" />
    </div>
  );
};

export default WatermarkWaveBg;
