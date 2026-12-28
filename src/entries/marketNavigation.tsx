import {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {Toaster} from 'sonner';
import {Navigation} from '@/components/Navigation';
import {MobileBottomNav} from '@/components/MobileBottomNav';
import {NavigationSession} from './marketNavigationAuth';
function SharedNavigation(){
 useEffect(()=>{document.documentElement.classList.add('market-nav-ready');return()=>document.documentElement.classList.remove('market-nav-ready')},[]);
 return <NavigationSession><BrowserRouter><Navigation/><Toaster position="top-center" richColors closeButton/></BrowserRouter></NavigationSession>;
}
const top=document.getElementById('market-navigation-host'),bottom=document.getElementById('market-bottom-navigation');
if(top&&bottom){createRoot(top).render(<SharedNavigation/>);createRoot(bottom).render(<BrowserRouter><MobileBottomNav/></BrowserRouter>)}
