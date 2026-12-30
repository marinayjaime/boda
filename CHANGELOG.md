# Registro de cambios — Web de la boda

Historial de todo lo que se ha ido haciendo en el proyecto, sesión a sesión. Lo más reciente va arriba.

## Ideas propuestas, aún sin implementar

- Revisión de accesibilidad (contraste, navegación por teclado en menú y FAQ).
- Otras ideas de "sorprender a los invitados" propuestas el 2026-08-26 y aún no elegidas: playlist colaborativa de Spotify, quiz/trivia sobre la pareja, easter egg en el sello de lacre, álbum de fotos colaborativo (QR), recomendaciones locales en Mallorca, itinerario del fin de semana, mensaje/animación de agradecimiento al confirmar en el RSVP.

Descartadas (2026-08-20, decisión explícita del usuario, no reabrir sin que lo pida): email de confirmación automático al invitado, cierre automático del formulario tras el 1 de mayo de 2027, botón de compartir por WhatsApp.

## 2026-12-30 (27) (las tarjetas del pie se pueden deslizar)

- Las tarjetas de «Vuestros mensajes» se deslizan con el dedo en el móvil y arrastrando con el ratón (o con dos dedos en el trackpad) en el ordenador, en los dos sentidos y sin final. Al soltar conservan el impulso un momento y **siguen moviéndose solas**.
- Los mensajes se piden siempre frescos (`cache:'no-store'`): el navegador guardaba la copia anterior unos minutos y una corrección en la hoja no se veía al recargar.

## 2026-12-30 (26) (los mensajes del pie, en tarjetas)

- Jaime: fuera el botón de pausar y los mensajes en **tarjetas**, no en texto plano. Mismo estilo que las demás tarjetas de la web (crema, filete fino, esquinas redondeadas), con el nombre abajo. Los mensajes cortos van con letra más grande y los largos en una tarjeta más ancha. **No se paran nunca**, tampoco con el ratón encima.
- El mensaje firmado «M» sale como **«Mari Luz»** (corregido en la web, `signature()` en `App.jsx`; la hoja no se ha tocado).

## 2026-12-30 (25) (el pie, conectado a la hoja sin tocar el script)

- Jaime no quiere tocar el Apps Script: los mensajes se leen ahora de una pestaña nueva de la hoja, **«Mensajes»**, publicada como CSV. Solo lleva nombre de pila y mensaje; «Confirmaciones» sigue privada. `google-apps-script.gs` vuelve a como estaba.
- Salen todos los mensajes, también los antiguos. Para ocultar uno: escribir cualquier cosa en su fila, en la columna I de «Confirmaciones». Los cambios tardan unos minutos. Sustituye a lo dicho en (23) sobre el script y la columna «Mostrar en la web».

## 2026-12-30 (24) (fuera el aviso bajo el mensaje)

- Jaime: quitado «Aparecerá al final de esta web, con tu nombre.» de debajo de «Un mensaje para los novios». Lo demás sigue igual.

## 2026-12-30 (23) (los mensajes de los invitados, en el pie)

- Vuelve a haber pie, pero solo con **«Vuestros mensajes»**: lo que la gente escribe en «Un mensaje para los novios» va pasando de derecha a izquierda, con el nombre de pila. Se para al poner el ratón encima o con un botón; con las animaciones desactivadas es una fila que se desliza a mano. Sin mensajes, el pie no aparece.
- Bajo el campo se avisa: «Aparecerá al final de esta web, con tu nombre.» Máximo, 300 caracteres.
- `google-apps-script.gs` devuelve ahora los mensajes: **hay que pegarlo en Apps Script y publicar una versión nueva**. Hasta entonces la web sigue igual, sin pie.
- En la hoja, la columna «Mostrar en la web» (se crea sola): «no» oculta un mensaje. Los enviados antes de este cambio no salen salvo que se ponga «sí», porque se escribieron sin saber que se publicarían.

## 2026-12-30 (22) (al compartir, la foto original)

- Jaime: la foto de la vista previa "tiene que ser la original". Fuera el tono sepia y los lados fundidos: es la foto que ha pasado, en su blanco y negro, solo recortada a cuadrado (`marina-jaime-bn.jpg`, 642×642) para que las apps no corten la cabeza a Marina.

## 2026-12-30 (21) (título al compartir)

- En la vista previa del enlace, el título es solo «Marina & Jaime»; la fecha queda en la descripción (salía dos veces). La pestaña del navegador sigue llevando la fecha.

## 2026-12-30 (20) (la foto que sale al compartir por WhatsApp)

- La vista previa del enlace lleva ahora la **foto del arranque de la cabecera** (en blanco y negro, los dos riéndose), fundida en el papel por los lados para que las dos caras salgan enteras en el formato apaisado de WhatsApp: `compartir-marina-jaime.jpg`, que se genera con `trayecto-portals/tools/compartir.py`. La anterior (`og-image.jpg`) se queda sin usar.
- WhatsApp guarda las vistas previas: en chats donde ya se compartió el enlace puede tardar en cambiar.

## 2026-12-30 (19) (el IBAN real)

- El IBAN de la sección del regalo ya es el de verdad (antes, un marcador inventado). Dígitos de control comprobados.

## 2026-12-30 (18) (foto aérea de la finca en vez de la ilustración)

- Jaime: "quita la ilustración y pondremos esta foto únicamente". En «Alojamiento», la **foto aérea de la finca** (`finca-olivaret.jpg`), con el nombre del hotel y el código en negrita debajo. La escena animada (vídeo y código) se elimina; sigue en el historial de git.

## 2026-12-30 (17) (la finca de «Alojamiento», sin pancarta y con mucho más movimiento)

Jaime: "quita la pancarta del promocode […] el promocode que aparece abajo lo pondría en negrita. Añadiría más animaciones […], casi no se nota que se mueva nada".

- **Fuera la pancarta.** El código queda solo debajo del dibujo, en **negrita**.
- **Mucho más movimiento**: cruza un coche rojo con maletas en la baca, pasan nubes por delante del sol y una bandada de pájaros, sale humo de la chimenea, dos chorros caen en la piscina, el corazón va de lado a lado, la lavanda y los olivos se mecen y sueltan hojas.
- La escena pasa a llamarse `hotel` (`trayecto-portals/hotel.js`, `?escena=hotel` → `public/video/hotel.mp4` y `.jpg`; 0,7 MB). El código ya no está dibujado en el vídeo: basta con cambiarlo en `content.json`.

## 2026-12-30 (16) (la finca, animada en acuarela, con el código promocional)

Jaime: "en alojamiento, me gustaría que también fuese algo en acuarela animado con nuestro promocode, como las animaciones de Salida desde Portals y demás".

- En «Alojamiento», en lugar de la tarjeta con la foto, una **escena a pluma y acuarela en bucle** (12 s, 0,5 MB): la finca con la sierra detrás, olivos que se mecen, la piscina con un flotador en forma de corazón y una **tela tendida entre dos olivos con BODAJAUMEMARINA**. La tela ondea poco para que el código se lea siempre.
- Debajo, el nombre del hotel y el código escrito, para poder copiarlo. Solo se reproduce a la vista; con «reducir movimiento» sale la imagen fija.
- Es un dibujo ilustrativo de la finca, no un retrato exacto. Código en `codigo/trayecto-portals/promo.js` (`?escena=promo`); si cambia el código promocional hay que cambiarlo ahí (`CODE`) y volver a generar el vídeo, además de en `content.json`. La foto `stay-olivaret` se queda sin usar.

## 2026-12-30 (15) (texto de «¿Te vienes?»)

- «Nos haría mucha ilusión contar contigo…» va al mismo tamaño que el texto de «Alojamiento» (16 px).

## 2026-12-30 (14) (todos los títulos de sección, iguales)

- Jaime: los títulos de sección tienen que medir todos lo mismo, como el de «Tiempo previsto». Antes iban de 25 a 88 px; ahora todos van de 28 px (móvil) a 38 px (pantalla grande), con una sola regla al final de `src/experience.css`.
- «Confirma tu asistencia», que es un subtítulo, baja a 21 px para no quedar más grande que su título.

## 2026-12-30 (13) (confirmar antes del 1 de abril)

- La fecha límite para confirmar pasa del 1 de mayo al **1 de abril de 2027** (solo aparece en las preguntas frecuentes).

## 2026-12-30 (12) (fuera «¿Hará mucho calor?»)

- Se quita la pregunta «¿Hará mucho calor?». Quedan ocho.

## 2026-12-30 (11) (código de vestimenta)

- «¿Cuál es el código de vestimenta?» pasa a ser la segunda pregunta, con la respuesta de Jaime: «El que queráis, no os vamos a juzgar.»

## 2026-12-30 (10) (dónde alojarse)

- Respuesta de «¿Dónde puedo alojarme?», dada por Jaime: «Si venís de fuera de la isla y os queréis quedar algunos días más, os recomendaríamos algún alojamiento por el centro de Palma, ya que es lo más accesible para moveros. Escribidnos si necesitáis ayuda.» Ya no enlaza a la sección «Alojamiento».

## 2026-12-30 (9) (aparcamiento)

- Respuesta de «¿Hay aparcamiento?», dada por Jaime: «Sí, hay aparcamiento disponible tanto en la Ermita como en la finca de S'Olivaret.»

## 2026-12-30 (8) («canciones enviadas» más grande)

- En el contador del formulario, «canciones enviadas» pasa a 20 px (antes 13 en ordenador y 10 en móvil).

## 2026-12-30 (7) (recomendación de Palma y tarjeta de la finca mínima)

- Texto de «Alojamiento», dado por Jaime: «Para aquellos que venís de fuera y os queréis quedar algunos días más en la isla, os recomendamos quedaros en Palma. Aun así, la finca donde nos casamos nos ha facilitado un promocode por si queréis quedaros en la propia finca.».
- La tarjeta del Hotel Rural S'Olivaret queda solo con la foto, el nombre y el código promocional (sin aviso, descripción ni enlace al mapa).

## 2026-12-30 (6) (enlace de Booking)

- Jaime: el botón de Booking abre con la fecha de hoy. **Reproducido en ordenador**: Booking descarta las fechas de los enlaces externos (probado con `dest_id`, `aid`, `label`, procedencia, fechas por partes y fechas más cercanas: ninguna variante las conserva). En móvil sí las respeta.
- El botón lleva ahora a la página de Mallorca (`/region/es/mallorca.es.html` con las fechas): en móvil salen puestas del 2 al 4 de julio de 2027; en ordenador abre en Mallorca con las fechas vacías, para elegirlas.

## 2026-12-30 (5) (solo S'Olivaret en «Alojamiento»)

- Fuera Casa Rural Ca'n Beia, Can Xim y El Nido de Alaró, por decisión de Jaime. Queda el Hotel Rural S'Olivaret y el botón de Booking. Las fotos siguen en `codigo/public/assets/`, sin usar.
- La pregunta «¿Dónde puedo alojarme?» ya no habla de «algunas opciones cerca de Alaró»: «Tienes nuestra recomendación en la sección Alojamiento, un poco más arriba».

## 2026-12-30 (4) (código promocional del hotel)

- El código promocional del Hotel Rural S'Olivaret es **BODAJAUMEMARINA** (antes ponía «Próximamente»).

## 2026-12-30 (3) (texto nuevo bajo «Alojamiento»)

- Texto dado por Jaime: «Para aquellos que venís de fuera y os queréis quedar algunos días más en la isla, os recomendamos algunos hoteles, tanto en el centro como cerca de la celebración de la boda.» (sustituye a «Alaró es un pueblo pequeño…»).

## 2026-12-30 (2) (autobús a Palma a las 03:30 y texto del tiempo más grande)

- La **salida del autobús hacia Palma** pasa de las 03:00 a las **03:30**.
- El texto bajo «Tiempo previsto» va al **mismo tamaño que el de debajo de «Alojamiento»** (16 px; antes 12).
- La tarjeta del formulario se ajusta a su contenido: con «No podré asistir» ya no queda un hueco vacío abajo.

## 2026-12-30 (con «No podré asistir», el formulario se queda en nombre y asistencia)

Jaime: "en el formulario si marcas no podré asistir, desaparecen el resto de campos para rellenar".

- Al marcar **«No podré asistir»** desaparecen acompañante, transporte, alergias, canción y mensaje: ni se exigen ni se envían (en la hoja quedan en blanco). Si se vuelve a «Sí, allí estaré», reaparecen con lo que ya se hubiera escrito.
- El aviso tras enviar un «no» es «Tu respuesta se ha enviado. ¡Gracias por avisarnos!» (antes daba las gracias «por acompañarnos»).

## 2026-12-14 (14) (alojamiento rediseñado: título «Alojamiento» y lista compacta)

Jaime: "esto de Despertar en Mallorca. lo cambiaría por Alojamiento. y haría un rediseño mejor. Ahora me parece muy tosco y demasiado grande, no sé, no es estiloso".

- **El título es «Alojamiento»** (antes «Despertar en Mallorca.»).
- **Fuera la foto gigante y el desplegable numerado.** Ahora es una lista corta: a la izquierda el título, la nota y el botón de Booking; a la derecha los cuatro sitios a la vista, cada uno con su foto pequeña (132 px, que además se ve nítida: los originales miden 700 px), el nombre, una línea de texto y «Ver en Google Maps». La finca de la boda va la primera, en una tarjeta un punto más clara y con su aviso en una pastilla.
- En tableta y móvil, una sola columna con el botón de Booking al final. Textos, fotos y enlaces son los mismos (`StayExplorer` en `src/WeddingChapters.jsx`; estilos `.stays*` al final de `src/experience.css`).
- Pendiente aparte: el enlace de Booking que a Jaime le abre con la fecha de hoy y sin Mallorca (sin resolver; falta saber en qué dispositivo le pasa).

## 2026-12-14 (13) (el arranque, sin efectos: la foto aparece y se desvanece)

Jaime: "No me acaba de convencer el efecto de pintura arrastrada después de la foto". Marina propone: "simplemente que se diluya, o sea, aparece la foto y va bajando opacidad hasta desaparecer y ya luego la animación".

- **Fuera el brochazo** y el viaje de la cámara hasta Portals (`brochazo.js` borrado; sigue en el historial de git).
- **La foto aparece** con un fundido corto, centrada en el panel, **se queda quieta** alrededor de un segundo y medio (acercándose apenas) **y baja de opacidad hasta desaparecer**. Justo entonces empieza el primer trazo de la isla y la película sigue igual que siempre.
- El arranque dura 2,75 s (antes 4,6) y la cabecera 38,25 s. Los primeros segundos del vídeo siguen codificados con más calidad para que la foto no salga blanda.
- No comprobado: el ritmo del fundido a velocidad real (revisado fotograma a fotograma).

## 2026-12-14 (12) (el IBAN, justo después del formulario)

Jaime: "el iban lo pondria justo despues del formulario".

- La sección del regalo (`Gift`, `#regalo`) pasa de después de las preguntas frecuentes a **justo después del formulario**; las preguntas frecuentes cierran la página. Se ajusta el espacio de debajo para que no quede un hueco doble antes de las preguntas.

## 2026-12-14 (11) (foto nueva en «¿Te vienes?», centrada bajo el texto, que ocupa todo el ancho hasta el formulario)

Jaime: "sustituir la foto del ¿Te vienes? por esta que te adjunto y la centres respecto al texto de arriba […]. Que este texto debe ocupar el máximo de margen hasta el formulario."

- **Foto nueva** junto al formulario: el selfi en blanco y negro que ha pasado Jaime (`codigo/public/assets/rsvp-pareja.jpg`, recorte vertical 4:5 alrededor de las caras, 880×1100). La anterior (`combined-medallion.jpg`) se queda en la carpeta, sin usar.
- **El texto de apoyo ya no tiene ancho máximo**: ocupa toda su columna, y la columna llega más cerca del formulario (el hueco entre columnas baja del 12 % a unos 80 px).
- **La foto va centrada bajo ese texto**, algo más grande que antes y con la misma inclinación; también en tableta y móvil.

## 2026-12-14 (10) (la foto del arranque, más nítida)

Jaime: "veo que la foto del principio tiene muy poca resolución, no?" (y señala el archivo original).

- El archivo original es el que ya se usaba, y es pequeño: **642×1024 px, 95 KB** (WhatsApp lo reduce). En el vídeo la foto ocupa unos 830 px y en una pantalla retina de escritorio se estira hasta más de 1.000: de ahí la falta de definición. Además, la compresión del vídeo la ablandaba bastante (era lo que más se notaba).
- **Más calidad en los primeros segundos del vídeo** (`zones` en `build.sh`: fotogramas 0–72): la foto conserva la textura de la piel y del pelo. La cabecera pasa de 4,3 a 5,1 MB.
- **La foto se prepara mejor** (`codigo/trayecto-portals/tools/foto.py`, nuevo): recorte del original, ampliación al doble con un filtro fino y un punto de nitidez, en vez de dejar que el navegador la estire. El brochazo trabaja sobre una copia pequeña y no cambia.
- No se ha usado un ampliador con inteligencia artificial: inventa detalle y puede cambiar las caras.
- **Lo que de verdad lo arreglaría es la foto original a tamaño completo** (la del móvil o la cámara, enviada como archivo, por AirDrop o por correo, no como foto de WhatsApp). Con ella basta `python3 tools/foto.py <archivo>` y `sh build.sh`.

## 2026-12-14 (9) (la foto del arranque, de verdad; un brochazo se la lleva hasta el primer trazo de Mallorca)

Jaime: "no me acaba de convencer en el hero que la foto nuestra se dibuje. La dejaría normal sin dibujar, durante 1,5 segundos y que luego haga una animación hiper chula como viajando a través de un pincel que acaba en el primer trazo de mallorca. Tiene que ser una transición super suave y altamente estilosa y cinematográfica".

- **La foto ya no se dibuja: se ve tal cual** (en la tinta sepia de la película), quieta alrededor de un segundo y medio, con la cámara acercándose muy despacio.
- **El brochazo** (`codigo/trayecto-portals/brochazo.js`, nuevo): una brocha plana cruza la foto de izquierda a derecha y la deshace en vetas de tinta, con huecos de pincel seco; sigue más allá como un trazo ancho que se estrecha y se oscurece hasta quedarse en una línea de pluma. La cámara viaja con ella (se mete en las vetas en lo más rápido, con desenfoque de movimiento), la línea entra por el mar en la bahía, hace un rizo y llega a Portals: **ese mismo punto y esa misma dirección son el primer trazo de la costa**. Al llegar, lo que queda del trazo se recoge hacia Portals y desaparece mientras la isla se dibuja.
- El arranque dura 4,6 s (antes 5,6); la cabecera entera, 40,1 s. En la web, el menú, la fecha y el botón entran cuando arranca el brochazo (`HOLD` 1600 ms en `src/HeroExperience.jsx`); texto alternativo del vídeo actualizado.
- Fuera el retrato a pluma: `tools/retrato.py` y `assets/retrato-lineas.json` se han borrado (siguen en el historial de git).
- Interpretación mía de "viajando a través de un pincel": la cámara va dentro de la pincelada que se lleva la foto. Si la idea era otra (por ejemplo, ver el pincel como objeto), se cambia.
- No comprobado: la suavidad a velocidad real (solo se ha revisado fotograma a fotograma).

## 2026-12-14 (8) (sección discreta con el IBAN y botón de copiar; el botón de enviar, animado y sin flecha)

Jaime: una sección discreta con el IBAN para los regalos (de momento con un número inventado), con un botón de copiar que al pulsarlo saque un mensajito «IBAN copiado»; y una animación al pulsar «Enviar confirmación», quitándole la flecha.

- **El regalo** (`Gift` en `src/App.jsx`, `#regalo`): al final de la página, tras las preguntas, sin entrada en el menú. Titular pequeño «Vuestra presencia es nuestro mejor regalo.», una línea de texto y el IBAN en una caja con su botón «Copiar». Al pulsarlo copia el número sin espacios y sale el mensajito «IBAN copiado» (2,6 s); si el navegador no deja copiar, lo dice y el número se puede seleccionar a mano.
- **El IBAN es de mentira: `ES00 1234 5678 9012 3456 7890`.** Los dígitos de control «00» no existen, así que ningún banco lo acepta: nadie puede enviar dinero a una cuenta ajena por error. **Hay que cambiarlo por el real** en `gift.iban` (en `src/content.json` y `reference/inventario-contenidos.json`, a la vez). El titular y la frase los redactó Claude.
- **Botón «Enviar confirmación»:** sin flecha y con el texto centrado. Al pulsar se encoge un punto; mientras envía dice «Enviando…» y corre una línea por debajo; al llegar se pone verde, se asienta y dice «Confirmación enviada» con un visto que se dibuja de un trazo. Vuelve a «Enviar confirmación» en cuanto se toca otra vez el formulario. Con «reducir movimiento», los mismos estados sin animación.

## 2026-12-14 (7) (un punto delante de cada pregunta frecuente)

Jaime: que las preguntas tengan un «bullet», para que se sepa dónde empieza cada una.

- Cada pregunta lleva delante un punto verde oliva (sin números); la respuesta se alinea con el texto de la pregunta, no con el punto.

## 2026-12-14 (6) (dos preguntas frecuentes nuevas)

Jaime: añadir «¿A qué hora tengo que estar en la ermita?» (la ceremonia es a las 17:00, estar alrededor de las 16:30) y la de las alergias.

- **¿A qué hora tengo que estar en la ermita?** «La ceremonia empieza a las 17:00. Lo ideal es llegar alrededor de las 16:30.» Va la primera.
- **Tengo una alergia o intolerancia, ¿qué hago?** «Indícanoslo en el formulario de confirmación, en el campo «Alergias o restricciones alimentarias», y lo tendremos en cuenta.» Con enlace al formulario. La redacción de esta respuesta es de Claude (Jaime solo pidió la pregunta). Va antes de la del plazo para confirmar.
- Ahora son nueve preguntas: `scripts/check-content.mjs` comprueba nueve. Las respuestas con enlace ya no dependen de la posición de la pregunta, sino de su texto.

## 2026-12-14 (5) (preguntas frecuentes: sin numerar y dos respuestas más cortas)

Jaime: que las preguntas no vayan enumeradas, y quitar un fragmento de la primera respuesta y otro de la última.

- Las preguntas frecuentes ya no llevan «01, 02…» delante; la respuesta se alinea con la pregunta.
- «¿Hay aparcamiento?»: «Sí, hay aparcamiento disponible en el mismo recinto de la finca.» (fuera «— no hace falta buscar sitio en el pueblo»).
- «¿Hasta cuándo puedo confirmar mi asistencia?»: «Antes del 1 de mayo de 2027.» (fuera «por favor — nos ayuda muchísimo a organizarlo todo con tiempo»).
- Cambiado a la vez en `src/content.json` y `reference/inventario-contenidos.json` (tienen que ser idénticos).

## 2026-12-14 (4) (el plano final dura más; los dos autobuses de la línea de tiempo, animados; asteriscos en rojo)

Jaime: dejar más tiempo la escena final del vídeo (al menos 3 s antes de volver a empezar), los asteriscos del formulario en rojo, el autobús de las 18:00 animado sobre la carretera con veleros navegando y delfines saltando en bucle, el de las 03:00 animado con solo veleros dormidos y la luna reflejada en el mar, y que los delfines del vídeo de arriba salten sobre agua, no sobre blanco.

- **Vídeo de la cabecera:** el plano final (la isla entera, con los veleros y los delfines) dura ahora unos 6 s antes de fundirse y volver a empezar (41,1 s en total, ≈5,0 MB). **El mar se alarga hasta donde saltan los delfines y navegan los veleros**, unido a la mancha de la costa, para que no salten sobre el papel en blanco (`POOLS` en `mar.js`, pintado en `buildColor` de `map.js`).
- **Línea de tiempo, 18:00 y 03:00:** ya no son imágenes fijas, sino dos vídeos en bucle sin costura de 12 s (`trayecto-portals/escenas.js` → `public/video/bus.mp4` y `noche.mp4`, 960×720, ≈0,4 MB cada uno). De día el autobús va por la carretera de la costa (giran las ruedas, se mece) y pasan veleros navegando, delfines saltando, pinos y gaviotas. De noche vuelve con las ventanas y los faros encendidos; en el mar solo hay veleros fondeados, dormidos (sin velas, con su luz y sus «z»), y la luna llena con su reflejo temblando en el agua. Solo se reproducen mientras están a la vista; con «reducir movimiento» se ve su imagen fija (`bus.jpg`, `noche.jpg`). La ermita y la finca siguen siendo imágenes fijas.
- **Formulario:** el asterisco de los campos obligatorios, en el rojo de la línea de la ruta (`#cf2038`).

## 2026-12-14 (3) (el mar, vivo: el agua se mueve, los barcos navegan y los delfines saltan)

Jaime: "Me gustaría que el agua esté todo el rato en movimiento. Que los barcos naveguen y los delfines salten".

- **El agua se mueve siempre:** la aguada del mar ondula despacio y la cruzan reflejos (en el compositor, solo donde hay mar: `uSea` en `trayecto-portals/engine.js`), y cada rayita de ola se mece a su aire.
- **El color del mar llega con el propio mar**, al dibujarse, y no al final con el de la tierra: así hay agua moviéndose durante toda la película. El color de la tierra sigue llegando al final.
- **Los veleros navegan:** avanzan despacio en su rumbo y se mecen, con su agua debajo. Los tres veleritos pequeños de antes también.
- **Los delfines saltan de verdad:** salen del agua, hacen el arco y vuelven a entrar, con el cerco y las gotas al salir y al caer; cada grupo salta cada 3–4 s, avanzando un poco cada vez. El primer salto es nada más dibujarse el mar.
- Todo vive en `trayecto-portals/mar.js`. Vídeo de la cabecera y fotograma fijo, renderizados de nuevo (37,6 s, ≈4,7 MB).

## 2026-12-14 (2) (veleros y delfines en el mar del vídeo; el formulario, que se note que lo es)

Jaime: en el vídeo del principio, "en la zona del mar se añada algún velero y delfines saltando, pero que estén perfectamente integrados". Y el formulario: "que se note que es un formulario… ahora está demasiado fusionado con el fondo"; "que cuando cliques sobre algún campo no se ponga un rectángulo durante la selección"; "el desplegable de necesitarás transporte también necesito que tenga diseño bonito al desplegar".

- **Vídeo de la cabecera:** tres veleros y tres saltos de delfines (dos parejas y uno suelto) en mar abierto, dibujados con la misma pluma cuando se dibuja el mar y coloreados con la aguada del resto (`seaLife()` en `trayecto-portals/map.js`). Están lejos de Portals y de la línea roja, así que no entran en los planos cercanos. Vídeo y fotograma fijo, renderizados de nuevo.
- **Formulario en tarjeta:** un punto más clara que el papel, con borde, esquinas redondeadas y sombra suave. Dentro, los campos van en caja (tono del papel, borde fino).
- **Sin rectángulo al seleccionar:** al entrar en un campo cambia el borde a verde y se aclara el fondo; ya no aparece el contorno exterior.
- **«Sí / No» en pastillas:** la elegida, en el verde del botón.
- **Desplegable propio** para «¿Necesitarás transporte?» (`src/Select.jsx`): lista redondeada con sombra, opción resaltada y marca en la elegida; funciona con ratón, dedo y teclado. Envía los mismos valores que antes («Sí», «No», «Aún no lo sé») en el mismo campo `Transporte`. Si se intenta enviar sin elegir, avisa debajo: «Selecciona una opción.»

## 2026-12-14 (el gran día, en una línea de tiempo vertical dibujada)

Jaime: "Quiero que la sección de Un sí junto al mar. Una fiesta en la sierra. también sea dibujada de manera vertical, como un timeline, línea vertical, con eventos a ambos lados. Los eventos dibujados, igual que en el vídeo". Y los cuatro momentos: 17:00 Ermita de Portals, la ceremonia; 18:00 salida desde Portals; 18:45 llegada a Finca S'Olivaret; 03:00 salida del autobús hacia Palma. Además: el texto de apoyo de la sección, a todo el ancho de la página.

- **Línea de tiempo vertical** (`VenueChapter` en `src/WeddingChapters.jsx`): por el centro baja la línea roja a trazos de la película y a cada lado se alternan el dibujo y la hora de cada momento. La línea se va trazando al bajar por la página, con su cabeza, como en el vídeo, y cada punto se llena cuando le toca (en la finca, el corazón de la película). Con «reducir movimiento» sale entera. En móvil y tableta la línea va a la izquierda y todo queda a su derecha.
- **Cuatro dibujos fijos a pluma y acuarela**, hechos con el motor de la película (`trayecto-portals`, `?escena=`): la ermita sola sobre el papel (antes salía cruzada por la costa y el mar del mapa), el autobús saliendo de Portals (nuevo), la finca y el autobús de noche hacia Palma (nuevo). `public/video/ermita.jpg`, `bus.jpg`, `finca.jpg`, `noche.jpg`.
- La ermita y la finca conservan su dirección y «Cómo llegar».
- **Texto de apoyo a todo el ancho** de la página, bajo el título.
- Horarios: son los que ha dado Jaime (antes en la web solo figuraba el de la ceremonia).

## 2026-12-13 (9) (la foto, dibujada a pluma desde cero, y su último trazo se convierte en la costa)

Jaime, al ver la foto real pintada a pincel: "la foto tiene que ser un dibujo, completo desde cero, pero a más velocidad, porque son muchos elementos. Y luego al acabar no tiene que haber una transición de la foto al mapa de Mallorca dibujado. Tiene que estar unido el último trazo de la foto con el primer trazo del vídeo". Corrige la entrada (8): lo que no quería era aquel dibujo (contornos sueltos y manchas de color inventado), no que la foto fuese un dibujo.

- **La foto vuelve a ser un dibujo, y ya no se ve la foto real.** A pluma, desde el papel en blanco: contornos, luego las caras, luego un sombreado a rayas que sigue los tonos de la foto (más rayas y más cruzadas cuanto más oscuro; las caras, con un rayado más fino). Lo saca `tools/retrato.py` de `assets/retrato-foto.jpg` y lo guarda en `assets/retrato-lineas.json` (unos 5.800 trazos).
- **Más rápido:** el dibujo entero se hace en unos 4,3 s.
- **Sin transición:** el último trazo del retrato no se levanta; sigue en una sola línea hasta el punto de Portals y allí se convierte en la costa. La cámara va con la pluma y después se abre al plano general. La línea de unión se desvanece al abrirse el plano, para que el mapa quede limpio.
- El arranque dura 5,6 s; la cabecera, 37,6 s (≈4,4 MB, `crf 30`), en bucle.

## 2026-12-13 (8) (la foto nace de la nada, pintada; fuera el retrato dibujado)

Jaime, al ver el retrato a pluma y aguada: "dios qué horror el dibujo de la foto. Es como que la secuencia tiene que pintar desde el principio, como la isla de Mallorca, que nace de la nada".

- **Fuera el retrato dibujado** (trazos y aguada sacados automáticamente de la foto) y su generador `tools/retrato.py`. No se vuelve a convertir la foto en dibujo.
- **El arranque parte del papel en blanco**: un pincel ancho va y viene y deja pintada **la foto real**, con borde irregular de aguada y su cerco de pigmento (`drawPhoto` en `film.js`). Al acabar, la cámara viaja sin corte del último brochazo al primer trazo de la costa y se abre al plano general. El arranque dura 6,8 s; la cabecera, 38,8 s (≈4,9 MB), en bucle.
- En la web, al entrar solo se ven los nombres y el papel; en cuanto la foto empieza a pintarse entran el menú, la fecha y el botón.

## 2026-12-13 (7) (la foto se dibuja a mano y la cámara viaja hasta la isla; ermita y finca, fijas)

Jaime rectifica lo anterior: no quería que la foto se deshiciera con una transición, sino que se dibujara a mano y que la cámara fuera de su último trazo al primero de la isla. Y los dibujos de la ermita y la finca, fijos.

- **El arranque va dentro de la propia película** (`?panel=1&intro=1`, 8,5 s más; la cabecera dura ahora 40,5 s y sigue en bucle, ≈5,4 MB): sale la foto, la pluma la dibuja encima, la foto se va y llega la aguada, como en las viñetas de la ermita y la finca; después **la cámara viaja sin corte** del retrato al punto de Portals donde arranca la costa y se abre al plano general mientras la pluma da la vuelta a la isla. Ya no hay fundido ni sombreador en la web (`src/wash.js` eliminado).
- El retrato sale de la foto con `codigo/trayecto-portals/tools/retrato.py` (contornos → trazos de pluma; aguada por zonas: pelo, piel, jersey…). La foto es en blanco y negro, así que **los colores del retrato son inventados**.
- En la web: al entrar solo se ven los nombres y la foto (primer fotograma: `cabecera-inicio.jpg`); cuando la pluma empieza, entran el menú, la fecha y el botón.
- **Ermita y finca**: imagen fija, ya dibujada (`public/video/ermita.jpg`, `finca.jpg`, 1200×900), sin vídeo. Siguen el nombre, la dirección y "Cómo llegar".

## 2026-12-13 (6) (la foto que se deshace en acuarela, los dibujos de cada sitio)

Pedido por Jaime, en varios mensajes seguidos.

- **Foto de entrada nueva** (`public/assets/portada-pareja.jpg`, la de los dos riéndose en blanco y negro, recortada a 4:5 desde la que envió por WhatsApp, 642×802). Ya no es una tapa que se aparta: está **en el sitio de la película** y al entrar solo se ven los nombres y la foto. A los ~2,3 s **se deshace como una aguada de acuarela** (manchas que se corren, cerco de pigmento, charcos que se secan; `src/wash.js`, un sombreador WebGL) y **por los huecos sale el primer trazo de la isla**: la película arranca con la rotura. Entonces entran el menú, la fecha y el botón. Cualquier gesto la adelanta; sin WebGL la foto se va con un fundido; sin movimiento no hay foto ni vídeo.
- **Flecha de scroll** bajo el botón "Confirmar asistencia", donde estaba "Ver los detalles" (lleva a la cuenta atrás).
- **"¿Te vienes?"**: fuera el rótulo "Antes del 1 de mayo de 2027" que tenía encima. (El plazo sigue en la pregunta frecuente "¿Hasta cuándo puedo confirmar mi asistencia?".)
- **"Un sí junto al mar. Una fiesta en la sierra." sin mapas**: cada sitio lleva su fragmento de la película (la ermita dibujándose entre pinos; la finca entre olivos), sin rótulos, en bucle, sin controles y sin marco; debajo siguen el nombre, la dirección y "Cómo llegar". Son `public/video/ermita.mp4` y `finca.mp4` (800×600, ~8 s, 0,5 y 0,9 MB), que saca `sh build.sh` con `?panel=1&notext=1`. Los datos de los mapas siguen en `content.json` sin usarse.

## 2026-12-13 (5) (portada: nombres y fecha a la izquierda, la película a la derecha)

Jaime, tras ver la película ocupando toda la cabecera: "me gustaba como estaba antes, la isla a la derecha con la animación y a la izquierda nuestro nombre y la fecha de la boda, no que ocupe todo el header el vídeo".

- **Portada en dos mitades.** A la izquierda, "Marina & Jaime", la fecha, "Mallorca · Portals Nous · Alaró" y los botones "Confirmar asistencia" y "Ver los detalles". A la derecha, la **película entera del trayecto** (isla, zoom a la ermita, línea roja, zoom a la finca, isla completa) en un panel cuadrado **sin marco**, con los bordes difuminados sobre el papel, **en bucle y sin controles**. En móvil y pantallas verticales: nombres arriba, película debajo, botones al final.
- Versión propia de la película para esto (`?panel=1` en `codigo/trayecto-portals`, 1200×1200, ≈4,5 MB): composición vertical, sin la fecha ni "Mallorca" dibujadas (ya están en HTML, al lado), sin flecha del norte y con un fundido final a papel para que el bucle no dé un salto. `sh build.sh` la deja en `public/video/cabecera.mp4` y `.jpg`. Se retiran de la web `trayecto*.mp4`.
- **Se mantiene la foto que se abre al entrar** (la tapa de la invitación); la película empieza justo al abrirse, así que siempre se ve desde el principio (antes, con la portada de la isla sola, a Jaime "solo le hacía la línea roja").
- El menú vuelve a decir "M&J": los nombres completos están otra vez en la portada.
- Retoques posteriores, pedidos por Jaime el mismo día: debajo de la fecha solo "Mallorca" (antes "Mallorca · Portals Nous · Alaró"), y el botón "Confirmar asistencia" de la portada va sin flecha y con el texto centrado; la foto de entrada lleva debajo solo los nombres (sin la fecha) y en la portada se quita el enlace "Ver los detalles".

## 2026-12-13 (4) (la película como cabecera, con una foto que se abre)

Pedido por Jaime tras ver publicada la portada anterior ("me gusta", con cambios).

- **La cabecera es la película entera del trayecto** (la que estaba en "Un sí junto al mar…"), a todo el ancho bajo el menú, en bucle, **sin botón ni forma de pararla**. Sustituye a la portada de la isla sola, que en su pantalla "solo hacía la línea roja"; sus vídeos (`portada*`) se han retirado, aunque el modo `?hero=1` sigue en `trayecto-portals` por si se quiere recuperar. La versión horizontal para la web pasa a 1920×1080 (≈8 MB) porque ahora ocupa toda la pantalla.
- **Al entrar, primero una foto de los dos** (`story-05.jpg`, su primera foto juntos) con "Marina & Jaime" y la fecha debajo; a los ~2,4 s se abre como la tapa de una invitación (gira sobre su lomo y pasa junto a la cámara) y queda la página, donde la pluma ya va dibujando la costa. Cualquier gesto (rueda, toque, tecla) la abre antes. Sin movimiento no hay tapa: se enseña la lámina terminada.
- **El menú lleva los nombres completos** ("Marina & Jaime") en vez de "M&J", porque el título grande ya no está sobre la cabecera.
- **"Un sí junto al mar. Una fiesta en la sierra." queda solo con los dos mapas**: fuera el vídeo y la línea del autobús (el autobús sigue explicado en las preguntas frecuentes; `content.bus` se conserva en `content.json`).

## 2026-12-13 (3) (portada de película, un solo papel, una sola letra)

Pedido por Jaime y Marina tras ver publicado lo anterior.

- **Portada nueva.** "El header de abrir la invitación no nos gusta nada": fuera la ventana con foto que se abría al bajar. Ahora la portada es la propia lámina del vídeo: la isla de Mallorca se dibuja sola a pluma y acuarela a pantalla completa (9 s, una vez, y se queda), con la línea roja de Portals a Alaró, y encima, en HTML, "Marina & Jaime", la fecha bien grande, "Mallorca · Portals Nous · Alaró" y los botones "Confirmar asistencia" y "Ver los detalles". En horizontal el texto ocupa el hueco de arriba a la izquierda, sobre el mar; en vertical, título arriba, isla en medio y botones abajo. La cabecera es transparente mientras se está arriba. Sin movimiento (o si el navegador no deja reproducir) se enseña la lámina terminada. Se genera con `sh build.sh` en `codigo/trayecto-portals` (modo `?hero=1`: misma película sin zooms, viñetas ni rótulos → `public/video/portada*.mp4/.jpg`). La foto `story-05.jpg` deja de usarse en la portada (sigue en `public/assets/`).
- **Un solo fondo en toda la web: el papel del vídeo** (`#f4eddc`, medido en sus fotogramas). Ninguna sección tiene ya fondo propio (ni verdes ni blancos); el formulario pasa de tarjeta blanca a recuadro con filete fino, y el vídeo del trayecto pierde la sombra para quedar apoyado en la página.
- **Una sola tipografía: Jost, la del vídeo.** Fuera Lora y las cursivas; el énfasis de los títulos va en verde hoja en vez de en cursiva. Como la "J" de Jost baja de la línea base (y eso Jaime no lo quiere), la web usa una variante propia (`public/fonts/jost-mj-*.ttf`, ver `LEEME-jost-mj.txt`) con ese único cambio: la J se apoya en la línea. La licencia OFL lo permite.
- **El vídeo del trayecto, en bucle** mientras se ve (fuera de pantalla se para y vuelve solo). Conserva su botón de pausa.
- **Mapas pequeños.** "Exageradamente grandes": ahora son dos mapas de 290 px con esquinas redondeadas, centrados, con su pie (uno debajo del otro en móvil).
- **Fuera la franja numerada** (01 Fecha · 02 Hora · 03 Lugar · 04 Vestimenta) de debajo de los mapas. La hora sigue en el pie del mapa de la ceremonia y la vestimenta en las preguntas frecuentes; `content.details` se conserva en `content.json` sin usar.

## 2026-12-13 (2) (vídeo nuevo del trayecto y nueve ajustes de la web)

Hecho en local y compilado, sin commit ni push hasta que Jaime vea el vídeo y dé el visto bueno.

- **Vídeo nuevo del trayecto** (`codigo/trayecto-portals/`, hecho con la skill lemo-opuscar, estilo Urban Sketch · Pen & Wash): 32 s, sin sonido. La pluma dibuja Mallorca; zoom brusco a Portals y, sobre su punto de la costa, se dibuja la **Ermita de Portals** (del natural, desde la foto que pasó Jaime) con su rótulo ("La ceremonia · Carrer Oratori, 1 · Portals Nous"); una línea roja a trazos sale de la ermita y va recta hasta Alaró; zoom brusco y se dibuja la **Finca S'Olivaret** (desde la vista aérea) con su rótulo; página entera. `sh build.sh` en esa carpeta lo regenera todo, incluidas las versiones web de `public/video/` (1280×720 y 720×1280). Costa: Natural Earth (dominio público). Ver `TREATMENT.md` y `CREDITS` allí.
  - Segunda versión, tras verla Jaime y Marina ("me gusta la primera versión", con cambios): **tipografía sans serif** (Jost, la de la web) en vez de letra manuscrita; **fuera** las flechas, la cruz de Portals, los horarios (17:00, 18:15, 18:45 – 19:00), el rótulo final "Portals Nous · 17:00" y "Marina & Jaime"; la ermita dibujada donde estaba la cruz y con más zoom.
- **El vídeo va dentro de "Un sí junto al mar. Una fiesta en la sierra."** (entre el título y las pestañas de los dos escenarios), con la línea del autobús debajo. **Eliminada la sección "Y después, ponemos rumbo a la fiesta."** (con sus dos mapas incrustados de Google; los enlaces "Cómo llegar" siguen en cada escenario) y su entrada "Cómo llegar" del menú. `BusJourney.jsx` vuelve a usarse; marco y botón adaptados al papel crema.
- **Los dos sitios, solo en mapa** (pedido por Jaime tras publicar: "pondría solo dos mapas, sin fotos del sitio ni nada"): debajo de la línea del autobús ya no hay pestañas ni fotos; quedan dos mapas de Google lado a lado (uno debajo del otro en móvil), cada uno con su nombre, dirección y enlace "Cómo llegar". El mapa de la celebración busca ahora "Hotel Rural S'Olivaret & Spa" para que la chincheta caiga en la finca (antes la dirección sola no la marcaba) y los dos mapas salen en español (`hl=es`). La franja Fecha / Hora / Lugar / Vestimenta se mantiene.
- **Eliminado el pie de página entero** (fotos, "Marina & Jaime", "Volver al inicio", franja final). La web acaba en las preguntas frecuentes. Las dos fotos del pie siguen en `public/assets/` sin usarse.
- **Formulario sin correo electrónico.** Nuevo: "¿Vienes con acompañante?" (Sí / No; obligatorio solo si asiste) y, si dice que sí, se abre despacio debajo "Nombre y apellidos de tu acompañante" (obligatorio). **Ojo con la hoja de cálculo**: el Apps Script publicado solo guarda los parámetros que conoce, así que el nombre del acompañante se envía también como `Email` y cae en la **tercera columna** (la que antes era el correo). Conviene renombrar a mano esa cabecera a "Acompañante". `google-apps-script.gs` del repo ya lo refleja, pero no hace falta volver a publicarlo.
- **Fuera el botón de pausar animaciones** de la cabecera. Se sigue respetando "reducir movimiento" del sistema.
- **Portada**: la fecha ("3 de julio de 2027") pasa a ser grande, en serif, abajo a la izquierda (centrada bajo la foto en móvil, donde antes solo salía a 8 px). Fuera "Una fecha. Todo por celebrar."; a la derecha queda "Sábado · 17:00 h / Portals Nous · Alaró".
- **Títulos de sección más contenidos y en una sola línea** en escritorio (una o dos en móvil): "Un sí junto al mar. Una fiesta en la sierra.", "Despertar en Mallorca.", "Y después, ponemos rumbo a la fiesta.", "¿Te vienes?", "Preguntas frecuentes.". Comprobado de 360 a 1920 px.
- **"Tiempo previsto"** deja de ser una sección grande y pasa a ser una franja compacta (título pequeño + los cuatro datos en fila, 2×2 en móvil).
- **Booking**: "Ver más alojamientos en Mallorca" abre la búsqueda del **2 al 4 de julio de 2027** (antes 3–4). Comprobado: Booking muestra "vie, 2 jul — dom, 4 jul".
- Arreglos de paso: desbordamiento horizontal de 10 px en tableta (foto del formulario) y menú móvil alineado a la derecha tras quitar el botón de pausa.
- **Pendiente**: Jaime pidió "cambiar las respuestas de las FAQ" pero aún no ha dado los textos nuevos.

## 2026-12-13 (ceremonia en la Ermita de Portals, fuera la galería, contador de canciones, favicon)

- **La ceremonia cambia de sitio**: ya no es en la Parroquia de Santa Teresa (Palma) sino en la **Ermita de Portals** (Carrer Oratori, 1, 07181 Portals Nous, Calvià; en Google Maps figura como "Ermita de Portals Nous"). Sigue a las 17:00. Actualizado en: pestaña de la ceremonia y tarjeta "Lugar" de Detalles, intro de los dos escenarios, bloque y mapa de "Cómo llegar", enlaces de Google Maps, evento de Google Calendar y archivo `.ics`. Textos que decían Palma: el titular "Un sí en Palma." pasa a **"Un sí junto al mar."** (propuesta de Claude, la ermita está sobre el mar), "Palma." → "Portals Nous." y "Palma · Alaró" → "Portals Nous · Alaró" en la portada.
- **Autobús**: sale de la Ermita de Portals hacia la finca de Alaró (dicho por Jaime). Al acabar la fiesta **vuelve a Palma** (confirmado por Jaime el mismo día): "Ermita de Portals → Alaró (finca) → Palma", también en la pregunta "¿Habrá transporte?".
- **Vídeo del trayecto retirado de la web** (decisión de Jaime: publicar ya sin vídeo y no rehacerlo todavía): empezaba en Santa Teresa con su rótulo. Se quitan los `.mp4`/`.jpg` de `public/video/` y el crédito de IGN/OSM; `src/BusJourney.jsx` se conserva sin usar para cuando se rehaga. El taller sigue en `codigo/video-trayecto/`.
- **Eliminada por completo la sección "Lo que nos ha traído hasta aquí"** (galería de 14 fotos) y su entrada "La boda" del menú, a petición de Jaime. Las 13 fotos que ya no se usan se guardan intactas en `codigo/reference/fotos-historia/` y dejan de publicarse en `assets/`; `story-05` sigue en la portada. `check-content` ya no exige las 14 fotos.
- **Formulario**: bajo el botón de enviar queda **solo el contador de canciones enviadas, con el logo de Spotify**; fuera "personas confirmadas" y "necesitan transporte" (el Apps Script sigue devolviendo los tres datos, la web solo usa `canciones`).
- **Favicon**: el sello de lacre "M&J" pasa a ser un **corazón rojo** (`favicon.svg`, PNG de 32 px y de 180 px con fondo papel para iOS). El sello queda en el historial de git.
- **Arreglo en móvil**: el recuadro del formulario se salía ~130 px de su sección y el contador se montaba sobre el título de "Preguntas frecuentes" (el espacio entre bloques estaba en %, que en una sola columna no reserva altura). Ya estaba así en la web publicada.

## 2026-11-02 (vídeo del trayecto en "Cómo llegar")

- **Fuera la escena de la carretera generada por IA y el Ferrari 3D** ("falsísimo", según Jaime). En su lugar, un **vídeo de 45 s del trayecto real** hecho con onetake (la misma herramienta que el vídeo de Turbi): cámara cenital sobre **fotografía aérea real del IGN (PNOA)** y el relieve real, con la **ruta real por carretera (OpenStreetMap)** de la iglesia de Santa Teresa a la Finca S'Olivaret.
- Lo que se ve: la iglesia con su rótulo, el autobús (la foto real de `bus-route.png`, sin fondo) cae en la iglesia, latigazo de cámara que enseña Palma y la bahía, el autobús deja la estela y los barrios/pueblos por los que pasa aparecen letra a letra y se quedan ~3 s para leerlos (Son Dureta, Camp d'en Serralta, Son Fortesa, Marratxí, Sant Marçal, Santa Maria del Camí, Consell, Alaró). Llegada a la finca: reloj a las **18:00** que gira hasta las **03:00** con la luz cada vez más dorada, corte seco a **mapa nocturno**, y el autobús vuelve a Palma con los faros encendidos (el reloj llega a 03:29, lo que dura el trayecto real). Cierre: "Marina & Jaime · Sábado 3 de julio de 2027" sobre Palma de noche.
- Horas 18:00 y 03:00: las dio Jaime; la web aún no las menciona en ningún otro sitio.
- En la web (`src/BusJourney.jsx`): versión horizontal (1280×720, 7 MB) o vertical en móvil (720×1280, 6,8 MB), sin sonido, empieza sola al verse, se reproduce una vez, botón de pausa / volver a ver; con animaciones desactivadas no arranca solo. Créditos de IGN, Terrain Tiles y OpenStreetMap bajo el vídeo.
- Eliminados Three.js, el modelo del Ferrari, las escenas generadas y código 3D sin usar: el JS de la web pasa de >1,2 MB a 388 kB.
- Fuente del vídeo en `codigo/video-trayecto/` (datos pesados fuera de git; ver diseño en `codigo/docs/superpowers/specs/2026-11-02-trayecto-video-design.md`). Se renderiza con `tools/render_gpu.py` (GPU, ~8× más rápido).

## 2026-11-02 (rediseño "Atlas de luz" — rama `rediseno-atlas-luz`, sin publicar)

- **Nuevo diseño completo** aportado por Jaime (carpeta `boda-atlas-luz`, hecha con otra herramienta). La web pasa de HTML/CSS/JS estático a **React + Vite** (GSAP para animaciones, Three.js para el coche 3D). El código vive en `src/`, las imágenes en `public/assets/`; `npm run build` genera la web final en `dist/client/`. Se borraron `index.html`/`style.css`/`script.js`/`assets/` antiguos (las 26 imágenes originales están intactas en `public/assets/`, verificado con `npm run check:content`).
- Novedades visuales: portada con la foto en arco que se abre al hacer scroll, galería de recuerdos arrastrable, selector ceremonia/celebración, explorador de alojamientos, y escena de carretera de montaña con un coche que avanza con el scroll (escena ilustrativa; la info real del autobús Palma→Alaró→Palma se mantiene debajo).
- **Tipografía: Cormorant Garamond → Lora** (fuentes variables locales en `public/fonts/`). Mismo motivo de siempre: la "J" de Cormorant baja por debajo de la línea; la de Lora no. Con Lora (más ancha) el bloque de "Tiempo previsto" se salía de pantalla en móviles de ≤390px — corregido en `src/experience.css`.
- **Recuperado del diseño anterior** en `index.html`: script que fuerza a cargar arriba del todo, metas OG/Twitter con `og-image.jpg` (ahora en `public/assets/`) y favicon SVG del sello.
- **Sello de lacre**: el nuevo diseño lo sustituye por "M&J" en texto en cabecera y pie; Jaime decide dejarlo así de momento. El favicon sí sigue siendo el sello.
- **Coche 3D**: es el Ferrari 458 de los ejemplos de Three.js (licencia del modelo sin confirmar); Jaime lo acepta porque la web es personal, no comercial.
- **RSVP real activado** (`src/config.js`, `RSVP_CONFIG.demo = false`): mismos nombres de campo y valores que el Apps Script (`google-apps-script.gs`), comprobado; los contadores leen la hoja real.
- **Publicación igual que siempre (commit + push), sin GitHub Actions ni ramas extra**: el código fuente del diseño vive en `codigo/`; `npm run build` (desde `codigo/`) comprueba el contenido, compila y copia la web resultante a la raíz del repo (`index.html`, `assets/`, `fonts/`, `models/`, `scenes/`…), que GitHub Pages sigue sirviendo sin cambiar su configuración. Se descartaron antes una GitHub Action y una rama `gh-pages`: Jaime prefiere que funcione como el resto de sus proyectos. **No editar a mano los archivos de la raíz generados** — se sobrescriben en cada build; los cambios se hacen en `codigo/src/` o `codigo/public/`.

## 2026-08-26 ("Nuestra historia" como línea del tiempo)

- **Sección "La boda" rediseñada**: se quitó el párrafo de bienvenida y el título "Un “sí quiero”, rodeados de los nuestros" (a petición del usuario) — ahora la sección tiene un único título, "Nuestra historia", con más peso visual (antes era solo el kicker pequeño encima del párrafo).
- **El pase de fotos pasó de automático a un carrusel controlado**: antes las 14 fotos rotaban solas cada 2s sin texto; ahora es una línea del tiempo navegable con flechas (‹ ›) superpuestas sobre la foto y puntos indicadores debajo, con un comentario en cursiva bajo cada foto (`data-caption` en cada `<img>`, mostrado en `#storyCaption` vía `script.js`). Foto más grande que antes (480px de ancho máx. frente a 360px).
- **Orden**: `story-05` (mirador George Sand, primera foto de la pareja juntos) va la primera — confirmado por el usuario. El resto de fotos, sin orden cronológico confirmado todavía, quedan detrás en su orden numérico original como marcador temporal.
- Motivo: idea elegida por el usuario dentro de una ronda de brainstorming sobre "cosas para sorprender a los invitados" (ver ideas descartadas/pendientes arriba).

## 2026-08-20 (estética y ambiente)

Ronda de mejoras visuales propuesta por Claude y aprobada en bloque por el usuario ("aplica esto"):

- **Sello de lacre "M&J"**: nuevo monograma con forma de sello de lacre orgánico (degradado terracota, borde irregular), definido una vez como símbolo SVG reutilizable. Se usa en dos sitios: **favicon** (retoma la idea que llevaba aparcada desde el 2026-08-18 — `assets/favicon.svg` + PNG de respaldo en 32px/180px) y **footer** (sustituye al "M & J" de texto anterior). ~~También se probaron separadores decorativos (ramas de olivo + el sello) entre secciones~~ — el usuario los quitó poco después de verlos, junto con la línea+círculo que había bajo el párrafo de "Nuestra historia" (también eliminada). No reintroducir separadores de sección sin que lo pida.
- **Parallax sutil en las fotos del hero**: se desplazan ligeramente más lento que el resto del contenido al hacer scroll (±26px). Requirió envolver cada foto en un contenedor con overflow oculto y la imagen algo sobredimensionada (118% de alto) para que el desplazamiento no dejase huecos visibles en el marco.
- **Cuenta atrás con "vuelta de página"**: los números giran en 3D (rotateX) cada vez que cambian, en vez de sustituirse en seco — sensación de reloj mecánico/flip clock.
- **Sello de tinta al pulsar botones**: los botones (`.btn`) muestran un efecto de tinta expandiéndose desde el punto de clic, recortado a la forma de píldora, más una ligera compresión al pulsar.
- Todas las animaciones nuevas respetan `prefers-reduced-motion`.

## 2026-08-20 (continuación)

- **Hora de la ceremonia confirmada**: quitada la nota "(ajustar horario definitivo)" bajo "17:00h — ceremonia" en Detalles — las 17:00 ya no son un placeholder, es la hora definitiva.
- **Móvil: icono de "Guardar la fecha" simétrico y sin chocar con el scroll**: el icono "3 JUL" se pasó de ir a la izquierda del texto (envuelto en dos líneas y visualmente muy separado del icono) a ir apilado encima, centrado. También se aumentó el padding inferior del hero en móvil porque "Añadir a Apple Calendar" se solapaba con el cursor de scroll hacia abajo.
- **Autobús: sentido corregido y llega hasta los extremos**: la foto mira de fábrica hacia la izquierda, así que iba marcha atrás (morro hacia Palma) en el tramo Palma→Alaró — se invirtió qué tramo usa cada espejo. Además, el recorrido pasó a calcularse con `calc(var(--bus-w)/2)` en vez de un porcentaje fijo, para que el morro toque exactamente cada extremo (antes se quedaba corto) sin salirse del recuadro.
- **Autobús con foto real**: el usuario pasó un PNG de un autocar y se sustituyó el icono dibujado a mano por esa foto (recortada al bus y comprimida a `assets/bus-route.png`), con "M&J" superpuesto en el costado a modo de serigrafía. El texto tiene su propia animación de espejo sincronizada con el giro del bus, para que no se lea al revés en el viaje de vuelta. Se ajustó también el rango de recorrido (antes el bus se salía del recuadro por el borde con la foto, más ancha que el icono anterior) y el tamaño en móvil.
- **Fix: la web ya no se queda en "Confirmar asistencia" al refrescar** — pasaba porque el navegador restaura la posición de scroll y/o queda `#confirmar` en la URL tras usar el menú. Ahora cada carga fuerza scroll a inicio (`history.scrollRestoration = 'manual'`) y limpia el hash de la URL.
- **"Cómo llegar" → La celebración**: el título pasa de "Hotel Rural S'Olivaret & Spa" a **"Finca S'Olivaret"** (la sección "¿Dónde alojarse?" sigue usando el nombre completo del hotel, sin cambios ahí).

## 2026-08-20

- **Recuadro del autobús mucho más grande**: el usuario pidió agrandar todo el conjunto (recuadro, texto "Palma"/"Alaró" y el propio autobús). Se rediseñó para poner las dos ciudades en una fila arriba (space-between) en vez de a los lados de la línea, así el autobús puede ser bastante más grande (110px escritorio / 88px móvil) sin arriesgar solaparse con el texto en pantallas estrechas — con el diseño anterior (ciudades a los lados) sí llegaba a solaparse en 375px. Ofrecido también animar un PNG de autobús que el usuario pueda pasar, en vez del SVG dibujado a mano, si lo prefiere más adelante.
- **"Ver más alojamientos"** ya no apunta solo a Alaró sin fechas — ahora es una búsqueda en Booking.com de **Mallorca** con el checkin/checkout del 3 al 4 de julio de 2027 (la noche de la boda) ya rellenados.
- **Autobús animado más grande**, con una franja terracota en el costado rotulada "M&J" (serigrafía), a petición del usuario tras ver la primera versión.
- **Autobús animado**: en el aviso "Autobús organizado" de "Cómo llegar", un icono de autobús recorre en bucle una línea punteada de Palma a Alaró, se gira al llegar a cada extremo y vuelve — visualiza el trayecto de ida y vuelta descrito en el texto. Respeta `prefers-reduced-motion`.
- **FAQ**: la respuesta de "¿Cuál es el código de vestimenta?" ahora añade "(Si vienes en bañador no te juzgaremos)"; nueva pregunta "¿Hará mucho calor?" con respuesta graciosa sobre el peinado.
- **"Cómo llegar" rediseñada a dos columnas** lado a lado (La ceremonia / La celebración), igual que "Detalles del gran día" y "Tiempo previsto" — antes eran dos bloques apilados a todo lo ancho con mucho scroll vertical; ahora cada columna tiene su dirección, botón y mapa, con el aviso del autobús como franja compacta al final.
- **Ubicación de la ceremonia añadida (dato clave)**: la ceremonia es en la **Parroquia de Santa Teresa del Niño Jesús** (Carrer de Pilar Juncosa, 13, Ponent, 07014 Palma) — distinta de la finca de Alaró, donde solo se celebra el convite. "Cómo llegar" pasa de una ubicación a dos bloques (La ceremonia / La celebración), cada uno con su dirección, botón de Google Maps y mapa embebido, más un aviso de que hay **autobús organizado Palma (iglesia) → Alaró (finca) → Palma** de vuelta (confirmado por el usuario). Se actualizó también: la tarjeta "Lugar" en Detalles (ahora remite a "Cómo llegar" en vez de dar una sola dirección), la ubicación/descripción del evento de Google Calendar y del `.ics` (usan la dirección de la iglesia + mencionan ambos puntos), y la FAQ de transporte (antes decía "autobús desde el pueblo de Alaró", ya no era correcto).
- **Texto del código promocional** ajustado a "Código promocional para los asistentes de la boda: Próximamente".
- **Cache-busting** (`?v=4`) en los enlaces a `style.css`/`script.js` en `index.html`: GitHub Pages sirve estos archivos con `cache-control: max-age=600`, y el usuario vio una vez un cambio que no se reflejaba por caché del navegador. A partir de ahora, cada vez que se edite `style.css` o `script.js`, subir también la versión (`?v=N`) en `index.html` para forzar que el navegador pida la versión nueva.
- **Fotos del hero en móvil**: antes se encogían a 78px pegadas en las esquinas (casi invisibles); ahora se muestran a buen tamaño en una fila propia encima del nombre. Verificado sin desbordamiento horizontal en 320/375/428px.
- **"Guardar la fecha" más grande**: el texto pasa de 0.8rem a ~0.95–1.05rem.
- **"Guardar la fecha" con llamada de atención**: al cargar la web, los enlaces "Guardar en Google Calendar · Añadir a Apple Calendar" pulsan dos veces con un resplandor dorado suave (justo después del fundido de entrada del hero), para que el visitante se fije en que puede guardar la boda en su calendario. Respeta `prefers-reduced-motion`. De paso, el botón "Añadir a Apple / Outlook" se simplificó a "Añadir a Apple Calendar" (el archivo .ics generado sigue funcionando igual en Outlook, solo cambió la etiqueta visible).
- **Código promocional del hotel S'Olivaret**: aún no está confirmado por el hotel, así que se cambió `MARINAYJAIME27` por "Próximamente" en la tarjeta de alojamiento. Actualizar cuando el hotel lo confirme.
- **Repo renombrado a `boda`** (antes `Boda-Marina-y-Jaime`) para acortar la URL: ahora es https://marinayjaime.github.io/boda/. Actualizadas todas las referencias (meta tags OG/Twitter en `index.html`, `README.md`, remote de git local).
- **Miniatura simplificada**: se quitó el texto/nombre superpuesto de `assets/og-image.jpg` porque WhatsApp recorta la miniatura y solo se veía un fragmento del diseño con las letras cortadas. Ahora es directamente la foto de la pareja a pantalla completa (1200×630), sin texto.
- **Miniatura al compartir el enlace** (Open Graph/Twitter Card): diseñada una imagen a medida (`assets/og-image.jpg`, 1200×630) con la tipografía y paleta del sitio (Lora + Jost, tonos tierra/terracota/oliva) y una foto de la pareja, generada renderizando un HTML propio con Chrome headless. Añadidas las meta tags `og:*` y `twitter:*` en `index.html` apuntando a la URL pública de GitHub Pages. Ahora compartir el link por WhatsApp/email/redes muestra una tarjeta con foto en vez de nada.
- **Web publicada de verdad**: repo git creado (`boda`, antes no existía control de versiones) y desplegado en **GitHub Pages**. URL pública: https://marinayjaime.github.io/boda/ — repo en https://github.com/marinayjaime/boda. A partir de ahora, cualquier cambio se publica haciendo `git add -A && git commit -m "..." && git push` (GitHub Pages redespliega solo en 1–2 min). Instrucciones actualizadas en `README.md`.

## 2026-08-18

- **Fotos reales en "¿Dónde alojarse?"**: cada alojamiento tiene ahora su foto principal (sacadas de sus webs oficiales o, cuando esa web estaba rota/inaccesible, de fichas fiables como Trivago). La tarjeta de **Hotel Rural S'Olivaret & Spa** se destacó como tarjeta "featured" (a todo el ancho, con borde e insignia "Es la propia finca de la boda") porque coincide con la dirección exacta de la boda — es el sitio donde os casáis. Incluye el código promocional **MARINAYJAIME27** para quienes se alojen allí la noche de la boda.
- **FAQ movida**: ahora va después del formulario de confirmación (antes iba justo después de "Cómo llegar").
- **"Detalles del gran día" y "Tiempo previsto" fusionadas** en una sola sección de dos columnas (Detalles a la izquierda, Tiempo a la derecha) para reducir el scroll. El título de la columna de tiempo se acortó a "Tiempo previsto" (antes incluía la fecha, que ya se repite en la columna de al lado).
- **Nuevas secciones**: "¿Dónde alojarse?" (hoteles/casas rurales reales cerca de Alaró con enlaces a Google Maps), FAQ en acordeón (aparcamiento, niños, alojamiento, transporte de vuelta, vestimenta, fecha límite), botones "Guardar la fecha" (Google Calendar + descarga .ics) bajo la cuenta atrás, y contador en vivo de confirmaciones sobre el formulario (lee el nº de "Sí" desde Google Sheets vía un `doGet` nuevo en `google-apps-script.gs`).
- Quitada la frase explicativa bajo la sección "Tiempo previsto" (a petición del usuario, se dejaron solo las tarjetas de datos).
- Sección "Tiempo previsto para el 3 de julio de 2027" añadida con la media histórica real de julio en Alaró/Mallorca (no existe predicción real a más de un año vista): máx. 29–31°C, mín. 18–19°C, ~4% prob. de lluvia, ~11h de sol.
- Foto del footer ampliada mucho (hasta 460px), con marco y sombra más presentes.
- Quitado el arco decorativo de fondo del hero (a petición del usuario).
- Fotos del hero (izquierda/derecha) rediseñadas: ahora son más grandes y están perfectamente centradas — la distancia margen→foto es igual que foto→título en cualquier ancho de pantalla (se pasó de posicionamiento absoluto a flexbox con `order`).
- **Cambio de tipografía de títulos**: de Fraunces a **Lora** en toda la web. Motivo: Fraunces (y prácticamente cualquier serif elegante probada — Cormorant, Playfair, Bodoni, EB Garamond...) dibuja la "J" mayúscula con un gancho que baja de la línea base; es una convención tipográfica clásica pero al usuario no le convencía visualmente. Lora resuelve el problema (J apoyada en la línea base, en redonda y en cursiva) manteniendo el mismo nivel de elegancia. También se corrigió el símbolo "&" del hero, que con la cursiva de Fraunces se veía como una "e" estilizada.
- Quitado el campo "Número de acompañantes" del formulario RSVP (y de la columna correspondiente en Google Sheets).
- Arreglado un desalineado visual: la pregunta "¿Asistirás? *" no estaba alineada con el resto de campos del formulario (el `<fieldset>` traía relleno por defecto del navegador).
- Cambiadas las opciones de "¿Necesitarás transporte?" a simplemente Sí / No / Aún no lo sé.
- Añadidas fotos reales de la pareja: dos en el hero (marcos con forma de arco, izquierda y derecha) y una en el footer (marco circular). Imágenes convertidas de HEIC/PNG a JPEG optimizado en `assets/`.
- **Cambio de backend del formulario RSVP**: de Formspree a **Google Sheets** (vía Google Apps Script). Motivo: el plan gratuito de Formspree resultó no ser realmente gratis / demasiado limitado. Cada confirmación se guarda como fila en una Google Sheet propia del usuario, sin límite de envíos. Ver `google-apps-script.gs` y las instrucciones en `README.md`.
- Construcción inicial de la web: `index.html`, `style.css`, `script.js` — landing de una sola página estilo "elegante mediterráneo" (piedra caliza, olivo, terracota, oro), con hero + cuenta atrás, sección "La boda", "Detalles", mapa "Cómo llegar" con botón de ruta a Google Maps, y formulario de confirmación de asistencia.

## Decisiones y datos clave a tener en cuenta

- **Boda**: Marina & Jaime, 3 de julio de 2027, Carretera Alaró–Orient Km 3, 07340 Alaró, Mallorca. Hora de ceremonia puesta de forma provisional a las 17:00 (constante `WEDDING_DATE` en `script.js` y horario en el `.ics`/Google Calendar — hay que ajustarla si cambia).
- **Backend del RSVP**: Google Sheets vía Apps Script (no Formspree). La URL se pega en `SHEET_SCRIPT_URL` en `script.js`. Mientras no esté configurada, el formulario avisa y el contador en vivo no se muestra (comportamiento esperado, no es un bug).
- **Tipografía**: Lora (títulos) + Jost (cuerpo). No volver a Fraunces para los títulos sin resolver antes el problema de la "J" con descendente.
- Boda solo para adultos (sin niños) — así está reflejado en la FAQ.
- Habrá aparcamiento en el propio recinto y transporte organizado (autobús) de ida y vuelta desde el pueblo — reflejado en la FAQ y ya preguntado en el propio formulario RSVP.
- **La boda es en el Hotel Rural S'Olivaret & Spa** (misma dirección que la finca de la boda). Código promocional para invitados que se alojen ahí la noche de la boda: **MARINAYJAIME27** (ya en la sección "¿Dónde alojarse?").
