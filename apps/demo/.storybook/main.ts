import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SHIMS = path.resolve(__dirname, './shims');

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(ts|tsx)'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), react()];
    viteConfig.resolve = viteConfig.resolve ?? {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string> | undefined),
      '@ds/tokens': path.resolve(REPO_ROOT, 'packages/tokens/dist/index.ts'),
      '@ds/ui': path.resolve(REPO_ROOT, 'packages/ui/src/index.ts'),
      'react-native': 'react-native-web',
      'react-native-reanimated': path.resolve(SHIMS, 'react-native-reanimated.tsx'),
      'react-native-worklets': path.resolve(SHIMS, 'react-native-worklets.ts'),
      'react-native-gesture-handler': path.resolve(SHIMS, 'react-native-gesture-handler.tsx'),
      'react-native-webview': path.resolve(SHIMS, 'react-native-webview.tsx'),
    };
    return viteConfig;
  },
};

export default config;
