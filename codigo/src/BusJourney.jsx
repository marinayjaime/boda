import {useEffect,useRef,useState} from 'react';
import {Play,Pause} from '@phosphor-icons/react';

// Vídeo del trayecto Ermita de Portals → Finca S'Olivaret (Alaró): Mallorca dibujada a pluma y acuarela
// (codigo/trayecto-portals; `sh build.sh` allí regenera los .mp4/.jpg de public/video/).
// Horizontal en pantallas anchas, vertical en móvil. Sin sonido y en bucle mientras se ve.
const SOURCES={
 wide:{src:'./video/trayecto.mp4',poster:'./video/trayecto.jpg',w:1280,h:720},
 tall:{src:'./video/trayecto-vertical.mp4',poster:'./video/trayecto-vertical.jpg',w:720,h:1280},
};

export default function BusJourney({motion}){
 const box=useRef(null),vid=useRef(null),user=useRef(false);     // user: lo ha parado la persona; entonces no se reanuda solo
 const [tall]=useState(()=>window.matchMedia('(max-aspect-ratio: 4/5)').matches);
 const [playing,setPlaying]=useState(false);
 const v=tall?SOURCES.tall:SOURCES.wide;

 // En bucle siempre que se vea; fuera de pantalla se para (batería) y vuelve al entrar.
 useEffect(()=>{
  const el=vid.current;
  const io=new IntersectionObserver(([e])=>{
   if(e.intersectionRatio>=.25){if(motion&&!user.current&&el.paused)el.play().catch(()=>{});}
   else if(e.intersectionRatio<.05&&!el.paused)el.pause();
  },{threshold:[0,.05,.25,.6]});
  io.observe(box.current);return()=>io.disconnect();
 },[motion]);

 useEffect(()=>{if(!motion&&vid.current&&!vid.current.paused)vid.current.pause();},[motion]);

 const toggle=()=>{const el=vid.current;if(el.paused){user.current=false;el.play();}else{user.current=true;el.pause();}};

 return <div ref={box} className={`route-video ${tall?'is-tall':''}`}>
  <video ref={vid} muted loop playsInline preload="metadata" poster={v.poster} width={v.w} height={v.h}
   aria-label="Vídeo sin sonido, en bucle: Mallorca dibujada a pluma y acuarela. Se dibuja la Ermita de Portals, en Portals Nous, donde es la ceremonia; una línea roja cruza la isla hasta Alaró y se dibuja la Finca S'Olivaret, donde es la celebración."
   onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}>
   <source src={v.src} type="video/mp4"/>
  </video>
  <button type="button" className="route-video-button" onClick={toggle} aria-label={playing?'Pausar el vídeo del trayecto':'Reproducir el vídeo del trayecto'}>
   {playing?<Pause size={18} weight="fill"/>:<Play size={18} weight="fill"/>}
  </button>
 </div>;
}
