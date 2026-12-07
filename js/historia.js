/* La historia completa: todos los capítulos en un solo mapa de nodos (es lo que arranca Motor.iniciar). */
const HISTORIA = {
  inicio: CAPITULO1.inicio,
  tejido: CAPITULO1.tejido,
  tejidos: [CAPITULO1.tejido, CAPITULO2.tejido, CAPITULO3.tejido, CAPITULO4.tejido, CAPITULO5.tejido], // por día, para el patrón de bordado
  finales: Object.values(CAPITULO5.FINALES).map(f => f.titulo), // para la galería de la libreta
  nodos: Object.assign({}, CAPITULO1.nodos, CAPITULO2.nodos, CAPITULO3.nodos, CAPITULO4.nodos, CAPITULO5.nodos)
};
