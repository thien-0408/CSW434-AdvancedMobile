const fs = require('node:fs');
const path = require('node:path');
const { cert, initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

function watchNotes(collection, messaging) {
  let initialSnapshot = true;

  return collection.onSnapshot(
    snapshot => {
      if (initialSnapshot) {
        initialSnapshot = false;
        console.log('Sender ready. Add a new note to send a notification.');
        return;
      }

      for (const change of snapshot.docChanges()) {
        if (change.type === 'added') {
          const { id } = change.doc;
          const { text } = change.doc.data();
          const body = Array.from(String(text ?? '').trim())
            .slice(0, 120)
            .join('');

          messaging
            .send({
              topic: 'notes',
              notification: {
                title: 'New Note Added',
                body: body || 'Open Notes to read it.',
              },
              data: { screen: 'Notes' },
              android: {
                priority: 'high',
                notification: { channelId: 'notes' },
              },
            })
            .then(messageId => {
              console.log(`Sent notification for ${id}: ${messageId}`);
            })
            .catch(error => {
              console.error(
                `Could not send notification for ${id}: ${error.message}`,
              );
            });
        }
      }
    },
    error => {
      console.error(`Firestore listener stopped: ${error.message}`);
      process.exitCode = 1;
    },
  );
}

if (require.main === module) {
  const keyPath = path.join(__dirname, 'service-account-key.json');
  if (!fs.existsSync(keyPath)) {
    console.error(
      'Place your Firebase Admin key in functions/service-account-key.json.',
    );
    process.exitCode = 1;
  } else {
    try {
      const app = initializeApp({ credential: cert(keyPath) });
      watchNotes(getFirestore(app).collection('notes'), getMessaging(app));
    } catch (error) {
      console.error(`Could not start the Firebase sender: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

module.exports = { watchNotes };
