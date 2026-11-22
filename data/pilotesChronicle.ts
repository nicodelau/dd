import type {
  ChronicleEntity,
  ChroniclePlace,
  ChronicleSession
} from '~/types/chronicle'

export const CHRONICLE_ENTITIES: ChronicleEntity[] = [
  // =========================================================
  // EL EQUIPO CREATIVO (PJs & Compañeros)
  // =========================================================
  {
    id: 'velyra',
    name: 'Velyra Willson',
    title: 'Mago Lácteo de la Sangre Negra',
    group: 'party',
    isPartyMember: true,
    race: 'Tiefling',
    roleClass: 'Mago Lácteo',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/02_velyra.webp',
    accentHex: '#9f1239',
    secondaryHex: '#e9d5ff',
    mood: 'abyss',
    deityOrPatron: 'Dios de la Muerte',
    signaturePowers: ['Magia Láctea', 'Aprendiz de Sangre Negra', 'Invocación "odacobin anseb"', 'Vínculo con Loan'],
    quote: 'odacobin anseb',
    shortSummary: 'Tiefling subordinado del Dios de la Muerte que domina el poder de la leche mientras estudia la sangre negra, acompañado por el espíritu de un niño llamado Loan.',
    fullStory: [
      'Velyra Willson es un mago lácteo tiefling ligado al Dios de la Muerte, de quien guarda —junto a Sieghart— las palabras prohibidas de invocación: "odacobin anseb". De mirada cansada y presencia sombría, lleva colgado un medallón naranja brillante donde habita Loan, un espíritu infantil que lo acompaña en su camino.',
      'Reclutado en los orígenes de El Equipo Creativo para hacer los trabajos sucios del Reino de Pilotes, formó una dupla infame con el gnomo Chiflo: juntos estafaron para quedarse con el "Travesti Rabioso" usando oro robado de vuelta y un contrato falso sobre Eternicus, y reconstruyeron en su sótano una réplica exacta de la Sala de Invocación para ofrecer sacrificios al Dios de la Muerte.',
      'Durante la travesía hacia las montañas heladas del Reino Enano olvidó junto a Chiflo a la elfa de la Isla del H dentro de un barril de arroz. Sin embargo, en la ciudad enana conoció a Marnie, una mesera pelirroja de barba trenzada que se convertiría en su novia.'
    ],
    highlights: [
      'Domina la Magia Láctea y está aprendiendo el poder de la Sangre Negra.',
      'Conoce la invocación secreta del Dios de la Muerte ("odacobin anseb").',
      'Co-propietario del Travesti Rabioso y su Sala de Invocación subterránea.',
      'Novio de Marnie, enana del Reino Enano.'
    ],
    relations: [
      { targetId: 'dios-de-la-muerte', label: 'Subordinado' },
      { targetId: 'sieghart', label: 'Hermano de culto' },
      { targetId: 'chiflo', label: 'Socio del Travesti Rabioso' },
      { targetId: 'marnie', label: 'Novia' }
    ],
    characterSheetMatch: 'velyra'
  },
  {
    id: 'sieghart',
    name: 'Sieghart Greyrat',
    title: 'El Nigromante de Huesos',
    group: 'party',
    isPartyMember: true,
    race: 'No-muerto (antiguamente Semi-elfo)',
    roleClass: 'Mago de Huesos',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/01_sieghart.webp',
    accentHex: '#60a5fa',
    secondaryHex: '#d6c5a3',
    mood: 'abyss',
    deityOrPatron: 'Dios de la Muerte',
    signaturePowers: ['Magia de Huesos', 'Cuervos y Ratas Esqueléticas', 'Clon Óseo', 'Invocación "odacobin anseb"'],
    quote: 'Recé a Maro mientras me llevaban a la hoguera, pero nadie respondió...',
    shortSummary: 'Antiguo semi-elfo de una familia de sanadores quemada viva por su propia aldea; renació como esqueleto tras recitar un libro prohibido en las llamas.',
    fullStory: [
      'Antes de ser hueso y ceniza, Sieghart era un semi-elfo que vivía en una aldea apartada junto a sus padres y su hermana, dedicados a la magia curativa. Un día, su mejor amigo —el hijo del jefe del pueblo— cayó gravemente enfermo y la aldea obligó a su familia a salvarlo. Cuando el joven murió pese a sus esfuerzos, la furia se desató: una noche los atraparon y los fueron quemando vivos uno por uno.',
      'Cuando llegó su turno, Sieghart rezó con desesperación al dios Maro, pero el silencio fue absoluto. Entonces recordó un pasaje de un libro prohibido de su padre y lo pronunció justo al ser arrojado al fuego. Mientras su carne se derretía, la tierra tembló y legiones de esqueletos brotaron del suelo masacrando a toda la aldea.',
      'Al despertar era ya un esqueleto solitario vagando por el bosque. Hoy sirve al Dios de la Muerte con un dominio aterrador sobre los huesos —invocando cuervos esqueléticos, ratas y hasta un clon de sí mismo— y fue clave junto a Pyra para convencer a Borin de infiltrarse contra Arlot.'
    ],
    highlights: [
      'Sobrevivió a la hoguera renaciendo como no-muerto tras recitar el libro prohibido.',
      'Sus invocaciones incluyen cuervos de hueso, ratas esqueléticas y un clon propio.',
      'Comparte con Velyra el secreto de "odacobin anseb".'
    ],
    relations: [
      { targetId: 'dios-de-la-muerte', label: 'Subordinado' },
      { targetId: 'velyra', label: 'Hermano de culto' },
      { targetId: 'borin', label: 'Lo convenció contra Arlot' },
      { targetId: 'pyra', label: 'Aliada en WinterFlame' }
    ],
    characterSheetMatch: 'sieghart'
  },
  {
    id: 'timor',
    name: 'Timor Tiberion',
    title: 'Paladín Dorado de Maro',
    group: 'party',
    isPartyMember: true,
    race: 'Dracónido Dorado',
    roleClass: 'Paladín de Maro',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/04_timor.webp',
    accentHex: '#f59e0b',
    secondaryHex: '#fef3c7',
    mood: 'prologue',
    deityOrPatron: 'Iglesia del Dios Maro',
    signaturePowers: ['Rezos Sagrados de Maro', 'Escudo y Mazo de Leo', 'Bendición anti-Grutas'],
    shortSummary: 'Joven nacido del dragón que rechazó el imperio comercial de su padre para vestir la armadura de la Iglesia de Maro y recorrer el mundo.',
    fullStory: [
      'Timor es un joven dracónido llegado desde tierras lejanas. Hijo de un poderoso y adinerado comerciante que transporta mercaderías por todo el mundo, rompió relaciones con su padre por no tener aptitud ni interés en el negocio familiar.',
      'En busca de un propósito propio, ingresó como paladín a la Iglesia del Dios Maro —la deidad "buena" contrapuesta al Dios de la Muerte—, lo que le abrió las puertas del mundo. Al llegar a Pilotes, fue recibido por su amigo Faendal, quien lo condujo a la taberna "Gigante Dormido" de Pablo.',
      'Equipado con armas de LuckRa y una armadura y mazo forjados por el legendario herrero Leo, su fe en Maro resultó decisiva: la bendición de un seguidor de Maro era requisito indispensable para vulnerar a los casi invencibles Grutas.'
    ],
    highlights: [
      'Paladín de la Iglesia de Maro, contrapeso moral entre dos siervos de la Muerte.',
      'Llegó a Pilotes guiado por su amigo Faendal hacia el "Gigante Dormido".',
      'Armadura y mazo forjados por Leo; armas forjadas por LuckRa.'
    ],
    relations: [
      { targetId: 'pablo', label: 'Anfitrión en el Gigante Dormido' },
      { targetId: 'leo', label: 'Forjó su armadura y mazo' },
      { targetId: 'luckra', label: 'Herrero aliado' },
      { targetId: 'grutas', label: 'Su fe en Maro los vulnera' }
    ],
    characterSheetMatch: 'timor'
  },
  {
    id: 'olivar',
    name: 'Olivar',
    title: 'El Guerrero del Espíritu Interno',
    group: 'party',
    isPartyMember: true,
    race: 'Humano',
    roleClass: 'Guerrero',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/13_olivar.webp',
    accentHex: '#8b5cf6',
    secondaryHex: '#c4b5fd',
    mood: 'tavern',
    deityOrPatron: 'Espíritu Milo (interior)',
    signaturePowers: ['Doble filo aserrado', 'Vínculo con Milo', 'Campeón a puño limpio'],
    shortSummary: 'Veterano miembro original de El Equipo Creativo asistido por el espíritu Milo que habita en su interior; derrotó al mejor herrero del mundo a puño limpio.',
    fullStory: [
      'Parte de El Equipo Creativo desde el mismísimo comienzo, Olivar es un guerrero implacable de doble arma —espada aserrada y daga dentada— que lleva en su interior la presencia y ayuda constante de un espíritu llamado Milo.',
      'Su temple en combate quedó grabado cuando venció a puño limpio a Leo, considerado el mejor herrero de todos, ganándose así la mejora de sus armas (sumadas a las piezas de armadura que ya le había forjado LuckRa).',
      'Más allá del acero, Olivar era profundamente cercano al capitán Pablo. Tras la muerte de Pablo a manos de un Gruta en el Reino Enano, fue el primero en consolar a Erika, convirtiéndose en el único miembro del grupo en quien la joven tabernera confía de verdad.'
    ],
    highlights: [
      'Lucha asistido por el espíritu Milo que reside en su interior.',
      'En la Sesión 1 entregó todas sus monedas de plata (siendo el que menos tenía) para pagarle las medias a Carlitos y destrabar la investigación.',
      'Derrotó a Leo en un duelo a puño limpio para ganar sus armas.',
      'Vínculo más estrecho con Pablo y principal sostén emocional de Erika.'
    ],
    relations: [
      { targetId: 'pablo', label: 'Gran amigo fallecido' },
      { targetId: 'erika', label: 'Confidente más cercano' },
      { targetId: 'leo', label: 'Vencido a puño limpio' },
      { targetId: 'luckra', label: 'Forjó parte de su armadura' }
    ],
    characterSheetMatch: 'olivar'
  },
  {
    id: 'chiflo',
    name: 'Chiflo',
    alias: 'Malaspulgas',
    title: 'El Artillero Borracho del Gigante Dormido',
    group: 'party',
    isPartyMember: true,
    race: 'Gnomo',
    roleClass: 'Artillero / Pícaro',
    status: 'active',
    statusLabel: 'Buscado · Activo',
    image: '/assets/lore/06_chiflo.webp',
    accentHex: '#d97706',
    secondaryHex: '#fde68a',
    mood: 'tavern',
    signaturePowers: ['Pistolas de LuckRa', 'Armas blancas de alcance', 'Robo y Falsificación'],
    quote: 'Primero pagamos en oro... después me lo llevo de vuelta.',
    shortSummary: 'Gnomo cervecero, putañero y buscado bajo el apodo "Malaspulgas"; domina armas de fuego, engaños y robos imposibles.',
    fullStory: [
      'Con su propio cartel de "WANTED — MALASPULGAS" colgado a sus espaldas mientras brinda con cerveza, Chiflo es la encarnación del caos callejero dentro de El Equipo Creativo. Borracho, putañero y dueño de una lengua rápida, pelea combinando armas blancas de alcance con pistolas forjadas a medida por LuckRa.',
      'Llegó al "Gigante Dormido" casi por casualidad, pero en la primera sesión su pasado en Lafe salió a la luz de golpe: primero reconoció a su viejo compañero de tragos Carlitos dentro de la clausurada taberna "El Travesti Rabioso", y luego una mujer de Lafe con quien había tenido una relación años atrás le reveló que tienen un hijo adolescente llamado Lucas, desaparecido entre las víctimas del alquimista Mirno.',
      'Más adelante, junto a Velyra, ejecutó la estafa para comprar definitivamente el "Travesti Rabioso" (robando de vuelta el oro pagado y entregando un contrato falso sobre el manejo de Eternicus en el Coliseo de Pilotes) y construyó debajo su propia Sala de Invocación.'
    ],
    highlights: [
      'Buscado en carteles como "Malaspulgas".',
      'Descubrió en la Sesión 1 que tiene un hijo adolescente llamado Lucas, desaparecido en Lafe.',
      'Empuña pistolas forjadas especialmente por LuckRa.',
      'Co-autor de la estafa del Travesti Rabioso junto a Velyra.'
    ],
    relations: [
      { targetId: 'velyra', label: 'Socio de fechorías' },
      { targetId: 'luckra', label: 'Forjó sus pistolas' },
      { targetId: 'eternicus', label: 'Usó su contrato falso del Coliseo' }
    ],
    characterSheetMatch: 'chiflo'
  },
  {
    id: 'pyra',
    name: 'Pyra WinterFlame',
    title: 'Última Heredera del Clan WinterFlame',
    group: 'party',
    isPartyMember: true,
    race: 'Humana (Linaje WinterFlame)',
    roleClass: 'Hechicera Elemental',
    status: 'active',
    statusLabel: 'Activa',
    image: '/assets/lore/24_pyra_winterflame.webp',
    accentHex: '#f97316',
    secondaryHex: '#38bdf8',
    mood: 'frost',
    signaturePowers: ['Fuego y Hielo ancestral', 'Entrenando Rayo y Agua', 'Golpe final anti-Grutas'],
    quote: 'Sobreviví en la nieve para volver por la cabeza de Arlot.',
    shortSummary: 'Única heredera legítima del clan WinterFlame; escapó a los 15 años de una condena injusta tramada por su tío Arlot y se unió al grupo para consumar su venganza.',
    fullStory: [
      'Pyra es la única heredera del Clan WinterFlame, la rama principal nacida de la unión entre los Winter (hielo) y los Flame (fuego). Cuando su ciudad se fracturó entre ambos bandos, solo la línea WinterFlame conservó el poder capaz de derrotar a los Grutas.',
      'A los 15 años presenció en primera persona cómo su tío Arlot asesinaba a su padre para absorber sus poderes. Arlot la inculpó ante el pueblo; siendo solo una niña, todos le creyeron a él y la condenaron a pena de muerte. Pyra logró escapar antes de la ejecución y sobrevivió sola en las montañas nevadas hasta cruzarse con El Equipo Creativo.',
      'Emocional, bromista y voraz por aprender —llegando a descubrir que también puede canalizar rayo y agua—, lideró el asalto al castillo de Arlot junto a Borin y el grupo, cobrándose venganza al matarlo. Luego dejó atrás su pasado convenciendo a Borin de acompañarlos en nuevas aventuras.'
    ],
    highlights: [
      'Única heredera del poder ancestral WinterFlame (Hielo y Fuego).',
      'Está entrenando el dominio de dos elementos nuevos: Rayo y Agua.',
      'Vengó a su padre matando a su tío Arlot en la Aldea WinterFlame.',
      'Estrecha amistad con Borin, a quien convenció de salir de aventura.'
    ],
    relations: [
      { targetId: 'arlot', label: 'Tío traidor · Venganza consumada' },
      { targetId: 'borin', label: 'Gran amigo y compañero' },
      { targetId: 'grutas', label: 'Su magia es clave para matarlos' },
      { targetId: 'sieghart', label: 'Aliado en la infiltración' }
    ],
    characterSheetMatch: 'pyra'
  },
  {
    id: 'borin',
    name: 'Borin',
    alias: 'El Mago Enano',
    title: 'El Alquimista que Cree Ser Mago',
    group: 'party',
    isPartyMember: true,
    race: 'Enano',
    roleClass: 'Alquimista (convencido de ser Mago)',
    status: 'active',
    statusLabel: 'Compañero Activo',
    image: '/assets/lore/28_borin.webp',
    accentHex: '#10b981',
    secondaryHex: '#a855f7',
    mood: 'frost',
    signaturePowers: ['Alquimia avanzada', 'Pociones y Runas', 'Infiltración en WinterFlame'],
    shortSummary: 'Alquimista enano de gran corazón y pésimas habilidades sociales, absolutamente convencido de que es un poderoso mago.',
    fullStory: [
      'Borin apareció por primera vez atendiendo una tienda junto a su madre en tierras cercanas a WinterFlame. Todos lo conocen como "El Mago Enano", y él mismo está totalmente convencido de sus artes arcanas —sin darse cuenta jamás de que en realidad es un brillante alquimista.',
      'Aunque sus habilidades sociales son desastrosas, es una excelente persona. Pyra y Sieghart lograron convencerlo de enfrentar a Arlot, y su ayuda resultó decisiva para que El Equipo Creativo se infiltrara en el castillo del usurpador.',
      'Al terminar la batalla regresó a la tienda con su madre, pero Pyra —quien había formado un vínculo muy fuerte con él— lo siguió y lo convenció de dejar el negocio en manos de su madre para embarcarse en la aventura junto al grupo.'
    ],
    highlights: [
      'No sabe que es alquimista; jura ser un mago consumado.',
      'Pieza clave para infiltrarse en el castillo de Arlot.',
      'Dejó la tienda familiar a cargo de su madre por insistencia de Pyra.'
    ],
    relations: [
      { targetId: 'pyra', label: 'Vínculo muy estrecho' },
      { targetId: 'sieghart', label: 'Lo reclutó contra Arlot' },
      { targetId: 'arlot', label: 'Ayudó a derrocarlo' }
    ],
    characterSheetMatch: 'borin'
  },
  {
    id: 'eternicus',
    name: 'Eternicus Quispe',
    title: 'El Incendiario de las Deudas de Pilotes',
    group: 'party',
    isPartyMember: true,
    race: 'Aparentemente Humano',
    roleClass: 'Guerrero de Armadura Abisal',
    status: 'imprisoned',
    statusLabel: 'Preso en Pilotes',
    image: '/assets/lore/05_eternicus.webp',
    accentHex: '#7c3aed',
    secondaryHex: '#c084fc',
    mood: 'abyss',
    signaturePowers: ['Espadón púrpura', 'Combate en el Coliseo', 'Colapso macroeconómico'],
    shortSummary: 'Enigmático caballero de armadura negra y violeta que peleó en el Coliseo de Pilotes y terminó preso por prender fuego todas las deudas del reino.',
    fullStory: [
      'Oculto de pies a cabeza tras una imponente armadura negra surcada por venas de energía violeta, Eternicus Quispe —aparentemente humano bajo el yelmo— fue uno de los pilares combativos iniciales de El Equipo Creativo y luchador en el Coliseo de Pilotes.',
      'Su nombre quedó inmortalizado tanto en el contrato falso que Chiflo y Velyra usaron para comprar el "Travesti Rabioso" como en el mayor golpe financiero de la historia de la ciudad: Eternicus prendió fuego todos los registros de deudas del Reino de Pilotes, arruinando por completo la economía y terminando tras las rejas.'
    ],
    highlights: [
      'Incendió todos los registros de deudas de Pilotes y quebró su economía.',
      'Actualmente se encuentra preso.',
      'Combatió en el Coliseo de Pilotes.'
    ],
    relations: [
      { targetId: 'chiflo', label: 'Falsificó su contrato del Coliseo' },
      { targetId: 'rey-bennardi', label: 'Arruinó las arcas de su reino' }
    ],
    characterSheetMatch: 'eternicus'
  },
  {
    id: 'tommy',
    name: 'Tommy Vercetti',
    title: 'El Arquero Caído de Lafe',
    group: 'party',
    isPartyMember: true,
    race: 'Humano',
    roleClass: 'Arquero',
    status: 'fallen',
    statusLabel: 'Caído · Sesión 2',
    image: '/assets/lore/03_tommy.webp',
    accentHex: '#38bdf8',
    secondaryHex: '#94a3b8',
    mood: 'tavern',
    signaturePowers: ['Flechas espectrales celestes', 'Puntería de Lafe'],
    shortSummary: 'Arquero oriundo del barrio más duro de Pilotes, Lafe; cayó trágicamente en la segunda sesión de un martillazo del Rey Bennardi.',
    fullStory: [
      'Nacido y curtido en Lafe —la zona más marginal y peligrosa de Pilotes—, Tommy Vercetti fue el arquero original de El Equipo Creativo, capaz de tensar flechas imbuidas de energía espectral celeste.',
      'Su paso por la campaña fue breve pero imborrable: en la segunda sesión fue asesinado brutalmente por el propio Rey Bennardi de un martillazo en la cabeza, dejando una deuda de sangre que todavía alimenta el odio del grupo hacia la corona.'
    ],
    highlights: [
      'Oriundo de Lafe, el peor rincón de Pilotes.',
      'Murió en la Sesión 2 de un martillazo en la cabeza propinado por el Rey Bennardi.'
    ],
    relations: [
      { targetId: 'rey-bennardi', label: 'Su asesino' }
    ],
    characterSheetMatch: 'tommy'
  },

  // =========================================================
  // REBELIÓN DE PILOTES & ENTORNO DE LA CIUDAD
  // =========================================================
  {
    id: 'pablo',
    name: 'Pablo',
    title: 'Jefe de la Rebelión y Capitán del Gigante Dormido',
    group: 'rebellion',
    race: 'Humano',
    roleClass: 'Capitán de Navío · Tabernero',
    status: 'fallen',
    statusLabel: 'Caído en el Reino Enano',
    image: '/assets/lore/15_pablo.webp',
    accentHex: '#d97706',
    mood: 'tavern',
    shortSummary: 'Dueño de la taberna "Gigante Dormido", hábil capitán de navío y líder práctico de la rebelión contra Bennardi. Murió luchando contra los Grutas y tiene una estatua en el Reino Enano.',
    fullStory: [
      'Dueño de la taberna "Gigante Dormido" —el primer refugio de El Equipo Creativo— y un capitán de navío extraordinariamente habilidoso, Pablo fue quien recibió a Timor por recomendación de Faendal y quien transmitió al grupo su primera misión en nombre de la corona.',
      'En secreto, Pablo era prácticamente el Jefe de la Rebelión contra la tiranía del Rey Bennardi: tenía la última palabra a la hora de actuar, liderando el movimiento junto a su gran amiga la Princesa Bennardi y el Archimago. Además, junto a su hermana crio a su sobrina Erika después de que el padre de ella la abandonara.',
      'Durante el viaje hacia el Reino Enano, cuando el barco se averió, Pablo se quedó reparándolo mientras el grupo exploraba. Terminó cayendo heroicamente asesinado por un Gruta en el Reino Enano, donde los enanos le erigieron una estatua en gratitud eterna.'
    ],
    highlights: [
      'Dueño de la taberna "Gigante Dormido" y Jefe de la Rebelión.',
      'Tío y figura paterna de Erika.',
      'Tiene una estatua homenaje en el Reino Enano por su ayuda contra los Grutas.'
    ],
    relations: [
      { targetId: 'princesa-bennardi', label: 'Amiga y co-líder rebelde' },
      { targetId: 'archimago', label: 'Co-líder de la rebelión' },
      { targetId: 'erika', label: 'Sobrina y heredera' },
      { targetId: 'olivar', label: 'Gran amigo' },
      { targetId: 'grutas', label: 'Un Gruta lo mató' }
    ]
  },
  {
    id: 'princesa-bennardi',
    name: 'Princesa Bennardi',
    title: 'Heredera Rebelde de Pilotes',
    group: 'rebellion',
    race: 'Elfa',
    roleClass: 'Noble · Co-líder Rebelde',
    status: 'active',
    statusLabel: 'Activa en secreto',
    image: '/assets/lore/14_princesa_bennardi.webp',
    accentHex: '#38bdf8',
    mood: 'prologue',
    shortSummary: 'Única hija elfa del Rey Bennardi; convencida de que su padre es un pésimo monarca, gestó la rebelión junto a su amigo Pablo y el Archimago.',
    fullStory: [
      'Única hija del Rey Bennardi —de cuya madre, la reina, todavía no se sabe absolutamente nada—, la Princesa Bennardi carga en silencio con el peso de ver la tiranía de su padre sin saber cómo detenerla sola.',
      'Unida por una profunda amistad con Pablo y criada muy cerca del Archimago (a quien considera prácticamente su tío), comenzó entre conversaciones con Pablo a articular la rebelión contra la corona, conformando junto a ellos la cúpula clandestina de Pilotes.'
    ],
    highlights: [
      'Co-líder de la rebelión contra su propio padre.',
      'Muy cercana al Archimago (su figura de tío) y gran amiga de Pablo.'
    ],
    relations: [
      { targetId: 'rey-bennardi', label: 'Padre tirano' },
      { targetId: 'pablo', label: 'Gran amigo y co-líder' },
      { targetId: 'archimago', label: 'Como un tío para ella' }
    ]
  },
  {
    id: 'archimago',
    name: 'El Archimago',
    title: 'Consejero de la Rebelión',
    group: 'rebellion',
    race: 'Humano',
    roleClass: 'Archimago',
    status: 'active',
    statusLabel: 'Activo',
    image: null,
    accentHex: '#a855f7',
    mood: 'prologue',
    shortSummary: 'Mago humano de inmensa cercanía con la Princesa Bennardi (casi un tío para ella) y tercer pilar de la cúpula rebelde junto a la Princesa y Pablo.',
    fullStory: [
      'Humano y figura casi paternal para la elfa Princesa Bennardi, El Archimago conforma junto a ella y al capitán Pablo la cúpula que dirige la rebelión para poner fin al reinado del Rey Bennardi.'
    ],
    highlights: [
      'Considerado prácticamente un tío por la Princesa Bennardi.',
      'Co-líder de la rebelión de Pilotes.'
    ],
    relations: [
      { targetId: 'princesa-bennardi', label: 'Sobrina afectiva y co-líder' },
      { targetId: 'pablo', label: 'Co-líder de la rebelión' }
    ]
  },
  {
    id: 'lazuli-grenval',
    name: 'Lazuli Grenval',
    title: 'El Magnate del Fuego de Pilotes',
    group: 'rebellion',
    race: 'Humano (~50 años)',
    roleClass: 'Empresario · Maestro del Fuego',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/16_lasuli_grembal.webp',
    accentHex: '#f97316',
    mood: 'tavern',
    shortSummary: 'El empresario más exitoso de Pilotes —y quizás del continente—, innovador de artefactos comerciales impulsados por fuego y futuro aliado de la rebelión.',
    fullStory: [
      'Humano de alrededor de cincuenta años, Lazuli Grenval es el magnate más exitoso de Pilotes y posiblemente de todo el continente. Canaliza su dominio del fuego para fabricar innovaciones comerciales y domésticas: hornos, balanzas comerciales reguladas por llama y velas de duraciones calibradas que vende a todos los reinos, incluidos los enanos.',
      'Cuando un barco cargado de su mercadería dejó de llegar al Puerto de Pilotes, pidió ayuda a El Equipo Creativo para investigar —encargo que el grupo aprovechó además como coartada perfecta tras haber perpetrado un ataque terrorista al Puesto de Avanzada Oeste de Pilotes. En el futuro, Lazuli se sumaría junto al equipo a la rebelión.'
    ],
    highlights: [
      'Magnate continental de artefactos mágicos de fuego.',
      'Su encargo del barco desaparecido llevó al equipo rumbo al Reino Enano.',
      'Futuro aliado de la rebelión junto a El Equipo Creativo.'
    ],
    relations: [
      { targetId: 'rey-milei', label: 'Comercia con el Reino Enano' },
      { targetId: 'princesa-bennardi', label: 'Futuro aliado rebelde' }
    ]
  },
  {
    id: 'erika',
    name: 'Erika',
    title: 'Heredera del Gigante Dormido',
    group: 'rebellion',
    race: 'Humana',
    roleClass: 'Tabernera',
    status: 'active',
    statusLabel: 'Activa en Pilotes',
    image: '/assets/lore/29_sobrina_de_pablo.webp',
    accentHex: '#fbbf24',
    mood: 'tavern',
    shortSummary: 'Sobrina de Pablo que asumió el mando del "Gigante Dormido" llevando el collar de brújula de su tío; recela de la rebelión y confía sobre todo en Olivar.',
    fullStory: [
      'Ruda por fuera pero profundamente vulnerable cuando se trata de su familia, Erika creció al cuidado de su madre y de su tío Pablo luego de que su padre la abandonara. Tras la muerte de Pablo en el Reino Enano, se hizo cargo de la taberna "Gigante Dormido" llevando colgada al cuello la brújula de su tío.',
      'No está del todo de acuerdo con la rebelión contra el Rey Bennardi, pues siente que esa causa le arrebató a su tío. Con quien mantiene mejor relación dentro del grupo es con Olivar, quien también era muy cercano a Pablo, fue el primero en consolarla y es el único que ella siente capaz de entenderla.'
    ],
    highlights: [
      'Actual encargada de la taberna "Gigante Dormido".',
      'Guarda recelo hacia la rebelión por la pérdida de Pablo.',
      'Su vínculo más fuerte es con Olivar.'
    ],
    relations: [
      { targetId: 'pablo', label: 'Tío y figura paterna' },
      { targetId: 'olivar', label: 'Único confidente en la party' }
    ]
  },
  {
    id: 'ulga',
    name: 'Ulga',
    title: 'La Niña Orca del Puerto',
    group: 'ally',
    race: 'Orca (niña)',
    roleClass: 'Huérfana bajo el cuidado de Maro',
    status: 'active',
    statusLabel: 'Viva · Orfanato de Maro',
    image: '/assets/lore/07_ugula.webp',
    accentHex: '#4ade80',
    mood: 'abyss',
    shortSummary: 'Niña orca que pidió auxilio para rescatar a su madre en el Deck 2 del Puerto de Pilotes; tras la explosión del rescate, hoy vive a salvo en el orfanato de la Iglesia de Maro.',
    fullStory: [
      'Bajo la lluvia de los callejones de Pilotes, la pequeña orca Ulga acudió al grupo pidiendo ayuda desesperada por los problemas en el puerto y el cautiverio de su madre en el Deck 2 (de los 5 decks del Puerto de Pilotes).',
      'El Equipo Creativo "falló con éxito" haciendo volar el lugar entero junto con la madre de Ulga. A diferencia de la elfa de la Isla del H que murió olvidada en un barril de arroz, Ulga sobrevivió y hoy vive resguardada en el Orfanato de la Iglesia del Dios Maro.'
    ],
    highlights: [
      'Sobrevivió a la tragedia del Deck 2 del Puerto de Pilotes.',
      'Actualmente vive en el Orfanato de la Iglesia del Dios Maro.'
    ],
    relations: [
      { targetId: 'timor', label: 'Resguardada por su Iglesia (Maro)' }
    ]
  },
  {
    id: 'luckra',
    name: 'LuckRa',
    title: 'Herrero Enano e Hijo de Cacho Hagrim',
    group: 'ally',
    race: 'Enano',
    roleClass: 'Maestro Herrero',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/09_luckra.webp',
    accentHex: '#ea580c',
    mood: 'tavern',
    shortSummary: 'Herrero brillantísimo que forjó las pistolas de Chiflo, piezas de Olivar y armas de Timor; ayuda al grupo a recuperar la Espada Arcoíris que escondió su padre, Cacho Hagrim.',
    fullStory: [
      'Herrero enano de sonrisa franca y talento excepcional, LuckRa ha sido el armero de confianza de El Equipo Creativo: forjó las pistolas de Chiflo, partes de la armadura de Olivar y armas para Timor.',
      'Su historia guarda uno de los mayores secretos del reino: su fallecido padre, Cacho Hagrim, era el herrero personal y gran amigo del Rey Treglia (el monarca anterior, caído en la Gran Guerra portando la Espada Arcoíris). Por motivos aún misteriosos, Cacho tomó la espada tras la guerra, huyó de Pilotes y la escondió en el remoto pueblo de Puente Gris. Hoy LuckRa colabora con el grupo para hallarla.'
    ],
    highlights: [
      'Hijo de Cacho Hagrim, amigo y herrero del difunto Rey Treglia.',
      'Forjó las pistolas de Chiflo, armadura de Olivar y armas de Timor.',
      'Guía al grupo tras la pista de la Espada Arcoíris en Puente Gris.'
    ],
    relations: [
      { targetId: 'chiflo', label: 'Forjó sus pistolas' },
      { targetId: 'olivar', label: 'Forjó partes de su armadura' },
      { targetId: 'timor', label: 'Forjó sus armas' }
    ]
  },
  {
    id: 'leo',
    name: 'Leo',
    title: 'El Mejor Herrero de Todos',
    group: 'ally',
    race: 'Semi-elfo',
    roleClass: 'Herrero Legendario',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/25_leo.webp',
    accentHex: '#f59e0b',
    mood: 'tavern',
    shortSummary: 'Considerado el mejor herrero que existe; perdió un duelo a puño limpio contra Olivar y equipó tanto a Olivar como a Timor con obras maestras.',
    fullStory: [
      'Reconocido sin discusión como el mejor herrero de todos, Leo es un semi-elfo curtido que respeta la fuerza real por encima del oro.',
      'Tras perder un desafío a puño limpio contra Olivar, cumplió su palabra mejorando las armas del guerrero, y forjó además armadura y mazo para el paladín Timor.'
    ],
    highlights: [
      'Considerado el mejor herrero de todos.',
      'Aceptó mejorar las armas de Olivar tras perder contra él a puño limpio.'
    ],
    relations: [
      { targetId: 'olivar', label: 'Perdió a puño limpio · Forjó sus armas' },
      { targetId: 'timor', label: 'Forjó su armadura y mazo' }
    ]
  },

  // =========================================================
  // REINO DUENDE
  // =========================================================
  {
    id: 'rey-pacheco',
    name: 'Rey Pacheco',
    title: 'El Duende Más Alto del Bosque',
    group: 'goblin_kingdom',
    race: 'Duende',
    roleClass: 'Monarca del Reino Duende',
    status: 'active',
    statusLabel: 'Aliado Activo',
    image: '/assets/lore/12_rey_pacheco.webp',
    accentHex: '#65a30d',
    mood: 'tavern',
    shortSummary: 'Rey del Reino Duende únicamente por ser el más alto de su especie; aliado excéntrico cuyas apariciones son anunciadas con trompetas cada vez más extravagantes.',
    fullStory: [
      'Pacheco gobierna el Reino Duende —una empalizada de madera oculta entre los bosques— por la razón más simple y indiscutible de su cultura: es el duende más "alto". Aunque no destaca por su inteligencia, es un aliado fiel de El Equipo Creativo.',
      'En su reino rige una ley estricta: solo el rey puede tener crías, por lo que casi toda la población son hijos de Pacheco. La única excepción autorizada por pura estrategia militar es Luis, un duende extrañamente inteligente. Cada vez que Pacheco sale a recibir al grupo, sus súbditos despliegan conciertos de trompetas progresivamente más absurdos y extravagantes.'
    ],
    highlights: [
      'Coronado rey simplemente por ser el duende más alto.',
      'Solo él y el estratega Luis pueden tener crías en el reino.',
      'Recibe al grupo con trompetas cada vez más extravagantes.'
    ],
    relations: [
      { targetId: 'elite-pacheco', label: 'Su guardia de élite' }
    ]
  },
  {
    id: 'elite-pacheco',
    name: 'Escuadrón de Élite de Pacheco',
    alias: 'Rojo, Amarillo, Azul y Verde',
    title: 'Los Cuatro Dedos en Riesgo',
    group: 'goblin_kingdom',
    race: 'Duendes',
    roleClass: 'Fuerza de Élite Forestal',
    status: 'active',
    statusLabel: 'Aliados Activos',
    image: '/assets/lore/34_elite_reino_enano_rava.webp',
    accentHex: '#22c55e',
    mood: 'tavern',
    shortSummary: 'Escuadrón de élite duende camuflado en hojas con antifaces de colores; pierden un dedo por cada error que cometen.',
    fullStory: [
      'Formado por el Rey Pacheco como su cuerpo de élite, este cuarteto de duendes —Rojo, Amarillo, Azul y Verde— viste camuflaje de hojas y antifaces de color con armas primitivas. Su disciplina es tan insólita como severa: cada error cometido se paga perdiendo un dedo.'
    ],
    highlights: [
      'Integrado por Rojo, Amarillo, Azul y Verde.',
      'Pierden un dedo por cada equivocación en servicio.'
    ],
    relations: [
      { targetId: 'rey-pacheco', label: 'Leales a su Rey' }
    ]
  },

  // =========================================================
  // REINO ENANO (MONTAÑAS HELADAS)
  // =========================================================
  {
    id: 'rey-milei',
    name: 'Rey Milei',
    title: 'Soberano de las Montañas Heladas',
    group: 'dwarf_kingdom',
    race: 'Enano',
    roleClass: 'Rey del Reino Enano',
    status: 'active',
    statusLabel: 'Aliado Activo',
    image: '/assets/lore/20_rey_milei.webp',
    accentHex: '#3b82f6',
    mood: 'frost',
    shortSummary: 'Monarca del majestuoso castillo enano en las montañas nevadas; encargó a El Equipo Creativo erradicar la pesadilla resurgida de los Grutas.',
    fullStory: [
      'Desde su fortaleza de piedra enclavada en las ventiscas de las montañas heladas, el Rey Milei gobierna al pueblo enano portando un martillo runado de resplandor azul.',
      'Cuando El Equipo Creativo recaló en sus tierras tras averiarse su barco, el Rey Milei les encomendó la misión más peligrosa del norte: descubrir el origen y derrotar a los Grutas que amenazaban con exterminar nuevamente a los enanos.'
    ],
    highlights: [
      'Encomendó al grupo derrotar a los Grutas.',
      'Honró a Pablo con una estatua en el Reino Enano.'
    ],
    relations: [
      { targetId: 'capitan-scaloni', label: 'Su comandante' },
      { targetId: 'sargento-gimenez', label: 'Suboficial del ejército' },
      { targetId: 'grutas', label: 'Amenaza ancestral del reino' }
    ]
  },
  {
    id: 'capitan-scaloni',
    name: 'Capitán Scaloni',
    title: 'Comandante del Ejército Enano',
    group: 'dwarf_kingdom',
    race: 'Comandante del Reino Enano',
    roleClass: 'Estratega Militar',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/22_capitan_scaloni.webp',
    accentHex: '#eab308',
    mood: 'frost',
    shortSummary: 'Comandante en jefe de las fuerzas militares del Reino Enano bajo el mando del Rey Milei.',
    fullStory: [
      'De porte sereno, armadura dorada y manto carmesí, el Capitán Scaloni comanda el ejército regular del Reino Enano durante la crisis desatada por el retorno de los Grutas.'
    ],
    highlights: [
      'Comandante máximo del ejército del Reino Enano.'
    ],
    relations: [
      { targetId: 'rey-milei', label: 'Sirve a su Rey' },
      { targetId: 'sargento-gimenez', label: 'Suboficial bajo su mando' }
    ]
  },
  {
    id: 'sargento-gimenez',
    name: 'Sargento Giménez',
    alias: 'La Mona',
    title: 'Suboficial del Ejército Enano',
    group: 'dwarf_kingdom',
    race: 'Enano',
    roleClass: 'Sargento · Guía',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/23_la_mona.webp',
    accentHex: '#f59e0b',
    mood: 'frost',
    shortSummary: 'Feroz y carismático suboficial del ejército enano que guio a El Equipo Creativo por las profundidades de la ciudad enana.',
    fullStory: [
      'Suboficial del ejército del Reino Enano, conocido por su melena enrulada, su casco con cuernos y su grito de batalla inconfundible. El Sargento Giménez ("La Mona") fue el encargado de conducir al Equipo Creativo a través de la ciudad enana.'
    ],
    highlights: [
      'Suboficial del ejército enano.',
      'Guio a la party por la ciudad enana.'
    ],
    relations: [
      { targetId: 'rey-milei', label: 'Ejército del Rey' },
      { targetId: 'capitan-scaloni', label: 'Superior militar' }
    ]
  },
  {
    id: 'marnie',
    name: 'Marnie',
    title: 'La Enana del Reino Helado',
    group: 'dwarf_kingdom',
    race: 'Enana',
    roleClass: 'Mesera · Pareja de Velyra',
    status: 'active',
    statusLabel: 'Activa',
    image: '/assets/lore/35_marnie.webp',
    accentHex: '#c2410c',
    mood: 'frost',
    shortSummary: 'Orgullosa enana pelirroja de barba trenzada, mesera de un restaurante del Reino Enano que se convertiría en la novia de Velyra.',
    fullStory: [
      'Con su imponente melena pelirroja, barba trenzada y porte aguerrido, Marnie trabajaba como mesera en un restaurante del Reino Enano cuando El Equipo Creativo llegó al norte. Allí nació su historia con el tiefling Velyra Willson, convirtiéndose en su novia.'
    ],
    highlights: [
      'Mesera de un restaurante del Reino Enano.',
      'Novia de Velyra Willson.'
    ],
    relations: [
      { targetId: 'velyra', label: 'Novio' }
    ]
  },
  {
    id: 'coscu-momo',
    name: 'Coscu & Momo',
    title: 'Los Centinelas de las Cuevas',
    group: 'dwarf_kingdom',
    race: 'Enanos',
    roleClass: 'Guerreros Enanos',
    status: 'fallen',
    statusLabel: 'Caídos ante los Grutas',
    image: '/assets/lore/19_coscu_momo.webp',
    accentHex: '#94a3b8',
    mood: 'frost',
    quote: 'Corran que estos están picantivich... ¡NOOOO MOMARDO QUE TE PASÓ, ANASHE!',
    shortSummary: 'Dos guerreros enanos emboscados y masacrados por Grutas en una entrada a las cuevas del Reino Enano.',
    fullStory: [
      'Guardianes curtidos en la nieve y armados con hachas de guerra, Coscu y Momo fueron sorprendidos por Grutas en una de las entradas a las cuevas dentro del Reino Enano. Coscu alcanzó a advertir "Corran que estos están picantivich" y a lamentar la caída de su compañero gritando "NOOOO MOMARDO QUE TE PASÓ, ANASHE" instantes antes de que un segundo Gruta acabara también con él.'
    ],
    highlights: [
      'Emboscados por Grutas en las cuevas del Reino Enano.',
      'Sus últimas palabras quedaron grabadas en la memoria del grupo.'
    ],
    relations: [
      { targetId: 'grutas', label: 'Asesinados por ellos' },
      { targetId: 'rey-milei', label: 'Guerreros del Reino Enano' }
    ]
  },

  // =========================================================
  // PUENTE GRIS & VALLE DE LA SERPIENTE
  // =========================================================
  {
    id: 'pelotas-willson',
    name: 'Pelotas Willson',
    title: 'El Profeta Enloquecido de La Institución',
    group: 'puente_gris',
    race: 'Humano',
    roleClass: 'Ex-aventurero · Interno',
    status: 'imprisoned',
    statusLabel: 'Internado en Puente Gris',
    image: '/assets/lore/32_pelotas_willson.webp',
    accentHex: '#ea580c',
    mood: 'ash',
    shortSummary: 'Uno de los poquísimos aventureros que regresó vivo del Valle de la Serpiente, pero completamente loco: hoy vive en La Institución convencido de ser un Dios inventado de Pilotes.',
    fullStory: [
      'Con la cara pintada de naranja y líneas negras tras las rejas de su celda en la Institución de Puente Gris, Pelotas Willson es uno de los raros sobrevivientes de las expediciones hacia el Valle de la Serpiente.',
      'Incapaz de procesar ni narrar el horror que presenció allá adentro, perdió por completo la razón y hoy sonríe sereno convencido de ser un Dios inventado de Pilotes. Pese al apellido compartido, no guarda parentesco particular con Velyra.'
    ],
    highlights: [
      'Sobreviviente enloquecido del Valle de la Serpiente.',
      'Cree ser un Dios inventado de Pilotes.',
      'Internado en la Institución de Puente Gris.'
    ],
    relations: [
      { targetId: 'velyra', label: 'Solo comparten apellido' }
    ]
  },

  // =========================================================
  // ANTAGONISTAS & DIOSES
  // =========================================================
  {
    id: 'mirno',
    name: 'Mirno',
    alias: 'El Alquimista de Lafe',
    title: 'Artífice de las Desapariciones de Lafe',
    group: 'antagonist',
    race: 'Desconocida (mutado por poción)',
    roleClass: 'Alquimista Oscuro',
    status: 'defeated',
    statusLabel: 'Derrotado · Sesión 01',
    image: '/assets/lore/sessions/s01/mirno.webp',
    imageFit: 'contain',
    accentHex: '#10b981',
    mood: 'abyss',
    shortSummary: 'Alquimista enmascarado oculto en cárceles subterráneas bajo Lafe; raptaba jóvenes de Pilotes y los convertía en zombies mediante pociones para levantar un ejército.',
    fullStory: [
      'Responsable de las desapariciones inexplicables de jóvenes en Lafe —incluido Lucas, el hijo adolescente de Chiflo—, Mirno operaba desde una red de pasillos y prisiones subterráneas ocultas bajo el barrio más pobre de Pilotes.',
      'Utilizaba extrañas pociones para transformar a sus cautivos en zombies y armar su propio ejército, aunque El Equipo Creativo nunca llegó a conocer el propósito final de aquella horda.',
      'Acorralado tras caer sus zombies, bebió una poción distinta a las demás que lo mutó en una criatura monstruosa, brutalmente rápida y fuerte. Aun así, el grupo logró derrotarlo y rescató una misteriosa poción verde con grumos negros como prueba.'
    ],
    highlights: [
      'Primer gran enemigo derrotado por El Equipo Creativo (Sesión 1).',
      'Raptaba jóvenes de Lafe para convertirlos en un ejército de zombies.',
      'Mutó mediante un brebaje propio antes de caer; dejó atrás una poción verde con grumos negros.'
    ],
    relations: [
      { targetId: 'chiflo', label: 'Su hijo Lucas desapareció en Lafe' },
      { targetId: 'rey-bennardi', label: 'El rey envió al grupo a eliminarlo' }
    ]
  },
  {
    id: 'rey-bennardi',
    name: 'Rey Bennardi',
    title: 'El Monarca Tirano de Pilotes',
    group: 'antagonist',
    race: 'Elfo',
    roleClass: 'Rey de Pilotes',
    status: 'active',
    statusLabel: 'En el Trono',
    image: '/assets/lore/08_rey_bennardi.webp',
    accentHex: '#e11d48',
    mood: 'prologue',
    shortSummary: 'Rey elfo de Pilotes que ordenó formar en secreto a El Equipo Creativo para los "platos sucios" y mató a Tommy Vercetti de un martillazo en la cabeza.',
    fullStory: [
      'Sentado en el trono de Pilotes con armadura imperial y medallas militares, el Rey Bennardi es un elfo tiránico que gobierna con mano de hierro. Tiene una sola hija —la Princesa Bennardi— y hasta hoy nada se sabe sobre el paradero o destino de la reina.',
      'Fue él mismo quien encargó a nobles y allegados de confianza armar un grupo clandestino capaz de encargarse de los "platos sucios" sin manchar el nombre del reino: así nació El Equipo Creativo. Sin embargo, su brutalidad —especialmente asesinar a Tommy Vercetti de un martillazo en la cabeza en la segunda sesión— empujó al grupo al bando de la rebelión.'
    ],
    highlights: [
      'Ordenó el reclutamiento secreto de El Equipo Creativo.',
      'Mató a Tommy Vercetti de un martillazo en la cabeza.',
      'Blanco principal de la rebelión liderada por su hija, Pablo y El Archimago.'
    ],
    relations: [
      { targetId: 'princesa-bennardi', label: 'Hija (conspira contra él)' },
      { targetId: 'tommy', label: 'Lo mató de un martillazo' },
      { targetId: 'eternicus', label: 'Le incendió las deudas' }
    ]
  },
  {
    id: 'arlot',
    name: 'Arlot WinterFlame',
    title: 'El Usurpador de WinterFlame',
    group: 'antagonist',
    race: 'Humano (Linaje WinterFlame)',
    roleClass: 'Hechicero Oscuro',
    status: 'defeated',
    statusLabel: 'Derrotado por el grupo',
    image: '/assets/lore/27_tio_de_pyra.webp',
    accentHex: '#b91c1c',
    mood: 'frost',
    shortSummary: 'Tío de Pyra que asesinó a su hermano para absorber sus poderes, inculpó a su sobrina y trajo de vuelta a los Grutas mediante un ritual con un ser superior.',
    fullStory: [
      'Hermano del padre de Pyra, Arlot lo asesinó delante de los ojos de la niña para absorber sus poderes ancestrales, logrando luego culparla y hacerla condenar a muerte.',
      'Poseedor de su propia Sala de Invocación, utilizó los poderes absorbidos —y presuntamente un ritual concedido por un ser superior a él— para despertar nuevamente la plaga de los Grutas contra el Reino Enano. Cayó finalmente en un combate a muerte dentro de su castillo en la Aldea WinterFlame a manos de Pyra y El Equipo Creativo, extinguiendo el poder de los Grutas.'
    ],
    highlights: [
      'Mató al padre de Pyra y absorbió sus poderes.',
      'Tenía una Sala de Invocación y trajo de vuelta a los Grutas.',
      'Derrotado a muerte en su castillo en la Aldea WinterFlame.'
    ],
    relations: [
      { targetId: 'pyra', label: 'Sobrina · Lo mató por venganza' },
      { targetId: 'grutas', label: 'Los trajo de vuelta' },
      { targetId: 'dios-de-la-muerte', label: 'Poseía una Sala de Invocación' }
    ]
  },
  {
    id: 'grutas',
    name: 'Los Grutas',
    title: 'La Plaga Helada de las Cuevas',
    group: 'antagonist',
    race: 'Bestias Ancestrales',
    roleClass: 'Depredadores Inmunes',
    status: 'defeated',
    statusLabel: 'Sin poder tras caer Arlot',
    image: '/assets/lore/21_gruta.webp',
    accentHex: '#0284c7',
    mood: 'frost',
    shortSummary: 'Bestias feroces que casi extinguen a los enanos en el pasado; inmunes a armas convencionales y letales al instante por congelación.',
    fullStory: [
      'Nadie sabe por qué atacan, pero las antiguas leyendas enanas cuentan que los Grutas casi llevaron a su pueblo a la extinción antes de ser misteriosamente erradicados. Regresaron en la era presente gracias al ritual oscuro de Arlot.',
      'Son una pesadilla táctica: inmunes a todo ataque convencional, sus garras convierten en hielo sólido a quien hieran, matándolo en el acto —como ocurrió con Coscu, Momo y el capitán Pablo.',
      'Solo un método ancestral podía dañarlos: ponerlos en contacto con una runa encantada con antigua magia enana (hoy perdida), bendecida por un devoto cercano a Maro, y golpearlos finalmente con magia WinterFlame. Al morir Arlot, perdieron su poder.'
    ],
    highlights: [
      'Sus garras congelan y matan en el acto.',
      'Debilidad triple: Runa enana antigua + Bendición de Maro + Magia WinterFlame.',
      'Responsables de las muertes de Pablo, Coscu y Momo.'
    ],
    relations: [
      { targetId: 'arlot', label: 'Los despertó mediante ritual' },
      { targetId: 'pablo', label: 'Mataron al capitán Pablo' },
      { targetId: 'coscu-momo', label: 'Emboscados en las cuevas' },
      { targetId: 'pyra', label: 'Su magia era el ingrediente final' }
    ]
  },
  {
    id: 'dios-de-la-muerte',
    name: 'El Dios de la Muerte',
    title: 'Señor de las Salas de Invocación',
    group: 'deity',
    race: 'Deidad Primordial',
    roleClass: 'Dios Oscuro',
    status: 'immortal',
    statusLabel: 'Entidad Activa',
    image: '/assets/lore/26_dios_de_la_muerte.webp',
    accentHex: '#be123c',
    mood: 'abyss',
    quote: 'odacobin anseb',
    shortSummary: 'Deidad opuesta a Maro a la que sirven Velyra y Sieghart; desciende envuelto en llamas ante quien pronuncie "odacobin anseb".',
    fullStory: [
      'Contraparte oscura del dios Maro, el Dios de la Muerte se manifiesta como una figura pálida y agrietada flotando entre maderas en llamas cada vez que alguien pronuncia las palabras mágicas de invocación "odacobin anseb" —un secreto conocido únicamente por sus subordinados Sieghart y Velyra.',
      'Sus Salas de Invocación, marcadas por pentagramas de sangre y cráneos colosales, aparecieron en tres sitios ominosos: la Isla del Gordo H, el castillo de Arlot en WinterFlame, y el sótano del "Travesti Rabioso" donde Chiflo y Velyra realizan sacrificios en su nombre.'
    ],
    highlights: [
      'Invocado mediante las palabras secretas "odacobin anseb".',
      'Patrón oscuro de Sieghart y Velyra.',
      'Tres Salas de Invocación conocidas: Isla del Gordo H, Arlot y Travesti Rabioso.'
    ],
    relations: [
      { targetId: 'velyra', label: 'Subordinado' },
      { targetId: 'sieghart', label: 'Subordinado' },
      { targetId: 'arlot', label: 'Tenía una Sala de Invocación' }
    ]
  }
]

export const CHRONICLE_SESSIONS: ChronicleSession[] = [
  {
    id: 'sesion-01',
    number: 1,
    actNumber: 1,
    actTitle: 'Acto I · Pilotes y los Arrabales de Lafe',
    dateLabel: 'Sesión 01 · El Comienzo',
    title: 'Las Desapariciones de Lafe',
    subtitle: 'Un encargo discreto en el Gigante Dormido, un viejo conocido entre golpes, una revelación inesperada para Chiflo y las prisiones subterráneas de Mirno.',
    coverImage: '/assets/lore/sessions/s01/cover_official.jpg',
    status: 'complete',
    mood: 'tavern',
    summary: 'El Rey Bennardi recurre a Pablo en el Gigante Dormido para reunir en secreto al grupo y resolver la desaparición de jóvenes en Lafe, culminando en el enfrentamiento subterráneo contra el alquimista Mirno y su ejército de zombies.',
    beats: [
      {
        id: 's1-b1',
        eyebrow: 'Sesión 01 · Escena I',
        title: 'Reunión en el Gigante Dormido',
        narrative: [
          'En el reino de Pilotes, el rey Bennardi enfrentaba un problema delicado: en las afueras de la ciudad, especialmente en la zona más pobre conocida como Lafe, estaban desapareciendo jóvenes sin explicación alguna. Aunque el rey parecía tener alguna sospecha sobre lo que podía estar ocurriendo, decidió no involucrarse directamente: el asunto era demasiado sensible en términos políticos y temía comprometer al reino si actuaba abiertamente.',
          'Por eso recurrió a un método más discreto, pidiendo a distintas personas de confianza que aportaran a alguien capaz de investigar sin vincular oficialmente a la corona. El punto de reunión fue la taberna del Gigante Dormido, donde los esperaba Pablo, conocido del rey, encargado de reunir al grupo y guiarlos hacia su misión.',
          'Allí coincidieron quienes terminarían convirtiéndose en los protagonistas de esta historia: Olivar, Chiflo, Velyra, Eternicus, Tommy, Timor y Sieghart. No todos llegaban por el mismo camino: solo Tommy, Velyra y Timor tenían una conexión real con los contactos del rey, mientras que Chiflo, Olivar, Eternicus y Sieghart habían aparecido en la taberna casi por casualidad —aunque el destino, o algo más, terminó uniéndolos al resto.'
        ],
        image: '/assets/lore/15_pablo.webp',
        imageCaption: 'Pablo en la taberna del Gigante Dormido, encargado de reunir al grupo y encomendarles la investigación en Lafe.',
        mood: 'tavern',
        featuredEntityIds: ['pablo', 'rey-bennardi', 'tommy', 'velyra', 'timor', 'chiflo', 'olivar', 'eternicus', 'sieghart'],
        locationName: 'Taberna del Gigante Dormido · Pilotes'
      },
      {
        id: 's1-b2',
        eyebrow: 'Sesión 01 · Escena II',
        title: 'Carlitos y El Travesti Rabioso',
        narrative: [
          'El grupo partió hacia la zona pobre de la ciudad. Al llegar a la entrada de Lafe, del lado del barrio, se encontraron con un hombre que vendía medias. Intentaron sacarle información sobre lo que estaba ocurriendo, pero fue claro: solo hablaría si le compraban mercadería.',
          'La situación no tardó en tensarse. Sieghart, impaciente, lo tomó del cuello y lo arrastró hacia una antigua taberna cerrada y clausurada de Lafe, conocida como El Travesti Rabioso. Allí, entre amenazas y algunos golpes, intentaron obligarlo a hablar.',
          'En ese momento, Chiflo lo reconoció: se trataba de Carlitos, un viejo conocido con quien había compartido tragos en ese mismo lugar años atrás. Gracias a eso, Carlitos cedió… aunque molesto por el maltrato, exigió que le compraran las medias a un precio aún más caro. Quien terminó pagando fue Olivar —el que menos dinero tenía—, entregando todas sus monedas de plata para destrabar la pista.'
        ],
        image: '/assets/lore/sessions/s01/travesti_rabioso.jpg',
        imageCaption: 'Interior de la clausurada taberna El Travesti Rabioso en Lafe, donde Sieghart arrastró a Carlitos y Chiflo lo reconoció.',
        mood: 'tavern',
        featuredEntityIds: ['chiflo', 'sieghart', 'olivar'],
        locationName: 'El Travesti Rabioso (clausurada) · Lafe'
      },
      {
        id: 's1-b3',
        eyebrow: 'Sesión 01 · Escena III',
        title: 'Un Hijo Desaparecido y la Cueva bajo Lafe',
        narrative: [
          'La información de Carlitos los llevó hasta una mujer de Lafe que sabía más sobre las desapariciones. Sin embargo, al dar con ella, la misión se volvió inesperadamente personal: años atrás había tenido una relación con Chiflo, y allí mismo le reveló la existencia de un hijo adolescente del que él no sabía nada, Lucas, uno de los jóvenes desaparecidos.',
          'Desesperada, la mujer les suplicó ayuda para encontrarlo. Siguiendo su pista, el grupo descubrió la boca oculta de una cueva que descendía hacia una red de pasillos y túneles subterráneos debajo de Lafe.'
        ],
        image: '/assets/lore/sessions/s01/cueva_lafe.jpg',
        imageCaption: 'La entrada rocosa y los túneles húmedos que se extienden bajo los arrabales de Lafe hacia las cárceles ocultas.',
        mood: 'abyss',
        featuredEntityIds: ['chiflo'],
        locationName: 'Cueva y Túneles · Bajo Lafe'
      },
      {
        id: 's1-b4',
        eyebrow: 'Sesión 01 · Escena IV',
        title: 'Las Cárceles Subterráneas y los Zombies',
        narrative: [
          'Esa nueva pista guio al grupo hasta la entrada de una cueva. Al internarse en la oscuridad, descubrieron una red de pasillos subterráneos que se extendían por debajo de Lafe.',
          'Al final de los túneles dieron con unas cárceles ocultas donde descansaba la terrible verdad: el lugar estaba repleto de zombies avanzando entre los barrotes y las antorchas.'
        ],
        image: '/assets/lore/sessions/s01/zombies.webp',
        imageCaption: 'Los jóvenes convertidos en zombies avanzando por los corredores de las cárceles subterráneas bajo Lafe.',
        mood: 'abyss',
        featuredEntityIds: ['olivar', 'timor', 'tommy', 'eternicus', 'sieghart', 'velyra', 'chiflo'],
        locationName: 'Prisiones Subterráneas · Bajo Lafe'
      },
      {
        id: 's1-b5',
        eyebrow: 'Sesión 01 · Escena V',
        title: 'Mirno, el Alquimista',
        narrative: [
          'Detrás de los barrotes y de aquella pesadilla se ocultaba un hombre enmascarado que actuaba como una especie de alquimista: Mirno.',
          'Pronto comprendieron lo que estaba ocurriendo: raptaba jóvenes de Lafe y, mediante extrañas pociones, los convertía en zombies para formar su propio ejército. El grupo no llegó a descubrir con certeza para qué quería reunirlo, pero ya no quedaban dudas de que él estaba detrás de las desapariciones.'
        ],
        image: '/assets/lore/sessions/s01/mirno.webp',
        imageFit: 'contain',
        imageCaption: 'Mirno, el enigmático alquimista detrás del secuestro y zombificación de los jóvenes de Lafe.',
        mood: 'abyss',
        featuredEntityIds: ['mirno', 'velyra', 'sieghart'],
        locationName: 'Laboratorio Subterráneo · Bajo Lafe'
      },
      {
        id: 's1-b6',
        eyebrow: 'Sesión 01 · Escena VI',
        title: 'La Transformación Monstruosa',
        narrative: [
          'El combate se desató en las prisiones subterráneas. Los aventureros se abrieron paso frente a los zombies y, tras imponerse sobre la horda, lograron acorralar al alquimista.',
          'Sin embargo, antes de caer, Mirno bebió una poción distinta a todas las demás y sufrió una transformación monstruosa: su cuerpo mutó en una criatura aberrante, mucho más veloz y mucho más fuerte. La pelea se volvió brutalmente peligrosa, pero aun con dificultades El Equipo Creativo logró vencerlo.'
        ],
        image: '/assets/lore/sessions/s01/mirno_convertido.webp',
        imageFit: 'contain',
        imageCaption: 'Mirno tras beber su brebaje mutagénico, desatando una fuerza y velocidad monstruosas.',
        mood: 'abyss',
        featuredEntityIds: ['mirno', 'olivar', 'eternicus', 'timor', 'tommy'],
        locationName: 'Prisiones Subterráneas · Combate Final'
      },
      {
        id: 's1-b7',
        eyebrow: 'Sesión 01 · Epílogo',
        title: 'La Poción Verde y el Regreso',
        narrative: [
          'Tras la batalla, el grupo recogió una prueba inquietante de lo ocurrido: un frasco con una poción verde llena de grumos negros, que sospecharon podía ser una de las sustancias utilizadas para convertir personas en zombies, aunque sin certeza absoluta.',
          'Con la misión cumplida por el momento —y con muchas más preguntas que respuestas—, los aventureros abandonaron los túneles y regresaron al Gigante Dormido donde los esperaba Pablo, listos para contarle lo sucedido, mostrar sus hallazgos y descubrir cuál sería el siguiente paso.'
        ],
        image: '/assets/lore/sessions/s01/pocion_verde_gigante_dormido.jpg',
        imageCaption: 'El frasco con la poción verde y sus densos grumos negros reposando sobre una mesa del Gigante Dormido bajo la lluvia.',
        mood: 'tavern',
        featuredEntityIds: ['pablo', 'velyra', 'chiflo', 'olivar'],
        locationName: 'Taberna del Gigante Dormido · Pilotes'
      }
    ]
  }
]

export const CHRONICLE_PLACES: ChroniclePlace[] = [
  {
    id: 'pilotes',
    name: 'Ciudad de Pilotes',
    region: 'Reino de Pilotes',
    image: '/assets/maps/pilotes_world_map.jpg',
    mood: 'prologue',
    description: 'Capital amurallada gobernada por el Rey Bennardi. Abarca los distritos poblados de Palermo y Opus, el Coliseo, el Gigante Dormido, el Travesti Rabioso, los 5 decks del Puerto y los arrabales de Lafe.',
    keyFacts: [
      'Palermo y Opus son los núcleos urbanos más poblados.',
      'El Puerto posee 5 decks; el Deck 2 explotó en el rescate de la madre de Ulga.',
      'Lafe es la peor zona de la ciudad, hogar original de Tommy Vercetti.',
      'El Equipo Creativo atacó el Puesto de Avanzada Oeste antes de zarpar.'
    ],
    relatedEntityIds: ['rey-bennardi', 'princesa-bennardi', 'pablo', 'erika', 'lazuli-grenval', 'luckra']
  },
  {
    id: 'reino-duende',
    name: 'Reino Duende',
    region: 'Bosques Cercanos',
    image: '/assets/lore/11_reino_enano.webp',
    mood: 'tavern',
    description: 'Fuerte circular con empalizada de madera oculto entre pinos y neblina, habitado exclusivamente por duendes bajo el mando del Rey Pacheco.',
    keyFacts: [
      'Gobernado por el Rey Pacheco por ser el duende más alto.',
      'Solo el rey y Luis (el duende extrañamente inteligente) pueden tener crías.',
      'Protegido por el escuadrón de élite Rojo, Amarillo, Azul y Verde.'
    ],
    relatedEntityIds: ['rey-pacheco', 'elite-pacheco']
  },
  {
    id: 'reino-enano',
    name: 'Reino Enano de las Montañas Heladas',
    region: 'Cordillera Norte',
    image: '/assets/lore/18_reino_enano.webp',
    mood: 'frost',
    description: 'Imponente fortaleza de piedra azotada por ventiscas perpetuas, hogar de los enanos del Rey Milei, su ejército y la estatua en homenaje al capitán Pablo.',
    keyFacts: [
      'Defendido por el Capitán Scaloni y el Sargento Giménez ("La Mona").',
      'Sus cuevas fueron escenario de las muertes de Coscu, Momo y Pablo.',
      'Allí trabajaba Marnie, novia de Velyra.'
    ],
    relatedEntityIds: ['rey-milei', 'capitan-scaloni', 'sargento-gimenez', 'marnie', 'coscu-momo', 'pablo']
  },
  {
    id: 'puente-gris',
    name: 'Puente Gris y La Institución',
    region: 'Oeste de Pilotes',
    image: '/assets/lore/30_puente_gris.webp',
    mood: 'ash',
    description: 'Pueblo más cercano al oeste de Pilotes, permanentemente sepultado bajo ceniza gris del volcán vecino. Alberga el único centro mental de estas tierras y el escondite de la Espada Arcoíris.',
    keyFacts: [
      'Sus casas poseen techos muy empinados para que la ceniza no las aplaste.',
      'Cacho Hagrim escondió aquí la Espada Arcoíris tras la Gran Guerra.',
      'La Institución nació hace menos de un siglo para alojar a los sobrevivientes enloquecidos del Valle.'
    ],
    relatedEntityIds: ['pelotas-willson', 'luckra']
  },
  {
    id: 'valle-serpiente',
    name: 'El Valle de la Serpiente',
    region: 'Frontera de Puente Gris',
    image: '/assets/lore/33_cola_de_la_serpiente.webp',
    mood: 'ash',
    description: 'Dos cordilleras paralelas en zig-zag que se unen en dos cuevas semejantes a los ojos de una serpiente. Durante 80–100 años atrajo aventureros que hoy conforman un ejército de esqueletos contenido por un muro.',
    keyFacts: [
      'Hace 80–100 años comenzaron a oírse ruidos desde sus cuevas.',
      'Los aventureros caídos forman hoy un vasto ejército no-muerto.',
      'Un muro de piedra y madera tapa la entrada para proteger Puente Gris.'
    ],
    relatedEntityIds: ['pelotas-willson', 'dios-de-la-muerte']
  }
]
