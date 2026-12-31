import {useAuth} from '../contexts/AuthContext';
import {useLanguage} from '../contexts/LanguageContext';
import {useEffect} from 'react';
import {NavLink,Link,Outlet,useLocation} from 'react-router-dom';
import logo from '../assets/AchiumimiLogo.png';
export default function Layout(){
 const {pathname}=useLocation();const {session,loading,displayName}=useAuth();const {language,setLanguage,t}=useLanguage();
 useEffect(()=>{document.title=pathname==='/products'?`${t('products')} — Achiumimi`:pathname==='/tinymate'?'TinyMate — Achiumimi':pathname.toLowerCase()==='/tinywallet'?'TinyWallet — Achiumimi':pathname.toLowerCase()==='/tinymoment'?'TinyMoment — Achiumimi':'Achiumimi';},[pathname,language]);
 return <><header><Link className="brand" to="/"><img className="mark" src={logo} alt=""/>Achiumimi</Link><nav aria-label="Main navigation"><NavLink to="/" end>{t('home')}</NavLink><NavLink to="/products">{t('products')}</NavLink><label className="language-picker"><span className="sr-only">{t('language')}</span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><select value={language} onChange={e=>setLanguage(e.target.value as 'en'|'zh'|'ms')} aria-label={t('language')}><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select></label>{!loading&&<NavLink className="auth-nav" to={session?'/account':'/login'}>{session?<><span className="nav-avatar" aria-hidden="true">{displayName.slice(0,1).toUpperCase()}</span><span className="nav-name">{displayName}</span></>:t('signIn')}</NavLink>}</nav></header><main><Outlet/></main><footer><span>© {new Date().getFullYear()} Achiumimi</span><a href="https://wa.me/60147765989" target="_blank" rel="noopener noreferrer">WhatsApp · 014-776 5989 ↗</a></footer></>;
}
