/* Datos de ejemplo de Lazzo (prototipo). Todo lo que crea cada visitante se guarda en su propio navegador. */
window.LAZZO_DATA = {
  CATS: [
    { id: 'hogar',   name: 'Hogar' },
    { id: 'libros',  name: 'Libros' },
    { id: 'plantas', name: 'Plantas' },
    { id: 'taller',  name: 'Taller' },
    { id: 'ropa',    name: 'Ropa' },
    { id: 'juegos',  name: 'Juegos' }
  ],
  CERROS: ['Cerro Monjas', 'Cerro Alegre', 'Cerro Concepción', 'Cerro Bellavista', 'Cerro Florida',
    'Cerro Cordillera', 'Cerro Barón', 'Cerro Larraín', 'Cerro Playa Ancha', 'Cerro Placeres',
    'Cerro Esperanza', 'Cerro Artillería', 'Cerro Yungay', 'Cerro Panteón', 'Cerro Las Cañas',
    'Cerro La Cruz', 'Cerro O\'Higgins', 'Cerro Mariposas', 'Plan de Valparaíso'],
  // Centro aproximado de cada cerro (para ubicar en el mapa lo que publica cada persona)
  CERRO_LL: {
    'Cerro Monjas': [-33.0525, -71.6125], 'Cerro Alegre': [-33.0432, -71.6282], 'Cerro Concepción': [-33.0417, -71.6262],
    'Cerro Bellavista': [-33.0468, -71.6212], 'Cerro Florida': [-33.0512, -71.6178], 'Cerro Cordillera': [-33.0425, -71.6338],
    'Cerro Barón': [-33.0402, -71.6000], 'Cerro Larraín': [-33.0445, -71.5960], 'Cerro Playa Ancha': [-33.0310, -71.6430],
    'Cerro Placeres': [-33.0370, -71.5880], 'Cerro Esperanza': [-33.0478, -71.6030], 'Cerro Artillería': [-33.0335, -71.6345],
    'Cerro Yungay': [-33.0455, -71.6245], 'Cerro Panteón': [-33.0445, -71.6232], 'Cerro Las Cañas': [-33.0545, -71.6130],
    'Cerro La Cruz': [-33.0550, -71.6170], 'Cerro O\'Higgins': [-33.0560, -71.6050], 'Cerro Mariposas': [-33.0580, -71.6120],
    'Plan de Valparaíso': [-33.0440, -71.6150]
  },
  ESTADOS: ['Como nuevo', 'Buen estado', 'Con detalles', 'Para reparar'],

  // Vecinos de ejemplo
  PEOPLE: {
    ignacio:  { id: 'ignacio',  name: 'Ignacio Formas',  short: 'Ignacio F', cerro: 'Cerro Concepción', since: 'hace 3 meses', color: '#cabdf5', bio: 'Ando ordenando el clóset. Me gusta el trueque más que comprar.' },
    josefina: { id: 'josefina', name: 'Josefina Rojas',  short: 'Josefina R', cerro: 'Cerro Alegre', since: 'hace 6 meses', color: '#85c100', bio: 'Arreglo muebles viejos y les doy otra vida.' },
    gustavo:  { id: 'gustavo',  name: 'Gustavo Herrera', short: 'Gustavo H', cerro: 'Cerro Florida', since: 'hace 1 mes', color: '#9bd7f2', bio: 'Jardinero de balcón.' },
    martin:   { id: 'martin',   name: 'Martín Lagos',    short: 'Martín L', cerro: 'Cerro Bellavista', since: 'hace 2 meses', color: '#85c100', bio: 'Juegos de mesa para la once con los vecinos.' },
    carmen:   { id: 'carmen',   name: 'Carmen Gloria',   short: 'Carmen G', cerro: 'Cerro Monjas', since: 'hace 4 meses', color: '#9bd7f2', bio: 'Me gustan las plantas y siempre tengo esquejes para regalar o intercambiar.' },
    valentina:{ id: 'valentina', name: 'Valentina Muñoz', short: 'Valentina M', cerro: 'Cerro Barón', since: 'hace 5 meses', color: '#9bd7f2', bio: 'Profe de básica. Siempre ando con libros y juegos para los niños del pasaje.' },
    pedro:    { id: 'pedro',    name: 'Pedro Soto',      short: 'Pedro S', cerro: 'Cerro Playa Ancha', since: 'hace 2 semanas', color: '#cabdf5', bio: 'Fanático de los rompecabezas y del ajedrez en la plaza.' },
    rosa:     { id: 'rosa',     name: 'Rosa Valdés',     short: 'Rosa V', cerro: 'Cerro Monjas', since: 'hace 8 meses', color: '#cabdf5', bio: 'Lectora de toda la vida.' }
  },

  // Objetos (x, y = punto en el mapa decorativo del inicio; lat, lng = ubicación aproximada en el mapa real)
  ITEMS: [
    { id: 'mueble', lat: -33.0437, lng: -71.6276,    title: 'Mueble TV fierro',    cat: 'hogar',   mode: 'trueque', img: 'assets/img/mueble.webp',    busca: ['hogar', 'taller'], buscaTxt: 'Algo para el hogar o herramientas', estado: 'Buen estado', owner: 'josefina', x: 300, y: 140,
      desc: 'Mueble de TV hecho a mano con fierro y cubierta de madera. Mide 1,40 m. Lo cambio por algo para la casa o herramientas.' },
    { id: 'hervidor', lat: -33.0531, lng: -71.6113,  title: 'Hervidor eléctrico',  cat: 'hogar',   mode: 'trueque', img: 'assets/img/hervidor.webp',  busca: ['hogar'], buscaTxt: 'Cosas de cocina', estado: 'Como nuevo', owner: 'rosa', x: 1050, y: 260,
      desc: 'Hervidor de 1,7 L, funciona perfecto. Me regalaron otro igual. Busco cosas de cocina.' },
    { id: 'polera', lat: -33.0421, lng: -71.6257,    title: 'Polera Stone Island', cat: 'ropa',    mode: 'trueque', img: 'assets/img/polera.webp',    busca: ['hogar', 'ropa'], buscaTxt: 'Ropa adidas o nike, o un perchero', estado: 'Buen estado', owner: 'ignacio', x: 880, y: 760,
      desc: 'Polera Stone Island con New Balance como nueva, talla L, sin detalles. Busco ropa adidas o nike a cambio o perchero de ropa.' },
    { id: 'esquejes', lat: -33.0519, lng: -71.6136,  title: 'Regalo esquejes',     cat: 'plantas', mode: 'regalo',  img: 'assets/img/esquejes.webp',  busca: [], buscaTxt: '', estado: 'Como nuevo', owner: 'carmen', x: 1250, y: 1050,
      desc: 'Esquejes de poto y suculentas, listos para enraizar. Pasa a buscarlos cuando quieras.' },
    { id: 'malaleche', lat: -33.0471, lng: -71.6206, title: 'Mala Leche juego',    cat: 'juegos',  mode: 'trueque', img: 'assets/img/malaleche.webp', busca: ['juegos'], buscaTxt: 'Otro juego de mesa', estado: 'Como nuevo', owner: 'martin', x: 520, y: 980,
      desc: 'Juego de cartas Mala Leche original, completo. Lo cambio por otro juego de mesa.' },
    { id: 'monstera', lat: -33.0514, lng: -71.6171,  title: 'Monstera en macetero', cat: 'plantas', mode: 'trueque', img: 'assets/img/monstera.webp', busca: ['plantas'], buscaTxt: 'Otras plantas o maceteros', estado: 'Buen estado', owner: 'gustavo', x: 1180, y: 520,
      desc: 'Monstera de un año en macetero de greda. Creció demasiado para mi depto. Busco plantas más chicas o maceteros.' },
    { id: 'novelas', title: 'Pack 4 novelas', cat: 'libros', mode: 'trueque', img: 'assets/img/novelas.svg', busca: ['libros', 'plantas'], buscaTxt: 'Otros libros o una planta', estado: 'Buen estado', owner: 'rosa', x: 980, y: 300, lat: -33.0528, lng: -71.6098,
      desc: 'Cuatro novelas latinoamericanas que ya leí dos veces. Las cambio por otros libros o una planta para el living.' },
    { id: 'cocina', title: 'Libro de cocina chilena', cat: 'libros', mode: 'trueque', img: 'assets/img/cocina.webp', busca: ['hogar', 'libros'], buscaTxt: 'Cosas de cocina u otro libro', estado: 'Con detalles', owner: 'valentina', x: 1200, y: 220, lat: -33.0396, lng: -71.5992,
      desc: 'Gran libro de la cocina chilena. Tiene la tapa gastada de tanto usarlo, pero está completo.' },
    { id: 'cuentos', title: 'Cuentos infantiles', cat: 'libros', mode: 'regalo', img: 'assets/img/cuentos.webp', busca: [], buscaTxt: '', estado: 'Con detalles', owner: 'josefina', x: 340, y: 260, lat: -33.0441, lng: -71.6291,
      desc: 'Dos libros de cuentos para niños desde 9 años, de la colección escolar. Mis hijos ya crecieron, los regalo a quien le sirvan.' },
    { id: 'guia-plantas', title: 'Guía de plantas', cat: 'libros', mode: 'trueque', img: 'assets/img/guia-plantas.webp', busca: ['plantas'], buscaTxt: 'Esquejes o plantas', estado: 'Como nuevo', owner: 'gustavo', x: 1120, y: 600, lat: -33.0507, lng: -71.6184,
      desc: 'Botánica, guía ilustrada de plantas de tapa dura, con miles de especies y cómo cultivarlas. La cambio por esquejes o plantas chicas.' },
    { id: 'ajedrez', title: 'Ajedrez de madera', cat: 'juegos', mode: 'trueque', img: 'assets/img/ajedrez.webp', busca: ['juegos', 'libros'], buscaTxt: 'Otro juego de mesa o libros', estado: 'Buen estado', owner: 'pedro', x: 160, y: 520, lat: -33.0322, lng: -71.6418,
      desc: 'Tablero de madera con todas las piezas. Se cierra como maletín para guardarlas.' },
    { id: 'domino', title: 'Dominó doble seis', cat: 'juegos', mode: 'regalo', img: 'assets/img/domino.webp', busca: [], buscaTxt: '', estado: 'Con detalles', owner: 'martin', x: 600, y: 900, lat: -33.0465, lng: -71.6219,
      desc: 'Dominó completo de 28 fichas, viene en su caja de madera.' },
    { id: 'rompecabezas', title: 'Rompecabezas 1000 piezas', cat: 'juegos', mode: 'trueque', img: 'assets/img/rompecabezas.webp', busca: ['juegos'], buscaTxt: 'Otro rompecabezas', estado: 'Buen estado', owner: 'pedro', x: 220, y: 600, lat: -33.0331, lng: -71.6402,
      desc: 'Rompecabezas de un barco llegando a puerto, armado una sola vez. Están todas las piezas, las conté.' },
    { id: 'torre', title: 'Torre de bloques', cat: 'juegos', mode: 'trueque', img: 'assets/img/torre.webp', busca: ['juegos', 'hogar'], buscaTxt: 'Otro juego o algo para la casa', estado: 'Buen estado', owner: 'valentina', x: 1260, y: 330, lat: -33.0408, lng: -71.6012,
      desc: 'Torre de 54 bloques de madera con dados y su caja. Ideal para jugar en familia.' }
  ],

  // Objetos de ejemplo que recibe cada cuenta nueva, para poder probar el trueque de inmediato
  STARTER_ITEMS: [
    { title: 'Chaqueta adidas', cat: 'ropa', mode: 'trueque', img: 'assets/img/chaqueta.webp', busca: ['ropa'], buscaTxt: 'Ropa o zapatillas', estado: 'Buen estado',
      desc: 'Chaqueta deportiva adidas talla M, poco uso.' },
    { title: 'Short de baño', cat: 'ropa', mode: 'trueque', img: 'assets/img/short.webp', busca: ['ropa', 'hogar'], buscaTxt: 'Ropa o algo para la casa', estado: 'Como nuevo',
      desc: 'Short de baño azul talla M, usado una vez.' }
  ],

  // Comedores populares y ferias
  PLACES: [
    { id: 'feria-argentina', lat: -33.0464, lng: -71.5993, type: 'feria', title: 'Feria de Av. Argentina', img: 'assets/img/feria.jpg', x: 430, y: 200,
      days: 'mié · sáb · dom', hours: '07:00 – 15:00', where: 'Av. Argentina, entre Chacabuco y Pedro Montt',
      desc: 'Ropa, fruta, verdura y cachureos.', maps: 'Feria Avenida Argentina Valparaíso' },
    { id: 'feria-placeres', lat: -33.0395, lng: -71.5935, type: 'feria', title: 'Feria de Placeres', img: 'assets/img/feria.jpg', x: 360, y: 1130,
      days: 'jue · dom', hours: '08:00 – 14:00', where: 'Cerro Placeres', desc: 'Verduras, ropa usada y herramientas.', maps: 'Feria Placeres Valparaíso' },
    { id: 'comedor-monjas', lat: -33.0517, lng: -71.6104, type: 'comedor', title: 'Olla común Cerro Monjas', img: 'assets/img/comedor.jpg', x: 760, y: 1020,
      org: 'Junta de vecinos del cerro', days: 'Lunes a viernes', hours: '13:00 – 16:00', where: 'Sede vecinal, Cerro Monjas',
      needs: ['Aceite', 'Verduras', 'Arroz', 'Manos para servir el viernes'], maps: 'Cerro Monjas Valparaíso', open: true },
    { id: 'comedor-baron', lat: -33.0399, lng: -71.6009, type: 'comedor', title: 'Comedor solidario Barón', img: 'assets/img/comedor.jpg', x: 1290, y: 160,
      org: 'Agrupación vecinal Barón', days: 'Martes y jueves', hours: '12:30 – 15:00', where: 'Sede social, Cerro Barón',
      needs: ['Legumbres', 'Pan', 'Gas'], maps: 'Cerro Barón Valparaíso', open: false },
    { id: 'comedor-colon', lat: -33.0489, lng: -71.6057, type: 'comedor', title: 'Comedor popular Av. Colón', img: 'assets/img/comedor.jpg', x: 0, y: 0,
      days: 'Domingos', hours: 'Horario por confirmar', where: 'Av. Colón, Valparaíso',
      desc: 'Atiende solo los domingos.', needs: ['Aceite', 'Arroz', 'Verduras'], maps: 'Av. Colón Valparaíso', open: false }
  ],

  // Conversaciones de ejemplo (las de la pantalla Mensajes)
  CONVOS: [
    { id: 'c-ignacio', with: 'ignacio', item: 'polera', status: 'en curso', time: '11:46',
      msgs: [{ from: 'me', t: 'Hola! Te cambio la polera por una chaqueta adidas, ¿te tinca?' }, { from: 'them', t: 'Sí, me tinca harto. ¿La tienes en talla M?' }, { from: 'me', t: 'Acepto, ¿cuándo y dónde?' }] },
    { id: 'c-josefina', with: 'josefina', itemTitle: 'Perchero', status: 'en curso', time: '10:12',
      msgs: [{ from: 'me', t: 'Hola, ¿aún lo tiene dispo?' }] },
    { id: 'c-gustavo', with: 'gustavo', item: 'monstera', status: 'en curso', time: 'ayer',
      msgs: [{ from: 'me', t: 'Te espero en la plaza del cerro a las 6.' }, { from: 'them', t: 'Voy en camino' }] },
    { id: 'c-martin', with: 'martin', item: 'malaleche', status: 'cerrado', time: 'lun',
      msgs: [{ from: 'me', t: '¡Gracias por el juego! Lo probamos el fin de semana.' }, { from: 'them', t: 'Buenísimo. ¿Y tienes otro juego?' }] }
  ],

  COMMENTS: [
    { by: 'Rosa V', cerro: 'Cerro Monjas', t: 'Súper buena onda, llegó puntual y el esqueje prendió altiro.' },
    { by: 'Gustavo H', cerro: 'Cerro Florida', t: 'Cambio justo y rápido. ¡Gracias vecina!' }
  ],

  NOTIFS: [
    { t: 'Ignacio F respondió tu propuesta por la Polera Stone Island.', time: '11:46' },
    { t: 'La Olla común Cerro Monjas necesita aceite y verduras hoy.', time: '09:30' },
    { t: 'Hay 3 objetos nuevos en Plantas cerca de ti.', time: 'ayer' }
  ]
};
