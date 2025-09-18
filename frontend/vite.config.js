import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react()],
    // No proxy config, axios will use full backend URL
    optimizeDeps: {
      include: [
        '@syncfusion/ej2-base',
        '@syncfusion/ej2-buttons',
        '@syncfusion/ej2-navigations',
        '@syncfusion/ej2-calendars',
        // add any other Syncfusion packages you use
      ],
    },
  };
});
