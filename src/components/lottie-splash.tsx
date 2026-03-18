import LottieView from 'lottie-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

interface LottieSplashScreenProps {
    onAnimationFinish: () => void;
}

export function LottieSplashScreen({ onAnimationFinish }: LottieSplashScreenProps) {
    const [animationDone, setAnimationDone] = useState(false);
    useEffect(() => {
        setTimeout(() => {
            setAnimationDone(true);
            onAnimationFinish();
        }, 5000)
    }, [])
    return (
        <Animated.View
            exiting={FadeOut.duration(500)}
            style={styles.container}
        >
            <LottieView
                source={require('@/assets/images/Cooking.json')} // Cooking food animation
                autoPlay
                loop={true}
                speed={2.5} // "Very fast" as requested
                style={styles.lottie}
                onAnimationFinish={() => {
                    setAnimationDone(true);
                    onAnimationFinish();
                }}
            />
            <View style={styles.textContainer}>
                <Text style={styles.brandText}>YOUDINE</Text>
                <Text style={styles.subText}>Preparing your kitchen...</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    lottie: {
        width: 300,
        height: 300,
    },
    textContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    brandText: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 4,
    },
    subText: {
        color: '#666',
        fontSize: 14,
        marginTop: 8,
    },
});
