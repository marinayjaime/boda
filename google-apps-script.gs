/**
 * Script para recibir las confirmaciones del formulario de la web de la boda
 * y guardarlas como filas en esta misma Google Sheet.
 *
 * INSTALACIÓN (ver README.md para el paso a paso con capturas):
 * 1. Crea una Google Sheet nueva en Google Drive.
 * 2. Extensiones > Apps Script.
 * 3. Borra el contenido de Code.gs y pega este archivo entero.
 * 4. Guarda (icono del disquete).
 * 5. Implementar > Nueva implementación > tipo "Aplicación web".
 *    - Ejecutar como: Yo (tu cuenta)
 *    - Quién tiene acceso: Cualquier usuario
 * 6. Copia la URL que termina en /exec y pégala en script.js
 *    en la constante SHEET_SCRIPT_URL.
 */

const SHEET_NAME = 'Confirmaciones';
const ASISTE_VALUE = 'Sí, allí estaré';
const TRANSPORTE_VALUE = 'Sí';

// Mensajes que se enseñan al final de la web. La columna «Mostrar en la web» (se crea sola) manda:
//   «no» → no sale · «sí» → sale · vacía → sale solo si se envió después de MENSAJES_DESDE
// (los anteriores se escribieron cuando el formulario no avisaba de que se publicarían).
const MOSTRAR_HEADER = 'Mostrar en la web';
const MENSAJES_DESDE = new Date('2026-12-30T13:09:15+01:00');
const MENSAJES_MAX = 60;
const MENSAJE_LARGO_MAX = 300;

// Responde a los contadores en vivo de la web: nº de personas confirmadas,
// nº que necesitan transporte y nº de canciones enviadas. Y devuelve los mensajes para los novios
// que se pueden enseñar, del más nuevo al más antiguo, solo con el nombre de pila.
function doGet(e) {
  const sheet = getOrCreateSheet_();
  const values = sheet.getDataRange().getValues();
  let confirmados = 0;
  let transporte = 0;
  let canciones = 0;
  const mensajes = [];
  const mostrarCol = columnaMostrar_(sheet, values[0]);
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[3] === ASISTE_VALUE) confirmados++;
    if (row[4] === TRANSPORTE_VALUE) transporte++;
    if (row[6] && String(row[6]).trim() !== '') canciones++;
    const texto = String(row[7] || '').trim();
    if (texto && sePuedeMostrar_(row[mostrarCol], row[0])) {
      mensajes.push({
        nombre: String(row[1] || '').trim().split(/\s+/)[0],
        texto: texto.length > MENSAJE_LARGO_MAX ? texto.slice(0, MENSAJE_LARGO_MAX).trim() + '…' : texto,
      });
    }
  }
  return ContentService.createTextOutput(JSON.stringify({
    confirmados, transporte, canciones,
    mensajes: mensajes.reverse().slice(0, MENSAJES_MAX),
  }))
    .setMimeType(ContentService.MimeType.JSON);
}

function sePuedeMostrar_(marca, fecha) {
  const m = String(marca === undefined ? '' : marca).trim().toLowerCase();
  if (m === 'sí' || m === 'si') return true;
  if (m !== '') return false; // «no» o cualquier otra cosa: ante la duda, no se publica.
  return new Date(fecha).getTime() >= MENSAJES_DESDE.getTime();
}

// Posición (desde 0) de la columna «Mostrar en la web»; si no existe, la añade al final.
function columnaMostrar_(sheet, headers) {
  const i = headers.indexOf(MOSTRAR_HEADER);
  if (i !== -1) return i;
  const col = Math.max(headers.length, 8);
  sheet.getRange(1, col + 1).setValue(MOSTRAR_HEADER);
  return col;
}

function doPost(e) {
  const sheet = getOrCreateSheet_();
  const p = e.parameter;

  // Anti-spam: si el campo oculto "_gotcha" viene relleno, es un bot.
  if (p['_gotcha']) {
    return ContentService.createTextOutput(JSON.stringify({ result: 'ignored' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  sheet.appendRow([
    new Date(),
    p['Nombre'] || '',
    // Tercera columna: nombre del acompañante. La web ya no pide el correo (13-12-2026) y envía
    // el acompañante también como 'Email', para que la versión ya publicada de este script lo siga guardando.
    p['Acompañante'] || p['Email'] || '',
    p['Asistencia'] || '',
    p['Transporte'] || '',
    p['Alergias'] || '',
    p['Canción'] || '',
    p['Mensaje'] || '',
  ]);

  return ContentService.createTextOutput(JSON.stringify({ result: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Fecha de envío',
      'Nombre',
      'Acompañante',
      'Asistencia',
      'Transporte',
      'Alergias',
      'Canción',
      'Mensaje',
    ]);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, 8);
  }
  return sheet;
}
