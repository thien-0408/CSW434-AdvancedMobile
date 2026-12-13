import React, { useEffect, useRef, useState } from 'react';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  addNote,
  canActOnReminder,
  deleteNote,
  listenNote,
  resolveReminder,
  setReminder,
  type Note,
} from '../services/notes';
import { palette } from '../theme';
import { useNow } from '../useNow';

type Props = {
  userId: string;
  noteId?: string;
  navigation: { isFocused: () => boolean; goBack: () => void };
  beforeCreate?: () => Promise<void> | undefined;
};

const reminderLabels = {
  none: 'No reminder set',
  scheduled: 'Scheduled',
  sent: 'Notification sent',
  missed: 'No device available at the scheduled time',
  dismissed: 'Dismissed',
};

export default function NoteScreen({
  userId,
  noteId,
  navigation,
  beforeCreate,
}: Props) {
  const [note, setNote] = useState<Note | null>();
  const [text, setText] = useState('');
  const [draftReminder, setDraftReminder] = useState<Date | null>();
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const now = useNow();

  useEffect(() => {
    if (noteId) {
      return listenNote(noteId, userId, setNote, err => {
        setNote(null);
        setLoadError(err.message);
      });
    }
  }, [noteId, userId]);

  const reminder =
    draftReminder === undefined
      ? note?.reminderTime?.toDate() ?? null
      : draftReminder;

  async function run(action: () => Promise<unknown>) {
    if (working.current) {
      return;
    }
    working.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save the change.',
      );
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  function selectReminder() {
    const current = new Date();
    const value =
      reminder && reminder > current
        ? reminder
        : new Date(current.getTime() + 5 * 60000);
    const onError = (err: Error) => setError(err.message);
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      minimumDate: current,
      onError,
      onValueChange: (_event, day) => {
        DateTimePickerAndroid.open({
          value: day,
          mode: 'time',
          onError,
          onValueChange: (_timeEvent, time) => {
            day.setHours(time.getHours(), time.getMinutes(), 0, 0);
            setDraftReminder(day);
            setError('');
          },
        });
      },
    });
  }

  function saveNewNote() {
    const content = text.trim();
    if (content) {
      run(async () => {
        await beforeCreate?.();
        await addNote(userId, content, reminder);
        if (navigation.isFocused()) {
          navigation.goBack();
        }
      });
    }
  }

  function confirmDelete() {
    Alert.alert('Delete note?', 'The note and its reminder will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            if (noteId) {
              await deleteNote(noteId);
              if (navigation.isFocused()) {
                navigation.goBack();
              }
            }
          }),
      },
    ]);
  }

  if (noteId && !note) {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        style={[styles.screen, styles.center]}
      >
        {note === undefined ? (
          <ActivityIndicator
            accessibilityLabel="Loading note"
            color={palette.accent}
          />
        ) : (
          <Text accessibilityRole="alert" style={styles.error}>
            {loadError || 'This note is unavailable.'}
          </Text>
        )}
      </SafeAreaView>
    );
  }

  const reminderChanged = draftReminder !== undefined;
  const canManageDueReminder =
    note && !reminderChanged && canActOnReminder(note, now);

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Note</Text>
        {note ? (
          <Text style={styles.note}>{note.text}</Text>
        ) : (
          <TextInput
            accessibilityLabel="Note"
            placeholder="Write your note…"
            placeholderTextColor={palette.muted}
            style={styles.input}
            multiline
            maxLength={4000}
            editable={!busy}
            value={text}
            onChangeText={setText}
          />
        )}
        <View style={styles.reminder}>
          <Text accessibilityRole="header" style={styles.heading}>
            Reminder
          </Text>
          <Text style={styles.meta}>
            {reminder ? reminder.toLocaleString() : 'No reminder set'}
          </Text>
          {note && reminder && !reminderChanged && (
            <Text style={styles.meta}>
              {reminderLabels[note.reminderStatus]}
            </Text>
          )}
          <View style={styles.row}>
            <Action
              label={reminder ? 'Change time' : 'Set time'}
              disabled={busy}
              onPress={selectReminder}
            />
            {reminder && (
              <Action
                label="Remove reminder"
                disabled={busy}
                onPress={() => {
                  if (note?.reminderTime && !reminderChanged) {
                    run(() => setReminder(note.id, null));
                  } else {
                    setDraftReminder(null);
                    setError('');
                  }
                }}
              />
            )}
          </View>
          {note && reminderChanged && (
            <View style={styles.row}>
              <Action
                label="Save reminder"
                disabled={busy}
                primary
                onPress={() =>
                  run(async () => {
                    await setReminder(note.id, reminder);
                    setDraftReminder(undefined);
                  })
                }
              />
              <Action
                label="Cancel change"
                disabled={busy}
                onPress={() => {
                  setDraftReminder(undefined);
                  setError('');
                }}
              />
            </View>
          )}
          {canManageDueReminder && (
            <View style={styles.row}>
              <Action
                label="Snooze 10 min"
                disabled={busy}
                onPress={() => run(() => resolveReminder(note, 'snooze'))}
              />
              <Action
                label="Dismiss"
                disabled={busy}
                onPress={() => run(() => resolveReminder(note, 'dismiss'))}
              />
            </View>
          )}
        </View>
        {!!error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        {note ? (
          <Action
            label="Delete note"
            disabled={busy}
            destructive
            onPress={confirmDelete}
          />
        ) : (
          <Action
            label={busy ? 'Saving…' : 'Save note'}
            disabled={busy || !text.trim()}
            primary
            onPress={saveNewNote}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Action({
  label,
  onPress,
  disabled,
  primary,
  destructive,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  primary?: boolean;
  destructive?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        primary && styles.primary,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.buttonLabel,
          primary && styles.primaryLabel,
          destructive && styles.error,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  content: { padding: 20, gap: 14 },
  heading: { color: palette.text, fontSize: 17, fontWeight: '700' },
  note: { color: palette.text, fontSize: 17, lineHeight: 26, marginBottom: 8 },
  input: {
    minHeight: 150,
    borderRadius: 16,
    padding: 16,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.border,
    color: palette.text,
    fontSize: 17,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  reminder: {
    backgroundColor: palette.tint,
    padding: 15,
    borderRadius: 16,
    gap: 8,
  },
  meta: { color: palette.muted, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: palette.error },
  button: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.paper,
  },
  buttonLabel: { color: palette.accent, fontSize: 14, fontWeight: '700' },
  primary: { backgroundColor: palette.accent, borderColor: palette.accent },
  primaryLabel: { color: palette.paper, fontSize: 16 },
  disabled: { opacity: 0.5 },
});
