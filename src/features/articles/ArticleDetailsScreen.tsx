// src/features/articles/ArticleDetailsScreen.tsx
// Full article detail view – fetches data strictly by { articleId: number }

import React, {useState} from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Feather} from '@expo/vector-icons';
import {useGetArticleByIdQuery} from './spaceNewsApi';
import {formatPublishedDate} from './utils';
import {LoadingView, ErrorView} from '../../components/StateView';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {Button} from '../../components/Button';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {
  selectFavouriteByArticleId,
  toggleFavourite,
} from '../favourites/favouritesSlice';
import {FieldNoteSection} from '../favourites/FieldNoteSection';
import {confirmUnfavouriteWithAttachments} from '../favourites/confirmAction';
import {useTheme} from '../../theme/useTheme';
import {MIN_TOUCH_TARGET} from '../../theme/tokens';
import type {HomeStackParamList} from '../../navigation/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = NativeStackScreenProps<HomeStackParamList, 'ArticleDetails'>;

// ─── Component ───────────────────────────────────────────────────────────────

const ArticleDetailsScreen: React.FC<Props> = ({route, navigation}) => {
  // STRICT: only articleId is extracted – never a full article object
  const {articleId} = route.params;
  const {colors, spacing, radii, typography} = useTheme();
  const dispatch = useAppDispatch();

  const {data: article, isLoading, isError, refetch} = useGetArticleByIdQuery(articleId);
  const favouriteItem = useAppSelector(state =>
    selectFavouriteByArticleId(state, articleId),
  );
  const isFavourited = Boolean(favouriteItem);
  const hasAttachments = Boolean(favouriteItem?.note || favouriteItem?.photoUri);

  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  const handleOpenUrl = async () => {
    if (!article?.url) return;
    const supported = await Linking.canOpenURL(article.url);
    if (supported) {
      await Linking.openURL(article.url);
    }
  };

  const headerBar = (rightContent?: React.ReactNode) => (
    <View
      style={[
        styles.headerBar,
        {
          backgroundColor: colors.background,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.sm,
          borderBottomColor: colors.divider,
        },
      ]}>
      <Pressable
        onPress={handleGoBack}
        hitSlop={8}
        style={styles.headerBtn}
        accessibilityRole="button"
        accessibilityLabel="Go back">
        <Feather name="arrow-left" size={22} color={colors.textPrimary} />
      </Pressable>
      {rightContent}
    </View>
  );

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <ScreenWrapper edges={['top', 'left', 'right']}>
        {headerBar()}
        <LoadingView message="Loading article…" />
      </ScreenWrapper>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (isError || !article) {
    return (
      <ScreenWrapper edges={['top', 'left', 'right']}>
        {headerBar()}
        <ErrorView
          title="Couldn't load article"
          message="Check your connection and tap Retry."
          onRetry={refetch}
        />
      </ScreenWrapper>
    );
  }

  const showImage = Boolean(article.image_url) && failedImageUrl !== article.image_url;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <ScreenWrapper edges={['top', 'left', 'right']} avoidKeyboard>
      {headerBar(
        <Pressable
          onPress={() =>
            confirmUnfavouriteWithAttachments(hasAttachments, () => {
              dispatch(toggleFavourite(article));
            })
          }
          hitSlop={8}
          style={[
            styles.headerBtn,
            {
              borderRadius: radii.full,
              backgroundColor: isFavourited ? colors.primaryLight : 'transparent',
            },
          ]}
          accessibilityRole="button"
          accessibilityState={{selected: isFavourited}}
          accessibilityLabel={isFavourited ? 'Remove from favourites' : 'Save to favourites'}>
          <Feather
            name="bookmark"
            size={22}
            color={isFavourited ? colors.primary : colors.textDisabled}
          />
        </Pressable>,
      )}

      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: spacing['3xl']}}>
        {/* Hero image */}
        {showImage ? (
          <Image
            source={{uri: article.image_url}}
            style={styles.heroImage}
            onError={() => setFailedImageUrl(article.image_url)}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.heroImage, styles.heroPlaceholder, {backgroundColor: '#1A2744'}]}>
            <Feather name="image" size={48} color={colors.textDisabled} />
          </View>
        )}

        {/* Article body */}
        <View style={[styles.body, {paddingHorizontal: spacing.base, paddingTop: spacing.lg}]}>
          {/* News site badge + date */}
          <View style={styles.meta}>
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
            <Text
              style={[
                styles.date,
                {color: colors.textDisabled, fontSize: typography.fontSizes.sm},
              ]}>
              {formatPublishedDate(article.published_at)}
            </Text>
          </View>

          {/* Title */}
          <Text
            style={[
              styles.title,
              {
                color: colors.textPrimary,
                fontSize: typography.fontSizes['2xl'],
                marginTop: spacing.base,
                marginBottom: spacing.base,
              },
            ]}>
            {article.title}
          </Text>

          {/* Summary / body text */}
          <Text
            style={[
              styles.summary,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.md,
                lineHeight: 24,
                marginBottom: spacing.xl,
              },
            ]}>
            {article.summary}
          </Text>

          {/* Read Article CTA */}
          <Button
            label="Read Full Article"
            icon="external-link"
            onPress={() => {
              void handleOpenUrl();
            }}
            variant="primary"
            size="lg"
            fullWidth
          />

          {/* Personal Notes & Photos twist (only when article is favourited) */}
          {favouriteItem ? (
            <FieldNoteSection key={articleId} favourite={favouriteItem} />
          ) : (
            <View
              style={[
                styles.noteHintCard,
                {
                  backgroundColor: colors.backgroundSunken,
                  borderColor: colors.cardBorder,
                  borderRadius: radii.md,
                  padding: spacing.base,
                  marginTop: spacing.xl,
                },
              ]}>
              <Feather name="bookmark" size={18} color={colors.primary} />
              <Text
                style={[
                  styles.noteHintText,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.sm,
                    marginHorizontal: spacing.md,
                  },
                ]}>
                Save this article to attach personal field notes and photos.
              </Text>
              <Button
                label="Save"
                icon="bookmark"
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={() => dispatch(toggleFavourite(article))}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default ArticleDetailsScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  heroImage: {
    width: '100%',
    height: 240,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {},
  meta: {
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
  date: {
    fontWeight: '500',
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  summary: {},
  noteHintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  noteHintText: {
    flex: 1,
    lineHeight: 19,
  },
});
