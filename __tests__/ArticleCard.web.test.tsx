import {act} from 'react';
import {createRoot, type Root} from 'react-dom/client';
import {configureStore} from '@reduxjs/toolkit';
import {Provider} from 'react-redux';
import {ArticleCard} from '../src/features/articles/ArticleCard';
import type {Article} from '../src/features/articles/spaceNewsApi';
import themeReducer from '../src/theme/themeSlice';

// Exercise real web elements: native renderer mocks cannot detect nested buttons.
jest.mock('@expo/vector-icons', () => ({Feather: () => null}));

const article: Article = {
  id: 42,
  title: 'A new view of Saturn',
  url: 'https://example.com/saturn',
  image_url: '',
  news_site: 'Space News',
  summary: 'Observations of the rings.',
  published_at: '2026-12-12T12:00:00Z',
};

describe('ArticleCard on web', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeAll(() => {
    Object.assign(globalThis, {IS_REACT_ACT_ENVIRONMENT: true});
  });

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    jest.restoreAllMocks();
  });

  it.each([false, true])(
    'keeps article navigation and bookmarking independent (saved: %s)',
    async isFavourited => {
      const onPress = jest.fn();
      const onToggleFavourite = jest.fn();
      const consoleError = jest.spyOn(console, 'error');
      const testStore = configureStore({reducer: {theme: themeReducer}});

      await act(async () => {
        root.render(
          <Provider store={testStore}>
            <ArticleCard
              article={article}
              onPress={onPress}
              onToggleFavourite={onToggleFavourite}
              isFavourited={isFavourited}
            />
          </Provider>,
        );
      });

      expect(container.querySelector('button button')).toBeNull();
      expect(container.querySelectorAll('button')).toHaveLength(2);
      expect(consoleError).not.toHaveBeenCalled();

      const favouriteLabel = isFavourited ? 'Remove from favourites' : 'Add to favourites';
      const favouriteButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="${favouriteLabel}"]`,
      );
      const articleButton = container.querySelector<HTMLButtonElement>(
        `button[aria-label="${article.title}"]`,
      );
      expect(favouriteButton).not.toBeNull();
      expect(articleButton).not.toBeNull();

      await act(async () => favouriteButton?.click());
      expect(onToggleFavourite).toHaveBeenCalledTimes(1);
      expect(onPress).not.toHaveBeenCalled();

      await act(async () => articleButton?.click());
      expect(onPress).toHaveBeenCalledTimes(1);
      expect(onToggleFavourite).toHaveBeenCalledTimes(1);
    },
  );
});
