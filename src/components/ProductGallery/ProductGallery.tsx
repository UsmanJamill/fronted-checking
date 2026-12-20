'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Carousel, type CarouselHandle } from '../Common/Carousel';
import { Lightbox } from './Lightbox';

/** Main slider, thumbnails, hover zoom (beside the image on desktop) and full-screen view. */
export function ProductGallery({ product: p, imageId, badge, quick = false }: { product: Product; imageId: number | null; badge: React.ReactNode; quick?: boolean }) {
  const main = useRef<CarouselHandle>(null), thumbs = useRef<CarouselHandle>(null);
  const [at, setAt] = useState(0), [full, setFull] = useState(false), [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => { const i = p.images.findIndex(x => x.id === imageId); if (i >= 0) main.current?.go(i); }, [imageId, p]);
  useEffect(() => { thumbs.current?.go(at - 1); setZoom(null); }, [at]);
  const img = p.images[at] ?? p.images[0];
  const move = (e: MouseEvent<HTMLElement>) => {
    if (quick || innerWidth < 1025 || !matchMedia('(hover: hover)').matches || (e.target as HTMLElement).closest('button')) return setZoom(null);
    const b = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 });
  };
  const tallest = Math.min(1.1, Math.max(...p.images.map(x => x.r)));
  const slides = p.images.map((x, i) => <div key={x.id} className="img_ptw p_ptw js-sl-item p-item sp-pr-gallery__img w__100"><div className="pr oh nt_bg_lz" style={{ paddingTop: `${x.r * 100}%` }}><img src={thumb(x.src, 1080)} alt={`${p.title}${i ? `, view ${i + 1}` : ''}`} className="w__100 t4s-media-img lazyloadt4sed" loading={i ? 'lazy' : 'eager'} draggable={false} /></div></div>);
  if (quick) return <div className="pr oh"><div className="images"><Carousel ref={main} loop dots arrows className="product-images-slider tc equal_nt nt_slider nt_carousel_qv p-thumb_qv nt_contain ratio_imgtrue position_8">{p.images.map(x => <div key={x.id} className="js-sl-item q-item w__100"><span className="db nt_bg_lz lazyloadt4sed fc-contain" style={{ paddingTop: `${tallest * 100}%`, backgroundImage: `url("${thumb(x.src, 1080)}")` }} /></div>)}</Carousel></div>{badge}</div>;
  return (
    <div className="row theiaStickySidebar">
      <div className="col-12 col_thumb">
        <div onMouseMove={move} onMouseLeave={() => setZoom(null)} onClick={e => { if (!(e.target as HTMLElement).closest('button')) setFull(true); }} className="fc-zoomable">
          <Carousel ref={main} loop arrows onChange={setAt} className="p-thumb p-thumb_ppr images sp-pr-gallery equal_nt nt_contain ratio_imgtrue position_8 nt_slider pr_carousel">{slides}</Carousel>
        </div>
        {badge}
        <div className="p_group_btns pa flex"><button type="button" className="br__40 tc flex al_center fl_center bghp_ show_btn_pr_gallery ttip_nt tooltip_top_left" onClick={() => setFull(true)}><i className="las la-expand-arrows-alt" /><span className="tt_txt">Click to enlarge</span></button></div>
      </div>
      {p.images.length > 1 && <div className="col-12 col_nav nav_medium"><Carousel ref={thumbs} className="p-nav ratio_imgtrue row equal_nt nt_contain position_8 nt_slider pr_carousel p-nav-ready" cellClass="col-3 fc-nav-cell">
        {p.images.map((x, i) => <div key={x.id} role="button" tabIndex={0} aria-label={`Show image ${i + 1}`} aria-current={i === at} className={`n-item js-sl-item${i === at ? ' is-nav-selected' : ''}`} onClick={() => main.current?.go(i)} onKeyDown={e => e.key === 'Enter' && main.current?.go(i)}><div className="nt_bg_lz pr oh" style={{ paddingTop: `${x.r * 100}%` }}><img className="t4s-media-img lazyloadt4sed" src={thumb(x.src, 256)} alt="" draggable={false} /></div></div>)}
      </Carousel></div>}
      {zoom && <div className="fc-zoom" aria-hidden style={{ backgroundImage: `url("${img.src}")`, backgroundPosition: `${zoom.x}% ${zoom.y}%` }} />}
      {full && <Lightbox images={p.images} start={at} title={p.title} onClose={i => { setFull(false); main.current?.go(i); }} />}
    </div>
  );
}
