import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import TinyMate from './pages/TinyMate';
import {lazy, Suspense} from 'react';
const TinyWallet=lazy(()=>import('./pages/TinyWallet'));
const TinyParty=lazy(()=>import('./pages/TinyParty'));
const TinyMoment=lazy(()=>import('./pages/TinyMoment'));
import './styles.css';
import './auth.css';
import {AuthProvider} from './contexts/AuthContext';
import {LanguageProvider,useLanguage} from './contexts/LanguageContext';
import Auth from './pages/Auth';
import Account from './pages/Account';
function NotFound(){const {t}=useLanguage();return <section><h2>{t('notFound')}</h2><Link to="/">{t('goHome')}</Link></section>}
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><LanguageProvider><AuthProvider><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="products" element={<Products/>}/><Route path="tinymate" element={<TinyMate/>}/><Route path="TinyParty" element={<Suspense fallback={null}><TinyParty/></Suspense>}/><Route path="TinyWallet" element={<Suspense fallback={null}><TinyWallet/></Suspense>}/><Route path="TinyMoment" element={<Suspense fallback={null}><TinyMoment/></Suspense>}/><Route path="login" element={<Auth key="login" mode="login"/>}/><Route path="register" element={<Auth key="register" mode="register"/>}/><Route path="forgot-password" element={<Auth key="forgot" mode="forgot"/>}/><Route path="reset-password" element={<Auth key="reset" mode="reset"/>}/><Route path="account" element={<Account/>}/><Route path="*" element={<NotFound/>}/></Route></Routes></AuthProvider></LanguageProvider></BrowserRouter></StrictMode>);
