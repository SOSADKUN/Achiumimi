import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import TinyMate from './pages/TinyMate';
import './styles.css';
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="products" element={<Products/>}/><Route path="tinymate" element={<TinyMate/>}/><Route path="*" element={<section><h2>Page not found</h2><Link to="/">Back to home</Link></section>}/></Route></Routes></BrowserRouter></StrictMode>);
