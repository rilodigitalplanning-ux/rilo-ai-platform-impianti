-- ============================================================
-- CAPITOLATO TECNICO — libreria elementi tecnici, progetti e storage.
-- Esegui questo script nell'SQL Editor di Supabase (è rieseguibile).
--
--  * SCHEMA SEPARATO "capitolato": i dati del modulo non si mescolano con quelli
--    degli altri moduli. Il client del modulo usa authClient.schema('capitolato').
--  * Serve una sessione reale (login della piattaforma): le policy sono "TO authenticated".
--  * technical_elements.codici_prezzario: elenco dei codici di prezzario collegati
--    all'elemento. È la base del collegamento futuro con il CME Generator: un
--    elemento del computo, tramite il suo codice di prezzario, viene cercato qui
--    e inserito nell'elenco di emissione del capitolato.
-- ============================================================

CREATE SCHEMA IF NOT EXISTS capitolato;
GRANT USAGE ON SCHEMA capitolato TO authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA capitolato GRANT ALL ON TABLES TO authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA capitolato GRANT ALL ON SEQUENCES TO authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA capitolato GRANT EXECUTE ON FUNCTIONS TO authenticated, service_role;

-- Esporre lo schema all'API (PostgREST): mantiene gli schemi già esposti e aggiunge "capitolato".
ALTER ROLE authenticator SET pgrst.db_schemas = 'public, graphql_public, cme_generator, capitolato';
NOTIFY pgrst, 'reload config';

-- ── Libreria elementi tecnici (condivisa) ────────────────────
CREATE TABLE IF NOT EXISTS capitolato.technical_elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titolo TEXT NOT NULL,
  image TEXT,
  category_id TEXT,
  descrizione TEXT,
  caratteristiche_dimensionali TEXT,
  riferimenti_normativi TEXT,
  caratteristiche_tecniche TEXT,
  tipo_impiego TEXT,
  modalita_installazione TEXT,
  controlli_collaudi TEXT,
  documentazione TEXT,
  marca TEXT,
  codici_prezzario TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS technical_elements_codici_idx ON capitolato.technical_elements USING GIN (codici_prezzario);

-- ── Progetti di capitolato (privati per utente) ──────────────
CREATE TABLE IF NOT EXISTS capitolato."CapitolatoProject" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT,
  issuer TEXT,
  description TEXT,
  premise TEXT,
  "clientName" TEXT,
  "selectedMaterials" TEXT DEFAULT '[]',
  metadata TEXT,
  ordered_elements TEXT DEFAULT '[]',
  template_url TEXT,
  "lastSaved" TEXT
);

GRANT ALL ON ALL TABLES IN SCHEMA capitolato TO authenticated, service_role;

ALTER TABLE capitolato.technical_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE capitolato."CapitolatoProject" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "elements_authenticated" ON capitolato.technical_elements;
CREATE POLICY "elements_authenticated" ON capitolato.technical_elements
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "projects_own" ON capitolato."CapitolatoProject";
-- Ogni utente gestisce solo i propri capitolati; l'utente master li gestisce tutti.
CREATE POLICY "projects_own" ON capitolato."CapitolatoProject"
  FOR ALL TO authenticated
  USING (auth.uid() = "userId" OR lower(auth.jwt() ->> 'email') = 'r.azevedo@rilodp.it')
  WITH CHECK (auth.uid() = "userId" OR lower(auth.jwt() ->> 'email') = 'r.azevedo@rilodp.it');

-- ── Storage: template Word e immagini degli elementi ─────────
INSERT INTO storage.buckets (id, name, public) VALUES ('capitolato-templates', 'capitolato-templates', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('capitolato-assets', 'capitolato-assets', true) ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "capitolato_templates_all" ON storage.objects;
CREATE POLICY "capitolato_templates_all" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'capitolato-templates') WITH CHECK (bucket_id = 'capitolato-templates');
DROP POLICY IF EXISTS "capitolato_assets_all" ON storage.objects;
CREATE POLICY "capitolato_assets_all" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'capitolato-assets') WITH CHECK (bucket_id = 'capitolato-assets');

NOTIFY pgrst, 'reload schema';
