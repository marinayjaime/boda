import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowDown} from '@phosphor-icons/react';
import {createWash} from './wash.js';

// Portada: a la izquierda los nombres y la fecha; a la derecha, la película del trayecto en un panel sin marco
// (codigo/trayecto-portals con ?panel=1; `sh build.sh` allí regenera public/video/cabecera.*), en bucle y sin
// controles. En móvil, nombres arriba y la película debajo.
// Al entrar, en el sitio de la película hay una foto de Marina y Jaime y solo se ven sus nombres. A los dos
// segundos la foto se deshace como una aguada de acuarela (wash.js) y por los huecos asoma la película, que
// empieza en ese momento: el trazo de la isla nace de la rotura. Cualquier gesto la adelanta.
// Sin movimiento no hay foto ni vídeo: se enseña la lámina terminada.
const FILM={src:'./video/cabecera.mp4',still:'./video/cabecera.jpg',size:1200};
const PHOTO={src:'./assets/portada-pareja.jpg',rect:[.164,.08,.672,.84]};   // caja de la foto dentro del panel (4:5)
const HOLD=2300,WASH=3400;
const ALT="Mallorca dibujada a pluma y acuarela: la Ermita de Portals, en Portals Nous, donde es la ceremonia, y una línea roja que cruza la isla hasta la Finca S'Olivaret, en Alaró, donde es la celebración.";

export default function HeroExperience({motion}){
 const vid=useRef(null),cv=useRef(null),wash=useRef(null);
 const [phase,setPhase]=useState(motion?'cover':'open');          // cover → opening → open
 const [ready,setReady]=useState(false);                          // la foto ya está pintada
 const [flat,setFlat]=useState(false);                            // sin WebGL: la foto se va con un fundido
 const [stalled,setStalled]=useState(false);                      // el navegador no deja arrancar el vídeo: lámina fija

 useEffect(()=>{if(!motion)setPhase('open');},[motion]);
 // la foto: se carga, se pinta entera y espera
 useEffect(()=>{
  if(!motion)return;
  let dead=false;const im=new Image();
  im.onload=()=>{if(dead)return;const w=cv.current&&createWash(cv.current,im,PHOTO.rect);if(w){wash.current=w;w.draw(0);}else setFlat(true);setReady(true);};
  im.onerror=()=>{if(!dead)setPhase('open');};
  im.src=PHOTO.src;
  return()=>{dead=true;wash.current=null;};
 },[motion]);
 useEffect(()=>{
  if(phase==='open'||!cv.current||!window.ResizeObserver)return;
  const ro=new ResizeObserver(()=>wash.current?.draw());ro.observe(cv.current);return()=>ro.disconnect();
 },[phase,flat]);
 useEffect(()=>{if(phase!=='cover'||!ready)return;const id=setTimeout(()=>setPhase('opening'),HOLD);return()=>clearTimeout(id);},[phase,ready]);
 useEffect(()=>{
  if(phase!=='cover')return;
  const go=()=>setPhase('opening'),ev=['wheel','touchmove','keydown','pointerdown'];
  ev.forEach(e=>window.addEventListener(e,go,{passive:true}));return()=>ev.forEach(e=>window.removeEventListener(e,go));
 },[phase]);
 // la rotura: la película arranca a la vez, así su primer trazo sale por los huecos de la foto
 useEffect(()=>{
  if(phase!=='opening')return;
  const start=setTimeout(()=>vid.current?.play().catch(()=>setStalled(true)),450);   // el trazo sale cuando la aguada ya ha abierto hueco
  const t0=performance.now();let raf;
  const tick=now=>{const t=Math.min(1,(now-t0)/WASH);wash.current?.draw(.55*t+.45*t*t*(3-2*t));if(t<1)raf=requestAnimationFrame(tick);else setPhase('open');};
  raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);clearTimeout(start);};
 },[phase]);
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

 const [x,y,w,h]=PHOTO.rect;
 return <section className={`cine-hero ${phase==='cover'?'is-covered':phase==='opening'?'is-revealing':''}`} id="inicio" aria-labelledby="hero-title">
  <div className="cine-copy">
   <h1 id="hero-title">Marina <em>&</em> Jaime</h1>
   <p className="cine-date">Sábado, 3 de julio de 2027</p>
   <p className="cine-place">Mallorca</p>
   <div className="cine-actions"><a href="#confirmar" className="button">Confirmar asistencia</a><a href="#guardar-fecha" className="cine-scroll" aria-label="Seguir bajando"><ArrowDown size={22} weight="light"/></a></div>
  </div>
  <div className="cine-panel">
   {motion
    ?<video ref={vid} className="cine-film" muted loop playsInline preload="auto" poster={stalled?FILM.still:undefined} width={FILM.size} height={FILM.size} aria-label={`Vídeo sin sonido, en bucle. ${ALT}`} disablePictureInPicture tabIndex={-1}><source src={FILM.src} type="video/mp4"/></video>
    :<img className="cine-film" src={FILM.still} width={FILM.size} height={FILM.size} alt={ALT}/>}
   {motion&&phase!=='open'&&(flat
    ?<img className={`cine-photo is-flat ${ready?'is-ready':''}`} src={PHOTO.src} alt="" aria-hidden="true" style={{left:`${x*100}%`,top:`${y*100}%`,width:`${w*100}%`,height:`${h*100}%`}}/>
    :<canvas ref={cv} className={`cine-photo ${ready?'is-ready':''}`} aria-hidden="true"/>)}
  </div>
 </section>;
}
