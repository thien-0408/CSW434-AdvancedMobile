import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getFirestore,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from '@react-native-firebase/firestore';

type ReminderStatus = 'none' | 'scheduled' | 'sent' | 'missed' | 'dismissed';

export type Note = {
  id: string;
  text: string;
  createdAt: Timestamp | null;
  reminderTime: Timestamp | null;
  reminderStatus: ReminderStatus;
};

const notes = () => collection(getFirestore(), 'notes');
const noteRef = (id: string) => doc(notes(), id);

function readNote(id: string, data: DocumentData): Note {
  const reminderTime =
    data.reminderTime instanceof Timestamp ? data.reminderTime : null;
  const status = data.reminderStatus;
  return {
    id,
    text: typeof data.text === 'string' ? data.text : '',
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
    reminderTime,
    reminderStatus: [
      'none',
      'scheduled',
      'sent',
      'missed',
      'dismissed',
    ].includes(status)
      ? status
      : 'none',
  };
}

export function listenNotes(
  userId: string,
  onNotes: (items: Note[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(notes(), where('userId', '==', userId)),
    snapshot =>
      onNotes(
        snapshot.docs
          .map(item => readNote(item.id, item.data()))
          .sort(
            (a, b) =>
              (b.createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER) -
              (a.createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER),
          ),
      ),
    onError,
  );
}

export function listenNote(
  id: string,
  userId: string,
  onNote: (note: Note | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    noteRef(id),
    snapshot => {
      const data = snapshot.data();
      onNote(data?.userId === userId ? readNote(snapshot.id, data) : null);
    },
    onError,
  );
}

function reminderFields(time: Date | null) {
  if (time && !(time.getTime() > Date.now())) {
    throw new Error('Choose a reminder time in the future.');
  }
  return {
    reminderTime: time ? Timestamp.fromDate(time) : null,
    reminderStatus: time ? 'scheduled' : 'none',
  };
}

export function addNote(userId: string, text: string, reminder: Date | null) {
  return addDoc(notes(), {
    userId,
    text,
    createdAt: serverTimestamp(),
    ...reminderFields(reminder),
  });
}

export function deleteNote(id: string) {
  return deleteDoc(noteRef(id));
}

export function setReminder(id: string, time: Date | null) {
  return updateDoc(noteRef(id), {
    ...reminderFields(time),
    reminderClaim: deleteField(),
  });
}

export function canActOnReminder(note: Note, now: number) {
  return (
    !!note.reminderTime &&
    note.reminderTime.toMillis() <= now &&
    ['scheduled', 'sent', 'missed'].includes(note.reminderStatus)
  );
}

export function resolveReminder(note: Note, action: 'dismiss' | 'snooze') {
  const ref = noteRef(note.id);
  return runTransaction(getFirestore(), async transaction => {
    const data = (await transaction.get(ref)).data();
    const current = data && readNote(note.id, data);
    const now = Date.now();
    if (
      !current ||
      !canActOnReminder(current, now) ||
      current.reminderTime?.toMillis() !== note.reminderTime?.toMillis()
    ) {
      throw new Error(
        'This reminder has changed. Check its current time and try again.',
      );
    }
    transaction.update(ref, {
      ...(action === 'snooze'
        ? reminderFields(new Date(now + 10 * 60 * 1000))
        : { reminderStatus: 'dismissed' }),
      reminderClaim: deleteField(),
    });
  });
}
