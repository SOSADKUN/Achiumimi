import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {Session} from '@supabase/supabase-js';
import {supabase} from '../lib/supabase';
const AuthContext=createContext<{session:Session|null;loading:boolean;displayName:string;setDisplayName:(name:string)=>void}>({session:null,loading:true,displayName:"",setDisplayName:()=>{}});
export function AuthProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session|null>(null);
 const [loading,setLoading]=useState(true);
 const [profile,setProfile]=useState<{id:string;name:string}|null>(null);
 const id=session?.user.id;
 const displayName=(profile?.id===id?profile?.name:'')||session?.user.email?.split('@')[0]||'';
 function setDisplayName(name:string){if(id)setProfile({id,name});}
 useEffect(()=>{
  let active=true;
  if(id&&supabase)void supabase.from('profiles').select('display_name').eq('id',id).maybeSingle().then(({data,error})=>{if(active&&!error)setProfile({id,name:data?.display_name??''});});
  return ()=>{active=false;};
 },[id]);
 useEffect(()=>{
  if(!supabase){setLoading(false);return;}
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>{setSession(nextSession);setLoading(false);});
  return ()=>subscription.unsubscribe();
 },[]);
 return <AuthContext.Provider value={{session,loading,displayName,setDisplayName}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
