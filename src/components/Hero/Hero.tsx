'use client';
import home from '@/data/home.json';
import { Carousel } from '../Common/Carousel';
import { SmartLink } from '../Common/SmartLink';

export function Hero() {
  return (
    <div className="shopify-section nt_section type_slideshow type_carousel tp_se_cdt2"><div className="SlideshowWrapper nt_full se_height_adapt nt_first fc-hero">
      <Carousel loop dots autoPlay={7000} className="slideshow row no-gutters equal_nt nt_slider js_carousel prev_next_0 btn_owl_1 dot_owl_2 dot_color_1 btn_vi_1">
        {home.slides.map((s, i) => (
          <div key={s.desktop} className="col-12 slideshow__slide bg_content_false border_bl_false br_style_solid pd__0"><div className="oh pr nt_img_txt">
            <picture className="fc-hero__img"><source media="(max-width: 767px)" srcSet={s.mobile} /><img src={s.desktop} alt={`Furniture City offer ${i + 1}`} loading={i ? 'lazy' : 'eager'} fetchPriority={i ? 'auto' : 'high'} draggable={false} /></picture>
            <SmartLink href={s.href} aria-label="Shop now" className="pa t__0 l__0 b__0 r__0" draggable={false} /></div></div>
        ))}
      </Carousel></div></div>
  );
}
