// src/features/articles/HomeScreen.tsx
// Home feed – lists Spaceflight News articles with loading / error / empty states

import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useGetArticlesQuery} from './spaceNewsApi';
import {ArticleCard} from './ArticleCard';
import {LoadingView, ErrorView, EmptyView} from '../../components/StateView';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {selectCurrentUser} from '../auth/authSlice';
import {
  selectFavourites,
  toggleFavourite,
  type FavouriteItem,
} from '../favourites/favouritesSlice';
import {confirmUnfavouriteWithAttachments} from '../favourites/confirmAction';
import {useTheme} from '../../theme/useTheme';
import type {HomeStackParamList} from '../../navigation/types';
import type {Article} from './spaceNewsApi';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

// ─── Component ───────────────────────────────────────────────────────────────

const HomeScreen: React.FC<Props> = ({navigation}) => {
  const {colors, spacing, typography} = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const favourites = useAppSelector(selectFavourites);

  const favLookup: Record<number, FavouriteItem> = {};
  for (const fav of favourites) {
    favLookup[fav.article.id] = fav;
  }

  const {data, isLoading, isFetching, isError, refetch} = useGetArticlesQuery();

  const handleArticlePress = (articleId: number) => {
    navigation.navigate('ArticleDetails', {articleId});
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <ScreenWrapper>
        <LoadingView message="Fetching the latest space news…" />
      </ScreenWrapper>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <ScreenWrapper>
        <ErrorView
          title="Couldn't load articles"
          message="Check your connection and tap Retry."
          onRetry={refetch}
        />
      </ScreenWrapper>
    );
  }

  const articles = data?.results ?? [];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <FlatList<Article>
        data={articles}
        keyExtractor={item => String(item.id)}
        refreshing={isFetching}
        onRefresh={refetch}
        contentContainerStyle={[
          styles.listContent,
          {paddingHorizontal: spacing.base, paddingBottom: spacing['3xl']},
        ]}
        ListHeaderComponent={
          <View style={[styles.header, {paddingTop: spacing.lg, paddingBottom: spacing.base}]}>
            <Text
              style={[
                styles.greeting,
                {color: colors.textSecondary, fontSize: typography.fontSizes.sm},
              ]}>
              Welcome back,
            </Text>
            <Text
              style={[
                styles.name,
                {color: colors.textPrimary, fontSize: typography.fontSizes.xl},
              ]}>
              {user?.firstName ?? user?.username ?? 'Explorer'} 🚀
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyView
            icon="radio"
            title="No articles yet"
            message="The cosmos is quiet for now. Pull down to refresh."
          />
        }
        renderItem={({item}) => {
          const favItem = favLookup[item.id];
          const hasAttachments = Boolean(favItem?.note || favItem?.photoUri);
          return (
            <ArticleCard
              article={item}
              onPress={() => handleArticlePress(item.id)}
              isFavourited={Boolean(favItem)}
              hasNote={Boolean(favItem?.note)}
              hasPhoto={Boolean(favItem?.photoUri)}
              onToggleFavourite={() =>
                confirmUnfavouriteWithAttachments(hasAttachments, () => {
                  dispatch(toggleFavourite(item));
                })
              }
              style={styles.card}
            />
          );
        }}
        ItemSeparatorComponent={() => <View style={{height: spacing.base}} />}
        showsVerticalScrollIndicator={false}
      />
    </ScreenWrapper>
  );
};

export default HomeScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
  },
  header: {},
  greeting: {
    fontWeight: '400',
  },
  name: {
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  card: {
    // Additional per-card styles if needed
  },
});
