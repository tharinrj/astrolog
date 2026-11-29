// src/features/favourites/FavouritesScreen.tsx — Phase 4 placeholder
import React from 'react';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {EmptyView} from '../../components/StateView';

const FavouritesScreen: React.FC = () => (
  <ScreenWrapper>
    <EmptyView
      icon="bookmark"
      title="No saved articles yet"
      message="Tap the bookmark icon on any article to save it here."
    />
  </ScreenWrapper>
);

export default FavouritesScreen;
