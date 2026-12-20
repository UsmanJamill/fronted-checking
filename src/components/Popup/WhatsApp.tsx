'use client';
import { useState } from 'react';
import { whatsappLink } from '@/lib/contact';
import { useShop } from '@/store/ShopProvider';

const P = {
  WA: 'M256.064,0h-0.128C114.784,0,0,114.816,0,256c0,56,18.048,107.904,48.736,150.048l-31.904,95.104l98.4-31.456 C155.712,496.512,204,512,256.064,512C397.216,512,512,397.152,512,256S397.216,0,256.064,0z M405.024,361.504 c-6.176,17.44-30.688,31.904-50.24,36.128c-13.376,2.848-30.848,5.12-89.664-19.264C189.888,347.2,141.44,270.752,137.664,265.792 c-3.616-4.96-30.4-40.48-30.4-77.216s18.656-54.624,26.176-62.304c6.176-6.304,16.384-9.184,26.176-9.184 c3.168,0,6.016,0.16,8.576,0.288c7.52,0.32,11.296,0.768,16.256,12.64c6.176,14.88,21.216,51.616,23.008,55.392 c1.824,3.776,3.648,8.896,1.088,13.856c-2.4,5.12-4.512,7.392-8.288,11.744c-3.776,4.352-7.36,7.68-11.136,12.352 c-3.456,4.064-7.36,8.416-3.008,15.936c4.352,7.36,19.392,31.904,41.536,51.616c28.576,25.44,51.744,33.568,60.032,37.024 c6.176,2.56,13.536,1.952,18.048-2.848c5.728-6.176,12.8-16.416,20-26.496c5.12-7.232,11.584-8.128,18.368-5.568 c6.912,2.4,43.488,20.48,51.008,24.224c7.52,3.776,12.48,5.568,14.304,8.736C411.2,329.152,411.2,344.032,405.024,361.504z',
  X: 'M11.414 10l6.293-6.293a1 1 0 10-1.414-1.414L10 8.586 3.707 2.293a1 1 0 00-1.414 1.414L8.586 10l-6.293 6.293a1 1 0 101.414 1.414L10 11.414l6.293 6.293A.998.998 0 0018 17a.999.999 0 00-.293-.707L11.414 10z',
  AV: 'M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z',
  SEND: 'M1.388 15.77c-.977.518-1.572.061-1.329-1.019l1.033-4.585c.123-.543.659-1.034 1.216-1.1l6.195-.72c1.648-.19 1.654-.498 0-.687l-6.195-.708c-.55-.063-1.09-.54-1.212-1.085L.056 1.234C-.187.161.408-.289 1.387.231l12.85 6.829c.978.519.98 1.36 0 1.88l-12.85 6.83z',
};
const Icon = ({ d, box, className }: { d: string; box: string; className?: string }) => <svg className={className} viewBox={box} aria-hidden><path d={d} /></svg>;
const VARS = {
  '--rawa-color': '#ffffff', '--rawa-background': '#25d366', '--rawa-background-dark': '#29e870', '--rawa-background-light': '#29e870',
  '--rawa-box-shadow': 'rgba(0,0,0,0.06) 0 1px 6px 0, rgba(0,0,0,0.16) 0 2px 32px 0', '--rawa-share-color': '#000000', '--rawa-share-background': '#ffffff',
  '--rawa-position-bottom': '130px', '--rawa-position-left': '20px', '--rawa-position-right': '20px', '--rawa-pending-color': '#ffffff', '--rawa-pending-background': '#ffffff',
} as React.CSSProperties;

/** Floating WhatsApp button and message box; sending opens a WhatsApp chat with the store. */
export function WhatsApp() {
  const [open, setOpen] = useState(false), [text, setText] = useState(''), { panel, modal } = useShop();
  const send = () => { window.open(whatsappLink(text.trim() || location.href), '_blank', 'noopener'); };
  return (
    <div id="rawa-container" className="rawa-container" style={{ ...VARS, display: panel || modal ? 'none' : undefined }}><div id="rawa-widget" className={`rawa-position-right rawa-cta-all rawa-button-chat${open ? ' rawa-opened' : ''}`}>
      <div id="rawa-button" className="rawa-button" role="button" tabIndex={0} aria-expanded={open} aria-label="Chat with us on WhatsApp" onClick={() => setOpen(!open)} onKeyDown={e => e.key === 'Enter' && setOpen(!open)}><div className="rawa-button-label">Chat with us</div><Icon className="rawa-svg" box="0 0 512 512" d={P.WA} /><Icon className="rawa-svg-close" box="0 0 20 20" d={P.X} /></div>
      <div id="rawa-box" inert={!open}><div className="rawa-box-container">
        <div className="rawa-header"><div id="rawa-close" role="button" aria-label="Close chat" onClick={() => setOpen(false)}><Icon box="0 0 20 20" d={P.X} /></div><div className="rawa-greeting"><h2 className="rawa-title">Hi there 👋</h2><div className="rawa-note">We typically reply within a few minutes</div></div></div>
        <div className="rawa-body"><div id="rawa-chats" className="rawa-chats"><div className="rawa-chat"><div className="rawa-avatar rawa-button--whatsapp"><Icon box="0 0 448 512" d={P.AV} /><span>Haziq Tariq</span></div>Need Help? Chat with us</div></div></div>
        <div id="rawa-footer"><div className="rawa-footer"><textarea id="rawa-response-message" aria-label="Message" placeholder="Send a message…" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} /><div className="rawa-actions"><div id="rawa-reply" className="rawa-action" role="button" tabIndex={0} aria-label="Send" onClick={send}><Icon box="0 0 16 16" d={P.SEND} /></div></div></div></div>
      </div></div>
    </div></div>
  );
}
