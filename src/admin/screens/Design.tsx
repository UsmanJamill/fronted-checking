'use client';
import { ShoppingCart, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { money } from '@/lib/format';
import { useAdmin } from '../AdminProvider';
import { Card, Head, Photo, Select } from '../ui';
import { pic } from '../util';

const SETS: [string, string, string, string][] = [['Green and orange', '#123c35', '#ff781f', '#eaf1ee'], ['Navy and gold', '#1b2a4a', '#f0b429', '#edf0f6'], ['Brown and sand', '#4a2c1d', '#e0a458', '#f5efe8'], ['Wine and pink', '#5c1a33', '#f28c8c', '#f8edf0'], ['Black and red', '#1d1d1f', '#e5383b', '#f1f1f2']];
const FONTS: Record<string, string> = { Poppins: 'var(--font)', Georgia: 'Georgia, serif', Verdana: 'Verdana, sans-serif', 'Trebuchet MS': '"Trebuchet MS", sans-serif', Tahoma: 'Tahoma, sans-serif' };
const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

export function DesignScreen() {
  const { data, save } = useAdmin(), [d, setD] = useState(data.design), p = data.products.find(x => x.visible) ?? data.products[0], v = p?.variants[0], off = v && v.old > v.price ? Math.round((1 - v.price / v.old) * 100) : 18;
  const colour = (label: string, key: 'brand' | 'accent' | 'tint', hint: string) => <div className="field colour"><label htmlFor={`c-${key}`}>{label}</label><div><input id={`c-${key}`} type="color" value={d[key]} onChange={e => setD({ ...d, [key]: e.target.value })} /><code>{d[key]}</code></div><small>{hint}</small></div>;
  const weak = contrast(d.brand, '#ffffff') < 4.5;
  return (
    <form onSubmit={e => { e.preventDefault(); save({ design: d }, 'Design saved'); }}><Head title="Design" text="Logo, colours and font of your website."><button type="submit" className="btn">Save design</button></Head>
      <div className="cols is-design"><div>
          <Card title="Logo"><Photo label="Logo" shape="wide" max={600} hint="PNG with a clear background works best." value={d.logo} onChange={logo => setD({ ...d, logo })} /></Card>
          <Card title="Colours"><div className="sets" role="group" aria-label="Ready-made colours">{SETS.map(([n, b, a, t]) => <button key={n} type="button" aria-pressed={d.brand === b && d.accent === a && d.tint === t} onClick={() => setD({ ...d, brand: b, accent: a, tint: t })}><i style={{ background: b }} /><i style={{ background: a }} /><i style={{ background: t }} />{n}</button>)}</div>
            <div className="grid3">{colour('Main colour', 'brand', 'Top bar, buttons, footer')}{colour('Second colour', 'accent', 'Sale labels, Buy it now')}{colour('Light colour', 'tint', 'Soft backgrounds')}</div>{weak && <p className="warn" role="status"><TriangleAlert size={18} />White text is hard to read on this main colour. Try a darker one.</p>}</Card>
          <Card title="Font"><Select label="Website font" value={d.font} options={Object.keys(FONTS)} onChange={e => setD({ ...d, font: e.target.value })} /></Card></div>
        <Card title="Preview" className="is-sticky"><div className="preview" style={{ fontFamily: FONTS[d.font] }}><div style={{ background: d.brand }}>{data.settings.phone}</div><header><img src={pic(d.logo, 256)} alt="Logo" /><ShoppingCart size={20} color={d.brand} /></header>
          {p && v && <article><div style={{ background: d.tint }}><img src={pic(p.images[0], 384)} alt="" /><b style={{ background: d.accent, color: contrast(d.accent, '#1d1207') > contrast(d.accent, '#ffffff') ? '#1d1207' : '#fff' }}>-{off}%</b></div><strong>{p.title}</strong><span style={{ color: d.brand }}>{money(v.price)}</span><em style={{ background: d.brand }}>Add to cart</em><em style={{ background: d.accent, color: contrast(d.accent, '#1d1207') > contrast(d.accent, '#ffffff') ? '#1d1207' : '#fff' }}>Buy it now</em></article>}<footer style={{ background: d.brand }}>© {data.settings.name}</footer></div></Card></div></form>
  );
}
