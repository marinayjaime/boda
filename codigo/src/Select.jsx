import {useEffect,useId,useRef,useState} from 'react';
import {CaretDown,Check} from '@phosphor-icons/react';

// Desplegable del formulario, hecho a medida para que al abrirse tenga el aspecto de la web (el nativo lo pinta el
// sistema). Se maneja con ratón, dedo y teclado (flechas, Inicio/Fin, Intro, Esc) y se anuncia como una lista de
// opciones. El valor viaja en un campo oculto con el mismo `name`; si es obligatorio y está vacío, avisa debajo.
export default function Select({id,name,options,value,onChange,placeholder,required}){
 const [open,setOpen]=useState(false),[active,setActive]=useState(0),[missing,setMissing]=useState(false);
 const root=useRef(null),button=useRef(null),uid=useId();
 useEffect(()=>{
  if(!open)return;
  const outside=e=>{if(!root.current.contains(e.target))setOpen(false);};
  document.addEventListener('pointerdown',outside);
  return()=>document.removeEventListener('pointerdown',outside);
 },[open]);
 useEffect(()=>{if(value)setMissing(false);},[value]);
 const show=()=>{setActive(Math.max(0,options.indexOf(value)));setOpen(true);};
 const pick=option=>{onChange(option);setOpen(false);button.current.focus();};
 const onKeyDown=e=>{
  const last=options.length-1;
  if(!open){if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();show();}return;}
  if(e.key==='Tab'){setOpen(false);return;}
  const move={ArrowDown:a=>Math.min(last,a+1),ArrowUp:a=>Math.max(0,a-1),Home:()=>0,End:()=>last}[e.key];
  if(move){e.preventDefault();setActive(move);}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(options[active]);}
  else if(e.key==='Escape'){e.preventDefault();setOpen(false);}
 };
 const onInvalid=e=>{e.preventDefault();setMissing(true);if(e.target.form.querySelector('input:invalid,textarea:invalid')===e.target)button.current.focus();};
 return <div className={`select${open?' is-open':''}${missing?' is-missing':''}`} ref={root}>
  <button type="button" id={id} ref={button} className="select-button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={uid} aria-activedescendant={open?`${uid}-${active}`:undefined} aria-invalid={missing||undefined} aria-describedby={missing?`${uid}-error`:undefined} onClick={()=>open?setOpen(false):show()} onKeyDown={onKeyDown}>
   <span className={value?undefined:'is-placeholder'}>{value||placeholder}</span><CaretDown size={18} aria-hidden="true"/>
  </button>
  {open&&<ul className="select-list" id={uid} role="listbox">{options.map((option,i)=><li key={option} id={`${uid}-${i}`} role="option" aria-selected={option===value} className={i===active?'is-active':undefined} onPointerEnter={()=>setActive(i)} onPointerDown={e=>e.preventDefault()} onClick={()=>pick(option)}><span>{option}</span>{option===value&&<Check size={17} weight="bold" aria-hidden="true"/>}</li>)}</ul>}
  <input className="select-proxy" tabIndex={-1} aria-hidden="true" name={name} value={value} required={required} onChange={()=>{}} onInvalid={onInvalid}/>
  {missing&&<p className="field-error" id={`${uid}-error`} role="alert">Selecciona una opción.</p>}
 </div>;
}
