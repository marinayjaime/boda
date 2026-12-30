import {useEffect,useRef} from 'react';
import {ArrowUpRight} from '@phosphor-icons/react';
import content from './content.json';
const external={target:'_blank',rel:'noopener noreferrer'};

// El gran día, en una línea de tiempo vertical dibujada como la película: la línea roja a trazos de la ruta baja por el
// centro y a cada lado se alternan los cuatro momentos, cada uno con su ilustración a pluma y acuarela (trayecto-portals,
// `sh build.sh` → public/video/). La ermita y la finca, ya dibujadas y fijas; los dos autobuses, vivos: un vídeo corto en
// bucle (bus.mp4, noche.mp4) que solo corre mientras está a la vista, con su imagen fija de póster. La línea se va
// trazando al bajar por la página, con su cabeza, como en el vídeo; sin movimiento, sale entera y todo queda quieto.
const [ERMITA,FINCA]=content.locations;
const MOMENTS=[
 {time:'17:00',date:'2027-07-03T17:00',kicker:'La ceremonia',title:ERMITA.name,place:ERMITA,img:'ermita',alt:'La Ermita de Portals dibujada a pluma y acuarela, entre pinos.'},
 {time:'18:00',date:'2027-07-03T18:00',kicker:'El autobús',title:'Salida desde Portals',img:'bus',loop:true,alt:'Un autobús dibujado a pluma y acuarela recorre la costa; por el mar pasan veleros y saltan delfines.'},
 {time:'18:45',date:'2027-07-03T18:45',kicker:'La celebración',title:`Llegada a ${FINCA.name}`,place:FINCA,img:'finca',heart:true,alt:"La Finca S'Olivaret dibujada a pluma y acuarela, entre olivos."},
 {time:'03:30',date:'2027-07-04T03:30',kicker:'El autobús',title:'Salida hacia Palma',img:'noche',loop:true,alt:'El autobús, de noche y con las ventanas encendidas, vuelve por la costa; en el mar duermen los veleros y se refleja la luna.'}
];
// un tramo de la línea, con el pulso de la mano (cada tramo, el suyo)
const wobble=seed=>{let d='M8 0';for(let i=1;i<=10;i++){const y=i*40,x=8+Math.sin(seed*7.3+i*1.9)*1.5+Math.sin(seed*3.1+i*.7)*1.1;d+=` Q${(8+Math.sin(seed*5.7+i*2.6)*2.2).toFixed(1)} ${y-20} ${x.toFixed(1)} ${y}`;}return d;};
const HEART_D='M12 20.5C6.2 16 3 13 3 9.2 3 6.6 5 4.8 7.3 4.8c1.9 0 3.6 1.1 4.7 3 1.1-1.9 2.8-3 4.7-3C19 4.8 21 6.6 21 9.2c0 3.8-3.2 6.8-9 11.3z';
const DOT_D='M12 4.2c4.6-.3 8.1 3.2 7.9 7.7-.2 4.4-3.8 8-8.2 7.9-4.4-.1-7.7-3.6-7.6-8 .1-4.2 3.4-7.5 7.6-7.7 1-.1 1.9.1 2.7.4';
// la ilustración de un momento: imagen fija, o vídeo en bucle (los autobuses) que corre solo mientras se ve
function Art({m,motion}){
 const ref=useRef(null),live=m.loop&&motion;
 useEffect(()=>{
  const v=ref.current;if(!live||!v)return;
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){v.muted=true;v.play().catch(()=>{});}else v.pause();},{rootMargin:'160px 0px'});
  io.observe(v);return()=>{io.disconnect();v.pause();};
 },[live]);
 const still=`./video/${m.img}.jpg`;
 return live
  ?<video ref={ref} className="tl-art reveal" muted loop playsInline preload="none" poster={still} width="1200" height="900" aria-label={`Vídeo sin sonido, en bucle. ${m.alt}`} disablePictureInPicture tabIndex={-1}><source src={`./video/${m.img}.mp4`} type="video/mp4"/></video>
  :<img className="tl-art reveal" src={still} width="1200" height="900" alt={m.alt} loading="lazy"/>;
}
export function VenueChapter({motion=true}){
 const list=useRef(null);
 useEffect(()=>{
  const el=list.current;if(!el)return;
  const items=[...el.children],mid=li=>{const r=li.querySelector('.tl-node').getBoundingClientRect();return r.top+r.height/2;};
  // cada tramo mide justo de su punto al siguiente
  const measure=()=>items.forEach((li,i)=>{if(items[i+1])li.style.setProperty('--len',(mid(items[i+1])-mid(li)).toFixed(1)+'px');});
  const ro=new ResizeObserver(measure);ro.observe(el);measure();
  if(!motion)return()=>ro.disconnect();
  let raf=0;
  const paint=()=>{raf=0;const at=innerHeight*.62;items.forEach(li=>{
   const node=li.querySelector('.tl-node').getBoundingClientRect(),seg=li.querySelector('.tl-seg');
   li.classList.toggle('is-reached',node.top+node.height/2<at);
   if(seg){const r=seg.getBoundingClientRect(),p=Math.min(1,Math.max(0,(at-r.top)/r.height));li.style.setProperty('--p',p.toFixed(4));li.classList.toggle('is-drawing',p>0&&p<1);}
  });};
  const ask=()=>{raf||(raf=requestAnimationFrame(paint));};
  el.classList.add('is-live');paint();
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  return()=>{ro.disconnect();removeEventListener('scroll',ask);removeEventListener('resize',ask);cancelAnimationFrame(raf);el.classList.remove('is-live');};
 },[motion]);
 return <section id="detalles" className="venue-chapter section" aria-labelledby="detail-title">
  <div className="chapter-intro"><p className="eyebrow">El gran día · 03.07.2027</p><h2 id="detail-title">Un sí junto al mar. <em>Una fiesta en la sierra.</em></h2><p>{content.locationIntro}</p></div>
  <ol className="timeline" ref={list}>{MOMENTS.map((m,i)=><li key={m.time} className="tl-item">
   <Art m={m} motion={motion}/>
   <span className="tl-mark" aria-hidden="true">
    <svg className="tl-node" viewBox="0 0 24 24" width="24" height="24"><path d={m.heart?HEART_D:DOT_D}/></svg>
    {i<MOMENTS.length-1&&<span className="tl-seg"><svg viewBox="0 0 16 400" preserveAspectRatio="none"><path d={wobble(i+1)} vectorEffect="non-scaling-stroke"/></svg><i className="tl-head"/></span>}
   </span>
   <div className="tl-text reveal">
    <time dateTime={m.date}>{m.time}</time>
    <p className="eyebrow">{m.kicker}</p>
    <h3>{m.title}</h3>
    {m.place&&<><address>{m.place.address}</address><a className="text-link" href={m.place.link} {...external}>Cómo llegar <ArrowUpRight size={16}/></a></>}
   </div>
  </li>)}</ol>
 </section>;
}
// Alojamiento: una lista corta y fina. A la izquierda el título, la nota y el enlace a Booking; a la derecha los
// sitios (desde el 30-12-2026, solo la finca), cada uno con su foto pequeña, una línea de texto y el enlace al mapa. La finca de la boda va la primera, en una
// tarjeta un punto más clara, con su aviso. Todo a la vista: sin desplegables.
export function StayExplorer(){
 return <section id="alojamiento" className="stays section" aria-labelledby="stay-title">
  <div className="stays-head reveal"><p className="eyebrow">Para quedarse un poco más</p><h2 id="stay-title">Alojamiento</h2><p>{content.stayIntro}</p></div>
  <ul className="stays-list">{content.stays.map(s=><li key={s.name} className={`stays-row reveal${s.badge?' is-venue':''}`}>
   <div className="stays-thumb"><img src={'./'+s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} loading="lazy"/></div>
   <div className="stays-text">
    {s.badge&&<p className="stays-badge">{s.badge}</p>}
    <h3>{s.name}</h3>
    {s.paragraphs.map((t,j)=><p key={j} className={j?'stays-note':undefined}>{t}</p>)}
    <a href={s.link} {...external} className="stays-map">Ver en Google Maps <ArrowUpRight size={15}/></a>
   </div>
  </li>)}</ul>
  <a href={content.booking} {...external} className="button button--outline stays-more reveal">Ver más alojamientos en Mallorca <ArrowUpRight size={18}/></a>
 </section>;
}
