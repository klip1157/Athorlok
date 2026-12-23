import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

type Props = { children: React.ReactNode };
type State = { message: string | null };

export class ScreenErrorBoundary extends React.Component<Props, State> {
  state: State = { message: null };

  static getDerivedStateFromError(error: unknown) {
    const message = error instanceof Error ? error.message : 'The instrument screen failed to open.';
    return { message };
  }

  render() {
    if (this.state.message) {
      return (
        <View style={styles.screen}>
          <Text style={styles.title}>INSTRUMENT FAULT</Text>
          <Text style={styles.body}>{this.state.message}</Text>
          <TouchableOpacity style={styles.button} onPress={() => this.setState({ message: null })}>
            <Text style={styles.buttonText}>TRY AGAIN</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#120c08',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#e8d48a',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  body: {
    color: '#39FF14',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    borderWidth: 1,
    borderColor: '#c9a227',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  buttonText: {
    color: '#e8d48a',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
