'use client';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useAdmin } from '../AdminProvider';
import type { ACategory } from '../types';
import { Confirm, Empty, Field, Head, Modal, Photo, Toggle } from '../ui';
import { Grip, SortItem, SortList } from '../ui/Sort';
import { pic, uid } from '../util';

export function Categories() {
  const { data, save } = useAdmin(), list = data.categories, [edit, setEdit] = useState<ACategory | null>(null), [gone, setGone] = useState<ACategory | null>(null), [error, setError] = useState('');
  const count = (id: string) => data.products.filter(p => p.categories.includes(id)).length, isNew = edit && !list.some(c => c.id === edit.id);
  const store = () => { if (!edit) return; if (!edit.title.trim()) return setError('Enter a category name.'); const c = { ...edit, title: edit.title.trim() }; if (save({ categories: isNew ? [...list, c] : list.map(x => (x.id === c.id ? c : x)) }, isNew ? 'Category added' : 'Category saved')) setEdit(null); };
  const open = (c: ACategory) => { setError(''); setEdit(c); };
  return (
    <><Head title="Categories" text="They appear on the homepage in this order. Drag to change it."><button type="button" className="btn" onClick={() => open({ id: `category-${uid()}`, title: '', image: '', visible: true })}><Plus size={18} />Add category</button></Head>
      {list.length ? <SortList items={list} id={c => c.id} className="card is-flush listing" onChange={categories => save({ categories }, 'Order saved')}>{c => <SortItem key={c.id} id={c.id}><Grip name={c.title} /><img className="is-circle" src={pic(c.image, 128)} alt="" width={56} height={56} /><span className="grow"><strong>{c.title}</strong><small>{count(c.id)} {count(c.id) === 1 ? 'product' : 'products'}</small></span><Toggle label={c.visible ? 'Shown' : 'Hidden'} checked={c.visible} onChange={visible => save({ categories: list.map(x => (x === c ? { ...c, visible } : x)) })} /><span className="row"><button type="button" className="icon" aria-label={`Edit ${c.title}`} onClick={() => open(c)}><Pencil size={18} /></button><button type="button" className="icon" aria-label={`Delete ${c.title}`} onClick={() => setGone(c)}><Trash2 size={18} /></button></span></SortItem>}</SortList> : <Empty title="No categories yet" />}
      {edit && <Modal title={isNew ? 'Add category' : 'Edit category'} onClose={() => setEdit(null)}><form onSubmit={e => { e.preventDefault(); store(); }}><Field label="Name" value={edit.title} error={error} onChange={e => setEdit({ ...edit, title: e.target.value })} /><Photo label="Photo" value={edit.image} crop={{ w: 600, h: 600, round: true }} hint="Shown in a circle on the homepage." onChange={image => setEdit({ ...edit, image })} /><div className="row"><button type="submit" className="btn">Save category</button><button type="button" className="btn is-line" onClick={() => setEdit(null)}>Cancel</button></div></form></Modal>}
      {gone && <Confirm title={`Delete ${gone.title}?`} text={`Its ${count(gone.id)} products stay in your shop, but without this category.`} action="Delete category" onNo={() => setGone(null)} onYes={() => { save({ categories: list.filter(x => x !== gone), products: data.products.map(p => ({ ...p, categories: p.categories.filter(x => x !== gone.id) })) }, 'Category deleted'); setGone(null); }} />}</>
  );
}
