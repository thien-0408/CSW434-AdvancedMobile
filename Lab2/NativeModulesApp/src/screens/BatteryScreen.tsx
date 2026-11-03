import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Battery, batteryEvents } from '../native/DeviceModules';

export default function BatteryScreen() {
  const [level, setLevel] = useState<number | null>(null);

  useEffect(() => {
    Battery.getBatteryLevel()
      .then(setLevel)
      .catch(() => setLevel(null));
    const sub = batteryEvents.addListener('onBatteryChanged', (v: unknown) =>
      setLevel(v as number),
    );
    Battery.startListening();
    return () => {
      sub.remove();
      Battery.stopListening();
    };
  }, []);

  const pct = level ?? 0;

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Battery</Text>
        <View style={styles.battery}>
          <View style={[styles.fill, { height: `${pct}%` }]} />
          <View style={styles.labelWrap}>
            <Text style={styles.value}>{level === null ? '--' : level}</Text>
            <Text style={styles.unit}>%</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: 220,
    height: 400,
    borderRadius: 24,
    backgroundColor: '#1b2826',
    alignItems: 'center',
    paddingTop: 20,
    elevation: 12,
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '600' },
  battery: {
    marginTop: 40,
    width: 134,
    height: 170,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fill: { width: '100%', backgroundColor: '#00e5b0' },
  labelWrap: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: { color: '#fff', fontSize: 52, fontWeight: '800' },
  unit: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
