'use client'

import Dexie, { type Table } from 'dexie'
import { useSyncExternalStore } from 'react'
import { defaultState, LEGACY_KEY, migrateV1, parsePersisted, type Activity, type AppState, type MigrationReport } from './state'

type Row = { key: string; value: unknown; updatedAt: string }

class AcademyDB extends Dexie {
  kv!: Table<Row, string>
  constructor() {
    super('trading-academy-haiti')
    this.version(1).stores({ kv: 'key' })
  }
}

/** Guest profile key. Authenticated profiles will use `user:<id>` so data never mixes between users on one device. */
let PROFILE_KEY = 'profile:guest'

type Status = 'loading' | 'ready'
type Snapshot = { status: Status; state: AppState; persistent: boolean; migration: MigrationReport | null }

let db: AcademyDB | null = null
let snapshot: Snapshot = { status: 'loading', state: defaultState(), persistent: true, migration: null }
const listeners = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | null = null
let started = false

function emit() {
  for (const l of listeners) l()
}

function set(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next }
  emit()
}

async function persist() {
  if (!db || !snapshot.persistent) return
  try {
    await db.kv.put({ key: PROFILE_KEY, value: snapshot.state, updatedAt: new Date().toISOString() })
  } catch {
    set({ persistent: false })
  }
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(persist, 250)
}

export async function initStore(profile?:string) {
  const key=profile?'user:'+profile:'profile:guest'
  if(key!==PROFILE_KEY){
    if(saveTimer)clearTimeout(saveTimer)
    PROFILE_KEY=key
    started=false
    set({status:'loading',state:defaultState(),migration:null,persistent:true})
  }
  if (started) return
  started = true
  try {
    db = new AcademyDB()
    const row = await db.kv.get(PROFILE_KEY)
    if(key!==PROFILE_KEY)return
    const parsed = row ? parsePersisted(row.value) : null
    if (parsed) return set({ status: 'ready', state: parsed })

    let legacyRaw: string | null = null
    try {
      if (!profile) legacyRaw = localStorage.getItem(LEGACY_KEY)
    } catch {}
    if (legacyRaw) {
      try {
        const migrated = migrateV1(JSON.parse(legacyRaw))
        if (migrated) {
          set({ status: 'ready', state: migrated.state, migration: migrated.report })
          await persist()
          // Keep the v1 blob as a backup; mark it so it is not migrated twice.
          localStorage.setItem(`${LEGACY_KEY}-migrated`, new Date().toISOString())
          return
        }
      } catch {}
    }
    set({ status: 'ready', state: defaultState() })
  } catch {
    db = null
    set({ status: 'ready', state: defaultState(), persistent: false })
  }
}

export function getSnapshot() {
  return snapshot
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

const serverSnapshot: Snapshot = { status: 'loading', state: defaultState(), persistent: true, migration: null }

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot)
}

export function useAppState() {
  return useStore().state
}

/** Applies an update on a deep copy so React always receives a new reference. */
export function update(recipe: (draft: AppState) => void) {
  const draft = structuredClone(snapshot.state)
  recipe(draft)
  set({ state: draft })
  scheduleSave()
}

export function replaceState(next: AppState) {
  set({ state: next })
  scheduleSave()
}

export function logActivity(draft: AppState, a: Omit<Activity, 'date'>) {
  draft.progress.activity.push({ ...a, date: new Date().toISOString() })
  if (draft.progress.activity.length > 300) draft.progress.activity = draft.progress.activity.slice(-300)
}

export function dismissMigration() {
  set({ migration: null })
}

export async function resetAll() {
  set({ state: defaultState() })
  await persist()
}
