<template>
  <aside class="w-80 xl:w-96 shrink-0 bg-zinc-950 border-l border-zinc-800 flex flex-col h-full overflow-hidden z-20">
    <!-- Compact Tab Bar -->
    <div class="grid grid-cols-4 border-b border-zinc-800 bg-zinc-900/70 text-[11px] font-mono">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="py-2.5 px-1 flex flex-col items-center justify-center gap-0.5 border-b-2 transition-colors"
        :class="activeTab === tab.id
          ? 'border-rose-500 text-zinc-50 bg-zinc-900'
          : 'border-transparent text-zinc-500 hover:text-zinc-200'"
        @click="activeTab = tab.id"
      >
        <UIcon :name="tab.icon" class="w-4 h-4" />
        <span class="truncate">{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab Body -->
    <div class="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 text-xs">
      <!-- ===================================== -->
      <!-- TAB 1: COMBATE & INICIATIVA           -->
      <!-- ===================================== -->
      <div v-if="activeTab === 'combat'" class="space-y-3">
        <!-- Battle Lifecycle Controls (DM) -->
        <div v-if="isDm" class="p-2.5 rounded border border-zinc-800 bg-zinc-900/60 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Control de Combate
            </span>
            <span
              class="px-1.5 py-0.5 rounded font-mono text-[10px] border"
              :class="battlePhaseBadgeClass"
            >
              {{ battlePhaseLabel }}
            </span>
          </div>

          <div class="flex flex-wrap gap-1.5">
            <UButton
              v-if="!battleState || battleState.phase === 'ended'"
              color="rose"
              size="xs"
              icon="i-heroicons-play"
              :loading="isBusy"
              @click="$emit('battleAction', 'start_setup')"
            >
              Preparar Combate
            </UButton>

            <template v-else>
              <UButton
                color="rose"
                variant="soft"
                size="xs"
                icon="i-heroicons-plus"
                @click="$emit('openAddEnemy')"
              >
                Enemigo
              </UButton>

              <UButton
                v-if="battleState.phase === 'setup'"
                color="amber"
                size="xs"
                icon="i-heroicons-cube"
                :loading="isBusy"
                @click="$emit('battleAction', 'start_initiative')"
              >
                Pedir Iniciativa
              </UButton>

              <UButton
                v-if="battleState.phase === 'rolling_initiative'"
                color="emerald"
                size="xs"
                icon="i-heroicons-bolt"
                :loading="isBusy"
                @click="$emit('battleAction', 'roll_all_initiative')"
              >
                Tirar Restantes
              </UButton>

              <template v-if="battleState.phase === 'combat'">
                <UButton
                  color="gray"
                  variant="outline"
                  size="xs"
                  icon="i-heroicons-chevron-left"
                  @click="$emit('battleAction', 'prev_turn')"
                />
                <UButton
                  color="white"
                  size="xs"
                  icon="i-heroicons-chevron-right"
                  @click="$emit('battleAction', 'next_turn')"
                >
                  Sig. Turno
                </UButton>
              </template>

              <UButton
                color="gray"
                variant="ghost"
                size="xs"
                icon="i-heroicons-stop"
                class="ml-auto"
                @click="$emit('battleAction', 'end_battle')"
              >
                Fin
              </UButton>
            </template>
          </div>

          <!-- DM Visibility Settings -->
          <div v-if="battleState && battleState.phase !== 'ended'" class="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
            <label class="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                :checked="battleState.hideEnemyAc"
                class="rounded bg-zinc-900 border-zinc-700 accent-rose-500"
                @change="$emit('battleAction', 'settings', { hideEnemyAc: ($event.target as HTMLInputElement).checked })"
              />
              <span>Ocultar CA enemiga</span>
            </label>
            <label class="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                :checked="battleState.hideEnemyHpNumbers"
                class="rounded bg-zinc-900 border-zinc-700 accent-rose-500"
                @change="$emit('battleAction', 'settings', { hideEnemyHpNumbers: ($event.target as HTMLInputElement).checked })"
              />
              <span>Solo barra HP</span>
            </label>
          </div>
        </div>

        <!-- Connected Players in Room & Map Positions (always visible!) -->
        <div
          v-if="roomRosterWithPositions.length > 0"
          class="p-2.5 rounded border border-zinc-800 bg-zinc-900/50 space-y-2"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              En Sala y Mapa ({{ onlineUsersCount }}/{{ roomRosterWithPositions.length }})
            </span>
            <button
              v-if="isDm && roomPlayersMissingToken > 0"
              type="button"
              class="px-1.5 py-0.5 rounded border border-sky-700/70 bg-sky-950/60 text-sky-300 hover:bg-sky-900/70 font-mono text-[10px]"
              title="Colocar en el mapa a los jugadores de la sala que faltan"
              @click="$emit('syncPlayersToMap')"
            >
              + Ubicar en mapa
            </button>
          </div>

          <div class="space-y-1">
            <div
              v-for="entry in roomRosterWithPositions"
              :key="entry.user.userId"
              class="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-zinc-800/90 bg-zinc-950/60"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="w-2 h-2 rounded-full shrink-0"
                  :class="entry.isOnline ? 'bg-emerald-400' : 'bg-zinc-600'"
                  :title="entry.isOnline ? 'Conectado' : 'Desconectado'"
                />
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-medium text-zinc-100 truncate">
                      {{ entry.displayName }}
                    </span>
                    <span
                      v-if="entry.user.role === 'DM'"
                      class="px-1 py-0.2 rounded bg-rose-950/80 border border-rose-800/70 text-rose-300 font-mono text-[9px] uppercase"
                    >
                      DM
                    </span>
                    <span
                      v-else-if="entry.user.userId === currentUserId"
                      class="px-1 py-0.2 rounded bg-sky-950/80 border border-sky-800/70 text-sky-300 font-mono text-[9px] uppercase"
                    >
                      Tú
                    </span>
                  </div>
                  <div
                    v-if="entry.user.role === 'Player'"
                    class="text-[10px] font-mono tabular-nums text-zinc-500"
                  >
                    <span v-if="entry.token">
                      Mapa: casilla ({{ entry.gridCol }}, {{ entry.gridRow }})
                    </span>
                    <span v-else class="text-amber-400/80">
                      Sin ficha en este mapa
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-1 shrink-0">
                <button
                  v-if="entry.token"
                  type="button"
                  class="px-1.5 py-0.5 rounded border border-zinc-700 bg-zinc-900 hover:border-sky-500 text-zinc-200 hover:text-sky-300 font-mono text-[10px] flex items-center gap-1"
                  title="Centrar mapa en este jugador"
                  @click="$emit('focusToken', entry.token)"
                >
                  <UIcon name="i-heroicons-map-pin" class="w-3 h-3 text-sky-400" />
                  <span>Ver</span>
                </button>
                <button
                  v-else-if="isDm && entry.user.role === 'Player'"
                  type="button"
                  class="px-1.5 py-0.5 rounded border border-sky-700/70 bg-sky-950/50 hover:bg-sky-900/60 text-sky-300 font-mono text-[10px]"
                  title="Colocar a este jugador en el mapa"
                  @click="$emit('syncPlayersToMap', entry.user.userId)"
                >
                  + Mapa
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Players Connected in Setup (DM quick add) -->
        <div
          v-if="isDm && battleState && battleState.phase !== 'ended' && unaddedRoomPlayers.length > 0"
          class="p-2.5 rounded border border-zinc-800 bg-zinc-900/40 space-y-1.5"
        >
          <div class="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            Jugadores en sala sin agregar
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="u in unaddedRoomPlayers"
              :key="u.userId"
              type="button"
              class="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 hover:border-sky-500 text-zinc-200 text-xs flex items-center gap-1"
              @click="$emit('battleAction', 'add_player', { userId: u.userId, name: u.name })"
            >
              <UIcon name="i-heroicons-plus" class="w-3 h-3 text-sky-400" />
              {{ u.name }}
            </button>
          </div>
        </div>

        <!-- Combat Participants / Initiative Order List -->
        <div v-if="orderedParticipants.length > 0" class="space-y-1.5">
          <div class="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            <span>
              {{ battleState?.phase === 'combat' ? `Orden · Ronda ${battleState.round}` : `Participantes (${orderedParticipants.length})` }}
            </span>
            <span>Click para seleccionar objetivo</span>
          </div>

          <div
            v-for="(p, idx) in orderedParticipants"
            :key="p.id"
            class="p-2 rounded border transition-colors cursor-pointer space-y-1.5"
            :class="[
              isCurrentTurn(p, idx) ? 'bg-zinc-900 border-amber-500/70' : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700',
              selectedTargetId === p.id ? 'ring-1 ring-rose-500' : '',
              p.isDefeated ? 'opacity-55' : ''
            ]"
            @click="$emit('selectTarget', p.id)"
          >
            <!-- Top Row: Initiative + Name + AC + Quick Actions -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="w-6 h-6 rounded flex items-center justify-center font-mono text-xs font-bold shrink-0 border"
                  :class="isCurrentTurn(p, idx)
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                    : p.type === 'enemy'
                      ? 'bg-rose-950/60 border-rose-800/60 text-rose-300'
                      : 'bg-sky-950/60 border-sky-800/60 text-sky-300'"
                >
                  {{ p.hasRolledInitiative ? p.initiativeRoll : '—' }}
                </span>

                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-semibold text-zinc-100 truncate">{{ p.name }}</span>
                    <span
                      v-if="p.isHiddenFromPlayers && isDm"
                      class="px-1 py-0.2 rounded bg-zinc-800 text-zinc-400 font-mono text-[9px] uppercase"
                    >
                      Oculto
                    </span>
                    <span
                      v-if="p.isDefeated"
                      class="px-1 py-0.2 rounded bg-rose-950 text-rose-400 font-mono text-[9px] uppercase"
                    >
                      Caído
                    </span>
                  </div>
                  <div class="text-[10px] font-mono tabular-nums text-zinc-400 flex items-center gap-2">
                    <span v-if="p.type === 'player' || isDm || !battleState?.hideEnemyHpNumbers">
                      HP {{ p.hitPoints.current }}/{{ p.hitPoints.max }}<span v-if="p.hitPoints.temp" class="text-sky-400"> (+{{ p.hitPoints.temp }})</span>
                    </span>
                    <span v-else>
                      {{ hpStatusWord(p) }}
                    </span>
                    <span v-if="p.armorClass > 0 && (isDm || p.type === 'player' || !battleState?.hideEnemyAc)">
                      CA {{ p.armorClass }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Initiative Roll Button (in rolling phase) -->
              <div class="flex items-center gap-1 shrink-0" @click.stop>
                <UButton
                  v-if="battleState?.phase === 'rolling_initiative' && !p.hasRolledInitiative && (isDm || p.userId === currentUserId)"
                  color="amber"
                  variant="soft"
                  size="2xs"
                  icon="i-heroicons-cube"
                  @click="$emit('battleAction', 'roll_initiative', { participantId: p.id })"
                >
                  d20
                </UButton>

                <!-- Conditions button -->
                <button
                  v-if="isDm || p.userId === currentUserId"
                  type="button"
                  class="p-1 rounded text-zinc-400 hover:text-amber-300 hover:bg-zinc-800"
                  title="Añadir buff / debuff / condición"
                  @click="$emit('openConditions', p)"
                >
                  <UIcon name="i-heroicons-sparkles" class="w-3.5 h-3.5" />
                </button>

                <!-- DM hide/reveal enemy -->
                <button
                  v-if="isDm && p.type === 'enemy'"
                  type="button"
                  class="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  :title="p.isHiddenFromPlayers ? 'Revelar a jugadores' : 'Ocultar a jugadores'"
                  @click="$emit('battleAction', 'toggle_hidden', { participantId: p.id, hidden: !p.isHiddenFromPlayers })"
                >
                  <UIcon :name="p.isHiddenFromPlayers ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'" class="w-3.5 h-3.5" />
                </button>

                <!-- DM remove -->
                <button
                  v-if="isDm"
                  type="button"
                  class="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-800"
                  title="Quitar del combate"
                  @click="$emit('battleAction', 'remove_participant', { participantId: p.id })"
                >
                  <UIcon name="i-heroicons-trash" class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- HP Micro Bar -->
            <div class="w-full h-1.5 rounded-full bg-zinc-950 overflow-hidden">
              <div
                class="h-full transition-all duration-300"
                :class="p.type === 'enemy' ? 'bg-rose-500' : 'bg-emerald-500'"
                :style="{ width: `${Math.max(0, Math.min(100, (p.hitPoints.current / Math.max(1, p.hitPoints.max)) * 100))}%` }"
              />
            </div>

            <!-- Active Conditions Row -->
            <div v-if="p.conditions.length > 0" class="flex flex-wrap gap-1" @click.stop>
              <span
                v-for="c in p.conditions"
                :key="c.id"
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[10px] border"
                :class="c.kind === 'buff'
                  ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                  : c.kind === 'debuff'
                    ? 'bg-rose-950/60 border-rose-700/60 text-rose-300'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-300'"
              >
                {{ c.name }}<span v-if="c.durationRounds" class="opacity-70">({{ c.durationRounds }}r)</span>
                <button
                  v-if="isDm || p.userId === currentUserId"
                  type="button"
                  class="hover:text-white ml-0.5"
                  @click="$emit('battleAction', 'remove_condition', { targetId: p.id, conditionId: c.id })"
                >
                  ×
                </button>
              </span>
            </div>

            <!-- DM Quick HP Adjust Row (when selected) -->
            <div
              v-if="isDm && selectedTargetId === p.id"
              class="pt-1.5 border-t border-zinc-800/80 flex items-center gap-1.5 font-mono"
              @click.stop
            >
              <input
                v-model.number="dmHpAmount"
                type="number"
                min="1"
                class="w-14 px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs text-center"
              />
              <button
                type="button"
                class="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-700 text-rose-200 hover:bg-rose-900 text-[11px]"
                @click="$emit('battleAction', 'adjust_hp', { targetId: p.id, damage: dmHpAmount })"
              >
                -{{ dmHpAmount }} Daño
              </button>
              <button
                type="button"
                class="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-700 text-emerald-200 hover:bg-emerald-900 text-[11px]"
                @click="$emit('battleAction', 'adjust_hp', { targetId: p.id, healing: dmHpAmount })"
              >
                +{{ dmHpAmount }} Curar
              </button>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 border border-dashed border-zinc-800 rounded text-zinc-500 font-mono">
          {{ isDm ? 'Tocá "Preparar Combate" para armar el encuentro y colocar tokens.' : 'Sin combate activo. Esperando al DM.' }}
        </div>

        <!-- DM Enemy Attack Launcher (attack any player with full auto-damage & debuffs!) -->
        <div
          v-if="isDm && selectedTarget && battleState?.phase === 'combat'"
          class="p-2.5 rounded border border-zinc-800 bg-zinc-900/60 space-y-2"
        >
          <div class="font-mono text-[10px] uppercase tracking-wider text-rose-400">
            Ataque Rápido del DM → {{ selectedTarget.name }}
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <UInput v-model="dmAttack.name" placeholder="Ej. Garra, Flecha" size="2xs" />
            <USelect
              v-model="dmAttack.rollMode"
              :options="[
                { label: 'Normal', value: 'normal' },
                { label: 'Ventaja', value: 'advantage' },
                { label: 'Desventaja', value: 'disadvantage' }
              ]"
              size="2xs"
            />
          </div>
          <div class="grid grid-cols-3 gap-1.5 font-mono">
            <UInput v-model.number="dmAttack.bonus" type="number" placeholder="+Atq" size="2xs" />
            <UInput v-model="dmAttack.damage" placeholder="1d6+2" size="2xs" />
            <UButton color="rose" size="2xs" block :loading="isBusy" @click="executeDmAttack">
              Atacar
            </UButton>
          </div>
        </div>
      </div>

      <!-- ===================================== -->
      <!-- TAB 2: MI FICHA / PERSONAJE           -->
      <!-- ===================================== -->
      <div v-else-if="activeTab === 'sheet'" class="space-y-3">
        <!-- Character selector if user owns multiple -->
        <div v-if="userCharacters.length > 1" class="space-y-1">
          <label class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Personaje Activo</label>
          <USelect
            :model-value="activeCharacter?.id"
            :options="userCharacters.map(c => ({ label: `${c.characterName} (Nv.${c.classLevel || 1})`, value: c.id }))"
            size="xs"
            @update:model-value="$emit('selectCharacter', $event)"
          />
        </div>

        <template v-if="activeCharacter">
          <!-- Attributes Grid (click to roll!) -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              <span>Atributos</span>
              <span>Click para tirar</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 font-mono tabular-nums">
              <button
                v-for="ab in abilityKeys"
                :key="ab.key"
                type="button"
                class="p-2 rounded border border-zinc-800 bg-zinc-900/70 hover:border-sky-500/70 text-center transition-colors"
                @click="$emit('rollAbility', ab.label, abilityMod(activeCharacter[ab.key] || 10))"
              >
                <div class="text-[10px] text-zinc-400">{{ ab.abbr }}</div>
                <div class="text-sm font-bold text-zinc-100">
                  {{ formatMod(abilityMod(activeCharacter[ab.key] || 10)) }}
                </div>
                <div class="text-[10px] text-zinc-500">{{ activeCharacter[ab.key] || 10 }}</div>
              </button>
            </div>
          </div>

          <!-- Saving Throws -->
          <div class="space-y-1">
            <div class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Tiradas de Salvación</div>
            <div class="grid grid-cols-2 gap-1 font-mono tabular-nums">
              <button
                v-for="ab in abilityKeys"
                :key="`sv_${ab.key}`"
                type="button"
                class="flex items-center justify-between px-2 py-1.5 rounded border border-zinc-800 bg-zinc-900/50 hover:border-emerald-500/60"
                @click="$emit('rollSave', ab.label, saveMod(ab.key))"
              >
                <span class="text-zinc-300 flex items-center gap-1">
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="isSaveProficient(ab.key) ? 'bg-emerald-500' : 'bg-zinc-700'"
                  />
                  {{ ab.abbr }}
                </span>
                <span class="font-semibold text-zinc-100">{{ formatMod(saveMod(ab.key)) }}</span>
              </button>
            </div>
          </div>

          <!-- Searchable Skills -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Habilidades</span>
              <input
                v-model="skillQuery"
                type="text"
                placeholder="Buscar..."
                class="w-28 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div class="max-h-48 overflow-y-auto space-y-1 pr-0.5 font-mono tabular-nums">
              <button
                v-for="sk in filteredSkills"
                :key="sk.key"
                type="button"
                class="w-full flex items-center justify-between px-2 py-1 rounded border border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-600 text-left"
                @click="$emit('rollSkill', sk.label, skillMod(sk))"
              >
                <span class="font-sans text-zinc-200 truncate flex items-center gap-1.5">
                  <span
                    class="w-1.5 h-1.5 rounded-full shrink-0"
                    :class="sk.expertise ? 'bg-amber-400' : sk.proficient ? 'bg-emerald-500' : 'bg-zinc-700'"
                  />
                  {{ sk.label }}
                </span>
                <span class="text-zinc-200 font-semibold">{{ formatMod(skillMod(sk)) }}</span>
              </button>
            </div>
          </div>

          <!-- Inventory & Currency -->
          <div class="space-y-1.5 pt-1 border-t border-zinc-800/80">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Inventario ({{ activeCharacter.inventory?.length || 0 }})
              </span>
              <input
                v-if="(activeCharacter.inventory?.length || 0) > 4"
                v-model="inventoryQuery"
                type="text"
                placeholder="Filtrar..."
                class="w-28 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 focus:outline-none focus:border-zinc-600"
              />
            </div>

            <!-- Coins Row -->
            <div
              v-if="hasAnyCoins"
              class="grid grid-cols-4 gap-1 font-mono tabular-nums text-[10px] text-center"
            >
              <div class="px-1.5 py-1 rounded border border-zinc-800 bg-zinc-900/50">
                <span class="text-zinc-500 block">PP</span>
                <span class="text-zinc-100 font-semibold">{{ activeCharacter.platinumCoins || 0 }}</span>
              </div>
              <div class="px-1.5 py-1 rounded border border-zinc-800 bg-zinc-900/50">
                <span class="text-amber-500 block">GP</span>
                <span class="text-amber-300 font-semibold">{{ activeCharacter.goldCoins || 0 }}</span>
              </div>
              <div class="px-1.5 py-1 rounded border border-zinc-800 bg-zinc-900/50">
                <span class="text-zinc-400 block">SP</span>
                <span class="text-zinc-200 font-semibold">{{ activeCharacter.silverCoins || 0 }}</span>
              </div>
              <div class="px-1.5 py-1 rounded border border-zinc-800 bg-zinc-900/50">
                <span class="text-orange-400 block">CP</span>
                <span class="text-orange-300 font-semibold">{{ activeCharacter.copperCoins || 0 }}</span>
              </div>
            </div>

            <!-- Inventory Items List -->
            <div
              v-if="filteredInventory.length > 0"
              class="max-h-52 overflow-y-auto space-y-1 pr-0.5"
            >
              <div
                v-for="(item, idx) in filteredInventory"
                :key="item.id || idx"
                class="p-2 rounded border border-zinc-800 bg-zinc-900/40 space-y-0.5"
              >
                <div class="flex items-center justify-between gap-1.5">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span
                      v-if="item.equipped"
                      class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                      title="Equipado"
                    />
                    <span
                      class="font-medium truncate"
                      :class="item.tier ? getTierClasses(item.tier).text : 'text-zinc-100'"
                    >
                      {{ item.name }}
                    </span>
                  </div>
                  <div class="flex items-center gap-1 shrink-0 font-mono text-[10px]">
                    <span v-if="item.equipped" class="px-1 py-0.2 rounded bg-emerald-950/70 border border-emerald-700/60 text-emerald-300">
                      Eq
                    </span>
                    <span class="px-1.5 py-0.2 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 tabular-nums">
                      ×{{ item.quantity || 1 }}
                    </span>
                  </div>
                </div>
                <p
                  v-if="item.notes || item.description"
                  class="text-[11px] text-zinc-400 leading-snug line-clamp-2"
                >
                  {{ item.notes || item.description }}
                </p>
              </div>
            </div>
            <div v-else class="text-[11px] font-mono text-zinc-500 py-2 text-center border border-dashed border-zinc-800 rounded">
              Sin objetos en el inventario.
            </div>
          </div>

          <!-- Combat Actions & Uses -->
          <div v-if="activeCharacter.combatActions?.length" class="space-y-1">
            <div class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Acciones de Combate</div>
            <div
              v-for="(act, idx) in activeCharacter.combatActions"
              :key="act.id || idx"
              class="p-2 rounded border border-zinc-800 bg-zinc-900/50"
            >
              <div class="flex items-center justify-between font-mono">
                <span class="font-sans font-semibold text-zinc-100">{{ act.name }}</span>
                <span v-if="act.maxUses > 0" class="text-[11px] text-amber-400">
                  {{ act.currentUses }}/{{ act.maxUses }}
                </span>
              </div>
              <p v-if="act.description" class="text-[11px] text-zinc-400 mt-0.5">{{ act.description }}</p>
            </div>
          </div>
        </template>

        <div v-else class="text-center py-8 border border-dashed border-zinc-800 rounded text-zinc-500 font-mono">
          {{ isDm ? 'Vista de DM: seleccioná un participante en Combate para ver sus stats o atacarlo.' : 'No tenés un personaje asignado todavía.' }}
        </div>
      </div>

      <!-- ===================================== -->
      <!-- TAB 3: DADOS & LOG CON DESHACER       -->
      <!-- ===================================== -->
      <div v-else-if="activeTab === 'dice'" class="space-y-3">
        <!-- Compact Multi-Dice Custom Roller -->
        <div class="p-2.5 rounded border border-zinc-800 bg-zinc-900/60 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Tirador Libre</span>
            <button
              v-if="totalSelectedDice > 0"
              type="button"
              class="text-[10px] font-mono text-zinc-400 hover:text-zinc-100"
              @click="resetCustomDice"
            >
              Limpiar ({{ totalSelectedDice }})
            </button>
          </div>

          <div class="grid grid-cols-7 gap-1 font-mono text-center">
            <div
              v-for="d in diceCatalog"
              :key="d.type"
              class="flex flex-col items-center rounded border border-zinc-800 bg-zinc-950 p-1"
            >
              <button
                type="button"
                class="text-[10px] font-bold text-zinc-200 hover:text-amber-300"
                :title="`Click para tirar 1${d.type}`"
                @click="quickRollSingleDie(d.type, d.sides)"
              >
                {{ d.label }}
              </button>
              <div class="flex items-center gap-0.5 mt-1">
                <button type="button" class="text-zinc-500 hover:text-white px-0.5" @click="decDie(d.type)">-</button>
                <span class="text-[11px] tabular-nums text-zinc-100 w-3">{{ customDice[d.type] }}</span>
                <button type="button" class="text-zinc-500 hover:text-white px-0.5" @click="incDie(d.type)">+</button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <UInput v-model.number="customMod" type="number" placeholder="Mod 0" size="2xs" class="font-mono" />
            <USelect
              v-model="customRollMode"
              :options="[
                { label: 'Normal', value: 'normal' },
                { label: 'Ventaja', value: 'advantage' },
                { label: 'Desventaja', value: 'disadvantage' }
              ]"
              size="2xs"
            />
            <UButton
              color="rose"
              size="2xs"
              block
              :disabled="totalSelectedDice === 0"
              @click="rollCustomDice"
            >
              Tirar
            </UButton>
          </div>
          <UInput v-model="customReason" placeholder="Motivo (ej. Daño bola de fuego, Percepción...)" size="2xs" />
        </div>

        <!-- Combat Log with 1-Click DM Undo -->
        <div v-if="(battleState?.combatLog?.length || 0) > 0" class="space-y-1.5">
          <div class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            Registro de Combate
          </div>
          <div
            v-for="entry in battleState!.combatLog.slice(0, 15)"
            :key="entry.id"
            class="p-2 rounded border border-zinc-800 bg-zinc-900/50 space-y-1"
            :class="entry.undone ? 'opacity-45 line-through' : ''"
          >
            <div class="flex items-start justify-between gap-2">
              <span class="text-zinc-200 leading-snug">{{ entry.summary }}</span>
              <button
                v-if="isDm && !entry.undone && entry.previousHp !== undefined"
                type="button"
                class="shrink-0 px-1.5 py-0.5 rounded border border-amber-700/70 bg-amber-950/60 text-amber-300 font-mono text-[10px] hover:bg-amber-900/70"
                title="Restaurar HP anterior del objetivo"
                @click="$emit('battleAction', 'undo', { entryId: entry.id })"
              >
                Deshacer
              </button>
            </div>
            <div v-if="entry.breakdown.length" class="text-[10px] font-mono text-zinc-500 space-y-0.5">
              <div v-for="(b, bi) in entry.breakdown.slice(0, 3)" :key="bi">{{ b }}</div>
            </div>
          </div>
        </div>

        <!-- Roll History -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Historial de Tiradas ({{ rollHistory.length }})
            </span>
            <button
              v-if="isDm && rollHistory.length > 0"
              type="button"
              class="text-[10px] font-mono text-zinc-500 hover:text-rose-400"
              @click="$emit('clearHistory')"
            >
              Limpiar
            </button>
          </div>

          <div
            v-for="roll in rollHistory.slice(0, 25)"
            :key="roll.id"
            class="p-2 rounded border border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between gap-2"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-semibold text-zinc-200 truncate">{{ roll.userName }}</span>
                <span class="text-zinc-500 truncate">{{ roll.description }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-1 mt-1 font-mono text-[10px]">
                <span
                  v-for="(dr, di) in roll.diceResults"
                  :key="di"
                  class="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800"
                  :class="dr.isSelectedDie === false ? 'line-through text-zinc-600' : dr.result === 20 ? 'text-emerald-400 border-emerald-700' : dr.result === 1 ? 'text-rose-400 border-rose-700' : 'text-zinc-200'"
                >
                  {{ dr.type }}:{{ dr.result }}
                </span>
              </div>
            </div>
            <span
              class="text-lg font-mono font-bold tabular-nums shrink-0"
              :class="roll.isCritical ? (roll.criticalType === 'success' ? 'text-emerald-400' : 'text-rose-400') : 'text-zinc-100'"
            >
              {{ roll.total }}
            </span>
          </div>
        </div>
      </div>

      <!-- ===================================== -->
      <!-- TAB 4: ESCENAS Y MÚSICA YOUTUBE       -->
      <!-- ===================================== -->
      <div v-else-if="activeTab === 'media'" class="space-y-4">
        <!-- Synchronized YouTube Playlist Section -->
        <div class="p-2.5 rounded border border-zinc-800 bg-zinc-900/60 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <UIcon name="i-heroicons-musical-note" class="w-3.5 h-3.5 text-emerald-400" />
              Música YouTube (Sincronizada)
            </span>
            <span v-if="musicState?.isPlaying" class="text-[10px] font-mono text-emerald-400">EN VIVO</span>
          </div>

          <!-- DM Playlist / Video URL Importer -->
          <div v-if="isDm" class="space-y-2">
            <UInput
              v-model="ytUrl"
              placeholder="Pegá link de playlist o video de YouTube..."
              size="xs"
            />
            <div class="flex items-center justify-between gap-2">
              <label class="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer">
                <input v-model="replaceQueue" type="checkbox" class="rounded bg-zinc-900 border-zinc-700 accent-emerald-500" />
                <span>Reemplazar cola</span>
              </label>
              <UButton
                color="emerald"
                size="2xs"
                icon="i-heroicons-plus"
                :loading="isImportingMusic"
                :disabled="!ytUrl.trim()"
                @click="handleImportYouTube"
              >
                Importar y Sonar
              </UButton>
            </div>

            <!-- Master Transport & Volume -->
            <div class="flex items-center justify-between pt-2 border-t border-zinc-800/80">
              <div class="flex items-center gap-1">
                <UButton color="gray" variant="ghost" size="2xs" icon="i-heroicons-backward" @click="$emit('musicControl', { type: 'prev' })" />
                <UButton
                  :color="musicState?.isPlaying ? 'amber' : 'emerald'"
                  size="2xs"
                  :icon="musicState?.isPlaying ? 'i-heroicons-pause' : 'i-heroicons-play'"
                  @click="$emit('musicControl', { type: musicState?.isPlaying ? 'pause' : 'resume' })"
                />
                <UButton color="gray" variant="ghost" size="2xs" icon="i-heroicons-stop" @click="$emit('musicControl', { type: 'stop' })" />
                <UButton color="gray" variant="ghost" size="2xs" icon="i-heroicons-forward" @click="$emit('musicControl', { type: 'next' })" />
              </div>
              <div class="flex items-center gap-1 font-mono text-[10px]">
                <button
                  type="button"
                  class="px-1.5 py-0.5 rounded border"
                  :class="musicState?.loop ? 'border-emerald-600 text-emerald-300 bg-emerald-950/50' : 'border-zinc-800 text-zinc-500'"
                  @click="$emit('musicControl', { type: 'toggleLoop' })"
                >
                  Loop
                </button>
                <button
                  type="button"
                  class="px-1.5 py-0.5 rounded border"
                  :class="musicState?.shuffle ? 'border-sky-600 text-sky-300 bg-sky-950/50' : 'border-zinc-800 text-zinc-500'"
                  @click="$emit('musicControl', { type: 'toggleShuffle' })"
                >
                  Mix
                </button>
              </div>
            </div>

            <div class="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
              <span>Vol DM:</span>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                :value="musicState?.volume ?? 55"
                class="flex-1 h-1.5 bg-zinc-800 rounded accent-emerald-500"
                @change="$emit('musicControl', { type: 'volume', volume: Number(($event.target as HTMLInputElement).value) })"
              />
              <span class="w-8 text-right tabular-nums">{{ musicState?.volume ?? 55 }}%</span>
            </div>
          </div>

          <!-- Playlist Track List -->
          <div class="max-h-52 overflow-y-auto space-y-1">
            <div
              v-for="(track, idx) in musicState?.playlist || []"
              :key="track.id"
              class="flex items-center gap-2 p-1.5 rounded border text-xs transition-colors"
              :class="musicState?.currentTrack?.id === track.id
                ? 'border-emerald-600/70 bg-emerald-950/25 text-zinc-100'
                : 'border-zinc-800 bg-zinc-950/60 text-zinc-300'"
            >
              <img
                v-if="track.thumbnail"
                :src="track.thumbnail"
                alt=""
                class="w-9 h-7 object-cover rounded shrink-0 border border-zinc-800"
              />
              <div class="min-w-0 flex-1">
                <div class="truncate font-medium">{{ track.title }}</div>
                <div class="text-[10px] text-zinc-500 truncate">{{ track.artist || 'YouTube' }}</div>
              </div>
              <div v-if="isDm" class="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  class="p-1 rounded text-emerald-400 hover:bg-zinc-800"
                  title="Reproducir"
                  @click="$emit('musicControl', { type: 'playTrack', index: idx })"
                >
                  <UIcon name="i-heroicons-play" class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  class="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-800"
                  title="Quitar"
                  @click="$emit('musicControl', { type: 'removeTrack', trackId: track.id })"
                >
                  <UIcon name="i-heroicons-x-mark" class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Scene Library (DM) -->
        <div v-if="isDm" class="p-2.5 rounded border border-zinc-800 bg-zinc-900/60 space-y-2">
          <div class="flex items-center justify-between gap-1">
            <span class="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Escenas ({{ scenes.length }})
            </span>
            <div class="flex items-center gap-1">
              <UButton
                color="amber"
                variant="soft"
                size="2xs"
                icon="i-heroicons-map"
                title="Cargar los 6 escenarios de Pilotes (Palermo, Opus, Puerto, Lafe, Castillo y Mapa General)"
                @click="$emit('loadPilotesPack')"
              >
                Pack Pilotes
              </UButton>
              <UButton color="sky" variant="soft" size="2xs" icon="i-heroicons-plus" @click="$emit('createScene')">
                Nueva
              </UButton>
            </div>
          </div>

          <!-- 1-click spawn encounter for the active Pilotes scenario -->
          <div
            v-if="activeSceneHasPresetEncounter"
            class="flex items-center justify-between gap-2 p-2 rounded border border-rose-900/60 bg-rose-950/20"
          >
            <div class="text-[11px] text-rose-200 leading-tight">
              <span class="font-semibold block">Encuentro listo para probar</span>
              <span class="text-[10px] text-zinc-400">Coloca enemigos temáticos en este mapa</span>
            </div>
            <UButton
              color="rose"
              size="2xs"
              icon="i-heroicons-bolt"
              :loading="isBusy"
              @click="$emit('spawnScenarioEncounter')"
            >
              Spawnear
            </UButton>
          </div>

          <div class="space-y-1.5">
            <div
              v-for="s in scenes"
              :key="s.id"
              class="flex items-center gap-2 p-1.5 rounded border transition-colors"
              :class="s.isActive ? 'border-sky-500/70 bg-sky-950/20' : 'border-zinc-800 bg-zinc-950/60'"
            >
              <div class="w-10 h-8 rounded bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
                <img v-if="s.mapImageUrl" :src="s.mapImageUrl" alt="" class="w-full h-full object-cover" />
                <UIcon v-else name="i-heroicons-map" class="w-4 h-4 text-zinc-600" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="font-semibold text-zinc-100 truncate">{{ s.name }}</div>
                <div class="text-[10px] font-mono text-zinc-500">{{ s.tokenCount }} tokens</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <UButton
                  v-if="!s.isActive"
                  color="white"
                  variant="soft"
                  size="2xs"
                  @click="$emit('activateScene', s.id)"
                >
                  Activar
                </UButton>
                <span v-else class="text-[10px] font-mono text-sky-400 px-1.5">Activa</span>
                <button
                  v-if="s.isActive"
                  type="button"
                  class="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800"
                  title="Editar mapa y grilla"
                  @click="$emit('editActiveScene')"
                >
                  <UIcon name="i-heroicons-cog-6-tooth" class="w-3.5 h-3.5" />
                </button>
                <button
                  v-if="scenes.length > 1"
                  type="button"
                  class="p-1 text-zinc-500 hover:text-rose-400 rounded hover:bg-zinc-800"
                  title="Eliminar escena"
                  @click="$emit('deleteScene', s.id)"
                >
                  <UIcon name="i-heroicons-trash" class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type {
  DiceRoll
} from '~/types/dice'
import type {
  DieType,
  MapToken,
  RollMode,
  SyncMusicState,
  VttBattleParticipant,
  VttBattleState,
  VttScene
} from '~/types/vtt'
import type { RoomRosterUser, SceneSummary } from '~/composables/useVttArena'
import { getAbilityModifier, getFormattedBonus, getTierClasses, standardSkills } from '~/utils/characterConstants'
import { PILOTES_SCENARIOS } from '~/utils/pilotesScenarios'

interface Props {
  isDm: boolean
  currentUserId: string
  roomUsers: RoomRosterUser[]
  activeScene: VttScene | null
  battleState: VttBattleState | null
  selectedTargetId: string | null
  selectedTarget: VttBattleParticipant | null
  activeCharacter: any | null
  userCharacters: any[]
  rollHistory: readonly DiceRoll[]
  musicState: SyncMusicState | null
  scenes: SceneSummary[]
  isBusy: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  selectTarget: [id: string]
  selectCharacter: [id: string]
  focusToken: [token: MapToken]
  syncPlayersToMap: [userId?: string]
  battleAction: [action: string, payload?: Record<string, any>]
  executeDmAttack: [payload: any]
  openAddEnemy: []
  openConditions: [participant: VttBattleParticipant]
  rollAbility: [label: string, mod: number]
  rollSave: [label: string, mod: number]
  rollSkill: [name: string, mod: number]
  rollCustomDice: [payload: { dice: Record<DieType, number>; modifier: number; rollMode: RollMode; reason: string }]
  clearHistory: []
  importYouTube: [url: string, replaceQueue: boolean]
  musicControl: [payload: Record<string, any>]
  createScene: []
  editActiveScene: []
  activateScene: [sceneId: string]
  deleteScene: [sceneId: string]
  loadPilotesPack: []
  spawnScenarioEncounter: []
}>()

const activeTab = ref<'combat' | 'sheet' | 'dice' | 'media'>('combat')

const tabs = [
  { id: 'combat' as const, label: 'Combate', icon: 'i-heroicons-shield-exclamation' },
  { id: 'sheet' as const, label: 'Ficha', icon: 'i-heroicons-identification' },
  { id: 'dice' as const, label: 'Dados', icon: 'i-heroicons-cube' },
  { id: 'media' as const, label: 'Escenas', icon: 'i-heroicons-musical-note' }
]

const dmHpAmount = ref(5)
const dmAttack = reactive({
  name: 'Ataque Enemigo',
  bonus: 4,
  damage: '1d6+2',
  rollMode: 'normal' as RollMode
})

// Custom dice state
const diceCatalog: Array<{ type: DieType; label: string; sides: number }> = [
  { type: 'd4', label: 'd4', sides: 4 },
  { type: 'd6', label: 'd6', sides: 6 },
  { type: 'd8', label: 'd8', sides: 8 },
  { type: 'd10', label: 'd10', sides: 10 },
  { type: 'd12', label: 'd12', sides: 12 },
  { type: 'd20', label: 'd20', sides: 20 },
  { type: 'd100', label: 'd%', sides: 100 }
]

const customDice = reactive<Record<DieType, number>>({
  d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 1, d100: 0
})
const customMod = ref(0)
const customRollMode = ref<RollMode>('normal')
const customReason = ref('')

// Music importer state
const ytUrl = ref('')
const replaceQueue = ref(false)
const isImportingMusic = ref(false)

const activeSceneHasPresetEncounter = computed(() => {
  const active = props.scenes.find(s => s.isActive)
  if (!active) return false
  const preset = PILOTES_SCENARIOS.find(
    p => p.name.toLowerCase() === active.name.toLowerCase() || p.mapImageUrl === active.mapImageUrl
  )
  return Boolean(preset && preset.sampleEncounter.length > 0)
})

const totalSelectedDice = computed(() =>
  Object.values(customDice).reduce((sum, n) => sum + n, 0)
)

const orderedParticipants = computed<VttBattleParticipant[]>(() => {
  if (!props.battleState) return []
  if (props.battleState.phase === 'combat' && props.battleState.initiativeOrder.length > 0) {
    return props.battleState.initiativeOrder
  }
  return props.battleState.participants || []
})

const unaddedRoomPlayers = computed(() => {
  const inBattleIds = new Set((props.battleState?.participants || []).map(p => p.userId || p.id))
  return props.roomUsers.filter(u => u.role === 'Player' && !inBattleIds.has(u.userId))
})

const roomRosterWithPositions = computed(() => {
  const tokens = props.activeScene?.tokens || []
  const cell = Math.max(16, props.activeScene?.grid?.cellSize || 64)
  return props.roomUsers
    .map(user => {
      const token = tokens.find(
        t => t.ownerUserId === user.userId || (t.type === 'player' && t.participantId === user.userId)
      ) || null
      return {
        user,
        isOnline: user.isOnline !== false,
        displayName: user.role === 'Player'
          ? (token?.label || user.characterName || user.name)
          : user.name,
        token,
        gridCol: token ? Math.max(1, Math.floor(token.x / cell) + 1) : 0,
        gridRow: token ? Math.max(1, Math.floor(token.y / cell) + 1) : 0
      }
    })
    .sort((a, b) => {
      // Players online first, then players offline, then DM
      if (a.user.role !== b.user.role) return a.user.role === 'Player' ? -1 : 1
      return Number(b.isOnline) - Number(a.isOnline)
    })
})

const onlineUsersCount = computed(() =>
  roomRosterWithPositions.value.filter(e => e.isOnline).length
)

const roomPlayersMissingToken = computed(() =>
  roomRosterWithPositions.value.filter(e => e.user.role === 'Player' && !e.token).length
)

const battlePhaseLabel = computed(() => {
  switch (props.battleState?.phase) {
    case 'setup': return 'Preparación'
    case 'rolling_initiative': return 'Iniciativa'
    case 'combat': return `Ronda ${props.battleState.round}`
    default: return 'Inactivo'
  }
})

const battlePhaseBadgeClass = computed(() => {
  switch (props.battleState?.phase) {
    case 'combat': return 'bg-rose-950/70 border-rose-700 text-rose-300'
    case 'rolling_initiative': return 'bg-amber-950/70 border-amber-700 text-amber-300'
    case 'setup': return 'bg-sky-950/70 border-sky-700 text-sky-300'
    default: return 'bg-zinc-900 border-zinc-800 text-zinc-500'
  }
})

function isCurrentTurn(p: VttBattleParticipant, idx: number): boolean {
  if (!props.battleState?.isActive || props.battleState.phase !== 'combat') return false
  return idx === props.battleState.currentTurnIndex
}

function hpStatusWord(p: VttBattleParticipant): string {
  const pct = p.hitPoints.max > 0 ? (p.hitPoints.current / p.hitPoints.max) * 100 : 0
  if (pct <= 0) return 'Derrotado'
  if (pct <= 25) return 'Crítico'
  if (pct <= 55) return 'Malherido'
  if (pct < 100) return 'Herido'
  return 'Ileso'
}

// Character Sheet helpers
const abilityKeys = [
  { key: 'strength', abbr: 'FUE', label: 'Fuerza' },
  { key: 'dexterity', abbr: 'DES', label: 'Destreza' },
  { key: 'constitution', abbr: 'CON', label: 'Constitución' },
  { key: 'intelligence', abbr: 'INT', label: 'Inteligencia' },
  { key: 'wisdom', abbr: 'SAB', label: 'Sabiduría' },
  { key: 'charisma', abbr: 'CAR', label: 'Carisma' }
]
const skillQuery = ref('')
const inventoryQuery = ref('')

const abilityMod = (score: number) => getAbilityModifier(score)
const formatMod = (mod: number) => getFormattedBonus(mod)

function humanizeSkillName(raw: string): string {
  const clean = (raw || '').trim()
  const std = standardSkills.find(
    s => s.name.toLowerCase() === clean.toLowerCase() || s.label.toLowerCase() === clean.toLowerCase()
  )
  if (std) return std.label
  return clean
    .replace(/_/g, ' ')
    .replace(/\b\w/g, ch => ch.toUpperCase())
}

function isSaveProficient(ability: string): boolean {
  const list = props.activeCharacter?.savingThrows || []
  return Boolean(list.find((s: any) => s.ability?.toLowerCase() === ability.toLowerCase())?.proficient)
}

function saveMod(ability: string): number {
  const base = abilityMod(props.activeCharacter?.[ability] || 10)
  const prof = props.activeCharacter?.proficiencyBonus || 2
  return base + (isSaveProficient(ability) ? prof : 0)
}

const filteredSkills = computed(() => {
  const charSkills = props.activeCharacter?.skills || []
  const matchedKeys = new Set<string>()

  const merged = standardSkills.map(std => {
    const found = charSkills.find((s: any) => {
      const sn = (s.name || '').trim().toLowerCase()
      return sn === std.name.toLowerCase() || sn === std.label.toLowerCase()
    })
    if (found?.name) matchedKeys.add(found.name.trim().toLowerCase())
    return {
      key: std.name,
      name: std.name,
      label: std.label,
      ability: found?.ability || std.ability,
      proficient: Boolean(found?.proficient),
      expertise: Boolean(found?.expertise)
    }
  })

  // Also include any custom non-standard character skills formatted cleanly
  for (const cs of charSkills) {
    const rawName = (cs.name || '').trim()
    if (!rawName || matchedKeys.has(rawName.toLowerCase())) continue
    merged.push({
      key: rawName,
      name: rawName,
      label: humanizeSkillName(rawName),
      ability: cs.ability || 'strength',
      proficient: Boolean(cs.proficient),
      expertise: Boolean(cs.expertise)
    })
  }

  const q = skillQuery.value.trim().toLowerCase()
  if (!q) return merged
  return merged.filter(s => s.label.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
})

const hasAnyCoins = computed(() => {
  const c = props.activeCharacter
  if (!c) return false
  return Boolean(c.platinumCoins || c.goldCoins || c.silverCoins || c.copperCoins)
})

const filteredInventory = computed(() => {
  const items = [...(props.activeCharacter?.inventory || [])]
  // Sort equipped items first for instant visibility in combat
  items.sort((a: any, b: any) => Number(Boolean(b.equipped)) - Number(Boolean(a.equipped)))
  const q = inventoryQuery.value.trim().toLowerCase()
  if (!q) return items
  return items.filter(
    (item: any) =>
      (item.name || '').toLowerCase().includes(q) ||
      (item.notes || item.description || '').toLowerCase().includes(q)
  )
})

function skillMod(skill: { ability: string; proficient: boolean; expertise: boolean }): number {
  const map: Record<string, string> = {
    STR: 'strength', DEX: 'dexterity', CON: 'constitution',
    INT: 'intelligence', WIS: 'wisdom', CHA: 'charisma'
  }
  const field = map[skill.ability?.toUpperCase()] || skill.ability?.toLowerCase() || 'strength'
  const base = abilityMod(props.activeCharacter?.[field] || 10)
  const prof = props.activeCharacter?.proficiencyBonus || 2
  if (skill.expertise) return base + prof * 2
  if (skill.proficient) return base + prof
  return base
}

function incDie(type: DieType) { customDice[type] = Math.min(30, customDice[type] + 1) }
function decDie(type: DieType) { customDice[type] = Math.max(0, customDice[type] - 1) }
function resetCustomDice() {
  for (const k of Object.keys(customDice) as DieType[]) customDice[k] = 0
  customMod.value = 0
  customReason.value = ''
}

function quickRollSingleDie(type: DieType, _sides: number) {
  const pool: Record<DieType, number> = { d4: 0, d6: 0, d8: 0, d10: 0, d12: 0, d20: 0, d100: 0 }
  pool[type] = 1
  emit('rollCustomDice', {
    dice: pool,
    modifier: customMod.value || 0,
    rollMode: customRollMode.value,
    reason: customReason.value || `Tirada 1${type}`
  })
}

function rollCustomDice() {
  emit('rollCustomDice', {
    dice: { ...customDice },
    modifier: customMod.value || 0,
    rollMode: customRollMode.value,
    reason: customReason.value || 'Tirada personalizada'
  })
}

function executeDmAttack() {
  if (!props.selectedTarget) return
  const currentActor = props.battleState?.initiativeOrder?.[props.battleState.currentTurnIndex]
  emit('executeDmAttack', {
    attackerId: currentActor?.type === 'enemy' ? currentActor.id : 'dm',
    attackerName: currentActor?.type === 'enemy' ? currentActor.name : 'Enemigo (DM)',
    attackName: dmAttack.name || 'Ataque Enemigo',
    attackBonus: dmAttack.bonus,
    damageFormula: dmAttack.damage,
    damageType: 'cortante',
    attackForm: 'melee',
    manualRollMode: dmAttack.rollMode,
    targetId: props.selectedTarget.id
  })
}

async function handleImportYouTube() {
  if (!ytUrl.value.trim()) return
  isImportingMusic.value = true
  try {
    emit('importYouTube', ytUrl.value.trim(), replaceQueue.value)
    ytUrl.value = ''
  } finally {
    setTimeout(() => { isImportingMusic.value = false }, 400)
  }
}
</script>
