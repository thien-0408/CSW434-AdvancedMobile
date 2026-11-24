
import NativeLab3Sensors from '../../specs/NativeLab3Sensors';

// Check hardware
export function getNfcStatus() {
    return NativeLab3Sensors.getNfcStatus();
}

export function getCompassStatus() {
    return NativeLab3Sensors.getCompassStatus();
}

// Compass
export function startCompass() {
    NativeLab3Sensors.startCompass();
}

export function stopCompass() {
    NativeLab3Sensors.stopCompass();
}

export function listenCompassHeading(callback) {
    return NativeLab3Sensors.onCompassChanged(event => {
        callback(event.heading);
    });
}

// NFC
export function startNfc() {
    NativeLab3Sensors.startNfc();
}

export function stopNfc() {
    NativeLab3Sensors.stopNfc();
}

export function listenNfcTag(callback) {
    return NativeLab3Sensors.onNfcTag(event => {
        callback(event);
    });
}

export function listenNfcStatus(callback) {
    return NativeLab3Sensors.onNfcStatus(event => {
        callback(event.status);
    });
}

export function simulateNfcTag() {
    NativeLab3Sensors.simulateNfcTag();
}
