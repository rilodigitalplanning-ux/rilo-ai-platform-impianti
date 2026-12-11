-- Capitolato: categorie della libreria modificabili dall'app (aggiungi, rinomina, elimina).
-- Eseguire una volta nel SQL Editor di Supabase. Ripetibile.

CREATE TABLE IF NOT EXISTS capitolato.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Layers',
  color TEXT NOT NULL DEFAULT '#5F5E5A',
  sort_order INT NOT NULL DEFAULT 0
);

GRANT ALL ON capitolato.categories TO authenticated, service_role;
ALTER TABLE capitolato.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "categories_authenticated" ON capitolato.categories;
CREATE POLICY "categories_authenticated" ON capitolato.categories
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

INSERT INTO capitolato.categories (id, name, icon, color, sort_order) VALUES
  ('cat-power',    'Forza Motrice',     'Zap',       '#2B4A81', 0),
  ('cat-lighting', 'Illuminazione',     'Sun',       '#BA7517', 1),
  ('cat-fire',     'Antincendio',       'Flame',     '#A32D2D', 2),
  ('cat-data',     'Reti Dati / Lan',   'Network',   '#534AB7', 3),
  ('cat-trays',    'Passerelle',        'Layers',    '#0F6E56', 4),
  ('cat-solar',    'Fotovoltaico',      'SunMedium', '#D4A017', 5),
  ('cat-cctv',     'Videosorveglianza', 'Camera',    '#5F5E5A', 6)
ON CONFLICT (id) DO NOTHING;

NOTIFY pgrst, 'reload schema';
