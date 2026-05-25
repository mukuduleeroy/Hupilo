/**
 * EmptyState.tsx
 * Consistent empty state component for lists and screens.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, scale, fs, Spacing, Radius } from './theme';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  emoji = '📭',
  title,
  subtitle,
  actionLabel,
  onAction,
}) => (
  <View style={styles.container}>
    <Text style={styles.emoji}>{emoji}</Text>
    <Text style={styles.title}>{title}</Text>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    {actionLabel && onAction && (
      <TouchableOpacity onPress={onAction} style={styles.btn} activeOpacity={0.75}>
        <Text style={styles.btnText}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(48),
    paddingHorizontal: scale(32),
  },
  emoji: {
    fontSize: scale(52),
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: fs(16),
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: fs(13),
    color: Colors.light,
    textAlign: 'center',
    lineHeight: scale(20),
    marginBottom: Spacing.xl,
  },
  btn: {
    backgroundColor: Colors.g1,
    paddingVertical: scale(12),
    paddingHorizontal: scale(28),
    borderRadius: Radius.lg,
  },
  btnText: {
    color: '#fff',
    fontSize: fs(14),
    fontWeight: '700',
  },
});

export default EmptyState;
