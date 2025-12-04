import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 5173,
        host: '0.0.0.0',
        proxy: {
          '/api': {
            target: 'http://localhost:3007',
            changeOrigin: true,
            rewrite: (path) => path
          }
        }
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      // 性能优化配置
      build: {
        // 启用代码分割
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'react-router-dom'],
              'redux-vendor': ['redux', '@reduxjs/toolkit', 'react-redux'],
              'ui-vendor': ['lucide-react'],
            },
          },
        },
        // 启用压缩
        minify: 'terser',
        // 生成源映射
        sourcemap: mode === 'development',
        // 开启CSS代码分割
        cssCodeSplit: true,
        // 启用Tree Shaking
        shake: true,
      },
      // 优化依赖预构建
      optimizeDeps: {
        include: ['react', 'react-dom', 'react-router-dom', '@reduxjs/toolkit', 'react-redux', 'lucide-react'],
      },
    };
});
