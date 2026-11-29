// src/features/articles/HomeScreen.tsx — Phase 3 placeholder
import React from 'react';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {LoadingView} from '../../components/StateView';

const HomeScreen: React.FC = () => (
  <ScreenWrapper>
    <LoadingView message="Loading articles… (Phase 3)" />
  </ScreenWrapper>
);

export default HomeScreen;
