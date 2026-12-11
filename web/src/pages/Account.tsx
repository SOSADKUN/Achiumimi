import {useEffect,useState,type FormEvent} from 'react';
import {Navigate,Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../contexts/AuthContext';
import {supabase} from '../lib/supabase';
export default function Account(){
 const {session,loading,displayName,setDisplayName}=useAuth();const navigate=useNavigate();
 const id=session?.user.id;
 const [name,setName]=useState('');const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 useEffect(()=>{
  let active=true;setReady(false);setName('');setMessage('');
  if(id&&supabase)void supabase.from('profiles').select('display_name').eq('id',id).maybeSingle().then(({data,error})=>{if(active){if(error)setMessage(error.message);else{setName(data?.display_name??'');setReady(true);}}});
  return ()=>{active=false;};
 },[id]);
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!supabase||!id||busy)return;setBusy(true);
  try{const {error}=await supabase.from('profiles').upsert({id,display_name:name.trim()});if(error)setMessage(error.message);else{setDisplayName(name.trim());setMessage('Profile saved.');}}catch{setMessage('Unable to save profile.');}finally{setBusy(false);}
 }
 async function logout(){if(!supabase)return;setBusy(true);try{const {error}=await supabase.auth.signOut();if(error)setMessage(error.message);else navigate('/',{replace:true});}catch{setMessage('Unable to sign out.');}finally{setBusy(false);}}
 if(loading)return <section className="auth-card">Loading…</section>;
 if(!session)return <Navigate to="/login" replace/>;
 return <section className="auth-card account-card">
 <div className="profile-heading"><span className="profile-avatar" aria-hidden="true">{displayName.slice(0,1).toUpperCase()}</span><div><h1>Hello, {displayName}.</h1><p>Manage your Achiumimi account.</p></div></div>
 <div className="profile-panel"><h2>Personal information</h2><form onSubmit={save}><label>Display name<input maxLength={80} value={name} onChange={e=>setName(e.target.value)} disabled={!ready||busy}/></label><label>Email address<input value={session.user.email??''} readOnly className="profile-email"/></label><button className="download profile-save" disabled={!ready||busy}>Save changes</button></form>{message&&<div role="status" className={message==='Profile saved.'?'auth-message profile-status':'auth-error profile-status'}>{message}</div>}</div>
 <div className="profile-panel"><h2>My products</h2><div className="profile-empty"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 9 9-4M12 12 3 8m9 4v10"/></svg><strong>No products yet</strong><Link to="/products">Explore products</Link></div></div>
 <button className="auth-signout" disabled={busy} onClick={logout}>Sign out</button></section>;
}
