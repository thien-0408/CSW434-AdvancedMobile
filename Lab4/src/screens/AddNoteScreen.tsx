import React, { useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../App';
import { addNote } from '../services/notes';
import { palette } from '../theme';

export default function AddNoteScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'AddNote'>) {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const savingRef = useRef(false);

  async function save() {
    const content = text.trim();
    if (!content || savingRef.current) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError('');
    try {
      await addNote(content);
      if (navigation.isFocused()) {
        navigation.goBack();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save your note.',
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const disabled = saving || !text.trim();

  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Note</Text>
        <TextInput
          accessibilityLabel="Note"
          placeholder="Write your note…"
          placeholderTextColor={palette.muted}
          style={styles.input}
          multiline
          editable={!saving}
          value={text}
          onChangeText={setText}
        />
        {error !== '' && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, busy: saving }}
          disabled={disabled}
          onPress={save}
          style={[styles.save, disabled && styles.disabled]}
        >
          <Text style={styles.saveLabel}>
            {saving ? 'Saving…' : 'Save Note'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: 20, gap: 14 },
  label: { color: palette.text, fontSize: 16, fontWeight: '700' },
  input: {
    minHeight: 220,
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
  error: { color: palette.error },
  save: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: palette.accent,
  },
  disabled: { opacity: 0.55 },
  saveLabel: { color: palette.paper, fontSize: 16, fontWeight: '700' },
});
