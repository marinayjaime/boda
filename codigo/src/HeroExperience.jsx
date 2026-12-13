import {useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowUpRight} from '@phosphor-icons/react';

// Portada «de película»: la misma Mallorca a pluma y acuarela del vídeo del trayecto se dibuja sola
// bajo el título (codigo/trayecto-portals con ?hero=1; `sh build.sh` allí regenera public/video/portada*).
// Horizontal: el título ocupa el hueco de arriba a la izquierda, sobre el mar. Vertical: título arriba, isla en medio.
// Se reproduce una vez y se queda en el último fotograma; sin movimiento (o si el navegador no deja
// reproducir), se enseña directamente la lámina terminada.
const FILM={
 wide:{src:'./video/portada.mp4',still:'./video/portada.jpg',w:1920,h:1080},
 tall:{src:'./video/portada-vertical.mp4',still:'./video/portada-vertical.jpg',w:1080,h:2160},
};

export default function HeroExperience({motion}){
 const vid=useRef(null);
 const [tall]=useState(()=>window.matchMedia('(max-aspect-ratio: 4/5)').matches);
 const [still,setStill]=useState(!motion);
 const f=tall?FILM.tall:FILM.wide;
 useEffect(()=>{if(!motion){setStill(true);return;}const el=vid.current;if(el)el.play().catch(()=>setStill(true));},[motion]);
 return <section className={`cine-hero ${tall?'is-tall':'is-wide'} ${still?'is-still':''}`} id="inicio" aria-labelledby="hero-title">
  <div className="cine-stage">
   {still
    ?<img className="cine-film" src={f.still} width={f.w} height={f.h} alt="" fetchPriority="high"/>
    :<video ref={vid} className="cine-film" muted playsInline autoPlay preload="auto" width={f.w} height={f.h} aria-hidden="true" tabIndex={-1} disablePictureInPicture><source src={f.src} type="video/mp4"/></video>}
   <div className="cine-copy">
    <h1 id="hero-title">Marina <em>&</em> Jaime</h1>
    <p className="cine-date">Sábado, 3 de julio de 2027</p>
    <p className="cine-place">Mallorca · Portals Nous · Alaró</p>
    <div className="cine-actions"><a href="#confirmar" className="button">Confirmar asistencia <ArrowUpRight size={18}/></a><a href="#detalles" className="text-link">Ver los detalles <ArrowDown size={16}/></a></div>
   </div>
  </div>
 </section>;
}
