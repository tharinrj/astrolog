// src/features/articles/ArticleDetailsScreen.tsx — Phase 3 placeholder
import React from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {HomeStackParamList} from '../../navigation/types';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {LoadingView} from '../../components/StateView';

type Props = NativeStackScreenProps<HomeStackParamList, 'ArticleDetails'>;

const ArticleDetailsScreen: React.FC<Props> = ({route}) => {
  const {articleId} = route.params;
  return (
    <ScreenWrapper>
      <LoadingView message={`Article #${articleId} — coming in Phase 3`} />
    </ScreenWrapper>
  );
};

export default ArticleDetailsScreen;
