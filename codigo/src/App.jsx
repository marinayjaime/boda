import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { List, X, Plus, Minus, CalendarBlank, Sun, Moon, Drop, Check, Copy, SpotifyLogo } from '@phosphor-icons/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import content from './content.json';
import { RSVP_CONFIG, WEDDING_DATE } from './config';
import HeroExperience from './HeroExperience.jsx';
import {VenueChapter,StayExplorer} from './WeddingChapters.jsx';
import Select from './Select.jsx';
 
gsap.registerPlugin(ScrollTrigger);
const TRANSPORT=['Sí','No','Aún no lo sé'];
const asset=p=>'./'+p;
const external={target:'_blank',rel:'noopener noreferrer'};

function useMotion(){
  const [motion,setMotion]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const f=()=>setMotion(!m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
  return [motion,setMotion];
}
function Countdown(){
  const [remaining,setRemaining]=useState(()=>Math.max(0,new Date(WEDDING_DATE)-Date.now()));
  useEffect(()=>{const id=setInterval(()=>setRemaining(Math.max(0,new Date(WEDDING_DATE)-Date.now())),1000);return()=>clearInterval(id);},[]);
  const s=Math.floor(remaining/1000), values=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
  return <div className="countdown" role="timer" aria-label="Cuenta atrás para la boda">{values.map((n,i)=><div key={i}><span>{String(n).padStart(2,'0')}</span><small>{['Días','Horas','Min','Seg'][i]}</small></div>)}</div>;
}
function Header(){
  const [open,setOpen]=useState(false);const ref=useRef(null);const toggle=useRef(null);
  useEffect(()=>{if(!open)return;const onKey=e=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}if(e.key==='Tab'&&ref.current){const links=[toggle.current,...ref.current.querySelectorAll('a')];const first=links[0],last=links.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey);},[open]);
  return <header className="nav"><a className="brand" href="#inicio" aria-label="Marina y Jaime, inicio" onClick={()=>setOpen(false)}>M&J</a><nav ref={ref} id="navigation" className={open?'open':''} aria-label="Principal">{content.nav.map(n=><a key={n.href} href={n.href} onClick={()=>setOpen(false)} className={n.href==='#confirmar'?'button button--small':''}>{n.label}</a>)}</nav><button ref={toggle} className="menu-toggle icon-button" aria-label={open?'Cerrar menú':'Abrir menú'} aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(v=>!v)}>{open?<X size={24}/>:<List size={24}/>}</button></header>;
}
// Franja compacta. El texto de cada dato viene como «valor + matiz» («~4% prácticamente nula»): se separa para dar peso solo a la cifra.
function Weather(){const icons=[Sun,Moon,Drop,Sun];return <section id="tiempo" className="weather" aria-labelledby="weather-title"><div className="weather-strip reveal"><div className="weather-head"><h2 id="weather-title">Tiempo <em>previsto.</em></h2><p className="weather-note">Para que sepas qué maleta hacer: medias orientativas de julio. La previsión del día se conocerá más adelante.</p></div><dl className="weather-grid">{content.weather.map((w,i)=>{const Icon=icons[i];const [,value,extra]=w.text.match(/^(\S+(?: al día)?)\s*(.*)$/);return <div key={w.title}><Icon size={22} weight="thin" aria-hidden="true"/><dt>{w.title}</dt><dd>{value}{extra&&<small>{extra}</small>}</dd></div>;})}</dl></div></section>;}
function RSVP({stats,setStats,setMessages}){
 const [state,setState]=useState('idle'),[status,setStatus]=useState(''),[plus,setPlus]=useState(null),[attending,setAttending]=useState(null),[transport,setTransport]=useState(''),[done,setDone]=useState(false);const abortRef=useRef(null);const endpoint=RSVP_CONFIG.endpoint;
 useEffect(()=>()=>abortRef.current?.abort(),[]);
 // Al plegar o desplegar campos cambia el alto de la página: se recalcula dónde aparecen las secciones de debajo.
 useEffect(()=>{ScrollTrigger.refresh();},[attending]);
 async function submit(e){e.preventDefault();if(state==='sending')return;const form=e.currentTarget;if(!form.reportValidity())return;const data=new FormData(form);if(data.get('_gotcha'))return;data.set('Email',String(data.get('Acompañante')||'').trim());setState('sending');setStatus('');setDone(false);
 if(RSVP_CONFIG.demo){setState('demo');setDone(true);setStatus('Prueba completada. Tu respuesta no se ha enviado ni guardado.');return;}
 const controller=new AbortController();abortRef.current=controller;const timeout=setTimeout(()=>controller.abort(),18000);
 try{await fetch(endpoint,{method:'POST',mode:'no-cors',body:data,signal:controller.signal});setState('sent');setDone(true);setStatus(attending===false?'Tu respuesta se ha enviado. ¡Gracias por avisarnos!':'Tu confirmación se ha enviado. ¡Gracias por acompañarnos!');if(stats)setStats(s=>({canciones:s.canciones+(String(data.get('Canción')||'').trim()?1:0)}));const texto=String(data.get('Mensaje')||'').trim();if(texto)setMessages(m=>[{nombre:String(data.get('Nombre')||'').trim().split(/\s+/)[0],texto},...m]);form.reset();setPlus(null);if(attending)setAttending(null);setTransport('');}catch{setState('error');setStatus('No hemos podido verificar el envío. Revisa tu conexión antes de volver a intentarlo.');}finally{clearTimeout(timeout);}
 }
 return <section id="confirmar" className="rsvp section" aria-labelledby="rsvp-title"><div className="rsvp-layout"><div className="rsvp-copy reveal"><h2 id="rsvp-title">¿Te <em>vienes?</em></h2><h3>Confirma tu asistencia</h3><p>{content.rsvpIntro}</p><img className="rsvp-photo" src="./assets/rsvp-pareja.jpg" alt="Marina y Jaime, muy juntos, sonriendo a la cámara" width="880" height="1100" loading="lazy"/></div><div className="rsvp-right reveal">{RSVP_CONFIG.demo&&<p className="demo-note">Modo de prueba · No se envían respuestas.</p>}<form id="rsvpForm" onSubmit={submit} onInput={()=>setDone(false)}><div className="field"><label htmlFor="name">Nombre y apellidos <span>*</span></label><input id="name" name="Nombre" required autoComplete="name"/></div><fieldset className="field"><legend>¿Asistirás? <span>*</span></legend><div className="radio-group"><label><input type="radio" name="Asistencia" value="Sí, allí estaré" required onChange={()=>setAttending(true)}/><span>Sí, allí estaré</span></label><label><input type="radio" name="Asistencia" value="No podré asistir" required onChange={()=>setAttending(false)}/><span>No podré asistir</span></label></div></fieldset><fieldset className="rsvp-rest" hidden={attending===false} disabled={attending===false}><fieldset className="field"><legend>¿Vienes con acompañante? {attending&&<span>*</span>}</legend><div className="radio-group"><label><input type="radio" name="Acompañado" value="Sí" required={attending} checked={plus===true} onChange={()=>setPlus(true)}/><span>Sí</span></label><label><input type="radio" name="Acompañado" value="No" required={attending} checked={plus===false} onChange={()=>setPlus(false)}/><span>No</span></label></div></fieldset><div className={`plus-one ${plus?'is-open':''}`} inert={!plus}><div><div className="field"><label htmlFor="plusone">Nombre y apellidos de tu acompañante <span>*</span></label><input id="plusone" name="Acompañante" required={!!plus} disabled={!plus} autoComplete="off"/></div></div></div><div className="field"><label htmlFor="transport">¿Necesitarás transporte? <span>*</span></label><Select id="transport" name="Transporte" required placeholder="Selecciona una opción" options={TRANSPORT} value={transport} onChange={v=>{setTransport(v);setDone(false);}}/></div><div className="field"><label htmlFor="allergies">Alergias o restricciones alimentarias</label><textarea id="allergies" name="Alergias" rows="2" placeholder="Celiaquía, intolerancias, vegetariano/a, vegano/a…"/></div><div className="field"><label htmlFor="song">Una canción que no puede faltar en la fiesta</label><input id="song" name="Canción" placeholder="Título — Artista"/></div><div className="field"><label htmlFor="message">Un mensaje para los novios</label><textarea id="message" name="Mensaje" rows="3" maxLength="300" placeholder="Lo que quieras contarnos…"/></div></fieldset><input className="honeypot" type="text" name="_gotcha" tabIndex="-1" autoComplete="off" aria-hidden="true"/><button className={`button submit-button${state==='sending'?' is-sending':done?' is-sent':''}`} disabled={state==='sending'}><span className="submit-label" key={state==='sending'?'s':done?'d':'i'}>{state==='sending'?'Enviando…':done?'Confirmación enviada':'Enviar confirmación'}</span>{done&&state!=='sending'&&<svg className="submit-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.6 9.8 18 19.5 6.6" pathLength="1"/></svg>}</button><p className={`form-status ${state}`} role="status" aria-live="polite">{status}</p></form><div className="rsvp-stats"><SpotifyLogo size={40} weight="fill" aria-hidden="true"/><span>{stats?stats.canciones:'—'}</span><p>canciones enviadas</p></div></div></div></section>;
}
// El regalo, justo después del formulario y sin ruido: el IBAN, un botón para copiarlo y un mensajito que lo confirma.
function Gift(){
 const [toast,setToast]=useState({on:false,ok:true}),timer=useRef(0),iban=content.gift.iban;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 async function copy(){
  const plain=iban.replace(/\s/g,'');let ok=false;
  try{await navigator.clipboard.writeText(plain);ok=true;}
  catch{try{const t=document.createElement('textarea');t.value=plain;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();}catch{ok=false;}}
  setToast({on:true,ok});clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(t=>({...t,on:false})),ok?2600:5200);
 }
 return <section id="regalo" className="gift section" aria-labelledby="gift-title"><div className="gift-inner reveal">
  <h2 id="gift-title">Vuestra presencia es <em>nuestro mejor regalo.</em></h2>
  <p>{content.gift.intro}</p>
  <div className="gift-iban">
   <p className="gift-account"><span className="gift-label">IBAN</span><span className="gift-number">{iban}</span></p>
   <button type="button" className="gift-copy" onClick={copy}>{toast.on&&toast.ok?<Check size={17}/>:<Copy size={17}/>}<span>Copiar</span></button>
   <p className={`gift-toast${toast.on?' is-on':''}${toast.ok?'':' is-fail'}`} role="status" aria-live="polite">{toast.on?(toast.ok?'IBAN copiado':'No se ha podido copiar. Selecciona el número y cópialo a mano.'):''}</p>
  </div>
 </div></section>;
}
function FAQ(){const [open,setOpen]=useState(new Set([0]));return <section className="faq section" id="faq" aria-labelledby="faq-title"><div className="faq-heading reveal"><p className="eyebrow">Antes de que preguntes</p><h2 id="faq-title">Preguntas <em>frecuentes.</em></h2></div><div className="faq-list reveal">{content.faq.map((q,i)=><div className="faq-item" key={q.question}><h3><button aria-expanded={open.has(i)} aria-controls={`faq-answer-${i}`} onClick={()=>setOpen(s=>{const next=new Set(s);next.has(i)?next.delete(i):next.add(i);return next;})}><span>{q.question}</span>{open.has(i)?<Minus size={20}/>:<Plus size={20}/>}</button></h3><div id={`faq-answer-${i}`} hidden={!open.has(i)} className="faq-answer"><p>{q.question.startsWith('Tengo una alergia')?<>Indícanoslo en el <a href="#confirmar">formulario de confirmación</a>, en el campo «Alergias o restricciones alimentarias», y lo tendremos en cuenta.</>:q.answer}</p></div></div>)}</div></section>;}
// Firmas corregidas a mano: quien escribió solo «M» en el formulario es Mari Luz. Se mira también el texto, por si otra persona firma igual.
const signature=(name,text)=>name==='M'&&text.includes('mí niña de novia')?'Mari Luz':name;
// CSV de una columna: cada celda es «Nombre | mensaje»; las que llevan comas, comillas o saltos de línea vienen entre comillas. El más nuevo, primero.
function parseMessages(csv){
 return [...csv.matchAll(/(?:^|\n)(?:"((?:[^"]|"")*)"|([^\r\n]*))/g)].map(m=>(m[1]!==undefined?m[1].replace(/""/g,'"'):m[2]).trim()).map(c=>{const i=c.indexOf(' | ');return i<0?null:{nombre:signature(c.slice(0,i).trim(),c.slice(i+3)),texto:c.slice(i+3).trim()};}).filter(m=>m?.texto).reverse();
}
// Pie: los mensajes del formulario, pasando despacio de derecha a izquierda. Sin mensajes no hay pie.
// La tira va duplicada para que el bucle no tenga costura; la copia no existe para los lectores de pantalla.
function Messages({items,motion}){
 const view=useRef(null),group=useRef(null),track=useRef(null),pos=useRef(0);
 // Avanza sola a 45 px/s y se puede arrastrar (dedo, ratón o trackpad). Al soltar conserva el impulso y vuelve poco a poco a su paso.
 useEffect(()=>{
  const win=view.current,strip=track.current,one=group.current;if(!motion||!win||!strip||!one)return;
  const PACE=-45;let width=one.getBoundingClientRect().width,speed=PACE,drag=null,last=0,raf=0;
  const draw=()=>{if(width>0){pos.current%=width;if(pos.current>0)pos.current-=width;}strip.style.transform=`translate3d(${pos.current}px,0,0)`;};
  const tick=now=>{const dt=Math.min(.05,(now-(last||now))/1000);last=now;if(!drag){speed+=(PACE-speed)*(1-Math.exp(-dt/.45));pos.current+=speed*dt;draw();}raf=requestAnimationFrame(tick);};
  const down=e=>{if(drag||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,t:e.timeStamp};speed=0;win.setPointerCapture(e.pointerId);win.classList.add('is-dragging');};
  const move=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dt=Math.max(1,e.timeStamp-drag.t)/1000;if(!dx)return;pos.current+=dx;speed=speed*.6+dx/dt*.4;drag.x=e.clientX;drag.t=e.timeStamp;draw();};
  // Si el dedo se ha quedado quieto antes de soltar, no hay impulso.
  const up=e=>{if(!drag||e.pointerId!==drag.id)return;speed=e.timeStamp-drag.t>90?0:Math.max(-2200,Math.min(2200,speed));drag=null;win.classList.remove('is-dragging');};
  const wheel=e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();pos.current-=e.deltaX;speed=0;draw();};
  const size=new ResizeObserver(()=>{width=one.getBoundingClientRect().width;});size.observe(one);
  // Fuera de la pantalla no gasta batería.
  const seen=new IntersectionObserver(([e])=>{cancelAnimationFrame(raf);last=0;if(e.isIntersecting)raf=requestAnimationFrame(tick);});seen.observe(win);
  const on=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['wheel',wheel]];
  on.forEach(([n,f])=>win.addEventListener(n,f,{passive:false}));
  return()=>{cancelAnimationFrame(raf);size.disconnect();seen.disconnect();on.forEach(([n,f])=>win.removeEventListener(n,f));win.classList.remove('is-dragging');strip.style.transform='';};
 },[motion,items]);
 const list=copy=><ul className="messages-group" ref={copy?null:group} aria-hidden={copy||undefined}>{items.map((m,i)=><li key={i} className={m.texto.length<=45?'is-short':m.texto.length>150?'is-long':undefined}><p>{m.texto}</p>{m.nombre&&<span>{m.nombre}</span>}</li>)}</ul>;
 return <footer className="messages" aria-labelledby="messages-title"><div className="messages-head"><h2 id="messages-title">Vuestros <em>mensajes.</em></h2></div><div ref={view} className={`messages-window${motion?' is-moving':''}`} tabIndex={motion?undefined:0} role={motion?undefined:'group'} aria-label={motion?undefined:'Mensajes'}><div className="messages-track" ref={track}>{list(false)}{motion&&list(true)}</div></div></footer>;
}
export function App(){
 const [motion]=useMotion();const root=useRef(null);
 // El contador de canciones (Apps Script) y los mensajes del pie (pestaña publicada de la hoja; Google tarda unos minutos en refrescarla).
 const [stats,setStats]=useState(null),[messages,setMessages]=useState([]);
 // Google falla de vez en cuando al servir la pestaña: hasta tres intentos.
 useEffect(()=>{const controller=new AbortController();let timer=0;
  const load=tries=>fetch(RSVP_CONFIG.messages,{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{const list=parseMessages(t);if(!list.length)throw 0;setMessages(own=>[...own,...list]);}).catch(()=>{if(tries>1&&!controller.signal.aborted)timer=setTimeout(load,2500,tries-1);});
  load(3);return()=>{controller.abort();clearTimeout(timer);};
 },[]);
 useEffect(()=>{if(RSVP_CONFIG.demo)return;const controller=new AbortController();fetch(RSVP_CONFIG.endpoint,{signal:controller.signal}).then(r=>r.ok?r.json():Promise.reject()).then(d=>setStats({canciones:Number(d.canciones)||0})).catch(()=>{});return()=>controller.abort();},[]);
 useEffect(()=>{document.documentElement.dataset.motion=motion?'on':'off';if(!motion)return;const ctx=gsap.context(()=>{gsap.utils.toArray('.reveal').forEach(el=>gsap.from(el,{y:32,opacity:0,duration:.95,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 96%',once:true},clearProps:'all'}));},root);return()=>ctx.revert();},[motion]);
 return <div ref={root}><a className="skip-link" href="#detalles">Saltar al contenido</a><Header/><main><HeroExperience motion={motion}/><section className="save-date section" id="guardar-fecha" aria-label="Guardar la fecha"><div className="reveal"><p className="eyebrow">Sábado, 3 de julio de 2027</p><h2>Ya queda <em>menos.</em></h2></div><Countdown/><div className="calendar-links reveal"><CalendarBlank size={23} weight="thin"/><a href={content.googleCalendar} {...external} className="text-link">Añadir a Google Calendar</a><a className="text-link" href="./boda-marina-jaime.ics" download="boda-marina-jaime.ics">Añadir a Apple Calendar</a></div></section><VenueChapter motion={motion}/><Weather/><StayExplorer/><RSVP stats={stats} setStats={setStats} setMessages={setMessages}/><Gift/><FAQ/></main>{messages.length>0&&<Messages items={messages} motion={motion}/>}</div>;
}
