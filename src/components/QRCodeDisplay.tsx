'use client';

import React, { useMemo } from 'react';
import { generateQRMatrix } from '@/utils/qrHelper';

export type DotShape = 'square' | 'circle' | 'rounded' | 'rhombus';
export type FinderShape = 'square' | 'circle' | 'rounded' | 'leaf';
export type FinderDotShape = 'square' | 'circle' | 'rounded' | 'heart' | 'flower';

interface QRCodeDisplayProps {
  text: string;
  dotShape?: DotShape;
  finderShape?: FinderShape;
  finderDotShape?: FinderDotShape;
  finderDotShapeScale?: number;
  finderDotShapeOpacity?: number;
  colorDark?: string;
  colorLight?: string;
  finderColor?: string;
  logoUrl?: string;
  logoScale?: number;
  logoPadding?: number;
  size?: number;
}

export default function QRCodeDisplay({
  text,
  dotShape = 'square',
  finderShape = 'square',
  finderDotShape = 'square',
  finderDotShapeScale = 1,
  finderDotShapeOpacity = 1,
  colorDark = '#000000',
  colorLight = '#ffffff',
  finderColor,
  logoUrl,
  logoScale = 0.24,
  logoPadding = 0.03,
  size = 300,
}: QRCodeDisplayProps) {
  const qrMatrix = useMemo(() => {
    try {
      return generateQRMatrix(text || 'https://reqr.example.com');
    } catch (e) {
      console.error('Failed to generate QR', e);
      return null;
    }
  }, [text]);

  if (!qrMatrix) {
    return <div className="flex items-center justify-center bg-gray-100 rounded-lg" style={{ width: size, height: size }}>Invalid QR Data</div>;
  }

  const { size: matrixSize, modules } = qrMatrix;
  
  // Calculate margin (usually 4 modules, we'll use 2 for a modern look)
  const margin = 2;
  const viewBoxSize = matrixSize + margin * 2;

  const renderDot = (x: number, y: number, key: string) => {
    const cx = x + 0.5;
    const cy = y + 0.5;

    switch (dotShape) {
      case 'circle':
        return <circle key={key} cx={cx} cy={cy} r={0.45} fill={colorDark} />;
      case 'rounded':
        return <rect key={key} x={x} y={y} width={1} height={1} rx={0.3} fill={colorDark} />;
      case 'rhombus':
        return (
          <polygon
            key={key}
            points={`${cx},${y} ${x + 1},${cy} ${cx},${y + 1} ${x},${cy}`}
            fill={colorDark}
          />
        );
      case 'square':
      default:
        return <rect key={key} x={x} y={y} width={1.05} height={1.05} fill={colorDark} />;
    }
  };

  const renderFinderPattern = (cx: number, cy: number, key: string) => {
    // cx, cy are the top-left coordinates of the 7x7 pattern
    const fColor = finderColor || colorDark;
    
    // Calculate the inner dot based on finderDotShape
    let coreDot;
    switch (finderDotShape) {
      case 'circle':
        coreDot = <circle cx="3.5" cy="3.5" r="1.5" fill={fColor} />;
        break;
      case 'rounded':
        coreDot = <rect x="2" y="2" width="3" height="3" rx="0.5" fill={fColor} />;
        break;
      case 'heart': {
        const hBaseScale = 0.12 * finderDotShapeScale;
        const hTx = 3.5 - 12 * hBaseScale;
        const hTy = 3.5 - 12.175 * hBaseScale + 0.06;
        coreDot = (
          <g>
            <rect x="2" y="2" width="3" height="3" rx="0.5" fill={fColor} />
            <path 
              transform={`translate(${hTx}, ${hTy}) scale(${hBaseScale})`} 
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" 
              fill="none" 
              stroke={colorLight}
              strokeWidth="1.5"
              strokeOpacity={finderDotShapeOpacity}
            />
          </g>
        );
        break;
      }
      case 'flower': {
        const fBaseScale = 0.09 * finderDotShapeScale;
        const fTx = 3.5 - 9.75 * fBaseScale;
        const fTy = 3.5 - 12.25 * fBaseScale;
        coreDot = (
          <g>
            <rect x="2" y="2" width="3" height="3" rx="0.5" fill={fColor} />
            <path 
              transform={`translate(${fTx}, ${fTy}) scale(${fBaseScale})`} 
              d="M12,2 C15,2 17,4 17,7 C17,8.2 16.5,9.3 15.7,10.2 C18,10.7 20,12 20,14.5 C20,17.5 18,19.5 15,19.5 C13.8,19.5 12.7,19 11.8,18.2 C11.3,20.5 10,22.5 7.5,22.5 C4.5,22.5 2.5,20.5 2.5,17.5 C2.5,16.3 3,15.2 3.8,14.3 C1.5,13.8 -0.5,12.5 -0.5,10 C-0.5,7 1.5,5 4.5,5 C5.7,5 6.8,5.5 7.7,6.3 C8.2,4 9.5,2 12,2 Z" 
              fill="none" 
              stroke={colorLight}
              strokeWidth="1.5"
              strokeOpacity={finderDotShapeOpacity}
            />
          </g>
        );
        break;
      }
      case 'square':
      default:
        coreDot = <rect x="2" y="2" width="3" height="3" fill={fColor} />;
        break;
    }

    let innerContent;

    switch (finderShape) {
      case 'circle':
        innerContent = (
          <>
            <circle cx="3.5" cy="3.5" r="3.5" fill={fColor} />
            <circle cx="3.5" cy="3.5" r="2.5" fill={colorLight} />
            {coreDot}
          </>
        );
        break;
      case 'rounded':
        innerContent = (
          <>
            <rect x="0" y="0" width="7" height="7" rx="2" fill={fColor} />
            <rect x="1" y="1" width="5" height="5" rx="1.5" fill={colorLight} />
            {coreDot}
          </>
        );
        break;
      case 'leaf':
        innerContent = (
          <>
            <rect x="0" y="0" width="7" height="7" rx="3.5" fill={fColor} style={{ borderBottomRightRadius: 0, borderTopLeftRadius: 0 }} />
            <rect x="1" y="1" width="5" height="5" rx="2.5" fill={colorLight} style={{ borderBottomRightRadius: 0, borderTopLeftRadius: 0 }} />
            {coreDot}
          </>
        );
        break;
      case 'square':
      default:
        innerContent = (
          <>
            <rect x="0" y="0" width="7" height="7" fill={fColor} />
            <rect x="1" y="1" width="5" height="5" fill={colorLight} />
            {coreDot}
          </>
        );
        break;
    }

    return (
      <g key={key} transform={`translate(${cx}, ${cy})`}>
        {innerContent}
      </g>
    );
  };

  const MAX_LOGO_SCALE = 0.2;
  const MAX_LOGO_PADDING = 0.04;
  const MAX_LOGO_CLEAR_RATIO = 0.28;
  const isLogoPlacementSafe = Boolean(logoUrl) && logoScale <= MAX_LOGO_SCALE && logoPadding <= MAX_LOGO_PADDING && logoScale + logoPadding * 2 <= MAX_LOGO_CLEAR_RATIO;

  const logoSizeModules = Math.max(1, Math.round(matrixSize * logoScale));
  const logoPaddingModules = Math.max(0, Math.round(matrixSize * logoPadding));
  const logoClearSize = logoSizeModules + logoPaddingModules * 2;
  const logoStart = Math.floor((matrixSize - logoClearSize) / 2);
  const logoEnd = logoStart + logoClearSize;
  const logoImageX = logoStart + logoPaddingModules;
  const logoImageY = logoStart + logoPaddingModules;
  const logoImageSize = logoSizeModules;

  return (
    <div 
      className="relative flex items-center justify-center bg-white shadow-xl rounded-2xl p-4 overflow-hidden" 
      style={{ width: size, height: size, background: colorLight }}
      id="qr-code-wrapper"
    >
      <svg
        id="qr-code-svg"
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        width="100%"
        height="100%"
        shapeRendering="geometricPrecision"
      >
        <rect x="0" y="0" width={viewBoxSize} height={viewBoxSize} fill={colorLight} />
        <g transform={`translate(${margin}, ${margin})`}>
          {modules.map((row, y) =>
            row.map((module, x) => {
              // Skip finder pattern areas, we render them explicitly
              if (module.isFinderPattern) return null;

              // Mask out center for logo if provided
              if (logoUrl) {
                if (x >= logoStart && x <= logoEnd && y >= logoStart && y <= logoEnd) {
                  return null;
                }
              }

              if (module.isDark) {
                return renderDot(x, y, `dot-${x}-${y}`);
              }
              return null;
            })
          )}

          {/* Render 3 Finder Patterns explicitly */}
          {renderFinderPattern(0, 0, 'finder-tl')}
          {renderFinderPattern(matrixSize - 7, 0, 'finder-tr')}
          {renderFinderPattern(0, matrixSize - 7, 'finder-bl')}

          {isLogoPlacementSafe && (
            <g>
              <rect
                x={logoImageX - 0.2}
                y={logoImageY - 0.2}
                width={logoImageSize + 0.4}
                height={logoImageSize + 0.4}
                rx={0.5}
                fill={colorLight}
              />
              <image
                href={logoUrl}
                x={logoImageX}
                y={logoImageY}
                width={logoImageSize}
                height={logoImageSize}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
