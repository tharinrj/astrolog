// App.tsx — Phase 2: RootNavigator wired with SecureStore hydration
import React from 'react';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {store} from './src/app/store';
import RootNavigator from './src/navigation/RootNavigator';

/**
 * Root application component.
 * Phase 2: Redux store + SafeAreaProvider + RootNavigator (startup hydration + navigation).
 */
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
