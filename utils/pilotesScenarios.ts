import type { FogShape, GridConfig } from '../types/vtt'

export interface ScenarioEnemyTemplate {
  name: string
  hpMax: number
  armorClass: number
  initiative: number
  tokenColor: string
  tokenSize: number
  isHiddenFromPlayers?: boolean
  resistances?: string[]
  vulnerabilities?: string[]
  x: number
  y: number
}

export interface PilotesScenarioPreset {
  key: string
  name: string
  district: 'Palermo' | 'Opus' | 'Puerto' | 'Lafe' | 'Castillo' | 'Pilotes'
  description: string
  dangerLevel: 'Bajo' | 'Medio' | 'Alto' | 'Extremo'
  mapImageUrl: string
  mapWidth: number
  mapHeight: number
  grid: GridConfig
  fogEnabled: boolean
  fogBaseCovered: boolean
  fogShapes: FogShape[]
  sampleEncounter: ScenarioEnemyTemplate[]
}

export const PILOTES_SCENARIOS: PilotesScenarioPreset[] = [
  {
    key: 'palermo_plaza',
    name: 'Palermo — Plaza Aristocrática',
    district: 'Palermo',
    description: 'Ciudad alta y poblada bajo el castillo. Calles empedradas, fuente central, carruajes y callejones nobles ideales para emboscadas urbanas.',
    dangerLevel: 'Medio',
    mapImageUrl: '/assets/maps/scenario_palermo_plaza.jpg',
    mapWidth: 1920,
    mapHeight: 1080,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#ffffff',
      opacity: 0.18,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'fill'
    },
    fogEnabled: false,
    fogBaseCovered: false,
    fogShapes: [],
    sampleEncounter: [
      { name: 'Guardia de Palermo', hpMax: 26, armorClass: 16, initiative: 1, tokenColor: '#f59e0b', tokenSize: 1, x: 960, y: 448 },
      { name: 'Guardia de Palermo #2', hpMax: 26, armorClass: 16, initiative: 1, tokenColor: '#f59e0b', tokenSize: 1, x: 1088, y: 576 },
      { name: 'Sicario de los Tejados', hpMax: 22, armorClass: 14, initiative: 4, tokenColor: '#f43f5e', tokenSize: 1, isHiddenFromPlayers: true, x: 1344, y: 320 }
    ]
  },
  {
    key: 'opus_mercado',
    name: 'Opus — Mercado del Escudo',
    district: 'Opus',
    description: 'Corazón comercial y artesanal de Pilotes junto a la ciudadela del Escudo. Puestos, forja y cuellos de botella entre puestos.',
    dangerLevel: 'Medio',
    mapImageUrl: '/assets/maps/scenario_opus_mercado.jpg',
    mapWidth: 1920,
    mapHeight: 1080,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#ffffff',
      opacity: 0.18,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'fill'
    },
    fogEnabled: false,
    fogBaseCovered: false,
    fogShapes: [],
    sampleEncounter: [
      { name: 'Matón del Gremio', hpMax: 32, armorClass: 13, initiative: 1, tokenColor: '#ea580c', tokenSize: 1, x: 1024, y: 512 },
      { name: 'Ballestero Mercenario', hpMax: 20, armorClass: 14, initiative: 3, tokenColor: '#f43f5e', tokenSize: 1, x: 1344, y: 384 },
      { name: 'Gólem de la Forja', hpMax: 52, armorClass: 15, initiative: -1, tokenColor: '#dc2626', tokenSize: 2, resistances: ['cortante', 'perforante'], vulnerabilities: ['frio'], x: 1216, y: 640 }
    ]
  },
  {
    key: 'puerto_muelles',
    name: 'Puerto — Muelles y Bodegas',
    district: 'Puerto',
    description: 'Zona baja costera de Pilotes. Bodegas húmedas, taberna portuaria, muelles de madera y barco atracado con pasarela de abordaje.',
    dangerLevel: 'Alto',
    mapImageUrl: '/assets/maps/scenario_puerto_muelles.jpg',
    mapWidth: 1920,
    mapHeight: 1080,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#bae6fd',
      opacity: 0.18,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'fill'
    },
    fogEnabled: true,
    fogBaseCovered: false,
    fogShapes: [
      { id: 'fog_puerto_ship', mode: 'hide', shape: 'rect', x: 1152, y: 128, width: 704, height: 832 }
    ],
    sampleEncounter: [
      { name: 'Corsario del Muelle', hpMax: 24, armorClass: 13, initiative: 2, tokenColor: '#f43f5e', tokenSize: 1, x: 960, y: 512 },
      { name: 'Contrabandista', hpMax: 20, armorClass: 14, initiative: 3, tokenColor: '#ea580c', tokenSize: 1, x: 896, y: 704 },
      { name: 'Capitán Corsario (en barco)', hpMax: 48, armorClass: 15, initiative: 3, tokenColor: '#be123c', tokenSize: 1, x: 1472, y: 512 }
    ]
  },
  {
    key: 'lafe_arrabales',
    name: 'Lafe — Arrabales Sin Ley',
    district: 'Lafe',
    description: 'Lo peor de todo Pilotes: barro, chozas derruidas, hogueras y callejones de emboscada fuera de la muralla sur. Niebla de Guerra activa.',
    dangerLevel: 'Extremo',
    mapImageUrl: '/assets/maps/scenario_lafe_arrabales.jpg',
    mapWidth: 1920,
    mapHeight: 1080,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#f59e0b',
      opacity: 0.16,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'fill'
    },
    fogEnabled: true,
    fogBaseCovered: true,
    fogShapes: [
      // Safe entry clearing near the top city gate so players can test Fog of War exploration immediately!
      { id: 'fog_lafe_entry', mode: 'reveal', shape: 'circle', x: 448, y: 384, radius: 340 }
    ],
    sampleEncounter: [
      { name: 'Bandido de Lafe', hpMax: 18, armorClass: 12, initiative: 2, tokenColor: '#f43f5e', tokenSize: 1, x: 640, y: 448 },
      { name: 'Degollador en las Sombras', hpMax: 28, armorClass: 14, initiative: 4, tokenColor: '#9f1239', tokenSize: 1, x: 1152, y: 448 },
      { name: 'Perro Rabioso', hpMax: 14, armorClass: 12, initiative: 3, tokenColor: '#ea580c', tokenSize: 1, x: 960, y: 704 },
      { name: 'Caudillo de Lafe', hpMax: 58, armorClass: 15, initiative: 2, tokenColor: '#7f1d1d', tokenSize: 2, resistances: ['veneno'], x: 1408, y: 640 }
    ]
  },
  {
    key: 'castillo_patio',
    name: 'Castillo de Pilotes — Patio de Armas',
    district: 'Castillo',
    description: 'Fortaleza superior que domina Palermo y toda la ciudad. Murallas elevadas, rastrillo y patio de combate para jefes o asedios.',
    dangerLevel: 'Extremo',
    mapImageUrl: '/assets/maps/scenario_castillo_patio.jpg',
    mapWidth: 1920,
    mapHeight: 1080,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 1.5,
      feetPerCell: 5,
      visible: true,
      snap: true,
      color: '#ffffff',
      opacity: 0.18,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'fill'
    },
    fogEnabled: false,
    fogBaseCovered: false,
    fogShapes: [],
    sampleEncounter: [
      { name: 'Caballero de la Corona', hpMax: 54, armorClass: 18, initiative: 1, tokenColor: '#dc2626', tokenSize: 1, x: 960, y: 384 },
      { name: 'Ballestero de Muralla', hpMax: 22, armorClass: 14, initiative: 3, tokenColor: '#ea580c', tokenSize: 1, x: 512, y: 256 },
      { name: 'Ballestero de Muralla #2', hpMax: 22, armorClass: 14, initiative: 3, tokenColor: '#ea580c', tokenSize: 1, x: 1408, y: 256 }
    ]
  },
  {
    key: 'pilotes_general',
    name: 'Mapa General de Pilotes',
    district: 'Pilotes',
    description: 'Vista general de la ciudad amurallada (Palermo, Opus, Puerto y Lafe) para navegar el viaje del grupo entre distritos.',
    dangerLevel: 'Bajo',
    mapImageUrl: '/assets/maps/pilotes_world_map.jpg',
    mapWidth: 1200,
    mapHeight: 1760,
    grid: {
      type: 'square',
      cellSize: 64,
      metersPerCell: 50,
      feetPerCell: 165,
      visible: false,
      snap: false,
      color: '#ffffff',
      opacity: 0.12,
      offsetX: 0,
      offsetY: 0,
      mapFit: 'contain'
    },
    fogEnabled: false,
    fogBaseCovered: false,
    fogShapes: [],
    sampleEncounter: []
  }
]
