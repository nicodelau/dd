export type AtmosphereMood = 'prologue' | 'tavern' | 'abyss' | 'frost' | 'ash'

export type EntityRoleGroup =
  | 'party'
  | 'rebellion'
  | 'dwarf_kingdom'
  | 'goblin_kingdom'
  | 'puente_gris'
  | 'antagonist'
  | 'deity'
  | 'ally'

export type EntityStatus = 'active' | 'imprisoned' | 'fallen' | 'defeated' | 'missing' | 'immortal'

export interface ChronicleRelation {
  targetId: string
  label: string
}

export interface ChronicleEntity {
  id: string
  name: string
  alias?: string
  title: string
  group: EntityRoleGroup
  isPartyMember?: boolean
  race: string
  roleClass: string
  status: EntityStatus
  statusLabel: string
  image: string | null
  imageFit?: 'cover' | 'contain'
  accentHex: string
  secondaryHex?: string
  mood: AtmosphereMood
  deityOrPatron?: string
  signaturePowers?: string[]
  quote?: string
  shortSummary: string
  fullStory: string[]
  highlights: string[]
  relations: ChronicleRelation[]
  /** Optional match keyword to link directly to the player's playable /characters/:id sheet */
  characterSheetMatch?: string
}

export interface ChronicleBeat {
  id: string
  eyebrow: string
  title: string
  narrative: string[]
  quote?: {
    text: string
    speaker: string
  }
  image: string
  imageFit?: 'cover' | 'contain'
  imagePosition?: 'center' | 'top'
  imageCaption: string
  mood: AtmosphereMood
  featuredEntityIds: string[]
  locationName: string
}

export interface ChronicleSession {
  id: string
  number: number | null
  actNumber: number
  actTitle: string
  dateLabel: string
  title: string
  subtitle: string
  coverImage?: string
  status: 'complete' | 'draft'
  mood: AtmosphereMood
  summary: string
  beats: ChronicleBeat[]
}

export interface ChroniclePlace {
  id: string
  name: string
  region: string
  image: string
  mood: AtmosphereMood
  description: string
  keyFacts: string[]
  relatedEntityIds: string[]
}
