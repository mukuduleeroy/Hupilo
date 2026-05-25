/**
 * StatCard.tsx
 * A metric display card with label, value, trend indicator, and optional tap.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, scale, fs, Radius, Shadow } from './theme';

interface StatCardProps {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  onPress?: () => void;
  accentColor?: string;
  style?: object;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  trend,
  trendUp = true,
  onPress,
  accentColor,
  style = {},
}) => {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.card, style]}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, accentColor && { color: accentColor }]}>{value}</Text>
      {trend && (
        <View style={styles.trendRow}>
          <Text style={[styles.trendIcon, { color: trendUp ? Colors.g1 : Colors.red }]}>
            {trendUp ? '▲' : '▼'}
          </Text>
          <Text style={[styles.trend, { color: trendUp ? Colors.g1 : Colors.red }]}>
            {trend}
          </Text>
        </View>
      )}
      {onPress && (
        <Text style={styles.link}>View →</Text>
      )}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: scale(14),
    ...(Shadow.md as object),
  },
  label: {
    fontSize: fs(11),
    color: Colors.light,
    marginBottom: scale(4),
  },
  value: {
    fontSize: fs(18),
    fontWeight: '800',
    color: Colors.text,
    marginBottom: scale(4),
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3),
    marginTop: scale(2),
  },
  trendIcon: {
    fontSize: fs(10),
    fontWeight: '700',
  },
  trend: {
    fontSize: fs(11),
    fontWeight: '600',
  },
  link: {
    color: Colors.g3,
    fontSize: fs(11),
    fontWeight: '600',
    marginTop: scale(6),
  },
});

export default StatCard;
