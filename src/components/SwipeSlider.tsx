import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming, 
  runOnJS,
  interpolate,
  Extrapolate,
  interpolateColor
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDER_WIDTH = SCREEN_WIDTH - 48;
const HANDLE_SIZE = 64;
const THRESHOLD = SLIDER_WIDTH / 3;

interface SwipeSliderProps {
  onAccept: () => void;
  onDecline: () => void;
}

export function SwipeSlider({ onAccept, onDecline }: SwipeSliderProps) {
  const theme = useTheme();
  const translateX = useSharedValue(0);
  const isFinished = useSharedValue(false);

  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      if (isFinished.value) return;
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      if (isFinished.value) return;

      if (translateX.value > THRESHOLD) {
        // Accept
        translateX.value = withSpring(SLIDER_WIDTH / 2 - HANDLE_SIZE / 2 - 8);
        isFinished.value = true;
        runOnJS(onAccept)();
      } else if (translateX.value < -THRESHOLD) {
        // Decline
        translateX.value = withSpring(-(SLIDER_WIDTH / 2 - HANDLE_SIZE / 2 - 8));
        isFinished.value = true;
        runOnJS(onDecline)();
      } else {
        // Reset
        translateX.value = withSpring(0);
      }
    });

  const animatedHandleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedTrackStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      translateX.value,
      [-THRESHOLD, 0, THRESHOLD],
      ['#ff4444', theme.backgroundElement, '#44bb44']
    );

    return {
      backgroundColor,
    };
  });

  const acceptTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, THRESHOLD],
      [0.3, 1],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const declineTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-THRESHOLD, 0],
      [1, 0.3],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.track, animatedTrackStyle]}>
        <Animated.View style={[styles.labelContainer, declineTextStyle]}>
          <Ionicons name="close" size={24} color="white" />
          <Text style={styles.labelText}>Decline</Text>
        </Animated.View>

        <Animated.View style={[styles.labelContainer, acceptTextStyle]}>
          <Text style={styles.labelText}>Accept</Text>
          <Ionicons name="checkmark" size={24} color="white" />
        </Animated.View>

        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.handle, animatedHandleStyle]}>
            <View style={styles.handleInner}>
              <Ionicons 
                name="reorder-two-outline" 
                size={32} 
                color={theme.textSecondary} 
                style={{ transform: [{ rotate: '90deg' }] }}
              />
            </View>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    width: '100%',
  },
  track: {
    height: 80,
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  handle: {
    position: 'absolute',
    left: SLIDER_WIDTH / 2 - HANDLE_SIZE / 2,
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    backgroundColor: 'white',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  handleInner: {
    width: HANDLE_SIZE - 8,
    height: HANDLE_SIZE - 8,
    borderRadius: (HANDLE_SIZE - 8) / 2,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
