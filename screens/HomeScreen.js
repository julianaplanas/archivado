import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, TEXTS } from '../utils/constants';

const HomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{TEXTS.appTitle}</Text>
          <Text style={styles.subtitle}>{TEXTS.appSubtitle}</Text>
        </View>
        
        <View style={styles.messageContainer}>
          <Text style={styles.message}>
            {TEXTS.welcomeMessage}
          </Text>
          <Text style={styles.messageSecondary}>
            {TEXTS.welcomeSecondary}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl * 2,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  messageContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  message: {
    fontSize: 18,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: SPACING.md,
  },
  messageSecondary: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default HomeScreen; 