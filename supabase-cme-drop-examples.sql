-- Rimuove la tabella cme_examples e la sua funzione (non più usate dal CME Generator).
-- ATTENZIONE: cancella definitivamente i dati. Verifica prima con:
--   SELECT count(*) FROM cme_generator.cme_examples;
DROP FUNCTION IF EXISTS cme_generator.cme_increment_example_usage(BIGINT[]);
DROP TABLE IF EXISTS cme_generator.cme_examples;
NOTIFY pgrst, 'reload schema';
