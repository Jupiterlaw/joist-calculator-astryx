import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages 項目站址係 /joist-calculator-astryx/ 子路徑，資產要跟住呢個 base 出
  base: '/joist-calculator-astryx/',
});
