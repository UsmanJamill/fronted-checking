'use client';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import { useAdmin } from '../AdminProvider';
import type { AProduct, AVariant } from '../types';
import { Card, Confirm, Empty, Field, Head, OptionLook, PhotoGrid, RichText, SearchField, Select, Tabs, Toggle } from '../ui';
import { Grip, SortItem, SortList } from '../ui/Sort';
import { LOW, pic, stockOf, uid } from '../util';

const VIEWS = ['All', 'Low stock', 'Out of stock', 'Hidden'] as const;
type View = (typeof VIEWS)[number];
const fits = (p: AProduct, v: View) => v === 'All' || (v === 'Hidden' ? !p.visible : v === 'Out of stock' ? stockOf(p) === 0 : p.variants.some(x => x.stock <= LOW));

export function Products() {
  const { data: { products, categories }, save } = useAdmin(), params = useSearchParams(), router = useRouter(), [q, setQ] = useState(''), [cat, setCat] = useState('');
  const asked = params.get('show') as View, view = VIEWS.includes(asked) ? asked : 'All', words = q.trim().toLowerCase();
  const list = products.filter(p => fits(p, view) && (!cat || p.categories.includes(cat)) && (!words || `${p.title} ${p.variants.map(v => v.sku).join(' ')}`.toLowerCase().includes(words)));
  return (
    <><Head title="Products" text={`${products.length} products`}><Link className="btn" href="/admin/products/new"><Plus size={18} />Add product</Link></Head>
      <div className="tools"><Tabs label="Show products" items={VIEWS.map(v => [v, products.filter(p => fits(p, v)).length] as [View, number])} value={view} onChange={v => router.replace(v === 'All' ? '/admin/products' : `/admin/products?show=${encodeURIComponent(v)}`)} /><Select hideLabel label="Category" value={cat} onChange={e => setCat(e.target.value)} options={[['', 'All categories'], ...categories.map(c => [c.id, c.title] as [string, string])]} /><SearchField label="Search by name or SKU" value={q} onChange={setQ} /></div>
      {list.length ? <div className="card is-flush"><table className="table is-products"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>On website</th></tr></thead><tbody>{list.map(p => { const lo = Math.min(...p.variants.map(v => v.price)), hi = Math.max(...p.variants.map(v => v.price)), n = stockOf(p), v = p.variants[0]; return (
        <tr key={p.id} onClick={() => router.push(`/admin/products/${p.id}`)}><td><div className="cell"><img src={pic(p.images[0] ?? '', 128)} alt="" width={52} height={52} /><span><Link href={`/admin/products/${p.id}`} onClick={e => e.stopPropagation()}>{p.title}</Link><small>{p.categories.map(c => categories.find(x => x.id === c)?.title).filter(Boolean).join(', ') || 'No category'}</small></span></div></td>
          <td data-l="Price">{lo === hi ? money(lo) : `${money(lo)} to ${money(hi)}`}{lo === hi && v.old > v.price && <small><s>{money(v.old)}</s></small>}</td><td data-l="Stock"><span className={n === 0 ? 'stock is-out' : p.variants.some(x => x.stock <= LOW) ? 'stock is-low' : 'stock'}>{n === 0 ? 'Out of stock' : `${n} in stock`}</span>{p.option && <small>{p.variants.length} options</small>}</td>
          <td data-l="On website" onClick={e => e.stopPropagation()}><Toggle label={p.visible ? 'Shown' : 'Hidden'} checked={p.visible} onChange={visible => save({ products: products.map(x => (x === p ? { ...p, visible } : x)) }, visible ? 'Product shown' : 'Product hidden')} /></td></tr>); })}</tbody></table></div>
        : <Empty title="No products found"><p>Try another word or filter.</p></Empty>}</>
  );
}

const blank = (): AVariant => ({ id: uid(), name: '', price: 0, old: 0, stock: 0, sku: '', swatch: '', photos: [] });
const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function ProductEditor({ id }: { id?: string }) {
  const { data: { products } } = useAdmin(), found = products.find(p => p.id === id);
  if (id && !found) return <Empty title="Product not found"><Link className="btn" href="/admin/products">All products</Link></Empty>;
  return <Editor key={id ?? 'new'} start={found} />;
}

function Editor({ start }: { start?: AProduct }) {
  const { data, save, toast } = useAdmin(), router = useRouter(), [asking, setAsking] = useState(false), [errors, setErrors] = useState<Record<string, string>>({});
  const [p, setP] = useState<AProduct>(() => start ?? { id: '', title: '', html: '', categories: [], option: '', variants: [blank()], images: [], visible: true, created: new Date().toISOString() });
  const set = (patch: Partial<AProduct>) => setP(o => ({ ...o, ...patch })), setV = (i: number, patch: Partial<AVariant>) => setP(o => ({ ...o, variants: o.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  const many = p.option !== '', number = (s: string) => Math.max(0, Math.round(Number(s) || 0));
  const submit = (e: FormEvent) => {
    e.preventDefault(); const bad: Record<string, string> = {};
    if (!p.title.trim()) bad.title = 'Enter a product name.'; if (!p.images.length) bad.images = 'Add at least one photo.';
    p.variants.forEach((v, i) => { if (!v.price) bad[`price${i}`] = 'Enter a price.'; else if (v.old && v.old <= v.price) bad[`old${i}`] = 'This must be higher than the price.'; if (many && !v.name.trim()) bad[`name${i}`] = 'Enter a name.'; });
    setErrors(bad); if (Object.keys(bad).length) { toast('Please fix the fields marked in red.'); setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid=true], .err')?.scrollIntoView({ block: 'center', behavior: 'smooth' })); return; }
    let key = p.id || slug(p.title) || uid(); if (!start && data.products.some(x => x.id === key)) key += `-${uid().slice(0, 4)}`;
    const next = { ...p, id: key, title: p.title.trim() };
    if (save({ products: start ? data.products.map(x => (x.id === start.id ? next : x)) : [next, ...data.products] }, start ? 'Product saved' : 'Product added') && !start) router.replace(`/admin/products/${key}`);
  };
  const addPhoto = (i: number, src: string) => setP(o => ({ ...o, images: o.images.includes(src) ? o.images : [...o.images, src], variants: o.variants.map((v, k) => (k === i && !v.photos.includes(src) ? { ...v, photos: [...v.photos, src] } : v)) }));
  const row = (v: AVariant, i: number) => <SortItem as="div" id={v.id} className={many ? 'variant' : ''} key={v.id}>{many && <div className="variant__head"><Grip name={v.name || p.option} /><Field label={`${p.option} name`} value={v.name} placeholder={p.option === 'Color' ? 'Black' : 'With side table'} error={errors[`name${i}`]} onChange={e => setV(i, { name: e.target.value })} /><button type="button" className="icon" aria-label={`Remove ${v.name || 'option'}`} disabled={p.variants.length === 1} onClick={() => set({ variants: p.variants.filter((_, k) => k !== i) })}><Trash2 size={18} /></button></div>}
    {many && <OptionLook option={p.option} name={v.name} swatch={v.swatch} photos={v.photos} images={p.images} onSwatch={swatch => setV(i, { swatch })} onPhotos={photos => setV(i, { photos })} onNew={src => addPhoto(i, src)} />}
    <div className="grid4"><Field label="Price (PKR)" inputMode="numeric" value={v.price || ''} error={errors[`price${i}`]} onChange={e => setV(i, { price: number(e.target.value) })} /><Field label="Old price" inputMode="numeric" value={v.old || ''} error={errors[`old${i}`]} hint="Shown crossed out" onChange={e => setV(i, { old: number(e.target.value) })} /><Field label="Stock" inputMode="numeric" value={v.stock} onChange={e => setV(i, { stock: number(e.target.value) })} /><Field label="SKU" value={v.sku} onChange={e => setV(i, { sku: e.target.value })} /></div></SortItem>;
  return (
    <form onSubmit={submit} noValidate><Link className="back" href="/admin/products"><ArrowLeft size={18} />Products</Link>
      <Head title={start ? start.title : 'Add product'}><button type="submit" className="btn">Save product</button></Head>
      <div className="cols is-order"><div>
          <Card title="Details"><Field label="Product name" value={p.title} error={errors.title} onChange={e => set({ title: e.target.value })} /><RichText label="Description" value={p.html} onChange={html => set({ html })} /></Card>
          <Card title="Photos"><PhotoGrid images={p.images} tags={src => (many ? p.variants.filter(v => v.photos.includes(src)).map(v => ({ name: v.name || p.option, swatch: v.swatch })) : [])} onSwap={(from, to) => setP(o => ({ ...o, images: o.images.map(x => (x === from ? to : x)), variants: o.variants.map(v => ({ ...v, photos: v.photos.map(x => (x === from ? to : x)) })) }))} onChange={change => setP(o => { const images = change(o.images); return { ...o, images, variants: o.variants.map(v => ({ ...v, photos: v.photos.filter(x => images.includes(x)) })) }; })} />{errors.images && <span className="err" role="alert">{errors.images}</span>}</Card>
          <Card title="Price and stock"><Select label="Does this product have options?" value={p.option} options={[['', 'No, one version only'], ['Color', 'Yes, different colours'], ['Style', 'Yes, different styles'], ['Size', 'Yes, different sizes'], ['Material', 'Yes, different materials']]} onChange={e => { const option = e.target.value; set({ option, variants: option ? p.variants : [{ ...p.variants[0], name: '', swatch: '', photos: [] }] }); }} />
            <SortList as="div" items={p.variants} id={v => v.id} onChange={variants => set({ variants })}>{row}</SortList>{many && <button type="button" className="btn is-line" onClick={() => set({ variants: [...p.variants, { ...blank(), price: p.variants[0].price, old: p.variants[0].old }] })}><Plus size={18} />Add {p.option === 'Color' ? 'colour' : p.option.toLowerCase()}</button>}</Card></div>
        <div><Card title="On the website"><Toggle label={p.visible ? 'Shown' : 'Hidden'} hint="Hidden products cannot be found or ordered." checked={p.visible} onChange={visible => set({ visible })} /></Card>
          <Card title="Categories"><div className="checks">{data.categories.map(c => <label key={c.id}><input type="checkbox" checked={p.categories.includes(c.id)} onChange={e => set({ categories: e.target.checked ? [...p.categories, c.id] : p.categories.filter(x => x !== c.id) })} />{c.title}</label>)}</div></Card>
          {start && <button type="button" className="link is-danger" onClick={() => setAsking(true)}>Delete this product</button>}</div></div>
      <div className="savebar"><button type="submit" className="btn">Save product</button></div>
      {asking && start && <Confirm title={`Delete ${start.title}?`} text="It will be removed from the shop and from the homepage. Past orders keep their details." action="Delete product" onNo={() => setAsking(false)} onYes={() => { if (save({ products: data.products.filter(x => x.id !== start.id), sections: data.sections.map(s => ({ ...s, products: s.products.filter(x => x !== start.id) })) }, 'Product deleted')) router.push('/admin/products'); }} />}</form>
  );
}
