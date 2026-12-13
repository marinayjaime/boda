import {useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowUpRight} from '@phosphor-icons/react';

// Portada: a la izquierda los nombres y la fecha; a la derecha, la película del trayecto en un panel sin marco
// (codigo/trayecto-portals con ?panel=1; `sh build.sh` allí regenera public/video/cabecera.*), en bucle y sin
// controles. En móvil, nombres arriba y la película debajo.
// Al entrar en la web la tapa es una foto de Marina y Jaime; a los dos segundos se abre como la cubierta de una
// invitación y la película empieza desde el principio. Cualquier gesto la abre antes.
// Sin movimiento no hay tapa ni vídeo: se enseña la lámina terminada.
const FILM={src:'./video/cabecera.mp4',still:'./video/cabecera.jpg',size:1200};
const HOLD=2400,OPEN=2900;
const ALT="Mallorca dibujada a pluma y acuarela: la Ermita de Portals, en Portals Nous, donde es la ceremonia, y una línea roja que cruza la isla hasta la Finca S'Olivaret, en Alaró, donde es la celebración.";

export default function HeroExperience({motion}){
 const box=useRef(null),vid=useRef(null);
 const [phase,setPhase]=useState(motion?'cover':'open');          // cover → opening → open
 const [ready,setReady]=useState(false);                          // la foto de la tapa ya está cargada

 useEffect(()=>{if(!motion)setPhase('open');},[motion]);
 // la tapa espera a su foto (como mucho 2,5 s), se sostiene y se abre; la película arranca justo antes
 useEffect(()=>{if(phase!=='cover')return;const id=setTimeout(()=>setReady(true),2500);return()=>clearTimeout(id);},[phase]);
 useEffect(()=>{if(phase!=='cover'||!ready)return;const a=setTimeout(()=>vid.current?.play().catch(()=>{}),HOLD-350),b=setTimeout(()=>setPhase('opening'),HOLD);return()=>{clearTimeout(a);clearTimeout(b);};},[phase,ready]);
 useEffect(()=>{
  if(phase!=='cover')return;
  const go=()=>setPhase('opening'),ev=['wheel','touchmove','keydown','pointerdown'];
  ev.forEach(e=>window.addEventListener(e,go,{passive:true}));return()=>ev.forEach(e=>window.removeEventListener(e,go));
 },[phase]);
 useEffect(()=>{
  if(phase!=='opening')return;
  if(vid.current?.paused)vid.current.play().catch(()=>{});
  const id=setTimeout(()=>setPhase('open'),OPEN);return()=>clearTimeout(id);
 },[phase]);
 useEffect(()=>{const el=document.documentElement;el.classList.toggle('is-intro',phase==='cover');return()=>el.classList.remove('is-intro');},[phase]);
 // en bucle mientras se ve; fuera de pantalla descansa y vuelve sola
 useEffect(()=>{
  if(!motion||phase==='cover')return;
  const el=vid.current;if(!el)return;
  const io=new IntersectionObserver(([e])=>{
   if(e.intersectionRatio>=.12){if(el.paused)el.play().catch(()=>{});}
   else if(e.intersectionRatio<.02&&!el.paused)el.pause();
  },{threshold:[0,.02,.12,.5]});
  io.observe(el);return()=>io.disconnect();
 },[motion,phase]);

 return <section ref={box} className={`cine-hero ${phase==='cover'?'is-covered':phase==='opening'?'is-revealing':''}`} id="inicio" aria-labelledby="hero-title">
  <div className="cine-copy">
   <h1 id="hero-title">Marina <em>&</em> Jaime</h1>
   <p className="cine-date">Sábado, 3 de julio de 2027</p>
   <p className="cine-place">Mallorca · Portals Nous · Alaró</p>
   <div className="cine-actions"><a href="#confirmar" className="button">Confirmar asistencia <ArrowUpRight size={18}/></a><a href="#detalles" className="text-link">Ver los detalles <ArrowDown size={16}/></a></div>
  </div>
  <div className="cine-panel">
   {motion
    ?<video ref={vid} className="cine-film" muted loop playsInline preload="auto" poster={FILM.still} width={FILM.size} height={FILM.size} aria-label={`Vídeo sin sonido, en bucle. ${ALT}`} disablePictureInPicture tabIndex={-1}><source src={FILM.src} type="video/mp4"/></video>
    :<img className="cine-film" src={FILM.still} width={FILM.size} height={FILM.size} alt={ALT}/>}
  </div>
  {phase!=='open'&&<div className={`cine-cover ${ready?'is-ready':''} ${phase==='opening'?'is-opening':''}`} aria-hidden="true">
   <div className="cine-card"><div className="cine-leaf"><img src="./assets/story-05.jpg" alt="" width="750" height="1000" fetchPriority="high" onLoad={()=>setReady(true)} onError={()=>setReady(true)}/><span className="cine-leaf-back"/></div></div>
   <p className="cine-names">Marina <em>&</em> Jaime</p>
   <p className="cine-when">Sábado, 3 de julio de 2027</p>
  </div>}
 </section>;
}
