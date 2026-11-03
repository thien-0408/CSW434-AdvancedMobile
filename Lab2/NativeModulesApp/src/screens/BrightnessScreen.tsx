import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Brightness } from '../native/DeviceModules';

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

export default function BrightnessScreen() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    Brightness.getBrightness()
      .then(setValue)
      .catch(() => {});
  }, []);

  const onChange = (v: number) => {
    setValue(v);
    Brightness.setBrightness(v).catch(() => {});
  };

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.sun}>
          {RAYS.map(deg => (
            <View
              key={deg}
              style={[styles.rayWrap, { transform: [{ rotate: `${deg}deg` }] }]}>
              <View style={styles.ray} />
            </View>
          ))}
          <View style={styles.circle}>
            <Text style={styles.pct}>{Math.round(value * 100)}%</Text>
          </View>
        </View>
      </View>
      <View style={styles.card2}>
        <Text style={styles.label}>Brightness</Text>
        <View style={styles.row}>
          <Text style={styles.icon}>☼</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={value}
            onValueChange={onChange}
            minimumTrackTintColor="#1a73e8"
            maximumTrackTintColor="#f4b8b8"
            thumbTintColor="#1a73e8"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3eff6', padding: 16, paddingTop: 48 },
  card: {
    backgroundColor: '#fcfcfc',
    borderRadius: 24,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sun: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rayWrap: {
    position: 'absolute',
    width: 200,
    height: 200,
    alignItems: 'center',
  },
  ray: { width: 4, height: 16, backgroundColor: '#808080', borderRadius: 2 },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#808080',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pct: { fontSize: 20, fontWeight: '700', color: '#808080' },
  card2: {
    marginTop: 16,
    backgroundColor: '#fcfcfc',
    borderRadius: 24,
    padding: 20,
  },
  label: { fontSize: 18, color: '#1c2a3a', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { fontSize: 24, color: '#555', marginRight: 8 },
  slider: { flex: 1, height: 40 },
});
