import {useState} from 'react';
import {themes,type Theme} from './model';
import './gallery.css';

type Category='all'|'minimal'|'celebration'|'nature'|'retro'|'seasonal';
const categories:Category[]=['all','minimal','celebration','nature','retro','seasonal'];
const metadata:Record<Theme,{category:Category;premium:boolean}>={minimal:{category:'minimal',premium:false},flip:{category:'retro',premium:false},cloud:{category:'nature',premium:false},midnight:{category:'nature',premium:false},celebration:{category:'celebration',premium:false},champagne:{category:'seasonal',premium:true}};
export default function ThemeGallery({selected,labels,zh,onClose,onPreview,onApply}:{selected:Theme;labels:Record<Theme,string>;zh:boolean;onClose:()=>void;onPreview:(theme:Theme)=>void;onApply:(theme:Theme)=>void}){
 const [category,setCategory]=useState<Category>('all');
 const categoryLabel:Record<Category,string>={all:zh?'全部':'All',minimal:zh?'极简':'Minimal',celebration:zh?'庆典':'Celebration',nature:zh?'自然':'Nature',retro:zh?'复古':'Retro',seasonal:zh?'季节':'Seasonal'};
 return <div className="moment-gallery" role="dialog" aria-modal="true" aria-label={zh?'主题画廊':'Theme Gallery'}>
  <div className="moment-gallery-inner"><header className="moment-gallery-header"><button className="gallery-back" onClick={onClose} aria-label={zh?'返回':'Back'}>←</button><h2>{zh?'主题画廊':'Theme Gallery'}</h2></header>
   <div className="gallery-filters" role="group" aria-label={zh?'分类':'Categories'}>{categories.map(c=><button key={c} aria-pressed={c===category} onClick={()=>setCategory(c)}>{categoryLabel[c]}</button>)}</div>
   <div className="gallery-grid">{themes.filter(t=>category==='all'||metadata[t].category===category).map(theme=><article className="gallery-card" data-theme={theme} key={theme}>
    <div className={`moment-app theme-${theme} gallery-sample`} aria-hidden="true">{theme==='midnight'&&<div className="moment-stars"/>}{theme==='champagne'?<><div className="champagne-gallery-year">{new Date().getFullYear()}</div><div className="champagne-gallery-date">{new Intl.DateTimeFormat(zh?'zh-CN':'en-GB',{day:'2-digit',month:'long'}).format(new Date()).toUpperCase()}</div><div className="champagne-gallery-time">12:34:56 <span>PM</span></div></>:<><div className="moment-display"><div className="moment-unit"><div className="moment-number">12</div></div><div className="moment-unit"><div className="moment-number">34</div></div><div className="moment-unit"><div className="moment-number">56</div></div></div><div className="gallery-sample-date">{zh?'星期二':'Tuesday'}</div></>}</div>
    <div className="gallery-card-meta"><div><strong>{labels[theme]}</strong><span>{metadata[theme].premium?(zh?'高级':'Premium'):(zh?'免费':'Free')}</span>{selected===theme&&<span className="gallery-selected">{zh?'已选择':'Selected'}</span>}</div><div className="gallery-actions"><button onClick={()=>onPreview(theme)}>{zh?'预览':'Preview'}</button><button onClick={()=>onApply(theme)} disabled={selected===theme}>{selected===theme?(zh?'已应用':'Applied'):(zh?'应用':'Apply')}</button></div></div>
   </article>)}</div>{!themes.some(t=>category==='all'||metadata[t].category===category)&&<p className="gallery-empty">{zh?'暂无主题':'No themes yet'}</p>}
  </div>
 </div>
}
