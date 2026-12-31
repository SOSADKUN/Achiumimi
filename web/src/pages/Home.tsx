import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../products';
import { Actor } from '../tinyparty/Actor';
import MomentArtwork from '../tinymoment/MomentArtwork';
import { useLanguage } from '../contexts/LanguageContext';
import walletImage from '../assets/TinyWallet.png';
import logo from '../assets/AchiumimiLogo.png';
import './BrandHome.css';

const last = 4;
const clamp = (n: number) => Math.max(0, Math.min(last, n));

export default function Home() {
  const home = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(2);
  const { t } = useLanguage();
  useEffect(() => {
    const root = home.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-slide]'));
    let current = 2, target = 2, frame = 0, previous = 0;
    let timer = 0, pointer: number | null = null, startX = 0, start = 0, moved = false;
    let selected = 2;
    const paint = () => {
      slides.forEach((slide, i) => {
        const d = i - current;
        const angle = d * .88;
        const side = Math.min(1, Math.abs(d));
        const compact = root.clientWidth < 720;
        const x = d * root.clientWidth * .445;
        const z = (Math.cos(angle) - 1) * 520;
        const scale = 1 - side * (compact ? .64 : i === 2 ? .53 : .34);
        slide.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${d * -24}deg) scale(${scale})`;
        slide.style.opacity = String(Math.max(0, Math.min(1 - side * .4, (1.5 - Math.abs(d)) * 2)));
        slide.style.zIndex = String(10 - Math.round(Math.abs(d) * 3));
      });
      const next = Math.round(current);
      if (next !== selected) { selected = next; setActive(next); }
    };
    const tick = (time: number) => {
      frame = 0;
      const dt = previous ? Math.min(time - previous, 50) : 16;
      previous = time;
      current += (target - current) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 85));
      if (Math.abs(target - current) < .001) current = target;
      paint();
      if (current !== target) frame = requestAnimationFrame(tick); else previous = 0;
    };
    const update = (value: number) => { target = clamp(value); if (!frame) frame = requestAnimationFrame(tick); };
    const snap = () => update(Math.round(target));
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || pointer !== null) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const pixels = delta * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? root.clientWidth : 1);
      update(target + pixels / Math.max(360, root.clientWidth * .52));
      window.clearTimeout(timer); timer = window.setTimeout(snap, 180);
    };
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('a,button')) return;
      window.clearTimeout(timer); pointer = e.pointerId; startX = e.clientX; start = target; moved = false;
    };
    const move = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('is-dragging'); }
      update(start - dx / Math.max(220, root.clientWidth * .55));
    };
    const up = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      pointer = null; root.classList.remove('is-dragging');
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      const x = (e.clientX - root.getBoundingClientRect().left) / root.clientWidth;
      if (!moved && e.type === 'pointerup' && (x < .21 || x > .79)) {
        update(Math.round(target) + (x < .21 ? -1 : 1));
      } else snap();
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest('a,button,input,select,textarea')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); update(Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1)); }
    };
    paint();
    root.addEventListener('wheel', wheel, { passive: false });
    root.addEventListener('pointerdown', down); window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    root.addEventListener('keydown', key); window.addEventListener('resize', paint);
    return () => {
      cancelAnimationFrame(frame); window.clearTimeout(timer);
      root.removeEventListener('wheel', wheel); root.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up); root.removeEventListener('keydown', key);
      window.removeEventListener('resize', paint);
    };
  }, []);
  return <div className="brand-home" ref={home} tabIndex={0} aria-label="Achiumimi / TinyMate / TinyWallet / TinyParty / TinyMoment">
    <section className="carousel-slide product-slide" data-slide inert={active !== 0}>
      <div className="carousel-art"><MomentArtwork/></div>
      <h2>TinyMoment<span>.</span></h2><p>{t('momentText')}</p><Link className="text-link" to="/TinyMoment">{t('momentAction')}</Link>
    </section>
    <section className="carousel-slide product-slide" data-slide inert={active !== 1}>
      <div className="carousel-art"><Actor kind="muaji"/></div>
      <h2>TinyParty<span>.</span></h2><p>{t('partyText')}</p><Link className="text-link" to="/TinyParty">{t('partyAction')}</Link>
    </section>
    <section className="carousel-slide intro-slide" data-slide inert={active !== 2}>
      <img className="intro-mascot" src={logo} alt="" width="72" height="72" draggable={false}/>
      <h1>Achiumimi<span>.</span></h1><span className="brand-rule" aria-hidden="true"/>
    </section>
    {[{ name: 'TinyMate', image: products[0].image, text: t('tinyText'), action: t('tinyAction'), path: '/tinymate' }, { name: 'TinyWallet', image: walletImage, text: t('walletText'), action: t('walletAction'), path: '/TinyWallet' }].map((product, i) => <section key={product.name} className="carousel-slide product-slide" data-slide inert={active !== i + 3}>
      <div className="carousel-art"><img src={product.image} alt="" draggable={false}/></div>
      <h2>{product.name}<span>.</span></h2><p>{product.text}</p><Link className="text-link" to={product.path}>{product.action}</Link>
    </section>)}
  </div>;
}
