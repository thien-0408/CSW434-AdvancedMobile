const { initializeApp } = require('firebase-admin/app');
const {
  getFirestore,
  FieldValue,
  Timestamp,
} = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { logger } = require('firebase-functions');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { randomUUID } = require('node:crypto');

initializeApp();
const db = getFirestore();
const permanentTokenErrors = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
]);

async function removeInvalidDevice(device) {
  try {
    await device.ref.delete({ lastUpdateTime: device.updateTime });
  } catch (error) {
    // A refreshed or unregistered device should be left as it is.
    if (error.code !== 5 && error.code !== 9) {
      logger.warn('Could not remove an invalid FCM registration', {
        code: error.code,
      });
    }
  }
}

async function notifyDevices(userId, noteId, tag, notification, devices) {
  let sent = 0;
  for (let offset = 0; offset < devices.length; offset += 500) {
    const batch = devices.slice(offset, offset + 500);
    const response = await getMessaging().sendEachForMulticast({
      tokens: batch.map(device => device.id),
      data: { userId, noteId, tag },
      notification,
      android: { priority: 'high', notification: { channelId: 'notes', tag } },
    });
    sent += response.successCount;
    const failures = [];
    await Promise.all(
      response.responses.map((result, index) => {
        if (result.success) {
          return;
        }
        if (permanentTokenErrors.has(result.error?.code)) {
          return removeInvalidDevice(batch[index]);
        }
        failures.push(result.error?.code ?? 'unknown');
      }),
    );
    if (failures.length) {
      throw new Error(
        'FCM could not accept all notifications: ' + failures.join(', '),
      );
    }
  }
  return sent;
}

async function userDevices(userId) {
  const snapshot = await db
    .collection('users')
    .doc(userId)
    .collection('devices')
    .get();
  return snapshot.docs;
}

exports.notifyOnNewNote = onDocumentCreated(
  {
    document: 'notes/{noteId}',
    retry: true,
  },
  async event => {
    const userId = event.data?.get('userId');
    if (typeof userId !== 'string' || !userId) {
      return;
    }
    const { noteId } = event.params;
    const devices = await userDevices(userId);
    await notifyDevices(
      userId,
      noteId,
      'note-' + noteId,
      {
        title: 'New note added',
        body: 'Open Taking-Note to view your note.',
      },
      devices,
    );
  },
);

async function claimReminder(ref, claimId) {
  return db.runTransaction(async transaction => {
    const note = (await transaction.get(ref)).data();
    const now = Date.now();
    if (
      note?.reminderStatus !== 'scheduled' ||
      !note.userId ||
      !(note.reminderTime instanceof Timestamp) ||
      note.reminderTime.toMillis() > now ||
      (note.reminderClaim?.until?.toMillis() ?? 0) > now
    ) {
      return null;
    }
    transaction.update(ref, {
      reminderClaim: { id: claimId, until: Timestamp.fromMillis(now + 180000) },
    });
    return note;
  });
}

async function finishReminder(ref, claimId, status) {
  await db.runTransaction(async transaction => {
    const note = (await transaction.get(ref)).data();
    if (note?.reminderClaim?.id === claimId) {
      transaction.update(ref, {
        reminderStatus: status,
        reminderClaim: FieldValue.delete(),
      });
    }
  });
}

async function sendReminder(snapshot) {
  const { ref, id } = snapshot;
  const claimId = randomUUID();
  const note = await claimReminder(ref, claimId);
  if (!note) {
    return;
  }
  try {
    const devices = await userDevices(note.userId);
    const current = (await ref.get()).data();
    if (current?.reminderClaim?.id !== claimId) {
      return;
    }
    const tag = ['reminder', id, note.reminderTime.toMillis()].join('-');
    const sent = await notifyDevices(
      note.userId,
      id,
      tag,
      {
        title: 'Note reminder due',
        body: 'Open Taking-Note to view, snooze or dismiss your reminder.',
      },
      devices,
    );
    await finishReminder(ref, claimId, sent ? 'sent' : 'missed');
  } catch (error) {
    await finishReminder(ref, claimId, 'scheduled');
    throw error;
  }
}

exports.sendDueReminders = onSchedule(
  {
    schedule: 'every 1 minutes',
    timeoutSeconds: 120,
  },
  async () => {
    const due = await db
      .collection('notes')
      .where('reminderStatus', '==', 'scheduled')
      .where('reminderTime', '<=', Timestamp.now())
      .get();
    for (let offset = 0; offset < due.docs.length; offset += 20) {
      const results = await Promise.allSettled(
        due.docs.slice(offset, offset + 20).map(sendReminder),
      );
      for (const [index, result] of results.entries()) {
        if (result.status === 'rejected') {
          logger.error('Could not send a note reminder', {
            noteId: due.docs[offset + index].id,
            error: result.reason.message,
          });
        }
      }
    }
  },
);
