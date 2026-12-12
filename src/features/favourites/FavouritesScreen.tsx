// src/features/favourites/FavouritesScreen.tsx
// Displays persisted saved articles with note/photo indicators.
// Tapping a card navigates to ArticleDetails passing ONLY { articleId }.

import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {
  removeFavourite,
  selectFavourites,
  selectFavouritesHydrated,
  type FavouriteItem,
} from './favouritesSlice';
import {confirmUnfavouriteWithAttachments} from './confirmAction';
import {ArticleCard} from '../articles/ArticleCard';
import {EmptyView, LoadingView} from '../../components/StateView';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {useTheme} from '../../theme/useTheme';
import type {MainTabParamList} from '../../navigation/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = BottomTabScreenProps<MainTabParamList, 'FavouritesTab'>;

// ─── Component ────────────────────────────────────────────────────────────────

const FavouritesScreen: React.FC<Props> = ({navigation}) => {
  const {colors, spacing, typography} = useTheme();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const hydrated = useAppSelector(selectFavouritesHydrated);

  const handleArticlePress = (articleId: number) => {
    navigation.navigate('HomeTab', {
      screen: 'ArticleDetails',
      params: {articleId},
      initial: false,
    });
  };

  const handleExplorePress = () => {
    navigation.navigate('HomeTab', {screen: 'Home'});
  };

  if (!hydrated) {
    return (
      <ScreenWrapper edges={['top', 'left', 'right']}>
        <LoadingView message="Loading saved articles…" />
      </ScreenWrapper>
    );
  }

  if (favourites.length === 0) {
    return (
      <ScreenWrapper edges={['top', 'left', 'right']}>
        <EmptyView
          icon="bookmark"
          title="No saved articles yet"
          message="Tap the bookmark icon on any article to save it here for offline notes and quick access."
          action={{
            label: 'Explore Articles',
            icon: 'compass',
            onPress: handleExplorePress,
          }}
        />
      </ScreenWrapper>
    );
  }

  const countLabel =
    favourites.length === 1 ? '1 saved article' : `${favourites.length} saved articles`;

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <FlatList<FavouriteItem>
        data={favourites}
        keyExtractor={item => String(item.article.id)}
        contentContainerStyle={[
          styles.listContent,
          {paddingHorizontal: spacing.base, paddingBottom: spacing['3xl']},
        ]}
        ListHeaderComponent={
          <View style={[styles.header, {paddingTop: spacing.lg, paddingBottom: spacing.base}]}>
            <Text
              style={[
                styles.title,
                {color: colors.textPrimary, fontSize: typography.fontSizes.xl},
              ]}>
              Saved Articles
            </Text>
            <Text
              style={[
                styles.subtitle,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSizes.sm,
                  marginTop: spacing.xs,
                },
              ]}>
              {countLabel}
            </Text>
          </View>
        }
        renderItem={({item}) => {
          const hasAttachments = Boolean(item.note || item.photoUri);
          return (
            <ArticleCard
              article={item.article}
              onPress={() => handleArticlePress(item.article.id)}
              isFavourited
              hasNote={Boolean(item.note)}
              hasPhoto={Boolean(item.photoUri)}
              onToggleFavourite={() =>
                confirmUnfavouriteWithAttachments(hasAttachments, () => {
                  dispatch(removeFavourite(item.article.id));
                })
              }
            />
          );
        }}
        ItemSeparatorComponent={() => <View style={{height: spacing.base}} />}
        showsVerticalScrollIndicator={false}
      />
    </ScreenWrapper>
  );
};

export default FavouritesScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
  },
  header: {},
  title: {
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontWeight: '500',
  },
});
