import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/native/DeviceModules', () => ({
  Battery: {
    getBatteryLevel: jest.fn(() => Promise.resolve(80)),
    startListening: jest.fn(),
    stopListening: jest.fn(),
  },
  Brightness: {
    getBrightness: jest.fn(() => Promise.resolve(0.5)),
    setBrightness: jest.fn(() => Promise.resolve(0.5)),
  },
  batteryEvents: { addListener: jest.fn(() => ({ remove: jest.fn() })) },
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
