import {act} from 'react';
import {createRoot} from 'test-renderer';
import App from '../App';

describe('App Phase 1 shell', () => {
  it('renders without crashing', async () => {
    const root = createRoot();
    await act(async () => {
      root.render(<App />);
    });
    expect(root.container.toJSON()).not.toBeNull();
    await act(async () => {
      root.unmount();
    });
  });
});
