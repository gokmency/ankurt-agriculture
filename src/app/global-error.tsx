'use client';

import { useEffect } from 'react';

/**
 * Yeni sürüm yayına çıkarken bir betik dosyası birkaç dakika bulunamayabiliyor
 * ve sayfa boş hata ekranına düşüyor. Sayfayı bir kez kendimiz yenileriz;
 * aynı adres bir dakika içinde yine düşerse kullanıcıya bırakırız.
 */
export default function GlobalError() {
  useEffect(() => {
    try {
      const key = `yenilendi:${location.pathname}`;
      if (Date.now() - Number(sessionStorage.getItem(key) ?? 0) < 60_000) return;
      sessionStorage.setItem(key, String(Date.now()));
      location.reload();
    } catch {}
  }, []);
  return (
    <html lang="tr">
      <body style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '32rem', margin: '20vh auto', padding: '0 1.5rem' }}>
        <h1>Sayfa açılmadı</h1>
        <p>Çoğu zaman yenilemek yeterli olur. The page did not load, please try again.</p>
        <button type="button" onClick={() => location.reload()}>Yenile / Reload</button>
      </body>
    </html>
  );
}
