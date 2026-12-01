import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from '@react-native-firebase/firestore';

export type Note = {
  id: string;
  text: string;
  createdAt: Timestamp | null;
};

const notes = () => collection(getFirestore(), 'notes');

export function listenNotes(
  onNotes: (items: Note[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(notes(), orderBy('createdAt', 'desc')),
    snapshot =>
      onNotes(
        snapshot.docs.map(item => {
          const { text, createdAt } = item.data();
          return {
            id: item.id,
            text: typeof text === 'string' ? text : '',
            createdAt: createdAt instanceof Timestamp ? createdAt : null,
          };
        }),
      ),
    onError,
  );
}

export function addNote(text: string) {
  return addDoc(notes(), { text, createdAt: serverTimestamp() });
}

export function deleteNote(id: string) {
  return deleteDoc(doc(notes(), id));
}
