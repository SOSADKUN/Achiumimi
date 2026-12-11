import {useState,type FormEvent} from 'react';
import {Link,useNavigate,Navigate} from 'react-router-dom';
import {supabase} from '../lib/supabase';
import {useAuth} from '../contexts/AuthContext';
type Mode='login'|'register'|'forgot'|'reset';
const headings={login:'Welcome back.',register:'Create account.',forgot:'Forgot password?',reset:'Set a new password.'};
export default function Auth({mode}:{mode:Mode}){
 const {session,loading}=useAuth();
 const navigate=useNavigate();
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [visible,setVisible]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  setMessage('');setError('');
  if(!supabase){setError('Account service is not configured.');return;}
  setBusy(true);
  try{
   if(mode==='login'){
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error)throw error; navigate('/account',{replace:true});
   }else if(mode==='register'){
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+'/account'}});
    if(error)throw error;
    if(data.session)navigate('/account',{replace:true});else setMessage('Check your email to confirm your account.');
   }else if(mode==='forgot'){
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/reset-password'});
    if(error)throw error;setMessage('If an account exists, a reset link will be sent.');
   }else{
    if(!session)throw new Error('Open a valid password reset link first.');
    const {error}=await supabase.auth.updateUser({password});
    if(error)throw error; navigate('/account',{replace:true});
   }
  }catch(e){setError(e instanceof Error?e.message:'Unable to complete request. Please try again.');}
  finally{setBusy(false);}
 }
 if(loading)return <section className="auth-card">Loading…</section>;
 if(session&&(mode==='login'||mode==='register'))return <Navigate to="/account" replace/>;
 if(mode==='reset'&&!session)return <section className="auth-card"><h1>Reset password</h1><p>Open the link in your reset email.</p><Link to="/forgot-password">Request a new link</Link></section>;
 return <section className="auth-card"><h1>{headings[mode]}</h1><p>{mode==='login'?'Sign in to your Achiumimi account.':mode==='register'?'One account for all Achiumimi products.':mode==='forgot'?'Enter your account email.':'Choose a new password.'}</p>
 <form onSubmit={submit}>
 {mode!=='reset'&&<label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {mode!=='forgot'&&<label>Password<span className="auth-password"><input type={visible?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='login'?undefined:8} required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>{visible&&<path d="m3 3 18 18"/>}</svg></button></span></label>}
 {mode==='login'&&<Link className="auth-forgot" to="/forgot-password">Forgot password?</Link>}
 {error&&<div role="alert" className="auth-error">{error}</div>}
 {message&&<div role="status" className="auth-message">{message}</div>}
 <button className="download auth-submit" disabled={busy||!supabase}>{busy?'Please wait…':mode==='login'?'Sign in':mode==='register'?'Create account':mode==='forgot'?'Send reset link':'Save password'}</button>
 {!supabase&&<div role="alert">Account service is not configured.</div>}
 </form><div className="auth-links">{mode==='login'?<>Don't have an account? <Link to="/register">Create account</Link></>:<Link to="/login">Back to sign in</Link>}</div></section>;
}
