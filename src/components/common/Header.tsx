import React, { useState } from 'react';
import { 
  Warehouse, 
  AlertTriangle, 
  Search, 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX, 
  Keyboard, 
  RotateCcw,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';

export const Header: React.FC = () => {
  const { 
    crisisIssues, 
    setActiveTab, 
    highContrastMode, 
    setHighContrastMode, 
    soundEnabled, 
    setSoundEnabled,
    resetToMockData 
  } = useWarehouse();

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCrises = crisisIssues.filter(c => c.status === 'ACTIVE');

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand & Live Health Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-400/30">
              <Warehouse className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white text-base tracking-tight font-sans">
                  Warehouse<span className="text-blue-400">OS</span>
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded">
                  ENTERPRISE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-emerald-400 inline" aria-hidden="true" />
                Autonomous Decision Ops v2.4
              </p>
            </div>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SKUs, orders, bays, zones (Press '/' to focus)..."
              aria-label="Global warehouse search"
              className="w-full pl-9 pr-12 py-1.5 text-xs bg-slate-950/80 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
            />
            <kbd className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[10px] text-slate-500 font-mono pointer-events-none">
              Ctrl+K
            </kbd>
          </div>
        </div>

        {/* Action Controls & Utilities */}
        <div className="flex items-center gap-2">
          {/* Active Crisis Alert Button */}
          {activeCrises.length > 0 && (
            <button
              onClick={() => setActiveTab('crisis-center')}
              aria-label={`${activeCrises.length} active crises detected. Go to Crisis Center.`}
              className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-semibold shadow-sm transition-all animate-pulse focus-visible:ring-2 focus-visible:ring-rose-400 outline-none"
            >
              <AlertTriangle className="w-4 h-4 text-rose-400" aria-hidden="true" />
              <span>{activeCrises.length} Crises</span>
            </button>
          )}

          {/* Quick AI What-If Simulator Shortcut */}
          <button
            onClick={() => setActiveTab('what-if-simulator')}
            aria-label="Open What-If Decision Simulator"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 rounded-lg text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-purple-400 outline-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
            <span>Simulator</span>
          </button>

          {/* High Contrast Mode Toggle */}
          <button
            onClick={() => setHighContrastMode(prev => !prev)}
            aria-label={highContrastMode ? 'Switch to standard dark mode' : 'Enable WCAG AAA High Contrast mode'}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
            title="Toggle High Contrast Mode"
          >
            {highContrastMode ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Sound Mute/Unmute Toggle */}
          <button
            onClick={() => setSoundEnabled(prev => !prev)}
            aria-label={soundEnabled ? 'Disable audio alerts' : 'Enable audio alerts for critical anomalies'}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
            title="Toggle Audio Notifications"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Keyboard Shortcuts Help */}
          <button
            onClick={() => setIsHelpOpen(true)}
            aria-label="Open keyboard shortcuts guide"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
            title="Keyboard Shortcuts (?)"
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Reset Mock Data */}
          <button
            onClick={resetToMockData}
            aria-label="Reset simulation data to default baseline"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
            title="Reset to Initial State"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <KeyboardShortcutsModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </header>
  );
};
