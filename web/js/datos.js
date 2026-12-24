/* Todo lo que cambia a menudo está en este archivo. */
const TIENDA = { whatsapp: '34600430448', correo: 'bicosbetanzos.es@gmail.com' };

/* 0 = domingo … 6 = sábado. Cada tramo: [apertura, cierre]. Lista vacía = cerrado. */
const HORARIO = {
  1: [['10:00', '13:30'], ['17:00', '20:00']],
  2: [['10:00', '13:30'], ['17:00', '20:00']],
  3: [['10:00', '13:30'], ['17:00', '20:00']],
  4: [['10:00', '13:30'], ['17:00', '20:00']],
  5: [['10:00', '13:30'], ['17:00', '20:00']],
  6: [['10:00', '13:30']],
  0: []
};
/* Festivos fijos (mes-día). Añade aquí los locales y los móviles. */
const FESTIVOS = ['01-01', '01-06', '05-01', '05-17', '07-25', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];

const CATEGORIAS = ['Ropa', 'Bolsos', 'Zapatos', 'Joyas y complementos'];

/* foto: nombre del archivo en img/ sin .webp. pos: qué parte de la foto se ve al recortarla.
   recorte: true para fotos de producto sin fondo o con fondo blanco. ancho: true ocupa dos columnas. */
const PRENDAS = [
  { id: 'traje-beige', cat: 'Ropa', nombre: 'Traje sastre beige', desc: 'Americana y pantalón a juego. Con camiseta blanca de diario, con blusa para una reunión.', foto: 'tia4', pos: '59% 14%' },
  { id: 'conjunto-azul', cat: 'Ropa', nombre: 'Conjunto azul de chaleco y pantalón', desc: 'Chaleco abotonado y pantalón recto. Funciona entero o por separado.', foto: 'vestido', pos: '49% 10%' },
  { id: 'bolso-tote', cat: 'Bolsos', nombre: 'Bolso tote con ribete marrón', desc: 'Capacidad para todo el día, con asas largas para llevar al hombro.', foto: 'bolso1', recorte: true },
  { id: 'vestido-negro', cat: 'Ropa', nombre: 'Vestido negro cruzado', desc: 'Manga abullonada y lazada en la cintura.', foto: 'tia6', pos: '51% 15%' },
  { id: 'vestido-flores', cat: 'Ropa', nombre: 'Vestido corto de flores azules', desc: 'Tirante fino y volante en el bajo, para los días largos.', foto: 'vestido4', pos: '44% 12%' },
  { id: 'anillos', cat: 'Joyas y complementos', nombre: 'Anillos plateados', desc: 'Piezas con volumen para llevar solas o combinadas.', foto: 'anillos', pos: '43% 42%' },
  { id: 'blusa-calada', cat: 'Ropa', nombre: 'Blusa con calados', desc: 'Color crudo, puño recogido y entredoses en hombros y mangas.', foto: 'tia5', pos: '44% 12%' },
  { id: 'mocasin', cat: 'Zapatos', nombre: 'Mocasín de charol', desc: 'Suela dentada y adorno de cadena. Negro.', foto: 'zapa', recorte: true },
  { id: 'chaqueta-punto', cat: 'Ropa', nombre: 'Chaqueta de punto a rayas', desc: 'Punto grueso en verde, violeta y crudo.', foto: 'tia3', pos: '36% 25%' },
  { id: 'vestido-noche', cat: 'Ropa', nombre: 'Vestido azul con cinturón', desc: 'Largo midi, sin mangas y con caída.', foto: 'tia7', pos: '52% 26%' },
  { id: 'bandolera', cat: 'Bolsos', nombre: 'Bandoleras de colores', desc: 'Mostaza, cuero, burdeos, marino y negro, con correa ajustable.', foto: 'b', pos: '50% 70%' },
  { id: 'pendientes-flecos', cat: 'Joyas y complementos', nombre: 'Pendientes largos de flecos', desc: 'Protagonistas con el pelo recogido.', foto: 'accesorio4', pos: '53% 48%' },
  { id: 'blusa-estampada', cat: 'Ropa', nombre: 'Blusa estampada', desc: 'Rayas y motivos vegetales, con escote fruncido.', foto: 'tia2', pos: '47% 18%' },
  { id: 'jersey-rayas', cat: 'Ropa', nombre: 'Jersey a rayas anchas', desc: 'Celeste, marino, mostaza y verde.', foto: 'jersey', pos: '51% 20%' },
  { id: 'pasador', cat: 'Joyas y complementos', nombre: 'Pasador dorado para el pelo', desc: 'Sujeta un moño bajo en un gesto.', foto: 'accesorio2', pos: '38% 48%' },
  { id: 'bolso-negro', cat: 'Bolsos', nombre: 'Bolso negro de asas', desc: 'Ligero, con cremallera y bolsillo delantero.', foto: 'bolso3', recorte: true },
  { id: 'jersey-ochos', cat: 'Ropa', nombre: 'Jerséis de ochos', desc: 'Camel, blanco, rojo y amarillo.', foto: 'c', pos: '50% 50%', ancho: true },
  { id: 'pendiente-ojo', cat: 'Joyas y complementos', nombre: 'Pendiente dorado con lágrimas', desc: 'Una sola pieza basta para vestir el conjunto.', foto: 'accesorio1', pos: '50% 50%' },
  { id: 'caftan', cat: 'Ropa', nombre: 'Caftán estampado', desc: 'Amplio y ligero, en tonos piedra y negro.', foto: 'kaftan', recorte: true },
  { id: 'abrigo-capucha', cat: 'Ropa', nombre: 'Abrigo marino con capucha', desc: 'Corte en A y forro cálido.', foto: 'abrigo', recorte: true },
  { id: 'vestido-satinado', cat: 'Ropa', nombre: 'Vestido largo satinado', desc: 'Negro, con escote en pico y abertura lateral.', foto: 'vestido-satin', recorte: true }
];

const OCASIONES = [
  { nombre: 'Una boda', titulo: 'Largo, negro y con brillo', desc: 'Un vestido satinado pide pocas cosas más. Pelo recogido y un pendiente que se vea desde la última fila.', foto: 'vestido-satin', recorte: true, piezas: ['vestido-satinado', 'pendiente-ojo', 'pasador'] },
  { nombre: 'Una entrevista', titulo: 'Traje claro, zapato con peso', desc: 'La americana ordena y el mocasín quita rigidez. En el tote te cabe el portátil.', foto: 'tia4', pos: '59% 14%', piezas: ['traje-beige', 'mocasin', 'bolso-tote'] },
  { nombre: 'Un domingo', titulo: 'Punto con color y manos libres', desc: 'Una chaqueta que alegra cualquier vaquero y una bandolera para pasear por el casco viejo.', foto: 'tia3', pos: '36% 25%', piezas: ['chaqueta-punto', 'bandolera', 'anillos'] }
];
