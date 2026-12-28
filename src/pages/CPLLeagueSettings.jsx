import { useEffect, useState } from 'react'
import { Mail, Phone, ShieldCheck, Copy, RefreshCw, XCircle, Clock3, Users, Link2, Building2, Crown, Trophy, CalendarDays, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { auth } from '../lib/firebase.js'
import { createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, PhoneAuthProvider, RecaptchaVerifier, linkWithCredential } from 'firebase/auth'
import './CPLLeagueSettings.css'
import CPLLeagueOperations from './CPLLeagueOperations.jsx'

const settingsTabs = [
  { id:'administrators', label:'Administrators', icon:Users },
  { id:'league', label:'League profile', icon:Building2 },
  { id:'ownership', label:'Ownership', icon:Crown },
  { id:'clubs', label:'Teams & divisions', icon:Trophy },
  { id:'seasons', label:'Seasons', icon:CalendarDays }
]

function formatDate(value) {
  return new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
}
function maskContact(value,type) {
  if (!value) return ''
  if (type==='email') {
    const [name,domain]=value.split('@')
    return (name?.slice(0,2)||'**')+'•••@'+(domain||'')
  }
  return value.slice(0,4)+'••••'+value.slice(-3)
}

export default function CPLLeagueSettings({ user }) {
  const [tab,setTab]=useState('administrators')
  const [role,setRole]=useState('treasurer')
  const [contactType,setContactType]=useState('email')
  const [contact,setContact]=useState('')
  const [items,setItems]=useState([])
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const [shareLink,setShareLink]=useState('')
  const [copied,setCopied]=useState(false)

  const invoke=async body=>{
    const {data,error}=await supabase.functions.invoke('cpl-leadership-invitations',{body})
    if(error) throw error
    if(data?.error) throw new Error(data.error)
    return data
  }
  const load=async()=>{
    setLoading(true);setError('')
    try { const data=await invoke({action:'list'});setItems(data.invitations||[]) }
    catch(e){setError(e.message||'Could not load invitations.')}
    finally{setLoading(false)}
  }
  useEffect(()=>{load()},[])

  const create=async e=>{
    e.preventDefault();setBusy(true);setError('');setNotice('');setShareLink('');setCopied(false)
    try{
      const clean=contact.trim()
      const data=await invoke({action:'create',role,contactType,contact:clean})
      const url=window.location.origin+window.location.pathname+'#/cpl/invite/'+data.token
      setShareLink(url);setContact('')
      setNotice('Invitation created. Share this private link with the intended recipient within 7 days.')
      await load()
    }catch(e){setError(e.message||'Could not create invitation.')}
    finally{setBusy(false)}
  }
  const copyLink=async()=>{
    try{await navigator.clipboard.writeText(shareLink);setCopied(true)}
    catch{setError('Copy was blocked by your browser. Select and copy the invitation link manually.')}
  }
  const shareWhatsApp=()=>{
    const message='You have been invited to serve as '+(role==='treasurer'?'CPL Treasurer':role==='coach'?'CPL Team Coach':'CPL Secretary')+'. Accept your secure Chuka Premier League invitation here: '+shareLink
    window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
  }
  const revoke=async id=>{
    if(!window.confirm('Revoke this invitation? The link will stop working immediately.'))return
    setBusy(true);setError('');setNotice('')
    try{await invoke({action:'revoke',invitationId:id});setNotice('Invitation revoked.');await load()}
    catch(e){setError(e.message||'Could not revoke invitation.')}
    finally{setBusy(false)}
  }

  return <section className="cpl-settings-page">
    <div className="cpl-settings-heading"><div><span className="cpl-eyebrow">ADMINISTRATION</span><h2>League Settings</h2><p>Configure the league, leadership, clubs and seasons.</p></div><span className="cpl-settings-mark"><ShieldCheck size={25}/></span></div>
    <nav className="cpl-settings-tabs" aria-label="League settings sections">
      {settingsTabs.map(item=>{const Icon=item.icon;return <button key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id)}><Icon size={16}/>{item.label}</button>})}
    </nav>
    {tab==='administrators'?<div className="cpl-admin-layout">
      <div className="cpl-admin-intro"><div><h3>Leadership appointments</h3><p>Invite the league Treasurer or Secretary using a private link. No email service is needed; share the link directly.</p></div><span><Users size={23}/></span></div>
      <div className="cpl-invite-grid">
        <form className="cpl-invite-card" onSubmit={create}>
          <div className="cpl-invite-card-title"><span><Link2 size={18}/></span><div><h3>Create an invitation</h3><p>Only the invited, verified contact can accept.</p></div></div>
          <label>Leadership role<select value={role} onChange={e=>setRole(e.target.value)}><option value="treasurer">Treasurer</option><option value="secretary">Secretary</option></select></label>
          <label>Invite using<select value={contactType} onChange={e=>{setContactType(e.target.value);setContact('')}}><option value="email">Email address</option><option value="phone">Phone number</option></select></label>
          <label>{contactType==='email'?'Recipient email':'Recipient phone number'}
            <input type={contactType==='email'?'email':'tel'} value={contact} onChange={e=>setContact(e.target.value)} placeholder={contactType==='email'?'name@example.com':'+2547XXXXXXXX'} required/>
          </label>
          <small className="cpl-invite-hint">{contactType==='email'?'The recipient must sign in with this email and verify it.':'Use international format, e.g. +2547XXXXXXXX. The recipient must verify this phone on their account.'}</small>
          {error&&<div className="cpl-settings-error" role="alert">{error}</div>}
          <button className="cpl-settings-primary" disabled={busy}>{busy?'Creating…':'Generate invitation link'}</button>
        </form>
        <aside className="cpl-invite-rules">
          <h3><ShieldCheck size={17}/> Invitation protection</h3>
          <ul><li>Link expires automatically after <b>7 days</b>.</li><li>Only the specified verified email or phone can accept.</li><li>Each invitation can be accepted once.</li><li>You can revoke a pending link at any time.</li><li>Opening a link never grants a role; the recipient must accept.</li></ul>
          <p><Clock3 size={15}/> Role access starts only after successful verification and acceptance.</p>
        </aside>
      </div>
      {shareLink&&<section className="cpl-share-result"><div><CheckCircle2 size={19}/><div><b>Invitation link ready</b><small>Share it privately with the intended recipient.</small></div></div><input readOnly value={shareLink}/><div className="cpl-share-actions"><button onClick={copyLink}><Copy size={15}/>{copied?'Copied':'Copy link'}</button><button onClick={shareWhatsApp}>Share on WhatsApp</button></div></section>}
      {notice&&<p className="cpl-settings-success">{notice}</p>}
      <section className="cpl-invitations-list">
        <div className="cpl-list-heading"><div><h3>Leadership invitations</h3><p>Track pending, accepted, expired and revoked appointments.</p></div><button onClick={load} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
        {loading?<div className="cpl-list-empty">Loading invitations…</div>:items.length===0?<div className="cpl-list-empty">No leadership invitations have been created yet.</div>:<div className="cpl-invitation-rows">{items.map(item=>{
          const expired=item.status==='pending'&&new Date(item.expires_at).getTime()<=Date.now()
          const status=expired?'Expired':item.status.charAt(0).toUpperCase()+item.status.slice(1)
          return <article key={item.id} className="cpl-invitation-row"><div className="cpl-invitation-icon">{item.role==='treasurer'?<ShieldCheck size={19}/>:item.role==='coach'?<Trophy size={19}/>:<Users size={19}/>}</div><div className="cpl-invitation-details"><b>{item.role==='treasurer'?'Treasurer':item.role==='coach'?'Team Coach':'Secretary'}</b><span>{maskContact(item.invited_contact,item.invited_contact_type)} · {item.invited_contact_type==='email'?'Email':'Phone'}</span><small>Created {formatDate(item.created_at)} · Expires {formatDate(item.expires_at)}</small></div><span className={'cpl-invitation-status '+(expired?'expired':item.status)}>{status}</span>{item.status==='pending'&&!expired&&<button className="cpl-revoke" disabled={busy} onClick={()=>revoke(item.id)} aria-label="Revoke invitation"><XCircle size={16}/>Revoke</button>}</article>
        })}</div>}
      </section>
    </div>:<CPLLeagueOperations tab={tab} user={user}/>}
  </section>
}

export function CPLInvitationPage({ user }) {
  const [preview,setPreview]=useState(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [mode,setMode]=useState('signin')
  const [notice,setNotice]=useState('')
  const [phone,setPhone]=useState('')
  const [code,setCode]=useState('')
  const [verificationId,setVerificationId]=useState('')
  const token=decodeURIComponent(window.location.hash.split('/').pop()||'')

  useEffect(()=>{
    let active=true
    supabase.functions.invoke('cpl-leadership-invitations',{body:{action:'preview',token}})
      .then(({data,error})=>{if(error)throw error;if(active){setPreview(data);setError(data?.error||'')}})
      .catch(e=>{if(active)setError(e.message||'Could not load this invitation.')})
      .finally(()=>{if(active)setLoading(false)})
    return()=>{active=false}
  },[token])

  const refreshUser=async()=>{
    if(!auth?.currentUser)return
    await auth.currentUser.reload()
    await auth.currentUser.getIdToken(true)
    setNotice('Account status refreshed. Continue below.')
  }
  const accountSubmit=async e=>{
    e.preventDefault();setBusy(true);setError('');setNotice('')
    try{
      if(mode==='signup'){
        const credential=await createUserWithEmailAndPassword(auth,email.trim(),password)
        await sendEmailVerification(credential.user)
        setNotice('Account created. Verify your email using the link we sent, then return here and refresh your account status.')
      }else{
        await signInWithEmailAndPassword(auth,email.trim(),password)
        setNotice('Signed in. Continue with the invitation verification below.')
      }
    }catch(e){setError(e.message||'Could not complete account sign-in.')}
    finally{setBusy(false)}
  }
  const sendPhoneCode=async()=>{
    setBusy(true);setError('');setNotice('')
    try{
      const verifier=new RecaptchaVerifier(auth,'cpl-invite-recaptcha',{size:'invisible'})
      const id=await new PhoneAuthProvider(auth).verifyPhoneNumber(phone.trim(),verifier)
      setVerificationId(id);setNotice('Verification code sent to the phone number.')
    }catch(e){setError(e.message||'Could not send the verification code.')}
    finally{setBusy(false)}
  }
  const verifyPhone=async()=>{
    setBusy(true);setError('')
    try{
      const credential=PhoneAuthProvider.credential(verificationId,code.trim())
      await linkWithCredential(auth.currentUser,credential)
      await auth.currentUser.getIdToken(true)
      setNotice('Phone verified. You can now accept the invitation.')
    }catch(e){setError(e.message||'Phone verification failed.')}
    finally{setBusy(false)}
  }
  const accept=async()=>{
    setBusy(true);setError('');setNotice('')
    try{
      const {data,error}=await supabase.functions.invoke('cpl-leadership-invitations',{body:{action:'accept',token}})
      if(error)throw error
      if(data?.error)throw new Error(data.error)
      setNotice('Invitation accepted. Your '+data.role+' appointment is now active.')
      setPreview(current=>({...current,status:'accepted'}))
    }catch(e){setError(e.message||'Could not accept this invitation.')}
    finally{setBusy(false)}
  }
  const isEmail=preview?.contact_type==='email'
  const emailVerified=Boolean(user?.emailVerified)
  const phoneVerified=Boolean(user?.phoneNumber)
  const identityReady=isEmail?emailVerified:phoneVerified

  if(loading)return <main className="cpl-invite-page"><section className="cpl-invite-panel">Loading invitation…</section></main>
  if(preview?.status==='accepted')return <main className="cpl-invite-page"><section className="cpl-invite-panel"><div className="cpl-invite-emblem"><CheckCircle2/></div><span className="cpl-eyebrow">CHUKA PREMIER LEAGUE</span><h1>Appointment accepted</h1><p>Your <b>{preview.role==='treasurer'?'CPL Treasurer':preview.role==='coach'?'CPL Team Coach':'CPL Secretary'}</b> appointment is active. You can now continue to Chuka Comrades.</p><button className="cpl-settings-primary" onClick={()=>{window.location.hash='#/dashboard'}}>Continue to Chuka Comrades</button></section></main>
  if(!preview||preview.status!=='pending')return <main className="cpl-invite-page"><section className="cpl-invite-panel"><ShieldCheck size={30}/><h1>Invitation unavailable</h1><p>{preview?.status==='expired'?'This invitation has expired. Ask the Chairman to issue a new 7-day link.':preview?.status==='revoked'?'The Chairman has revoked this invitation.':preview?.status==='accepted'?'This invitation has already been accepted.':'This invitation is invalid.'}</p></section></main>
  return <main className="cpl-invite-page"><section className="cpl-invite-panel"><div className="cpl-invite-emblem"><Trophy/></div><span className="cpl-eyebrow">CHUKA PREMIER LEAGUE</span><h1>Leadership invitation</h1><p>You have been invited to serve as <b>{preview.role==='treasurer'?'CPL Treasurer':preview.role==='coach'?'CPL Team Coach':'CPL Secretary'}</b>.</p><div className="cpl-invite-expiry"><Clock3 size={15}/> Expires {formatDate(preview.expires_at)}</div>
    {!user?<><div className="cpl-invite-auth-tabs"><button className={mode==='signin'?'active':''} onClick={()=>setMode('signin')}>Sign in</button><button className={mode==='signup'?'active':''} onClick={()=>setMode('signup')}>Create account</button></div><form onSubmit={accountSubmit}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" minLength={6} value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="cpl-settings-primary" disabled={busy}>{busy?'Please wait…':mode==='signup'?'Create Chuka Comrades account':'Sign in'}</button></form></>:<div className="cpl-invite-verification">
      <div className="cpl-invite-account"><b>Signed in as</b><span>{user.email||user.phoneNumber||'Chuka Comrades account'}</span><small>{isEmail?(emailVerified?'Email verified':'Email not yet verified'):(phoneVerified?'Phone verified':'Phone not yet verified')}</small></div>
      {isEmail&&!emailVerified&&<div><p>Verify your email address before accepting this appointment.</p><button className="cpl-settings-secondary" onClick={()=>sendEmailVerification(user)}>Resend verification email</button><button className="cpl-settings-secondary" onClick={refreshUser}>I've verified my email</button></div>}
      {!isEmail&&!phoneVerified&&<div className="cpl-phone-verify"><p>Verify the phone number the Chairman invited. Enter it in international format.</p><label>Invited phone number<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+2547XXXXXXXX"/></label><div id="cpl-invite-recaptcha"></div>{!verificationId?<button className="cpl-settings-secondary" onClick={sendPhoneCode} disabled={busy||!phone.trim()}>Send verification code</button>:<><label>SMS verification code<input inputMode="numeric" value={code} onChange={e=>setCode(e.target.value)} placeholder="6-digit code"/></label><button className="cpl-settings-secondary" onClick={verifyPhone} disabled={busy||!code.trim()}>Verify phone number</button></>}</div>}
      {identityReady&&<button className="cpl-settings-primary" onClick={accept} disabled={busy}>{busy?'Accepting…':'Accept leadership appointment'}</button>}
    </div>}
    {error&&<div className="cpl-settings-error" role="alert">{error}</div>}{notice&&<div className="cpl-settings-success">{notice}</div>}
    <small className="cpl-invite-footnote">Opening this link does not grant access. The role becomes active only after the intended recipient verifies their contact and accepts.</small>
  </section></main>
}
