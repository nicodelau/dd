import type { DiceSkinDefinition, DiceSkinId } from '../types/vtt'

export const DEFAULT_DICE_SKIN: DiceSkinId = 'cosmic_blood_milk'

export const DICE_SKINS: DiceSkinDefinition[] = [
  {
    id: 'cosmic_blood_milk',
    name: 'Cosmo, Sangre y Leche',
    shortName: 'Cosmo Sangre',
    description: 'Líquido violeta cósmico mezclado con sangre oscura y leche densa en movimiento, con aura bordó.',
    swatchCss: 'linear-gradient(135deg, #4c1d95 0%, #6b0f26 42%, #450a0a 68%, #f5efe6 100%)',
    accentHex: '#9f1239'
  },
  {
    id: 'fire_ice',
    name: 'Lava y Agua',
    shortName: 'Lava/Agua',
    description: 'Lava volcánica incandescente fluyendo contra agua cristalina con vapor en la frontera.',
    swatchCss: 'linear-gradient(135deg, #7f1d1d 0%, #f97316 42%, #38bdf8 60%, #0369a1 100%)',
    accentHex: '#f97316'
  },
  {
    id: 'bone',
    name: 'Huesos y Calavera',
    shortName: 'Huesos',
    description: 'Entramado de huesos tallados con una calavera grabada donde reposa cada número.',
    swatchCss: 'linear-gradient(135deg, #f5eedc 0%, #d6c5a3 55%, #5c4832 100%)',
    accentHex: '#d6c5a3'
  },
  {
    id: 'beer_liquid',
    name: 'Cerveza Líquida',
    shortName: 'Cerveza',
    description: 'Dado translúcido relleno de cerveza dorada con burbujas en movimiento y espuma.',
    swatchCss: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 24%, #f59e0b 50%, #b45309 100%)',
    accentHex: '#f59e0b'
  },
  {
    id: 'crystal_sky',
    name: 'Cristal Celeste',
    shortName: 'Celeste',
    description: 'Cristal celeste semitransparente con reflejos helados.',
    swatchCss: 'linear-gradient(135deg, rgba(186,230,253,0.9) 0%, rgba(56,189,248,0.65) 55%, rgba(2,132,199,0.85) 100%)',
    accentHex: '#38bdf8'
  },
  {
    id: 'white_fur',
    name: 'Pelaje Blanco',
    shortName: 'Peludo Blanco',
    description: 'Pelaje blanco muy denso con cientos de pelos 3D y físicas reales al rodar.',
    swatchCss: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #f1f5f9 55%, #cbd5e1 100%)',
    accentHex: '#f8fafc'
  }
]

export function getDiceSkinById(id?: string | null): DiceSkinDefinition {
  return DICE_SKINS.find(s => s.id === id) || DICE_SKINS[0]
}
