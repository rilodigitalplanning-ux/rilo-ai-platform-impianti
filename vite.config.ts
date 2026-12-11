import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleUsers, MASTER_EMAIL_DEFAULT } from './server/users';

// In sviluppo /api/users gira dentro il server di Vite (in produzione è la funzione Vercel api/users.ts)
function usersApi(env: Record<string, string>): Plugin {
  return {
    name: 'rilo-users-api',
    configureServer(server) {
      server.middlewares.use('/api/users', (req, res) => {
        let raw = '';
        req.on('data', c => { raw += c; });
        req.on('end', async () => {
          let body: unknown;
          try { body = raw ? JSON.parse(raw) : undefined; } catch { body = undefined; }
          const out = await handleUsers(
            { method: req.method ?? 'GET', authorization: req.headers.authorization, origin: req.headers.origin as string | undefined, body },
            { url: env.VITE_SUPABASE_URL ?? '', serviceKey: env.SUPABASE_SERVICE_ROLE_KEY ?? '', masterEmail: env.MASTER_EMAIL ?? MASTER_EMAIL_DEFAULT },
          );
          res.statusCode = out.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(out.json));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), usersApi(env)],
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    test: {
      globals: true,
      environment: 'node',
    },
    build: {
      rollupOptions: {
        external: (id) => {
          // Externalize any node: built-in that leaks through
          if (id.startsWith('node:')) return true;
          return false;
        },
      },
    },
    optimizeDeps: {
      // Exclude heavy Node-only packages from pre-bundling.
      // exceljs was removed — all Excel operations now use SheetJS (xlsx)
      // which is 100% browser-native.
      exclude: [],
    },
  };
});

