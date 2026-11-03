import { NativeModules, NativeEventEmitter } from 'react-native';

type BatteryNative = {
  getBatteryLevel(): Promise<number>;
  startListening(): void;
  stopListening(): void;
};
type BrightnessNative = {
  setBrightness(value: number): Promise<number>;
  getBrightness(): Promise<number>;
};

export const Battery = NativeModules.BatteryModule as BatteryNative;
export const Brightness = NativeModules.BrightnessModule as BrightnessNative;
export const batteryEvents = new NativeEventEmitter(
  NativeModules.BatteryModule,
);
