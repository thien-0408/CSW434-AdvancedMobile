
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function CompassCard({ status, heading }) {
    const hasHeading = heading !== null;

    function getDirection(degrees) {
        const directions = [
            'N', 'NE', 'E', 'SE',
            'S', 'SW', 'W', 'NW',
        ];

        const index = Math.round(degrees / 45) % 8;

        return directions[index];
    }

    return (
        <View style={styles.card}>
            <Text style={styles.title}>
                Exercise 2: Compass
            </Text>

            <Text style={styles.status}>{status}</Text>

            <View style={styles.dial}>
                <View
                    style={[
                        styles.face,
                        {
                            transform: [
                                { rotate: `${-(heading ?? 0)}deg` },
                            ],
                        },
                    ]}
                >
                    <Text style={[styles.label, styles.north]}>
                        N
                    </Text>

                    <Text style={[styles.label, styles.east]}>
                        E
                    </Text>

                    <Text style={[styles.label, styles.south]}>
                        S
                    </Text>

                    <Text style={[styles.label, styles.west]}>
                        W
                    </Text>

                    {hasHeading && (
                        <View style={styles.needle}>
                            <View style={styles.redNeedle} />
                            <View style={styles.grayNeedle} />
                        </View>
                    )}
                </View>

                <View style={styles.centerDot} />

                <Text style={styles.marker}>▼</Text>
            </View>

            <Text style={styles.degree}>
                {hasHeading
                    ? `${Math.round(heading) % 360}° ${getDirection(heading)}`
                    : '--°'}
            </Text>

            <Text style={styles.description}>
                {hasHeading
                    ? 'Magnetic heading'
                    : 'Waiting for sensor data...'}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 10,
    },

    status: {
        fontSize: 14,
        color: '#64748B',
    },

    dial: {
        width: 240,
        height: 240,
        borderRadius: 120,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        backgroundColor: '#F8FAFC',
        alignSelf: 'center',
        marginVertical: 25,
    },

    face: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },

    label: {
        position: 'absolute',
        fontSize: 20,
        fontWeight: 'bold',
        color: '#334155',
        textAlign: 'center',
        lineHeight: 24,
    },

    north: {
        top: 18,
        width: '100%',
        color: '#DC2626',
    },

    east: {
        right: 18,
        top: '50%',
        marginTop: -12,
    },

    south: {
        bottom: 18,
        width: '100%',
    },

    west: {
        left: 18,
        top: '50%',
        marginTop: -12,
    },

    needle: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -62,
        marginLeft: -12,
        alignItems: 'center',
    },

    redNeedle: {
        width: 0,
        height: 0,
        borderLeftWidth: 12,
        borderRightWidth: 12,
        borderBottomWidth: 62,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: '#DC2626',
    },

    grayNeedle: {
        width: 0,
        height: 0,
        borderLeftWidth: 12,
        borderRightWidth: 12,
        borderTopWidth: 62,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#94A3B8',
    },

    centerDot: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -6,
        marginLeft: -6,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#334155',
    },

    marker: {
        position: 'absolute',
        top: -5,
        left: '50%',
        width: 16,
        marginLeft: -8,
        color: '#334155',
        textAlign: 'center',
    },

    degree: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1E293B',
        textAlign: 'center',
    },

    description: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 5,
    },
});
