export interface PhilosophyPillar {
  id: string;
  index: string;
  author: string;
  years: string;
  subtitle: string;
  coreIdea: string;
  quote: string;
  keyPrinciples: { title: string; detail: string }[];
  workshopDishes: string;
}

export interface FiveElement {
  id: 'arbol' | 'fuego' | 'tierra' | 'metal' | 'agua';
  number: string;
  name: string;
  season: string;
  energyDirection: string;
  organs: string;
  flavor: string;
  colorName: string;
  dotColor: string;
  balancedEmotion: string;
  blockedEmotion: string;
  foods: string;
  cookingMethods: string;
  isDecemberFocus?: boolean;
}

export interface Recipe {
  id: number;
  groupId: number;
  groupName: string;
  course: 'Entrante' | 'Primero' | 'Segundo' | 'Postre';
  title: string;
  authorBase: string;
  energeticEffect: string;
  ingredients: string[];
  steps: string[];
  image?: string;
  colorNote?: string;
}

export interface ScheduleBlock {
  time: string;
  title: string;
  summary: string;
}

export interface ServiceOffering {
  index: string;
  title: string;
  description: string;
  format: string;
}

export interface CommercialOffer {
  id: string;
  index: string;
  title: string;
  priceEur: number;
  unitLabel: string;
  summary: string;
  includes: string[];
  ctaLabel: string;
  supportsMultiSeatDiscount?: boolean;
  isGiftCard?: boolean;
}

export interface OfficialDocument {
  title: string;
  subtitle: string;
  pages: string;
  href: string;
}

export const WORKSHOP_INFO = {
  facilitator: 'María de los Ángeles Marcos',
  title: 'Cocina Macrobiótica y Energética',
  subtitle: 'De la tradición oriental a la despensa mediterránea',
  date: 'Sábado, 5 de diciembre de 2026',
  time: '10:00 h – 15:00 h',
  duration: '5 horas 100 % prácticas',
  venue: 'Espacio Terra Veritas',
  address: 'Carrer de la Diputació, 239 · 08007 Barcelona',
  capacity: 20,
  groupsCount: 5,
  recipesCount: 15,
  posterPath: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_18.23.07_a5e0bad0.jpeg',
};

export const PHILOSOPHY_PILLARS: PhilosophyPillar[] = [
  {
    id: 'ohsawa',
    index: '01',
    author: 'George Ohsawa',
    years: '1893 – 1966',
    subtitle: 'El Principio Único · Yin y Yang · Cereal Integral',
    coreIdea:
      'Introdujo la macrobiótica en Europa como arte de longevidad y libertad de juicio. La salud consiste en situarse en el centro dinámico entre dos fuerzas complementarias: Yin (expansiva, fría, ascendente) y Yang (contractiva, cálida, descendente).',
    quote:
      'La salud no es un regalo que se compra; es el resultado natural de comprender el orden del universo y aplicarlo cada día en nuestra mesa.',
    keyPrinciples: [
      {
        title: 'El cereal integral como eje',
        detail: 'Arroz redondo, mijo, cebada y trigo sarraceno ocupan el 50–60 % del plato por su proporción equilibrada Yin-Yang.',
      },
      {
        title: 'Shindofuji e Ichibutsu Zentai',
        detail: 'Comer alimentos locales y de estación en su forma íntegra (grano completo con germen y salvado, verduras con piel).',
      },
      {
        title: 'Masticación y condimentos medicinales',
        detail: 'Masticar cada bocado entre 50 y 100 veces y emplear gomashio (15:1), miso sin pasteurizar, shoyu y umeboshi.',
      },
    ],
    workshopDishes: 'Arroz a presión con kombu y gomashio · Paté de girasol y umeboshi · Sopa de miso',
  },
  {
    id: 'capo',
    index: '02',
    author: 'Profesor Nicolás Capo',
    years: '1899 – 1977',
    subtitle: 'Trofología y Naturismo Mediterráneo en Barcelona',
    coreIdea:
      'Fundador en Barcelona de la Escuela Libre de Naturismo y la revista Pentalfa. Formuló la Trofología moderna: no nos nutre lo que ingerimos, sino lo que nuestro aparato digestivo es capaz de digerir, asimilar y eliminar sin intoxicarse.',
    quote:
      'El estómago no es un laboratorio químico capaz de digerir cualquier mezcla; respetar las compatibilidades trofológicas es devolver al cuerpo su energía vital.',
    keyPrinciples: [
      {
        title: 'Orden fisiológico de ingesta',
        detail: 'Toda comida comienza por alimentos vivos, crudos prensados o fermentados que aportan enzimas y preparan la mucosa gástrica.',
      },
      {
        title: 'Separación de ácidos y almidones',
        detail: 'Evitar fruta cruda ácida como postre tras cereales o legumbres para no inhibir la amilasa salival ni provocar fermentaciones.',
      },
      {
        title: 'Fruta cocinada y despensa local',
        detail: 'Compotas templadas de invierno, chucrut vivo artesanal, verduras de huerta, frutos secos del país y aceite de oliva virgen extra.',
      },
    ],
    workshopDishes: 'Ensalada prensada de lombarda e hinojo · Chucrut vivo · Compota templada de pera y manzana',
  },
  {
    id: 'bradford',
    index: '03',
    author: 'Montse Bradford',
    years: 'Pionera contemporánea',
    subtitle: 'Cocina Energética y los Cinco Elementos',
    coreIdea:
      'Tradujo la medicina oriental a una cocina práctica, colorida y conectada con nuestras emociones. Un mismo ingrediente genera efectos opuestos en cuerpo y mente según su corte, tiempo y estilo de cocción.',
    quote:
      'Modificar el estilo de cocción según la época del año permite regular nuestro nivel de energía sin recurrir a estimulantes.',
    keyPrinciples: [
      {
        title: 'Alquimia de las cocciones',
        detail: 'Desde técnicas ligeras Yin (prensados, vapor corto de 3–5 min) hasta caloríficas Yang (nishime, kinpira, presión y horno).',
      },
      {
        title: 'Dulzor natural estabilizador',
        detail: 'Sustituir azúcares refinados por verduras redondas sudadas lentamente (cebolla, calabaza, zanahoria), cereales y algarroba.',
      },
      {
        title: 'Transición de diciembre',
        detail: 'En otoño tardío fortalecemos Pulmón e Intestino Grueso (Metal) y preparamos Riñones (Agua) apoyados por Tierra.',
      },
    ],
    workshopDishes: 'Crema nishime · Estofado de azukis · Kanten de manzana · Kinpira · Tempeh al horno',
  },
];

export const FIVE_ELEMENTS: FiveElement[] = [
  {
    id: 'arbol',
    number: '01',
    name: 'Árbol (Madera)',
    season: 'Primavera',
    energyDirection: 'Energía ascendente',
    organs: 'Hígado y Vesícula Biliar',
    flavor: 'Ácido suave',
    colorName: 'Verde intenso',
    dotColor: '#2F6B43',
    balancedEmotion: 'Creatividad, visión de futuro, flexibilidad y decisión.',
    blockedEmotion: 'Irritabilidad, impaciencia, frustración y rigidez muscular.',
    foods: 'Germinados, acelgas, kale, brócoli, cebada perlada, limón y vinagre de arroz o umeboshi.',
    cookingMethods: 'Vapor corto (2–5 min), escaldados ligeros y ensaladas prensadas.',
  },
  {
    id: 'fuego',
    number: '02',
    name: 'Fuego',
    season: 'Verano',
    energyDirection: 'Energía expansiva',
    organs: 'Corazón e Intestino Delgado',
    flavor: 'Amargo natural',
    colorName: 'Rojo',
    dotColor: '#9E3A33',
    balancedEmotion: 'Alegría, entusiasmo, comunicación abierta y calidez humana.',
    blockedEmotion: 'Ansiedad, agitación mental, insomnio o dispersión.',
    foods: 'Quinoa, maíz, endivias, rúcula, granada, frutos rojos y semillas ligeramente tostadas.',
    cookingMethods: 'Salteados breves al wok, macerados y crudos bien aliñados.',
  },
  {
    id: 'tierra',
    number: '03',
    name: 'Tierra',
    season: 'Verano tardío y cambios de estación',
    energyDirection: 'Energía centrada y estabilizadora',
    organs: 'Estómago, Bazo y Páncreas',
    flavor: 'Dulce natural',
    colorName: 'Amarillo y naranja',
    dotColor: '#B87B28',
    balancedEmotion: 'Empatía, arraigo, calma, sensación de hogar y centro interior.',
    blockedEmotion: 'Preocupación obsesiva, apego, ansiedad por el dulce y pesadez digestiva.',
    foods: 'Mijo, arroz integral dulce, calabaza potimarron, zanahoria, cebolla dulce y compotas.',
    cookingMethods: 'Cocción nishime en sus propios jugos, cremas aterciopeladas y estofados suaves.',
    isDecemberFocus: true,
  },
  {
    id: 'metal',
    number: '04',
    name: 'Metal',
    season: 'Otoño (Estación del taller)',
    energyDirection: 'Energía descendente e interiorización',
    organs: 'Pulmón e Intestino Grueso',
    flavor: 'Picante suave / Aromático',
    colorName: 'Blanco',
    dotColor: '#666B64',
    balancedEmotion: 'Claridad mental, orden, introspección y capacidad de soltar.',
    blockedEmotion: 'Tristeza, melancolía, apego al pasado y acumulación de mucosidad.',
    foods: 'Arroz integral redondo, cebada, hinojo, col, nabos, jengibre fresco y agar-agar.',
    cookingMethods: 'Olla a presión, salteados largos (kinpira) y sopas reconfortantes.',
    isDecemberFocus: true,
  },
  {
    id: 'agua',
    number: '05',
    name: 'Agua',
    season: 'Invierno (Transición de diciembre)',
    energyDirection: 'Energía profunda y reserva',
    organs: 'Riñones, Vejiga y Sistema Óseo',
    flavor: 'Salado mineral equilibrado',
    colorName: 'Negro y azul oscuro',
    dotColor: '#1E3446',
    balancedEmotion: 'Voluntad firme, serenidad, coraje, confianza y reserva vital.',
    blockedEmotion: 'Miedo, inseguridad, agotamiento adrenal y frío en extremidades.',
    foods: 'Judías azuki, lentejas negras, tempeh fermentado, algas kombu y wakame, miso, tamari y bardana.',
    cookingMethods: 'Estofados largos, horneados prolongados y caldos mineralizantes.',
    isDecemberFocus: true,
  },
];

export const WORKING_GROUPS = [
  { id: 1, name: 'Grupo 1 · El Eje Central', subtitle: 'Cereales integrales y condimentos' },
  { id: 2, name: 'Grupo 2 · Calor Profundo y Tierra', subtitle: 'Estofados, nishime y dulzor natural' },
  { id: 3, name: 'Grupo 3 · Vitalidad y Trofología', subtitle: 'Crudos, prensados y fermentos' },
  { id: 4, name: 'Grupo 4 · Energía Ascendente', subtitle: 'Sopa de miso, vapor y salteado kinpira' },
  { id: 5, name: 'Grupo 5 · Proteína Vegetal y Festividad', subtitle: 'Síntesis de los tres autores' },
];

export const RECIPES: Recipe[] = [
  {
    id: 1,
    groupId: 1,
    groupName: 'El Eje Central',
    course: 'Entrante',
    title: 'Paté de Semillas de Girasol y Umeboshi sobre Endivias',
    authorBase: 'George Ohsawa & Prof. Nicolás Capo',
    energeticEffect:
      'Combina la grasa saludable de la semilla tostada con el poder alcalinizante de la ciruela fermentada umeboshi sobre hoja cruda amarga para abrir el apetito sin almidones pesados.',
    ingredients: [
      '250 g semillas de girasol crudas',
      '2 cdas. tahini tostado',
      '1 cda. pasta de umeboshi',
      'Zumo de ½ limón',
      '1 diente de ajo pequeño (sin germen)',
      '4–5 cdas. agua filtrada',
      '3 endivias frescas (hojas sueltas)',
      'Cebollino fresco picado',
    ],
    steps: [
      'Tuesta ligeramente las semillas de girasol en una sartén seca a fuego medio durante 3–4 minutos removiendo sin parar hasta que desprendan aroma.',
      'Tritura las semillas en un procesador junto con el tahini, la pasta de umeboshi, el ajo, el zumo de limón y el agua hasta obtener una crema densa y untuosa.',
      'Lava y seca bien las hojas de endivia. Rellena la base de cada hoja con una cucharadita de paté y decora con cebollino picado fino.',
    ],
  },
  {
    id: 2,
    groupId: 1,
    groupName: 'El Eje Central',
    course: 'Primero',
    title: 'Arroz Integral Redondo a Presión con Kombu y Gomashio',
    authorBase: 'George Ohsawa (El Centro)',
    energeticEffect:
      'El plato eje de la macrobiótica. La cocción a presión con alga kombu remineraliza el grano y concentra una energía Yang cálida; el gomashio casero (15:1) alcaliniza la sangre y nutre el sistema nervioso.',
    ingredients: [
      '600 g arroz integral redondo eco (remojado mín. 4 h)',
      '1,1 litros agua filtrada',
      '1 tira alga kombu (5 cm)',
      '1 pizca sal marina sin refinar',
      'Gomashio: 120 g sésamo integral lavado + 1 cdta. rasa sal marina',
    ],
    steps: [
      'Pon el arroz escurrido, el agua, el alga kombu y la sal en la olla a presión. Lleva a hervor sin tapa, espuma, cierra y cocina a fuego mínimo 45 minutos. Deja bajar la presión sola y reposar 10 minutos.',
      'Gomashio: Tuesta la sal en sartén seca 1 minuto y pásala al suribachi. Tuesta el sésamo en la misma sartén a fuego medio hasta que huela a fruto seco y salten algunos granos.',
      'Vierte el sésamo caliente en el suribachi y muélelo con movimientos circulares suaves hasta aplastar el 80 % de las semillas. Sirve el arroz coronado con gomashio.',
    ],
  },
  {
    id: 3,
    groupId: 1,
    groupName: 'El Eje Central',
    course: 'Segundo',
    title: 'Croquetas Horneadas de Mijo y Calabaza con Salsa de Kuzu',
    authorBase: 'Montse Bradford & George Ohsawa (Elemento Tierra)',
    energeticEffect:
      'El mijo y la calabaza fortalecen páncreas y estómago aportando dulzor relajante. El horneado evita grasas oxidadas y el kuzu actúa como bálsamo intestinal.',
    ingredients: [
      '250 g mijo pelado lavado',
      '300 g calabaza potimarron en dados pequeños',
      '1 cebolla dulce picada fina',
      '750 ml agua + 1 pizca sal marina',
      '1 cda. AOVE + harina de garbanzo para rebozar',
      'Salsa: 250 ml caldo vegetal, 1 cda. shoyu, 1 cdta. colmada kuzu disuelta en 2 cdas. agua fría',
    ],
    steps: [
      'Saltea la cebolla en una cazuela con el AOVE y una pizca de sal durante 5 minutos. Añade la calabaza, el mijo escurrido y el agua. Tapa y cocina a fuego suave 25 minutos hasta absorber el líquido.',
      'Aplasta ligeramente la masa con un tenedor y deja templar para que coja cuerpo. Forma croquetas pequeñas, pásalas por harina de garbanzo y hornea a 200 °C unos 20 minutos hasta que doren.',
      'Salsa: Calienta el caldo con el shoyu. Añade el kuzu disuelto removiendo con varillas hasta que espese y quede brillante. Napea al servir.',
    ],
  },
  {
    id: 4,
    groupId: 2,
    groupName: 'Calor Profundo y Tierra',
    course: 'Entrante',
    title: 'Crema Aterciopelada de Zanahoria, Cebolla y Jengibre (Nishime)',
    authorBase: 'Montse Bradford (Cocción Nishime)',
    energeticEffect:
      'La técnica nishime (cocinar tapado en sus propios jugos sin aceite) extrae el dulzor natural de raíces y verduras redondas, relajando el sistema nervioso mientras el jengibre activa la circulación.',
    ingredients: [
      '600 g zanahorias eco en rodajas gruesas',
      '400 g cebolla dulce en medias lunas gruesas',
      '1 trozo jengibre fresco (2 cm)',
      '1 pizca sal marina',
      '500 ml agua caliente (aprox.)',
      'Semillas de calabaza tostadas para decorar',
    ],
    steps: [
      'En una cazuela de fondo grueso, coloca una cama con las cebollas y encima las zanahorias (sin aceite). Añade una pizca de sal y solo 3–4 cucharadas de agua en el fondo.',
      'Tapa herméticamente y cocina a fuego muy suave durante 25 minutos para que las verduras suden su propio dulzor sin quemarse.',
      'Añade el agua caliente justa para cubrir, cocina 10 minutos más y tritura hasta lograr una textura fina junto con el jugo exprimido de rallar el jengibre fresco. Decora con semillas de calabaza.',
    ],
    image: '/src/assets/images/plato_crema_zanahoria_nishime_1797010124078.jpg',
    colorNote: 'Naranja intenso de raíz y verde tostado de pipas de calabaza',
  },
  {
    id: 5,
    groupId: 2,
    groupName: 'Calor Profundo y Tierra',
    course: 'Segundo',
    title: 'Estofado de Azukis con Calabaza y Alga Kombu',
    authorBase: 'Montse Bradford & George Ohsawa (Elemento Agua)',
    energeticEffect:
      'La judía azuki fortalece directamente el Elemento Agua (riñones y vitalidad profunda) esencial en diciembre; el alga kombu ablanda la fibra y evita gases, y la calabaza equilibra la salinidad.',
    ingredients: [
      '350 g judías azuki (remojadas 8–12 h con kombu)',
      '400 g calabaza en dados grandes',
      '1 cebolla picada',
      '1 tira alga kombu + 1 hoja laurel',
      '1 cda. shoyu o tamari',
      '1 pizca sal marina + perejil fresco picado',
    ],
    steps: [
      'Desecha el agua de remojo de las azukis (conserva el kombu). Ponlas en una cazuela con agua limpia que cubra 3 dedos, el kombu y el laurel.',
      'Lleva a ebullición, espuma, baja el fuego al mínimo y cocina tapado unos 45 minutos (o 20 min en olla a presión) hasta que estén casi tiernas.',
      'Incorpora la cebolla, la calabaza y la sal. Cocina 15 minutos más sin remover demasiado para no deshacer la calabaza. Añade el shoyu al final, reposa 5 minutos y sirve con perejil.',
    ],
    image: '/src/assets/images/plato_azukis_calabaza_kombu_1797010124172.jpg',
    colorNote: 'Granate profundo del azuki, oro de calabaza y perejil vivo',
  },
  {
    id: 6,
    groupId: 2,
    groupName: 'Calor Profundo y Tierra',
    course: 'Postre',
    title: 'Kanten de Manzana, Canela y Pasas (Agar-Agar)',
    authorBase: 'Montse Bradford (Elemento Metal)',
    energeticEffect:
      'El agar-agar es un alga rica en fibra soluble que limpia y lubrica el intestino grueso (órgano del otoño) y ofrece un dulzor cálido sin picos glucémicos.',
    ingredients: [
      '1 litro zumo de manzana eco turbio (sin azúcar)',
      '4 cdtas. rasas copos de agar-agar',
      '1 rama de canela',
      '1 pizca sal marina',
      '60 g pasas sultanas',
      'Ralladura de ½ limón eco',
    ],
    steps: [
      'Pon en un cazo el zumo de manzana frío, los copos de agar-agar, la rama de canela, las pasas y la pizca de sal. Deja hidratar 5 minutos.',
      'Lleva a ebullición suave y cocina removiendo de vez en cuando durante 7–8 minutos hasta que los copos de agar-agar se disuelvan por completo.',
      'Retira la canela, incorpora la ralladura de limón y vierte en vasitos o en una bandeja rectangular para cortar en dados una vez cuajado (45–60 min a temperatura ambiente).',
    ],
  },
  {
    id: 7,
    groupId: 3,
    groupName: 'Vitalidad y Trofología',
    course: 'Entrante',
    title: 'Ensalada Prensada de Otoño (Lombarda, Hinojo y Manzana Ácida)',
    authorBase: 'Profesor Nicolás Capo & Montse Bradford',
    energeticEffect:
      'El prensado con sal marina realiza una pre-digestión mecánica sin calor (Capo); el hinojo y la manzana ácida limpian el pulmón (Elemento Metal) y aportan enzimas vivas al inicio del menú.',
    ingredients: [
      '300 g col lombarda cortada muy fina',
      '1 bulbo de hinojo laminado fino',
      '1 manzana ácida (Reineta o Granny Smith) en bastoncitos',
      '1 cdta. rasa sal marina',
      'Zumo de ½ limón + 1 cda. AOVE',
    ],
    steps: [
      'Mezcla la lombarda y el hinojo laminados en un bol con la sal marina. Masajea enérgicamente con las manos durante 3 minutos hasta que empiecen a ablandarse y soltar jugo.',
      'Coloca un plato plano directamente encima de las verduras y pon un peso encima (un tarro lleno de agua o legumbres) durante 45 minutos.',
      'Escurre el líquido sobrante, mezcla con la manzana recién cortada, el zumo de limón y el AOVE justo antes de emplatar.',
    ],
    image: '/src/assets/images/plato_ensalada_lombarda_hinojo_1797010124972.jpg',
    colorNote: 'Rubí de lombarda prensada, hinojo blanco y manzana verde',
  },
  {
    id: 8,
    groupId: 3,
    groupName: 'Vitalidad y Trofología',
    course: 'Entrante',
    title: 'Chucrut Casero en Tarro (Demostración) y Degustación con Brotes',
    authorBase: 'Profesor Nicolás Capo (Fermentos y Microbiota)',
    energeticEffect:
      'La fermentación láctica transforma los azúcares de la col en probióticos vivos que regeneran la flora intestinal, alcalinizan el medio interno y aseguran la asimilación de la comida.',
    ingredients: [
      'Demostración tarro: 1 col blanca eco (1 kg), 15–20 g sal marina (2 %), 1 cdta. semillas de hinojo o alcaravea',
      'Degustación inmediata: 350 g chucrut eco maduro, 100 g germinados de alfalfa/rabanito, 1 aguacate maduro en láminas',
    ],
    steps: [
      'Demostración: Corta la col en juliana fina, pésala y añade exactamente el 2 % de su peso en sal marina. Amasa 10 minutos hasta que suelte abundante salmuera y prensa en tarro de cristal sumergida en su líquido.',
      'Degustación: Sirve el chucrut ya fermentado en cuencos pequeños coronado con los germinados vivos y láminas de aguacate.',
    ],
  },
  {
    id: 9,
    groupId: 3,
    groupName: 'Vitalidad y Trofología',
    course: 'Postre',
    title: 'Compota Templada de Pera y Manzana con Crema de Almendras',
    authorBase: 'Profesor Nicolás Capo (Trofología Invernal)',
    energeticEffect:
      'Al cocinar suavemente la pera y la manzana de temporada con clavo y piel de limón, la fruta rompe sus ácidos agresivos, se vuelve neutra, templada y totalmente digestiva en invierno.',
    ingredients: [
      '4 peras Conferencia',
      '4 manzanas Golden o Fuji',
      '1 tira piel de limón eco',
      '3 clavos de olor',
      '1 pizca sal marina + 4 cdas. agua',
      '3 cdas. crema de almendra blanca tostada 100 %',
    ],
    steps: [
      'Pela, descorazona y corta las peras y manzanas en gajos medianos uniformes.',
      'Ponlas en una cazuela de fondo grueso con el agua, la piel de limón, los clavos y la pizca de sal (la sal extrae el dulzor natural). Tapa y cocina a fuego muy lento 20 minutos hasta que estén tiernas.',
      'Retira los clavos y la piel de limón. Sirve templado con un hilo fino de crema de almendras por encima.',
    ],
  },
  {
    id: 10,
    groupId: 4,
    groupName: 'Energía Ascendente y Fuego Suave',
    course: 'Primero',
    title: 'Sopa de Miso Tradicional con Alga Wakame y Tofu',
    authorBase: 'George Ohsawa & Montse Bradford',
    energeticEffect:
      'Tónico alcalinizante diario por excelencia. El miso sin pasteurizar aporta enzimas y lactobacilos mientras el wakame remineraliza la sangre; nunca debe hervir tras añadir el miso.',
    ingredients: [
      '1,8 litros agua filtrada',
      '1 tira alga wakame (10 cm)',
      '2 cebollas tiernas (parte blanca y verde separadas)',
      '1 zanahoria en medias lunas finas',
      '150 g tofu firme en daditos pequeños',
      '3–4 cdas. miso de cebada (mugi) o arroz (genmai) sin pasteurizar',
    ],
    steps: [
      'Remoja el alga wakame 5 minutos en agua fría, escúrrela y córtala en trozos pequeños.',
      'Lleva el agua a ebullición con el wakame, la zanahoria y la parte blanca de la cebolla tierna. Cocina a fuego suave 10 minutos.',
      'Añade los daditos de tofu y cocina 2 minutos más. Apaga el fuego.',
      'Disuelve el miso en un cuenco aparte con un cucharón del caldo caliente, viértelo en la olla y remueve. Decora con la parte verde de la cebolla tierna picada.',
    ],
  },
  {
    id: 11,
    groupId: 4,
    groupName: 'Energía Ascendente y Fuego Suave',
    course: 'Segundo',
    title: 'Salteado Kinpira de Zanahoria y Raíz de Bardana',
    authorBase: 'George Ohsawa & Montse Bradford',
    energeticEffect:
      'En japonés Kinpira simboliza fuerza y vitalidad. La raíz de bardana (gobo) salteada a fuego vivo con aceite de sésamo y shoyu aporta energía Yang tonificante frente al frío invernal.',
    ingredients: [
      '350 g zanahorias',
      '250 g raíz de bardana fresca (o nabo blanco/chirivía)',
      '1 cda. aceite de sésamo tostado',
      '1,5 cdas. shoyu o tamari',
      '½ taza agua filtrada',
      'Semillas de sésamo tostadas',
    ],
    steps: [
      'Lava bien las raíces (sin pelar la bardana, solo raspando con el dorso del cuchillo) y córtalas en cerillas finas al bies. Sumerge la bardana en agua 5 minutos y escurre.',
      'Calienta el aceite de sésamo en una sartén amplia o wok y saltea las raíces a fuego medio-alto durante 4–5 minutos sin parar de remover.',
      'Añade el agua, tapa y deja que se evapore a fuego medio (unos 8 minutos). Destapa, riega con el shoyu, saltea 1 minuto hasta que brille y sirve con sésamo tostado.',
    ],
  },
  {
    id: 12,
    groupId: 4,
    groupName: 'Energía Ascendente y Fuego Suave',
    course: 'Segundo',
    title: 'Verduras Verdes al Vapor Corto con Aliño de Sésamo y Umeboshi',
    authorBase: 'Montse Bradford (Elemento Árbol / Ligereza)',
    energeticEffect:
      'Contrapunto ascendente y clorofílico para equilibrar la densidad de cereales y legumbres; oxigena el hígado y conserva el color verde vivo y la vitamina C.',
    ingredients: [
      '1 brócoli grande en ramilletes pequeños',
      '1 manojo acelgas o kale troceado',
      'Aliño: 2 cdas. tahini, 1 cdta. pasta de umeboshi, 1 cda. vinagre de arroz o manzana, 3–4 cdas. agua tibia',
    ],
    steps: [
      'Pon a hervir 2 dedos de agua en una cazuela con cestillo de vapor.',
      'Coloca primero los tallos y ramilletes de brócoli y cocina tapado 3 minutos. Añade encima las hojas verdes de acelga o kale y cocina 2 minutos más hasta que estén tiernas pero crujientes.',
      'Bate los ingredientes del aliño hasta obtener una salsa cremosa y fluida, y sírvela sobre las verduras templadas.',
    ],
    image: '/src/assets/images/plato_verduras_verdes_vapor_1797010124682.jpg',
    colorNote: 'Verde clorofila vivo con crema rosada de tahini y umeboshi',
  },
  {
    id: 13,
    groupId: 5,
    groupName: 'Proteína Vegetal y Festividad',
    course: 'Primero',
    title: 'Ensalada Templada de Cebada Perlada con Granada y Nueces',
    authorBase: 'Montse Bradford & Prof. Nicolás Capo',
    energeticEffect:
      'La cebada es el cereal más depurativo y refrescante para el hígado; servida templada con granada antioxidante y nueces del país ricas en omega-3, une ciencia energética y huerta mediterránea.',
    ingredients: [
      '350 g cebada perlada (remojada 2 h)',
      '1 litro agua + 1 pizca sal marina',
      '1 granada grande desgranada',
      '80 g nueces del país troceadas y ligeramente tostadas',
      '1 manojo perejil fresco picado',
      'Aliño: 3 cdas. AOVE + 1 cda. vinagre de umeboshi o manzana',
    ],
    steps: [
      'Cocina la cebada escurrida en el agua con sal a fuego suave durante 35–40 minutos hasta que esté tierna pero suelta. Escurre si sobra líquido y deja templar.',
      'Mezcla la cebada templada con el perejil picado, las nueces tostadas y los granos de granada.',
      'Aliña con el AOVE y el vinagre justo antes de llevar al bufé para mantener el frescor.',
    ],
    image: '/src/assets/images/plato_cebada_granada_nueces_1797010125407.jpg',
    colorNote: 'Granos rubí de granada, nueces doradas y perejil mediterráneo',
  },
  {
    id: 14,
    groupId: 5,
    groupName: 'Proteína Vegetal y Festividad',
    course: 'Segundo',
    title: 'Tempeh Macerado al Horno sobre Cama de Cebolla Caramelizada',
    authorBase: 'Montse Bradford & George Ohsawa',
    energeticEffect:
      'Proteína vegetal fermentada de altísima biodisponibilidad combinada con el calor concentrado del horno (Yang) y la suavidad dulce de la cebolla pochada lentamente (Elemento Tierra).',
    ingredients: [
      '500 g tempeh de garbanzo o soja eco en filetes de 1 cm',
      '4 cebollas grandes en medias lunas finas',
      '2 cdas. AOVE + 1 pizca sal marina',
      'Macerado: 3 cdas. tamari, 1 cda. zumo jengibre fresco, 1 cda. melaza de arroz o sirope manzana, 4 cdas. agua',
    ],
    steps: [
      'Mezcla los ingredientes del macerado y sumerge los filetes de tempeh durante al menos 30 minutos dándoles la vuelta a mitad de tiempo.',
      'Pocha las cebollas en una sartén con el AOVE y una pizca de sal a fuego muy lento durante 25 minutos hasta que estén doradas y dulces por sí solas.',
      'Coloca la cebolla en una fuente de horno, dispón encima el tempeh macerado, riega con el líquido sobrante y hornea a 190 °C durante 20 minutos.',
    ],
  },
  {
    id: 15,
    groupId: 5,
    groupName: 'Proteína Vegetal y Festividad',
    course: 'Postre',
    title: 'Trufas Energéticas de Avellanas, Dátil y Algarroba',
    authorBase: 'Síntesis (Bradford, Ohsawa y Capo)',
    energeticEffect:
      'Alternativa macrobiótica al chocolate: la algarroba mediterránea aporta dulzor natural y calcio sin teobromina ni excitantes nerviosos, acompañada de avellanas tostadas tipo Reus y dátiles.',
    ingredients: [
      '150 g avellanas tostadas (tipo Reus)',
      '150 g dátiles Medjool sin hueso',
      '3 cdas. harina de algarroba tostada',
      'Ralladura de 1 naranja eco',
      '1 pizca sal marina',
      '1–2 cdas. bebida vegetal (solo si hiciera falta)',
      'Algarroba en polvo y sésamo tostado para rebozar',
    ],
    steps: [
      'Tritura las avellanas en un procesador hasta obtener una harina gruesa con textura.',
      'Añade los dátiles deshuesados, la algarroba, la ralladura de naranja y la pizca de sal. Tritura hasta formar una pasta compacta y maleable.',
      'Forma bolitas del tamaño de una nuez y rebózalas unas en harina de algarroba y otras en semillas de sésamo tostado.',
    ],
    image: '/src/assets/images/plato_trufas_algarroba_naranja_1797010125995.jpg',
    colorNote: 'Algarroba tostada, sésamo dorado y ralladura viva de naranja',
  },
];

export const SCHEDULE_BLOCKS: ScheduleBlock[] = [
  {
    time: '10:00 – 10:30 h',
    title: 'Bienvenida e Infusión',
    summary:
      'Recepción con té Kukicha caliente con jengibre y gotas de shoyu. Presentación de asistentes, formación de los 5 grupos y entrega del dossier.',
  },
  {
    time: '10:30 – 11:00 h',
    title: 'Bases y Despensa',
    summary:
      'Exposición táctil y olfativa de ingredientes base (algas, miso, cereales integrales, fermentos). Explicación de Ohsawa, Capo y Bradford y reparto de las 3 recetas por grupo.',
  },
  {
    time: '11:00 – 13:30 h',
    title: 'Elaboración en Cocina',
    summary:
      'Producción simultánea en 5 estaciones: inicio por cocciones largas (arroz a presión, azukis, cebada) y kanten; turno de horno a 195 °C y cierre con vapor corto y salteados.',
  },
  {
    time: '13:30 – 14:00 h',
    title: 'Montaje de Bufé',
    summary:
      'Limpieza de puestos, emplatado en fuentes con carteles identificativos y presentación breve de cada grupo explicando la energía de sus platos.',
  },
  {
    time: '14:00 – 15:00 h',
    title: 'Degustación y Cierre',
    summary:
      'Comida consciente siguiendo el orden trofológico del Profesor Capo (crudos y fermentos al inicio) y la masticación consciente de Ohsawa. Resolución de dudas y cierre.',
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    index: '01',
    title: 'Talleres Vivenciales en Barcelona',
    description:
      'Sesiones prácticas de 5 horas en grupos reducidos (20 plazas) para dominar cocciones energéticas, fermentación y planificación estacional en Espacio Terra Veritas.',
    format: 'Presencial · Dossier y degustación incluidos',
  },
  {
    index: '02',
    title: 'Asesoría de Cocina Consciente y Menús',
    description:
      'Diseño de menús semanales personalizados y transición hacia una despensa integral, biológica y compatible según tu constitución y estación del año.',
    format: 'Individual o familiar · Presencial y online',
  },
  {
    index: '03',
    title: 'Formación para Centros y Colectivos',
    description:
      'Monográficos, demostraciones de fermentos, diseño de cartas saludables y talleres de equipo para escuelas, herbolarios y proyectos gastronómicos.',
    format: 'A medida · Cataluña y toda España',
  },
];

export const OFFICIAL_DOCUMENTS: OfficialDocument[] = [
  {
    title: 'Dossier Completo del Participante',
    subtitle: 'Fundamentos, los 5 Elementos, cronograma y recetario completo de 15 elaboraciones.',
    pages: 'PDF · 15 páginas',
    href: '/assets/aistudio/Dossier_Completo_Taller_Macrobiotica_TerraVeritas_40674a94.pdf',
  },
  {
    title: 'Anexo Teórico: Autores y Filosofía',
    subtitle: 'Profundización sobre George Ohsawa, Profesor Nicolás Capo y Montse Bradford con cuadro comparativo.',
    pages: 'PDF · 5 páginas',
    href: '/assets/aistudio/AUTORES_Y_FILOSOFIA_41c17db7.pdf',
  },
  {
    title: 'Hoja de Ruta de Cocina',
    subtitle: 'Coordinación minuto a minuto de las 5 estaciones entre las 11:00 h y las 13:30 h.',
    pages: 'PDF · 2 páginas',
    href: '/assets/aistudio/Hoja_Ruta_Cocina_Taller_Macrobiotica-v2_89972228.pdf',
  },
  {
    title: 'Lista de la Compra Unificada (20 PAX)',
    subtitle: 'Desglose exacto de verduras ecológicas, cereales, algas, fermentos y remojos previos.',
    pages: 'PDF · 3 páginas',
    href: '/assets/aistudio/Lista_Compra_Taller_Macrobiotica_504e6e58.pdf',
  },
  {
    title: 'Carteles de Mesa para Bufé',
    subtitle: 'Tarjetas imprimibles de los 15 platos con su autor de inspiración y efecto energético.',
    pages: 'PDF · 3 páginas',
    href: '/assets/aistudio/Carteles_Mesa_Taller_Macrobiotica_38643bb9.pdf',
  },
];

export const COMMERCIAL_OFFERS: CommercialOffer[] = [
  {
    id: 'taller-barcelona',
    index: '01',
    title: 'Plaza Taller Vivencial · Barcelona',
    priceEur: 85,
    unitLabel: 'por plaza · 10 % dto. desde 2 plazas',
    summary:
      'Sesión presencial de 5 horas en Espacio Terra Veritas (5 de diciembre, 10:00–15:00 h) con cocina en vivo de 15 recetas y degustación completa.',
    includes: [
      'Infusión de bienvenida Kukicha con jengibre',
      'Todos los ingredientes ecológicos y utensilios',
      'Degustación completa siguiendo el orden trofológico',
      'Dossier completo del participante (15 páginas)',
    ],
    ctaLabel: 'Reservar plaza',
    supportsMultiSeatDiscount: true,
  },
  {
    id: 'asesoria-individual',
    index: '02',
    title: 'Asesoría Individual 1:1 y Menú',
    priceEur: 95,
    unitLabel: 'sesión de 90 min · presencial u online',
    summary:
      'Consulta personalizada para adaptar la macrobiótica y la trofología a tu digestión, horarios, despensa mediterránea y estación del año.',
    includes: [
      'Revisión completa de hábitos y compatibilidades',
      'Plan semanal de comidas equilibradas Yin-Yang',
      'Lista de despensa básica y condimentos terapéuticos',
      'Seguimiento por correo durante 15 días',
    ],
    ctaLabel: 'Solicitar asesoría',
  },
  {
    id: 'pack-digital',
    index: '03',
    title: 'Pack Digital · Cocina de Otoño e Invierno',
    priceEur: 24,
    unitLabel: 'descarga inmediata · pago único',
    summary:
      'Ideal si vives fuera de Barcelona o quieres replicar el método completo en casa con los 5 manuales editados del taller.',
    includes: [
      'Dossier del Participante con 15 recetas detalladas',
      'Anexo Teórico de Ohsawa, Capo y Bradford',
      'Hoja de Ruta minuto a minuto para cocinar en casa',
      'Lista de la Compra unificada y guía de remojos',
    ],
    ctaLabel: 'Adquirir pack digital',
  },
  {
    id: 'tarjeta-regalo',
    index: '04',
    title: 'Tarjeta Regalo Personalizada',
    priceEur: 85,
    unitLabel: 'válida 6 meses · envío digital en 24 h',
    summary:
      'Regala salud y cocina consciente estas fiestas: canjeable por una plaza en los talleres de Barcelona o por una sesión de asesoría 1:1.',
    includes: [
      'Tarjeta personalizada con nombre y dedicatoria',
      'Canjeable en cualquier convocatoria de 2026–2027',
      'Incluye dossier digital de bienvenida',
    ],
    ctaLabel: 'Regalar experiencia',
    isGiftCard: true,
  },
];

