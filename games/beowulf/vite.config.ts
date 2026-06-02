import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps asset URLs relative so the static build can be dropped into
// an LMS at any path (the spec's "static-embeddable" property).
export default defineConfig({
  base: './',
  plugins: [react()],
});
