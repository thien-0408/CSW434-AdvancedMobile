
import type { TurboModule, CodegenTypes } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type CompassData = {
    heading: number;
};

export type NfcTagInfo = {
    tagId: string;
    technologies: string;
    content: string;
};

export type NfcStatusData = {
    status: string;
};

export interface Spec extends TurboModule {
    getNfcStatus(): string;
    getCompassStatus(): string;

    startCompass(): void;
    stopCompass(): void;

    startNfc(): void;
    stopNfc(): void;
    simulateNfcTag(): void;

    readonly onCompassChanged: CodegenTypes.EventEmitter<CompassData>;
    readonly onNfcTag: CodegenTypes.EventEmitter<NfcTagInfo>;
    readonly onNfcStatus: CodegenTypes.EventEmitter<NfcStatusData>;
}

export default TurboModuleRegistry.getEnforcing<Spec>(
    'NativeLab3Sensors'
);
