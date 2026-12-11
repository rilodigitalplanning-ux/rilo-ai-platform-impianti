-- ============================================================
-- Capitolato — popolamento libreria, lotto 1: distribuzione (vie cavi)
-- Fonte: Capitolato ELE.docx (commessa 367 La Goccia), parti non NVP.
-- Esegui nel SQL Editor di Supabase. È ripetibile: salta gli elementi
-- che hanno già lo stesso titolo. Immagini e codici prezzario restano vuoti.
-- Categoria: cat-trays (Passerelle) in attesa di decidere se aggiungere
-- una categoria "Distribuzione e vie cavi".
-- ============================================================

INSERT INTO capitolato.technical_elements
  (titolo, category_id, descrizione, caratteristiche_dimensionali, riferimenti_normativi,
   caratteristiche_tecniche, tipo_impiego, modalita_installazione, controlli_collaudi, documentazione)
SELECT v.* FROM (VALUES

-- 1 ────────────────────────────────────────────────────────
('Passerella e canale portacavi metallico', 'cat-trays',
$$Sistema di passerelle e canali portacavi metallici, nelle esecuzioni a rete (filo d'acciaio) e forata (lamiera d'acciaio), con o senza coperchio, completo di pezzi speciali (curve, derivazioni, riduzioni, incroci, setti separatori) e di sostegni prefabbricati. Costituisce la via cavi principale per la distribuzione di energia e dei circuiti speciali.$$,
$$Dimensioni (larghezza e altezza), esecuzione (rete o forata), presenza di coperchio e finitura superficiale sono desunte dal progetto e dagli elaborati grafici.
Il dimensionamento è studiato in relazione ai quantitativi di cavi da posare, con riserva per futuri ampliamenti.$$,
$$CEI EN 61537 (CEI 23-76) - Sistemi di canali e passerelle portacavi
CEI 7-6 - Zincatura per immersione a caldo
CEI 64-8, par. 522.12 - Effetti sismici
Marchio Italiano di Qualità (IMQ), ove applicabile$$,
$$Materiale: acciaio con protezione superficiale (zincatura; verniciatura a polveri epossidiche ove richiesta, con aree di contatto libere per l'equipotenzialità).
Elementi componibili: la posa richiede solo tagli e forature, senza saldature.
Pezzi speciali prefabbricati con le stesse caratteristiche dei tratti rettilinei.
Viteria e bulloneria in acciaio inossidabile, testa a goccia e sottotesta quadra; esclusi rivetti e viti autofilettanti.
Coperchi con bordi ripiegati, privi di parti taglienti, fissati per incastro o con ganci.
Resistenza meccanica: carico minimo ammesso secondo tabella di prodotto, freccia massima 1/200 della portata intermedia.
Resistenza agli urti: superiore a 20 J a 20 °C ± 5.
Continuità elettrica: ≤ 0,005 ohm/m e ≤ 0,05 ohm in corrispondenza della giunzione.$$,
$$Distribuzione principale di cavi di energia e di segnale in controsoffitto, cavedi, locali tecnici e sotto pavimento galleggiante.
Coperchio obbligatorio per: cavi MT, tratti in zone di passaggio a quota inferiore a 2,5 m e in tutti i casi indicati negli elaborati di progetto.$$,
$$Montaggio secondo le indicazioni del costruttore.
Staffe e mensole dimensionate con i canali al massimo riempimento; calcoli presentati alla DL prima dell'installazione. Interdistanza massima 2 m, con freccia di inflessione non superiore a 5 mm, da adeguare alla zona sismica.
Collegamenti con viti e dadi; saldature non ammesse. Sui giunti strutturali la continuità meccanica va interrotta (riccioli o omega dei cavi).
Tagli e forature senza sbavature, con ripristino della protezione superficiale; passacavi in gomma sui fori di uscita; spigoli smussati o protetti.
Passerelle in filo: le parti tagliate si ripristinano con punti di saldatura e successiva protezione; i bordi non si rimuovono.
Continuità elettrica garantita e dilatazioni lineari compensate.
Passerelle fonia-dati distanziate di almeno 300 mm dalle altre; sotto pavimento galleggiante staccate di almeno 20 mm dal pavimento grezzo.
Cassette di derivazione fissate preferibilmente sull'ala.
Identificazione ogni 5 m e ad ogni cambio di percorso con targhette (min. 100x50 mm): rosso MT, blu BT, giallo illuminazione di sicurezza, bianco comunicazione, grigio diffusione sonora e chiamata, arancio sicurezza, nero gruppo elettrogeno.$$,
$$Accettazione in cantiere: conformità a marche e tipologie approvate dalla DL; esame di consistenza della fornitura e dello stato del materiale.
Controlli iniziali: esame a vista (accessori, assenza di danni, identificazione, connessioni equipotenziali, assenza di parti taglienti, pulizia) e verifica strumentale della continuità di terra in più punti.
Prove secondo CEI EN 61537.
Misurazione: a metro lineare, in funzione di altezza e larghezza.$$,
$$Dichiarazione di conformità del costruttore alla norma di prodotto, schede tecniche, calcoli di dimensionamento di staffe e mensole, verbali delle prove firmati dal responsabile dell'impresa.$$),

-- 2 ────────────────────────────────────────────────────────
('Tubazione protettiva rigida in PVC', 'cat-trays',
$$Tubazione rigida in PVC per vie cavi secondarie di distribuzione elettrica di potenza e speciale, in tutti i diametri, a vista o sotto traccia, completa di raccordi, curve e accessori del costruttore.$$,
$$Diametro in relazione a numero e dimensioni dei conduttori, come da progetto.
Serie leggera o pesante in funzione dell'impiego.$$,
$$CEI EN 61386 (ex CEI EN 50086) - Sistemi di tubi e accessori per installazioni elettriche
CEI EN 60695-2-11 - Prova del filo incandescente$$,
$$Serie pesante a bassissima emissione di alogeni, resistente al filo incandescente a 850 °C.
Materiale: PVC, colore grigio RAL 7035.
Resistenza alla compressione: 750 N.
Resistenza all'urto: 2 kg da 100 mm, posa a parete.
Temperatura di applicazione e installazione: -5 °C / +60 °C.
Resistenza di isolamento: > 100 Mohm a 500 V per 1 minuto.
Rigidità dielettrica: > 20000 V a 50 Hz per 15 minuti.
Autoestinguente.$$,
$$Serie leggera: a vista a quota superiore a 2,5 m dal piano di calpestio; sotto traccia nelle pareti.
Serie pesante: a vista a parete, soffitto o sotto pavimento flottante; sotto traccia nelle pareti e sotto pavimento tradizionale; in ambienti a maggior rischio d'incendio con raccordi che garantiscano il grado di protezione richiesto.$$,
$$Posa secondo le istruzioni del costruttore e le norme CEI, completa di tutti gli accessori.
Percorsi orizzontali, verticali o paralleli agli spigoli delle pareti nella posa sotto traccia.
Posa a vista con ancoraggi a battuta, in numero e interdistanza tali da evitare danni per peso proprio; prevedere ricchezza nelle derivazioni per la dilatazione.
Sfilabilità dei conduttori sempre garantita; coefficiente di stipamento 0,5 per futuri ampliamenti.
Evitare interferenze con altre apparecchiature che possano declassare le prestazioni del materiale.$$,
$$Verifiche: contrassegni di conformità; installazione conforme a progetto e fornitore; diametro in relazione ai conduttori; sfilabilità; assenza di interferenze; compensazione termica lineare.
Misurazione: a metro lineare di sviluppo complessivo, in funzione del diametro.$$,
$$Dichiarazione di conformità alla norma di prodotto del costruttore, schede tecniche, dichiarazione di conformità dell'impianto.$$),

-- 3 ────────────────────────────────────────────────────────
('Tubazione flessibile e guaina spiralata', 'cat-trays',
$$Tubazione flessibile in PVC e guaina spiralata per collegamenti terminali e tratti non rettilinei: connessione scatola-torretta nei pavimenti sopraelevati, collegamenti interni alle macchine e ad organi in movimento.$$,
$$Diametro in relazione a numero e dimensioni dei conduttori, come da progetto.$$,
$$CEI EN 61386 (ex CEI EN 50086) - Sistemi di tubi e accessori per installazioni elettriche
CEI EN 60695-2-11 - Prova del filo incandescente$$,
$$Temperatura di funzionamento: serie standard +5 °C / +60 °C.
Resistenza allo schiacciamento: ≥ 320 N su 5 cm a +20 °C.
Raggio di curvatura: pari al proprio diametro, senza deformazioni o rotture.
Resistenza alla curvatura (5 °C): 5000 flessioni alternate a 90°.
Resistenza di isolamento: > 100 Mohm a 500 V per 1 minuto.
Rigidità dielettrica: > 20000 V a 50 Hz per 15 minuti.
Autoestinguente in meno di 30 secondi; filo incandescente a 850 °C.
Grado di protezione: IP64-IP65.$$,
$$Collegamenti flessibili di terminazione: scatola-torretta sotto pavimento sopraelevato, connessioni interne a macchinari, organi in movimento. Non è una via cavi principale.$$,
$$Posa secondo le istruzioni del costruttore e le norme CEI.
Sfilabilità dei conduttori garantita; coefficiente di stipamento 0,5.
Evitare interferenze con altre apparecchiature che possano declassare le prestazioni.
Verificare le caratteristiche termiche rispetto all'ambiente di installazione.$$,
$$Verifiche: contrassegni di conformità, installazione conforme a progetto, diametro in relazione ai conduttori, caratteristiche termiche, compensazione termica lineare.
Misurazione: a metro lineare di sviluppo, in funzione del diametro.$$,
$$Dichiarazione di conformità alla norma di prodotto del costruttore, schede tecniche, dichiarazione di conformità dell'impianto.$$),

-- 4 ────────────────────────────────────────────────────────
('Cassetta di derivazione a vista', 'cat-trays',
$$Cassetta di derivazione e transito a vista, in tutte le dimensioni, per la giunzione e la derivazione dei circuiti di energia e speciali, con coperchio e morsettiere.$$,
$$Dimensioni desunte dal progetto (es. 100x100, 300x150 mm), in funzione del numero e della sezione dei circuiti.
Grado di protezione minimo IP40, o superiore secondo progetto.$$,
$$CEI 64-8
D.M. 37/2008 e s.m.i. (D.M. 192/2022)
Marcatura conforme alla direttiva BT 2014/35/UE
CEI EN 60670-1 - Scatole e involucri per accessori elettrici per installazioni fisse$$,
$$Materiale: PVC.
Resistenza alla compressione: 750 N.
Resistenza all'urto: 2 kg da 100 mm, posa a parete.
Temperatura di applicazione e installazione: -5 °C / +60 °C.
Resistenza di isolamento: > 100 Mohm a 500 V per 1 minuto.
Autoestinguente.
Coperchio fissato con viti imperdibili o sistema a 1/4 di giro; viti in acciaio inox, ottone o con trattamento anticorrosione.
Setti di separazione fissi nelle cassette con impianti a tensioni nominali diverse.$$,
$$Derivazione e transito dei circuiti di energia e speciali lungo i percorsi a vista, in cavedi, locali tecnici e controsoffitti.$$,
$$Fissaggio a parete o soffitto con almeno due viti.
Ingresso delle tubazioni dai fianchi, solo tramite raccordi adeguati, con grado di protezione non inferiore a quello di progetto; raccordi montati con pre-foratura in opera (non ammesse cassette con passacavi pre-installati).
Tubazioni sporgenti nella cassetta circa 0,5 cm.
Derivazioni con morsettiere fisse o componibili su guida, con serraggio a vite e piastrina; non ammesse nastrature.
Siglatura sulla cassetta del tipo di impianto (Energia, Rilevazione incendio, Dati, Antintrusione, Diffusione sonora, TVCC, Supervisione e controllo, VDCT e controllo accessi) con etichette indelebili con caratteri di almeno 10 mm.
Cavi e circuiti interni con etichetta identificativa.$$,
$$Accettazione: rispetto della normativa di riferimento e delle marcature comunitarie.
Misurazione: a numero, in funzione delle dimensioni.$$,
$$Marcatura CE, dichiarazione di conformità del costruttore, schede tecniche.$$),

-- 5 ────────────────────────────────────────────────────────
('Pozzetto di ispezione e derivazione interrato', 'cat-trays',
$$Pozzetto in calcestruzzo per l'ispezione, la derivazione e il tiro dei cavi lungo i cavidotti interrati, completo di chiusino carrabile.$$,
$$Dimensione interna minima determinata da sezione, numero di conduttori e tipologia del cavo, nel rispetto del raggio di curvatura del costruttore.
Cavi BT FG16 0,6/1 kV (1-5 conduttori): 40x40, 60x60, 80x80, 100x100 cm.
Cavi di segnale (1,5 e 2,5 mm²): 60x60, 80x80, 100x100, 120x120 cm.
Cavi MT unipolari (1-5 conduttori): 40x40, 60x60, 80x80, 100x100 cm.
Cavi MT 6/10, 8,7/15, 12/20 e 18/30 kV e tripolari 6/10 kV: 120x120, 150x150, 175x175, 200x200 cm.
Le dimensioni indicate sono valori minimi cogenti; sezioni ammissibili ridotte per le versioni schermate.$$,
$$CEI EN 124 - Dispositivi di coronamento e di chiusura per zone di circolazione
CEI 64-8 - Impianti elettrici utilizzatori
CEI 11-17 - Impianti di produzione, trasmissione e distribuzione di energia elettrica: linee in cavo$$,
$$Materiale: calcestruzzo, prefabbricato o gettato in opera.
Chiusino in ghisa o altro materiale con classe di carico (EN 124) adeguata alla zona di posa.
Fondo drenante o con foro di scarico per l'evacuazione dell'acqua.
Dimensioni interne tali da garantire agevole infilaggio e raggi minimi di curvatura dei cavi.$$,
$$Ispezione e tiro dei cavi in tratti di cavidotto interrato; cambi di direzione e derivazioni; posa lungo percorsi esterni e carrabili.$$,
$$Posa su sottofondo livellato e compattato.
Pozzetti collocati ad interdistanza e nei punti di deviazione tali da garantire l'infilaggio senza superare gli sforzi di tiro dei cavi.
Innesto dei cavidotti con sigillatura contro l'ingresso di acqua e roditori.
Chiusino a filo del piano finito, con classe di carico adeguata al traffico previsto.$$,
$$Verifica delle effettive dimensioni e quantità rispetto agli elaborati di progetto o alle varianti previste durante la direzione lavori.
Misurazione: a numero, in funzione delle dimensioni interne.$$,
$$Dichiarazione di conformità del prefabbricato e del chiusino (marcatura CE, classe di carico), schede tecniche.$$)

) AS v(titolo, category_id, descrizione, caratteristiche_dimensionali, riferimenti_normativi,
       caratteristiche_tecniche, tipo_impiego, modalita_installazione, controlli_collaudi, documentazione)
WHERE NOT EXISTS (SELECT 1 FROM capitolato.technical_elements e WHERE e.titolo = v.titolo);
