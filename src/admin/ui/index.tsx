'use client';
import { Bold, Check, Crop, Heading2, ImagePlus, List, Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ComponentProps, type DragEvent, type ReactNode } from 'react';
import { useAdmin } from '../AdminProvider';
import type { Status } from '../types';
import { pic, readPhoto } from '../util';
import { useCrop, type Shape } from './Crop';
import { SortItem, SortList } from './Sort';

export function Head({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return <div className="head"><div><h1>{title}</h1>{text && <p className="muted">{text}</p>}</div>{children && <div className="row">{children}</div>}</div>;
}
export const Card = ({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) => <section className={`card ${className}`}>{title && <div className="card__head"><h2>{title}</h2>{action}</div>}{children}</section>;
export const Badge = ({ status }: { status: Status }) => <span className={`badge is-${status.toLowerCase().replace(/ /g, '-')}`}>{status}</span>;
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => <div className="empty"><h2>{title}</h2>{children}</div>;

export function Field({ label, hint, error, ...rest }: ComponentProps<'input'> & { label: string; hint?: string; error?: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} aria-invalid={!!error} {...rest} />{error ? <span className="err" role="alert">{error}</span> : hint && <small>{hint}</small>}</div>;
}
export function Select({ label, options, hideLabel, ...rest }: ComponentProps<'select'> & { label: string; hideLabel?: boolean; options: (string | [string, string])[] }) {
  const id = useId();
  return <div className="field"><label htmlFor={id} className={hideLabel ? 'sr' : undefined}>{label}</label><select id={id} {...rest}>{options.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}</select></div>;
}
export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="toggle"><input type="checkbox" role="switch" checked={checked} onChange={e => onChange(e.target.checked)} /><i aria-hidden /><span>{label}{hint && <small>{hint}</small>}</span></label>;
}
export function SearchField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <div className="searchbox"><Search size={18} aria-hidden /><input type="search" aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} /></div>;
}
export function Tabs<T extends string>({ items, value, onChange, label }: { items: readonly (T | [T, number])[]; value: T; onChange: (v: T) => void; label: string }) {
  return <div className="tabs" role="group" aria-label={label}>{items.map(i => { const [t, n] = Array.isArray(i) ? i : [i, undefined]; return <button key={t} type="button" aria-pressed={t === value} onClick={() => onChange(t)}>{t}{n !== undefined && <span>{n}</span>}</button>; })}</div>;
}
const stack: object[] = [];
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => { const back = document.activeElement as HTMLElement | null, me = {}, f = (e: KeyboardEvent) => { if (e.key === 'Escape' && stack.at(-1) === me) close.current(); }; stack.push(me); box.current?.focus(); addEventListener('keydown', f); document.documentElement.classList.add('lock'); return () => { stack.splice(stack.indexOf(me), 1); removeEventListener('keydown', f); if (!stack.length) document.documentElement.classList.remove('lock'); back?.focus?.(); }; }, []);
  return <div className="veil" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div ref={box} tabIndex={-1} className={`modal${wide ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal__head"><h2>{title}</h2><button type="button" className="icon" aria-label="Close" onClick={onClose}><X /></button></div>{children}</div></div>;
}
export function Confirm({ title, text, action, onYes, onNo }: { title: string; text: string; action: string; onYes: () => void; onNo: () => void }) {
  return <Modal title={title} onClose={onNo}><p>{text}</p><div className="row"><button type="button" className="btn is-danger" onClick={onYes}>{action}</button><button type="button" className="btn is-line" onClick={onNo}>Cancel</button></div></Modal>;
}

const TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/avif';
/** Lets files be dropped from the computer. Dragging things inside the page is ignored. */
function useFileDrop(onFiles: (f: File[]) => void) {
  const [over, setOver] = useState(false), files = (e: DragEvent) => e.dataTransfer.types.includes('Files');
  return { over, drop: { onDragOver: (e: DragEvent) => { if (files(e)) { e.preventDefault(); setOver(true); } }, onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }, onDrop: (e: DragEvent) => { if (files(e)) { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); } } } };
}
function useReader(max?: number) {
  const { toast } = useAdmin(), [busy, setBusy] = useState(false);
  const read = async (files: File[], done: (src: string) => void) => { setBusy(true); for (const f of files) try { done(await readPhoto(f, max)); } catch (e) { toast((e as Error).message); } setBusy(false); };
  return { busy, read };
}

/** One photo: click to choose it or drop it from the computer. With `crop`, the crop box opens for other shapes. */
export function Photo({ label, value, onChange, shape = 'square', max, hint, crop: size }: { label: string; value: string; onChange: (src: string) => void; shape?: 'square' | 'wide' | 'tall'; max?: number; hint?: string; crop?: Shape }) {
  const id = useId(), reader = useReader(max), cropper = useCrop(size ?? { w: 1, h: 1 }), busy = reader.busy || cropper.busy, take = (f: File[]) => void (size ? cropper.crop(f.slice(0, 1), onChange) : reader.read(f.slice(0, 1), onChange)), { over, drop } = useFileDrop(take);
  return <div className="field photo"><span className="lab">{label}</span><label htmlFor={id} {...drop} className={`drop is-${shape}${size?.round ? ' is-round' : ''}${over ? ' is-over' : ''}`}>{value ? <img src={pic(value, 640)} alt="" /> : <ImagePlus size={28} aria-hidden />}<span>{over ? 'Drop it here' : busy ? 'Loading…' : value ? 'Change photo' : 'Click or drop a photo'}</span></label><input id={id} className="sr" type="file" accept={TYPES} aria-label={label} onChange={e => { take([...(e.target.files ?? [])]); e.target.value = ''; }} />{value && size && <button type="button" className="link photo__adjust" onClick={() => void cropper.crop([value], onChange)}>Adjust photo</button>}{hint && <small>{hint}</small>}{cropper.dialog}</div>;
}

export const SQUARE: Shape = { w: 1000, h: 1000, fit: true };
/** A product's photos: drop files in, drag to reorder, adjust or remove. The first one is the main photo. */
export function PhotoGrid({ images, tags, onChange, onSwap }: { images: string[]; /** names of the options each photo is linked to */ tags: (src: string) => { name: string; swatch: string }[]; onChange: (change: (now: string[]) => string[]) => void; onSwap: (from: string, to: string) => void }) {
  const id = useId(), { crop, busy, dialog } = useCrop(SQUARE), take = (f: File[]) => void crop(f, src => onChange(now => (now.includes(src) ? now : [...now, src]))), { over, drop } = useFileDrop(take);
  return (
    <div className={`photozone${over ? ' is-over' : ''}`} {...drop}><p className="muted">Drop photos here from your computer. Drag a photo to move it; the first one is the main photo.</p>
      <SortList grid as="div" className="photos" items={images} id={x => x} onChange={next => onChange(() => next)} after={<div className="photo"><label htmlFor={id} className="drop"><ImagePlus size={30} aria-hidden /><span>{busy ? 'Loading…' : 'Add photos'}</span></label><input id={id} className="sr" type="file" multiple accept={TYPES} aria-label="Add photos" onChange={e => { take([...(e.target.files ?? [])]); e.target.value = ''; }} /></div>}>
        {(src, i) => <div className="shotbox" key={src}><SortItem as="div" id={src} className="shot" whole name={`Photo ${i + 1}, drag to move`}><img src={pic(src, 384)} alt={`Photo ${i + 1}`} draggable={false} /></SortItem>{i === 0 && <span className="shot__main">Main photo</span>}<span className="shot__tags">{tags(src).map(t => (t.swatch ? <Dot key={t.name} value={t.swatch} title={t.name} /> : <em key={t.name}>{t.name}</em>))}</span><button type="button" className="icon shot__x" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(now => now.filter(x => x !== src))}><X size={17} /></button><button type="button" className="icon shot__edit" aria-label={`Adjust photo ${i + 1}`} onClick={() => void crop([src], to => onSwap(src, to))}><Crop size={16} /></button></div>}
      </SortList>{over && <div className="photozone__hint">Drop your photos here</div>}{dialog}</div>
  );
}

/** Small circle in a colour, or with a picture of the material. */
export const Dot = ({ value, title }: { value: string; title?: string }) => <i className="dot" title={title} style={{ background: value.startsWith('#') ? value : value ? `url("${pic(value, 96)}") center / cover` : undefined }} />;

/** Colour circle and photos of one option. */
export function OptionLook({ option, name, swatch, photos, images, onSwatch, onPhotos, onNew }: { option: string; name: string; swatch: string; photos: string[]; images: string[]; onSwatch: (v: string) => void; onPhotos: (v: string[]) => void; onNew: (src: string) => void }) {
  const id = useId(), texture = useCrop({ w: 160, h: 160 }), shot = useCrop(SQUARE), what = name.trim() || 'this one', flat = swatch.startsWith('#'), circle = option === 'Color' || option === 'Material';
  return (
    <div className="look">{circle && <div className="look__swatch"><Dot value={swatch} /><div><label htmlFor={`${id}c`} className="lab">Circle on the website</label><div className="row"><input id={`${id}c`} type="color" aria-label={`Colour of ${what}`} value={flat ? swatch : '#cccccc'} onChange={e => onSwatch(e.target.value)} /><span className="muted">or</span><label className="link" htmlFor={`${id}t`}>use a photo of the material</label><input id={`${id}t`} className="sr" type="file" accept={TYPES} aria-label={`Material photo of ${what}`} onChange={e => { void texture.crop([...(e.target.files ?? [])].slice(0, 1), onSwatch); e.target.value = ''; }} /></div></div></div>}
      <span className="lab">Photos of {what}</span><div className="look__photos">{images.map((src, i) => { const on = photos.includes(src); return <button key={src} type="button" aria-pressed={on} aria-label={`Photo ${i + 1} shows ${what}`} onClick={() => onPhotos(on ? photos.filter(x => x !== src) : [...photos, src])}><img src={pic(src, 128)} alt="" />{on && <b><Check size={14} /></b>}</button>; })}
        <label className="look__add" htmlFor={`${id}p`}><ImagePlus size={20} aria-hidden /><span>{shot.busy ? 'Loading…' : 'New'}</span></label><input id={`${id}p`} className="sr" type="file" multiple accept={TYPES} aria-label={`New photo of ${what}`} onChange={e => { void shot.crop([...(e.target.files ?? [])], onNew); e.target.value = ''; }} /></div>
      <small>{photos.length ? `Choosing ${what} on the website shows ${photos.length === 1 ? 'this photo' : `these ${photos.length} photos`} first.` : `No photo chosen, so the photo will not change when a customer picks ${what}.`}</small>{texture.dialog}{shot.dialog}</div>
  );
}

/** Simple text editor: bold, headings and lists. */
export function RichText({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const box = useRef<HTMLDivElement>(null), start = useRef(value), id = useId();
  useEffect(() => { if (box.current) box.current.innerHTML = start.current; }, []);
  const run = (cmd: string, arg?: string) => { box.current?.focus(); document.execCommand(cmd, false, arg); onChange(box.current?.innerHTML ?? ''); };
  const tool = (name: string, icon: ReactNode, f: () => void) => <button type="button" className="icon" aria-label={name} title={name} onMouseDown={e => e.preventDefault()} onClick={f}>{icon}</button>;
  return (
    <div className="field"><span className="lab" id={id}>{label}</span><div className="rich"><div className="rich__bar">{tool('Bold', <Bold size={18} />, () => run('bold'))}{tool('Heading', <Heading2 size={18} />, () => run('formatBlock', document.queryCommandValue('formatBlock') === 'h3' ? 'p' : 'h3'))}{tool('List', <List size={18} />, () => run('insertUnorderedList'))}</div>
      <div ref={box} className="rich__text" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-labelledby={id} onInput={e => onChange(e.currentTarget.innerHTML)} onPaste={e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }} /></div></div>
  );
}

export const WhatsAppIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12.04 2A9.9 9.9 0 0 0 3.5 16.9L2 22l5.25-1.38A9.93 9.93 0 1 0 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 1 1 6.98 3.86zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.15.17-.29.19-.54.06a6.75 6.75 0 0 1-3.37-2.95c-.25-.43.25-.4.72-1.34.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74 1.57.68 2.19.74 2.97.62.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29z" /></svg>;
