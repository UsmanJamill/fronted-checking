'use client';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAdmin } from '../AdminProvider';
import type { APage, Menu } from '../types';
import { Card, Confirm, Empty, Field, Head, RichText, Select, Toggle } from '../ui';
import { Grip, SortItem, SortList } from '../ui/Sort';
import { uid } from '../util';
import { places } from './Homepage';

const isEmpty = (p: APage) => !p.html.replace(/<[^>]+>|&nbsp;|\s/g, '');
export function Pages() {
  const { data: { pages }, save } = useAdmin(), router = useRouter();
  const add = () => { const id = `page-${uid()}`; if (save({ pages: [...pages, { id, title: 'New page', html: '', visible: false }] }, 'Page added')) router.push(`/admin/pages/${id}`); };
  return <><Head title="Pages" text="About us, FAQ, policies and other text pages."><button type="button" className="btn" onClick={add}><Plus size={18} />Add page</button></Head><ul className="card is-flush listing">{pages.map(p => <li key={p.id}><span className="grow"><Link href={`/admin/pages/${p.id}`}>{p.title}</Link><small>{isEmpty(p) ? 'No text yet' : 'Has text'}</small></span><Toggle label={p.visible ? 'Shown' : 'Hidden'} checked={p.visible} onChange={visible => save({ pages: pages.map(x => (x === p ? { ...p, visible } : x)) })} /></li>)}</ul></>;
}
export function PageEditor({ id }: { id: string }) {
  const { data: { pages } } = useAdmin(), p = pages.find(x => x.id === id);
  return p ? <EditPage key={id} start={p} /> : <Empty title="Page not found"><Link className="btn" href="/admin/pages">All pages</Link></Empty>;
}
function EditPage({ start }: { start: APage }) {
  const { data, save } = useAdmin(), router = useRouter(), [p, setP] = useState(start), [error, setError] = useState(''), [asking, setAsking] = useState(false);
  return (
    <form onSubmit={e => { e.preventDefault(); if (!p.title.trim()) return setError('Enter a title.'); setError(''); save({ pages: data.pages.map(x => (x.id === p.id ? p : x)) }, 'Page saved'); }}><Link className="back" href="/admin/pages"><ArrowLeft size={18} />Pages</Link>
      <Head title={start.title}><button type="submit" className="btn">Save page</button></Head><Card><Field label="Title" value={p.title} error={error} onChange={e => setP({ ...p, title: e.target.value })} /><RichText label="Text" value={p.html} onChange={html => setP(o => ({ ...o, html }))} /><Toggle label={p.visible ? 'Shown on the website' : 'Hidden'} checked={p.visible} onChange={visible => setP({ ...p, visible })} /></Card>
      <button type="button" className="link is-danger" onClick={() => setAsking(true)}>Delete this page</button><div className="savebar"><button type="submit" className="btn">Save page</button></div>
      {asking && <Confirm title={`Delete ${start.title}?`} text="The page and its text will be removed. Menu links to it will be removed too." action="Delete page" onNo={() => setAsking(false)} onYes={() => { const href = `/pages/${start.id}`; if (save({ pages: data.pages.filter(x => x.id !== start.id), menus: data.menus.map(m => ({ ...m, links: m.links.filter(l => l.href !== href) })) }, 'Page deleted')) router.push('/admin/pages'); }} />}</form>
  );
}

export function Menus() {
  const { data, save } = useAdmin(), [menus, setMenus] = useState(data.menus), [gone, setGone] = useState<Menu | null>(null), options = places(data), changed = menus !== data.menus;
  const set = (m: Menu, patch: Partial<Menu>) => setMenus(l => l.map(x => (x.id === m.id ? { ...x, ...patch } : x))), store = () => { const clean = menus.map(m => ({ ...m, title: m.title.trim() || 'Menu', links: m.links.filter(l => l.title.trim()) })); if (save({ menus: clean }, 'Menus saved')) setMenus(clean); };
  return (
    <><Head title="Menus" text="The links at the top of your website. Drag to change the order."><button type="button" className="btn is-line" onClick={() => setMenus(l => [...l, { id: uid(), title: 'New menu', links: [] }])}><Plus size={18} />Add menu</button><button type="button" className="btn" disabled={!changed} onClick={store}>Save menus</button></Head>
      <SortList as="div" items={menus} id={m => m.id} onChange={setMenus}>{m => <SortItem as="div" key={m.id} id={m.id}><Card><div className="menu__head"><Grip name={`menu ${m.title}`} /><Field label="Menu name" value={m.title} onChange={e => set(m, { title: e.target.value })} /><button type="button" className="icon" aria-label={`Delete menu ${m.title}`} onClick={() => setGone(m)}><Trash2 size={18} /></button></div>
        <SortList items={m.links} id={l => l.id} className="links" onChange={links => set(m, { links })}>{l => { const edit = (patch: Partial<typeof l>) => set(m, { links: m.links.map(x => (x.id === l.id ? { ...x, ...patch } : x)) }); return <SortItem key={l.id} id={l.id}><Grip name={`link ${l.title}`} /><Field label="Link text" value={l.title} onChange={e => edit({ title: e.target.value })} /><Select label="Opens" value={l.href} options={options.some(o => o[0] === l.href) ? options : [...options, [l.href, l.href]]} onChange={e => edit({ href: e.target.value })} /><button type="button" className="icon" aria-label={`Delete link ${l.title}`} onClick={() => set(m, { links: m.links.filter(x => x.id !== l.id) })}><Trash2 size={18} /></button></SortItem>; }}</SortList>
        <button type="button" className="btn is-line is-small" onClick={() => set(m, { links: [...m.links, { id: uid(), title: 'New link', href: '/collections/all' }] })}><Plus size={18} />Add link</button></Card></SortItem>}</SortList>
      {changed && <div className="savebar is-always"><span>You have unsaved changes.</span><button type="button" className="btn" onClick={store}>Save menus</button></div>}
      {gone && <Confirm title={`Delete “${gone.title}”?`} text="The menu and its links will go when you save." action="Delete menu" onNo={() => setGone(null)} onYes={() => { setMenus(l => l.filter(x => x.id !== gone.id)); setGone(null); }} />}</>
  );
}
