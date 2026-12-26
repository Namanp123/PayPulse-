import React from 'react';
import {
  Type,
  Palette,
  Sun,
  Moon,
  Sparkles,
  LayoutGrid,
  Accessibility,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const FONT_SIZES = [
  { id: 'sm', label: 'Small', sample: 'Aa', desc: '14px compact text' },
  { id: 'md', label: 'Medium', sample: 'Aa', desc: '16px balanced default' },
  { id: 'lg', label: 'Large', sample: 'Aa', desc: '17.5px comfortable read' },
  { id: 'xl', label: 'Extra Large', sample: 'Aa', desc: '19px high readability' },
];

const ACCENTS = [
  { id: 'indigo', label: 'Indigo', swatch: '#4f46e5' },
  { id: 'violet', label: 'Violet', swatch: '#7c3aed' },
  { id: 'sky', label: 'Ocean', swatch: '#0284c7' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'rose', label: 'Rose', swatch: '#e11d48' },
  { id: 'amber', label: 'Amber', swatch: '#d97706' },
];

const BACKGROUNDS = [
  {
    id: 'aurora',
    label: 'Live Aurora',
    desc: 'Flowing luminous gradient orbs with frosted glass cards',
    preview: 'from-indigo-400/50 via-violet-300/40 to-emerald-300/40',
  },
  {
    id: 'pearl',
    label: 'Frosted Pearl',
    desc: 'Minimalist warm silver & soft fintech glass backdrop',
    preview: 'from-amber-200/60 via-slate-200/70 to-sky-200/60',
  },
  {
    id: 'minimal',
    label: 'Minimal Solid',
    desc: 'Clean distraction-free solid background',
    preview: 'from-slate-200 to-slate-100',
  },
];

export default function SettingsPage() {
  const { theme, toggleTheme, uiPrefs, updateUiPrefs, resetUiPrefs } = useApp();

  return (
    <div className="space-y-6 animate-page-in max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Workspace Customization</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Personalize font size, accent theme, live background, and layout density. Changes apply instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={resetUiPrefs}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
        </button>
      </div>

      {/* Appearance: Light / Dark Mode */}
      <SettingCard
        icon={theme === 'dark' ? Moon : Sun}
        title="Appearance Mode"
        description="Switch between bright daytime light mode and low-glare dark mode."
      >
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => theme === 'dark' && toggleTheme()}
            className={`p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              theme === 'light'
                ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Light Mode</div>
                <div className="text-[11px] text-slate-500">Crisp &amp; luminous</div>
              </div>
            </div>
            {theme === 'light' && <Check className="w-4 h-4 text-indigo-600" />}
          </button>

          <button
            type="button"
            onClick={() => theme === 'light' && toggleTheme()}
            className={`p-4 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
              theme === 'dark'
                ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/30'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-800 text-indigo-300 flex items-center justify-center">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Dark Mode</div>
                <div className="text-[11px] text-slate-500">Deep midnight glass</div>
              </div>
            </div>
            {theme === 'dark' && <Check className="w-4 h-4 text-indigo-400" />}
          </button>
        </div>
      </SettingCard>

      {/* Font Size */}
      <SettingCard
        icon={Type}
        title="Font Size"
        description="Scale text smoothly across tables, dashboards, and forms."
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FONT_SIZES.map((fs, idx) => {
            const active = uiPrefs.fontSize === fs.id;
            return (
              <button
                key={fs.id}
                type="button"
                onClick={() => updateUiPrefs({ fontSize: fs.id })}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div
                  className="font-extrabold text-slate-900"
                  style={{ fontSize: `${14 + idx * 3}px` }}
                >
                  {fs.sample}
                </div>
                <div className="text-xs font-bold text-slate-900 mt-1">{fs.label}</div>
                <div className="text-[11px] text-slate-500">{fs.desc}</div>
              </button>
            );
          })}
        </div>
      </SettingCard>

      {/* Accent Color */}
      <SettingCard
        icon={Palette}
        title="Accent Color"
        description="Customize primary buttons, active tabs, and interactive highlights."
      >
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {ACCENTS.map((ac) => {
            const active = uiPrefs.accent === ac.id;
            return (
              <button
                key={ac.id}
                type="button"
                onClick={() => updateUiPrefs({ accent: ac.id })}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'border-slate-900 dark:border-white bg-slate-50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm"
                  style={{ backgroundColor: ac.swatch }}
                >
                  {active && <Check className="w-4 h-4" />}
                </span>
                <span className="text-xs font-semibold text-slate-800">{ac.label}</span>
              </button>
            );
          })}
        </div>
      </SettingCard>

      {/* Live Background Style */}
      <SettingCard
        icon={Sparkles}
        title="Live Ambient Background"
        description="Choose the animated frosted-glass backdrop behind your workspace."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {BACKGROUNDS.map((bg) => {
            const active = uiPrefs.backgroundStyle === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => updateUiPrefs({ backgroundStyle: bg.id })}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div
                  className={`h-12 rounded-xl bg-gradient-to-r ${bg.preview} border border-slate-200/70 mb-2.5`}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{bg.label}</span>
                  {active && <Check className="w-4 h-4 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{bg.desc}</p>
              </button>
            );
          })}
        </div>
      </SettingCard>

      {/* Layout Density & Accessibility */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SettingCard
          icon={LayoutGrid}
          title="Layout Density"
          description="Adjust spacing between cards and tables."
        >
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'comfortable', label: 'Comfortable' },
              { id: 'compact', label: 'Compact' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => updateUiPrefs({ density: d.id })}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  uiPrefs.density === d.id
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </SettingCard>

        <SettingCard
          icon={Accessibility}
          title="Motion & Glass Effects"
          description="Reduce animations for focus or battery saving."
        >
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="text-xs font-bold text-slate-900">Reduced Motion</div>
              <div className="text-[11px] text-slate-500">Pause live background movement</div>
            </div>
            <button
              type="button"
              onClick={() => updateUiPrefs({ reducedMotion: !uiPrefs.reducedMotion })}
              className={`w-11 h-6 rounded-full transition relative cursor-pointer ${
                uiPrefs.reducedMotion ? 'bg-indigo-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white shadow-xs absolute top-1 transition-all ${
                  uiPrefs.reducedMotion ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        </SettingCard>
      </div>
    </div>
  );
}

function SettingCard({ icon: Icon, title, description, children }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <p className="text-[11px] text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
