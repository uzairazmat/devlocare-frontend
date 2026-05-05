import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { visualizer } from 'rollup-plugin-visualizer';
import checker from 'vite-plugin-checker';

/**
 * Vite config — DevloCare frontend.
 *
 * Strict separation of concerns:
 *   - This frontend is fully independent from the FastAPI backend.
 *   - The backend URL is supplied at runtime via VITE_API_BASE_URL.
 *   - Nothing about the backend's location is baked into the bundle.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [
      react(),
      checker({
        typescript: true,
        eslint: {
          lintCommand: 'eslint . --ext .ts,.tsx',
          useFlatConfig: false,
        },
      }),
      mode === 'analyze' &&
        visualizer({
          filename: 'dist/bundle-report.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
        }),
    ].filter(Boolean),

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      port: 5173,
      strictPort: false,
      host: true,
      // Proxy is OFF by default. The frontend talks to the API directly via
      // VITE_API_BASE_URL. Enable a proxy here only if you need to bypass
      // CORS for a deploy preview.
    },

    preview: {
      port: 4173,
      host: true,
    },

    build: {
      target: 'es2022',
      sourcemap: mode !== 'production' ? true : 'hidden',
      cssCodeSplit: true,
      reportCompressedSize: false,
      rollupOptions: {
        output: {
          // Manual chunks keep the patient bundle small. Admin code lives in
          // its own chunk and is only loaded when an admin actually visits
          // /admin/*.
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('chart.js')) {
                return 'charts';
              }
              if (id.includes('framer-motion')) {
                return 'motion';
              }
              if (id.includes('@radix-ui')) {
                return 'radix';
              }
              if (id.includes('react-router')) {
                return 'router';
              }
              if (id.includes('@tanstack')) {
                return 'tanstack';
              }
              return 'vendor';
            }
            if (id.includes('/features/admin/')) {
              return 'admin';
            }
            return undefined;
          },
        },
      },
    },

    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: true,
    },

    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_BUILD_VERSION ?? 'dev'),
    },
  };
});
