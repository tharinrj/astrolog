// Jest global mocks for native/Expo modules used in AstroLog

// react-native-screens — stub native module to prevent createScreenFactory errors
jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
  createScreenFactory: jest.fn(() => ({
    Screen: 'RNSScreen',
    ScreenContainer: 'RNSScreenContainer',
    ScreenStack: 'RNSScreenStack',
  })),
  screensEnabled: jest.fn(() => false),
}));

// Navigation mocks
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => ({navigate: jest.fn(), goBack: jest.fn()}),
    useRoute: () => ({params: {}}),
    NavigationContainer: ({children}) => children,
  };
});
jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: jest.fn(() => ({
    Navigator: ({children}) => children,
    Screen: () => null,
  })),
}));
jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: jest.fn(() => ({
    Navigator: ({children}) => children,
    Screen: () => null,
  })),
}));
jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-file-system', () => ({
  Paths: {
    document: {uri: 'file:///mock/documents/'},
    cache: {uri: 'file:///mock/cache/'},
  },
  Directory: jest.fn().mockImplementation(() => ({
    exists: true,
    uri: 'file:///mock/documents/astrolog_photos/',
    create: jest.fn(),
  })),
  File: jest.fn().mockImplementation((...parts) => ({
    exists: true,
    uri: parts.map(part => (typeof part === 'string' ? part : part.uri)).join('/'),
    copy: jest.fn(),
    delete: jest.fn(),
  })),
}));

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn().mockResolvedValue({
    granted: true,
    canAskAgain: true,
    status: 'granted',
  }),
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({
    granted: true,
    canAskAgain: true,
    status: 'granted',
  }),
  launchCameraAsync: jest.fn().mockResolvedValue({canceled: true, assets: null}),
  launchImageLibraryAsync: jest.fn().mockResolvedValue({canceled: true, assets: null}),
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: 'StatusBar',
}));

jest.mock('react-native-safe-area-context', () => {
  const insets = {top: 0, right: 0, bottom: 0, left: 0};
  return {
    SafeAreaProvider: ({children}) => children,
    SafeAreaView: ({children}) => children,
    useSafeAreaInsets: () => insets,
  };
});
