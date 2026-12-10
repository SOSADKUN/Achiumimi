import {Link} from 'react-router-dom';
import {products} from '../products';
export default function Products(){return <section className="catalog"><h1>Products<span style={{color:'#aaa5cf'}}>.</span></h1>{products.map(p=><Link className="product" key={p.id} to={'/'+p.id}><img src={p.image} alt=""/><div><strong>{p.name} ↗</strong><p>{p.tagline}</p></div></Link>)}</section>}
