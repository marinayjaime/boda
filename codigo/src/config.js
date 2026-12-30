// El prototipo no añade respuestas ficticias a la lista real de invitados.
// Para conectar los envíos reales: cambia demo a false tras revisar el diseño.
export const RSVP_CONFIG = {
  demo: false,
  endpoint: 'https://script.google.com/macros/s/AKfycbyRPpfM2XIP6ErkZL5bUcOX3E42np3U_wZ3SASprx99XEvmj5kPR18xH4wn6BI_MzNW0w/exec',
  // Pestaña «Mensajes» de la hoja, la única publicada (CSV): una columna con «Nombre | mensaje».
  messages: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS1vm31kLF1_dRlibJE-nElPGe0w4U8d1KEGscRA3CcDux0k0OyP47E9gLUOuYLTCIc6z5x2Eax5M_A/pub?gid=591628393&single=true&output=csv',
};
export const WEDDING_DATE = '2027-07-03T17:00:00+02:00';
