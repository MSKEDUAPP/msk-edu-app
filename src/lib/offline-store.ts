import type { StoredQuestion } from "@/lib/quiz/types"
import type { SubjectId } from "@/content/curriculum"

export type OfflineQuiz = {
  subject: SubjectId
  topicId: string
  questions: StoredQuestion[]
}

export type OfflinePack = {
  id: string
  childId: string
  savedAt: string
  quizzes: OfflineQuiz[]
}

export type OfflineResult = {
  clientToken: string
  childId: string
  subject: SubjectId
  topicId: string
  questions: StoredQuestion[]
  responses: { questionId: string; choice: string }[]
}

const DB = "wonderquest"
const PACKS = "packs"
const OUTBOX = "outbox"

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(PACKS)) db.createObjectStore(PACKS, { keyPath: "childId" })
      if (!db.objectStoreNames.contains(OUTBOX)) db.createObjectStore(OUTBOX, { keyPath: "clientToken" })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function requestToPromise<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function savePack(pack: OfflinePack) {
  const db = await openDb()
  await requestToPromise(db.transaction(PACKS, "readwrite").objectStore(PACKS).put(pack))
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.ready
    registration.active?.postMessage({ type: "cache-pack-page", url: `/saved/${pack.childId}` })
  }
}

export async function loadPack(childId: string) {
  const db = await openDb()
  return requestToPromise(
    db.transaction(PACKS, "readonly").objectStore(PACKS).get(childId) as IDBRequest<OfflinePack | undefined>,
  )
}

export async function queueResult(result: OfflineResult) {
  const db = await openDb()
  await requestToPromise(db.transaction(OUTBOX, "readwrite").objectStore(OUTBOX).put(result))
}

export async function pendingResults(childId: string) {
  const db = await openDb()
  const all = await requestToPromise(
    db.transaction(OUTBOX, "readonly").objectStore(OUTBOX).getAll() as IDBRequest<OfflineResult[]>,
  )
  return all.filter((item) => item.childId === childId)
}

export async function dropResult(clientToken: string) {
  const db = await openDb()
  await requestToPromise(db.transaction(OUTBOX, "readwrite").objectStore(OUTBOX).delete(clientToken))
}
