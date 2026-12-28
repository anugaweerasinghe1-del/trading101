import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
// The public reader needs only the existing navigation's account state. Do not
// initialize portfolios, progress sync, analytics or any other application provider.
const Context=createContext<{user:User|null;signOut:()=>Promise<void>}>({user:null,signOut:async()=>{}});
export const useAuth=()=>useContext(Context);
export function NavigationSession({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);
 useEffect(()=>{
  let active=true,eventReceived=false;
  const {data}=supabase.auth.onAuthStateChange((_event,session)=>{eventReceived=true;if(active)setUser(session?.user??null)});
  void supabase.auth.getSession().then(({data})=>{if(active&&!eventReceived)setUser(data.session?.user??null)}).catch(()=>{});
  return()=>{active=false;data.subscription.unsubscribe()};
 },[]);
 const signOut=async()=>{const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error};
 return <Context.Provider value={{user,signOut}}>{children}</Context.Provider>;
}
