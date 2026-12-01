const assert = require('node:assert/strict');
const { test } = require('node:test');
const { watchNotes } = require('./local-sender');

test('only broadcasts new documents after the first Firestore snapshot', async () => {
  const sent = [];
  let receive;
  const collection = {
    onSnapshot: next => {
      receive = next;
    },
  };
  watchNotes(collection, { send: async message => sent.push(message) });

  const change = (type, text) => ({
    type,
    doc: { id: 'note-id', data: () => ({ text }) },
  });
  receive({ docChanges: () => [change('added', 'Existing note')] });
  assert.equal(sent.length, 0);

  const longNote = '📝'.repeat(150);
  receive({
    docChanges: () => [
      change('modified', 'Changed'),
      change('removed', 'Deleted'),
      change('added', longNote),
    ],
  });
  assert.deepEqual(sent, [
    {
      topic: 'notes',
      notification: { title: 'New Note Added', body: '📝'.repeat(120) },
      data: { screen: 'Notes' },
      android: { priority: 'high', notification: { channelId: 'notes' } },
    },
  ]);
});
