
import { useState, useEffect } from 'react';
import { AppState } from 'react-native';

import {
    getNfcStatus,
    getCompassStatus,
    startCompass,
    stopCompass,
    listenCompassHeading,
    startNfc,
    stopNfc,
    listenNfcTag,
    listenNfcStatus,
} from '../services/lab3Sensors';

export default function useLab3Sensors() {
    const [nfcStatus, setNfcStatus] = useState('');
    const [nfcTag, setNfcTag] = useState(null);

    const [compassStatus, setCompassStatus] = useState('');
    const [heading, setHeading] = useState(null);

    useEffect(() => {
        let active = false;

        // Compass listener
        const compassListener = listenCompassHeading(value => {
            if (active) {
                setHeading(value);
            }
        });

        // NFC tag listener
        const nfcTagListener = listenNfcTag(tag => {
            if (active) {
                setNfcTag(tag);
            }
        });

        // NFC status listener
        const nfcStatusListener = listenNfcStatus(status => {
            if (active) {
                setNfcStatus(status);
            }
        });


        function startSensors() {
            active = true;

            setNfcTag(null);

            setNfcStatus(getNfcStatus());
            startNfc();

            const status = getCompassStatus();
            setCompassStatus(status);

            if (status === 'Compass is ready') {
                startCompass();
            }
        }


        function stopSensors() {
            active = false;

            stopCompass();
            stopNfc();

            setHeading(null);
        }

        if (
            AppState.currentState !== 'background' &&
            AppState.currentState !== 'inactive'
        ) {
            startSensors();
        }

        const appStateListener = AppState.addEventListener(
            'change',
            state => {
                if (state === 'active') {
                    startSensors();
                } else {
                    stopSensors();
                }
            }
        );

        return () => {
            active = false;

            stopCompass();
            stopNfc();

            compassListener.remove();
            nfcTagListener.remove();
            nfcStatusListener.remove();
            appStateListener.remove();
        };
    }, []);

    return {
        nfcStatus,
        nfcTag,
        compassStatus,
        heading,
    };
}
