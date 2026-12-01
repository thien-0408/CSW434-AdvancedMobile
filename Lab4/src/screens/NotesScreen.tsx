import React, { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../App';
import { deleteNote, listenNotes, type Note } from '../services/notes';
import { palette } from '../theme';

const cardColors = ['#FEF0C5', '#E8E0FA', '#D9ECE2', '#FBE1E1'];

export default function NotesScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Notes'>) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    return listenNotes(
      items => {
        setNotes(items);
        setLoading(false);
      },
      err => {
        setError(err.message);
        setLoading(false);
      },
    );
  }, [attempt]);

  function confirmDelete(note: Note) {
    Alert.alert('Delete note?', 'This removes the note from the shared list.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteNote(note.id).catch(err =>
            Alert.alert('Could not delete note', err.message),
          );
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          My Notes
        </Text>
        <Pressable
          accessibilityRole="button"
          style={styles.addButton}
          onPress={() => navigation.navigate('AddNote')}
        >
          <Text style={styles.addLabel}>+ New note</Text>
        </Pressable>
      </View>
      {loading && (
        <ActivityIndicator
          accessibilityLabel="Loading notes"
          color={palette.accent}
        />
      )}
      {error !== '' && (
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
            <Text style={styles.retry}>Retry</Text>
          </Pressable>
        </View>
      )}
      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.empty}>
              No notes yet. Add one to get started.
            </Text>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Opens delete confirmation"
            style={[
              styles.card,
              { backgroundColor: cardColors[index % cardColors.length] },
            ]}
            onPress={() => confirmDelete(item)}
          >
            <Text style={styles.noteText}>{item.text}</Text>
            {item.createdAt && (
              <Text style={styles.date}>
                {item.createdAt.toDate().toLocaleDateString()}
              </Text>
            )}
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  title: { color: palette.text, fontSize: 34, fontWeight: '700' },
  addButton: { backgroundColor: palette.accent, borderRadius: 12, padding: 12 },
  addLabel: { color: palette.paper, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 16 },
  row: { gap: 12, marginBottom: 12 },
  card: { width: '48%', minHeight: 112, borderRadius: 16, padding: 14 },
  noteText: { color: palette.text, fontSize: 16, lineHeight: 23 },
  date: { marginTop: 12, color: palette.muted, fontSize: 12 },
  empty: { paddingVertical: 24, color: palette.muted, fontSize: 16 },
  status: { gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  error: { color: palette.error },
  retry: { color: palette.accent, fontWeight: '700', paddingVertical: 8 },
});
