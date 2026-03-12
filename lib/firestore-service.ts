import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Query,
  DocumentData,
  Firestore,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  PartyDocument,
  CandidateDocument,
  UserDiagnosisDocument,
  DistrictDocument,
  PolicyDocument,
  COLLECTIONS,
  DEFAULT_PARTIES,
} from '@/lib/firestore-schema';

// ===== PARTY OPERATIONS =====
export async function getParties(): Promise<PartyDocument[]> {
  try {
    const partiesRef = collection(db, COLLECTIONS.PARTIES);
    const snapshot = await getDocs(partiesRef);
    return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as PartyDocument));
  } catch (error) {
    console.error('Error fetching parties:', error);
    return DEFAULT_PARTIES;
  }
}

export async function getPartyById(partyId: string): Promise<PartyDocument | null> {
  try {
    const docRef = doc(db, COLLECTIONS.PARTIES, partyId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { ...docSnap.data(), id: docSnap.id } as PartyDocument : null;
  } catch (error) {
    console.error('Error fetching party:', error);
    return null;
  }
}

export async function initializeParties(): Promise<void> {
  try {
    const partiesRef = collection(db, COLLECTIONS.PARTIES);
    const snapshot = await getDocs(partiesRef);

    // Only initialize if no parties exist
    if (snapshot.empty) {
      for (const party of DEFAULT_PARTIES) {
        await setDoc(doc(partiesRef, party.id), {
          ...party,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
  } catch (error) {
    console.error('Error initializing parties:', error);
  }
}

// ===== CANDIDATE OPERATIONS =====
export async function getCandidates(districtId?: string): Promise<CandidateDocument[]> {
  try {
    const candidatesRef = collection(db, COLLECTIONS.CANDIDATES);
    let q: Query<DocumentData>;

    if (districtId) {
      q = query(candidatesRef, where('district', '==', districtId));
    } else {
      q = query(candidatesRef, orderBy('name'));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as CandidateDocument));
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return [];
  }
}

export async function getCandidateById(candidateId: string): Promise<CandidateDocument | null> {
  try {
    const docRef = doc(db, COLLECTIONS.CANDIDATES, candidateId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { ...docSnap.data(), id: docSnap.id } as CandidateDocument : null;
  } catch (error) {
    console.error('Error fetching candidate:', error);
    return null;
  }
}

export async function addCandidate(candidate: Omit<CandidateDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const candidatesRef = collection(db, COLLECTIONS.CANDIDATES);
    const newDocRef = doc(candidatesRef);
    await setDoc(newDocRef, {
      ...candidate,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return newDocRef.id;
  } catch (error) {
    console.error('Error adding candidate:', error);
    throw error;
  }
}

// ===== USER DIAGNOSIS OPERATIONS =====
export async function saveDiagnosis(userId: string, diagnosis: Omit<UserDiagnosisDocument, 'userId'>): Promise<void> {
  try {
    const diagnosesRef = collection(db, COLLECTIONS.USER_DIAGNOSES);
    const diagnosisDocRef = doc(diagnosesRef, userId);
    await setDoc(diagnosisDocRef, {
      userId,
      ...diagnosis,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Expires in 30 days
    });
  } catch (error) {
    console.error('Error saving diagnosis:', error);
    throw error;
  }
}

export async function getDiagnosis(userId: string): Promise<UserDiagnosisDocument | null> {
  try {
    const docRef = doc(db, COLLECTIONS.USER_DIAGNOSES, userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as UserDiagnosisDocument) : null;
  } catch (error) {
    console.error('Error fetching diagnosis:', error);
    return null;
  }
}

// ===== DISTRICT OPERATIONS =====
export async function getDistricts(): Promise<DistrictDocument[]> {
  try {
    const districtsRef = collection(db, COLLECTIONS.DISTRICTS);
    const snapshot = await getDocs(districtsRef);
    return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as DistrictDocument));
  } catch (error) {
    console.error('Error fetching districts:', error);
    return [];
  }
}

export async function getDistrictById(districtId: string): Promise<DistrictDocument | null> {
  try {
    const docRef = doc(db, COLLECTIONS.DISTRICTS, districtId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { ...docSnap.data(), id: docSnap.id } as DistrictDocument : null;
  } catch (error) {
    console.error('Error fetching district:', error);
    return null;
  }
}

// ===== POLICY OPERATIONS =====
export async function getPoliciesByParty(partyId: string): Promise<PolicyDocument[]> {
  try {
    const policiesRef = collection(db, COLLECTIONS.POLICIES);
    const q = query(policiesRef, where('partyId', '==', partyId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as PolicyDocument));
  } catch (error) {
    console.error('Error fetching policies:', error);
    return [];
  }
}

export async function getPoliciesByCategory(category: string): Promise<PolicyDocument[]> {
  try {
    const policiesRef = collection(db, COLLECTIONS.POLICIES);
    const q = query(policiesRef, where('category', '==', category));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as PolicyDocument));
  } catch (error) {
    console.error('Error fetching policies:', error);
    return [];
  }
}
