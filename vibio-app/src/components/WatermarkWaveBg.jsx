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
          <path d="M0,170 C180,75 180,75 360,170 C540,265 540,265 720,170 C900,75 900,75 1080,170 C1260,265 1260,265 1440,170 L1440,320 L0,320 Z" />
        </svg>

        <svg
          className="wm-wave wm-wave--2"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,200 C180,290 180,290 360,200 C540,110 540,110 720,200 C900,290 900,290 1080,200 C1260,110 1260,110 1440,200 L1440,320 L0,320 Z" />
        </svg>

        <svg
          className="wm-wave wm-wave--3"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path d="M0,225 C180,145 180,145 360,225 C540,305 540,305 720,225 C900,145 900,145 1080,225 C1260,305 1260,305 1440,225 L1440,320 L0,320 Z" />
        </svg>
      </div>

      {/* Vignette & gradient fade */}
      <div className="wm-vignette" />
    </div>
  );
};

export default WatermarkWaveBg;

