'use client';

import { useState } from 'react';

export function CopyBox({ id, label, value, rows = 3 }: { id: string; label: string; value: string; rows?: number }) {
  const [state, setState] = useState('Kopyala');
  return (
    <div className="field stack">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} className="code" readOnly rows={rows} value={value} onFocus={(e) => e.target.select()} />
      <button type="button" className="btn plain" onClick={() => navigator.clipboard.writeText(value).then(() => setState('Kopyalandı'), () => setState('Metni seçip kopyalayın'))}>{state}</button>
    </div>
  );
}
