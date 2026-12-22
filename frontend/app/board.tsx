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
import { useFocusEffect, useRouter } from 'expo-router';
import { BoardPost, createBoardPost, listBoardPosts } from '../src/lib/boardApi';

const GREEN = '#39FF14';

export default function BoardScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<BoardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      setPosts(await listBoardPosts());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The board could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadPosts();
    }, [loadPosts])
  );

  const submitPost = async () => {
    setSaving(true);
    try {
      await createBoardPost({ author, title, location, body });
      setTitle('');
      setLocation('');
      setBody('');
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The post could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.chassis}>
            <Text style={styles.brand}>FIELD BULLETIN BOARD</Text>
            <Text style={styles.notice}>
              Posts are reports to recheck. A sighting on this board is not proof by itself.
            </Text>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>NEW REPORT</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={author}
                onChangeText={setAuthor}
              />
              <TextInput
                style={styles.input}
                placeholder="Title"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Location"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={location}
                onChangeText={setLocation}
              />
              <TextInput
                style={[styles.input, styles.notes]}
                placeholder="What was observed, and what was rechecked"
                placeholderTextColor="rgba(57,255,20,0.4)"
                value={body}
                onChangeText={setBody}
                multiline
              />
              <TouchableOpacity style={styles.button} onPress={submitPost} disabled={saving}>
                <Text style={styles.buttonText}>{saving ? 'POSTING...' : 'POST REPORT'}</Text>
              </TouchableOpacity>
            </View>

            {loading ? <ActivityIndicator color={GREEN} /> : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}

            {posts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={styles.panel}
                onPress={() => router.push(`/board/${post.id}`)}
              >
                <Text style={styles.postTitle}>{post.title}</Text>
                <Text style={styles.meta}>
                  {post.author}
                  {post.location ? `  ·  ${post.location}` : ''}
                  {`  ·  ${post.replies.length} replies`}
                </Text>
                <Text style={styles.postBody} numberOfLines={3}>
                  {post.body}
                </Text>
              </TouchableOpacity>
            ))}

            {!loading && posts.length === 0 && !error ? (
              <Text style={styles.notice}>No reports posted yet.</Text>
            ) : null}

            <TouchableOpacity style={styles.flipButton} onPress={() => router.push('/')}>
              <Text style={styles.flipText}>BACK TO FIELD MONITOR</Text>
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
  notice: {
    color: 'rgba(57,255,20,0.8)',
    fontSize: 12,
    lineHeight: 18,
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
  notes: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: GREEN,
    fontWeight: 'bold',
    letterSpacing: 1,
    fontSize: 12,
  },
  postTitle: {
    color: GREEN,
    fontSize: 15,
    fontWeight: 'bold',
  },
  meta: {
    color: 'rgba(57,255,20,0.7)',
    fontSize: 11,
  },
  postBody: {
    color: '#d7ffd0',
    fontSize: 13,
    lineHeight: 18,
  },
  error: {
    color: '#FFAA00',
    fontSize: 12,
  },
  flipButton: {
    borderWidth: 2,
    borderColor: '#c9a227',
    paddingVertical: 12,
    alignItems: 'center',
  },
  flipText: {
    color: '#e8d48a',
    fontWeight: 'bold',
    letterSpacing: 1,
    fontSize: 12,
  },
});
