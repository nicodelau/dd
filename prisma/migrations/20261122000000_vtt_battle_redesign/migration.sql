-- Migration: VTT Tactical Battle Arena Redesign
-- Adds persistent tactical scenes (maps, grids, tokens, fog of war, drawings, AoE templates),
-- DM handouts library, enhanced combat state (conditions, temp HP, hidden enemies, combat log undo),
-- and YouTube playlist metadata on music tracks.

ALTER TABLE "battle_participants"
  ADD COLUMN IF NOT EXISTS "hasRolledInitiative" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "tempHp" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "isHidden" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "avatar" TEXT,
  ADD COLUMN IF NOT EXISTS "conditions" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "resistances" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "vulnerabilities" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "immunities" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "tokenColor" TEXT,
  ADD COLUMN IF NOT EXISTS "tokenSize" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "battle_sessions"
  ADD COLUMN IF NOT EXISTS "currentTurnIndex" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "hideEnemyAc" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "hideEnemyHpNumbers" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "combatLog" JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE "music_tracks"
  ADD COLUMN IF NOT EXISTS "videoId" TEXT,
  ADD COLUMN IF NOT EXISTS "playlistId" TEXT,
  ADD COLUMN IF NOT EXISTS "category" TEXT DEFAULT 'custom';

CREATE TABLE IF NOT EXISTS "vtt_scenes" (
  "id" TEXT NOT NULL,
  "roomId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "mapImageUrl" TEXT,
  "mapWidth" INTEGER NOT NULL DEFAULT 1920,
  "mapHeight" INTEGER NOT NULL DEFAULT 1080,
  "gridConfig" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "fogEnabled" BOOLEAN NOT NULL DEFAULT false,
  "fogBaseCovered" BOOLEAN NOT NULL DEFAULT false,
  "fogShapes" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "tokens" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "drawings" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "templates" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "vtt_scenes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "vtt_scenes_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "dice_rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "vtt_scenes_roomId_idx" ON "vtt_scenes"("roomId");

CREATE TABLE IF NOT EXISTS "room_handouts" (
  "id" TEXT NOT NULL,
  "roomId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "caption" TEXT,
  "sharedBy" TEXT NOT NULL,
  "isVisibleToAll" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "room_handouts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "room_handouts_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "dice_rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "room_handouts_roomId_idx" ON "room_handouts"("roomId");
