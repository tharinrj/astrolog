// src/features/articles/ArticleCard.tsx
// Responsive card component for the articles feed

import React, {useState} from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {useTheme} from '../../theme/useTheme';
import {formatPublishedDate} from './utils';
import type {Article} from './spaceNewsApi';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ArticleCardProps {
  article: Article;
  onPress: () => void;
  isFavourited?: boolean;
  onToggleFavourite?: () => void;
  hasNote?: boolean;
  hasPhoto?: boolean;
  style?: StyleProp<ViewStyle>;
}

// ─── Fallback placeholder colours ────────────────────────────────────────────

const PLACEHOLDER_BG = '#1A2744';

// ─── Component ───────────────────────────────────────────────────────────────

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onPress,
  isFavourited = false,
  onToggleFavourite,
  hasNote = false,
  hasPhoto = false,
  style,
}) => {
  const {colors, spacing, radii, typography} = useTheme();
  const [imageError, setImageError] = useState(false);

  const showImage = Boolean(article.image_url) && !imageError;

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: radii.lg,
          borderColor: colors.cardBorder,
          opacity: pressed ? 0.9 : 1,
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={article.title}>
      {/* Cover Image */}
      {showImage ? (
        <Image
          source={{uri: article.image_url}}
          style={[styles.image, {borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg}]}
          onError={() => setImageError(true)}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.image,
            styles.imagePlaceholder,
            {
              backgroundColor: PLACEHOLDER_BG,
              borderTopLeftRadius: radii.lg,
              borderTopRightRadius: radii.lg,
            },
          ]}>
          <Feather name="image" size={36} color={colors.textDisabled} />
        </View>
      )}

      {/* Content */}
      <View style={[styles.content, {padding: spacing.base}]}>
        {/* Badge row */}
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: radii.sm,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
              },
            ]}>
            <Text
              style={[
                styles.badgeText,
                {color: colors.primary, fontSize: typography.fontSizes.xs},
              ]}>
              {article.news_site}
            </Text>
          </View>

          {/* Note / Photo indicators (shown when favourited) */}
          <View style={styles.indicators}>
            {hasNote && (
              <Feather
                name="file-text"
                size={14}
                color={colors.textSecondary}
                style={styles.indicator}
              />
            )}
            {hasPhoto && (
              <Feather
                name="camera"
                size={14}
                color={colors.textSecondary}
                style={styles.indicator}
              />
            )}
          </View>
        </View>

        {/* Title */}
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontSize: typography.fontSizes.md,
              marginTop: spacing.sm,
              marginBottom: spacing.xs,
            },
          ]}
          numberOfLines={2}>
          {article.title}
        </Text>

        {/* Summary */}
        <Text
          style={[
            styles.summary,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.sm,
              lineHeight: 18,
            },
          ]}
          numberOfLines={2}>
          {article.summary}
        </Text>

        {/* Footer row: date + favourite toggle */}
        <View style={[styles.footer, {marginTop: spacing.sm}]}>
          <Text
            style={[
              styles.date,
              {color: colors.textDisabled, fontSize: typography.fontSizes.xs},
            ]}>
            {formatPublishedDate(article.published_at)}
          </Text>

          {onToggleFavourite && (
            <Pressable
              onPress={onToggleFavourite}
              hitSlop={8}
              style={styles.favouriteBtn}
              accessibilityRole="button"
              accessibilityLabel={isFavourited ? 'Remove from favourites' : 'Add to favourites'}>
              <Feather
                name={isFavourited ? 'bookmark' : 'bookmark'}
                size={20}
                color={isFavourited ? colors.primary : colors.textDisabled}
              />
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 180,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {},
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {},
  badgeText: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    marginLeft: 6,
  },
  title: {
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  summary: {},
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {
    fontWeight: '500',
  },
  favouriteBtn: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
