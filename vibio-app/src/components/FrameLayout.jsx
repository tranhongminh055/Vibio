import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import RouteSeo from './RouteSeo';
import './FrameLayout.css';

const DESKTOP_WIDTH = 1280;

const FrameLayout = () => {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      if (vw > 0 && vw < 1180) {
        setScale(Number((vw / DESKTOP_WIDTH).toFixed(4)));
      } else {
        setScale(1);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
    };
  }, []);

  const isScaled = scale < 1;

  return (
    <div className={`vibio-frame-shell ${isScaled ? 'vibio-frame-shell--scaled' : ''}`}>
      <div
        className={`vibio-frame-canvas ${isScaled ? 'vibio-frame-canvas--scaled' : ''}`}
        style={isScaled ? { '--frame-scale': scale } : undefined}
      >
        <RouteSeo />
        <Outlet />
      </div>
    </div>
  );
};

export default FrameLayout;

