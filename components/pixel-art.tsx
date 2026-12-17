'use client';

import React from 'react';

export function PixelMascot({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-label="Maskot Papan Klip & Roket Tugas Piksel"
      role="img"
    >
      {/* Aqua pixel spark accents */}
      <rect x="2" y="8" width="2" height="2" fill="#67E8F9" />
      <rect x="36" y="10" width="2" height="2" fill="#67E8F9" />
      <rect x="35" y="6" width="1" height="1" fill="#0E7490" />
      <rect x="4" y="28" width="2" height="2" fill="#67E8F9" />

      {/* Rocket/Clipboard Top Clip */}
      <rect x="14" y="2" width="12" height="4" fill="#083344" />
      <rect x="16" y="3" width="8" height="2" fill="#67E8F9" />
      <rect x="19" y="1" width="2" height="2" fill="#0E7490" />

      {/* Clipboard Body */}
      <rect x="8" y="6" width="24" height="28" fill="#083344" />
      <rect x="10" y="8" width="20" height="24" fill="#ECFEFF" />
      <rect x="10" y="8" width="20" height="3" fill="#67E8F9" />

      {/* Cute Pixel Eyes */}
      <rect x="14" y="13" width="3" height="3" fill="#083344" />
      <rect x="23" y="13" width="3" height="3" fill="#083344" />
      <rect x="15" y="13" width="1" height="1" fill="#FFFFFF" />
      <rect x="24" y="13" width="1" height="1" fill="#FFFFFF" />

      {/* Cyan Cheek & Smile (No pink!) */}
      <rect x="12" y="16" width="2" height="1" fill="#67E8F9" />
      <rect x="26" y="16" width="2" height="1" fill="#67E8F9" />
      <rect x="18" y="17" width="4" height="1" fill="#083344" />

      {/* Task Checklist Rows */}
      <rect x="12" y="21" width="4" height="4" fill="#10B981" />
      <rect x="13" y="22" width="2" height="2" fill="#FFFFFF" />
      <rect x="18" y="22" width="9" height="2" fill="#0E7490" />

      <rect x="12" y="27" width="4" height="4" fill="#0E7490" />
      <rect x="18" y="28" width="7" height="2" fill="#083344" />

      {/* Mini Pixel Booster Flame (Ocean Cyan + Amber) */}
      <rect x="16" y="34" width="8" height="2" fill="#083344" />
      <rect x="17" y="36" width="2" height="2" fill="#F59E0B" />
      <rect x="21" y="36" width="2" height="2" fill="#F59E0B" />
      <rect x="19" y="36" width="2" height="3" fill="#67E8F9" />
    </svg>
  );
}

export function PixelFeatureIcon({
  kind,
}: {
  kind: 'projects' | 'kanban' | 'analytics';
}) {
  if (kind === 'projects') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="w-10 h-10 pixel-art shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="3" width="18" height="14" fill="#083344" />
        <rect x="2" y="4" width="16" height="12" fill="#FFFFFF" />
        <rect x="2" y="4" width="16" height="3" fill="#0E7490" />
        <rect x="4" y="5" width="2" height="1" fill="#67E8F9" />
        <rect x="7" y="5" width="2" height="1" fill="#67E8F9" />
        <rect x="4" y="9" width="4" height="2" fill="#10B981" />
        <rect x="9" y="9" width="7" height="2" fill="#083344" />
        <rect x="4" y="13" width="4" height="2" fill="#0E7490" />
        <rect x="9" y="13" width="5" height="2" fill="#475569" />
      </svg>
    );
  }

  if (kind === 'kanban') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="w-10 h-10 pixel-art shrink-0"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="2" width="18" height="16" fill="#083344" />
        <rect x="2" y="3" width="16" height="14" fill="#FFFFFF" />
        <rect x="3" y="5" width="4" height="9" fill="#67E8F9" />
        <rect x="8" y="5" width="4" height="11" fill="#0E7490" />
        <rect x="13" y="5" width="4" height="7" fill="#10B981" />
        <rect x="4" y="7" width="2" height="2" fill="#083344" />
        <rect x="9" y="7" width="2" height="2" fill="#FFFFFF" />
        <rect x="14" y="7" width="2" height="2" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 20 20"
      className="w-10 h-10 pixel-art shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="2" width="18" height="16" fill="#083344" />
      <rect x="2" y="3" width="16" height="14" fill="#FFFFFF" />
      <rect x="4" y="11" width="2" height="4" fill="#67E8F9" />
      <rect x="8" y="8" width="2" height="7" fill="#0E7490" />
      <rect x="12" y="6" width="2" height="9" fill="#10B981" />
      <rect x="15" y="4" width="2" height="11" fill="#F59E0B" />
      <rect x="3" y="15" width="14" height="1" fill="#083344" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="w-full overflow-hidden leading-none select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 block pixel-art"
        shapeRendering="crispEdges"
      >
        {/* Aqua pixel hill layer */}
        <path
          d="M0,48 H80 V32 H180 V20 H300 V32 H420 V44 H540 V28 H680 V16 H820 V28 H940 V40 H1060 V24 H1140 V36 H1200 V64 H0 Z"
          fill="#67E8F9"
        />
        {/* Deep pixel outline ridge */}
        <path
          d="M0,54 H120 V42 H240 V32 H360 V42 H480 V52 H600 V38 H740 V28 H880 V38 H1000 V48 H1100 V36 H1200 V64 H0 Z"
          fill="#083344"
        />
        {/* Ocean Cyan stepped block */}
        <path
          d="M0,58 H120 V46 H240 V36 H360 V46 H480 V56 H600 V42 H740 V32 H880 V42 H1000 V52 H1100 V40 H1200 V64 H0 Z"
          fill="#0E7490"
        />
      </svg>
    </div>
  );
}

export function PixelCloudsBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-6 flex justify-between px-4 sm:px-12 opacity-90"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 20"
        className="w-20 sm:w-28 h-auto pixel-art"
        shapeRendering="crispEdges"
      >
        <rect x="8" y="8" width="24" height="8" fill="#ECFEFF" />
        <rect x="14" y="4" width="14" height="6" fill="#ECFEFF" />
        <rect x="4" y="12" width="34" height="4" fill="#67E8F9" />
        <rect x="8" y="16" width="26" height="2" fill="#083344" opacity="0.18" />
      </svg>
      <svg
        viewBox="0 0 48 20"
        className="w-20 sm:w-28 h-auto pixel-art"
        shapeRendering="crispEdges"
      >
        <rect x="12" y="8" width="26" height="8" fill="#ECFEFF" />
        <rect x="18" y="4" width="14" height="6" fill="#ECFEFF" />
        <rect x="8" y="12" width="34" height="4" fill="#67E8F9" />
        <rect x="12" y="16" width="26" height="2" fill="#083344" opacity="0.18" />
      </svg>
    </div>
  );
}
