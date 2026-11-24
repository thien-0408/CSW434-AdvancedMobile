
import React from 'react';

import {
    Text,
    ScrollView,
    StatusBar,
    StyleSheet,
} from 'react-native';

import NfcCard from '../components/NfcCard';
import CompassCard from '../components/CompassCard';

import useLab3Sensors from '../hooks/useLab3Sensors';

export default function HomeScreen() {
    const {
        nfcStatus,
        nfcTag,
        compassStatus,
        heading,
    } = useLab3Sensors();

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <StatusBar barStyle="dark-content" />

            <Text style={styles.title}>
                LAB 3 - SENSORS
            </Text>

            <NfcCard
                status={nfcStatus}
                tag={nfcTag}
            />

            <CompassCard
                status={compassStatus}
                heading={heading}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F1F5F9',
    },

    content: {
        padding: 20,
        paddingTop: (StatusBar.currentHeight || 24) + 16,
        paddingBottom: 40,
    },

    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#1E293B',
        marginBottom: 30,
    },
});
