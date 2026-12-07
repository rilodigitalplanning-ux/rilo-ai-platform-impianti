import { useCallback } from 'react';
import { useCme } from '../context/CmeContext';

// Crea un computo vuoto (senza scheda Excel): un progetto senza elementi, da configurare nelle
// Impostazioni del computo e al quale si aggiungono voci con "Inserisci voce".
export function useNewEmptyComputo() {
  const { dispatch } = useCme();
  return useCallback((): void => {
    dispatch({ type: 'IMPORT_PROJECT', payload: { name: 'Nuovo computo', resultados: [] } });
  }, [dispatch]);
}
