import React, { useState } from 'react';
import { DotShape, FinderShape, FinderDotShape } from './QRCodeDisplay';
import { Layout, Palette, Image as ImageIcon, Download, Type, ScanLine } from 'lucide-react';

const TABS = [
  { id: 'content', icon: Type, label: 'Content' },
  { id: 'shapes', icon: Layout, label: 'Shapes' },
  { id: 'colors', icon: Palette, label: 'Colors' },
  { id: 'logo', icon: ImageIcon, label: 'Logo' },
  { id: 'export', icon: Download, label: 'Export' },
] as const;

const DOT_SHAPES: DotShape[] = ['square', 'circle', 'rounded', 'rhombus'];
const FINDER_SHAPES: FinderShape[] = ['square', 'circle', 'rounded', 'leaf'];
const FINDER_DOT_SHAPES: FinderDotShape[] = ['square', 'circle', 'rounded', 'heart', 'flower'];

interface ControlPanelProps {
  text: string;
  setText: (v: string) => void;
  dotShape: DotShape;
  setDotShape: (v: DotShape) => void;
  finderShape: FinderShape;
  setFinderShape: (v: FinderShape) => void;
  finderDotShape: FinderDotShape;
  setFinderDotShape: (v: FinderDotShape) => void;
  finderDotShapeScale: number;
  setFinderDotShapeScale: (v: number) => void;
  finderDotShapeOpacity: number;
  setFinderDotShapeOpacity: (v: number) => void;
  colorDark: string;
  setColorDark: (v: string) => void;
  colorLight: string;
  setColorLight: (v: string) => void;
  finderColor: string;
  setFinderColor: (v: string) => void;
  logoScale: number;
  setLogoScale: (v: number) => void;
  logoPadding: number;
  setLogoPadding: (v: number) => void;
  logoError?: string;
  maxLogoScale?: number;
  maxLogoPadding?: number;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
  onOpenScanner: () => void;
}

const COLOR_PRESETS = [
  { name: 'Classic Black', dark: '#000000', light: '#ffffff', finder: '#000000' },
  { name: 'Midnight Blue', dark: '#1e3a8a', light: '#f8fafc', finder: '#0f172a' },
  { name: 'Sunset Orange', dark: '#ea580c', light: '#fff7ed', finder: '#9a3412' },
  { name: 'Cyberpunk Pink', dark: '#db2777', light: '#000000', finder: '#f472b6' },
  { name: 'Forest Green', dark: '#15803d', light: '#f0fdf4', finder: '#14532d' },
];

type TabType = 'content' | 'shapes' | 'colors' | 'logo' | 'export';

export default function ControlPanel({
  text, setText,
  dotShape, setDotShape,
  finderShape, setFinderShape,
  finderDotShape, setFinderDotShape,
  finderDotShapeScale, setFinderDotShapeScale,
  finderDotShapeOpacity, setFinderDotShapeOpacity,
  colorDark, setColorDark,
  colorLight, setColorLight,
  finderColor, setFinderColor,
  logoScale, setLogoScale,
  logoPadding, setLogoPadding,
  logoError,
  maxLogoScale = 0.2,
  maxLogoPadding = 0.04,
  onLogoUpload,
  onDownloadSvg, onDownloadPng,
  onOpenScanner
}: ControlPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('content');

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setColorDark(preset.dark);
    setColorLight(preset.light);
    setFinderColor(preset.finder);
  };

  return (
    <div className="flex flex-col h-full bg-white w-full p-5 lg:p-8 rounded-2xl">
      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-gray-100 no-scrollbar mb-6 pb-2 gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-3 px-4 min-w-[72px] flex-1 gap-1.5 border-b-2 transition-colors rounded-t-lg hover:bg-gray-50 ${
                isActive ? 'border-black text-black' : 'border-transparent text-gray-400'
              }`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto pr-2 pb-4 custom-scrollbar">
        
        {/* CONTENT TAB */}
        {activeTab === 'content' && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <div>
              <label className="text-sm font-semibold text-gray-800 mb-2 block uppercase tracking-wider">QR Code Data</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter URL or text"
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-shadow"
                />
                <button 
                  onClick={onOpenScanner}
                  className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg transition-colors flex items-center justify-center gap-2 font-medium shrink-0"
                  title="Scan existing QR Code"
                >
                  <ScanLine size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHAPES TAB */}
        {activeTab === 'shapes' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-200">
            <div>
              <h2 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Data Pattern</h2>
              <div className="flex flex-wrap gap-2">
                {DOT_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    onClick={() => setDotShape(shape)}
                    className={`px-4 py-2 rounded-md border text-sm capitalize transition-colors ${dotShape === shape ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-gray-100" />

            <div>
              <h2 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Finder Outer Pattern</h2>
              <div className="flex flex-wrap gap-2">
                {FINDER_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    onClick={() => setFinderShape(shape)}
                    className={`px-4 py-2 rounded-md border text-sm capitalize transition-colors ${finderShape === shape ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}`}
                  >
                    {shape === 'leaf' ? 'Flower/Leaf' : shape}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Finder Inner Dot</h2>
              <div className="flex flex-wrap gap-2">
                {FINDER_DOT_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    onClick={() => setFinderDotShape(shape)}
                    className={`px-4 py-2 rounded-md border text-sm capitalize transition-colors ${finderDotShape === shape ? 'bg-black text-white border-black' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'}`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            {(finderDotShape === 'heart' || finderDotShape === 'flower') && (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex flex-col gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-800 mb-1 flex justify-between uppercase tracking-wider">
                    <span>Inner Shape Size</span>
                    <span className="text-gray-500 font-normal">{Math.round(finderDotShapeScale * 100)}%</span>
                  </label>
                  <input 
                    type="range" min="0.2" max="2" step="0.1" 
                    value={finderDotShapeScale} onChange={(e) => setFinderDotShapeScale(parseFloat(e.target.value))}
                    className="w-full accent-black"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-800 mb-1 flex justify-between uppercase tracking-wider">
                    <span>Inner Shape Opacity</span>
                    <span className="text-gray-500 font-normal">{Math.round(finderDotShapeOpacity * 100)}%</span>
                  </label>
                  <input 
                    type="range" min="0.1" max="1" step="0.05" 
                    value={finderDotShapeOpacity} onChange={(e) => setFinderDotShapeOpacity(parseFloat(e.target.value))}
                    className="w-full accent-black"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* COLORS TAB */}
        {activeTab === 'colors' && (
          <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-200">
            <div>
              <h2 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Color Presets</h2>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg hover:border-black transition-colors bg-white"
                  >
                    <div className="flex w-8 h-8 rounded-full overflow-hidden border border-gray-100 shrink-0 shadow-sm">
                      <div className="w-1/2 h-full" style={{ backgroundColor: preset.dark }}></div>
                      <div className="w-1/2 h-full" style={{ backgroundColor: preset.light }}></div>
                    </div>
                    <span className="text-xs font-medium text-gray-700 whitespace-nowrap pr-2">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-gray-100" />

            <div>
              <h2 className="text-sm font-semibold text-gray-800 mb-3 uppercase tracking-wider">Custom Colors</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500 font-medium uppercase tracking-wider">Foreground</label>
                  <div className="flex items-center gap-2 p-1 border border-gray-200 rounded-lg">
                    <input type="color" value={colorDark} onChange={(e) => setColorDark(e.target.value)} className="w-8 h-8 cursor-pointer rounded border-0 p-0 shrink-0" />
                    <span className="text-sm font-mono text-gray-600 uppercase flex-1 text-center">{colorDark}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500 font-medium uppercase tracking-wider">Background</label>
                  <div className="flex items-center gap-2 p-1 border border-gray-200 rounded-lg">
                    <input type="color" value={colorLight} onChange={(e) => setColorLight(e.target.value)} className="w-8 h-8 cursor-pointer rounded border-0 p-0 shrink-0" />
                    <span className="text-sm font-mono text-gray-600 uppercase flex-1 text-center">{colorLight}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500 font-medium uppercase tracking-wider">Finder Elements</label>
                  <div className="flex items-center gap-2 p-1 border border-gray-200 rounded-lg">
                    <input type="color" value={finderColor} onChange={(e) => setFinderColor(e.target.value)} className="w-8 h-8 cursor-pointer rounded border-0 p-0 shrink-0" />
                    <span className="text-sm font-mono text-gray-600 uppercase flex-1 text-center">{finderColor}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOGO TAB */}
        {activeTab === 'logo' && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-1 uppercase tracking-wider">Center Logo</h2>
            <p className="text-sm text-gray-500 mb-2">Upload a logo to place it perfectly in the center of your QR code. Transparent PNG and SVG files are supported.</p>
            <label className="flex flex-col items-center justify-center w-full px-4 py-10 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 hover:border-black transition-colors group">
              <ImageIcon className="text-gray-300 group-hover:text-black transition-colors mb-3" size={32} />
              <span className="text-sm font-medium text-gray-700">Click to upload image</span>
              <span className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG, SVG and other vector-friendly image files</span>
              <input type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml,.svg,.png,.jpg,.jpeg" onChange={onLogoUpload} className="hidden" />
            </label>

            {logoError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {logoError}
              </div>
            )}

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-800 mb-1 flex justify-between uppercase tracking-wider">
                  <span>Logo Size</span>
                  <span className="text-gray-500 font-normal">{Math.round(logoScale * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0.12"
                  max={maxLogoScale}
                  step="0.01"
                  value={logoScale}
                  onChange={(e) => setLogoScale(parseFloat(e.target.value))}
                  className="w-full accent-black"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-800 mb-1 flex justify-between uppercase tracking-wider">
                  <span>Logo Padding</span>
                  <span className="text-gray-500 font-normal">{Math.round(logoPadding * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max={maxLogoPadding}
                  step="0.005"
                  value={logoPadding}
                  onChange={(e) => setLogoPadding(parseFloat(e.target.value))}
                  className="w-full accent-black"
                />
              </div>
            </div>
          </div>
        )}

        {/* EXPORT TAB */}
        {activeTab === 'export' && (
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-1 uppercase tracking-wider">Download QR Code</h2>
            <p className="text-sm text-gray-500 mb-4">Export your custom QR code in high resolution.</p>
            
            <button 
              onClick={onDownloadPng}
              className="w-full flex items-center justify-center gap-2 bg-black text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Download size={18} />
              Download PNG
            </button>
            <button 
              onClick={onDownloadSvg}
              className="w-full flex items-center justify-center gap-2 bg-white text-black border-2 border-gray-200 py-4 rounded-xl font-semibold hover:border-black hover:bg-gray-50 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-black"
            >
              <Download size={18} />
              Download SVG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
