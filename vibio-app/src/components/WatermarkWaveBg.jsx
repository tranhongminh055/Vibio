import './WatermarkWaveBg.css';

const WATERMARK_ROWS = Array.from({ length: 8 });
const WATERMARK_COLS = Array.from({ length: 7 });

// eslint-disable-next-line react/prop-types
const WatermarkWaveBg = ({ variant = 'hero' }) => {
  return (
    <div className={`wm-wave-bg wm-wave-bg--${variant}`} aria-hidden="true">
      {/* Subtle radial cinema depth */}
      <div className="wm-aurora" />

      {/* Refined diagonal VIBIO watermark pattern */}
      <div className="wm-watermark-field">
        {WATERMARK_ROWS.map((_, rowIdx) => (
          <div
            key={`wm-row-${rowIdx}`}
            className={`wm-watermark-row ${rowIdx % 2 === 1 ? 'wm-watermark-row--alt' : ''}`}
            style={{ '--row-delay': `${rowIdx * -1.8}s` }}
          >
            {WATERMARK_COLS.map((__, colIdx) => (
              <span key={`wm-${rowIdx}-${colIdx}`} className="wm-watermark-item">
                VIBIO
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Multi-layer silky gradient SVG waves */}
      <div className="wm-waves-stage">
        <svg
          className="wm-wave wm-wave--1"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wmWaveGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(229, 9, 20, 0.34)" />
              <stop offset="55%" stopColor="rgba(160, 10, 24, 0.14)" />
              <stop offset="100%" stopColor="rgba(5, 5, 8, 0)" />
            </linearGradient>
            <linearGradient id="wmWaveStroke1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255, 75, 85, 0.15)" />
              <stop offset="50%" stopColor="rgba(255, 90, 95, 0.55)" />
              <stop offset="100%" stopColor="rgba(255, 75, 85, 0.15)" />
            </linearGradient>
          </defs>
          <path
            fill="url(#wmWaveGrad1)"
            d="M0,185 C180,120 180,120 360,185 C540,250 540,250 720,185 C900,120 900,120 1080,185 C1260,250 1260,250 1440,185 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            stroke="url(#wmWaveStroke1)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            d="M0,185 C180,120 180,120 360,185 C540,250 540,250 720,185 C900,120 900,120 1080,185 C1260,250 1260,250 1440,185"
          />
        </svg>

        <svg
          className="wm-wave wm-wave--2"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wmWaveGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.11)" />
              <stop offset="60%" stopColor="rgba(229, 9, 20, 0.08)" />
              <stop offset="100%" stopColor="rgba(5, 5, 8, 0)" />
            </linearGradient>
          </defs>
          <path
            fill="url(#wmWaveGrad2)"
            d="M0,210 C180,265 180,265 360,210 C540,155 540,155 720,210 C900,265 900,265 1080,210 C1260,155 1260,155 1440,210 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            d="M0,210 C180,265 180,265 360,210 C540,155 540,155 720,210 C900,265 900,265 1080,210 C1260,155 1260,155 1440,210"
          />
        </svg>

        <svg
          className="wm-wave wm-wave--3"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wmWaveGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(0, 210, 58, 0.12)" />
              <stop offset="65%" stopColor="rgba(0, 210, 58, 0.03)" />
              <stop offset="100%" stopColor="rgba(5, 5, 8, 0)" />
            </linearGradient>
          </defs>
          <path
            fill="url(#wmWaveGrad3)"
            d="M0,235 C180,185 180,185 360,235 C540,285 540,285 720,235 C900,185 900,185 1080,235 C1260,285 1260,285 1440,235 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            stroke="rgba(0, 210, 58, 0.28)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            d="M0,235 C180,185 180,185 360,235 C540,285 540,285 720,235 C900,185 900,185 1080,235 C1260,285 1260,285 1440,235"
          />
        </svg>
      </div>

      {/* Subtle edge vignette */}
      <div className="wm-vignette" />
    </div>
  );
};

export default WatermarkWaveBg;
