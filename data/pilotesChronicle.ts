import type {
  ChronicleEntity,
  ChroniclePlace,
  ChronicleSession
} from '~/types/chronicle'

export const CHRONICLE_ENTITIES: ChronicleEntity[] = [
  // =========================================================
  // EL EQUIPO CREATIVO (PJs)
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
    shortSummary: 'Tiefling subordinado del Dios de la Muerte que domina el poder de la leche mientras estudia la sangre negra, acompañado por el espíritu de un niño llamado Loan; derrotó a la falsa señora de la cabaña.',
    fullStory: [
      'Velyra Willson es un mago lácteo tiefling ligado al Dios de la Muerte, de quien guarda —junto a Sieghart— las palabras prohibidas de invocación: "odacobin anseb". De mirada cansada y presencia sombría, lleva colgado un medallón naranja brillante donde habita Loan, un espíritu infantil que lo acompaña en su camino.',
      'Reclutado en los orígenes de El Equipo Creativo para hacer los trabajos sucios del Reino de Pilotes, combatió bajo Lafe contra los zombies y el alquimista Mirno y sobrevivió a la sangrienta audiencia ante el Rey Bennardi antes de sumarse a la rebelión.',
      'En el bosque del este formó dupla improvisada con Chiflo para saquear la cabaña del claro (Sesión 2). Cuando la supuesta señora se acercó a su entrepierna en la cama, Velyra sintió un peligro repentino y le dio un rodillazo instintivo que reveló su forma de gran araña monstruosa: la derrotó combinando fuerza física y magia láctea, abriéndole un gran agujero en el pecho, y antes de dejar la cueva en llamas la descuartizó y guardó sus partes (Sesión 3).'
    ],
    highlights: [
      'Domina la Magia Láctea y está aprendiendo el poder de la Sangre Negra.',
      'Conoce la invocación secreta del Dios de la Muerte ("odacobin anseb").',
      'Derrotó a la araña monstruosa de la cabaña con fuerza física y magia láctea (Sesión 3).',
      'Descuartizó a la araña que había sido la señora y guardó sus partes antes de retirarse.'
    ],
    relations: [
      { targetId: 'dios-de-la-muerte', label: 'Subordinado' },
      { targetId: 'sieghart', label: 'Hermano de culto' },
      { targetId: 'chiflo', label: 'Cómplice en la cabaña del bosque' },
      { targetId: 'senora-cabana', label: 'La derrotó y guardó sus partes' }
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
      'Al despertar era ya un esqueleto solitario vagando por el bosque. Hoy sirve al Dios de la Muerte con un dominio aterrador sobre los huesos —invocando cuervos esqueléticos, ratas y hasta un clon de sí mismo—. Se unió a El Equipo Creativo desde el Gigante Dormido, arrastró a Carlitos del cuello en El Travesti Rabioso para sacarle información sobre Lafe y combatió junto al grupo desde las prisiones de Mirno hasta la cueva de las arañas.'
    ],
    highlights: [
      'Sobrevivió a la hoguera renaciendo como no-muerto tras recitar el libro prohibido.',
      'Sus invocaciones incluyen cuervos de hueso, ratas esqueléticas y un clon propio.',
      'Comparte con Velyra el secreto de "odacobin anseb".',
      'Arrastró a Carlitos dentro de la clausurada taberna El Travesti Rabioso en la Sesión 1.'
    ],
    relations: [
      { targetId: 'dios-de-la-muerte', label: 'Subordinado' },
      { targetId: 'velyra', label: 'Hermano de culto' },
      { targetId: 'carlitos', label: 'Lo interrogó a la fuerza en Lafe' }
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
    signaturePowers: ['Rezos Sagrados de Maro', 'Escudo y Mazo de Paladín', 'Lengua Dracónica'],
    shortSummary: 'Joven nacido del dragón que rechazó el imperio comercial de su padre para vestir la armadura de la Iglesia de Maro y recorrer el mundo.',
    fullStory: [
      'Timor es un joven dracónido llegado desde tierras lejanas. Hijo de un poderoso y adinerado comerciante que transporta mercaderías por todo el mundo, rompió relaciones con su padre por no tener aptitud ni interés en el negocio familiar.',
      'En busca de un propósito propio, ingresó como paladín a la Iglesia del Dios Maro —la deidad "buena" contrapuesta al Dios de la Muerte—, lo que le abrió las puertas del mundo. Al llegar a Pilotes, fue recibido por su amigo Faendal, quien lo condujo a la taberna "Gigante Dormido" de Pablo.',
      'En la Sesión 1 descendió con el grupo a las cárceles subterráneas bajo Lafe contra Mirno. Durante la Sesión 2 fue convocado por un mensajero de la Iglesia de Maro antes de la audiencia con Bennardi, y ya en el bosque del este resultó clave al descubrir que el Coco hablaba dracónico, mediando el diálogo que selló la paz con el Rey Pacheco antes de bajar con el resto a la cueva de las arañas.'
    ],
    highlights: [
      'Paladín de la Iglesia de Maro, contrapeso moral entre dos siervos de la Muerte.',
      'Llegó a Pilotes guiado por su amigo Faendal hacia el "Gigante Dormido".',
      'En la Sesión 2 fue convocado por un mensajero de la Iglesia de Maro y luego negoció en dracónico con el Coco.',
      'Participó en la expedición subterránea y el combate en la cueva de las arañas (Sesión 3).'
    ],
    relations: [
      { targetId: 'pablo', label: 'Anfitrión en el Gigante Dormido' },
      { targetId: 'el-coco', label: 'Dialogó con él en dracónico' },
      { targetId: 'rey-pacheco', label: 'Mediador de la alianza rebelde' }
    ],
    characterSheetMatch: 'timor'
  },
  {
    id: 'olivar',
    name: 'Olivar',
    title: 'El Guerrero del Pacto con Milo',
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
    deityOrPatron: 'Pacto con Milo (alma del asesino de sus padres)',
    signaturePowers: ['Doble filo aserrado', 'Pacto con Milo', 'Agilidad y resistencia', 'Código moral estricto'],
    shortSummary: 'Joven ex-campesino forjado como mercenario tras la muerte de sus padres; se rige por un código moral estricto, combate en pacto con Milo —el alma perdonada del asesino de su familia— y lucha hoy por el triunfo de la rebelión.',
    fullStory: [
      'Olivar es un joven de físico resistente y ágil, moldeado primero por el trabajo duro en el campo y luego por el combate. No es una persona naturalmente sociable ni acostumbrada a las sutilezas del trato con la gente, pero hace un esfuerzo constante por adaptarse y mejorar en ese aspecto. Se rige por un código moral estricto: siempre intenta hacer lo que considera correcto, incluso cuando eso implica tomar decisiones difíciles o asumir costos personales altos.',
      'Su historia comenzó lejos de las armas, dedicado por completo a la vida en el campo. Todo cambió cuando un asesino irrumpió en su hogar, mató a sus padres y murió en el intento de acabar también con él. Tras perderlo todo, se vio obligado a reinventarse para sobrevivir: aprovechando su resistencia y agilidad empezó a tomar trabajos como mercenario, ganando destreza con la espada y curtiéndose en el oficio hasta recalar en el Gigante Dormido y sumarse a El Equipo Creativo.',
      'Como parte particular de su camino, mantiene una especie de pacto con Milo, el alma del asesino de sus padres: tras haberlo perdonado, Olivar acepta y aprovecha su ayuda durante las aventuras. En la Sesión 1 sacrificó todas sus monedas de plata para comprarle las medias a Carlitos y destrabar la investigación en Lafe; tras la brutal ejecución de Tommy en el castillo de Bennardi, encontró en la rebelión una causa propia y acompañó la campaña en el bosque del este hasta la cueva de las arañas.',
      'A pesar de su pasado y de los conflictos que enfrenta, su meta a futuro es sencilla: disfrutar de una ciudad viva y próspera, y seguir viajando para conocer el mundo.'
    ],
    highlights: [
      'Ex-campesino reconvertido en mercenario tras el asesinato de sus padres; físico resistente, ágil y código moral estricto.',
      'Mantiene un pacto con Milo, el alma del asesino de sus padres, a quien perdonó y cuya ayuda aprovecha en sus aventuras.',
      'Enfocado hoy en que la rebelión triunfe, con el deseo futuro de ver una ciudad viva y próspera y seguir conociendo el mundo.',
      'En la Sesión 1 asumió el costo entregando todas sus monedas de plata para pagarle las medias a Carlitos y destrabar la pista.'
    ],
    relations: [
      { targetId: 'pablo', label: 'Anfitrión y líder rebelde' },
      { targetId: 'princesa-bennardi', label: 'Aliada en la rebelión' },
      { targetId: 'carlitos', label: 'Le vació los bolsillos por unas medias' }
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
    signaturePowers: ['Pistolas y armas blancas', 'Robo y sigilo', 'Labia callejera'],
    shortSummary: 'Gnomo cervecero, putañero y buscado bajo el apodo "Malaspulgas"; domina armas de fuego, robos y labia rápida, y descubrió en Lafe que tiene un hijo desaparecido llamado Lucas.',
    fullStory: [
      'Con su propio cartel de "WANTED — MALASPULGAS" colgado a sus espaldas mientras brinda con cerveza, Chiflo es la encarnación del caos callejero dentro de El Equipo Creativo. Borracho, putañero y dueño de una lengua rápida, pelea combinando armas blancas de alcance con pistolas.',
      'Llegó al "Gigante Dormido" casi por casualidad, pero en la primera sesión su pasado en Lafe salió a la luz de golpe: primero reconoció a su viejo compañero de tragos Carlitos dentro de la clausurada taberna "El Travesti Rabioso", y luego una mujer de Lafe con quien había tenido una relación años atrás le reveló que tienen un hijo adolescente llamado Lucas, desaparecido entre las víctimas del alquimista Mirno.',
      'En la Sesión 2 pagó caro la delación de Carlitos perdiendo un dedo ante el Rey Bennardi, aunque luego resultó clave para sellar la paz entre el Rey Pacheco y el Coco prometiéndole una corona real. De vuelta en la cabaña del bosque (Sesión 3), solo encontró vestidos verdes idénticos y un rincón de telarañas en la cocina antes de descubrir junto a Velyra el pasaje subterráneo hacia el nido de las arañas.'
    ],
    highlights: [
      'Buscado en carteles como "Malaspulgas".',
      'Descubrió en la Sesión 1 que tiene un hijo adolescente llamado Lucas, desaparecido en Lafe.',
      'Perdió un dedo en la sala del trono del Rey Bennardi (Sesión 2) y selló la paz entre el Rey Pacheco y el Coco.',
      'Halló los vestidos verdes idénticos y las telarañas que ocultaban el pasaje bajo la cocina de la cabaña (Sesión 3).'
    ],
    relations: [
      { targetId: 'velyra', label: 'Cómplice en la cabaña del bosque' },
      { targetId: 'carlitos', label: 'Viejo conocido que lo delató' },
      { targetId: 'rey-pacheco', label: 'Le prometió fabricar una corona real' },
      { targetId: 'rey-bennardi', label: 'Le mandó cortar un dedo' }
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
    statusLabel: 'En las Montañas Nevadas',
    image: '/assets/lore/24_pyra_winterflame.webp',
    accentHex: '#f97316',
    secondaryHex: '#38bdf8',
    mood: 'frost',
    signaturePowers: ['Fuego y Hielo ancestral', 'Entrenando Rayo y Agua', 'Linaje WinterFlame'],
    quote: 'Sobreviví en la nieve para volver por la cabeza de Arlot.',
    shortSummary: 'Única heredera legítima del clan WinterFlame; escapó a los 15 años de una condena injusta tramada por su tío Arlot y sobrevive en las montañas nevadas perfeccionando su magia elemental.',
    fullStory: [
      'Pyra es la única heredera del Clan WinterFlame, la rama principal nacida de la unión entre los Winter (hielo) y los Flame (fuego). Cuando su ciudad se fracturó entre ambos bandos, solo la línea WinterFlame conservó el poder capaz de enfrentar a los Grutas.',
      'A los 15 años presenció en primera persona cómo su tío Arlot asesinaba a su padre para absorber sus poderes. Arlot la inculpó ante el pueblo; siendo solo una niña, todos le creyeron a él y la condenaron a pena de muerte. Pyra logró escapar antes de la ejecución y sobrevivió sola en las montañas nevadas.',
      'Emocional, bromista y voraz por aprender —llegando a descubrir que también puede canalizar rayo y agua—, aguarda su momento para ajustar cuentas con su tío usurpador.'
    ],
    highlights: [
      'Única heredera del poder ancestral WinterFlame (Hielo y Fuego).',
      'Está entrenando el dominio de dos elementos nuevos: Rayo y Agua.',
      'Sobrevivió sola en las montañas nevadas tras escapar de la condena impuesta por su tío Arlot.'
    ],
    relations: [
      { targetId: 'arlot', label: 'Tío traidor · Usurpador de WinterFlame' },
      { targetId: 'grutas', label: 'Su linaje mágico es clave contra ellos' }
    ],
    characterSheetMatch: 'pyra'
  },
  {
    id: 'eternicus',
    name: 'Eternicus Quispe',
    title: 'Guerrero de la Armadura Abisal',
    group: 'party',
    isPartyMember: true,
    race: 'Aparentemente Humano',
    roleClass: 'Guerrero de Armadura Abisal',
    status: 'active',
    statusLabel: 'Activo',
    image: '/assets/lore/05_eternicus.webp',
    accentHex: '#7c3aed',
    secondaryHex: '#c084fc',
    mood: 'abyss',
    signaturePowers: ['Espadón púrpura', 'Armadura Abisal', 'Presencia y Aura Violeta'],
    shortSummary: 'Enigmático caballero cubierto por una armadura negra surcada por venas violetas; combate junto a El Equipo Creativo desde el Gigante Dormido y asestó el golpe final a la araña gigante del nido subterráneo.',
    fullStory: [
      'Oculto de pies a cabeza tras una imponente armadura negra surcada por venas de energía violeta, Eternicus Quispe —aparentemente humano bajo el yelmo— es uno de los pilares combativos de El Equipo Creativo desde la reunión inicial en la taberna del Gigante Dormido.',
      'Combatió junto al grupo en las cárceles subterráneas de Lafe contra los zombies y el alquimista Mirno (Sesión 1), sobrevivió a la brutal audiencia del Rey Bennardi y marchó con sus compañeros al bosque del este y al fuerte del Rey Pacheco (Sesión 2).',
      'En la Sesión 3 descendió por la trampilla bajo la cabaña hasta la gran cueva plagada de huevos y, tras un combate feroz contra la araña gigantesca, asestó el golpe final en un momento imponente, cargado de presencia y aura, asegurando la victoria del grupo.'
    ],
    highlights: [
      'Miembro original de El Equipo Creativo desde la reunión en el Gigante Dormido (Sesión 1).',
      'Combatió contra los zombies y el alquimista Mirno bajo Lafe y marchó al bosque del este.',
      'Asestó el golpe final a la araña gigantesca del nido subterráneo, rodeado de aura (Sesión 3).'
    ],
    relations: [
      { targetId: 'arana-gigante', label: 'Le asestó el golpe final' },
      { targetId: 'pablo', label: 'Reclutado en el Gigante Dormido' },
      { targetId: 'rey-bennardi', label: 'Enemigo de la rebelión' }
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
    shortSummary: 'Arquero oriundo del barrio más duro de Pilotes, Lafe; en la Sesión 2 fue obligado a beber la poción zombi y asesinado por el Rey Bennardi con una enorme maza.',
    fullStory: [
      'Nacido y curtido en Lafe —la zona más marginal y peligrosa de Pilotes—, Tommy Vercetti fue el arquero original de El Equipo Creativo, capaz de tensar flechas imbuidas de energía espectral celeste.',
      'Su paso por la campaña fue breve pero imborrable: tras insultar al Rey Bennardi en la sala del trono durante la segunda sesión, los guardias lo sujetaron y lo obligaron a beber la poción verde recogida en Lafe. Convertido en un zombi feroz, Bennardi tomó la maza de un soldado y de un golpe a dos manos le destrozó la cabeza contra la mesa.',
      'Pese a su muerte, la reacción mágica de la corona del rey no se apagó, confirmando a la rebelión que el verdadero heredero al trono seguía entre los sobrevivientes.'
    ],
    highlights: [
      'Oriundo de Lafe, el peor rincón de Pilotes.',
      'En la Sesión 2 fue forzado a beber la poción verde y ejecutado de un mazazo por el Rey Bennardi.',
      'Su muerte dejó una deuda de sangre que empujó definitivamente al grupo a la rebelión.'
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
    status: 'active',
    statusLabel: 'Activo · Pilotes',
    image: '/assets/lore/15_pablo.webp',
    accentHex: '#d97706',
    mood: 'tavern',
    shortSummary: 'Dueño de la taberna "Gigante Dormido", hábil capitán de navío y líder práctico de la rebelión clandestina contra el Rey Bennardi.',
    fullStory: [
      'Dueño de la taberna "Gigante Dormido" —el primer refugio de El Equipo Creativo, ubicado entre Palermo y Opus— y un capitán de navío extraordinariamente habilidoso, Pablo fue quien recibió a Timor por recomendación de Faendal y quien transmitió al grupo su primera misión en nombre de la corona.',
      'En secreto, Pablo es prácticamente el Jefe de la Rebelión contra la tiranía del Rey Bennardi: tiene la última palabra a la hora de actuar, liderando el movimiento junto a su gran amiga la Princesa Bennardi y el Archimago. Además, junto a su hermana crio a su sobrina Erika después de que el padre de ella la abandonara.',
      'En la Sesión 2 acompañó a los aventureros en la carreta número 15 hasta el castillo real y, tras la brutal ejecución de Tommy, respaldó junto a la Princesa la incorporación oficial de El Equipo Creativo a la rebelión.'
    ],
    highlights: [
      'Dueño de la taberna "Gigante Dormido" y Jefe de la Rebelión.',
      'Tío y figura paterna de Erika.',
      'Reunió a El Equipo Creativo en la Sesión 1 y los sumó a la rebelión tras la muerte de Tommy (Sesión 2).'
    ],
    relations: [
      { targetId: 'princesa-bennardi', label: 'Amiga y co-líder rebelde' },
      { targetId: 'archimago', label: 'Co-líder de la rebelión' },
      { targetId: 'erika', label: 'Sobrina' },
      { targetId: 'olivar', label: 'Aliado de confianza' }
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
      'Unida por una profunda amistad con Pablo y criada muy cerca del Archimago (a quien considera prácticamente su tío), comenzó entre conversaciones con Pablo a articular la rebelión contra la corona, conformando junto a ellos la cúpula clandestina de Pilotes.',
      'En la Sesión 2 se presentó encapuchada en el Gigante Dormido para reclutar al Equipo Creativo y revelar el hallazgo del Archimago: la corona del rey había reaccionado mágicamente al ingresar ellos a la sala del trono, demostrando que uno de los sobrevivientes es heredero legítimo al trono.'
    ],
    highlights: [
      'Co-líder de la rebelión contra su propio padre.',
      'Reclutó al Equipo Creativo encapuchada en el Gigante Dormido tras la muerte de Tommy.',
      'Reveló que la corona del rey reaccionó ante un heredero legítimo dentro del grupo.',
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
      'Humano y figura casi paternal para la elfa Princesa Bennardi, El Archimago conforma junto a ella y al capitán Pablo la cúpula que dirige la rebelión para poner fin al reinado del Rey Bennardi.',
      'Sentado a la izquierda del trono en la Sesión 2, utilizó su magia para acercar la poción verde al rey y advirtió el fenómeno que lo cambió todo: la corona reaccionó mágicamente ante el Equipo Creativo —y no dejó de hacerlo tras la muerte de Tommy—, delatando a un heredero legítimo entre los sobrevivientes.'
    ],
    highlights: [
      'Considerado prácticamente un tío por la Princesa Bennardi.',
      'Detectó que la corona del rey reaccionó mágicamente ante El Equipo Creativo.',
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
    shortSummary: 'El empresario más exitoso de Pilotes —y quizás del continente—, innovador de artefactos comerciales impulsados por fuego que comercializa con distintos reinos.',
    fullStory: [
      'Humano de alrededor de cincuenta años, Lazuli Grenval es el magnate más exitoso de Pilotes y posiblemente de todo el continente. Canaliza su dominio del fuego para fabricar innovaciones comerciales y domésticas: hornos, balanzas comerciales reguladas por llama y velas de duraciones calibradas que vende a todos los reinos, incluidos los enanos.'
    ],
    highlights: [
      'Magnate continental de artefactos mágicos de fuego.',
      'Comercia con distintos reinos, incluido el Reino Enano.'
    ],
    relations: [
      { targetId: 'rey-milei', label: 'Comercia con el Reino Enano' }
    ]
  },
  {
    id: 'erika',
    name: 'Erika',
    title: 'Sobrina del Capitán Pablo',
    group: 'rebellion',
    race: 'Humana',
    roleClass: 'Entorno del Gigante Dormido',
    status: 'active',
    statusLabel: 'Activa en Pilotes',
    image: '/assets/lore/29_sobrina_de_pablo.webp',
    accentHex: '#fbbf24',
    mood: 'tavern',
    shortSummary: 'Sobrina de Pablo, criada en Pilotes por su madre y su tío; ruda por fuera pero profundamente leal y protectora con su familia.',
    fullStory: [
      'Ruda por fuera pero profundamente sensible cuando se trata de su familia, Erika creció en Pilotes al cuidado de su madre y de su tío Pablo luego de que su padre la abandonara.'
    ],
    highlights: [
      'Sobrina de Pablo, dueño del "Gigante Dormido".',
      'Criada en Pilotes por su madre y su tío.'
    ],
    relations: [
      { targetId: 'pablo', label: 'Tío y figura paterna' }
    ]
  },
  {
    id: 'ulga',
    name: 'Ulga',
    title: 'La Niña Orca del Puerto',
    group: 'ally',
    race: 'Orca (niña)',
    roleClass: 'Habitante del Puerto',
    status: 'active',
    statusLabel: 'Puerto de Pilotes',
    image: '/assets/lore/07_ugula.webp',
    accentHex: '#4ade80',
    mood: 'abyss',
    shortSummary: 'Pequeña niña orca que vive junto a su madre en los callejones húmedos cercanos a los muelles del Puerto de Pilotes.',
    fullStory: [
      'Entre la lluvia y el bullicio de los callejones bajos cercanos a los cinco decks del Puerto de Pilotes vive la pequeña orca Ulga, acostumbrada a sobrevivir en una de las zonas más duras de la ciudad.'
    ],
    highlights: [
      'Niña orca oriunda del Puerto de Pilotes.'
    ],
    relations: []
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
    shortSummary: 'Brillantísimo maestro herrero enano e hijo del fallecido Cacho Hagrim, antiguo herrero personal del Rey Treglia y guardián del secreto de la Espada Arcoíris.',
    fullStory: [
      'Herrero enano de sonrisa franca y talento excepcional, LuckRa es reconocido por la precisión de sus armas y piezas de forja.',
      'Su historia guarda uno de los mayores secretos del reino: su fallecido padre, Cacho Hagrim, era el herrero personal y gran amigo del Rey Treglia (el monarca anterior, caído en la Gran Guerra portando la Espada Arcoíris). Por motivos aún misteriosos, Cacho tomó la espada tras la guerra, huyó de Pilotes y la escondió en el remoto pueblo de Puente Gris.'
    ],
    highlights: [
      'Hijo de Cacho Hagrim, amigo y herrero del difunto Rey Treglia.',
      'Reconocido maestro armero enano.'
    ],
    relations: []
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
    shortSummary: 'Semi-elfo considerado sin discusión el mejor herrero que existe; hombre curtido que respeta la fuerza real por encima del oro.',
    fullStory: [
      'Reconocido sin discusión como el mejor herrero de todos, Leo es un semi-elfo curtido capaz de forjar obras maestras de guerra, famoso por respetar la fuerza real por encima del oro.'
    ],
    highlights: [
      'Considerado el mejor herrero de todos.'
    ],
    relations: []
  },
  {
    id: 'borin',
    name: 'Borin',
    alias: 'El Mago Enano',
    title: 'El Alquimista que Cree Ser Mago',
    group: 'ally',
    race: 'Enano',
    roleClass: 'Alquimista (convencido de ser Mago)',
    status: 'active',
    statusLabel: 'NPC · Tierras del Norte',
    image: '/assets/lore/28_borin.webp',
    accentHex: '#10b981',
    secondaryHex: '#a855f7',
    mood: 'frost',
    signaturePowers: ['Alquimia avanzada', 'Pociones y Runas'],
    shortSummary: 'NPC alquimista enano de gran corazón y pésimas habilidades sociales que atiende una tienda junto a su madre cerca de WinterFlame, convencido de ser un poderoso mago.',
    fullStory: [
      'Borin atiende una tienda junto a su madre en tierras cercanas a WinterFlame. Todos lo conocen como "El Mago Enano", y él mismo está totalmente convencido de sus artes arcanas —sin darse cuenta jamás de que en realidad es un brillante alquimista.',
      'Aunque sus habilidades sociales son desastrosas, es una excelente persona con un talento inusual para pociones y runas.'
    ],
    highlights: [
      'No sabe que es alquimista; jura ser un mago consumado.',
      'Atiende una tienda junto a su madre cerca de WinterFlame.'
    ],
    relations: []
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
    shortSummary: 'Rey del Reino Duende únicamente por ser el más alto de su especie; primer aliado oficial de la rebelión en la Sesión 2 tras resolver pacíficamente su disputa con el Coco.',
    fullStory: [
      'Pacheco gobierna el Reino Duende —un fuerte rústico de troncos oculto en el bosque al este de Pilotes— por la razón más simple e indiscutible de su cultura: es el duende más "alto". Aunque no destaca por su inteligencia ni por su talento estratégico, en la Sesión 2 se convirtió en el primer aliado oficial de la rebelión contra el Rey Bennardi.',
      'Para sellar la alianza pidió primero librarse de su mayor enemigo, el Coco. Sin embargo, al descubrirse que el conflicto se debía a que Pacheco usaba como corona una pulsera o collar mágico del antiguo maestro del Coco, Chiflo lo convenció de devolver la reliquia a cambio de fabricarle en el futuro una verdadera corona digna de un gran rey.',
      'En su reino rige además una ley estricta: solo el rey puede tener crías, por lo que casi toda la población son hijos de Pacheco, con la única excepción del estratega Luis, y sus súbditos son famosos por desplegar estruendosos conciertos de trompetas.'
    ],
    highlights: [
      'Primer aliado formal de la rebelión contra Bennardi (Sesión 2).',
      'Coronado rey simplemente por ser el duende más alto.',
      'Devolvió la reliquia del maestro del Coco tras la promesa de Chiflo de forjarle una corona real.',
      'Solo él y el estratega Luis pueden tener crías en el reino.'
    ],
    relations: [
      { targetId: 'elite-pacheco', label: 'Su guardia de élite' },
      { targetId: 'micho-tito', label: 'Exploradores de su reino' },
      { targetId: 'el-coco', label: 'Antiguo rival · Tregua sellada' },
      { targetId: 'chiflo', label: 'Le prometió fabricar una corona real' }
    ]
  },
  {
    id: 'micho-tito',
    name: 'Micho y Tito',
    title: 'Los Dos Duendes del Árbol',
    group: 'goblin_kingdom',
    race: 'Duendes',
    roleClass: 'Exploradores del Bosque',
    status: 'active',
    statusLabel: 'Activos · Reino Duende',
    image: '/assets/lore/sessions/s02/micho-tito.png',
    accentHex: '#84cc16',
    mood: 'tavern',
    shortSummary: 'Dos pequeños duendes poco brillantes pero aparentemente inofensivos que cayeron de un árbol al ser golpeado el tronco y guiaron al grupo hasta el fuerte del Rey Pacheco.',
    fullStory: [
      'Mientras El Equipo Creativo se internaba en el bosque del este buscando a los duendes en la Sesión 2, escuchó voces provenientes de la copa de un árbol. Al atacar el tronco, hicieron caer de golpe a Micho y Tito: dos duendes pequeños, sonrientes, armados con dagas rústicas y tan poco brillantes como inofensivos.',
      'Sin oponer verdadera resistencia, ambos terminaron conduciendo a los aventureros hasta el fuerte rústico de troncos gobernado por el Rey Pacheco, abriendo la puerta a la primera alianza de la rebelión.'
    ],
    highlights: [
      'Cayeron de un árbol del bosque del este cuando el grupo atacó el tronco.',
      'Guiaron a los aventureros hasta el fuerte de madera del Rey Pacheco.'
    ],
    relations: [
      { targetId: 'rey-pacheco', label: 'Súbditos de su fuerte' }
    ]
  },
  {
    id: 'el-coco',
    name: 'El Coco',
    title: 'La Bestia del Bosque del Este',
    group: 'goblin_kingdom',
    race: 'Bestia del Bosque (habla Dracónico)',
    roleClass: 'Guardián Errante',
    status: 'active',
    statusLabel: 'Aliado de la Rebelión',
    image: '/assets/lore/sessions/s02/coco.png',
    imageFit: 'contain',
    accentHex: '#b45309',
    mood: 'tavern',
    shortSummary: 'Enorme bestia armada con un garrote con púas que destrozó el muro del fuerte duende; habla dracónico, hizo las paces con Pacheco al recuperar la reliquia de su maestro y se unió a la rebelión.',
    fullStory: [
      'Considerado por el Rey Pacheco su mayor enemigo en el bosque del este, el Coco hizo temblar la tierra en la Sesión 2 derribando de un solo garrotazo una de las empalizadas del fuerte de madera.',
      'Cuando el enfrentamiento parecía inevitable, Timor advirtió que la imponente criatura hablaba en dracónico y logró entablar conversación con él. Así salió a la luz la verdadera causa de su furia: Pacheco llevaba puesta como corona una pulsera o collar mágico que había pertenecido al antiguo maestro o guía del Coco, desaparecido muchos años atrás, siendo el último recuerdo que le quedaba de él.',
      'Gracias a la mediación de Timor y al trato de Chiflo con Pacheco, el Coco hizo las paces con los duendes y, junto al propio Rey Pacheco, aceptó aliarse con la rebelión contra el Rey Bennardi.'
    ],
    highlights: [
      'Derribó la muralla de troncos del fuerte duende de un solo garrotazo.',
      'Habla dracónico, lo que permitió a Timor dialogar con él.',
      'Solo deseaba recuperar la pulsera o collar mágico de su antiguo maestro.',
      'Hizo las paces con los duendes y se sumó junto a Pacheco como aliado de la rebelión.'
    ],
    relations: [
      { targetId: 'rey-pacheco', label: 'Recuperó la reliquia que usaba como corona' },
      { targetId: 'timor', label: 'Dialogó con él en dracónico' },
      { targetId: 'chiflo', label: 'Negoció la devolución pacífica' }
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
    statusLabel: 'Soberano del Norte',
    image: '/assets/lore/20_rey_milei.webp',
    accentHex: '#3b82f6',
    mood: 'frost',
    shortSummary: 'Monarca del majestuoso castillo enano en las montañas nevadas del norte, enfrentado a la pesadilla ancestral de los Grutas.',
    fullStory: [
      'Desde su fortaleza de piedra enclavada en las ventiscas de las montañas heladas, el Rey Milei gobierna al pueblo enano portando un martillo runado de resplandor azul.',
      'Sobre su reino pesa la amenaza resurgida de los Grutas, bestias ancestrales que en el pasado casi extinguieron a los enanos.'
    ],
    highlights: [
      'Monarca del Reino Enano en la cordillera norte.',
      'Mantiene la defensa del norte frente a la amenaza de los Grutas.'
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
      'De porte sereno, armadura dorada y manto carmesí, el Capitán Scaloni comanda el ejército regular del Reino Enano en las montañas heladas.'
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
    shortSummary: 'Feroz y carismático suboficial del ejército enano, conocedor de cada pasaje de la ciudad enana en las montañas heladas.',
    fullStory: [
      'Suboficial del ejército del Reino Enano, conocido por su melena enrulada, su casco con cuernos y su grito de batalla inconfundible. El Sargento Giménez ("La Mona") conoce como pocos las profundidades de la ciudad enana.'
    ],
    highlights: [
      'Suboficial del ejército enano.',
      'Conocido por su apodo "La Mona" y su grito de batalla.'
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
    roleClass: 'Mesera del Reino Enano',
    status: 'active',
    statusLabel: 'Activa',
    image: '/assets/lore/35_marnie.webp',
    accentHex: '#c2410c',
    mood: 'frost',
    shortSummary: 'Orgullosa enana pelirroja de barba trenzada que trabaja como mesera en un restaurante del Reino Enano.',
    fullStory: [
      'Con su imponente melena pelirroja, barba trenzada y porte aguerrido, Marnie trabaja como mesera en un restaurante de la ciudad enana en las montañas heladas.'
    ],
    highlights: [
      'Mesera de un restaurante del Reino Enano.'
    ],
    relations: []
  },
  {
    id: 'coscu-momo',
    name: 'Coscu & Momo',
    title: 'Los Centinelas de las Cuevas',
    group: 'dwarf_kingdom',
    race: 'Enanos',
    roleClass: 'Guerreros Enanos',
    status: 'active',
    statusLabel: 'Centinelas del Norte',
    image: '/assets/lore/19_coscu_momo.webp',
    accentHex: '#94a3b8',
    mood: 'frost',
    shortSummary: 'Dos guerreros enanos armados con hachas de guerra que montan guardia en las entradas a las cuevas del Reino Enano.',
    fullStory: [
      'Guardianes curtidos en la nieve y armados con hachas de guerra, Coscu y Momo forman una dupla inseparable a cargo de vigilar una de las entradas a las cuevas del Reino Enano.'
    ],
    highlights: [
      'Centinelas de las cuevas del Reino Enano.'
    ],
    relations: [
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
    id: 'carlitos',
    name: 'Carlitos',
    title: 'Vendedor de Medias y Delator de Lafe',
    group: 'antagonist',
    race: 'Humano',
    roleClass: 'Mercader Callejero · Embustero',
    status: 'active',
    statusLabel: 'Sobornado por la Corona',
    image: null,
    accentHex: '#f59e0b',
    mood: 'tavern',
    shortSummary: 'Viejo compañero de tragos de Chiflo que vendía medias en Lafe; tras el maltrato en la Sesión 1 delató al grupo ante el Rey Bennardi y se quedó con su recompensa.',
    fullStory: [
      'Vendedor ambulante de medias en la entrada de Lafe y antiguo compañero de tragos de Chiflo en la clausurada taberna El Travesti Rabioso. En la Sesión 1, tras ser agarrado del cuello por Sieghart y amenazado, obligó a Olivar a gastarse todas sus monedas de plata para soltar la pista sobre las desapariciones.',
      'Pero el rencor y la oportunidad pesaron más que la vieja amistad: al enterarse por boca del propio Chiflo de que actuaban en nombre de la corona, acudió al castillo del Rey Bennardi en la Sesión 2, deformó lo ocurrido a su conveniencia y logró embolsarse tanto la recompensa del grupo como el pago por su silencio, desencadenando la mutilación de Chiflo y la muerte de Tommy.'
    ],
    highlights: [
      'Viejo conocido de tragos de Chiflo en El Travesti Rabioso.',
      'Obligó a Olivar a gastar todas sus monedas de plata en medias (Sesión 1).',
      'Delató al grupo ante el Rey Bennardi y se robó la recompensa (Sesión 2).'
    ],
    relations: [
      { targetId: 'chiflo', label: 'Viejo conocido al que traicionó' },
      { targetId: 'rey-bennardi', label: 'Le pagó la recompensa y compró su silencio' },
      { targetId: 'olivar', label: 'Le vació los bolsillos por unas medias' }
    ]
  },
  {
    id: 'senora-cabana',
    name: 'La Señora de la Cabaña',
    title: 'Falsa Habitante del Claro · Araña Monstruosa',
    group: 'antagonist',
    race: 'Araña Monstruosa (disfrazada de humana)',
    roleClass: 'Depredadora del Bosque',
    status: 'defeated',
    statusLabel: 'Derrotada · Sesión 03',
    image: '/assets/lore/sessions/s02/señora-cabana.png',
    accentHex: '#15803d',
    mood: 'abyss',
    shortSummary: 'Gran araña monstruosa oculta bajo el disfraz de una mujer de vestido verde en el claro del bosque del este; atraía cazadores para devorarlos hasta caer ante la magia láctea de Velyra.',
    fullStory: [
      'Habitaba una cabaña de troncos solitaria en un claro despejado del bosque al este de Pilotes, recibiendo a viajeros con guantes blancos y un vestido verde —idéntico a las decenas que guardaba en cada mueble de la casa—. Cuando El Equipo Creativo la interrogó en la Sesión 2 sobre los cazadores desaparecidos, fingió no saber nada y terminó llevándose a Velyra a la habitación mientras Chiflo revisaba la casa.',
      'En la Sesión 3 se descubrió su verdadera naturaleza: cuando acercó su boca hacia la entrepierna de Velyra, este sintió un peligro repentino y le dio un rodillazo en la cabeza. La falsa señora abandonó su disfraz y se transformó en una gran araña monstruosa.',
      'Velyra la derrotó combinando fuerza física y magia láctea, abriéndole un gran agujero en el pecho. Tras hallar el pasaje subterráneo oculto detrás de un mueble de cocina cubierto de telarañas, el grupo dedujo que usaba el mismo engaño para invitar y devorar a los cazadores. Antes de abandonar el nido incendiado, Velyra la descuartizó y guardó sus partes.'
    ],
    highlights: [
      'Guardaba vestidos verdes idénticos en toda la cabaña y ocultaba un pasaje subterráneo tras un mueble de la cocina.',
      'Engañaba a los cazadores del bosque del este invitándolos a su casa para devorarlos en forma de araña.',
      'Reveló su forma de gran araña monstruosa tras un rodillazo instintivo de Velyra (Sesión 3).',
      'Derrotada por Velyra con fuerza física y magia láctea; luego descuartizada para conservar sus partes.'
    ],
    relations: [
      { targetId: 'velyra', label: 'La derrotó y guardó sus partes' },
      { targetId: 'chiflo', label: 'Halló sus vestidos verdes y el pasaje' },
      { targetId: 'arana-gigante', label: 'Compartían la guarida subterránea' }
    ]
  },
  {
    id: 'arana-gigante',
    name: 'La Araña Gigante del Nido',
    title: 'Coloso de la Cueva Subterránea',
    group: 'antagonist',
    race: 'Arácnido Gigantesco',
    roleClass: 'Bestia del Nido Subterráneo',
    status: 'defeated',
    statusLabel: 'Derrotada · Sesión 03',
    image: '/assets/lore/sessions/s03/arana-gigante.png',
    accentHex: '#9f1239',
    secondaryHex: '#7c3aed',
    mood: 'abyss',
    shortSummary: 'Araña gigantesca —del doble del tamaño de la falsa señora— que custodiaba una gran cueva subterránea colmada de cientos de huevos; cayó ante el golpe final de Eternicus.',
    fullStory: [
      'Al final del oscuro pasaje subterráneo oculto bajo la cabaña del claro se abría una gran cueva cuyo techo colgaba repleto de cientos de grandes huevos de araña. Allí acechaba una araña gigantesca, de aproximadamente el doble del tamaño de la criatura en que se había convertido la falsa señora.',
      'En la Sesión 3 se desató un feroz combate mucho más peligroso que el de la cabaña. El Equipo Creativo logró resistir y coordinarse hasta que Eternicus asestó el golpe final, imponente y rodeado de aura. Tras vencerla, prendieron fuego toda la cueva para destruir los huevos y evitar una futura invasión en el bosque.'
    ],
    highlights: [
      'Aproximadamente el doble del tamaño de la araña en que se transformó la falsa señora.',
      'Custodiaba cientos de grandes huevos de araña colgando del techo de la cueva subterránea.',
      'Rematada por Eternicus en un golpe final cargado de presencia y aura (Sesión 3).',
      'Su nido subterráneo fue incendiado por el grupo para impedir una invasión.'
    ],
    relations: [
      { targetId: 'senora-cabana', label: 'Misma guarida subterránea' },
      { targetId: 'eternicus', label: 'Le asestó el golpe final' }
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
    shortSummary: 'Rey elfo de Pilotes que ordenó formar en secreto a El Equipo Creativo; en la Sesión 2 le cortó un dedo a Chiflo, ejecutó a Tommy convertido en zombi y su corona reaccionó ante un heredero del grupo.',
    fullStory: [
      'Sentado en el trono de Pilotes con armadura imperial y medallas militares, el Rey Bennardi es un elfo tiránico que gobierna con mano de hierro. Tiene una sola hija —la Princesa Bennardi— y hasta hoy nada se sabe sobre el paradero o destino de la reina.',
      'Encargó a personas de confianza armar un grupo clandestino capaz de encargarse de los "platos sucios" sin manchar a la corona. Cuando el grupo le llevó la poción verde de Lafe en la Sesión 2 rodeado de cincuenta guardias, aprovechó la delación de Carlitos para negarles la paga, mandó cortar un dedo a Chiflo y, ante un insulto de Tommy, lo hizo beber la poción zombi antes de destrozarle la cabeza de un mazazo a dos manos.',
      'Sin que él lo advirtiera públicamente, el Archimago presenció algo decisivo durante aquella audiencia: su corona reaccionó con una magia especial al entrar El Equipo Creativo, revelando que uno de los sobrevivientes es heredero legítimo al trono.'
    ],
    highlights: [
      'Ordenó el reclutamiento secreto de El Equipo Creativo.',
      'Le mandó cortar un dedo a Chiflo y mató a Tommy zombificado de un mazazo en la Sesión 2.',
      'Su corona reaccionó mágicamente ante El Equipo Creativo, señalando a un heredero legítimo.',
      'Blanco principal de la rebelión liderada por su hija, Pablo y El Archimago.'
    ],
    relations: [
      { targetId: 'princesa-bennardi', label: 'Hija (conspira contra él)' },
      { targetId: 'tommy', label: 'Lo zombificó y lo mató de un mazazo' },
      { targetId: 'chiflo', label: 'Le mandó cortar un dedo' },
      { targetId: 'carlitos', label: 'Compró su delación y silencio' }
    ]
  },
  {
    id: 'arlot',
    name: 'Arlot WinterFlame',
    title: 'El Usurpador de WinterFlame',
    group: 'antagonist',
    race: 'Humano (Linaje WinterFlame)',
    roleClass: 'Hechicero Oscuro',
    status: 'active',
    statusLabel: 'Usurpador en WinterFlame',
    image: '/assets/lore/27_tio_de_pyra.webp',
    accentHex: '#b91c1c',
    mood: 'frost',
    shortSummary: 'Tío de Pyra que asesinó a su hermano para absorber sus poderes, inculpó a su sobrina y gobierna desde su castillo en WinterFlame tras traer de vuelta a los Grutas.',
    fullStory: [
      'Hermano del padre de Pyra, Arlot lo asesinó delante de los ojos de la niña para absorber sus poderes ancestrales, logrando luego culparla y hacerla condenar a muerte.',
      'Poseedor de su propia Sala de Invocación en su castillo de la Aldea WinterFlame, utilizó los poderes absorbidos —y presuntamente un ritual concedido por un ser superior a él— para despertar nuevamente la plaga de los Grutas contra el Reino Enano.'
    ],
    highlights: [
      'Mató al padre de Pyra y absorbió sus poderes.',
      'Posee una Sala de Invocación en su castillo de la Aldea WinterFlame.',
      'Despertó nuevamente la plaga de los Grutas contra el Reino Enano.'
    ],
    relations: [
      { targetId: 'pyra', label: 'Sobrina · La inculpó y desterró' },
      { targetId: 'grutas', label: 'Los trajo de vuelta' },
      { targetId: 'dios-de-la-muerte', label: 'Posee una Sala de Invocación' }
    ]
  },
  {
    id: 'grutas',
    name: 'Los Grutas',
    title: 'La Plaga Helada de las Cuevas',
    group: 'antagonist',
    race: 'Bestias Ancestrales',
    roleClass: 'Depredadores Inmunes',
    status: 'active',
    statusLabel: 'Amenaza en el Norte',
    image: '/assets/lore/21_gruta.webp',
    accentHex: '#0284c7',
    mood: 'frost',
    shortSummary: 'Bestias feroces que casi extinguen a los enanos en el pasado; inmunes a armas convencionales y letales al instante por congelación.',
    fullStory: [
      'Nadie sabe por qué atacan, pero las antiguas leyendas enanas cuentan que los Grutas casi llevaron a su pueblo a la extinción antes de ser misteriosamente erradicados. Regresaron en el norte gracias al ritual oscuro de Arlot.',
      'Son una pesadilla táctica: inmunes a todo ataque convencional, sus garras convierten en hielo sólido a quien hieran, matándolo en el acto.',
      'Según las antiguas leyendas, solo un método ancestral puede dañarlos: ponerlos en contacto con una runa encantada con antigua magia enana (hoy perdida), bendecida por un devoto cercano a Maro, y golpearlos finalmente con magia WinterFlame.'
    ],
    highlights: [
      'Sus garras congelan y matan en el acto.',
      'Debilidad triple: Runa enana antigua + Bendición de Maro + Magia WinterFlame.'
    ],
    relations: [
      { targetId: 'arlot', label: 'Los despertó mediante ritual' },
      { targetId: 'pyra', label: 'El poder WinterFlame es el ingrediente final' }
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
      'Contraparte oscura del dios Maro, el Dios de la Muerte se manifiesta como una figura pálida y agrietada flotando entre maderas en llamas cada vez que alguien pronuncia las palabras mágicas de invocación "odacobin anseb" —un secreto conocido por sus subordinados Sieghart y Velyra.',
      'Sus Salas de Invocación, marcadas por pentagramas de sangre y cráneos colosales, se alzan en sitios ominosos del continente como el castillo de Arlot en WinterFlame.'
    ],
    highlights: [
      'Invocado mediante las palabras secretas "odacobin anseb".',
      'Patrón oscuro de Sieghart y Velyra.'
    ],
    relations: [
      { targetId: 'velyra', label: 'Subordinado' },
      { targetId: 'sieghart', label: 'Subordinado' },
      { targetId: 'arlot', label: 'Posee una Sala de Invocación' }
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
        imagePosition: 'top',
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
        featuredEntityIds: ['chiflo', 'sieghart', 'olivar', 'carlitos'],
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
  },
  {
    id: 'sesion-02',
    number: 2,
    actNumber: 1,
    actTitle: 'Acto I · Pilotes, la Corona y el Bosque del Este',
    dateLabel: 'Sesión 02 · El Quiebre',
    title: 'Sangre, traición y rebelión',
    subtitle: 'Una audiencia sangrienta en el castillo de Bennardi, la caída de Tommy, el secreto de la corona real y la primera alianza rebelde en el bosque de los duendes.',
    coverImage: '/assets/lore/sessions/s02/cover_castillo_bennardi.jpg',
    status: 'complete',
    mood: 'abyss',
    summary: 'Delatados por Carlitos ante el Rey Bennardi, Chiflo pierde un dedo y Tommy es ejecutado tras beber la poción zombi. La Princesa Bennardi los recluta en secreto para la rebelión al revelar que la corona reaccionó ante uno de ellos, y el grupo parte al bosque del este sellando la alianza con el Rey Pacheco y el Coco.',
    beats: [
      {
        id: 's2-b1',
        eyebrow: 'Sesión 02 · Escena I',
        title: 'El Mensajero de Maro y la Carreta 15',
        narrative: [
          'Tras haber derrotado al alquimista en los túneles bajo Lafe, El Equipo Creativo abandonó la cueva con la extraña poción verde de grumos negros como única prueba concreta de lo sucedido. Sin demorarse demasiado, dejaron atrás Lafe y regresaron a la taberna de Pablo, ubicada en la entrada entre Palermo —la parte más adinerada de Pilotes— y Opus.',
          'Allí le relataron todo lo ocurrido: las desapariciones, los túneles, los zombies, Mirno y la poción hallada tras el combate. Pablo les comunicó entonces que el rey Bennardi quería verlos personalmente para confirmar que la misión había sido cumplida.',
          'Cuando ya estaban por partir, un mensajero se acercó específicamente a Timor con una carta de la Iglesia de Pilotes, dedicada al dios Maro, citándolo para atender una tarea importante. Timor se disculpó y acordó reencontrarse con ellos a la salida del castillo para cobrar su parte de la recompensa; el resto esperó en una esquina la carreta número 15 con Pablo, que por unas pocas monedas de cobre los llevó en quince minutos hasta las puertas del castillo.'
        ],
        image: '/assets/lore/sessions/s02/menajero.jpg',
        imagePosition: 'top',
        imageCaption: 'El mensajero de la Iglesia de Pilotes (dios Maro) que interceptó a Timor antes de abordar la carreta número 15.',
        mood: 'tavern',
        featuredEntityIds: ['pablo', 'timor', 'rey-bennardi', 'olivar', 'chiflo', 'velyra', 'eternicus', 'tommy', 'sieghart'],
        locationName: 'Entre Palermo y Opus · Rumbo al Castillo'
      },
      {
        id: 's2-b2',
        eyebrow: 'Sesión 02 · Escena II',
        title: 'La Sala del Trono y la Traición de Carlitos',
        narrative: [
          'En las puertas del castillo fueron interrogados y escoltados por pasillos donde cada vez más soldados se sumaban a la comitiva, hasta rodearlos cerca de veinte hombres armados. Cruzaron el gran patio hacia la sala del trono: una mesa opulenta repleta de alimentos y un despliegue de cerca de cincuenta soldados cerrándoles el paso mientras tomaban asiento.',
          'Poco después ingresó el rey Bennardi acompañado por un mago al que reconocerían como el Archimago. El monarca salió de una puerta lateral subiéndose los pantalones —seguido por una elfa que se ocultó rápidamente al ver a los aventureros— y luego apareció su hija, la Princesa. Quedó formada la corte: el rey en su trono, su hija a la derecha y el Archimago a la izquierda, quien valiéndose de la magia elevó la botella desde la mesa hasta las manos del rey.',
          'Lejos de recibir recompensa, fueron acusados de fracasar por romper el secreto. Bennardi hizo entrar a Carlitos, el vendedor de medias y embustero de oficio, quien al saber por boca del propio Chiflo que trabajaban para la corona había corrido a delatarlos. Carlitos deformó todo a su conveniencia, se llevó la paga del grupo como compensación y silencio, y los aventureros quedaron con las manos vacías.'
        ],
        image: '/assets/lore/sessions/s02/sala_del_trono.jpg',
        imageCaption: 'La sala del trono y la mesa opulenta del Castillo de Pilotes, donde reposó la poción verde ante la corte del Rey Bennardi.',
        mood: 'prologue',
        featuredEntityIds: ['rey-bennardi', 'princesa-bennardi', 'archimago', 'carlitos', 'chiflo', 'pablo'],
        locationName: 'Sala del Trono · Castillo de Bennardi'
      },
      {
        id: 's2-b3',
        eyebrow: 'Sesión 02 · Escena III',
        title: 'Sangre en la Mesa: El Dedo de Chiflo y el Fin de Tommy',
        narrative: [
          'La tensión estalló de inmediato. Chiflo fue quien más protestó por la injusticia y el rey respondió con crueldad: ordenó a varios guardias sujetarlo contra la mesa, inmovilizándole la mano y la cabeza, y mandó cortarle un dedo. Tras ver su propia mutilación demasiado cerca, Chiflo cayó desmayado.',
          'Bennardi consideró que aquello aún no bastaba y avanzó lentamente disfrutando el miedo de los aventureros. En ese instante, Tommy lo insultó. La respuesta fue atroz: los guardias inmovilizaron a Tommy, le abrieron la boca y le hicieron beber la poción verde. En cuestión de instantes se transformó en un zombi feroz; antes de que pudiera soltarse, el rey tomó una enorme maza de uno de sus soldados y, de un violento golpe a dos manos, le destrozó la cabeza contra la mesa, matándolo en el acto.',
          'Sometidos por el terror, el rey les impuso una nueva misión sin margen de error: investigar el bosque al este de la ciudad —ya clausurado—, donde habían desaparecido cazadores y escaseaban venados y lobos, jurando ejecutar a otro de ellos si fallaban. Chiflo recuperó su dedo al despertar y salieron del castillo, donde los aguardaba Timor.'
        ],
        quote: {
          text: '¿Y la recompensa? ¿Y Tommy?',
          speaker: 'Timor Tiberion, a las puertas del castillo'
        },
        image: '/assets/lore/08_rey_bennardi.webp',
        imagePosition: 'top',
        imageCaption: 'El Rey Bennardi demostró el alcance de su tiranía mutilando a Chiflo y ejecutando a Tommy en plena sala del trono.',
        mood: 'abyss',
        featuredEntityIds: ['rey-bennardi', 'chiflo', 'tommy', 'timor'],
        locationName: 'Sala del Trono · Castillo de Bennardi'
      },
      {
        id: 's2-b4',
        eyebrow: 'Sesión 02 · Escena IV',
        title: 'La Mujer Encapuchada y el Secreto de la Corona',
        narrative: [
          'De vuelta junto a Pablo en el Gigante Dormido, mientras el grupo intentaba asimilar la humillación y el horror vividos en el castillo, una mujer encapuchada ingresó en la taberna. Al descubrirse el rostro, reveló ser nada menos que la Princesa, hija del rey.',
          'La Princesa confesó que ella, Pablo y el Archimago eran piezas centrales de una rebelión que se gestaba contra Bennardi, y compartió un hallazgo decisivo: cuando los aventureros entraron en la sala del trono, la corona del rey reaccionó con una magia especial —una señal inequívoca de que uno de los miembros del grupo es heredero legítimo al trono.',
          'La muerte de Tommy no había apagado aquella reacción mágica, probando que el verdadero heredero seguía con vida entre los sobrevivientes. Si la rebelión lograba identificarlo, tendrían a la figura capaz de portar la corona y devolver legitimidad al reino frente al pueblo. Sin verdadera alternativa, El Equipo Creativo aceptó sumarse a la rebelión.'
        ],
        image: '/assets/lore/14_princesa_bennardi.webp',
        imagePosition: 'top',
        imageCaption: 'La Princesa Bennardi en el Gigante Dormido, revelando la conspiración rebelde y la reacción mágica de la corona.',
        mood: 'abyss',
        featuredEntityIds: ['princesa-bennardi', 'pablo', 'archimago', 'timor', 'olivar', 'chiflo', 'velyra', 'eternicus', 'sieghart'],
        locationName: 'Taberna del Gigante Dormido · Pilotes'
      },
      {
        id: 's2-b5',
        eyebrow: 'Sesión 02 · Escena V',
        title: 'La Cabaña del Claro: Distracción y Robo',
        narrative: [
          'El siguiente destino fue el bosque del este, siguiendo la pista del rey sobre unos duendes presuntamente ligados a la desaparición de los cazadores. Ya en el bosque hallaron primero una cabaña solitaria en un claro despejado, rodeado de pasto y sin árboles cerca. Interrogaron a la mujer que vivía allí, pero pareció no saber nada relevante.',
          'El grupo aparentó seguir su marcha, pero Velyra y Chiflo tenían otros planes: improvisaron un asalto a la casa mientras el resto buscaba a los duendes. Velyra se encargó de ganarse la confianza de la dueña para entrar con ella mientras Chiflo se colaba a escondidas.',
          'El ardid salió sorprendentemente bien: la señora mostró un abierto interés por Velyra y terminó llevándoselo a la habitación, encerrándose con él. Mientras tanto, Chiflo se ocultó bajo una mesa y empezó a registrar muebles y rincones en busca de cualquier objeto de valor.'
        ],
        image: '/assets/lore/sessions/s02/señora-cabana.png',
        imagePosition: 'top',
        imageCaption: 'La señora de la cabaña solitaria en el claro despejado del bosque del este.',
        mood: 'tavern',
        featuredEntityIds: ['senora-cabana', 'velyra', 'chiflo'],
        locationName: 'Claro de la Cabaña · Bosque del Este'
      },
      {
        id: 's2-b6',
        eyebrow: 'Sesión 02 · Escena VI',
        title: 'Micho y Tito entre los Árboles',
        narrative: [
          'Mientras tanto, el resto del grupo continuó internándose en el bosque del este, donde se decía que los duendes eran amigos de los animales.',
          'Al oír voces desde la copa de un árbol, reaccionaron atacando el tronco: de las ramas cayeron dos pequeños duendes poco brillantes pero aparentemente inofensivos llamados Micho y Tito, quienes terminaron guiándolos hacia su pequeño reino.'
        ],
        image: '/assets/lore/sessions/s02/micho-tito.png',
        imagePosition: 'top',
        imageCaption: 'Micho y Tito, los dos pequeños duendes del bosque sorprendidos en lo alto de un árbol.',
        mood: 'tavern',
        featuredEntityIds: ['micho-tito', 'olivar', 'timor', 'sieghart', 'eternicus'],
        locationName: 'Senderos del Bosque del Este'
      },
      {
        id: 's2-b7',
        eyebrow: 'Sesión 02 · Escena VII',
        title: 'El Fuerte de Madera y el Rey Pacheco',
        narrative: [
          'Micho y Tito condujeron a los aventureros hasta el pequeño reino de los duendes: un fuerte rústico levantado con troncos donde gobernaba el Rey Pacheco.',
          'Al hablar con él consiguieron convencerlo de convertirse en aliado de la rebelión. Aunque Pacheco estaba lejos de ser un líder sabio o un estratega brillante, cualquier fuerza aliada valía oro en ese momento, dándole al Equipo Creativo sus primeros aliados.',
          'Sin embargo, el monarca duende impuso una condición para sellar la alianza sin ninguna duda: ocuparse de su mayor enemigo en el bosque, el Coco.'
        ],
        image: '/assets/lore/sessions/s02/rey-pacheco.png',
        imagePosition: 'top',
        imageCaption: 'El Rey Pacheco frente a las chozas de su rústico fuerte de madera en el bosque del este.',
        mood: 'tavern',
        featuredEntityIds: ['rey-pacheco', 'micho-tito', 'timor', 'olivar', 'sieghart', 'eternicus'],
        locationName: 'Fuerte de Madera · Reino Duende'
      },
      {
        id: 's2-b8',
        eyebrow: 'Sesión 02 · Escena VIII',
        title: 'La Irrupción del Coco y el Acuerdo en Dracónico',
        narrative: [
          'Como si el destino respondiera al instante, el suelo comenzó a temblar. Un tremendo garrotazo destrozó una de las paredes del fuerte y apareció el Coco: una enorme bestia del bosque armada con un pesado garrote con púas.',
          'Fue entonces cuando Timor advirtió que la criatura hablaba en dracónico. Al dominar esa lengua, logró comunicarse con el Coco y sacar a la luz la verdadera raíz del conflicto: el Coco no atacaba a los duendes por simple odio, sino porque el Rey Pacheco llevaba como corona una pulsera o collar mágico que había pertenecido al antiguo maestro o guía del Coco, desaparecido hacía muchos años —el último recuerdo que le quedaba de él.',
          'A partir de allí, Chiflo intervino y convenció al Rey Pacheco de devolver el objeto, prometiéndole además que en el futuro le fabricaría una verdadera corona digna de un gran rey. Así, el conflicto se resolvió de forma inesperada: el Coco hizo las paces con los duendes, y tanto él como Pacheco aceptaron aliarse con la rebelión.',
          'De esta manera, El Equipo Creativo consiguió sellar su primera gran alianza política: duendes y Coco, unidos ahora a su causa.',
          'Tras ese logro, el grupo notó la ausencia de Chiflo y Velyra, y decidió regresar a la cabaña para buscarlos.',
          'Allí finaliza la segunda sesión.'
        ],
        image: '/assets/lore/sessions/s02/coco.png',
        imageFit: 'contain',
        imageCaption: 'El Coco, la imponente bestia de lengua dracónica que derribó la pared del fuerte reclamando el recuerdo de su antiguo maestro.',
        mood: 'tavern',
        featuredEntityIds: ['el-coco', 'rey-pacheco', 'timor', 'chiflo', 'velyra'],
        locationName: 'Empalizada del Fuerte · Reino Duende'
      }
    ]
  },
  {
    id: 'sesion-03',
    number: 3,
    actNumber: 1,
    actTitle: 'Acto I · Pilotes, la Corona y el Bosque del Este',
    dateLabel: 'Sesión 03 · El Nido del Bosque',
    title: 'La cueva de las arañas',
    subtitle: 'Vestidos verdes idénticos en la cabaña, la transformación monstruosa de la señora, un pasaje subterráneo hacia cientos de huevos y el golpe final de Eternicus antes del incendio.',
    coverImage: '/assets/lore/sessions/s03/cover_cueva_aranas.jpg',
    status: 'complete',
    mood: 'abyss',
    summary: 'En la cabaña del claro, la falsa señora se transforma en una gran araña monstruosa que Velyra derrota con fuerza física y magia láctea. Reunidos bajo la casa a través de un pasaje subterráneo, El Equipo Creativo enfrenta una araña gigantesca en una cueva repleta de huevos: Eternicus asesta el golpe final rodeado de aura, incendian el nido y dan por resuelto el problema de los cazadores desaparecidos en esa zona del bosque.',
    beats: [
      {
        id: 's3-b1',
        eyebrow: 'Sesión 03 · Escena I',
        title: 'Vestidos Verdes y Telarañas en la Cabaña',
        narrative: [
          'La sesión retoma exactamente donde había quedado la anterior. En la cabaña del bosque, Velyra se encontraba recostado sobre la cama mientras la supuesta señora de la casa se había colocado encima suyo. Con una actitud seductora, ella le dijo que iba a darle muchos besitos e ir bajando de a poco. Mientras tanto, en otra parte de la casa, Chiflo seguía revisando muebles y cajones en busca de cualquier objeto de valor que pudiera robar.',
          'Sin embargo, la búsqueda de Chiflo no estaba dando los resultados que esperaba. A medida que abría muebles y compartimientos, se encontraba una y otra vez con lo mismo: vestidos verdes idénticos al que llevaba puesto la señora. La repetición del detalle ya resultaba extraña, pero las cosas se volvieron todavía más sospechosas cuando encontró, en uno de los muebles de la cocina, un rincón completamente cubierto de telarañas.'
        ],
        image: '/assets/lore/sessions/s03/cabana_vestidos_verdes.jpg',
        imageCaption: 'Armarios colmados de vestidos verdes idénticos y un mueble de cocina invadido por telarañas en la cabaña del claro.',
        mood: 'tavern',
        featuredEntityIds: ['velyra', 'chiflo', 'senora-cabana'],
        locationName: 'Interior de la Cabaña · Bosque del Este'
      },
      {
        id: 's3-b2',
        eyebrow: 'Sesión 03 · Escena II',
        title: 'El Rodillazo y la Verdadera Forma de la Señora',
        narrative: [
          'Al mismo tiempo, en la habitación, la situación tomó un giro inesperado. Velyra vio que la mujer acercaba su boca hacia su entrepierna, pero en vez de sentir deseo sintió un peligro repentino y enorme, como si algo no estuviera bien. Reaccionó por puro instinto: le dio un rodillazo en la cabeza. Fue entonces cuando la verdad salió a la luz. La señora abandonó su disfraz y reveló su forma real, transformándose en una gran araña monstruosa.',
          'Mientras en la habitación estallaba el combate, Chiflo escuchó los golpes y ruidos, pero interpretó que Velyra simplemente estaba distrayendo muy bien a la mujer. Aprovechando eso, decidió meterse también en la habitación para revisar si allí había objetos de valor. Para su decepción, tampoco encontró tesoros: solo más vestidos verdes.',
          'Por su parte, Velyra enfrentó a la criatura y, gracias a su fuerza física combinada con su magia láctea, logró derrotarla, abriéndole un gran agujero en el pecho.'
        ],
        image: '/assets/lore/sessions/s03/senora_arana.jpg',
        imageCaption: 'La falsa señora abandona su disfraz y se transforma en una gran araña monstruosa antes de caer ante la fuerza física y la magia láctea de Velyra.',
        mood: 'abyss',
        featuredEntityIds: ['velyra', 'senora-cabana', 'chiflo'],
        locationName: 'Habitación de la Cabaña · Bosque del Este'
      },
      {
        id: 's3-b3',
        eyebrow: 'Sesión 03 · Escena III',
        title: 'El Pasaje Bajo la Cocina y el Reencuentro',
        narrative: [
          'Tras la pelea, tanto Velyra como Chiflo relacionaron el hallazgo de las telarañas en la cocina con algo más grande. Investigando mejor, descubrieron que aquel mueble ocultaba la entrada a un pasaje subterráneo y oscuro.',
          'Poco después llegaron al lugar los demás integrantes del grupo, que también habían vuelto a la cabaña para buscarlos. Ellos, por su parte, encontraron una trampilla que conducía al mismo pasaje subterráneo. Así fue como todos terminaron reuniéndose bajo la casa y comenzaron a avanzar juntos por aquel oscuro recorrido.',
          'Mientras exploraban, fueron atando cabos. Empezaron a sospechar que la supuesta señora había utilizado con los cazadores el mismo engaño que había intentado usar con ellos: invitarlos a comer o a quedarse en su casa, para luego devorarlos en su verdadera forma de araña. De esa manera, el misterio de las desapariciones en el bosque parecía empezar a resolverse.'
        ],
        image: '/assets/lore/sessions/s03/pasaje_subterraneo.jpg',
        imageCaption: 'El oscuro pasaje subterráneo que nacía detrás del mueble de la cocina y se conectaba con la trampilla bajo la cabaña.',
        mood: 'abyss',
        featuredEntityIds: ['velyra', 'chiflo', 'olivar', 'timor', 'sieghart', 'eternicus', 'senora-cabana'],
        locationName: 'Pasaje Subterráneo · Bajo la Cabaña'
      },
      {
        id: 's3-b4',
        eyebrow: 'Sesión 03 · Escena IV',
        title: 'Cientos de Huevos y la Araña Gigantesca',
        narrative: [
          'El pasaje finalmente los condujo a una gran cueva subterránea. Allí se encontraron con una visión inquietante: del techo colgaban cientos de grandes huevos de araña, lo que dejaba en claro que el peligro era mucho mayor de lo que pensaban.',
          'Pero eso no era todo. En la cueva también los esperaba una araña gigantesca, de aproximadamente el doble del tamaño de la araña en que se había convertido la falsa señora.'
        ],
        image: '/assets/lore/sessions/s03/arana-gigante.png',
        imageCaption: 'La enorme araña del nido subterráneo —del doble del tamaño de la falsa señora— bajo cientos de grandes huevos colgando del techo.',
        mood: 'abyss',
        featuredEntityIds: ['arana-gigante', 'velyra', 'chiflo', 'olivar', 'timor', 'sieghart', 'eternicus'],
        locationName: 'Gran Cueva Subterránea · Nido de Arañas'
      },
      {
        id: 's3-b5',
        eyebrow: 'Sesión 03 · Escena V',
        title: 'El Golpe Final de Eternicus',
        narrative: [
          'Se desató entonces un feroz combate. La criatura demostró ser mucho más peligrosa que la anterior, pero el grupo logró resistir y coordinarse hasta imponerse.',
          'El golpe final lo dio Eternicus, en un momento particularmente imponente, cargado de presencia y aura, rematando a la bestia y asegurando la victoria del grupo.'
        ],
        image: '/assets/lore/sessions/s03/eternicus-aura.jpeg',
        imagePosition: 'top',
        imageCaption: 'Eternicus en el momento del golpe final, imponente y rodeado de aura violeta.',
        mood: 'abyss',
        featuredEntityIds: ['eternicus', 'arana-gigante', 'olivar', 'timor', 'sieghart', 'velyra', 'chiflo'],
        locationName: 'Gran Cueva Subterránea · Combate Final'
      },
      {
        id: 's3-b6',
        eyebrow: 'Sesión 03 · Epílogo',
        title: 'La Cueva en Llamas y el Nido Destruido',
        narrative: [
          'Tras derrotar a la araña gigante, algunos de los integrantes decidieron que no podían dejar intacto aquel lugar. Ante la amenaza que representaban los huevos, tomaron la decisión de prender fuego toda la cueva, buscando evitar una futura invasión de arañas que pudiera extenderse por el bosque o incluso alcanzar zonas habitadas.',
          'Antes de retirarse, Velyra además descuartizó a la araña que había sido la señora y guardó sus partes, posiblemente como trofeo, prueba o material para futuros usos.',
          'Con la cueva en llamas y el nido de arañas destruido, el grupo daba por resuelto el problema de los cazadores desaparecidos en aquella zona del bosque.'
        ],
        image: '/assets/lore/sessions/s03/cueva_en_llamas.jpg',
        imageCaption: 'La cueva subterránea ardiendo en llamas mientras se consume el nido de huevos en el bosque del este.',
        mood: 'ash',
        featuredEntityIds: ['velyra', 'senora-cabana', 'arana-gigante', 'chiflo', 'olivar', 'timor', 'sieghart', 'eternicus'],
        locationName: 'Cueva en Llamas · Bosque del Este'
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
    description: 'Capital amurallada gobernada por el Rey Bennardi. Abarca el acomodado distrito de Palermo, Opus, el Gigante Dormido en su entrada, la Iglesia de Maro, el Castillo Real, el Coliseo, los 5 decks del Puerto y los arrabales de Lafe.',
    keyFacts: [
      'Palermo es el sector más adinerado; el Gigante Dormido está entre Palermo y Opus.',
      'La carreta número 15 conecta los distritos hasta el Castillo del Rey Bennardi.',
      'El Puerto posee 5 decks comerciales y muelles costeros.',
      'Lafe es la peor zona de la ciudad, hogar original de Tommy Vercetti.'
    ],
    relatedEntityIds: ['rey-bennardi', 'princesa-bennardi', 'pablo', 'erika', 'lazuli-grenval', 'luckra', 'carlitos']
  },
  {
    id: 'reino-duende',
    name: 'Reino Duende y Bosque del Este',
    region: 'Bosque al Este de Pilotes',
    image: '/assets/lore/11_reino_enano.webp',
    mood: 'tavern',
    description: 'Fuerte rústico con empalizada de madera oculto en el bosque al este de Pilotes —zona clausurada tras la desaparición de cazadores—, habitado por duendes bajo el mando del Rey Pacheco.',
    keyFacts: [
      'Primer aliado formal de la rebelión contra el Rey Bennardi (Sesión 2).',
      'Gobernado por el Rey Pacheco por ser el duende más alto; solo él y Luis pueden tener crías.',
      'Hogar de Micho y Tito, del escuadrón de élite de 4 colores y territorio vecino del Coco.',
      'El misterio de los cazadores desaparecidos en esta zona quedó resuelto tras destruir el nido subterráneo de arañas bajo la cabaña del claro (Sesión 3).'
    ],
    relatedEntityIds: ['rey-pacheco', 'micho-tito', 'el-coco', 'elite-pacheco', 'senora-cabana', 'arana-gigante']
  },
  {
    id: 'cueva-aranas',
    name: 'La Cabaña del Claro y la Cueva de las Arañas',
    region: 'Bosque al Este de Pilotes',
    image: '/assets/lore/sessions/s03/cueva_en_llamas.jpg',
    mood: 'abyss',
    description: 'Cabaña solitaria en un claro despejado del bosque del este que ocultaba, tras un mueble de la cocina y una trampilla, un pasaje subterráneo hacia una gran cueva repleta de cientos de huevos de araña.',
    keyFacts: [
      'La falsa señora atraía allí a los cazadores para devorarlos tras revelar su forma de araña monstruosa.',
      'Sus muebles contenían una y otra vez vestidos verdes idénticos y un rincón cubierto de telarañas en la cocina.',
      'En la cueva subterránea acechaba una araña gigantesca del doble de tamaño bajo cientos de huevos en el techo.',
      'Incendiada por El Equipo Creativo en la Sesión 3 para destruir el nido e impedir una invasión.'
    ],
    relatedEntityIds: ['senora-cabana', 'arana-gigante', 'velyra', 'chiflo', 'eternicus']
  },
  {
    id: 'reino-enano',
    name: 'Reino Enano de las Montañas Heladas',
    region: 'Cordillera Norte',
    image: '/assets/lore/18_reino_enano.webp',
    mood: 'frost',
    description: 'Imponente fortaleza de piedra azotada por ventiscas perpetuas, hogar de los enanos del Rey Milei y su ejército en las montañas heladas.',
    keyFacts: [
      'Defendido por el Capitán Scaloni y el Sargento Giménez ("La Mona").',
      'Sus entradas a las cuevas son custodiadas por guerreros enanos como Coscu y Momo.',
      'En la ciudad enana trabaja Marnie y mantiene comercio con Pilotes a través de Lazuli Grenval.'
    ],
    relatedEntityIds: ['rey-milei', 'capitan-scaloni', 'sargento-gimenez', 'marnie', 'coscu-momo']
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
