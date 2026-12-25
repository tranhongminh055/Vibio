import './WatermarkWaveBg.css';

const WATERMARK_ROWS = Array.from({ length: 7 });
const WATERMARK_COLS = Array.from({ length: 6 });

// eslint-disable-next-line react/prop-types
const WatermarkWaveBg = ({ variant = 'hero' }) => {
  return (
    <div className={`wm-wave-bg wm-wave-bg--${variant}`} aria-hidden="true">
      {/* Subtle cinema poster backdrop */}
      <div className="wm-backdrop-posters" />

      {/* Aurora sweep glow */}
      <div className="wm-aurora" />

      {/* Animated diagonal VIBIO watermark field */}
      <div className="wm-watermark-field">
        {WATERMARK_ROWS.map((_, rowIdx) => (
          <div
            key={`wm-row-${rowIdx}`}
            className={`wm-watermark-row ${rowIdx % 2 === 1 ? 'wm-watermark-row--alt' : ''}`}
            style={{ '--row-delay': `${rowIdx * -1.4}s` }}
          >
            {WATERMARK_COLS.map((__, colIdx) => (
              <span key={`wm-${rowIdx}-${colIdx}`} className="wm-watermark-item">
                VIBI<span className="wm-watermark-o">O</span>
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Multi-layer flowing SVG waves */}
      <div className="wm-waves-stage">
        <svg
          className="wm-wave wm-wave--1"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,192L60,181.3C120,171,240,149,360,165.3C480,181,600,235,720,245.3C840,256,960,224,1080,192C1200,160,1320,128,1380,112L1440,96L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z" />
        </svg>

        <svg
          className="wm-wave wm-wave--2"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,224L80,202.7C160,181,320,139,480,144C640,149,800,203,960,213.3C1120,224,1280,192,1360,176L1440,160L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z" />
        </svg>

        <svg
          className="wm-wave wm-wave--3"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,256L60,240C120,224,240,192,360,181.3C480,171,600,181,720,202.7C840,224,960,256,1080,245.3C1200,235,1320,181,1380,154.7L1440,128L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z" />
        </svg>
      </div>

      {/* Vignette & gradient fade */}
      <div className="wm-vignette" />
    </div>
  );
};

export default WatermarkWaveBg;

