import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowDown} from '@phosphor-icons/react';

// Portada: a la izquierda los nombres y la fecha; a la derecha, la película del trayecto en un panel sin marco
// (codigo/trayecto-portals con ?panel=1&intro=1; `sh build.sh` allí regenera public/video/cabecera*), en bucle y sin
// controles. En móvil, nombres arriba y la película debajo.
// La película empieza con una foto de Marina y Jaime: la pluma la dibuja encima, llega la aguada y la cámara viaja,
// sin corte, del último trazo del retrato al primer trazo de la isla. Todo eso va dentro del propio vídeo.
// Al entrar solo se ven los nombres y la foto; cuando la pluma empieza a dibujar entran el menú, la fecha y el botón.
// Cualquier gesto lo adelanta. Sin movimiento no hay vídeo: se enseña la lámina terminada.
const FILM={src:'./video/cabecera.mp4',first:'./video/cabecera-inicio.jpg',still:'./video/cabecera.jpg',size:1200};
const HOLD=1500,OPEN=3000;      // lo que se sostiene la foto sola (la pluma empieza en el segundo 1,4) y lo que tarda en entrar lo demás
const ALT="Una foto de Marina y Jaime que una pluma convierte en dibujo; después, Mallorca dibujada a pluma y acuarela: la Ermita de Portals, en Portals Nous, donde es la ceremonia, y una línea roja que cruza la isla hasta la Finca S'Olivaret, en Alaró, donde es la celebración.";
const ALT_STILL="Mallorca dibujada a pluma y acuarela: la Ermita de Portals, en Portals Nous, donde es la ceremonia, y una línea roja que cruza la isla hasta la Finca S'Olivaret, en Alaró, donde es la celebración.";

export default function HeroExperience({motion}){
 const vid=useRef(null);
 const [phase,setPhase]=useState(motion?'cover':'open');          // cover → opening → open
 const [rolling,setRolling]=useState(false);                      // la película ya corre
 const [stalled,setStalled]=useState(false);                      // el navegador no deja arrancar el vídeo: lámina fija

 useEffect(()=>{if(!motion)setPhase('open');},[motion]);
 // arranca sola; si no puede, se queda la lámina terminada
 useEffect(()=>{if(motion)vid.current?.play().catch(()=>setStalled(true));},[motion]);
 // la foto se sostiene un momento; si el vídeo tarda o no arranca, la portada no espera más de 3,5 s
 useEffect(()=>{
  if(phase!=='cover')return;
  const id=setTimeout(()=>setPhase('opening'),rolling?HOLD:stalled?600:3500);return()=>clearTimeout(id);
 },[phase,rolling,stalled]);
 useEffect(()=>{
  if(phase!=='cover')return;
  const go=()=>setPhase('opening'),ev=['wheel','touchmove','keydown','pointerdown'];
  ev.forEach(e=>window.addEventListener(e,go,{passive:true}));return()=>ev.forEach(e=>window.removeEventListener(e,go));
 },[phase]);
 useEffect(()=>{if(phase!=='opening')return;const id=setTimeout(()=>setPhase('open'),OPEN);return()=>clearTimeout(id);},[phase]);
 useLayoutEffect(()=>{const el=document.documentElement;el.classList.toggle('is-intro',phase==='cover');return()=>el.classList.remove('is-intro');},[phase]);
 // en bucle mientras se ve; fuera de pantalla descansa y vuelve sola
 useEffect(()=>{
  if(!motion||phase==='cover')return;
  const el=vid.current;if(!el)return;
  const io=new IntersectionObserver(([e])=>{
   if(e.intersectionRatio>=.12){if(el.paused)el.play().catch(()=>setStalled(true));}
   else if(e.intersectionRatio<.02&&!el.paused)el.pause();
  },{threshold:[0,.02,.12,.5]});
  io.observe(el);return()=>io.disconnect();
 },[motion,phase]);

 return <section className={`cine-hero ${phase==='cover'?'is-covered':phase==='opening'?'is-revealing':''}`} id="inicio" aria-labelledby="hero-title">
  <div className="cine-copy">
   <h1 id="hero-title">Marina <em>&</em> Jaime</h1>
   <p className="cine-date">Sábado, 3 de julio de 2027</p>
   <p className="cine-place">Mallorca</p>
   <div className="cine-actions"><a href="#confirmar" className="button">Confirmar asistencia</a><a href="#guardar-fecha" className="cine-scroll" aria-label="Seguir bajando"><ArrowDown size={22} weight="light"/></a></div>
  </div>
  <div className="cine-panel">
   {motion
    ?<video ref={vid} className="cine-film" muted loop playsInline preload="auto" poster={stalled?FILM.still:FILM.first} width={FILM.size} height={FILM.size} aria-label={`Vídeo sin sonido, en bucle. ${ALT}`} disablePictureInPicture tabIndex={-1} onPlaying={()=>setRolling(true)}><source src={FILM.src} type="video/mp4"/></video>
    :<img className="cine-film" src={FILM.still} width={FILM.size} height={FILM.size} alt={ALT_STILL}/>}
  </div>
 </section>;
}
