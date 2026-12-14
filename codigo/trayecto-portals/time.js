// Línea de tiempo única (segundos). Todo lo demás lee de aquí.
const FILM = {
  date: [0.0, 0.7],          // «SÁBADO, 3 DE JULIO DE 2027»
  coast: [0.3, 3.3],         // la pluma sale de Portals, recorre la costa y vuelve a Portals
  mounts: [2.2, 3.9],        // sierra de Tramuntana (menos el tramo central) y Llevant
  title: [2.2, 2.8],         // «Mallorca»
  sea: [3.0, 4.2],           // rayas de mar, veleros, el norte
  zoom1: [4.45, 5.0],        // zoom brusco a Portals
  erm: [5.05, 8.5],          // se dibuja la ermita, en su sitio
  ermBloom: 8.45,            // llega el primer color
  ermName: [8.7, 9.3],
  ermAddr: [9.3, 10.0],
  back1: [12.9, 13.7],       // la cámara se aleja a plano medio
  palma: [13.8, 14.2],       // la catedral y «Palma»
  trail: [14.4, 18.6],       // la línea roja
  heart: [18.6, 19.0],
  zoom2: [18.9, 19.45],      // zoom brusco a la finca
  fin: [19.4, 22.8],         // se dibuja S'Olivaret
  finBloom: 22.75,
  finName: [23.0, 23.6],
  finAddr: [23.6, 24.3],
  back2: [27.4, 29.0],       // la página entera
  allColor: 27.6,            // el color termina de llegar al resto de la isla
  end: 35.5,                 // el plano final se queda: los veleros navegan y los delfines saltan un rato antes de volver a empezar
};

// Portada de la web (?hero=1): la misma página, sin zooms ni rótulos. La isla se dibuja entera,
// llega el color y la línea roja va de Portals a Alaró. 9 s y se queda en el último fotograma.
const HERO = {
  date: [99, 99], title: [99, 99],
  coast: [0.25, 2.7], mounts: [1.9, 3.3], sea: [2.5, 3.6],
  zoom1: [90, 90.1], erm: [95, 96], ermBloom: 97, ermName: [99, 99], ermAddr: [99, 99],
  back1: [90.2, 90.3], palma: [3.4, 3.8],
  trail: [4.2, 6.2], heart: [6.2, 6.6],
  zoom2: [90.4, 90.5], fin: [95, 96], finBloom: 97, finName: [99, 99], finAddr: [99, 99],
  back2: [90.6, 90.7], allColor: 3.1,
  end: 9.0,
};
export const IS_HERO = new URLSearchParams(location.search).has('hero');
// Cabecera de la web (?panel=1): la película entera en un panel cuadrado, con la composición vertical y sin la fecha ni «Mallorca» (van en HTML, al lado).
export const IS_PANEL = new URLSearchParams(location.search).has('panel');
// Arranque de la cabecera (?panel=1&intro=1): antes de la isla, Marina y Jaime dibujados a pluma desde el papel en
// blanco (contornos, luego las caras, luego el sombreado a rayas; deprisa, que son miles de trazos). El último trazo del
// retrato no se levanta: sigue en una sola línea hasta Portals y allí se convierte en la costa. La cámara va con la
// pluma y después se abre al plano general. Toda la película se retrasa `pre` segundos.
export const IS_INTRO = IS_PANEL && new URLSearchParams(location.search).has('intro');
export const INTRO = { contours: [0.3, 1.5], faces: [1.4, 2.4], hatch: [2.3, 4.3], last: [4.3, 4.6], link: [4.6, 5.9], pre: 5.6, out: [6.05, 8.5], fade: [6.3, 7.5] };
const shift = (o, d) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x + d) : v + d]));
export const T = IS_HERO ? HERO : IS_INTRO ? shift(FILM, INTRO.pre) : FILM;
