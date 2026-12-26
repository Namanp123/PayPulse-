import React from 'react';
import { useApp } from '../context/AppContext';

export default function AmbientBackground() {
  const { uiPrefs, theme } = useApp();
  const style = uiPrefs?.backgroundStyle || 'aurora';

  if (style === 'minimal') {
    return (
      <div
        className={`fixed inset-0 -z-10 pointer-events-none transition-colors duration-500 ${
          theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'
        }`}
      />
    );
  }

  const isPearl = style === 'pearl';

  return (
    <div
      className={`fixed inset-0 -z-10 overflow-hidden pointer-events-none transition-colors duration-500 no-print ${
        theme === 'dark'
          ? 'bg-[#030712]'
          : isPearl
          ? 'bg-gradient-to-br from-[#f4f5f7] via-[#eef0f5] to-[#e9ecf3]'
          : 'bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/50'
      }`}
    >
      {/* Flowing Luminous Orb 1 */}
      <div
        className={`animate-aurora-a absolute -top-28 -left-24 w-[42rem] h-[42rem] rounded-full blur-3xl ${
          theme === 'dark'
            ? isPearl
              ? 'bg-slate-600/20'
              : 'bg-indigo-600/20'
            : isPearl
            ? 'bg-amber-200/35'
            : 'bg-indigo-300/35'
        }`}
      />

      {/* Flowing Luminous Orb 2 */}
      <div
        className={`animate-aurora-b absolute top-1/4 -right-32 w-[38rem] h-[38rem] rounded-full blur-3xl ${
          theme === 'dark'
            ? isPearl
              ? 'bg-indigo-500/15'
              : 'bg-violet-600/20'
            : isPearl
            ? 'bg-sky-200/40'
            : 'bg-violet-300/30'
        }`}
      />

      {/* Flowing Luminous Orb 3 */}
      <div
        className={`animate-aurora-c absolute -bottom-32 left-1/3 w-[36rem] h-[36rem] rounded-full blur-3xl ${
          theme === 'dark'
            ? isPearl
              ? 'bg-emerald-500/10'
              : 'bg-cyan-500/15'
            : isPearl
            ? 'bg-slate-300/45'
            : 'bg-emerald-200/35'
        }`}
      />

      {/* Subtle architectural dot grid overlay for tactile fintech depth */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
