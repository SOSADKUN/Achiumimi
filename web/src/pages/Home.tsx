import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../products';
import { useLanguage } from '../contexts/LanguageContext';
import ServqooMark from '../components/ServqooMark';
import logo from '../assets/AchiumimiLogo.png';
import './BrandHome.css';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function Home() {
  const home = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const root = home.current;
    if (!root) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]')).map(element => ({
      element, top: 0, distance: 1, current: 0, target: 0,
    }));
    let frame = 0;
    let previousTime = 0;
    // Measure only when layout changes; scrolling updates compositor transforms.
    const measure = () => {
      for (const scene of scenes) {
        scene.top = scene.element.getBoundingClientRect().top + window.scrollY;
        scene.distance = Math.max(1, scene.element.offsetHeight - window.innerHeight);
      }
      updateTargets();
    };
    const animate = (time: number) => {
      frame = 0;
      const delta = previousTime ? Math.min(time - previousTime, 64) : 16;
      previousTime = time;
      const ease = 1 - Math.exp(-delta / 65);
      let unsettled = false;
      for (const scene of scenes) {
        if (scene.current === scene.target) continue;
        scene.current += (scene.target - scene.current) * ease;
        if (Math.abs(scene.target - scene.current) < 0.0005) scene.current = scene.target;
        else unsettled = true;
        scene.element.style.setProperty('--p', scene.current.toFixed(4));
      }
      if (unsettled) frame = window.requestAnimationFrame(animate);
      else previousTime = 0;
    };
    function updateTargets() {
      for (const scene of scenes) scene.target = preference.matches ? 0 : clamp((window.scrollY - scene.top) / scene.distance);
      if (!frame) frame = window.requestAnimationFrame(animate);
    }
    measure();
    for (const scene of scenes) {
      scene.current = scene.target;
      scene.element.style.setProperty('--p', String(scene.current));
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener('scroll', updateTargets, { passive: true });
    window.addEventListener('resize', measure);
    preference.addEventListener('change', measure);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateTargets);
      window.removeEventListener('resize', measure);
      preference.removeEventListener('change', measure);
    };
  }, []);

  return (
    <div className="brand-home" ref={home}>
      <section className="intro-scene" data-scene aria-labelledby="home-title">
        <div className="intro-sticky">
          <div className="intro-copy">
            <img className="intro-mascot" src={logo} alt="" width="72" height="72" />
            <h1 id="home-title">Achiumimi<span>.</span></h1>
            <span className="brand-rule" aria-hidden="true" />
          </div>
        </div>
      </section>
      <section className="story-scene tiny-scene" data-scene aria-labelledby="tiny-title">
        <div className="story-sticky">
          <span className="collection-label">{t('products')}</span>
          <div className="story-copy">
            <h2 id="tiny-title">TinyMate<span>.</span></h2>
            <p>{t('tinyText')}</p>
            <Link className="text-link" to="/tinymate">{t('tinyAction')}</Link>
          </div>
          <div className="tiny-art" aria-hidden="true">
            <img src={products[0].image} alt="" width="600" height="600" />
            <div className="tiny-shadow" />
          </div>
        </div>
      </section>
      <section className="story-scene serv-scene" data-scene aria-labelledby="serv-title">
        <div className="story-sticky">
          <div className="serv-art" aria-hidden="true">
            <div className="serv-sheet serv-sheet-back" />
            <div className="serv-sheet serv-sheet-front">
              <div className="serv-sheet-top"><ServqooMark /><span>SERVQOO</span><i /><i /><i /></div>
              <div className="serv-sheet-content">
                <div className="serv-illustration"><span /><span /><span /></div>
                <div className="serv-type">Bloom<span>café</span></div>
                <div className="serv-sheet-line" /><div className="serv-sheet-line short" />
              </div>
            </div>
            <ServqooMark className="serv-floating-mark" />
          </div>
          <div className="story-copy">
            <h2 id="serv-title">SERVQOO<span>.</span></h2>
            <p>{t('servText')}</p>
            <a className="text-link" href="https://servqoo.vercel.app/" target="_blank" rel="noopener noreferrer">{t('servAction')}</a>
          </div>
        </div>
      </section>
      <div className="home-signoff" aria-hidden="true"><span className="brand-rule" /></div>
    </div>
  );
}
