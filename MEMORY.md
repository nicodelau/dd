# Memoria de Desarrollo - D&D Tools & VTT

## Test
- `npm test` (Vitest para backend, servicios de dominio y utilidades)
- `cd discord-bot && npm test` (Vitest para el bot de Discord)

## 1. Propósito y Alcance
- Asistente VTT web para D&D 5e: salas de dados en tiempo real, combate, reproductor de audio y hojas de personaje.

## 2. Arquitectura y Tecnologías
- **Core Stack:** Nuxt 3 (Vue 3), Tailwind CSS, Nuxt UI, Prisma ORM, PostgreSQL, Socket.IO.
- **Patrones:** Clean Architecture (Domain, Application, Infrastructure), Repository Pattern, Event-driven Socket.IO.
- **Diseño UI/UX:** Impeccable (Minimalist VTT / High-Density - modo Operate, tipografía suiza/mono tabular, cero AI-slop).

## 3. Decisiones Arquitectónicas Clave
- **2026-08-26 - Discord Bot Audio/Image**: Bot de Discord en TypeScript con arquitectura hexagonal en `discord-bot/`.
- **2026-08-28 - Groq STT Rate Limit Resilience**: Resiliencia con backoff en transcripción de voz.
- **2026-11-15 - Impeccable Adoption**: Adopción del sistema `impeccable.style` (`PRODUCT.md` + `DESIGN.md`) con estética "Minimalist VTT / High-Density" sin gradientes neón ni tarjetas anidadas.
- **2026-11-15 - Data-Loss Prevention & Transactional Updates**: `PrismaCharacterRepository.update` encapsulado en `prisma.$transaction`. Actualización de colecciones condicionada a arrays explícitos con rollback automático.
- **2026-11-15 - Real Character Stats in Store**: `diceRoomStore` consulta estadísticas reales del personaje en DB (`loadPlayerStatsFromDb`) en vez de sobreescribir con valores default.
- **2026-11-15 - Purga de Código Muerto**: Eliminación de ~14.000 líneas de backups obsoletos (`TopoMap.vue`, `dice.vue.backup`, `clean_sidebar_section.vue`, etc.).
- **2026-11-15 - Socket.IO Unification**: Eliminación total del legacy de SSE (`useConnectionManager.ts`), consolidando comunicación bidireccional en Socket.IO.
- **2026-11-15 - Modularización de Monolitos**:
  - `pages/dice/index.vue`: Reducido de 7.178 líneas a 490 líneas usando subcomponentes en `components/dice/`.
  - `pages/characters/[id].vue`: Reducido de 2.786 líneas a 593 líneas delegando en `components/character/` y `utils/characterConstants.ts`.

- **2026-11-15 - DM Combat & Tools Unblocking**: Eliminación de restricciones de sala `'default'`, habilitación de tracker de combate DM en tiempo real, daño/cura a participantes, navegación de turnos (`nextTurn`/`previousTurn`), y persistencia de `skills` en creación de personaje vía transacción de Prisma.
- **2026-11-22 - Rediseño Completo Arena Táctica VTT**: Reemplazo de `owlbear.rodeo` con tablero táctico full-viewport (`components/vtt/`): mapas persistentes, pack de escenarios de Pilotes, grilla métrica con snap, tokens de jugadores auto-ubicados en vivo, regla métrica, pings, Fog of War con oclusión real, plantillas AoE, dibujo libre y escenas (`VttScene`, `RoomHandout`). Combate autónomo para jugadores (`utils/combatEngine.ts`, `utils/diceFormula.ts`, `server/utils/vttBattleStore.ts`). Dados 3D Three.js con 6 skins configurables y preview 3D (`utils/threeDiceFactory.ts`). Reproductor sincronizado de YouTube sin API key (`utils/youtubeUrl.ts`).
- **2026-11-22 - Crónicas de Pilotes (`/cronicas`) + Diseño Nocturno Unificado + Ingesta por Mail**: Experiencia de scrollytelling nocturno con Three.js WebGL (`components/chronicle/`), showcase en scroll de *El Equipo Creativo* y Atlas de NPCs/Reinos (`data/pilotesChronicle.ts`). Estética nocturna editorial (`#070609`, `Cinzel`, `Cormorant Garamond`, `font-mono tabular-nums`, `.nocturnal-canvas`/`.nocturnal-panel`) unificada en toda la web. Ingesta de sesiones en formato mail `[Sesion N][Título]` (`SESION/TITULO/ACCION/INFORMACION DE LA SESION/CAMBIOS/IMAGENES`) vía `utils/sessionMailParser.ts`, `server/utils/chronicleSessionStore.ts`, `POST /api/chronicle/sessions` (DM o header `x-chronicle-secret`) y `SessionMailImportModal.vue`.
- **2026-11-26 - Sesión 03 ("La cueva de las arañas") & Corrección de Canon**: Incorporación de `sesion-03` (6 escenas), actualización de `senora-cabana` como antagonista arácnida derrotada, nueva entidad `arana-gigante`, lugar `cueva-aranas` y presets de arañas en `AddEnemyModal.vue`. Saneamiento de canon a estado Sesión 3: Eternicus Quispe libre y activo (sin mención de prisión ni deudas), Pablo/Arlot/Grutas/Coscu & Momo activos y eliminación de spoilers posteriores a la Sesión 3 en fichas/atlas. `sessionMailParser.ts` soporta viñetas sin nombre (`- .png:`), epígrafes envueltos en varias líneas, etiquetas Gmail `[image: ...]` y aliases de imágenes/entidades.
- **2026-11-29 - Sesión 04 ("El acero del cielo")**: Incorporación de `sesion-04` (8 escenas) y lugar `cuevas-del-lago`. Eternicus se aparta del grupo por un tiempo (`missing`) tras arrancar un cartel, sin más explicación. LuckRa encarga recuperar el lingote de acero del cielo, que al cierre permanece en poder del grupo dentro de la cueva; forja la armadura de araña de Velyra. Nuevas entidades `orco-maleante`, `mago-elfico` (derrotados; Sieghart toma el bastón, Chiflo la cabeza del orco) y `mujer-de-negro` (huyó maltrecha). Canon limitado a lo jugado hasta la Sesión 4. Pinturas en `public/assets/lore/sessions/s04/` (originales del mail en `s04/originals/`).

## 4. Estado Actual y Foco
- **Foco Actual:** Sesión 04 de `/cronicas` en rama `sesion-4` (sin merge a main hasta revisión). Pendiente aplicar migración SQL `20261122000000_vtt_battle_redesign` en Neon PostgreSQL (`npx prisma migrate deploy`).
- **Bloqueantes:** Ninguno.

## 5. Próximos Pasos (Roadmap Inmediato)
- [x] Adoptar Impeccable (`PRODUCT.md` y `DESIGN.md`)
- [x] Purgar código muerto y backups
- [x] Blindar `PrismaCharacterRepository` con `$transaction` y tests en Vitest
- [x] Prevenir sobreescritura de stats en `diceRoomStore`
- [x] Eliminar legacy de SSE (`useConnectionManager.ts`) y unificar comunicación en Socket.IO
- [x] Deconstruir el monolito `pages/dice/index.vue` usando componentes modulares en `components/dice/`
- [x] Eliminar los 5 anti-patrones de diseño restantes (auth, dashboard, modals)
- [x] Modularizar la hoja de personaje `pages/characters/[id].vue` en `components/character/`
- [x] Pulir herramientas de DM (combate, turnos, audio, requests) y modal de creación de personaje
- [x] Validar end-to-end con Vitest y `impeccable detect`
