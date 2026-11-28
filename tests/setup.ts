import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// `globals: false` means React Testing Library cannot register its automatic
// cleanup — do it here so every component test starts from a clean DOM.
afterEach(() => {
  cleanup();
});
