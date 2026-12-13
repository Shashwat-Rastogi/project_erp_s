const DB_NAME = 'abes-erp-assignments-files-db'
const DB_VERSION = 1
const STORE_NAME = 'files'

function openFilesDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'fileId' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Failed to open file store.'))
  })
}

export async function saveBinaryFile({ fileId, blob, fileName, mimeType, sizeBytes }) {
  const db = await openFilesDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put({
      fileId,
      blob,
      fileName,
      mimeType,
      sizeBytes,
      uploadedAt: new Date().toISOString(),
    })
    tx.oncomplete = () => {
      db.close()
      resolve({ fileId, fileName, mimeType, sizeBytes })
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error || new Error('Unable to save file in IndexedDB.'))
    }
  })
}

export async function getBinaryFile(fileId) {
  if (!fileId) return null
  const db = await openFilesDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.get(fileId)
    request.onsuccess = () => {
      db.close()
      resolve(request.result || null)
    }
    request.onerror = () => {
      db.close()
      reject(request.error || new Error('Unable to read file from IndexedDB.'))
    }
  })
}

export async function deleteBinaryFile(fileId) {
  if (!fileId) return
  const db = await openFilesDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.delete(fileId)
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error || new Error('Unable to delete file from IndexedDB.'))
    }
  })
}

export async function listAllBinaryFileIds() {
  const db = await openFilesDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAllKeys()
    request.onsuccess = () => {
      db.close()
      resolve(request.result || [])
    }
    request.onerror = () => {
      db.close()
      reject(request.error || new Error('Unable to list IndexedDB file keys.'))
    }
  })
}

export async function cleanupOrphanedBinaryFiles(referencedFileIds = []) {
  const referenced = new Set((referencedFileIds || []).filter(Boolean))
  const allKeys = await listAllBinaryFileIds()
  const orphanedKeys = allKeys.filter((key) => !referenced.has(key))

  if (orphanedKeys.length === 0) {
    return { scanned: allKeys.length, removedIds: [] }
  }

  await Promise.all(orphanedKeys.map((fileId) => deleteBinaryFile(fileId)))
  return { scanned: allKeys.length, removedIds: orphanedKeys }
}

export async function clearAllBinaryFiles() {
  const db = await openFilesDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.clear()
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error || new Error('Unable to clear IndexedDB file store.'))
    }
  })
}
