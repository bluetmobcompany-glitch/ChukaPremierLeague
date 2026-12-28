import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, firebaseReady } from './lib/firebase.js'
import CPLChairmanDashboard from './pages/CPLChairmanDashboard.jsx'
import { CPLInvitationPage } from './pages/CPLLeagueSettings.jsx'
import { CPLChairmanTransferPage } from './pages/CPLLeagueOperations.jsx'

function PublicHome() {
  return <main className="cpl-home">
    <section className="cpl-home-card">
      <div className="cpl-home-mark">🏆</div>
      <span className="cpl-home-eyebrow">CHUKA COMMUNITY FOOTBALL</span>
      <h1>Chuka Premier League</h1>
      <p>The independent home of CPL competitions, clubs, players and official league administration.</p>
      <a className="cpl-home-primary" href="#/dashboard">CPL account sign in</a>
      <small>Already use Chuka Comrades? You can access CPL from its navigation too.</small>
    </section>
  </main>
}

export default function App() {
  const [user,setUser]=useState(null)
  const [authLoading,setAuthLoading]=useState(true)
  const [route,setRoute]=useState(window.location.hash||'#/')

  useEffect(()=>{const sync=()=>setRoute(window.location.hash||'#/');window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])

  useEffect(()=>{
    if(!firebaseReady||!auth){setAuthLoading(false);return}
    return onAuthStateChanged(auth, value=>{setUser(value||null);setAuthLoading(false)})
  },[])

  if(authLoading) return <main className="cpl-startup">Loading Chuka Premier League…</main>
  if((route.startsWith('#/invite/')||route.startsWith('#/cpl/invite/'))) return <CPLInvitationPage user={user}/>
  if((route.startsWith('#/transfer/')||route.startsWith('#/cpl/transfer/'))) return <CPLChairmanTransferPage user={user}/>
  if(route.startsWith('#/dashboard')||route==='#/login') return <CPLChairmanDashboard user={user}/>
  return <PublicHome/>
}
