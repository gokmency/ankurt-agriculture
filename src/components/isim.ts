'use client';

import { useSyncExternalStore } from 'react';

/** İsmin ikinci kelimesi. Yayında ilk sıradaki kullanılır; ötekiler yalnız önizlemede denenir. */
export const adlar = ['Rota', 'Patika', 'İz', 'Atlas'] as const;
const KEY = 'ankurt-isim';

const subscribe = (fn: () => void) => {
  window.addEventListener(KEY, fn);
  return () => window.removeEventListener(KEY, fn);
};
const read = () => {
  try { return localStorage.getItem(KEY) ?? adlar[0]; } catch { return adlar[0]; }
};
export const useAd = () => useSyncExternalStore(subscribe, read, () => adlar[0] as string);
export const setAd = (v: string) => {
  try { localStorage.setItem(KEY, v); } catch {}
  window.dispatchEvent(new Event(KEY));
};
