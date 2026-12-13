import React, { useEffect, useState } from 'react';
import type { User } from '@react-native-firebase/auth';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../App';
import { listenNotes, type Note } from '../services/notes';
import { palette } from '../theme';
import { useNow } from '../useNow';

type Props = NativeStackScreenProps<RootStackParamList, 'Notes'> & {
  user: User;
  onLogout: () => void;
  loggingOut: boolean;
  retryDevice?: () => void;
};

export default function NotesScreen({
  navigation,
  user,
  onLogout,
  loggingOut,
  retryDevice,
}: Props) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const now = useNow();

  useEffect(
    () =>
      listenNotes(
        user.uid,
        items => {
          setNotes(items);
          setLoading(false);
        },
        err => {
          setError(err.message);
          setLoading(false);
        },
      ),
    [attempt, user.uid],
  );

  const upcoming = notes
    .filter(
      note =>
        note.reminderStatus === 'scheduled' &&
        (note.reminderTime?.toMillis() ?? 0) > now,
    )
    .sort((a, b) => a.reminderTime!.toMillis() - b.reminderTime!.toMillis());
  const openNote = (noteId: string) =>
    navigation.navigate('NoteDetails', { noteId });

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.account}>
          <Text accessibilityRole="header" style={styles.title}>
            My Notes
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {user.email ?? user.displayName}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={loggingOut}
          onPress={onLogout}
          style={styles.logout}
        >
          <Text style={styles.actionLabel}>
            {loggingOut ? 'Signing out…' : 'Logout'}
          </Text>
        </Pressable>
      </View>
      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Pressable
              accessibilityRole="button"
              style={styles.addButton}
              onPress={() => navigation.navigate('NewNote')}
            >
              <Text style={styles.addLabel}>+ New note</Text>
            </Pressable>
            {retryDevice && (
              <Pressable accessibilityRole="button" onPress={retryDevice}>
                <Text style={styles.error}>
                  Push setup failed. Tap to retry.
                </Text>
              </Pressable>
            )}
            {loading && (
              <ActivityIndicator
                accessibilityLabel="Loading notes"
                color={palette.accent}
              />
            )}
            {!!error && (
              <View style={styles.status}>
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setError('');
                    setLoading(true);
                    setAttempt(value => value + 1);
                  }}
                >
                  <Text style={styles.actionLabel}>Retry</Text>
                </Pressable>
              </View>
            )}
            {upcoming.length > 0 && (
              <View style={styles.upcoming}>
                <Text accessibilityRole="header" style={styles.heading}>
                  Upcoming reminders
                </Text>
                {upcoming.map(note => (
                  <Pressable
                    key={note.id}
                    accessibilityRole="button"
                    style={styles.reminderRow}
                    onPress={() => openNote(note.id)}
                  >
                    <Text numberOfLines={1} style={styles.noteText}>
                      {note.text}
                    </Text>
                    <Text style={styles.meta}>
                      {note.reminderTime?.toDate().toLocaleString()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.empty}>No notes yet.</Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Opens note details"
            style={styles.card}
            onPress={() => openNote(item.id)}
          >
            <Text numberOfLines={3} style={styles.noteText}>
              {item.text}
            </Text>
            {item.reminderTime && item.reminderStatus !== 'dismissed' ? (
              <Text style={styles.reminderText}>
                Reminder · {item.reminderTime.toDate().toLocaleString()}
              </Text>
            ) : item.createdAt ? (
              <Text style={styles.meta}>
                {item.createdAt.toDate().toLocaleDateString()}
              </Text>
            ) : null}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  account: { flex: 1 },
  title: { color: palette.text, fontSize: 34, fontWeight: '700' },
  heading: { color: palette.text, fontSize: 17, fontWeight: '700' },
  logout: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  actionLabel: { color: palette.accent, fontWeight: '700' },
  addButton: {
    backgroundColor: palette.accent,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  addLabel: { color: palette.paper, fontWeight: '700', fontSize: 16 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  listHeader: { gap: 14, paddingBottom: 14 },
  upcoming: {
    backgroundColor: palette.tint,
    padding: 14,
    borderRadius: 16,
    gap: 6,
  },
  reminderRow: { paddingVertical: 6, minHeight: 44, gap: 1 },
  card: {
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 5,
  },
  noteText: { color: palette.text, fontSize: 16, lineHeight: 23 },
  meta: { color: palette.muted, fontSize: 13 },
  reminderText: { color: palette.accent, fontSize: 13 },
  empty: { paddingVertical: 24, color: palette.muted, fontSize: 16 },
  status: { gap: 8 },
  error: { color: palette.error },
});
