import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ base: '/kalikita/', plugins: [react()], build:{rollupOptions:{output:{manualChunks(id){
 const path=id.replace(/\\/g,'/');
 if(path.includes('/node_modules/'))return 'vendor';
 // Independent JSON chunks keep unchanged content cached across UI-only releases.
 if(path.endsWith('/src/learning-bank.json'))return 'content-core';
 if(path.endsWith('/src/practice-variants.json'))return 'content-variants';
 if(/\/src\/(learning-extension|extension-diagnostics|academic-runtime)\.json$/.test(path))return 'content-extension';
}}}} });
