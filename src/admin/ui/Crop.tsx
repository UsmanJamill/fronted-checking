'use client';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAdmin } from '../AdminProvider';
import { openPhoto } from '../util';
import { Modal, Toggle } from './index';

export interface Shape { /** saved size in pixels; its proportions are the crop shape */ w: number; h: number; round?: boolean; /** offer "Fit whole photo" */ fit?: boolean }
interface Job { img: HTMLImageElement; done: (src: string) => void; left: number }

const clamp = (n: number, m: number) => Math.min(m, Math.max(-m, n));
/** Draws the chosen part. x and y are the shift from the centre, as a share of the crop box. */
function cut(img: HTMLImageElement, { w, h }: Shape, zoom: number, x: number, y: number, whole: boolean) {
  const small = Math.min(1, whole ? Math.max(img.naturalWidth / w, img.naturalHeight / h) : Math.min(img.naturalWidth / w, img.naturalHeight / h) / zoom); // never blow a small photo up
  const W = Math.max(1, Math.round(w * small)), H = Math.max(1, Math.round(h * small)), c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = W; c.height = H; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
  const k = whole ? Math.min(W / img.naturalWidth, H / img.naturalHeight) : Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom, iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  g.drawImage(img, (W - iw) / 2 + (whole ? 0 : x * W), (H - ih) / 2 + (whole ? 0 : y * H), iw, ih); return c.toDataURL('image/jpeg', 0.85);
}

/** Opens the crop box for each photo that does not already have the right shape. */
export function useCrop(shape: Shape) {
  const { toast } = useAdmin(), [jobs, setJobs] = useState<Job[]>([]), [busy, setBusy] = useState(false);
  const crop = async (from: (File | string)[], done: (src: string) => void) => {
    setBusy(true); const next: Job[] = [];
    for (const f of from) try { const img = await openPhoto(f), same = Math.abs(img.naturalWidth / img.naturalHeight / (shape.w / shape.h) - 1) < 0.02; if (same && typeof f !== 'string') done(cut(img, shape, 1, 0, 0, false)); else next.push({ img, done, left: 0 }); } catch (e) { toast((e as Error).message); }
    setJobs(j => [...j, ...next].map((x, i, a) => ({ ...x, left: a.length - i - 1 }))); setBusy(false);
  };
  const job = jobs[0], next = () => setJobs(j => j.slice(1));
  const dialog = job && createPortal(<CropBox key={job.img.src} job={job} shape={shape} onDone={src => { job.done(src); next(); }} onSkip={next} onRest={() => { jobs.forEach(j => j.done(cut(j.img, shape, 1, 0, 0, true))); setJobs([]); }} />, document.body);
  return { crop, busy, dialog };
}

function CropBox({ job: { img, left }, shape, onDone, onSkip, onRest }: { job: Job; shape: Shape; onDone: (src: string) => void; onSkip: () => void; onRest: () => void }) {
  const [zoom, setZoom] = useState(1), [pos, setPos] = useState({ x: 0, y: 0 }), [whole, setWhole] = useState(false), box = useRef<HTMLDivElement>(null), from = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const a = img.naturalWidth / img.naturalHeight / (shape.w / shape.h), iw = (whole ? Math.min(1, a) : Math.max(1, a) * zoom), ih = (whole ? Math.min(1, 1 / a) : Math.max(1, 1 / a) * zoom); // photo size as a share of the box
  const put = (x: number, y: number, z = zoom) => setPos({ x: clamp(x, (Math.max(1, a) * z - 1) / 2), y: clamp(y, (Math.max(1, 1 / a) * z - 1) / 2) }), scale = (z: number) => { const n = Math.min(4, Math.max(1, z)); setZoom(n); put((pos.x * n) / zoom, (pos.y * n) / zoom, n); };
  const wheel = useRef(scale); useEffect(() => { wheel.current = scale; }); const now = useRef(zoom); useEffect(() => { now.current = zoom; });
  useEffect(() => { const el = box.current!, f = (e: WheelEvent) => { e.preventDefault(); wheel.current(now.current * (e.deltaY < 0 ? 1.08 : 0.93)); }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, []);
  const down = (e: PointerEvent<HTMLDivElement>) => { if (whole) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; };
  const move = (e: PointerEvent<HTMLDivElement>) => { const f = from.current; if (!f) return; const b = e.currentTarget.getBoundingClientRect(); put(f.px + (e.clientX - f.x) / b.width, f.py + (e.clientY - f.y) / b.height); };
  return (
    <Modal title={left ? `Adjust photo (${left} more after this)` : 'Adjust photo'} onClose={onSkip}>
      <p className="muted">{whole ? 'The whole photo is kept, with white space around it.' : 'Drag the photo and zoom until it looks right.'}</p>
      <div ref={box} tabIndex={0} role="img" aria-label="Crop area. Use the arrow keys to move the photo." className={`crop${shape.round ? ' is-round' : ''}${whole ? ' is-whole' : ''}`} style={{ aspectRatio: `${shape.w} / ${shape.h}`, width: `min(100%, ${Math.round((48 * shape.w) / shape.h)}dvh)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }} onKeyDown={e => { const d = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[e.key]; if (d && !whole) { e.preventDefault(); put(pos.x + d[0], pos.y + d[1]); } }}>
        <img src={img.src} alt="" draggable={false} style={{ width: `${iw * 100}%`, height: `${ih * 100}%`, left: `${(0.5 - iw / 2 + (whole ? 0 : pos.x)) * 100}%`, top: `${(0.5 - ih / 2 + (whole ? 0 : pos.y)) * 100}%` }} /></div>
      <div className="zoom"><button type="button" className="icon" aria-label="Zoom out" disabled={whole || zoom <= 1} onClick={() => scale(zoom - 0.25)}><ZoomOut size={20} /></button><input type="range" aria-label="Zoom" min={1} max={4} step={0.01} value={zoom} disabled={whole} onChange={e => scale(+e.target.value)} /><button type="button" className="icon" aria-label="Zoom in" disabled={whole || zoom >= 4} onClick={() => scale(zoom + 0.25)}><ZoomIn size={20} /></button></div>
      {shape.fit && <Toggle label="Fit whole photo" hint="Nothing is cut off. White space is added instead." checked={whole} onChange={setWhole} />}
      <div className="row crop__foot"><button type="button" className="btn" onClick={() => onDone(cut(img, shape, zoom, pos.x, pos.y, whole))}>Use photo</button><button type="button" className="btn is-line" onClick={onSkip}>Cancel</button>{shape.fit && left > 0 && <button type="button" className="link" onClick={onRest}>Fit all {left + 1} photos</button>}</div>
    </Modal>
  );
}
