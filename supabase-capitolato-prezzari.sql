-- Capitolato ↔ prezzari: collegamento tra elementi della libreria e voci di prezzario.
-- Ogni collegamento conserva SEMPRE il prezzario di provenienza (nome + codice),
-- perché lo stesso codice può significare voci diverse in prezzari o edizioni diverse.
-- Eseguire una volta nel SQL Editor di Supabase. Ripetibile.

ALTER TABLE capitolato.technical_elements ADD COLUMN IF NOT EXISTS termini_ricerca TEXT[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS capitolato.element_voci (
  id BIGSERIAL PRIMARY KEY,
  element_id UUID NOT NULL REFERENCES capitolato.technical_elements(id) ON DELETE CASCADE,
  prezzario_id BIGINT,                 -- id al momento del collegamento (può cambiare se il prezzario viene ricaricato)
  prezzario_nome TEXT NOT NULL,
  codice TEXT NOT NULL,
  descrizione TEXT NOT NULL DEFAULT '',
  um TEXT NOT NULL DEFAULT '',
  stato TEXT NOT NULL DEFAULT 'proposta' CHECK (stato IN ('proposta','confermata','rifiutata')),
  ia_esito TEXT,                       -- giudizio dell'IA: si | forse | no (vuoto = non valutata)
  ia_nota TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (element_id, prezzario_nome, codice)
);
ALTER TABLE capitolato.element_voci ADD COLUMN IF NOT EXISTS ia_esito TEXT;
ALTER TABLE capitolato.element_voci ADD COLUMN IF NOT EXISTS ia_nota TEXT;
CREATE INDEX IF NOT EXISTS element_voci_codice_idx ON capitolato.element_voci (prezzario_nome, codice);

-- Ultima verifica per coppia elemento/prezzario: serve a ripetere solo ciò che è nuovo.
CREATE TABLE IF NOT EXISTS capitolato.verifica_log (
  element_id UUID NOT NULL REFERENCES capitolato.technical_elements(id) ON DELETE CASCADE,
  prezzario_id BIGINT NOT NULL,
  prezzario_data_import TIMESTAMPTZ,
  termini_hash TEXT NOT NULL DEFAULT '',
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (element_id, prezzario_id)
);

GRANT ALL ON ALL TABLES IN SCHEMA capitolato TO authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA capitolato TO authenticated, service_role;
ALTER TABLE capitolato.element_voci ENABLE ROW LEVEL SECURITY;
ALTER TABLE capitolato.verifica_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "element_voci_authenticated" ON capitolato.element_voci;
CREATE POLICY "element_voci_authenticated" ON capitolato.element_voci FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "verifica_log_authenticated" ON capitolato.verifica_log;
CREATE POLICY "verifica_log_authenticated" ON capitolato.verifica_log FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Termini di ricerca iniziali (ogni termine = parole/radici che devono comparire tutte nella descrizione
-- della voce; un prefisso "-" esclude la parola; i termini sono alternativi tra loro). Modificabili dall'app.
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['passerell','canale portacavi','canalina metallic'] WHERE titolo = 'Passerella e canale portacavi metallico' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['tubo rigid','tubazion rigid','tubo pvc rigid'] WHERE titolo = 'Tubazione protettiva rigida in PVC' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['tubo flessibil','tubazion flessibil','guaina spiralat','tubo corrugat'] WHERE titolo = 'Tubazione flessibile e guaina spiralata' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['cassett deriv','scatol deriv'] WHERE titolo = 'Cassetta di derivazione a vista' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['pozzett'] WHERE titolo = 'Pozzetto di ispezione e derivazione interrato' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['quadro elettric','quadro distribuz','quadro bt'] WHERE titolo = 'Quadro elettrico di bassa tensione' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['quadro mt','quadro media tension','scomparto mt'] WHERE titolo = 'Quadro di media tensione' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['trasformator mt','trasformator resin','trasformator trifase'] WHERE titolo = 'Trasformatore MT/BT in resina' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['rifasament'] WHERE titolo = 'Quadro di rifasamento' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['gruppo elettrogen'] WHERE titolo = 'Gruppo elettrogeno' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['gruppo statico','gruppi statici','gruppo di continuit'] WHERE titolo = 'Gruppo statico di continuità (UPS)' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['blindo','condotto sbarre','condotti sbarre'] WHERE titolo = 'Blindosbarra e condotti sbarre' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['fg16'] WHERE titolo = 'Cavo BT FG16(O)M16' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['fg17'] WHERE titolo = 'Cavo BT FG17' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['fgt18','ftg18','fg18'] WHERE titolo = 'Cavo BT FGT18(O)M16 resistente al fuoco' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['cav resistent fuoc','fts29','cavo evac','cavo irai'] WHERE titolo = 'Cavo resistente al fuoco IRAI/EVAC' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['cav bus','cav knx'] WHERE titolo = 'Cavo bus KNX' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['interbloccat'] WHERE titolo = 'Presa interbloccata industriale' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['gruppo prese','presa 10/16','presa 2p','presa schuko','presa bipasso','presa unel'] WHERE titolo = 'Gruppo prese di forza motrice' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['alimentazione dirett','punto alimentazione','punto di alimentazione'] WHERE titolo = 'Punto di alimentazione diretta' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['torrett'] WHERE titolo = 'Torretta a scomparsa per forza motrice e dati' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['punto comando','punto luce','comando luce'] WHERE titolo = 'Punto di comando ON-OFF' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['punto knx','comando knx','pulsante knx','interfaccia knx'] WHERE titolo = 'Punto di comando KNX' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['sensor presenz','sensor movim','rilevator presenz','rilevator movim'] WHERE titolo = 'Sensore di presenza e movimento' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['apparecch illumin','corpo illumin','plafonier','downlight','faretto'] WHERE titolo = 'Illuminazione ordinaria' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['armadio rack','armadio dati','rack 19','armadio 19'] WHERE titolo = 'Rack e armadio dati' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['presa rj45','presa dati','connettore rj45','presa lan','punto rete'] WHERE titolo = 'Gruppo presa dati' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['fumo lineare','barriera lineare','barriera infrarossi'] WHERE titolo = 'Rilevatore lineare di fumo' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['rilevator fumo -lineare -aspirazion -barriera','rivelator fumo -lineare -aspirazion -barriera','rilevatore ottic','rivelatore ottic'] WHERE titolo = 'Rilevatore puntiforme di fumo' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['aspirazion fum','campionament aria','rilevator aspirazion','rivelator aspirazion'] WHERE titolo = 'Rilevatore fumi ad aspirazione' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['pulsant allarm','pulsant manual','pulsant antincend'] WHERE titolo = 'Pulsante manuale di allarme incendio' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['sirena','segnalat ottic','segnalat acust','lampeggiat'] WHERE titolo = 'Dispositivo di segnalazione allarme' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['pulsant sgancio','sgancio emergenza','pulsante emergenza'] WHERE titolo = 'Pulsante di sgancio' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['inondazion','allagament'] WHERE titolo = 'Sensore di inondazione' AND termini_ricerca = '{}';
UPDATE capitolato.technical_elements SET termini_ricerca = ARRAY['messa terra','dispersor','picchett','equipotenzial','collettore terra','conduttore terra'] WHERE titolo = 'Impianto di messa a terra' AND termini_ricerca = '{}';

NOTIFY pgrst, 'reload schema';
