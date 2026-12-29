import {Link} from 'react-router-dom';
import {products} from '../products';
import {useLanguage} from '../contexts/LanguageContext';
import walletImage from '../assets/TinyWallet.png';
export default function Products(){const {t}=useLanguage();return <section className="catalog"><div className="catalog-heading"><h1>{t('products')}<span>.</span></h1><p>{t('productIntro')}</p></div><div className="catalog-list"><Link className="catalog-item" to="/tinymate"><div className="catalog-art catalog-tiny"><img src={products[0].image} alt=""/></div><div className="catalog-info"><span>{t('tinyLabel')}</span><h2>TinyMate.</h2><p>{t('tinyText')}</p><strong>{t('tinyAction')} ↗</strong></div></Link><Link className="catalog-item" to="/TinyWallet"><div className="catalog-art catalog-serv"><img src={walletImage} alt=""/></div><div className="catalog-info"><h2>TinyWallet.</h2><p>{t('walletText')}</p><strong>{t('walletAction')} ↗</strong></div></Link></div></section>}
