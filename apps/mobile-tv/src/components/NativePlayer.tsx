import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Video, { type VideoRef } from 'react-native-video';
import type { StreamSourceDTO } from '@cineflow/shared-types';

interface NativePlayerProps {
  source: StreamSourceDTO;
  onProgress?: (positionSeconds: number, durationSeconds: number) => void;
}

export function NativePlayer({ source, onProgress }: NativePlayerProps) {
  const playerRef = useRef<VideoRef>(null);
  const lastSavedRef = useRef(0);

  return (
    <View style={styles.container}>
      <Video
        ref={playerRef}
        source={{ uri: source.streamUrl }}
        style={styles.video}
        controls
        resizeMode="contain"
        onProgress={(data) => {
          const current = Math.floor(data.currentTime);
          const duration = Math.floor(data.seekableDuration || 0);
          if (current - lastSavedRef.current >= 10 && duration > 0) {
            lastSavedRef.current = current;
            onProgress?.(current, duration);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});
