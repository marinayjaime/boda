import {useEffect,useRef,useState} from 'react';

// Cabecera: la película del trayecto (codigo/trayecto-portals; `sh build.sh` allí regenera public/video/trayecto*),
// en bucle, sin botón ni forma de pararla. Al entrar en la web la tapa es una foto de Marina y Jaime, con sus
// nombres debajo; a los dos segundos se abre como la tapa de una invitación (gira sobre su lomo) y queda
// la página, donde la pluma empieza a dibujar. Cualquier gesto la abre antes.
// Sin movimiento no hay tapa ni vídeo: se enseña la lámina terminada.
const FILM={
 wide:{src:'./video/trayecto.mp4',poster:'./video/trayecto.jpg',w:1920,h:1080},
 tall:{src:'./video/trayecto-vertical.mp4',poster:'./video/trayecto-vertical.jpg',w:720,h:1280},
};
const HOLD=2400,OPEN=1700;
const ALT="Mallorca dibujada a pluma y acuarela: la Ermita de Portals, en Portals Nous, donde es la ceremonia, y una línea roja que cruza la isla hasta la Finca S'Olivaret, en Alaró, donde es la celebración.";

export default function HeroExperience({motion}){
 const box=useRef(null),vid=useRef(null);
 const [tall]=useState(()=>window.matchMedia('(max-aspect-ratio: 4/5)').matches);
 const [phase,setPhase]=useState(motion?'cover':'open');          // cover → opening → open
 const [ready,setReady]=useState(false);                          // la foto ya está cargada
 const f=tall?FILM.tall:FILM.wide;

 useEffect(()=>{if(!motion)setPhase('open');},[motion]);
 // la tapa espera a su foto (como mucho 2,5 s), se sostiene y se abre
 useEffect(()=>{if(phase!=='cover')return;const id=setTimeout(()=>setReady(true),2500);return()=>clearTimeout(id);},[phase]);
 // la película arranca medio segundo antes de abrir: al destaparla, la pluma ya va por la costa
 useEffect(()=>{if(phase!=='cover'||!ready)return;const a=setTimeout(()=>vid.current?.play().catch(()=>{}),HOLD-500),b=setTimeout(()=>setPhase('opening'),HOLD);return()=>{clearTimeout(a);clearTimeout(b);};},[phase,ready]);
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
  io.observe(box.current);return()=>io.disconnect();
 },[motion,phase]);

 return <section ref={box} className={`cine-hero ${tall?'is-tall':'is-wide'} ${phase==='opening'?'is-revealing':''}`} id="inicio" aria-labelledby="hero-title">
  <h1 id="hero-title" className="sr-only">Marina y Jaime. Sábado, 3 de julio de 2027, Mallorca.</h1>
  {motion
   ?<video ref={vid} className="cine-film" muted loop playsInline preload="auto" poster={f.poster} width={f.w} height={f.h} aria-label={`Vídeo sin sonido, en bucle. ${ALT}`} disablePictureInPicture tabIndex={-1}><source src={f.src} type="video/mp4"/></video>
   :<img className="cine-film" src={f.poster} width={f.w} height={f.h} alt={ALT}/>}
  {phase!=='open'&&<div className={`cine-cover ${ready?'is-ready':''} ${phase==='opening'?'is-opening':''}`} aria-hidden="true">
   <div className="cine-card"><div className="cine-leaf"><img src="./assets/story-05.jpg" alt="" width="750" height="1000" fetchPriority="high" onLoad={()=>setReady(true)} onError={()=>setReady(true)}/><span className="cine-leaf-back"/></div></div>
   <p className="cine-names">Marina <em>&</em> Jaime</p>
   <p className="cine-when">Sábado, 3 de julio de 2027</p>
  </div>}
 </section>;
}
