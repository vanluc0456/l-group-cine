import React, { useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { MediaItemDTO } from '@cineflow/shared-types';

interface FocusableCardProps {
  media: MediaItemDTO;
  onPress: (media: MediaItemDTO) => void;
  variant?: 'poster' | 'landscape';
  widthOverride?: number;
}

function FocusableCardBase({
  media,
  onPress,
  variant = 'poster',
  widthOverride,
}: FocusableCardProps) {
  const [focused, setFocused] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const has4K = media.sources?.some((s) => s.quality === '4K');
  const langLabel = media.sources?.[0]?.language || 'Vietsub';

  const animateFocus = (toFocused: boolean) => {
    setFocused(toFocused);
    Animated.timing(scaleAnim, {
      toValue: toFocused ? 1.04 : 1,
      duration: 90,
      useNativeDriver: true,
    }).start();
  };

  const isPoster = variant === 'poster';
  const imgUri = isPoster ? media.posterUrl || media.backdropUrl : media.backdropUrl || media.posterUrl;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={() => onPress(media)}
        onFocus={() => animateFocus(true)}
        onBlur={() => animateFocus(false)}
        style={[
          styles.card,
          isPoster ? styles.posterCard : styles.landscapeCard,
          Platform.isTV && (isPoster ? styles.tvPosterCard : styles.tvLandscapeCard),
          widthOverride ? { width: widthOverride, marginRight: 0 } : null,
          focused && styles.focusedCard,
        ]}
      >
        <View style={[styles.imageWrap, isPoster ? styles.posterImgWrap : styles.landscapeImgWrap]}>
          {imgUri ? (
            <Image source={{ uri: imgUri }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Text numberOfLines={2} style={styles.placeholderText}>
                {media.title}
              </Text>
            </View>
          )}
          <View style={[styles.badge, has4K ? styles.badge4k : styles.badgeSub]}>
            <Text style={[styles.badgeText, has4K && styles.badge4kText]}>
              {has4K ? '4K' : langLabel}
            </Text>
          </View>
          {media.rating ? (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>★ {media.rating.toFixed(1)}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.info}>
          <Text numberOfLines={1} style={[styles.title, focused && styles.titleFocused]}>
            {media.title}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            {media.releaseYear || 'Mới'} {media.genres.length ? `• ${media.genres[0]}` : ''}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export const FocusableCard = React.memo(FocusableCardBase);

const styles = StyleSheet.create({
  card: {
    marginRight: 16,
    borderRadius: 14,
    backgroundColor: '#121620',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  posterCard: { width: 150 },
  tvPosterCard: { width: 175 },
  landscapeCard: { width: 240 },
  tvLandscapeCard: { width: 290 },
  focusedCard: {
    borderColor: '#00CC4C',
    backgroundColor: '#182030',
  },
  imageWrap: {
    backgroundColor: '#0B0F19',
    position: 'relative',
  },
  posterImgWrap: { height: 220 },
  landscapeImgWrap: { height: 150 },
  image: { width: '100%', height: '100%' },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  placeholderText: { color: '#94A3B8', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badge4k: { backgroundColor: '#F59E0B' },
  badgeSub: { backgroundColor: 'rgba(0, 204, 76, 0.92)' },
  badgeText: { color: '#000000', fontSize: 10, fontWeight: '900' },
  badge4kText: { color: '#000000' },
  ratingBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(9, 11, 16, 0.85)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: { color: '#00CC4C', fontSize: 11, fontWeight: '800' },
  info: { padding: 10 },
  title: { color: '#F1F5F9', fontSize: 13, fontWeight: '700' },
  titleFocused: { color: '#00CC4C' },
  meta: { color: '#94A3B8', fontSize: 11, marginTop: 3 },
});
