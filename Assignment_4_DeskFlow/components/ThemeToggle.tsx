'use client';

import { useEffect, useState } from 'react';

// Only the colour preference is stored in localStorage (never tokens).
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setDark(next);
  };
  return (
    <button type="button" onClick={toggle} className="btn-secondary px-3 py-1.5" aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}>
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}
