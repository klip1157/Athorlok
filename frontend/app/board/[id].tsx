import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { BoardPost, getBoardPost, replyToBoardPost } from '../../src/lib/boardApi';

const GREEN = '#39FF14';

export default function BoardPostScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<BoardPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPost = useCallback(async () => {
    if (!id) return;
    try {
      setPost(await getBoardPost(id));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That report could not be loaded.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void loadPost();
    }, [loadPost])
  );

  const submitReply = async () => {
    if (!id) return;
    setSaving(true);
    try {
      setPost(await replyToBoardPost(id, { author, body }));
      setBody('');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The reply could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.chassis}>
            <Text style={styles.brand}>FIELD REPORT</Text>
            {!post && !error ? <ActivityIndicator color={GREEN} /> : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {post ? (
              <View style={styles.panel}>
                <Text style={styles.postTitle}>{post.title}</Text>
                <Text style={styles.meta}>
                  {post.author}
                  {post.location ? `  ·  ${post.location}` : ''}
                </Text>
                <Text style={styles.postBody}>{post.body}</Text>
              </View>
            ) : null}

            {post?.replies.map((reply) => (
              <View key={reply.id} style={styles.panel}>
                <Text style={styles.meta}>{reply.author}</Text>
                <Text style={styles.postBody}>{reply.body}</Text>
              </View>
            ))}

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>REPLY</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={author}
                onChangeText={setAuthor}
              />
              <TextInput
                style={[styles.input, styles.notes]}
                placeholder="What you checked, or what you found"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={body}
                onChangeText={setBody}
                multiline
              />
              <TouchableOpacity style={styles.button} onPress={submitReply} disabled={saving}>
                <Text style={styles.buttonText}>{saving ? 'SENDING...' : 'POST REPLY'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.flipButton} onPress={() => router.push('/board')}>
              <Text style={styles.flipText}>BACK TO BOARD</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#120c08' },
  safe: { flex: 1 },
  content: { padding: 12, alignItems: 'center' },
  chassis: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#2a1a10',
    borderWidth: 3,
    borderColor: '#8a6230',
    padding: 12,
    gap: 10,
  },
  brand: {
    color: '#e8d48a',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  panel: {
    backgroundColor: '#031203',
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.45)',
    padding: 10,
    gap: 8,
  },
  panelTitle: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(57,255,20,0.35)',
    color: GREEN,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 13,
  },
  notes: { minHeight: 80, textAlignVertical: 'top' },
  button: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: { color: GREEN, fontWeight: 'bold', letterSpacing: 1, fontSize: 12 },
  postTitle: { color: GREEN, fontSize: 16, fontWeight: 'bold' },
  meta: { color: 'rgba(57,255,20,0.7)', fontSize: 11 },
  postBody: { color: '#d7ffd0', fontSize: 13, lineHeight: 18 },
  error: { color: '#FFAA00', fontSize: 12 },
  flipButton: {
    borderWidth: 2,
    borderColor: '#c9a227',
    paddingVertical: 12,
    alignItems: 'center',
  },
  flipText: { color: '#e8d48a', fontWeight: 'bold', letterSpacing: 1, fontSize: 12 },
});
