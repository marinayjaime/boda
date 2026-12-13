import {useState} from 'react';
import {ArrowUpRight,Plus,Minus} from '@phosphor-icons/react';
import content from './content.json';
const external={target:'_blank',rel:'noopener noreferrer'};

// Los dos escenarios: cada uno con su ilustración de la película, ya dibujada y fija (trayecto-portals, `sh build.sh`
// → public/video/ermita.jpg y finca.jpg); debajo, su nombre, su dirección y «Cómo llegar». Sin mapas ni vídeo.
const DRAWINGS=[
 {src:'./video/ermita.jpg',alt:'La Ermita de Portals dibujada a pluma y acuarela, entre pinos.'},
 {src:'./video/finca.jpg',alt:"La Finca S'Olivaret dibujada a pluma y acuarela, entre olivos."}
];
export function VenueChapter(){
 return <section id="detalles" className="venue-chapter section" aria-labelledby="detail-title"><div className="chapter-intro"><p className="eyebrow">El gran día · 03.07.2027</p><h2 id="detail-title">Un sí junto al mar. <em>Una fiesta en la sierra.</em></h2><p>{content.locationIntro}</p></div><div className="venue-maps">{content.locations.map((v,i)=><article key={v.name} className="venue-map"><img className="venue-clip" src={DRAWINGS[i].src} width="1200" height="900" alt={DRAWINGS[i].alt} loading="lazy"/><span className="eyebrow">{i?'La celebración':'17:00 · La ceremonia'}</span><h3>{v.name}</h3><address>{v.address}</address><a className="text-link" href={v.link} {...external}>Cómo llegar <ArrowUpRight size={16}/></a></article>)}</div></section>;
}
export function StayExplorer(){
 const [active,setActive]=useState(0);
 return <section id="alojamiento" className="stay-explorer section" aria-labelledby="stay-title"><div className="stay-intro"><p className="eyebrow">Para quedarse un poco más</p><h2 id="stay-title">Despertar <em>en Mallorca.</em></h2><p>{content.stayIntro}</p></div><div className="stay-atlas"><div className="stay-atlas-photo"><img key={active} src={'./'+content.stays[active].image.src} alt={content.stays[active].image.alt} loading="lazy"/><span>0{active+1} / 04 · ALARÓ</span></div><div className="stay-choices">{content.stays.map((s,i)=><article key={s.name} className={active===i?'is-open':''}><h3><button aria-expanded={active===i} aria-controls={`stay-detail-${i}`} onClick={()=>setActive(i)}><span className="index-label">0{i+1}</span><span>{s.name}</span>{active===i?<Minus size={22}/>:<Plus size={22}/>}</button></h3><div id={`stay-detail-${i}`} hidden={active!==i} className="stay-choice-detail">{s.badge&&<p className="eyebrow">{s.badge}</p>}{s.paragraphs.map((p,j)=><p key={j}>{p}</p>)}<a href={s.link} {...external} className="text-link">Ver en Google Maps <ArrowUpRight size={18}/></a></div></article>)}<a href={content.booking} {...external} className="button button--outline">Ver más alojamientos en Mallorca <ArrowUpRight size={18}/></a></div></div></section>;
}
