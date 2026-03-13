import { collection, getDocs, query, where, addDoc, updateDoc, deleteDoc, doc, QueryConstraint } from 'firebase/firestore'
import { db } from './config'

export async function getDocuments(collectionName: string, constraints?: QueryConstraint[]) {
  try {
    const ref = collection(db, collectionName)
    const q = constraints ? query(ref, ...constraints) : ref
    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error(`[v0] Error fetching ${collectionName}:`, error)
    return []
  }
}

export async function getDocument(collectionName: string, docId: string) {
  try {
    const snapshot = await getDocs(query(collection(db, collectionName), where('id', '==', docId)))
    if (snapshot.empty) return null
    return {
      id: snapshot.docs[0].id,
      ...snapshot.docs[0].data()
    }
  } catch (error) {
    console.error(`[v0] Error fetching document from ${collectionName}:`, error)
    return null
  }
}

export async function addDocument(collectionName: string, data: any) {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    return { id: docRef.id, ...data }
  } catch (error) {
    console.error(`[v0] Error adding document to ${collectionName}:`, error)
    return null
  }
}

export async function updateDocument(collectionName: string, docId: string, data: any) {
  try {
    const docRef = doc(db, collectionName, docId)
    await updateDoc(docRef, {
      ...data,
      updated_at: new Date().toISOString()
    })
    return { id: docId, ...data }
  } catch (error) {
    console.error(`[v0] Error updating document in ${collectionName}:`, error)
    return null
  }
}

export async function deleteDocument(collectionName: string, docId: string) {
  try {
    await deleteDoc(doc(db, collectionName, docId))
    return true
  } catch (error) {
    console.error(`[v0] Error deleting document from ${collectionName}:`, error)
    return false
  }
}
