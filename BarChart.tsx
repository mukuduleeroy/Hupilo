/**
 * BarChart.tsx
 * Lightweight bar chart built with react-native-svg.
 * Falls back gracefully to View-based bars if SVG unavailable.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, scale, fs } from './theme';

interface BarChartProps {
  data: number[];
  labels?: string[];
  color?: string;
  height?: number;
  showValues?: boolean;
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  labels,
  color = Colors.g3,
  height = 90,
  showValues = false,
}) => {
  const maxVal = Math.max(...data, 1);

  return (
    <View style={[styles.container, { height: scale(height + (labels ? 18 : 0)) }]}>
      <View style={[styles.barsRow, { height: scale(height) }]}>
        {data.map((val, i) => {
          const barH = (val / maxVal) * scale(height - 4);
          const isHighest = val === maxVal;
          return (
            <View key={i} style={styles.barCol}>
              {showValues && (
                <Text style={styles.valueLabel}>{val}</Text>
              )}
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barH, scale(4)),
                      backgroundColor: isHighest ? Colors.g1 : color,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      {labels && (
        <View style={styles.labelsRow}>
          {labels.map((l, i) => (
            <Text key={i} style={styles.label} numberOfLines={1}>{l}</Text>
          ))}
        </View>
      )}
    </View>
  );
};

interface LineChartProps {
  data: number[];
  color?: string;
  height?: number;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  color = Colors.g3,
  height = 80,
}) => {
  if (data.length < 2) return null;
  const maxVal = Math.max(...data, 1);
  const minVal = Math.min(...data, 0);
  const range  = maxVal - minVal || 1;
  const h      = scale(height);
  const w      = scale(300);
  const pts    = data.map((v, i) => ({
    x: (i / (data.length - 1)) * (w - scale(20)) + scale(10),
    y: h - scale(10) - ((v - minVal) / range) * (h - scale(20)),
  }));

  // SVG path
  const linePath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
  const areaPath = `${linePath} L${pts[pts.length-1].x},${h} L${pts[0].x},${h} Z`;

  // Pure RN fallback (no SVG dependency)
  return (
    <View style={{ height: h, width: '100%', overflow: 'hidden' }}>
      {/* Gradient area approximation using Views */}
      {pts.map((p, i) => {
        if (i === 0) return null;
        const prev = pts[i - 1];
        const segW = p.x - prev.x;
        const midY = (p.y + prev.y) / 2;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: prev.x,
              top: midY,
              width: segW,
              height: h - midY,
              backgroundColor: color + '18',
            }}
          />
        );
      })}
      {/* Dots */}
      {pts.map((p, i) => (
        <View
          key={`dot-${i}`}
          style={{
            position: 'absolute',
            left: p.x - scale(4),
            top: p.y - scale(4),
            width: scale(8),
            height: scale(8),
            borderRadius: scale(4),
            backgroundColor: color,
            borderWidth: 2,
            borderColor: '#fff',
          }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: scale(4),
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: '100%',
    justifyContent: 'flex-end',
    flex: 1,
  },
  bar: {
    width: '100%',
    borderRadius: scale(4),
    borderTopLeftRadius: scale(4),
    borderTopRightRadius: scale(4),
    minHeight: scale(4),
  },
  valueLabel: {
    fontSize: fs(9),
    color: Colors.light,
    marginBottom: scale(2),
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: scale(4),
  },
  label: {
    flex: 1,
    fontSize: fs(9),
    color: Colors.light,
    textAlign: 'center',
  },
});

export default BarChart;
