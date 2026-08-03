'use client';

import React, { useCallback, useEffect, useState } from 'react';
import QRCodeDisplay, { DotShape, FinderShape, FinderDotShape } from '@/components/QRCodeDisplay';
import ControlPanel from '@/components/ControlPanel';
import QRScanner from '@/components/QRScanner';
import { QrCode } from 'lucide-react';

export default function Home() {
  const [text, setText] = useState('https://reqr.example.com');
  const [dotShape, setDotShape] = useState<DotShape>('square');
  const [finderShape, setFinderShape] = useState<FinderShape>('square');
  const [finderDotShape, setFinderDotShape] = useState<FinderDotShape>('square');
  const [finderDotShapeScale, setFinderDotShapeScale] = useState<number>(1);
  const [finderDotShapeOpacity, setFinderDotShapeOpacity] = useState<number>(1);
  const [colorDark, setColorDark] = useState('#000000');
  const [colorLight, setColorLight] = useState('#ffffff');
  const [finderColor, setFinderColor] = useState('#000000');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [logoScale, setLogoScale] = useState(0.2);
  const [logoPadding, setLogoPadding] = useState(0.03);
  const [logoError, setLogoError] = useState<string | undefined>(undefined);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize(); // set initial
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const MAX_LOGO_SCALE = 0.2;
  const MAX_LOGO_PADDING = 0.04;
  const MAX_LOGO_CLEAR_RATIO = 0.28;

  const validateLogoSettings = useCallback((scale: number, padding: number) => {
    const safeScale = scale <= MAX_LOGO_SCALE;
    const safePadding = padding <= MAX_LOGO_PADDING;
    const safeCoverage = scale + padding * 2 <= MAX_LOGO_CLEAR_RATIO;
    return safeScale && safePadding && safeCoverage;
  }, []);

  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!validateLogoSettings(logoScale, logoPadding)) {
      setLogoError('Logo is too large for safe QR scanning. Reduce size or padding.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setLogoUrl(event.target?.result as string);
      setLogoError(undefined);
    };
    reader.readAsDataURL(file);
  }, [logoPadding, logoScale, validateLogoSettings]);

  const handleDownloadSvg = useCallback(() => {
    const svgElement = document.getElementById('qr-code-svg');
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgElement);

    if (!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (!source.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/1999\/xlink"/)) {
      source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    }

    source = '<?xml version="1.0" standalone="no"?>\r\n' + source;

    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = 'reqr-code.svg';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  }, []);

  const triggerDownload = useCallback((dataUrl: string) => {
    const downloadLink = document.createElement('a');
    downloadLink.href = dataUrl;
    downloadLink.download = 'reqr-code.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  }, []);

  const handleDownloadPng = useCallback(() => {
    const svgElement = document.getElementById('qr-code-svg');
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgElement);
    const img = new Image();
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const targetSize = 1024;
      canvas.width = targetSize;
      canvas.height = targetSize;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = colorLight;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, targetSize, targetSize);
      triggerDownload(canvas.toDataURL('image/png'));

      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [colorLight, triggerDownload]);

  const handleLogoScaleChange = useCallback((value: number) => {
    const nextValue = Math.min(value, MAX_LOGO_SCALE);
    setLogoScale(nextValue);
    if (!validateLogoSettings(nextValue, logoPadding)) {
      setLogoError('Logo is too large for safe QR scanning. Reduce size or padding.');
    } else {
      setLogoError(undefined);
    }
  }, [logoPadding, validateLogoSettings]);

  const handleLogoPaddingChange = useCallback((value: number) => {
    const nextValue = Math.min(value, MAX_LOGO_PADDING);
    setLogoPadding(nextValue);
    if (!validateLogoSettings(logoScale, nextValue)) {
      setLogoError('Logo is too large for safe QR scanning. Reduce size or padding.');
    } else {
      setLogoError(undefined);
    }
  }, [logoScale, validateLogoSettings]);

  const previewSize = isMobile ? 260 : 400;
  const openScanner = useCallback(() => setIsScannerOpen(true), []);
  const closeScanner = useCallback(() => setIsScannerOpen(false), []);
  const handleScan = useCallback((scannedText: string) => setText(scannedText), []);

  return (
    <main className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-black selection:text-white pb-6 lg:pb-20 flex flex-col h-screen overflow-hidden">
      
      {/* Header */}
      <header className="border-b border-gray-200 bg-white z-10 shrink-0">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 h-14 lg:h-16 flex items-center gap-2">
          <div className="w-7 h-7 lg:w-8 lg:h-8 bg-black text-white flex items-center justify-center rounded-lg shadow-sm">
            <QrCode size={16} />
          </div>
          <h1 className="font-bold text-lg lg:text-xl tracking-tight">ReQR</h1>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto lg:overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 lg:h-full">
          
          {/* Live Preview (Mobile: Top, Desktop: Right Column) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-start order-1 lg:order-2 shrink-0">
            <div className="w-full max-w-[320px] lg:max-w-[500px] aspect-square flex items-center justify-center bg-gray-100 rounded-2xl lg:rounded-3xl p-4 lg:p-8 border border-gray-200 border-dashed shadow-sm">
              <QRCodeDisplay 
                text={text}
                dotShape={dotShape}
                finderShape={finderShape}
                finderDotShape={finderDotShape}
                finderDotShapeScale={finderDotShapeScale}
                finderDotShapeOpacity={finderDotShapeOpacity}
                colorDark={colorDark}
                colorLight={colorLight}
                finderColor={finderColor}
                logoUrl={logoUrl}
                logoScale={logoScale}
                logoPadding={logoPadding}
                size={previewSize}
              />
            </div>
            <p className="mt-4 text-xs lg:text-sm text-gray-400 text-center max-w-sm px-4">
              The QR code updates in real-time. Scan with your phone to test before exporting.
            </p>
          </div>

          {/* Control Panel (Mobile: Bottom, Desktop: Left Column) */}
          <div className="lg:col-span-6 flex flex-col gap-6 order-2 lg:order-1 lg:h-full lg:overflow-hidden">
            <div className="hidden lg:block shrink-0">
              <h2 className="text-3xl font-bold tracking-tight mb-2">Create Custom QR</h2>
              <p className="text-gray-500">Design stunning, high-resolution QR codes with unique shapes and branding.</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 lg:h-full lg:overflow-hidden flex flex-col flex-1">
              <ControlPanel 
                text={text} setText={setText}
                dotShape={dotShape} setDotShape={setDotShape}
                finderShape={finderShape} setFinderShape={setFinderShape}
                finderDotShape={finderDotShape} setFinderDotShape={setFinderDotShape}
                finderDotShapeScale={finderDotShapeScale} setFinderDotShapeScale={setFinderDotShapeScale}
                finderDotShapeOpacity={finderDotShapeOpacity} setFinderDotShapeOpacity={setFinderDotShapeOpacity}
                colorDark={colorDark} setColorDark={setColorDark}
                colorLight={colorLight} setColorLight={setColorLight}
                finderColor={finderColor} setFinderColor={setFinderColor}
                logoScale={logoScale} setLogoScale={handleLogoScaleChange}
                logoPadding={logoPadding} setLogoPadding={handleLogoPaddingChange}
                logoError={logoError}
                maxLogoScale={MAX_LOGO_SCALE}
                maxLogoPadding={MAX_LOGO_PADDING}
                onLogoUpload={handleLogoUpload}
                onDownloadSvg={handleDownloadSvg}
                onDownloadPng={handleDownloadPng}
                onOpenScanner={openScanner}
              />
            </div>
          </div>

        </div>
      </div>

      <QRScanner 
        isOpen={isScannerOpen} 
        onClose={closeScanner}
        onScan={handleScan}
      />

    </main>
  );
}
