/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
jest.mock('../specs/NativeLab3Sensors', () => ({
  __esModule: true,
  default: {
    getNfcStatus: () => 'NFC is ready', getCompassStatus: () => 'Compass is ready',
    startCompass: jest.fn(), stopCompass: jest.fn(), startNfc: jest.fn(), stopNfc: jest.fn(),
    onCompassChanged: () => ({remove: jest.fn()}), onNfcTag: () => ({remove: jest.fn()}),
    onNfcStatus: () => ({remove: jest.fn()}), simulateNfcTag: jest.fn(),
  },
}));
