# De Portals a Alaró — tratamiento

**Para qué.** Vídeo de la sección «Cómo llegar» de la web de la boda de Marina y Jaime (sábado, 3 de julio de 2027). Cuenta, sin sonido y de una sola vez, los dos escenarios del día y el camino entre ellos: la ceremonia en la Ermita de Portals, junto al mar, y la celebración en la Finca S'Olivaret, en Alaró. Los horarios no salen en el vídeo (decisión de los novios tras ver la primera versión): están en el texto de la web.

**Estilo.** Urban Sketch · Pen & Wash: una sola tinta sepia, papel crema, primero la línea y después la aguada. El texto va compuesto en Jost, la sans de la web (los novios descartaron la letra manuscrita de la primera versión): poco, pequeño y pegado a la página.

**Formato.** 32 s, 24 fps, sin audio. Horizontal 1920×1080 y vertical 1080×1920 (la web sirve 1280×720 y 720×1280).

## La idea

Una única página de cuaderno. La pluma dibuja Mallorca; la cámara se lanza a Portals y allí, sobre su punto exacto de la costa, la pluma dibuja la ermita de verdad, como en los mapas de invitación de boda: el edificio a línea fina, el nombre en versales espaciadas y la dirección debajo. Después una línea roja a trazos —el único rojo de la página— sale del pie de la ermita, va recta hasta Alaró y termina en un corazón; la cámara vuelve a lanzarse y la pluma dibuja la finca con el mismo tratamiento. Al final la cámara se aleja y queda la página entera, que es también el póster. Sin flechas, sin cruces, sin horarios.

## Reglas de esta película

- **Una página, una cámara.** No hay cortes ni fundidos: todo son viajes de cámara sobre el mismo dibujo.
- **La línea primero.** El color no aparece hasta que el dibujo de la ermita está terminado (8,4 s). Llega como una mancha que crece desde un punto, con borde irregular.
- **El color sigue al relato.** Florece en la ermita, avanza por detrás de la línea roja como una estela y florece otra vez en la finca. El resto de la isla solo se pinta cuando la cámara se aleja.
- **Un solo rojo.** La línea del autobús y el corazón de la llegada. Nada más.
- **Dos zooms bruscos, iguales.** Un pequeño retroceso, medio segundo de zoom con desenfoque de movimiento real, y un aterrizaje con rebote. El de Portals y el de Alaró son el mismo gesto: así se entiende que son los dos sitios del día.
- **Los dos dibujos, del natural.** La ermita se dibuja desde la foto de tres cuartos (el muro largo de marès con sus seis contrafuertes, el anexo con la puerta ojival, la espadaña pequeña, los pinos y el murete de piedra seca). La finca, desde la vista aérea (las casas escalonadas, el pabellón, el salón grande con su cristalera, la piscina, los olivos y el pinar detrás).
- **Papel a la vista.** Nada se pinta de borde a borde; los márgenes y el interior de la isla dejan ver el papel.

## Guion

| Tiempo | Qué pasa | Texto |
|---|---|---|
| 0,0 – 4,4 | Página en blanco. La pluma sale de Portals, da la vuelta a la costa y se cierra otra vez en Portals. Sierra de Tramuntana, rayas de mar, veleros, el norte. | «SÁBADO, 3 DE JULIO DE 2027» · «Mallorca» |
| 4,4 – 5,0 | Zoom brusco a Portals. | |
| 5,0 – 8,5 | La pluma dibuja la ermita en su sitio: volúmenes, contrafuertes, tejas, huecos, murete, pinos. | |
| 8,5 – 12,9 | Llega el color. Rótulo. Se sostiene. | «ERMITA DE PORTALS» · «La ceremonia · Carrer Oratori, 1 · Portals Nous» |
| 12,9 – 14,4 | La cámara se aleja a plano medio. Se dibuja Palma. | «Palma» |
| 14,4 – 19,0 | La línea roja sale del pie de la ermita y cruza el llano hacia la sierra; la cámara la sigue con retraso; el color llega detrás; árboles, pueblos y montes se dibujan a su paso. Termina en un corazón. | |
| 18,9 – 19,5 | Zoom brusco a la finca. | |
| 19,4 – 22,8 | La pluma dibuja S'Olivaret: casas, pabellón, salón, piscina, mesas, olivos, pinar. | |
| 22,8 – 27,4 | Llega el color. Rótulo. Se sostiene. | «FINCA S'OLIVARET» · «La celebración · Ctra. Alaró – Orient, km 3 · Alaró» |
| 27,4 – 32,0 | La cámara se aleja hasta la página entera; el color termina de llegar a toda la isla. | |

## Decisiones

- **La línea es recta, no la carretera.** Es un apunte de cuaderno, no un navegador: lo que importa es de dónde a dónde y a qué hora.
- **Termina en Alaró.** La vuelta a Palma al acabar la fiesta se explica en el texto de la sección; meterla aquí alargaría el vídeo y emborronaría el mensaje.
- **Sin sonido ni voz.** En la web se reproduce en silencio.
- **Letra.** Jost, la misma sans de la web: versales espaciadas para la fecha y los nombres de los sitios, caja baja para el título y las direcciones.
- **Cambios tras la primera versión** (pedidos por los novios): tipografía sans serif; fuera las flechas, la cruz de Portals, los horarios (17:00, 18:15, 18:45 – 19:00), el rótulo final «Portals Nous · 17:00» y «Marina & Jaime»; la ermita, dibujada sobre su punto y con más zoom.
- **Costa.** Natural Earth 1:10m, proyectada a 39,6° N; los dos puntos están en su sitio real (ermita 39,5326 N 2,5739 E; finca 39,7355 N 2,8030 E).

## En la web

La película es la mitad derecha de la portada: un panel cuadrado sin marco, en bucle y sin controles, junto a los nombres y la fecha en HTML. Para eso hay un tercer encuadre, `?panel=1` (1200×1200): usa la composición vertical, no dibuja la fecha ni «Mallorca» ni la flecha del norte, y `build.sh` le añade un fundido final a papel para que el bucle no dé un salto (`../public/video/cabecera.mp4` y `.jpg`). El modo `?hero=1` (la isla sola, 9 s) se probó como portada y se retiró; el código sigue ahí.

La cabecera lleva además un arranque (`&intro=1`, 4,6 s que retrasan todo lo demás; `brochazo.js`). Empieza con la foto de Marina y Jaime, de verdad (`assets/retrato-foto.jpg`, en blanco y negro, pasada a la tinta sepia de la pluma; el original es pequeño, 642 px de ancho, así que `tools/foto.py` lo recorta, lo amplía al doble con un filtro fino y le da un punto de nitidez, y `build.sh` codifica esos primeros segundos con más calidad), quieta mientras la cámara se acerca un pelo (0–1,7 s; entra con un fundido de 0,3 s). Después una brocha plana entra por la izquierda y se la lleva: por donde pasa, la imagen se deshace en vetas de tinta (cada fila de la foto, estirada), con huecos de pincel seco y bordes a hilachas. La brocha sigue más allá de la foto y deja un trazo ancho que se estrecha y se oscurece hasta quedarse en una línea de pluma; la cámara va con ella, se mete en las vetas en lo más rápido y se abre después. La línea baja por el mar al sur del cabo, entra en la bahía, gira y llega a Portals desde el agua (4,9 s), ya en la dirección de la costa: ahí mismo empieza la isla. La cámara llega un poco antes que la brocha, para que el último rizo se dibuje con el encuadre quieto. Detrás de la brocha la tinta se seca, y al llegar la isla «tira del hilo»: lo que queda del trazo se recoge hacia Portals y desaparece (hasta ≈5,9 s). Luego la cámara se abre al plano general mientras la pluma da la vuelta a la isla (5,05–7,5). La foto vive fuera de la página, a la izquierda: en el plano general no se ve. Todo el brochazo se calcula por píxel y es determinista; los tiempos están en `INTRO` (`time.js`): `land` tiene que ser `pre` + el arranque de la costa. Versiones anteriores descartadas por Jaime: el retrato a pluma y aguada sacado de la foto, la foto pintada por un pincel desde el blanco y el retrato dibujado a rayas desde el papel en blanco (su generador, `tools/retrato.py`, ya no existe).

El mar está vivo. Su color llega con el propio mar (no al final, con el de la tierra) y desde entonces no para: la aguada ondula despacio y la cruzan reflejos (el compositor la mueve solo donde la máscara `uSea` dice que hay agua) y cada rayita de ola se mece a su aire. Lejos de Portals y de la línea roja (no entran en los planos cercanos) hay tres veleros que navegan despacio en su rumbo, meciéndose, y tres grupos de delfines que saltan: salen del agua, hacen el arco y vuelven a entrar, con su cerco y sus gotas, cada 3–4 s y avanzando un poco cada vez; el primer salto es nada más dibujarse el mar. Van de perfil, como en los mapas ilustrados, con la misma pluma y la misma aguada (`mar.js`). En el fotograma fijo del final hay delfines en el aire. Donde navegan y saltan, la mancha del mar se alarga hasta ellos, unida a la de la costa (`POOLS`): nunca van sobre papel en blanco. El plano final, con todo eso moviéndose, dura unos 6 s antes del fundido (`end: 35.5`).

La sección del gran día es una línea de tiempo vertical con cuatro ilustraciones 4:3 sin rótulos, en `../public/video/`. Dos son imágenes fijas: la ermita sola sobre el papel (`?panel=1&notext=1&escena=ermita` → `ermita.jpg`) y la finca en su sitio del mapa (t = 27,0 s, sin `escena` → `finca.jpg`). Las otras dos, los autobuses, son escenas animadas en bucle sin costura de 12 s (`escenas.js`; todo lo que se mueve lo hace un número entero de veces por bucle): `escena=bus` → `bus.mp4`, el autobús a las seis de la tarde por la carretera de la costa, con las ruedas girando, mientras pasan por capas (lo lejano, más despacio) veleros navegando, delfines saltando, olas, pinos y gaviotas bajo el sol; `escena=noche` → `noche.mp4`, la vuelta a Palma, mirando al otro lado, con las ventanas y los faros encendidos, y en el mar solo veleros fondeados y dormidos (sin velas, con su luz de fondeo y sus «z»), las estrellas que titilan y la luna llena con su reflejo temblando en el agua. El primer fotograma de cada una es su imagen fija (`bus.jpg`, `noche.jpg`: póster y versión sin movimiento). El autobús lleva la franja verde de la web y el corazón rojo de la película en el costado; su chapa, la luna y los reflejos son gouache (tapan). Los lados de la escena se funden con el papel con una máscara blanda. Las escenas sueltas se dibujan fuera de la página, sobre papel en blanco; `bus()` en `vignettes.js` es el autobús fijo anterior y ya no se usa.
