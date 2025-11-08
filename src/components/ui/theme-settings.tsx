"use client";
import { useEffect, useState } from 'react';

const PRESETS: { name: string; color: string }[] = [
  { name: 'Orange', color: '#f97316' },
  { name: 'Teal', color: '#14b8a6' },
  { name: 'Purple', color: '#7c3aed' },
  { name: 'Blue', color: '#3b82f6' },
];

export function ThemeSettings() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [color, setColor] = useState(PRESETS[0].color);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    const storedColor = localStorage.getItem('accentColor');
    if (storedTheme === 'dark' || (!storedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
    if (storedColor) {
      setColor(storedColor);
      document.documentElement.style.setProperty('--accent', storedColor);
    } else {
      document.documentElement.style.setProperty('--accent', PRESETS[0].color);
    }
  }, []);

  const toggleDark = () => {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const chooseColor = (c: string) => {
    setColor(c);
    document.documentElement.style.setProperty('--accent', c);
    localStorage.setItem('accentColor', c);
  };

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="ml-2 rounded-full p-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Open theme settings"
        style={{ boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}
      >
        ⚙️
      </button>

      {open && (
        <div className="fixed right-4 top-16 z-50 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-lg">
          <h3 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">Appearance</h3>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-700 dark:text-gray-300">Dark mode</span>
            <label className="inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={isDark} onChange={toggleDark} className="sr-only" />
              <span className={`w-10 h-6 flex items-center bg-gray-300 rounded-full p-1 ${isDark ? 'bg-orange-500' : ''}`}>
                <span className={`bg-white w-4 h-4 rounded-full shadow transform ${isDark ? 'translate-x-4' : ''}`} />
              </span>
            </label>
          </div>

          <div className="mb-2 text-sm text-gray-700 dark:text-gray-300">Theme color</div>
          <div className="flex gap-2">
            {PRESETS.map(p => (
              <button
                key={p.name}
                onClick={() => chooseColor(p.color)}
                aria-label={`Choose ${p.name}`}
                className="w-8 h-8 rounded-full border-2"
                style={{ backgroundColor: p.color, borderColor: color === p.color ? '#00000020' : 'transparent' }}
              />
            ))}
          </div>

          <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">Changes are saved locally in your browser.</div>
        </div>
      )}
    </div>
  );
}
