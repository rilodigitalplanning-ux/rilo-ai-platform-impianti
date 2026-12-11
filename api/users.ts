// Funzione serverless Vercel: /api/users. La logica è in server/users.ts.
// Variabili d'ambiente richieste su Vercel: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (e, se serve, MASTER_EMAIL).
import { handleUsers, MASTER_EMAIL_DEFAULT } from '../server/users.js';

export default async function handler(req: any, res: any) {
  const out = await handleUsers(
    { method: req.method, authorization: req.headers.authorization, origin: req.headers.origin, body: req.body },
    {
      url: process.env.VITE_SUPABASE_URL ?? '',
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
      masterEmail: process.env.MASTER_EMAIL ?? MASTER_EMAIL_DEFAULT,
    },
  );
  res.status(out.status).json(out.json);
}
