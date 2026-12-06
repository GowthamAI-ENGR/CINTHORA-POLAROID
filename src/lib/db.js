import { openDB } from 'idb'
import { uid } from './utils'

const DB_NAME = 'polaroid-studio'
const DB_VERSION = 1

let dbPromise = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          const store = db.createObjectStore('projects', { keyPath: 'id' })
          store.createIndex('updatedAt', 'updatedAt')
        }
        if (!db.objectStoreNames.contains('assets')) {
          db.createObjectStore('assets', { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function putAsset(asset) {
  const db = await getDB()
  await db.put('assets', asset)
  return asset
}

export async function putAssets(assets) {
  if (!assets?.length) return
  const db = await getDB()
  const tx = db.transaction('assets', 'readwrite')
  await Promise.all(assets.map((asset) => tx.store.put(asset)))
  await tx.done
}

export async function getAsset(id) {
  if (!id) return null
  const db = await getDB()
  return db.get('assets', id)
}

export async function getAssets(ids = []) {
  if (!ids.length) return []
  const db = await getDB()
  const tx = db.transaction('assets')
  const results = await Promise.all(ids.map((id) => tx.store.get(id)))
  await tx.done
  return results.filter(Boolean)
}

export async function deleteAsset(id) {
  const db = await getDB()
  await db.delete('assets', id)
}

export async function saveProject(project) {
  const db = await getDB()
  const now = Date.now()
  const record = {
    id: project.id || uid('project'),
    name: project.name || 'Untitled',
    thumbnail: project.thumbnail || '',
    doc: project.doc,
    createdAt: project.createdAt || now,
    updatedAt: now,
    favorite: project.favorite || false,
    templateId: project.templateId || null,
  }
  await db.put('projects', record)
  return record
}

export async function listProjects() {
  const db = await getDB()
  const all = await db.getAll('projects')
  return all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
}

export async function getProject(id) {
  const db = await getDB()
  return db.get('projects', id)
}

export async function deleteProject(id) {
  const db = await getDB()
  await db.delete('projects', id)
}

export async function updateProject(id, patch) {
  const db = await getDB()
  const existing = await db.get('projects', id)
  if (!existing) return null
  const updated = { ...existing, ...patch, updatedAt: patch.updatedAt || Date.now() }
  await db.put('projects', updated)
  return updated
}

export async function duplicateProject(id) {
  const existing = await getProject(id)
  if (!existing) return null
  return saveProject({
    ...existing,
    id: uid('project'),
    name: `${existing.name} copy`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    favorite: false,
  })
}

export async function saveProjectWithAssets({ project, assets }) {
  if (assets?.length) await putAssets(assets)
  return saveProject(project)
}
