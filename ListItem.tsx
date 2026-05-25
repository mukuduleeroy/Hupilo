/**
 * ListItem.tsx
 * Reusable list row component with leading avatar/icon, title, subtitle,
 * trailing value/badge, and optional swipe-to-delete.
 */

import React, { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, scale, fs } from './theme';

interface ListItemProps {
  /** Leading element — pass an Avatar or icon View */
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  /** Optional status text below subtitle */
  status?: string;
  statusColor?: string;
  /** Trailing value text */
  trailingValue?: string;
  trailingValueColor?: string;
  /** Trailing badge element */
  trailingBadge?: ReactNode;
  onPress?: () => void;
  showBorder?: boolean;
  style?: object;
}

const ListItem: React.FC<ListItemProps> = ({
  leading,
  title,
  subtitle,
  status,
  statusColor = Colors.light,
  trailingValue,
  trailingValueColor = Colors.text,
  trailingBadge,
  onPress,
  showBorder = true,
  style = {},
}) => {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.72}
      style={[
        styles.row,
        showBorder && styles.borderBottom,
        style,
      ]}
    >
      {leading && <View style={styles.leading}>{leading}</View>}

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        )}
        {status && (
          <Text style={[styles.status, { color: statusColor }]}>{status}</Text>
        )}
      </View>

      {(trailingValue || trailingBadge) && (
        <View style={styles.trailing}>
          {trailingValue && (
            <Text style={[styles.trailingValue, { color: trailingValueColor }]}>
              {trailingValue}
            </Text>
          )}
          {trailingBadge}
        </View>
      )}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: scale(13),
    paddingHorizontal: scale(16),
    gap: scale(12),
  },
  borderBottom: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  leading: {
    flexShrink: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: fs(14),
    fontWeight: '600',
    color: Colors.text,
  },
  subtitle: {
    fontSize: fs(12),
    color: Colors.light,
    marginTop: scale(1),
  },
  status: {
    fontSize: fs(11),
    fontWeight: '600',
    marginTop: scale(2),
  },
  trailing: {
    alignItems: 'flex-end',
    flexShrink: 0,
    gap: scale(4),
  },
  trailingValue: {
    fontSize: fs(15),
    fontWeight: '700',
  },
});

export default ListItem;
