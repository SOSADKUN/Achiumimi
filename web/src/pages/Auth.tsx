import {useState,type FormEvent} from 'react';
import {Link,useNavigate,Navigate} from 'react-router-dom';
import {supabase} from '../lib/supabase';
import {useAuth} from '../contexts/AuthContext';
import {useLanguage} from '../contexts/LanguageContext';
import logo from '../assets/AchiumimiLogo.png';
type Mode='login'|'register'|'forgot'|'reset';
export default function Auth({mode}:{mode:Mode}){
 const {session,loading}=useAuth();const {t}=useLanguage();const navigate=useNavigate();
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [visible,setVisible]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;setMessage('');setError('');if(!supabase){setError(t('unconfigured'));return;}setBusy(true);
  try{if(mode==='login'){const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;navigate('/account',{replace:true});}
   else if(mode==='register'){const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/account'}});if(error)throw error;if(data.session)navigate('/account',{replace:true});else setMessage(t('checkEmail'));}
   else if(mode==='forgot'){const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/reset-password'});if(error)throw error;setMessage(t('resetSent'));}
   else{if(!session)throw new Error(t('invalidReset'));const {error}=await supabase.auth.updateUser({password});if(error)throw error;navigate('/account',{replace:true});}
  }catch(e){setError(e instanceof Error?e.message:t('failed'));}finally{setBusy(false);}
 }
 if(loading)return <section className="auth-card">{t('loading')}</section>;
 if(session&&(mode==='login'||mode==='register'))return <Navigate to="/account" replace/>;
 if(mode==='reset'&&!session)return <section className="auth-card"><h1>{t('resetPassword')}</h1><p>{t('resetInstructions')}</p><Link to="/forgot-password">{t('requestLink')}</Link></section>;
 const title=mode==='login'?t('loginTitle'):mode==='register'?t('registerTitle'):mode==='forgot'?t('forgotTitle'):t('resetTitle');
 const intro=mode==='login'?t('loginIntro'):mode==='register'?t('registerIntro'):mode==='forgot'?t('forgotIntro'):t('resetIntro');
 return <section className="auth-shell"><div className="auth-art" aria-hidden="true"><div className="auth-art-orbit"/><img src={logo} alt=""/><span>Achiumimi<span>.</span></span><span className="auth-brand-rule" /></div><div className="auth-card"><div className="auth-wordmark">ACHIUMIMI</div><h1>{title}</h1><p>{intro}</p><form onSubmit={submit}>
 {mode!=='reset'&&<label>{t('email')}<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {mode!=='forgot'&&<label>{t('password')}<span className="auth-password"><input type={visible?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?undefined:8} required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={visible?t('hidePassword'):t('showPassword')} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>{visible&&<path d="m3 3 18 18"/>}</svg></button></span></label>}
 {mode==='login'&&<Link className="auth-forgot" to="/forgot-password">{t('forgot')}</Link>}{error&&<div role="alert" className="auth-error">{error}</div>}{message&&<div role="status" className="auth-message">{message}</div>}
 <button className="download auth-submit" disabled={busy||!supabase}>{busy?t('wait'):mode==='login'?t('signIn'):mode==='register'?t('create'):mode==='forgot'?t('resetLink'):t('savePassword')}</button>{!supabase&&<div role="alert" className="auth-error">{t('unconfigured')}</div>}
 </form><div className="auth-links">{mode==='login'?<>{t('noAccount')} <Link to="/register">{t('create')}</Link></>:<Link to="/login">{t('back')}</Link>}</div></div></section>;
}
