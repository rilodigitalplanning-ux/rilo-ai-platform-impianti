-- Capitolato: libreria, lotto 2. Fonte: Capitolato ELE.docx (voci non NVP).
-- Richiede che supabase-capitolato-categories.sql sia già stato eseguito.

INSERT INTO capitolato.categories (id,name,icon,color,sort_order) VALUES
  ('cat-distribution','Distribuzione e vie cavi','Layers','#0F6E56',7),
  ('cat-cables','Cavi','Layers','#534AB7',8),
  ('cat-switchgear','Quadri e cabina','Zap','#2B4A81',9),
  ('cat-earth','Messa a terra','Layers','#993556',10),
  ('cat-automation','Automazione e comando','Layers','#BA7517',11)
ON CONFLICT (id) DO NOTHING;

-- Gli elementi del lotto 1 passano alla nuova categoria
UPDATE capitolato.technical_elements SET category_id='cat-distribution' WHERE titolo IN ('Passerella e canale portacavi metallico','Tubazione protettiva rigida in PVC','Tubazione flessibile e guaina spiralata','Cassetta di derivazione a vista','Pozzetto di ispezione e derivazione interrato');

INSERT INTO capitolato.technical_elements (titolo,category_id,descrizione,caratteristiche_dimensionali,riferimenti_normativi,caratteristiche_tecniche,tipo_impiego,modalita_installazione,controlli_collaudi,documentazione)
SELECT v.* FROM (VALUES
($q$Quadro elettrico di bassa tensione$q$,$q$cat-switchgear$q$,$q$Quadro elettrico di distribuzione in bassa tensione, in armadio componibile addossabile o incassato, con segregazione in forma 1 o 2, completo di apparecchiature di protezione e manovra, schemi e dotazioni standard.$q$,$q$Dimensioni, numero di scomparti, forma di segregazione, correnti nominali e potere di interruzione sono desunti dagli schemi unifilari di progetto.$q$,$q$CEI EN 61439 (ex CEI 17-13)$q$,$q$CARATTERISTICHE TECNICHE DI QUALITA’ GENERALI:
GENERALITÀ
Gli scomparti BT da interno, componibili, con segregazione in forma 1 e 2, per distribuzione secondaria saranno del tipo ad armadio, addossabili a parete o incassati nella stessa, con accessibilità anteriore.
CARPENTERIA
La struttura del quadro sarà realizzata con montanti funzionali (predisposti per fissaggio pannelli, cerniere porte, ancoraggi per eventuali affiancamenti, ecc…) in profilati di acciaio e pannelli di chiusura (nel caso in cui l’esecuzione non sia di tipo monoblocco) in lamiera ribordata avente spessore non inferiore a 10/10 mm. Sarà chiusa su ogni lato e posteriormente; i pannelli perimetrali saranno fissati a mezzo di serraggi non sporgenti.
La carpenteria nel complesso dovrà essere opportunamente trattata, internamente ed esternamente, contro la corrosione, mediante cicli di verniciatura (esenti da ossidi di metalli pesanti) o rivestiti mediante sistemi di plastificatura a caldo a seconda del luogo di installazione.
CARATTERISTICHE TECNICO – FUNZIONALI:
Tensione nominale di impiego: 380 V + N;
Tensione di isolamento: 660 V;
Frequenza nominale: 50 Hz;
Tensione di prova per 60 sec.
circuiti di potenza: 2.500 V;
circuiti ausiliari: 2.000 V;
Corrente nominale di c.to c.to: In relazione alle indicazioni di progetto;
Grado di protezione: In relazione alle indicazioni di progetto IP 3X o IP 4X;
Eventuale Portella Dx/Sx: Cieca con chiusura a chiave, o trasparente con chiusura a chiave e cristallo temperato UNI 7142;
Esecuzione: In relazione alle indicazioni di progetto con o senza vano cavi;
Rivestimenti meccanici: Classe 1 (uno) di reazione al fuoco;
Rivestimenti elettrici: Classe 1 (uno) di reazione al fuoco;
Componenti plastici: Autoestinguenti secondo le norme UL 94 Grado V0, IEC 695.2.1;
Accessori di trasporto: I quadri con altezze maggiori di 600 mm saranno dotati di appositi golfari di sollevamento a comparsa;
Temperatura assoluta: -5°C/+40°C;
Valori medi temperatura: 35°C;
Umidità relativa: <=50% con 40°C di temperatura ambiente;
Altitudine s.l.m.: <2.000 m;
Possibilità di condensa: modesta;
Atmosfera: non inquinata.
La carpenteria sarà dimensionata affinché la temperatura di esercizio assicuri una adeguata dissipazione per convenzione ed irraggiamento del calore prodotto dalle perdite, in relazione alle condizioni ambientali di installazione, determinate dalle indicazioni di progetto.
Tutti i componenti di manovra/protezione/misurazione saranno facilmente accessibili dal fronte mediante pannelli di altezza standard avvitati o incernierati con apertura destrorsa (Dx) o sinistrorsa (Sx). Questi rappresentano l’unità modulare su cui vengono dimensionati tutti i restanti elementi del quadro (strutture, portelle, pannelli ecc…). Ciascun pannello frontale, sarà predisposto di adeguata/e asola/e per consentire il passaggio delle apparecchiature.
Il fissaggio degli elementi costituenti la struttura metallica portante nonché le parti funzionali, avverrà a mezzo di viteria (es. con rondelle autograffanti), cerniere ed altri sistemi di fissaggio, in grado di mantenere la continuità metallica tra le parti.
Dovrà permettere l’ingresso cavi di alimentazione dall’alto e/o dal basso, a mezzo di apposite piastre (sulla testata e sulla base) asportabili.
Colore della carpenteria sulla base delle indicazioni di progetto.
APPARECCHIATURE
Tutte le apparecchiature saranno fissate su guide (se modulari) o su apposite piastre di base (predisposte di tutte le forature e posizioni di montaggio necessarie all’installazione delle apparecchiature), fissate su specifiche traverse di sostegno.
I componenti dovranno essere facilmente ispezionabili per manutenzione, ampliamento e/o sostituzione. La componentistica relativa e indicazioni/visualizzazioni analogiche/digitali nonché pulsantiera, selettori e commutatori, saranno fissati sui pannelli frontali. In particolare le apparecchiature di misura verranno posizionate (salvo diverse indicazioni di progetto) nella parte frontale superiore del quadro, onde consentire una rapida ed efficace lettura dei parametri rilevati.
Sul pannello frontale ogni apparecchiatura sarà contrassegnata da targhette indicanti il circuito/servizio di appartenenza.
Nel quadro verrà installata la configurazione di apparecchiature/sistemi prevista nelle indicazioni di progetto. La struttura sarà idonea per ospitare le normali tipologie di apparecchiature elettriche quali:
Apparecchiature modulari (Interruttori automatici, interruttori differenziali, interruttori di apparecchi di protezione, apparecchi per comando e funzioni ausiliarie, apparecchi di misura e controllo, ecc…).
Apparecchi per applicazioni industriali (Contattori e relè termici, salvamotori, commutatori a camme, unità di comando e segnalazione, ecc…).
SCHEMI E DOTAZIONI STANDARD
Ciascun quadro, sarà corredato di apposita tasca porta- schemi, ove saranno contenuti gli elaborati grafici relativi agli schemi elettrici funzionali e di potenza, rigorosamente aggiornati al come costruito.
Il quadro sarà inoltre completo di:
una o più targhe, marcate in modo indelebile e poste in posizione facilmente visibili e leggibili a quadro installato, riportante Norme o marchio di fabbrica del costruttore (colui che ne assume la responsabilità), tipo, stringa di identificazione del quadro;
targhe monitrici;
targhette imperdibili di identificazione delle relative utenze elettriche;
golfari di sollevamento.$q$,$q$Distribuzione secondaria di energia in BT da locali tecnici e quadri di zona.$q$,$q$$q$,$q$CEI EN 61439 con certificazione da parte dell'appaltarore del superamento delle prove previste dalla norma stessa
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Il quadro dovrà avere all'interno una tasca per il contenimento di tutta la documentazione a corredo. Tale documentazione deve essere redatta secondo la seguente struttura o comunque deve contenere tutte le informazioni di dettaglio esplicitate per ogni paragrafo che segue:
1.copertina
2.riepilogo dati generali
3.lista fogli
4.legenda simboli grafici, colori conduttori e sezioni minime di cablaggio
5.disegno del fronte quadro e vista laterale
6.schema unifilare di potenza
7.schema multifilare per circuiti ausiliari
8.lista morsettiere
9.lista parti di scorta e ricambio
Misurazione: I quadri elettrici di bassa tensione dovranno essere rispondenti per numero e tipologia agli schemi unifilari previsti dal progetto esecutivo o a quanto concordato con la DL durante lo svolgimento del cantiere$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Quadro di media tensione$q$,$q$cat-switchgear$q$,$q$Quadro di media tensione per interno con involucro metallico, composto da scomparti di arrivo, misura, protezione e partenza, completo di apparecchiature di manovra e protezioni.$q$,$q$Tensione nominale, corrente nominale, corrente di breve durata e numero di scomparti sono desunti dagli schemi unifilari di progetto.$q$,$q$CEI 016
CEI 11-27
CEI EN IEC 61936-1
CEI EN 62271-1 Apparecchiatura di manovra e comando in alta tensione
CEI EN 62271-200 Apparecchiature in involucro metallico per correnti alternate AT
CEI EN 62271-100 Interruttori per correnti alternate AT
CEI EN 62271-106 Contattori e avviatori basati su contattori in corrente alternata ad alta tensione
CEI EN 62271-102 Sezionatori in corrente alternata e sezionatori di terra
CEI EN 62271-103 Interruttori di manovra e interruttori di manovra-sezionatori per alta tensione
CEI EN 62271-105 Interruttori di manovra e interruttori di manovra-sezionatori combinati con fusibili per corrente alternata
CEI EN 60282-1 Fusibili a tensione superiore a 1000 V
CEI EN 61000-4-4 Compatibilità elettromagnetica
CEI EN 61869-2 Trasformatori di corrente
CEI EN 61869-3 Trasformatori di tensione
CEI EN 60044-8 Trasformatori di corrente elettronici
CEI EN 60076
CEI EN 50588- 1
CEI EN 60068-3-3, IEEE 693/2005 Prove sismiche$q$,$q$CARATTERISTICHE TECNICHE DI QUALITA’ GENERALI
Il prodotto dovrà essere conforme ai requisiti relativi alle apparecchiature di media tensione per interno con involucro metallico, secondo la definizione della norma CEI EN 62271-200. Le caratteristiche ambientali del luogo di installazione dovranno essere le seguenti:
Temperatura ambientale:
•Minima: - 5°C
•Massima: +40°C
Umidità relativa: Massima 95%
Altitudine: < 1000 metri s.l.m
Il quadro di Media Tensione dovrà avere le seguenti prestazioni
APPARECCHIATURE
Al fine di garantire l'efficienza e l'affidabilità dell'intera unità funzionale, tutte le apparecchiature di potenza (interruttore, contattore, sezionatore di terra) e di misura/protezione (relè, TA, TV…) dovranno obbligatoriamente essere realizzate dallo stesso costruttore del quadro o da aziende appartenenti allo stesso gruppo.
Tutti i comandi delle apparecchiature dovranno essere posizionati sul fronte dell’unità funzionale.
Le unità funzionali saranno equipaggiate dai seguenti componenti:
Interruttore
L'interruttore sarà progettato in conformità alla norma CEI EN 62271-100.
Il mezzo di interruzione usato sarà l’esafluoruro di zolfo con polo in pressione secondo il concetto di "sistema sigillato a vita" in accordo alla normativa CEI EN 62271-1.
Sarà oggetto di rapporti di prove emessi da un laboratorio riconosciuto e accreditato da un organismo internazionale.
In ogni caso l'interruttore ed il suo dispositivo di comando dovranno verificare come minimo le seguenti caratteristiche di durata:
•Numero di operazioni: 10000.
•Numero di interruzione alla corrente nominale: 10000.
Apparecchio combinato (3 funzioni in un’apparecchiatura)
Per ridurre la dimensione delle unità interruttori e dell’intero quadro di media tensione, si potrà utilizzare un apparecchio combinato che sarà progettato in conformità alle normative CEI EN 62271-100, CEI EN 62271-102.
Dovrà unire in un unico dispositivo le funzioni di interruttore con isolamento in vuoto, sezionatore di linea e sezionatore di messa a terra con isolamento in SF6 secondo il concetto di "sistema sigillato a vita" in accordo alla normativa CEI EN 62271-1.
Essendo le tre funzioni (Interruttore, sezionatore di linea e sezionatore di terra) racchiuse un unico apparecchio, questo dovrà avere interblocchi meccanici tra interruttore e sezionatore di linea e tra interruttore e sezionatore di terra.
In ogni caso l'interruttore ed il suo dispositivo di comando dovranno verificare come minimo le seguenti caratteristiche di durata:
•Numero di operazioni: 5000.
•Numero di interruzione alla corrente nominale: 5000.
Contattore (Fino A 12kv)
Il contattore dovrà essere conforme alle norme CEI EN 62271-106 e CEI EN 62271-105
Il mezzo di interruzione dovrà essere il gas SF6.
Per correnti di cortocircuito superiori a 10 kA alla tensione di 7.2 kV il contattore dovrà essere associato a tre fusibili in modo tale che l'intervento di uno dei fusibili provochi l'apertura del contattore.
Il contattore potrà essere del tipo a ritenuta magnetica o ad aggancio meccanico.
In tutti i casi il contattore dovrà possedere come minimo le seguenti caratteristiche di durata:
Numero di manovre:
•300.000 per ritenuta magnetica
•100.000 per aggancio meccanico
Interruttore Di Manovra-Sezionatore (Ims) – Sezionatore
L’interruttore di manovra-sezionatore dovrà essere conforme alle norme CEI EN 62271-103.
Il sezionatore dovrà essere conforme alle norme CEI EN 62271-102.
Entrambe le apparecchiature dovranno avere doppio sezionamento ed essere contenute in un involucro "sigillato a vita”, (CEI EN 62271-1) di resina epossidica, il mezzo di interruzione dovrà essere il gas SF6. Il sezionatore dovrà avere a tre posizioni, Chiuso sulla linea, - Aperto, - Messo a terra
Il potere di chiusura della messa a terra dell'IMS sarà uguale a 2.5 volte la corrente nominale ammissibile di breve durata. Dovrà essere possibile verificare visivamente la posizione dell'IMS o sezionatore a vuoto tramite un apposito oblò.
I comandi dei sezionatori saranno posizionati sul fronte dell'unità funzionale. Gli apparecchi saranno azionabili mediante una leva asportabile e con sistema “anti-reflex” in modo da assicurare la sicurezza degli operatori.
Sezionatore Di Terra
I cavi MT dovranno essere messi a terra per mezzo di un sezionatore di terra conforme alle norme CEI EN 62271- 102.
Dovrà essere possibile verificare visivamente la posizione del sezionatore di terra tramite un apposito oblò.
I comandi del sezionatore di terra saranno posizionati sul fronte dell'unità funzionale. L’apparecchio dovrà essere azionabile mediante una leva asportabile e con sistema “anti-reflex” in modo da assicurare la sicurezza degli operatori. La manovra del sezionatore di terra potrà essere impedita mediante blocchi a chiave o l’uso di uno o più lucchetti.
Sistema Di Protezione E Controllo
Le unità funzionali dovranno essere dotate di relè di protezione di tipo “universale” che integrano come minimo le protezioni 50, 51, 50N, 51N, 67, 67N per essere adatte nella maggior parte degli utilizzi. Le protezioni dovranno avere un display grafico liberamente configurabile e web server per facilitare la programmazione.
Trasformatori Di Corrente
I trasformatori di corrente saranno trasformatori convenzionali in conformità alle norme internazionali.
Saranno realizzati in resina epossidica.
Trasformatori Di Corrente Elettronici
I trasformatori di corrente elettronici in scatolato termoplastico, con isolamento 0,72 kV adatti al montaggio su cavo MT, avranno l’uscita in mV .
Trasformatori Di Tensione
I trasformatori di tensione saranno trasformatori convenzionali conformi alle norme internazionali. Saranno realizzati in resina epossidica.
Dispositivi Di Blocco
L’interruttore ed i sezionatori dovranno poter essere bloccati in una qualsiasi delle loro posizioni mediante serrature a chiave e/o lucchetti.$q$,$q$Ricezione e distribuzione dell'energia in media tensione in cabina MT/BT.$q$,$q$$q$,$q$Tutti gli scomparti costituenti il quadro sono sottoposti alle seguenti prove e devono essere corredati
da specifiche certificazioni:
Prove di accettazione
- controllo visivo e dimensionale
- controllo rispondenza alle specifiche richieste nel capitolato speciale
- controllo carpenteria, sbarre e connessioni primarie
- controllo funzionamento meccanico
- controllo dati nominali apparecchiature
- controllo targhette /etichettature
- controllo della marcatura CE
- controllo cablaggio
- controllo verniciatura
- controllo delle protezioni
- controllo del grado di protezione del quadro
- verifica delle proprietà dielettriche con tensione applicata ai circuiti ausiliari e di potenza, alla frequenza di 50 Hz per 1 minuto
- misura resistenza di isolamento su circuiti ausiliari e di potenza
- prove di funzionamento elettrico e sequenze
- verifica di continuità dei circuiti di protezione
- verifica schemi elettrici
Prove tipo
- certificato di conformità CESI
Certificazioni
- dichiarazione di conformità CE del costruttore del quadro
- dichiarazione di conformità del quadro alla regola dell’arte da parte dell’installatore del quadro
Il quadro deve essere fornito con i relativi schemi costruttivi su supporto cartaceo e con i relativi schemi elettrici su supporto sia cartaceo che informatico, dovendo altresì essere dotato di libretto d’uso e manutenzione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Trasformatore MT/BT in resina$q$,$q$cat-switchgear$q$,$q$Trasformatore trifase MT/BT con isolamento in resina, completo di centralina termica, accessori e collegamenti.$q$,$q$Potenza nominale, tensioni primaria e secondaria, gruppo vettoriale e tensione di cortocircuito sono desunti dal progetto.$q$,$q$CEI 016
CEI 11-27
CEI EN IEC 61936-1
CEI EN 62271-1 Apparecchiatura di manovra e comando in alta tensione
CEI EN 62271-200 Apparecchiature in involucro metallico per correnti alternate AT
CEI EN 62271-100 Interruttori per correnti alternate AT
CEI EN 62271-106 Contattori e avviatori basati su contattori in corrente alternata ad alta tensione
CEI EN 62271-102 Sezionatori in corrente alternata e sezionatori di terra
CEI EN 62271-103 Interruttori di manovra e interruttori di manovra-sezionatori per alta tensione
CEI EN 62271-105 Interruttori di manovra e interruttori di manovra-sezionatori combinati con fusibili per corrente alternata
CEI EN 60282-1 Fusibili a tensione superiore a 1000 V
CEI EN 61000-4-4 Compatibilità elettromagnetica
CEI EN 61869-2 Trasformatori di corrente
CEI EN 61869-3 Trasformatori di tensione
CEI EN 60044-8 Trasformatori di corrente elettronici
CEI EN 60076
CEI EN 50588- 1
CEI EN 60068-3-3, IEEE 693/2005 Prove sismiche$q$,$q$Il trasformatore dovrà essere pienamente conforme a tutte le parti pertinenti della norma CEI EN 60076 e agli standard internazionali di riferimento. Questa specifica deve essere letta insieme alle direttive, agli standard ed alle specifiche di seguito elencate che - insieme alla scheda tecnica del trasformatore- fornisce i requisiti tecnici.
L’apparecchiatura dovrà essere completamente collaudata e rispondente alle prove di tipo previste e corredata di dichiarazione che definisca la disponibilità, l’affidabilità e la manutenibilità dell’apparecchiatura in relazione a un’aspettativa di vita del prodotto definita e conforme ai seguenti standard di riferimento e condizioni di servizio
Condizioni di Servizio (CEI EN IEC 60076-11)
L’altitudine standard, indicata sulla scheda tecnica del trasformatore, è 1000 m sopra il livello del mare; La frequenza nominale è 50 o 60 Hz;
I valori di rumore devono essere testati in conformità con la norma CEI EN 60076-10;
La temperatura ambiente massima è di + 40 °C, quindi la temperatura ambiente e le medie dovranno essere, 30 C (media giornaliera), 20 °C (media annuale), 40 °C (temperatura massima accettabile).
AVVOLGIMENTO BT
L'avvolgimento BT dovrà essere prodotto utilizzando lamine di alluminio o rame (secondo la preferenza del produttore) per annullare le sollecitazioni assiali durante il cortocircuito; questo foglio sarà isolato tra ogni strato utilizzando un film di resina epossidica pre-impregnata di classe F riattivata al calore.
Le estremità dell'avvolgimento dovranno essere protette e isolate utilizzando un materiale isolante di classe F.
L'intero gruppo di avvolgimento dovrà essere polimerizzato in forno, per garantire:
•Elevata resistenza agli ambienti inquinati
•Eccellente tenuta dielettrica
•Ottima resistenza al cortocircuito
AVVOLGIMENTO MT
Gli avvolgimenti di MT dovranno essere separati dagli avvolgimenti BT per dare un isolamento e distanziamento tra i circuiti MT e BT al fine di evitare il deposito di polvere sui distanziatori posti nel campo elettrico radiale e per facilitare la manutenzione. Questi dovranno essere realizzati in filo o foglio di alluminio o di rame (secondo la preferenza del produttore) con isolamento di classe F. Gli avvolgimenti MT dovranno essere colati sotto vuoto in resina epossidica di classe F con certificazione F1 (ignifuga) composto da:
•una resina epossidica
•un indurente all'anidride con un additivo di flessibilità
•una carica ritardante di fiamma.
La carica ritardante ignifuga dovrà essere accuratamente miscelata con la resina e l'indurente. Dovrà essere composto da polvere di allumina triidratata (o idrossido di alluminio) o altri prodotti ritardanti di fiamma da specificare, possono essere miscelati con silice. Il sistema di colata dovrà essere di classe F.
L'interno e l'esterno degli avvolgimenti dovranno essere rinforzati con una combinazione di fibra di vetro per fornire un'eccellente resistenza meccanica (da shock termici e sforzi dovuti ad un cortocircuito).
DISTANZIATORI E SUPPORTO AVVOLGIMENTO MT
I distanziatori dovranno fornire un adeguato supporto durante il trasporto, il funzionamento e le condizioni di cortocircuito, nonché in caso di terremoto, dovranno essere di forma circolare per una facile pulizia ed essere realizzati con alette per aumentare la distanza di isolamento e per fornire una migliore resistenza dielettrica in condizioni di umidità o pesante inquinato. Il distanziatore MT dovrà essere un componente separato dal distanziatore BT al fine di fornire una distanza di dispersione corretta tra gli avvolgimenti MT e BT ed evitare l'accumulo di polvere.
Questi distanziatori dovranno includere un cuscino in elastomero che consentirà di assorbire l'espansione in base alle condizioni di carico. Questo cuscino in elastomero dovrà essere incorporato nel distanziatore per evitare che venga deteriorato dall'aria o dai raggi UV.
COLLEGAMENTI MT
I collegamenti MT del trasformatore dovranno essere posizionati sulla parte superiore della bobina. Ogni barra sarà forata con un foro da 13 mm predisposto per il collegamento dei capicorda dei cavi MT. Le barre di collegamento MT per la chiusura del triangolo dovranno essere in tubi di rame rigidi protetti da guaina termorestringenti, non sono consentiti i collegamenti MT in cavo al fine di evitare qualsiasi rischio di contatto. Le connessioni MT del trasformatore saranno in rame.
COLLEGAMENTI BT
I collegamenti BT del trasformatore dovranno essere posizionati sulla sommità delle bobine sul lato opposto ai collegamenti MT. Il collegamento del neutro dovrà essere direttamente alla barra neutra situata tra le fasi BT.
Le barre di connessione BT dovranno essere in rame o in alluminio stagnato (secondo la preferenza del produttore). L'uscita di ciascun avvolgimento BT dovrà comprendere un terminale di connessione in alluminio o rame stagnato, che consentirà di effettuare tutti i collegamenti senza utilizzare un'interfaccia di contatto (grasso, nastro bimetallico: fuori dalla fornitura).
PRESE DI REGOLAZIONE MT:
Le prese di regolazione, dovranno essere realizzate sull'avvolgimento primario per adattare il trasformatore al valore reale della tensione di alimentazione, dovranno essere realizzate con apposite barrette da manovrare a trasformatore disinserito.$q$,$q$Trasformazione MT/BT in cabina elettrica per la distribuzione ai quadri generali.$q$,$q$$q$,$q$CEI EN 60076 (e le sue parti)
CEI EN 50464-1
Regolamento UE 548/2014 (e successive modifiche come il Regolamento (UE) 2019/1783)
CEI EN 61936-1
Norma CEI 78-17
Prove di accettazione
- Controllo visivo e dimensionale
- Prove di tensione applicata sul primario contro il secondario e massa
- Prove di tensione applicata sul secondario contro il primario e massa
- Prove di tensione indotta
- Misure delle perdite e della corrente a vuoto
- Determinazione della corrente a vuoto all’inserzione della macchina
- Rilievo della curva di magnetizzazione (da 0,8 Vn a 1,2 Vn)
- Misura della tensione di corto circuito e delle perdite di carico
- Misura dei rapporti di trasformazione
- Verifica della polarità e degli spostamenti angolari
- Misura di resistenza degli avvolgimenti
- Determinazione perdite a carico e tensione di corto circuito
- Determinazione delle cadute di tensione percentuali con csfì 0,8 ed 1 nelle seguenti condizioni di carico 1/1, ¾, ½
- Determinazione del rendimento percentuale con cosfì 0,8 ed 1 nelle seguenti condizioni di carico 1/1, ¾, ½
- Misura spessore verniciatura
Certificazioni
- Certificazione di taratura degli strumenti con i quali vengono condotti i collaudi
- Dichiarazione di conformità CE del costruttore dei trasformatori
- Dichiarazione di conformità dei trasformatori alla regola dell’arte da parte dell’installatore dei trasformatori
Ciascun trasformatore sarà fornito di libretto d’uso e manutenzione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Quadro di rifasamento$q$,$q$cat-switchgear$q$,$q$Quadro di rifasamento automatico o fisso a gradini, con condensatori, contattori e regolatore, per il miglioramento del fattore di potenza.$q$,$q$Potenza reattiva totale e numero di gradini sono desunti dal progetto.$q$,$q$CEI EN 61439 (ex CEI 17-13)$q$,$q$Tensione nominale 415 Vac
Max. tensione sui condensatori (senza distorsione armonica):
450 Vac serie RFIX-B15;
550 Vac serie RFIX- B50;
Frequenza nominale 50 Hz
Isolamento 690 Vac
Sovraccarico in tensione 1,1 Un (tensione nominale)
Tolleranza sulla capacità -5% / +10%
Resistenza di scarica 75V residui entro 3 minuti (inclusa)
DATI TECNICI
Alimentazione: Trifase + terra.
Grado di protezione: IP 30.
Installazione: Verticale, in esecuzione da parete . Installazione per interno, in posizione che favorisca la ventilazione ed esente da irraggiamento solare.
Ventilazione: Naturale.
Perdite del dielettrico: ≤ 0,2 W / kvar.
Fusibili: Solo nella versione T. Le batterie capacitive sono protette da terne di fusibili. Il sistema di protezione dei circuiti di potenza (fusibili NH-00 curva gG) prevede l'impiego di fusibili ad alto potere d'interruzione
Condensatori: Condensatori monofase in polipropilene metallizzato autorigenerabile (MKP), dotati di dispositivo antiscoppio e resistenza di scarica. Sono impregnati in olio vegetale, esente da PCB. Collegamento a triangolo.
Tipo di servizio continuativo.
• sovratensione: 1,1 x Un (8h / 24h)
• sovraccarico di corrente: 1,3 x In
• perdite per dissipazione: ≤0,4 W/kvar
• categoria temperatura: -25 / D$q$,$q$Rifasamento centralizzato in cabina o nel quadro generale BT.$q$,$q$$q$,$q$Tutti gli scomparti costituenti il quadro sono sottoposti alle seguenti prove e corredati da specifiche
certificazioni:
Prove di accettazione
- controllo visivo e dimensionale
- controllo rispondenza alle specifiche richieste nel capitolato speciale
- controllo carpenteria, sbarre e connessioni primarie
- controllo funzionamento meccanico
- controllo dati nominali apparecchiature
- controllo targhette /etichettature
- controllo della marcatura CE
- controllo cablaggio
- controllo verniciatura
- controllo delle protezioni
- controllo del grado di protezione del quadro
- verifica delle proprietà dielettriche con tensione applicata ai circuiti ausiliari e di potenza, alla frequenza di 50 Hz per 1 minuto
- misura resistenza di isolamento su circuiti ausiliari e di potenza
- prove di funzionamento elettrico e sequenze
- verifica di continuità dei circuiti di protezione
- verifica schemi elettrici
Certificazioni
- dichiarazione di conformità CE del costruttore del quadro
- dichiarazione di conformità del quadro alla regola dell’arte da parte dell’installatore del quadro
- Il quadro deve essere fornito con i relativi schemi costruttivi su supporto cartaceo e con i relativi schemi elettrici su supporto sia cartaceo che informatico, dovendo altresì essere dotato di libretto d’uso e manutenzione
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Gruppo elettrogeno$q$,$q$cat-switchgear$q$,$q$Gruppo elettrogeno cofanato per l'alimentazione di emergenza, completo di quadro di comando, serbatoio, silenziatore e opere accessorie.$q$,$q$Potenza in emergenza, tensione e frequenza sono desunte dal progetto.$q$,$q$D.P.R. 151/2011
Norma ISO 8528 / CEI 11-20$q$,$q$Gruppo elettrogeno previsto del tipo cofanato, con potenza elettrica in emergenza pari a 200 kVA. Le opere necessarie per la presa e l'espulsione dell’aria dovranno essere progettate e realizzate in modo da garantire un’adeguata silenziatura, al fine di contenere il livello di pressione sonora all’esterno del locale a una distanza di 7 metri entro il limite massimo di 65 dB(A), salvo diverse specifiche prescrizioni. Al fine di mitigare il rumore derivante dalle vibrazioni generate dalle apparecchiature, dovrà essere assicurata una riduzione delle vibrazioni non inferiore al 95%, da ottenere mediante l’impiego di basamenti in calcestruzzo e/o di supporti antivibranti opportunamente dimensionati in funzione delle caratteristiche del gruppo elettrogeno e delle condizioni di installazione.$q$,$q$Alimentazione di emergenza e sicurezza in caso di mancanza della rete.$q$,$q$$q$,$q$CEI 64-8
ISO 8528
Test di Prestazione:
Vengono eseguite prove di carico per valutare la capacità del GE di fornire potenza e mantenere stabilità (tensione e frequenza) anche sotto carichi variabili.
Test Funzionali:
Si testano le funzionalità del sistema di avviamento, l'interfaccia utente e la risposta automatica in caso di mancanza di rete.
Test di Sicurezza:
Si verificano i dispositivi di sicurezza, i sistemi di allarme e la conformità alle norme di prevenzione incendi, specialmente per GE di potenza superiore a 25 kW, che richiedono il Certificato di Prevenzione Incendi (CPI).
Test di Compatibilità Elettromagnetica:
Si esegue la prova secondo la norma EN 50121-3-2 per verificare che il GE non interferisca con altri apparecchi elettronici e viceversa.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Gruppo statico di continuità (UPS)$q$,$q$cat-switchgear$q$,$q$Gruppo statico di continuità composto da raddrizzatore/caricabatterie, inverter, by-pass statico e manuale e batterie.$q$,$q$Potenza nominale, autonomia e tipo di batterie sono desunti dal progetto.$q$,$q$1) CEI EN 62040-1 (Sistemi di alimentazione elettrica non interrompibile - Parte 1: Requisiti generali) che stabilisce i requisiti di sicurezza e le specifiche generali per gli UPS.
2) CEI EN 62040-2 (Parte 2: Requisiti di qualità dell'energia) che fornisce le linee guida sui requisiti di qualità dell'energia e sulle modalità di prova per garantire la compatibilità elettromagnetica degli UPS.
3) CEI EN 62040-3 (Parte 3: Requisiti di performance) che definisce i requisiti di prestazione per gli UPS, inclusi i  criteri di efficienza e le modalità di prova per verificarne la conformità.
4) CEI EN 60529 (Gradi di protezione forniti dagli involucri - IP) che specifica i requisiti per la protezione degli UPS contro l'ingresso di corpi solidi e liquidi.$q$,$q$Gli UPS devono risultare costituiti da raddrizzatore/caricabatterie, inverter, commutatore statico di by-pass automatico, interruttore di by-pass manuale per manutenzione e batterie, racchiusi in uno o più involucri prefabbricati in lamiera di acciaio verniciata, rispondenti per quanto possibile alle prescrizioni per i quadri elettrici di bassa tensione; il raddrizzatore/caricabatterie deve essere dimensionato per alimentare simultaneamente la batteria alla massima corrente di carica e l’inverter a piena potenza. Il commutatore statico deve trasferire automaticamente l’alimentazione del carico da inverter a rete e viceversa senza disservizi in caso di sovraccarico dell’inverter, fine scarica della batteria, surriscaldamento, guasto dell’inverter o cortocircuito a valle dell’UPS; il ripristino del funzionamento su inverter deve avvenire in modo automatico e senza interruzione non appena le condizioni rientrano nella norma e, qualora inverter e rete di riserva non risultino sincronizzati al momento del trasferimento, deve essere possibile impostare un ritardo di commutazione, con valore preimpostato pari a 20 ms, per proteggere l’utenza. L’interruttore di by-pass manuale deve consentire il trasferimento del carico sulla rete di riserva senza interruzione per permettere le operazioni di manutenzione; in tale configurazione raddrizzatore, caricabatterie, inverter e by-pass automatico devono risultare spenti e isolati dalle reti di alimentazione e anche la batteria deve essere isolata tramite apertura della relativa protezione. Il modo di funzionamento, singolo, parallelo modulare, parallelo distribuito e analoghi, è descritto nella relazione tecnica e negli elaborati grafici di progetto. I gruppi di continuità devono essere costruiti per operare come sistema in linea con funzionamento normale in cui l’alimentazione è sempre fornita dall’inverter che è alimentato dalla rete tramite il raddrizzatore/caricabatterie, con raddrizzatore che mantiene il massimo livello di carica delle batterie e inverter costantemente sincronizzato con la rete di riserva per trasferimenti senza interruzione; con funzionamento in modalità di risparmio di energia economy in cui l’utenza è alimentata tramite la linea di by-pass; e con funzionamento in arresto dell’inverter o in sovraccarico in cui l’utenza è automaticamente trasferita sulla rete di riserva, fermo restando che in caso di sovraccarico con rete non idonea il sistema non consente il trasferimento e l’inverter continua ad alimentare il carico per un tempo dipendente dall’entità del sovraccarico. L’Appaltatore deve verificare la selettività totale del sistema tra le protezioni interne all’UPS e quelle a monte e a valle nelle due condizioni di funzionamento fondamentali, con commutatore statico o by-pass manuale inseriti avendo nel punto di consegna la corrente di cortocircuito massima prevista, e con commutatore statico e by-pass manuale non inseriti tenuto conto che la corrente di cortocircuito è quella in uscita dall’UPS. Le batterie, del tipo stazionario al piombo, devono essere accoppiate agli UPS per assicurare, attraverso l’inverter, l’alimentazione delle utenze per l’autonomia richiesta quando la tensione di rete viene a mancare o risulta fuori tolleranza o durante microinterruzioni; l’Appaltatore deve indicare chiaramente il tipo di batteria proposta sia come tipologia costruttiva sia come tipologia di piastra. Per gli UPS trifase devono essere rispettati i seguenti valori prestazionali: per le taglie da 10 a 50 kVA la rumorosità a 1 m secondo ISO 3746 è pari a 55 dB(A) con rendimento al 100% e al 50% del carico nominale maggiore di 0,94, rendimento in modalità economy maggiore di 0,98, fattore di potenza in ingresso maggiore di 0,99 e distorsione di corrente THDI inferiore al 3%; per le taglie da 60 a 80 kVA la rumorosità è pari a 65 dB(A) con gli stessi limiti di rendimento, economy, fattore di potenza e THDI inferiore al 3%; per le taglie da 100 a 120 kVA la rumorosità è pari a 68 dB(A) con prestazioni analoghe; per le taglie da 160 a 200 kVA la rumorosità è pari a 70 dB(A) con i medesimi limiti; per le taglie da 250 a 500 kVA la rumorosità è pari a 72 dB(A) con rendimento al 100% maggiore di 0,93, al 50% maggiore di 0,92, rendimento in modalità economy maggiore di 0,98, fattore di potenza in ingresso maggiore di 0,90 e THDI inferiore al 5%; per le taglie da 600 a 800 kVA la rumorosità è pari a 75 dB(A) con gli stessi limiti di rendimento, economy, fattore di potenza e THDI delle taglie 250–500 kVA. Le protezioni di massima corrente dell’UPS devono essere dimensionate affinché tutte le parti metalliche accessibili, normalmente non in tensione, siano protette contro le tensioni di contatto secondo le Norme CEI; i gruppi devono essere dotati di protezioni interne che li rendano indipendenti dalle protezioni esterne a monte e a valle e devono prevedere almeno la protezione per sovracorrente all’ingresso del raddrizzatore e la protezione per sovracorrente all’uscita dell’inverter. Nelle schede di approvazione materiali l’Appaltatore deve fornire la curva di variazione della potenza erogabile dal sistema in kW e in kVA in funzione del cosφ del carico da 0 capacitivo a 0 induttivo, indicare la potenza e la corrente in ingresso all’UPS con batterie in carica in tampone, con batterie in carica rapida e in fase di ritorno rete con batterie in fine scarica e uscita alla potenza nominale, indicare la rumorosità massima misurata a 1 metro secondo ISO 3746, dimostrare la minimizzazione degli effetti di interferenza radio mediante schermature, messa a terra e altri accorgimenti, documentare elevata affidabilità e facilità di manutenzione e fornire dimensioni e peso dell’UPS e delle batterie di alimentazione. L’apparecchiatura deve essere coperta da garanzia su materiali di ricambio e mano d’opera per un periodo di un anno e deve essere corredata da manuale d’uso e manuale di installazione. Ai fini della predisposizione per controllo e gestione centralizzati, i sistemi statici di continuità trifasi con potenza inferiore a 15 kVA devono prevedere, tramite interfaccia seriale RS485 con protocollo Modbus, la disponibilità di tutte le grandezze elettriche, dello stato di funzionamento normale con inverter in linea, dello stato di funzionamento da batteria con rete presente o assente, dello stato di funzionamento da by-pass statico, della segnalazione di fine autonomia batteria e dell’allarme generale; i sistemi con potenza superiore a 15 kVA, sempre tramite RS485 Modbus, devono prevedere almeno le medesime informazioni oltre all’autonomia residua nel funzionamento da batteria, al preallarme di fine autonomia, all’allarme generale, alla segnalazione di batteria in carica rapida, al guasto raddrizzatore, al guasto inverter, al guasto del commutatore statico e all’allarme di sovraccarico. Rientrano nella tipologia di apparati di conversione e di accumulo ed erogazione di energia i raddrizzatori per la carica di batterie di accumulatori e le apparecchiature comunemente denominate soccorritori, per le quali valgono le precedenti indicazioni sugli UPS in quanto applicabili alle parti analoghe per funzionamento e prestazioni. Per le caratteristiche tecniche specifiche dei componenti oggetto di fornitura si rimanda all’Elenco Prezzi Unitari o all’Elenco Descrittivo delle Voci, codice E13. I sistemi statici di continuità devono essere installati secondo le istruzioni del costruttore in locali puliti e asciutti, dotati di adeguato sistema di raffreddamento mediante ventilazione forzata o, se necessario, condizionamento, al fine di mantenere una temperatura di circa 30 °C; qualora nello stesso locale siano presenti le batterie di alimentazione, la temperatura interna deve essere mantenuta tra 21 e 25 °C mediante condizionatore, e le batterie devono essere installate secondo le istruzioni del costruttore in armadi o su scaffali metallici. Le condizioni ambientali di funzionamento devono prevedere temperatura ambiente compresa tra 0 °C e 40 °C, valore massimo della media giornaliera pari a 35 °C, temperatura massima per periodi di otto ore pari a 40 °C e umidità relativa a 20 °C fino al 90% senza formazione di condensa. I sistemi statici di continuità devono essere sottoposti alle prove previste dalle norme CEI 22- 24 (CEI EN 62040-3) presso la fabbrica del costruttore; l’Appaltatore deve comunicare alla Stazione Appaltante la data di esecuzione delle prove, cui la stessa potrà presenziare, e deve consegnare i certificati di collaudo relativi alle prove effettuate. A comprova del superamento delle prove di tipo su prototipi di riferimento presso laboratorio riconosciuto, l’Appaltatore deve fornire la documentazione relativa a prova di tenuta a impulso, prova di rigidità dielettrica, misura della resistenza di isolamento, misura della rumorosità e prova termica; inoltre gli UPS devono superare con esito positivo le prove individuali previste quali esame a vista interno ed esterno con verifica della congruenza dello schema elettrico unifilare, verifica delle procedure di avviamento e spegnimento, verifica dell’autonomia delle batterie a pieno carico, misura della distorsione armonica in ingresso e in uscita, misura delle stabilizzazioni statiche e dinamiche nelle varie condizioni di funzionamento, registrazione dei transitori di commutazione rete-inverter e viceversa, prova di sovraccarico, prova di cortocircuito e misura del rendimento al 50%, 75% e 100% del carico nominale. Successivamente alla fornitura e alla posa in opera deve essere eseguita la messa in servizio da parte di personale specializzato del costruttore dell’UPS, con verifica del regolare collegamento e funzionamento del sistema, convalida delle misure effettuate durante il collaudo presso il costruttore, prova a carico, verifica degli eventuali dati remoti presso la postazione di controllo e formazione del personale, al termine della quale il tecnico deve fornire il rapporto completo del servizio svolto. Per le batterie di alimentazione devono essere eseguite presso la sede del costruttore le prove in accordo con le norme CEI applicabili, comprendenti la prova di capacità e la prova di scarica secondo il diagramma previsto dal progetto, e deve essere fornita la raccolta delle prove di tipo cui sono stati sottoposti i campioni rappresentativi di batteria.$q$,$q$Alimentazione senza interruzione dei carichi privilegiati e delle utenze critiche.$q$,$q$$q$,$q$1) CEI EN 62040-1 (Sistemi di alimentazione elettrica non interrompibile - Parte 1: Requisiti generali) che stabilisce i requisiti generali di sicurezza e prestazione per gli UPS, compresi i criteri di accettazione.
2) CEI EN 62040-2 (Parte 2: Requisiti di qualità dell'energia) che fornisce indicazioni sulle specifiche di qualità dell'energia e sulle modalità di prova per gli UPS, essenziali per la loro accettazione.
3) CEI EN 62040-3 (Parte 3: Requisiti di performance) che definisce i requisiti di prestazione per gli UPS e le modalità di prova necessarie per verificarne la conformità.
1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: Requisiti generali per l'illuminazione di emergenza.
2) UNI 11222 (Illuminazione di emergenza): Linee guida per la progettazione e installazione.
3) CEI EN 50172 (Sistemi di illuminazione di emergenza): Requisiti per i sistemi di illuminazione di emergenza.
4) CEI EN 60598-2-22 (Apparecchi di illuminazione di emergenza): Requisiti specifici per gli apparecchi di illuminazione di emergenza.
5) UNI EN 1838: Requisiti per l'illuminazione di emergenza per garantire la sicurezza in situazioni critiche.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti 6.1.1.006 - CENTRALE PER ILLUMINAZIONE DI SICUREZZA Normative di riferimento
Norma illuminazione emergenza
UNI EN 1838 “Sistemi di illuminazione di emergenza”
UNI CEI11222 (CEI UNI 34-132)
CEI EN 50172
CEI EN 50171
UNI EN 62034
EN 62040
EN 60598-2-22
ISO 7010 e ISO 3864
D.Lgs. 81/2008 e Codici Antincendio
Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Blindosbarra e condotti sbarre$q$,$q$cat-switchgear$q$,$q$Sistema di condotti sbarre prefabbricati (CSP) per la distribuzione di energia, completo di elementi rettilinei, angoli, cassette di derivazione e terminali di alimentazione.$q$,$q$Corrente nominale, grado di protezione e lunghezza dei tratti sono desunti dal progetto.$q$,$q$- CEI EN 61439-1 (Quadri di bassa tensione - Parte 1: Regole generali) che stabilisce i  requisiti generali per la progettazione e la verifica delle apparecchiature elettriche, inclusi i sistemi di blindo sbarre.
- CEI 17-13 (Apparecchiature di bassa tensione) che tratta delle specifiche tecniche e di sicurezza per le apparecchiature elettriche, comprese le blindo sbarre.$q$,$q$I condotti sbarre prefabbricati, di seguito indicati con la sigla CSP, dovranno essere conformi alle normative CEI EN 61439-1 (CEI 17-113) relative alle apparecchiature assiemate di protezione e di manovra per bassa tensione – Parte 1: Regole generali, e CEI EN 61439-6 (CEI 17-118) riguardanti le apparecchiature assiemate di protezione e di manovra per bassa tensione – Parte 6: Condotti sbarra. I CSP dovranno essere classificati in funzione dell'impiego, comprendendo tipologie destinate alla distribuzione luce o piccola forza motrice con correnti nominali indicative comprese tra 25 A e 100 A, versioni compatte per la distribuzione principale e secondaria con correnti nominali indicative comprese tra 100 A e 800 A, soluzioni compatte per alte correnti impiegate nella distribuzione principale o per il collegamento tra trasformatore e quadro generale di bassa tensione con correnti nominali indicative tra 1000 A e 5000 A, e infine versioni ventilate per le stesse applicazioni ad alta corrente, sempre nell’intervallo tra 1000 A e 5000 A. La corrente nominale dei condotti sbarre prefabbricati dovrà essere riferita a una temperatura media ambientale pari a +40 °C. Il materiale costituente le barre conduttrici potrà essere in rame elettrolitico con purezza del 99,9% oppure in alluminio stagnato galvanicamente o in lega di alluminio zincata, ramata e argentata. Il conduttore di protezione potrà essere costituito dall’involucro metallico del sistema oppure da un conduttore di rame posizionato all’interno dell’involucro, secondo quanto previsto dalla documentazione progettuale. Il conduttore di neutro dovrà avere una sezione pari a quella del conduttore di fase. In ogni caso, la costruzione dei CSP dovrà garantire elevate caratteristiche meccaniche, adeguate a garantire la sicurezza, l’affidabilità e la durabilità dell’impianto nel tempo.$q$,$q$Distribuzione di potenza in dorsale e distribuzione luce e forza lungo i percorsi principali.$q$,$q$$q$,$q$1) CEI EN 61439-1 (Quadri di bassa tensione - Parte 1: Regole generali) e CEI EN 61439-2 (Parte 2: Requisiti delle apparecchiature di distribuzione) stabiliscono i requisiti di progettazione e prova, inclusi i criteri di accettazione per le blindo sbarre.
2) CEI EN 60529 (Gradi di protezione forniti dalle involucri - IP) per la classificazione dei gradi di protezione delle blindo sbarre contro l'ingresso di corpi solidi e liquidi, influenzando il loro utilizzo e accettazione in ambienti specifici.
3) CEI 17-13 (Apparecchiature di bassa tensione) per le verifiche di sicurezza e prestazione delle apparecchiature elettriche, incluse le blindo sbarre.
Misurazione: Misurazione al metro lineare in funzione della capacità della blindo$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Cavo BT FG16(O)M16$q$,$q$cat-cables$q$,$q$Cavo per energia e segnalamento, isolato in HEPR, senza alogeni e a basso sviluppo di fumi opachi, guaina LSZH.$q$,$q$Numero di conduttori e sezione desunti dal progetto.$q$,$q$Marcatura conforma alla direttiva BT 2014/35/UE- 2011/65/EU (RoHS 2) Regolamento CPR UE 305/11
Marchio IMQ
Norma CEI 20-13 CEI 20-38 pqa IEC 60502-1 CEI UNEL 35322 -35328-35016 EN 50575:2014 + EN 50575/A1:2016$q$,$q$CAVI PER ENERGIA E SEGNALAZIONI ISOLATI IN HEPR DI QUALITA' G7, NON PROPAGANTI L'INCENDIO SENZA ALOGENI E A BASSO SVILUPPO DI FUMI OPACHI.In accordo al Regolamento Europeo (CPR) UE 05/11
CPR Cca- s1b,d1,a1
Conduttore flessibile di rame rosso ricotto classe 5.
Isolamento in HEPR di qualità G16
Riempitivo in materiale non fibroso e non igroscopico
Guaina termoplastica LSZH, qualità M16
CARATTERISTICHE TECNICHE DI QUALITA’ GENERALI:
Tensione nominale U0 :600V
Tensione nominale U :1000V
Tensione di prova: 4000V
Tensione massima Um :1200V
Temperatura massima di esercizio :90 °C
Temperatura massima di corto circuito per sezioni fino a 240mm² :250 °C
Temperatura massima di corto circuito per sezioni oltre 240mm² :220 °C
Temperatura minima di esercizio (senza shock meccanico) :-15°C
Temperatura minima di installazione e maneggio: 0°C$q$,$q$Distribuzione di energia in bassa tensione.$q$,$q$$q$,$q$CEI 20-13 e s.m.i
VERIFICHE NON STRUMENTALI
Contrassegni di conformità
Installazione in accordo alle istruzioni del costruttore (posa, raggio di curvatura, sforzo di trazione, ecc.)
Installazione in posizione tale da garantire la completa accessibilità per manutenzione e sostituzione
Installazione ad evitare mutue influenze (calore, vibrazioni, campi di energia ecc.) con altre apparecchiature presenti nel servizio ordinario, in grado di provocare declassamenti delle prestazioni nominali in misura maggiore a quanto previsto in fase progettuale
Installazione con opportune fascette di ancoraggio
Installazione con opportune fascette di identificazione di quadro, morsettiera di origine e destinazione disposte lungo tutto il percorso (minimo ogni 20 m).
Installazione con opportune terminazioni e/o capicorda per un grado di protezione >= IP20
Serraggio terminazioni
Tensione nominale di isolamento del cavo in relazione al sistema elettrico in cui il cavo è installato
Portata in funzione della corrente Ib di impiego, della sezione e del tipo di posa
Tipo di comportamento al fuoco del cavo in relazione all’ambiente di installazione
Sezione dei conduttori in relazione alle sezioni minime previste dalle norme
Protezione contro i sovraccarichi
Protezione contro i corto circuiti
Protezione contro i contatti indiretti
Tipo di posa in relazione al rispetto delle quantità limite di materiale non metallico espresse in peso previste dalle prove di non propagazione dell’incendio (NORMA CEI 20.22)
VERIFICHE STRUMENTALI
Resistenza di isolamento > 0.25 megaohm per sistemi elettrici con tensione < 50V
Resistenza di isolamento > 0.5 megaohm per sistemi elettrici con tensione > 50V e < 500V
Resistenza di isolamento > 1 megaohm per sistemi elettrici con tensione < 500V e < 1000V
Caduta di tensione totale
< 4% a regime
< 10% in spunto
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Dichiarazione di conformità alla normativa di prodotto del costruttore
Schede tecniche
Misurazione: Il cavo si dovrà misurare in metri di sviluppo in funzione della formazione degli stessi e della sezione dei conduttori$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Cavo BT FG17$q$,$q$cat-cables$q$,$q$Cavo unipolare per energia isolato con mescola elastomerica LS0H di qualità G17, conforme al regolamento CPR.$q$,$q$Sezione desunta dal progetto.$q$,$q$Marcatura conforma alla direttiva BT 2014/35/UE- 2011/65/EU (RoHS 2) Regolamento CPR UE 305/11
Marchio IMQ
Norma CEI 20-13 CEI 20-38 pqa IEC 60502-1 CEI UNEL 35322 -35328-35016 EN 50575:2014 + EN 50575/A1:2016$q$,$q$CAVO PER ENERGIA ISOLATO CON MESCOLA ELASTOMERICA DI QUALITÀ G17, CON PARTICOLARI CARATTERISTICHE DI REAZIONE AL FUOCO E RISPONDENTE AL REGOLAMENTO PRODOTTI DA COSTRUZIONE (CPR).
CPR Cca- s1b,d1,a1
Conduttore flessibile di rame rosso ricotto classe 5.
Mescola elastomerica LS0H di qualità G17 (LS0H = Low Smoke Zero Halogen)
CARATTERISTICHE DIMENSIONALI SPECIFICHE O DESUMIBILI DA PROGETTO:
Sezione in mmq (vedansi schemi quadri elettrici)
Colore: giallo/verde, blu, marrone, nero, grigio.$q$,$q$Cablaggio di circuiti di energia in tubo, canale o passerella.$q$,$q$$q$,$q$CEI 20-13 e s.m.i
VERIFICHE NON STRUMENTALI
Contrassegni di conformità
Installazione in accordo alle istruzioni del costruttore (posa, raggio di curvatura, sforzo di trazione, ecc.)
Installazione in posizione tale da garantire la completa accessibilità per manutenzione e sostituzione
Installazione ad evitare mutue influenze (calore, vibrazioni, campi di energia ecc.) con altre apparecchiature presenti nel servizio ordinario, in grado di provocare declassamenti delle prestazioni nominali in misura maggiore a quanto previsto in fase progettuale
Installazione con opportune fascette di ancoraggio
Installazione con opportune fascette di identificazione di quadro, morsettiera di origine e destinazione disposte lungo tutto il percorso (minimo ogni 20 m).
Installazione con opportune terminazioni e/o capicorda per un grado di protezione >= IP20
Serraggio terminazioni
Tensione nominale di isolamento del cavo in relazione al sistema elettrico in cui il cavo è installato
Portata in funzione della corrente Ib di impiego, della sezione e del tipo di posa
Tipo di comportamento al fuoco del cavo in relazione all’ambiente di installazione
Sezione dei conduttori in relazione alle sezioni minime previste dalle norme
Protezione contro i sovraccarichi
Protezione contro i corto circuiti
Protezione contro i contatti indiretti
Tipo di posa in relazione al rispetto delle quantità limite di materiale non metallico espresse in peso previste dalle prove di non propagazione dell’incendio (NORMA CEI 20.22)
VERIFICHE STRUMENTALI
Resistenza di isolamento > 0.25 megaohm per sistemi elettrici con tensione < 50V
Resistenza di isolamento > 0.5 megaohm per sistemi elettrici con tensione > 50V e < 500V
Resistenza di isolamento > 1 megaohm per sistemi elettrici con tensione < 500V e < 1000V
Caduta di tensione totale
< 4% a regime
< 10% in spunto
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Dichiarazione di conformità alla normativa di prodotto del costruttore
Schede tecniche
Misurazione: Il cavo si dovrà misurare in metri di sviluppo in funzione della formazione degli stessi e della sezione dei conduttori$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Cavo BT FGT18(O)M16 resistente al fuoco$q$,$q$cat-cables$q$,$q$Cavo per energia e segnalamento resistente al fuoco, isolato in HEPR G18 con barriera in mica e guaina LSZH.$q$,$q$Numero di conduttori e sezione desunti dal progetto.$q$,$q$Marcatura conforma alla direttiva BT 2014/35/UE- 2011/65/EU (RoHS 2) Regolamento CPR UE 305/11
Marchio IMQ
Norma CEI 20-13 CEI 20-38 pqa IEC 60502-1 CEI UNEL 35322 -35328-35016 EN 50575:2014 + EN 50575/A1:2016$q$,$q$CAVI PER ENERGIA E SEGNALAZIONI ISOLATI IN GOMMA ELASTOMERICA AD ALTRO MODULO G18, SOTTO GUAINA TERMOPLASTICA CON PARTICOLARI CARATTERISTICHE DI REAZIONE AL FUOCO
In accordo al Regolamento Europeo (CPR) UE 05/11
CPR B2ca-s1a,d1,a1
Conduttore flessibile di rame rosso ricotto classe 5.
Barriera antifuoco in mica.
Isolamento in HEPR di qualità G18
Riempitivo in materiale non fibroso e non igroscopico
Guaina termoplastica LSZH, qualità M16
CARATTERISTICHE TECNICHE DI QUALITA’ GENERALI:
Tensione nominale U0 :600V
Tensione nominale U :1000V
Tensione di prova: 4000V
Tensione massima Um :1200V
Temperatura massima di esercizio :90 °C
Temperatura massima di corto circuito per sezioni fino a 240mm² :250 °C
Temperatura massima di corto circuito per sezioni oltre 240mm² :220 °C
Temperatura minima di esercizio (senza shock meccanico) :-15°C
Temperatura minima di installazione e maneggio: 0°C$q$,$q$Alimentazione di circuiti di sicurezza che devono funzionare in caso di incendio.$q$,$q$$q$,$q$CEI 20-13 e s.m.i
VERIFICHE NON STRUMENTALI
Contrassegni di conformità
Installazione in accordo alle istruzioni del costruttore (posa, raggio di curvatura, sforzo di trazione, ecc.)
Installazione in posizione tale da garantire la completa accessibilità per manutenzione e sostituzione
Installazione ad evitare mutue influenze (calore, vibrazioni, campi di energia ecc.) con altre apparecchiature presenti nel servizio ordinario, in grado di provocare declassamenti delle prestazioni nominali in misura maggiore a quanto previsto in fase progettuale
Installazione con opportune fascette di ancoraggio
Installazione con opportune fascette di identificazione di quadro, morsettiera di origine e destinazione disposte lungo tutto il percorso (minimo ogni 20 m).
Installazione con opportune terminazioni e/o capicorda per un grado di protezione >= IP20
Serraggio terminazioni
Tensione nominale di isolamento del cavo in relazione al sistema elettrico in cui il cavo è installato
Portata in funzione della corrente Ib di impiego, della sezione e del tipo di posa
Tipo di comportamento al fuoco del cavo in relazione all’ambiente di installazione
Sezione dei conduttori in relazione alle sezioni minime previste dalle norme
Protezione contro i sovraccarichi
Protezione contro i corto circuiti
Protezione contro i contatti indiretti
Tipo di posa in relazione al rispetto delle quantità limite di materiale non metallico espresse in peso previste dalle prove di non propagazione dell’incendio (NORMA CEI 20.22)
VERIFICHE STRUMENTALI
Resistenza di isolamento > 0.25 megaohm per sistemi elettrici con tensione < 50V
Resistenza di isolamento > 0.5 megaohm per sistemi elettrici con tensione > 50V e < 500V
Resistenza di isolamento > 1 megaohm per sistemi elettrici con tensione < 500V e < 1000V
Caduta di tensione totale
< 4% a regime
< 10% in spunto
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Dichiarazione di conformità alla normativa di prodotto del costruttore
Schede tecniche
Misurazione: Il cavo si dovrà misurare in metri di sviluppo in funzione della formazione degli stessi e della sezione dei conduttori$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Cavo resistente al fuoco IRAI/EVAC$q$,$q$cat-cables$q$,$q$Cavo LSZH resistente al fuoco (PH120) per impianti di rivelazione incendio ed evacuazione vocale.$q$,$q$Numero di conduttori e sezione desunti dal progetto.$q$,$q$CEI 20-29 IEC 60228
CEI 20-11 EN 50363
CEI EN 60332-3-24 Cat.C IEC 60332-3-24 Cat.C
CEI 20-105
CEI 20-36/4-0 EN 50200 (Durata test 120 min. PH120)
CEI UNEL 36762
UNI 9795:2013$q$,$q$Cavo FTS29OM16
CLASSE DI REAZIONE AL FUOCO
EN 50575:2016 Cca - s1b,d1,a1
APPLICAZIONI
Cavo conforme ai requisiti previsti dal Regolamento Prodottti da Costruzione (CPR UE 305/11), con l'obiettivo di limitare la produzione e la diffusione di fuoco e fumo.
Cavo LSZH per sistemi di evacuazione vocale, resistente al fuoco (PH120), in accordo alla norma CEI 20-105 e UNI 9795:2013.
Questo cavo, se utilizzato per alimentare sistemi di categoria 0 (tensione nominale minore o uguale a 50V, se a corrente alternata, o a 120V, se a corrente continua o non ondulata), può essere installato anche in coesistenza con cavi energia 450/750V o 0.6/1kV che alimentano carichi aventi tensione nominale 230/400V.
CARATTERISTICHE COSTRUTTIVE
Anima Rame rosso flessibile, classe 5
Barriera Ignifuga Nastro vetro/mica
Isolamento Mescola termoplastica senza alogeni S29
Cordatura Anime twistate/cordate a corone concentriche
Guaina esterna Mescola LSZH a base di materiale termoplastico, qualità M16
Colori
Colori anime:
2 anime = Rosso + Nero
4 anime = Rosso + Nero + Bianco + Blu
Colore guaina esterna:
EVAC - Viola (basato su RAL 4005)
IRAI - Rosso
CARATTERISTICHE ELETTRICHE
Tensione di esercizio anime 100/100V
Tensione di esercizio guaina esterna 100/100V C- 4(U0=400V)
Tensione di prova 2000V$q$,$q$Collegamenti di rilevazione incendio e sistemi EVAC.$q$,$q$$q$,$q$CEI 20-36/4-0 EN 50200 (Durata test 120 min. PH120)
CEI UNEL 36762
UNI 9795:2013
CONDIZIONI DI POSA
Temperatura minima di posa 0°C
Raggio minimo di posa d14
Max sforzo di tiro: 50N per mm2 sezione tot.rame
Posa fissa
In tubo o canalina in aria
Il cavo stoccato/posato in esterno deve essere protetto dai raggi UV
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Dichiarazione di conformità alla normativa di prodotto del costruttore
Schede tecniche
Misurazione: Il cavo si dovrà misurare in metri di sviluppo in funzione della formazione degli stessi e della sezione dei conduttori$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Cavo bus KNX$q$,$q$cat-cables$q$,$q$Cavo per trasmissione dei segnali bus, standard KNX, non propagante l'incendio, LSZOH, posa fissa.$q$,$q$Quattro conduttori Ø 0,8 mm con schermo in nastro Al/Pet.$q$,$q$UNI EN 12464-1
UNI EN ISO 15193$q$,$q$Cavo per trasmissione segnali bus, standard KNX, non propagante l'incendio, conduttori a filo unico isolati Ø 0,8 mm, schermo in nastro Al/Pet, conforme EN 50575:2014 + A1:2016 + UNI EN 13501-6 e alla direttiva europea CPR sui prodotti da costruzione: 4 conduttori, LSZOH, da interno, posa fissa$q$,$q$Collegamento degli elementi del sistema di automazione KNX.$q$,$q$$q$,$q$CEI 20-13 e s.m.i
VERIFICHE NON STRUMENTALI
Contrassegni di conformità
Installazione in accordo alle istruzioni del costruttore (posa, raggio di curvatura, sforzo di trazione, ecc.)
Installazione in posizione tale da garantire la completa accessibilità per manutenzione e sostituzione
Installazione ad evitare mutue influenze (calore, vibrazioni, campi di energia ecc.) con altre apparecchiature presenti nel servizio ordinario, in grado di provocare declassamenti delle prestazioni nominali in misura maggiore a quanto previsto in fase progettuale
Installazione con opportune fascette di ancoraggio
Installazione con opportune fascette di identificazione di quadro, morsettiera di origine e destinazione disposte lungo tutto il percorso (minimo ogni 20 m).
Installazione con opportune terminazioni e/o capicorda per un grado di protezione >= IP20
Serraggio terminazioni
Tensione nominale di isolamento del cavo in relazione al sistema elettrico in cui il cavo è installato
Portata in funzione della corrente Ib di impiego, della sezione e del tipo di posa
Tipo di comportamento al fuoco del cavo in relazione all’ambiente di installazione
Sezione dei conduttori in relazione alle sezioni minime previste dalle norme
Protezione contro i sovraccarichi
Protezione contro i corto circuiti
Protezione contro i contatti indiretti
Tipo di posa in relazione al rispetto delle quantità limite di materiale non metallico espresse in peso previste dalle prove di non propagazione dell’incendio (NORMA CEI 20.22)
VERIFICHE STRUMENTALI
Resistenza di isolamento > 0.25 megaohm per sistemi elettrici con tensione < 50V
Resistenza di isolamento > 0.5 megaohm per sistemi elettrici con tensione > 50V e < 500V
Resistenza di isolamento > 1 megaohm per sistemi elettrici con tensione < 500V e < 1000V
Caduta di tensione totale
< 4% a regime
< 10% in spunto
DOCUMENTAZIONE ALLEGATA AL PRODOTTO
Dichiarazione di conformità alla normativa di prodotto del costruttore
Schede tecniche
Misurazione: Il cavo si dovrà misurare in metri di sviluppo in funzione della formazione degli stessi e della sezione dei conduttori$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Presa interbloccata industriale$q$,$q$cat-power$q$,$q$Presa fissa di tipo industriale con interblocco meccanico, che consente inserimento e disinserimento della spina solo con interruttore aperto.$q$,$q$Corrente nominale, numero di poli e grado di protezione desunti dal progetto.$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente)  che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.$q$,$q$Prese fisse di tipo industriale, rispondenti allo standard IEC 309, con interblocco meccanico costituito da un interruttore che consente l’inserimento ed il disinserimento della spina solo in posizione di aperto e la
chiusura dell’interruttore stesso solo a spina inserita.trasformatore di sicurezza.$q$,$q$Alimentazione di utenze di potenza e prese di servizio in ambiente tecnico e industriale.$q$,$q$$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente) che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Gruppo prese di forza motrice$q$,$q$cat-power$q$,$q$Gruppo prese di energia (civili e speciali) in materiale termoplastico autoestinguente, in esecuzione sporgente o a scomparsa, completo di scatola, supporto e placca.$q$,$q$Numero e tipo di prese (es. 2P+T 10/16 A, Schuko) e dimensione del supporto desunti dal progetto.$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente)  che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.$q$,$q$Il componente sarà realizzato in materiale termoplastico autoestinguente ad alta resistenza, rispondente alle condizioni di prova previste dalla normativa EN50085-2-2. In relazione alle condizioni di installazione, previste da progetto esecutivo e dettagliato, le soluzioni costruttive da adottare saranno individuate tra le due seguenti tipologie:
Esecuzione sporgente
Esecuzione a scomparsa
Entrambe le tipologie dovranno consentire l’alloggiamento, in condizioni di sicurezza, di diversi servizi quali distribuzione elettrica, trasmissione dati e telefonia.
Dovrà inoltre permettere l’equipaggiamento immediato di tutti i componenti ed apparecchiature modulari
standard, quali i frutti inerenti il prelievo energia, manovra, protezione, attacchi EDP, ecc…
Il sistema sarà realizzato in modo tale da permettere il comodo accesso alle normali operazioni di installazione
ed utilizzazione.
La base sarà completa su tutti i lati di adeguate prefratture per il passaggio cavi.
Il coperchio sarà predisposto per l’inserimento di pannelli necessari all’integrazione del componente
nell’ambiente di installazione (moquette, linoleum, materiali antisdrucciolo). Il profilo esterno sarà realizzato
in modo tale da permettere il passaggio cavi senza danneggiarli, pur mantenendo il grado di protezione
richiesto.
Sarà inoltre equipaggiato di un sistema atto a limitare la sua apertura per un angolo inferiore a 90°, al fine di
consentire la sua richiusura spontanea. L’apertura dovrà avvenire unicamente mediante attrezzo.
CARATTERISTICHE TECNICO-FUNZIONALI
Autoestinguenza: UL 94 – V0
Grado di protezione tra cornice e piano del pavimento: >IP 4X
Grado di protezione dell’uscita cavi sul coperchio: > IP 2X
Resistenza alla compressione: 3.000 N$q$,$q$Alimentazione di utenze di piccola potenza in uffici, locali e ambienti di lavoro.$q$,$q$In accordo alle istruzioni di montaggio del costruttore.
In posizione tale da garantire la completa accessibilità per sostituzione e/o ampliamento delle funzioni
presenti.
Ad evitare impedimenti o influenze con altre apparecchiature presenti nel servizio ordinario in grado di
provocare declassamenti delle prestazioni nominali.
Ad opera eseguita, il sistema dovrà garantire il grado di protezione e la realizzazione previsti dalle norme
vigenti nonché dalle indicazioni di progetto. Quanto detto per mezzo di tutti i necessari accessori e/o sistemi
previsti dal costruttore.
Installazione tipica su pavimento sopraelevato, per la cui pulitura non si prevedono spargimenti di liquido.
La posa dovrà garantire una perfetta aderenza tra il profilo della cornice e la superficie esterna di appoggio.
L’ancoraggio sul pavimento avverrà in modo rapido e funzionale mediante apposite griffe di fissaggio laterali.$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente) che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Punto di alimentazione diretta$q$,$q$cat-power$q$,$q$Linea di alimentazione diretta di singole utenze, misurata dalla scatola di derivazione di dorsale, completa di conduttori, tubazione e accessori.$q$,$q$Sezione dei conduttori e potenza dell'utenza desunte dal progetto.$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente)  che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.$q$,$q$Linea elettrica per alimentazione diretta del tipo ad incasso, misurata a partire dalla scatola di derivazione di dorsale, sistema di distribuzione con conduttori tipo FS17 450/750 V, di sezione dimensionata al carico previsto, compreso conduttore di protezione; posa in tubazione flessibile di PVC autoestinguente serie media, completa di accessori di raccordo, staffe e curve, idonea alla posa sottotraccia e all’attraversamento di tramezzi; apparecchiature, ove necessario, di tipo componibile serie media, fissate su supporto plastico in scatola da incasso con placca di finitura in resina o lega di alluminio; scatola terminale dotata di passacordone. Inclusi l’identificazione delle linee, la marcatura dei circuiti, i collegamenti mediante morsetteria idonea, il rispetto dei raggi di curvatura e dei limiti di riempimento delle tubazioni, nonché la continuità del conduttore di protezione e la predisposizione per il collegamento al collettore di terra.$q$,$q$Alimentazione di apparecchiature fisse (macchine, UTA, pompe, ecc.).$q$,$q$$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente) che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Torretta a scomparsa per forza motrice e dati$q$,$q$cat-power$q$,$q$Torretta a scomparsa o sporgente per l'alloggiamento di prese di energia e dati, in materiale termoplastico autoestinguente.$q$,$q$Numero di moduli e tipo di prese desunti dal progetto.$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente)  che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.$q$,$q$Il componente sarà realizzato in materiale termoplastico autoestinguente ad alta resistenza, conforme alle condizioni di prova previste dalla normativa EN 50085-2-2. In funzione delle condizioni di installazione indicate nel progetto esecutivo e dettagliato, le soluzioni costruttive adottate potranno essere del tipo a esecuzione sporgente o a scomparsa. Entrambe le configurazioni dovranno garantire l’alloggiamento sicuro di diversi servizi, tra cui distribuzione elettrica, trasmissione dati e telefonia, permettendo inoltre l’equipaggiamento immediato di tutti i componenti e le apparecchiature modulari standard, come frutti per il prelievo di energia, dispositivi di manovra, protezione, attacchi EDP e simili. Il sistema sarà progettato per consentire un accesso agevole alle normali operazioni di installazione e utilizzo. La base sarà completa su tutti i lati di prefratture adeguate per il passaggio dei cavi, mentre il coperchio sarà predisposto per l’inserimento di pannelli che permettano l’integrazione del componente con l’ambiente circostante, come moquette, linoleum o materiali antisdrucciolo. Il profilo esterno sarà studiato per consentire il passaggio dei cavi senza danneggiamenti, garantendo comunque il grado di protezione richiesto. Il componente sarà dotato di un sistema che limita l’apertura del coperchio a un angolo inferiore a 90°, in modo da favorirne la chiusura spontanea, e l’apertura dovrà avvenire esclusivamente mediante l’uso di un attrezzo. Le caratteristiche tecnico-funzionali prevedono un comportamento autoestinguente conforme alla norma UL 94 – V0, un grado di protezione tra cornice e piano del pavimento superiore a IP 4X, un grado di protezione dell’uscita cavi sul coperchio superiore a IP 2X e una resistenza alla compressione pari a 3.000 N. L’installazione avverrà nel rispetto delle istruzioni fornite dal costruttore, in una posizione che garantisca piena accessibilità per eventuali sostituzioni o ampliamenti delle funzionalità, evitando interferenze con altre apparecchiature presenti che possano compromettere le prestazioni nominali. A lavoro ultimato, il sistema dovrà rispettare i gradi di protezione e le caratteristiche costruttive previsti dalle norme vigenti e dalle indicazioni progettuali, mediante l’utilizzo di tutti gli accessori e sistemi forniti dal costruttore. L’installazione tipica è prevista su pavimento sopraelevato, in un ambiente dove non siano previsti spargimenti di liquidi durante la pulizia. La posa dovrà garantire una perfetta aderenza tra il profilo della cornice e la superficie di appoggio, con ancoraggio rapido ed efficiente tramite griffe di fissaggio laterali. I controlli e i collaudi comprenderanno verifiche non strumentali, tra cui la presenza dei contrassegni di conformità, la corretta installazione secondo le istruzioni del costruttore, il rispetto della posizione di accessibilità per la manutenzione e l’assenza di interferenze con altri impianti. Le verifiche strumentali includeranno il serraggio corretto delle terminazioni, il fissaggio adeguato dei componenti alla superficie di incasso e l’ancoraggio stabile della struttura al pavimento. Il componente sarà conforme alla marcatura CE e ai requisiti delle normative CEI 64-8, IMQ EN 50085-2-2 e IMQ EN 60670-23, e potrà fare riferimento a marchi riconosciuti come Canalplast, Bocchiotti, Bticino, ABB o equivalenti approvati.$q$,$q$Postazioni di lavoro in pavimenti sopraelevati e a pavimento.$q$,$q$$q$,$q$1) CEI 23-50 (Prese di corrente e spine - Parte 1: Requisiti per le prese di corrente) che stabilisce le specifiche tecniche e di sicurezza per le prese, comprese quelle interbloccate.
2) CEI EN 60309-1 (Apparecchiature di connessione per uso industriale - Parte 1: Norme generali) che tratta delle specifiche per i connettori industriali, incluse le prese e spine interbloccate, specificando i requisiti di sicurezza e prestazione.
3) CEI EN 60309-2 (Parte 2: Presa di corrente e spina) che fornisce dettagli specifici per le prestazioni e le caratteristiche delle prese interbloccate utilizzate in ambienti industriali.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Punto di comando ON-OFF$q$,$q$cat-automation$q$,$q$Punto di comando luce ON-OFF da incasso, completo di tubazione, cavo di energia, frutti modulari e scatola portafrutto.$q$,$q$Numero di frutti e di moduli della scatola desunti dal progetto.$q$,$q$UNI EN 12464-1
UNI EN ISO 15193$q$,$q$Punto ON-OFF da incasso, completo di: tubo in pvc, corrugato, Ø >= 25 mm, con cavo FG17 di energia di tipo base: 2 frutti modulari e scatola portafrutto da incasso da 3 moduli$q$,$q$Comando locale dell'illuminazione ordinaria.$q$,$q$$q$,$q$1) UNI EN 12464-1 (Illuminazione dei luoghi di lavoro - Parte 1: Luoghi di lavoro in interni) che stabilisce i requisiti di illuminazione per ambienti interni, con indicazioni sui livelli di illuminamento e sulla qualità della luce.
2) UNI EN 12464-2 (Illuminazione dei luoghi di lavoro - Parte 2: Luoghi di lavoro all'aperto) che fornisce i requisiti di illuminazione per spazi esterni e aree di lavoro all'aperto.
3) CEI 64-8 (Impianti elettrici per edifici - Parte 7: Impianti di illuminazione) che fornisce indicazioni sui requisiti normativi specifici per l'illuminazione negli impianti elettrici civili.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Punto di comando KNX$q$,$q$cat-automation$q$,$q$Punto di comando KNX da incasso, completo di tubazione, cavo bus, frutti modulari e scatola portafrutto.$q$,$q$Numero di frutti e di moduli della scatola desunti dal progetto.$q$,$q$UNI EN 12464-1
UNI EN ISO 15193$q$,$q$Punto KNX da incasso, completo di: tubo in pvc, corrugato, Ø >= 25 mm, con cavo bus KNX di tipo base: 2 frutti modulari e scatola portafrutto da incasso da 3 moduli$q$,$q$Comando di illuminazione, scenari e tapparelle in sistemi KNX.$q$,$q$$q$,$q$1) UNI EN 12464-1 (Illuminazione dei luoghi di lavoro - Parte 1: Luoghi di lavoro in interni) che stabilisce i requisiti di illuminazione per ambienti interni, con indicazioni sui livelli di illuminamento e sulla qualità della luce.
2) UNI EN 12464-2 (Illuminazione dei luoghi di lavoro - Parte 2: Luoghi di lavoro all'aperto) che fornisce i requisiti di illuminazione per spazi esterni e aree di lavoro all'aperto.
3) CEI 64-8 (Impianti elettrici per edifici - Parte 7: Impianti di illuminazione) che fornisce indicazioni sui requisiti normativi specifici per l'illuminazione negli impianti elettrici civili.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Sensore di presenza e movimento$q$,$q$cat-automation$q$,$q$Sensore KNX di movimento e presenza da incasso, per il controllo dell'illuminazione in base al movimento o alla luminosità.$q$,$q$Angolo di rilevamento e portata desunti dal progetto.$q$,$q$UNI EN 12464-1
UNI EN ISO 15193$q$,$q$Sensore KNX di movimento/presenza ad incasso, in grado di individuare la presenza di persone anche in caso di piccoli movimenti mentre il controllo dell'illuminazione avviene in base al movimento (2 canali) o alla luminosità (1 canale) mediante i telegrammi KNX, se la luce diurna è sufficiente, l'illuminazione viene spenta o adattata a una luminosità di rilevamento (regolazione della luce costante), angolo di rilevamento 180°, angolo di apertura 180°, raggio massimo di 18 m (tangenziale), altezza di montaggio 4 ÷ 14 m, impostazione ora 60 ÷ 255 m, installabile: a parete con tecnologia IR$q$,$q$Accensione automatica e regolazione a luce costante in uffici, corridoi e servizi.$q$,$q$$q$,$q$1) UNI EN 12464-1 (Illuminazione dei luoghi di lavoro - Parte 1: Luoghi di lavoro in interni) che stabilisce i requisiti di illuminazione per ambienti interni, con indicazioni sui livelli di illuminamento e sulla qualità della luce.
2) UNI EN 12464-2 (Illuminazione dei luoghi di lavoro - Parte 2: Luoghi di lavoro all'aperto) che fornisce i requisiti di illuminazione per spazi esterni e aree di lavoro all'aperto.
3) CEI 64-8 (Impianti elettrici per edifici - Parte 7: Impianti di illuminazione) che fornisce indicazioni sui requisiti normativi specifici per l'illuminazione negli impianti elettrici civili.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Illuminazione ordinaria$q$,$q$cat-lighting$q$,$q$Sistema di illuminazione a LED per ambienti interni ed esterni, completo di corpi illuminanti, alimentatori, accessori di montaggio e sistema di controllo DALI.$q$,$q$Temperatura di colore, resa cromatica, flusso e grado di protezione sono desunti dal progetto.$q$,$q$UNI EN 12464-1
UNI EN ISO 15193$q$,$q$Sistema di illuminazione a LED per ambienti interni ed esterni a 3000 K, con indice di resa cromatica CRI 90 per gli interni e CRI 80 per specifici apparecchi esterni, completa di corpi illuminanti, alimentatori quando necessari, accessori di montaggio e sistemi di controllo in DALI o DALI‑2, con finiture bianco, alluminio, nero o grigio e gradi di protezione conformi all’ambiente di installazione, inclusi tutti i componenti indicati per il corretto funzionamento e la posa a regola d’arte.​
Sono compresi apparecchi a incasso rotondi ad alto comfort visivo della famiglia Laser per interni, in versione flood e wide flood, con esecuzioni da circa 6,8 W e 616 lm con ottica 42° e da 10 W e 1056 lm con ottica 56°, entrambi a 3000 K e CRI 90, con grado di protezione IP44 e finitura bianca, completi di alimentatori elettronici a corrente costante DALI IP20 dimensionati rispettivamente a 10 W e 20 W per il controllo digitale del flusso.​
Per l’illuminazione generale e a basso abbagliamento sono previsti downlight della famiglia Easy in vari formati e diametri, con ottiche a UGR<19 per postazioni visive e ottiche a luce generale per aree di passaggio, nelle configurazioni 25,3 W 2604 lm UGR<19 IP44, 19,5 W 2092 lm UGR<19 IP54, 25,3 W 2666 lm GL IP44, 17 W 1785 lm GL IP54 e 36,7 W 3916 lm GL IP54, tutti a 3000 K e CRI 90 con controllo DALI‑2 e finitura bianco/alluminio, idonei a laboratori, uffici e corridoi.​
È incluso un sistema lineare incassato a profilo minimale in alluminio della famiglia iN60 Evo System, configurazione Minimal Down, con moduli LED warm white ad alto rendimento e controllo DALI‑2 con UGR<19, fornito nelle versioni L≈1192 mm con piastra 27,7 W e 3210,9 lm (IP20) e versione custom L≈900 mm con piastra 20 W e 2408 lm, completo di coppie di testate di chiusura e accessori per installazione dei profili incassati su controsoffitto.​
Per alimentazione e flessibilità impiantistica è previsto un binario elettrificato Mains Voltage da 4 m con sistema DALI per ambienti interni, finitura nera e grado IP43, completo di morsetti di fissaggio a soffitto, testate di chiusura, testata di alimentazione DALI con contatto di terra e giunti cablati a scomparsa per continuità elettrica e meccanica delle linee.​
Sono compresi proiettori su binario della famiglia Palco per platea e palco, warm white 3000 K e CRI 90, grado IP40 e controllo DALI‑2, disponibili in ottica flood 38° con assorbimento di circa 28,5 W e flusso 2046 lm e in ottica wide flood 46° con assorbimento di circa 28,5 W e flusso 2187 lm, entrambi forniti con frangiluce a nido d’ape per il contenimento dell’abbagliamento.​
Per installazioni da superficie interne è previsto un proiettore orientabile della famiglia Le Perroquet, warm white 3000 K e CRI 90, con controllo DALI, ottica very wide flood, potenza indicativa 22,3 W e flusso 1768 lm, finitura grigia e grado di protezione IP20, idoneo a percorsi e scale.​
Per illuminazione lineare diffusa sono previste strip LED flessibili della famiglia Underscore da 5 m con potenza di circa 14,4 W/m e flusso 1500 lm/m (totale 72 W e 7500 lm per strip), 3000 K e CRI 90, grado IP43 in vista dopo posa, complete di canale rigido in alluminio, alimentatore DALI IP20 100 W con uscita 24 Vdc e kit connettori con elementi maschio/femmina e tappi di estremità per cablaggio e finitura.​
Per applicazioni esterne sono previsti proiettori con flangia della famiglia Palco InOut con alimentatore integrato in modalità On/Off, warm white 3000 K e CRI 80, ottica wide flood 50°, grado di protezione IP66 e cavo premontato per installazione su pali conico‑cilindrici, corredati di cornice porta accessori e frangiluce a nido d’ape IP66 per schermatura del fascio.​
Sono inoltre previsti apparecchi da incasso a soffitto per esterni della famiglia iRound, completi di box, con sorgente LED COB warm white a ottica flood fissa e dimmerazione DALI‑2, potenza indicativa 21,6 W e flusso 2194,7 lm a 3000 K, grado di protezione IP66 e finitura grigia, forniti con gli accessori necessari alla posa$q$,$q$Illuminazione ordinaria di uffici, corridoi, locali tecnici e aree esterne.$q$,$q$$q$,$q$1) UNI EN 12464-1 (Illuminazione dei luoghi di lavoro - Parte 1: Luoghi di lavoro in interni) che stabilisce i requisiti di illuminazione per ambienti interni, con indicazioni sui livelli di illuminamento e sulla qualità della luce.
2) UNI EN 12464-2 (Illuminazione dei luoghi di lavoro - Parte 2: Luoghi di lavoro all'aperto) che fornisce i requisiti di illuminazione per spazi esterni e aree di lavoro all'aperto.
3) CEI 64-8 (Impianti elettrici per edifici - Parte 7: Impianti di illuminazione) che fornisce indicazioni sui requisiti normativi specifici per l'illuminazione negli impianti elettrici civili.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Rack e armadio dati$q$,$q$cat-data$q$,$q$Armadio rack per centro stella e armadi telematici di piano, con porta, pannelli di permutazione e alimentazione.$q$,$q$Larghezza 800 mm; profondità 1000 mm (centro stella) o 800 mm (armadi di piano); altezza in unità rack come da progetto.$q$,$q$CEI 64-8
CEI 64-51
CEI 64-52
EN 50173
EN 50174$q$,$q$Gli armadi destinati al centro stella e agli armadi telematici di piano dovranno rispettare dimensioni standard di 800 mm in larghezza, con profondità pari a 1000 mm e altezza corrispondente a 42 unità per l’armadio centro stella, e profondità di 800 mm per gli armadi telematici. Ciascun armadio telematico dovrà poter contenere fino a un massimo di dieci moduli permutatori da 24 punti, per un totale massimo di 240 punti, riservando il 50% dello spazio utile interno all’alloggiamento degli apparati attivi. Qualora necessario, potrà essere previsto l’affiancamento di un secondo armadio dedicato esclusivamente all’installazione delle apparecchiature attive. Il posizionamento degli armadi dovrà consentire l’accesso preferibilmente su tre lati e comunque sui lati fronte e retro, mantenendo uno spazio di rispetto non inferiore a 80 cm. Le canalizzazioni per la connessione dell’armadio saranno realizzate con ingresso dal basso, attraverso lo zoccolo, con successiva distribuzione del cablaggio ordinata e fascettata lateralmente ai montanti, evitando interferenze con lo spazio utile compreso tra i quattro montanti. I moduli di permutazione, sia in fibra che in rame, dovranno essere installati a partire dalla sommità dell’armadio, lasciando libere alcune unità superiori per il corretto funzionamento delle ventole di estrazione collocate nel tetto. Gli armadi dovranno essere forniti completi di zoccolo da pavimento, tetto provvisto di gruppo ventole con estrazione termostatata, portella anteriore vetrata apribile a compasso e dotata di serratura con chiave, portelle laterali a pannello, quattro montanti verticali (due anteriori e due posteriori), anelli guidapermute applicati ai montanti anteriori, due ciabatte di alimentazione dotate di almeno otto prese bipasso con spina tipo Schuko e interruttore luminoso. Ogni armadio dovrà inoltre disporre di passacavi orizzontali dedicati a ogni permutatore rame a 24 posizioni o cassetto ottico. L’alimentazione elettrica di ciascun armadio sarà garantita da una o due linee dedicate (due in presenza di UPS centralizzato), ciascuna protetta da interruttore magnetotermico da 16 A, bipolare, curva C, con blocco differenziale classe A tipo SI a sensibilità di 0,3 A, posizionato nel quadro elettrico del locale tecnico ospitante. In caso di doppia linea, una sarà alimentata dall’UPS centralizzato, il quale dovrà essere dedicato esclusivamente alla rete degli armadi e dotato di scheda di collegamento ethernet per supervisione tramite sistema del Politecnico. All’interno dell’armadio sarà prevista una scatola tipo 504 con due prese UNEL 10/16 A, distinte per linea; la presa alimentata da UPS sarà di colore rosso. È prevista la predisposizione di apposita linea di terra con collegamento alla struttura dell’armadio. L’assorbimento elettrico stimato per un carico di circa 240 punti attivi è compreso tra 1.500 e 2.000 W.Il centro stella di edificio sarà connesso al centro stella del campus di appartenenza e a quello di un edificio adiacente mediante due cavi in fibra ottica monomodale OS2 da 24 monofibre (12 coppie), guaina LSZH euroclasse Cca-s1b, d1, a1 con protezione dielettrica antiroditore per posa esterna, avente resistenza allo schiacciamento di almeno 400 N/cm e tenuta di tiro fino a 3.000 N. Qualora le caratteristiche meccaniche di tale cavo non risultino compatibili con le vie cavo disponibili, sarà comunque richiesta la posa di fibra con protezione dielettrica antiroditore idonea. I collegamenti tra il centro stella di edificio e gli armadi telematici di piano saranno realizzati con cavi in fibra ottica multimodale OM4 50/125 da 12 monofibre (6 coppie), guaina LSZH euroclasse Cca-s1b, d1, a1 e connettori tipo LC. Non sono ammessi rilanci tra il centro stella e gli armadi secondari, prevedendo quindi una connessione diretta con fibra dedicata per ogni armadio. Tutte le fibre dovranno essere intestate.Alla consegna dell’impianto, dovrà essere fornita la certificazione completa delle linee in rame e fibra ottica secondo le normative vigenti e gli standard internazionali di riferimento, comprensiva di prove per ogni punto dati in categoria 6A classe E, misurati in permanent link. Per i collegamenti ottici, le certificazioni dovranno essere bidirezionali e realizzate con strumenti PowerMeter e OTDR per ogni monofibra, su tutte le finestre ottiche rilevanti. Le apparecchiature di misura utilizzate dovranno essere fornite di certificato di calibrazione valido, rilasciato dal costruttore o da ente competente, da allegare alle certifiche. La documentazione tecnica dovrà contenere l’identificazione del collegamento secondo lo standard in uso presso il Politecnico, con eventuale mappatura di transcodifica, oltre a nome della ditta esecutrice, personale tecnico addetto, data e ora della prova, marca, modello e versione software degli strumenti impiegati. La documentazione finale dovrà essere fornita in formato elettronico AutoCAD e comprendere planimetrie dei locali, identificazione delle prese telematiche secondo gli standard del Politecnico, percorsi delle vie cavo, layout degli armadi, schema funzionale dell’impianto con indicazione dei link e dei punti, secondo le codifiche fornite negli allegati. Le certifiche saranno parte integrante della documentazione e verranno esaminate in sede di collaudo in contraddittorio, sia in formato elettronico che cartaceo.Per quanto riguarda l’attestazione dei cavi in rame, la guaina esterna dovrà essere rimossa solo nella misura strettamente necessaria e la connettorizzazione dovrà avvenire nel rispetto delle norme EIA/TIA 568 A/B, ISO/IEC 11801 e secondo le istruzioni d’uso dei prodotti rilasciate dai rispettivi produttori, le quali dovranno essere rese disponibili alla Direzione Lavori. L’intreccio delle coppie dovrà essere mantenuto fino a 6 mm dal punto di terminazione e la guaina esterna mantenuta integra fino al connettore. I cavi dovranno essere ordinatamente disposti e raggruppati sui blocchi di terminazione, chiaramente etichettati in modo leggibile sulla guaina esterna, con etichetta visibile senza necessità di rimozione delle fascette di raggruppamento, e con una scorta ordinata sistemata sul fondo dell’armadio.Per le permutazioni dovranno essere utilizzate patch cord certificate dal costruttore, differenziate tra fonia e dati, adeguatamente dimensionate in lunghezza per evitare eccedenze all’interno dell’armadio. Le patch cord per fonia dovranno essere in cavo flessibile UTP 24AWG a due coppie, categoria minima 3; quelle per dati in cavo flessibile UTP 24AWG a quattro coppie, categoria 6 classe E. Le bretelle ottiche dovranno essere fornite in quantità sufficiente all’attivazione del 100% delle fibre attestate, con lunghezza di 3 m e connettori LC/LC o SC/LC in funzione della terminazione installata. Le bretelle in rame UTP categoria 6A, con guaina LSZH, dovranno essere fornite in lunghezza 2 m in numero pari ai due terzi dei punti attivati lato armadio, e in lunghezza 3 m per i due terzi dei punti lato utente, considerando sia dati che fonia.$q$,$q$Alloggiamento di apparati attivi e permutatori del cablaggio strutturato.$q$,$q$$q$,$q$1) ISO/IEC 11801 (Sistemi di cablaggio per le comunicazioni) che fornisce linee guida per le prove di accettazione e verifica delle prestazioni del cablaggio strutturato, inclusi i requisiti di test sui cavi e sulle connessioni.
2) CEI 64-8 (Impianti elettrici per edifici) che stabilisce i criteri di sicurezza e di conformità per l'installazione degli impianti elettrici, compreso il cablaggio strutturato, e fornisce indicazioni per le verifiche necessarie.
3) UNI 11035 (Cavi di comunicazione - Cavi di rete) che specifica le modalità di prova per i cavi di rete utilizzati nel cablaggio strutturato, inclusi i requisiti di prestazione e i criteri di accettazione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Gruppo presa dati$q$,$q$cat-data$q$,$q$Gruppo presa dati con connettori RJ45 categoria 6A, per cablaggio strutturato.$q$,$q$Numero di connettori e tipo di supporto desunti dal progetto.$q$,$q$CEI 64-8
CEI 64-51
CEI 64-52
EN 50173
EN 50174$q$,$q$Connettore RJ45 monoblocco conforme alla categoria 6a, progettato per applicazioni di rete fino a 10GBASE-T e compatibile con protocolli come VoIP (Voice over IP), PoE 15W (Power over Ethernet), PoE+ 30W (Power over Ethernet Plus), nonché con plug RJ45 e RJ11. Il dispositivo adotta una configurazione di cablaggio 568 A/B e consente un’installazione senza attrezzi, risultando compatibile con cavi LAN di tipo F/FTP, S/FTP, U/FTP, F/UTP e SF/UTP, con diametro esterno compreso tra 0,9 e 1,4 mm e conduttori di calibro AWG 24 fino ad AWG 23. La trasmissione avviene su una banda di frequenza che va da 0 a 550 MHz. Le sue caratteristiche elettriche comprendono una corrente nominale di 1,5 A a 25 °C, una tenuta dielettrica di 1000 V in corrente alternata o continua tra i contatti e di 1500 V tra i contatti e la schermatura, una resistenza di contatto di 20 milliohm e una resistenza di isolamento iniziale pari o superiore a 500 megaohm a 100 V DC. L’impedenza di trasferimento è inferiore o uguale a 0,1 ohm a 1 MHz, 0,2 ohm a 10 MHz e 1,6 ohm a 80 MHz, mentre l’attenuazione è pari o superiore a 45 dB tra 30 e 100 MHz e pari o superiore a 85 meno 20 volte il logaritmo della frequenza, espressa in dB, tra 100 e 1000 MHz. La perdita è maggiore o uguale a 50 dB, oppure a 68 meno 20 volte il logaritmo della frequenza nel range da 1 a 500000 kHz. I contatti sono realizzati con 8 pin in lega di rame placcati oro, conformi allo standard IEC 60603-7. Il connettore è dotato di una schermatura metallica a 360° con contatto integrato di messa a terra e barriera anti corto circuito. La forza di trazione sopportata è di 50 newton per 60 secondi, mentre la durabilità meccanica garantisce fino a 750 cicli di inserzione. Le dimensioni del dispositivo sono di 28 mm in altezza, 35 mm in lunghezza e 18 mm in larghezza. Il prodotto è adatto ad ambienti operativi con temperature comprese tra -40 e +70 °C, con una categoria climatica 40/070/21 (21 giorni), e possiede un comportamento autoestinguente UL94-V0 conforme alle certificazioni UL listed e CSA. Infine, è conforme alle normative ambientali REACH e PEP (Energy depletion).$q$,$q$Punti di rete per postazioni di lavoro e apparati.$q$,$q$$q$,$q$1) ISO/IEC 11801 (Sistemi di cablaggio per le comunicazioni) che fornisce linee guida per le prove di accettazione e verifica delle prestazioni del cablaggio strutturato, inclusi i requisiti di test sui cavi e sulle connessioni.
2) CEI 64-8 (Impianti elettrici per edifici) che stabilisce i criteri di sicurezza e di conformità per l'installazione degli impianti elettrici, compreso il cablaggio strutturato, e fornisce indicazioni per le verifiche necessarie.
3) UNI 11035 (Cavi di comunicazione - Cavi di rete) che specifica le modalità di prova per i cavi di rete utilizzati nel cablaggio strutturato, inclusi i Modalità di misurazione
Misurazione quantità
Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Rilevatore lineare di fumo$q$,$q$cat-fire$q$,$q$Barriera lineare di rivelazione fumi a infrarossi, con unità trasmittente e ricevente separate e centralina di controllo.$q$,$q$Portata da 5 a 120 m, larghezza massima 15 m.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Barriera lineare di rivelazione fumi con emissione ad infrarossi composta da unità di trasmissione ed unità di ricezione separate. Portata 5-120 mt. in lunghezza per una larghezza massima di 15 mt. Autoreset e soglie di allarme regolabili. Unità di controllo separata dal gruppo ottico costituita da una centralina con display LDC per la segnalazione delle condizione di allarme e di guasto su uscite a relè per ogni unità ottica ad essa collegata e relativa programmazione. Il gruppo ottico è dotato di un sistema laser e di un sistema meccanico di regolazione che consente un movimento fino a 10° per facilitarne l'allineamento. Alimentazione 12/36Vcc. Conforme alle norme EN 54 pt. 12 iNCLUSO:Interfacce analogiche: - modulo 2 ingressi + 1 uscita Incluso Derivazione a vista a parete e/o soffitto per impianti di segnalazione o di comunicazione, grado di protezione IP44, realizzate con tubo protettivo in PVC rigido autoestinguente, conduttori in rame ricotto isolato conformi ai requisiti previsti dalla Normativa Europea Regolamento UE 305/2011 - Prodotti da Costruzione CPR, tipologia conduttori e sezione adeguati all'utilizzo, scatole, frutti componibili, placche e supporti, prese telefoniche/dati o citofoniche, relè di segnalazione e simili. Il tutto in opera, compresa linea di collegamento allo specifico punto di derivazione, assistenza per il trasporto dei materiali al piano. Restano esclusi alimentatori, apparecchiature terminali e di comando quali citofoni, altoparlanti, rivelatori di fumo e centralino di controllo: - attacco per apparecchiature di segnalazione incendio, comprensiva Requisiti di accettazione e modalità di prove
Accettazione rilevazione fumi
1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.$q$,$q$Protezione di grandi volumi e ambienti con soffitti alti.$q$,$q$$q$,$q$Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Rilevatore puntiforme di fumo$q$,$q$cat-fire$q$,$q$Rilevatore ottico di fumo puntiforme a basso profilo, indirizzabile, completo di base.$q$,$q$Altezza di installazione e area coperta secondo UNI 9795.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Il dispositivo si presenta come un rivelatore ottico di fumo a basso profilo, in grado di rilevare i fumi visibili grazie a una camera ottica che modifica il posizionamento del fotodiodo emettitore e ricevitore e del labirinto interno. Questo particolare design consente al rivelatore di distinguere con maggiore precisione tra fumi derivanti da fuochi reali e segnali ingannevoli dovuti a correnti d’aria, polvere, insetti, sbalzi termici improvvisi, corrosione o altri fattori ambientali. Il rivelatore trasmette un segnale di corrente analogico proporzionale alla densità del fumo presente nell’ambiente; tale segnale viene costantemente monitorato grazie alla comunicazione bidirezionale tra centrale e sensori, resa possibile da un protocollo digitale avanzato. Questo sistema permette alla centrale di valutare lo stato del sensore, rilevarne la sensibilità e determinare autonomamente se sia necessario un intervento di manutenzione. Dal punto di vista funzionale, il rivelatore è dotato di due LED tricolori ben visibili dall’esterno che, lampeggiando in rosso, indicano lo stato operativo e diventano fissi in caso di allarme. L’angolo di visibilità dei LED è di 360 gradi, garantendo un’indicazione chiara da ogni direzione. Il circuito elettronico è completamente protetto contro le sovracorrenti e le interferenze elettromagnetiche e funziona all’interno di un range di tensione compreso tra 15V e 32Vcc. I consumi sono estremamente contenuti, con una corrente di riposo di soli 200 microampere e una corrente di allarme di 3,5 mA con LED attivo. Il dispositivo è in grado di operare in un intervallo termico molto ampio, da -30°C a +70°C, con umidità relativa compresa tra il 10% e il 93% senza condensa. Le dimensioni sono compatte, con un diametro di 102 mm, un’altezza con base di 52 mm e un peso di 97 grammi. La costruzione è realizzata con materiale ignifugo, che garantisce resistenza e sicurezza in caso di esposizione a calore o fiamme.Il rivelatore trova impiego ideale in ambienti dove è fondamentale l’individuazione precoce di incendi covanti o a lento sviluppo, ovvero situazioni in cui il fumo prodotto è particolarmente riflettente e visibile, tipico della fase iniziale di un incendio prima della comparsa di fiamme. Grazie al design ottimizzato tramite progettazione computerizzata, il sensore facilita l’accesso ai diversi tipi di fumo e, allo stesso tempo, ostacola l’ingresso della polvere, migliorando l’affidabilità del rilevamento.Infine, per quanto riguarda le operazioni di controllo e verifica, è prevista una prova funzionale con kit per fumo su almeno il 10% dei rivelatori installati, oltre alla verifica della corretta identificazione alfanumerica in centrale e sui disegni costruttivi forniti dall’impresa, assicurando così la tracciabilità e la conformità all’impianto progettato.$q$,$q$Rivelazione automatica di incendio in uffici, corridoi e locali.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Rilevatore fumi ad aspirazione$q$,$q$cat-fire$q$,$q$Sistema di rivelazione fumi a campionamento d'aria, con unità di aspirazione, rete di tubazioni in ABS e raccordi del costruttore.$q$,$q$Diametro interno tubazione non inferiore a 21 mm (esterno 25 mm); lunghezza e numero di rami secondo calcolo del costruttore.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$La rete di rilevamento fumi a campionamento d’aria dovrà essere realizzata con tubazioni in ABS di colore rosso, conformi alla norma UNI CEI EN 61386-1, con classe di resistenza meccanica non inferiore a 1131 e diametro interno non inferiore a 21 mm (diametro esterno 25 mm). I raccordi e le curve per i cambi di direzione e le diramazioni dovranno essere esclusivamente quelli forniti dal costruttore del sistema; non saranno ammesse curve ottenute mediante riscaldamento e deformazione di tratti rettilinei né l’impiego di guaine flessibili. I fori di campionamento dovranno essere in quantità e diametro determinati dai calcoli del costruttore, in conformità alla classe di sensibilità richiesta e a quanto indicato nella documentazione di progetto; ogni diramazione dovrà terminare con apposito tappo terminale, eventualmente dotato di foro di campionamento opportunamente dimensionato. Le tubazioni capillari, derivate dalla tubazione principale mediante raccordi a T, dovranno avere diametro interno non superiore a 5 mm, lunghezza non superiore a 4 m e terminali specifici allo scopo. L’identificazione delle tubazioni dovrà essere garantita mediante dicitura stampata ovvero etichetta adesiva su tutti i fori di campionamento e sulle tubazioni; qualora, per esigenze estetiche, si eviti l’etichettatura sul foro di campionamento, dovrà essere fornita completa documentazione dell’impianto che rappresenti in pianta, in modo chiaro e preciso, la posizione dei fori di campionamento e/o della tubazione di aspirazione. In presenza di condizioni di eccessiva polvere o di possibile formazione di condensa all’interno delle tubazioni, dovranno essere adottate tutte le precauzioni previste dal costruttore, quali filtri in linea, sifoni con spurgo e dispositivi equivalenti.$q$,$q$Protezione di locali CED, sale tecniche e ambienti dove non sono accessibili rilevatori puntiformi.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Pulsante manuale di allarme incendio$q$,$q$cat-fire$q$,$q$Pulsante manuale indirizzabile con vetrino o membrana resettabile, completo di chiave di test.$q$,$q$Installazione a quota 1,1-1,4 m dal piano di calpestio.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Il dispositivo è dotato di un circuito di identificazione integrato che consente l’assegnazione dell’indirizzo mediante due interruttori decimali, ed è fornito con una chiave che consente di effettuare test di funzionalità anche dopo l’installazione. La chiave agisce provocando la caduta del vetrino, simulando così un allarme. In alternativa al vetrino tradizionale, il pulsante può essere fornito con una membrana resettabile, caratteristica particolarmente utile in ambienti ad alta affluenza di pubblico. Inoltre, per una maggiore protezione, può essere dotato opzionalmente di uno sportello di copertura.Dal punto di vista tecnico, il dispositivo funziona con una tensione compresa tra 15 e 28 Vcc, ha una corrente di riposo pari a 200 microampere e una corrente di allarme di 5 mA quando il LED è attivo. Opera correttamente in un intervallo di temperatura che va da 0°C a +50°C, con un’umidità relativa (senza condensa) compresa tra il 10% e il 95%. È classificato con un grado di protezione IP44, che ne garantisce la resistenza contro corpi solidi di dimensioni superiori a 1 mm e schizzi d'acqua provenienti da tutte le direzioni.Il pulsante è destinato all’attivazione manuale dell’allarme antincendio mediante la rottura del vetro, ed è dotato di un LED di segnalazione che fornisce un’indicazione visiva dello stato del dispositivo: luce fissa in caso di attivazione, luce lampeggiante per indicare il corretto dialogo con la centrale. È adatto per installazioni a vista in ambienti interni.Per quanto riguarda i controlli e collaudi, sono previste la verifica del corretto funzionamento dell’allarme in seguito all’azionamento del pulsante e, se presente, la verifica dell’attivazione del relè di bordo comandato dalla centrale, al fine di assicurare l’efficienza e la piena operatività del dispositivo all’interno del sistema antincendio.$q$,$q$Segnalazione manuale di allarme incendio lungo le vie d'esodo.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Dispositivo di segnalazione allarme$q$,$q$cat-fire$q$,$q$Dispositivi di segnalazione ottica e acustica di allarme, sincronizzati, indirizzati.$q$,$q$Numero e tipo di dispositivi desunti dal progetto.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Dispositivo con visibilità da qualsiasi punto del funzionamento dei dispositivi ottici;
- coerenza delle frequenze dei lampeggi e sincronizzazione su tutti i dispositivi ottici per ciascuna
fase di allarme;
- coerenza delle tonalità e sincronizzazione su tutti i dispositivi acustici per ciascuna fase di
allarme;
- verifica di segnalazioni ottiche per la localizzazione di apparati posti in locali non presidiati o
nel controsoffitto (rivelatori, serrande di chiusura dei canali dell’aria, ecc.);
- verifica delle attuazioni (segnali otico-acustici, chiusura porte, attivazione di aperture per
evacuazione fumi, attivazione di acceleratori d’aria, disattivazione di UTA, segnalazioni remote,
attivazione di impianti di messaggi sonori antipanico e di evacuazione);
- altre prove eventuali da concordare con la DL.
Le prove di intervento dei rivelatori dovranno essere effettuate mediante “fuochi di prova” ovvero
con apposita miscela contenuta in bomboletta spray la cui fornitura è a cura dell’Impresa.$q$,$q$Segnalazione di allarme incendio e di emergenza.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Pulsante di sgancio$q$,$q$cat-fire$q$,$q$Pulsante di sgancio sottovetro di colore rosso, con manovra di ripristino a chiave, per la disalimentazione in emergenza.$q$,$q$Posizione e circuiti sganciati desunti dal progetto.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Per l’arresto in caso di emergenza dovranno essere previsti i seguenti dispositivi:
- interruttore automatico con p.d.i. adeguato alla corrente di cortocircuito (oppure non
automatico-sezionatore coordinato con l’interruttore a monte) per il sezionamento della linea di
alimentazione dei circuiti ausiliari (scaldiglie, carica- batterie, ecc.);
- pulsante sottovetro di colore rosso con manovra di ripristino a rotazione, agente sull’elettromagnete
di arresto del motore;
- segnalazione luminosa di controllo dell’efficienza del circuito di sgancio;
- cassetta di contenimento degli apparecchi s.d. stagna (grado di protezione > IP55) in lamiera
verniciata di colore rosso, o in materiale isolante, dotata di portina con vetro antischeggia e
serratura con chiave, nonché di martelletto di frattura con catenella e supporto;
- maniglia agente sulla saracinesca a strappo custodita entro cassetta in lamiera o in materiale
isolante di color rosso dotata analogamente alla precedente di vetro, serratura, martelletto,
c.s.d.;
- cordina flessibile in acciaio inossidabile e relativa tubazione per il collegamento alla
saracinesca;
- cartelli di avviso e segnalazione regolamentari per gli apparecchi elettrici e per la maniglia.
Si riporta alla relazione di sgancio di emergenza.$q$,$q$Sgancio di emergenza della alimentazione di locali e impianti.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Sensore di inondazione$q$,$q$cat-fire$q$,$q$Sonda antiallagamento puntiforme con elettrodi in acciaio inox e contenitore stagno.$q$,$q$30 x 62 x 13 mm.$q$,$q$CNR 22-1972
UNI 11531-1/2
UNI 13286-2
CNR 146- 1992
UNI EN ISO 17892$q$,$q$Sonda antiallagamento puntiforme. Con elettrodi in acciai inossidabile e contenitore stagno. Dopo l’allarme, cessata la presenza d’acqua, è nuovamente utilizzabile. Collegabile a centrale convenzionale o indirizzata per mezzo di modulo. Dimensioni: 30mm x 62mm x 13mm.$q$,$q$Rilevazione di presenza d'acqua in locali tecnici e controsoffitti.$q$,$q$$q$,$q$1) CEI 64-8 (Impianti elettrici per edifici) - Parte 5.3: fornisce indicazioni sui requisiti per l'installazione e la verifica degli impianti di rilevazione fumi e incendi.
2) UNI 9795 (Sistemi di rilevazione e di allarme incendio - Progettazione, installazione e manutenzione): stabilisce i requisiti per la progettazione, l'installazione e la manutenzione degli impianti di rilevazione incendi, inclusi quelli a rilevazione di fumi.
3) CEI EN 54-2 (Sistemi di rilevazione e di allarme incendio - Parte 2: Requisiti per i dispositivi di controllo e di segnalazione): specifica i requisiti per i dispositivi di controllo e di segnalazione negli impianti di rilevazione incendio.
4) CEI EN 54-5 (Sistemi di rilevazione e di allarme incendio - Parte 5: Rilevatori di fumi termici): definisce i requisiti per i rilevatori di fumi e termici.
5) CEI EN 54-7 (Sistemi di rilevazione e di allarme incendio - Parte 7: Rilevatori di fumi ottici): stabilisce i requisiti per i rilevatori di fumi ottici.
6) UNI EN 54-10 (Sistemi di rilevazione e di allarme incendio - Parte 10: Rilevatori di fumi a diffusione): fornisce requisiti specifici per i rilevatori di fumi a diffusione.
Misurazione: Verifica delle effetive quantità rispetto agli elaborati di progetto o eventuali varianti previste durante la direzione lavore$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$),
($q$Impianto di messa a terra$q$,$q$cat-earth$q$,$q$Impianto di terra costituito da dispersore, conduttori di terra e di protezione, collettori principali e collegamenti equipotenziali.$q$,$q$Sezioni dei conduttori, numero e tipo di dispersori desunti dal progetto.$q$,$q$1) CEI EN 62305 (Protezione contro i fulmini): fornisce indicazioni sulla progettazione e l'installazione di sistemi di protezione contro i fulmini, che includono aspetti relativi alla messa a terra.
2) CEI 11-1 (Cabine e linee MT/AT): stabilisce i requisiti per la messa a terra delle cabine e delle linee di media e alta tensione.
3) CEI 0-21 (Connessioni di bassa tensione): fornisce requisiti per le connessioni di impianti elettrici, inclusi aspetti relativi alla messa a terra.
4) CEI 81-1 (Impianti di protezione contro le scariche atmosferiche): stabilisce i requisiti per la messa a terra dei sistemi di protezione contro le scariche atmosferiche.
5) UNI EN 50174 (Cablaggio di telecomunicazione): include indicazioni sulle pratiche di messa a terra in impianti di telecomunicazione.
6) CEI EN 50522 (Messa a terra degli impianti elettrici) che stabilisce i requisiti generali per la progettazione, l'installazione e la verifica dei sistemi di messa a terra, fornendo indicazioni sui metodi di misura e sui criteri di sicurezza.
7)CEI 64-8 (Impianti elettrici per edifici) - Parte 3.2: che fornisce  requisiti specifici per la protezione contro i contatti indiretti e la messa a terra.
8) CEI 11-27 (Lavori elettrici) per le pratiche di sicurezza e le modalità di lavoro in presenza di impianti di messa a terra.$q$,$q$L’impianto di terra dovrà essere costituito dall’insieme coordinato del dispersore, intenzionale e di fatto, dei conduttori di terra e di protezione, dei collettori principali di terra, dei collegamenti equipotenziali e della maglia equipotenziale della cabina MT/BT, configurato come sistema unico al quale devono essere collegate tutte le messe a terra di funzionamento dei circuiti e degli apparecchi utilizzatori, nonché tutte le messe a terra di protezione delle varie parti di impianto. Il dispersore di fatto si intende costituito anche dai ferri di armatura nel calcestruzzo di fondazione in diretto contatto con il terreno; in tale caso, al fine di documentare adeguatamente l’impianto realizzato, dovrà essere eseguito un rilievo fotografico delle diverse tipologie di giunzione, con puntuali riferimenti riportati nell’elaborato grafico illustrativo dell’impianto di terra. Non è consentito l’impiego, come dispersore, delle tubazioni degli impianti idrici, anche pubblici, né delle armature dei cavi. Il dispersore di terra sarà in genere costituito da una struttura orizzontale integrata da elementi verticali, con anello, quadrato o maglia per la parte orizzontale e picchetti per i dispersori verticali, costituendo il cosiddetto dispersore intenzionale, che dovrà essere collegato ai ferri dei cementi armati dell’edificio in qualità di dispersore di fatto. Le dimensioni minime dei dispersori, in funzione dei materiali impiegati, dovranno garantire adeguata resistenza meccanica e alla corrosione e la capacità di sopportare, senza danneggiamenti, le temperature derivanti dal transito delle correnti di guasto; tali dimensioni minime dovranno essere desunte dalle norme CEI EN 50522 (CEI 99-3) e CEI 64-8. Le giunzioni dei dispersori dovranno assicurare bassa resistenza di contatto, elevata resistenza meccanica ed elevata resistenza alla corrosione; per limitare le corrosioni di natura chimica ed elettrochimica si dovranno utilizzare materiali metallici omogenei per i dispersori, impiegare morsetti in materiali speciali per la connessione di metalli diversi con protezione della giunzione mediante nastratura autovulcanizzante o similare ed evitare l’interramento di corde e picchetti di rame in prossimità immediata di strutture interrate in ferro o acciaio. Il dispersore di terra dovrà costituire un insieme unico con l’eventuale impianto di protezione contro le scariche atmosferiche. Tutte le giunzioni, derivazioni e incroci saranno realizzati mediante saldatura alluminotermica, morsetti a compressione o bullonatura ispezionabile, in conformità alla CEI EN 50164-1 (CEI 81-5), riducendo il numero delle giunzioni al minimo e garantendo, per morsetti a compressione o bullonati, una superficie di contatto superiore del 60% alla sezione del conduttore; gli incroci fra conduttori dovranno impiegare morsetti conformi alla CEI EN 50164-1, sagomati in relazione alla dimensione dei conduttori, in modo da aumentare la superficie di contatto. Nelle giunzioni bimetalliche si dovranno inserire materiali di separazione galvanica quali fasciature di piombo, ottone o capicorda stagnati. Tutte le parti in acciaio del sistema di terra dovranno essere zincate a caldo per immersione; eventuali danneggiamenti della zincatura dovranno essere ripristinati con paste di zinco a freddo. Gli elementi metallici entranti nell’edificio dovranno essere connessi secondo le prescrizioni del presente impianto di terra. I conduttori di terra, che collegano il dispersore ai collettori principali, dovranno avere sezione adeguata a sopportare le sollecitazioni meccaniche e termiche in caso di guasto, calcolate secondo le norme CEI, con dimensioni minime desunte dalla CEI 64-8; salvo diverse indicazioni, saranno costituiti da un’unica corda di rame con sezione conforme agli elaborati grafici. I collettori principali di terra saranno costituiti da sbarre in rame, ubicate in posizione accessibile, meccanicamente robuste e protette; ad essi dovranno essere collegati il conduttore di terra, con almeno due punti di connessione alla rete di dispersione qualora si tratti di nodo di cabina MT/BT e posa entro tubazione in PVC annegata nel pavimento, i conduttori di protezione, i conduttori equipotenziali principali, i centri stella dei trasformatori e degli eventuali gruppi elettrogeni ed eventuali conduttori di terra di riferimento per i centri di elaborazione dati. I conduttori di protezione collegheranno a terra le masse dell’impianto elettrico e dovranno avere sezione uguale a quella dei conduttori di fase per sezioni fino a 16 mm² qualora facciano parte della stessa conduttura di alimentazione, ovvero uguale a quella del conduttore di fase di sezione maggiore qualora siano comuni a più circuiti; nelle dorsali e nei montanti non dovranno mai essere interrotti e le derivazioni dovranno essere realizzate con morsetti a pettine per conduttori nudi o con morsettiere passanti unipolari a più vie per conduttori isolati, in modo da consentire il distacco della derivazione senza interrompere la dorsale, mantenendo invariata la sezione dei conduttori di protezione principali per tutta la loro lunghezza. Ai fini dell’eguaglianza del potenziale, tutti i sistemi di tubazioni metalliche accessibili destinati all’adduzione, distribuzione e scarico di fluidi, nonché tutte le masse e le masse estranee accessibili presenti nell’area dell’impianto elettrico utilizzatore, dovranno essere collegati all’impianto di terra mediante collegamenti equipotenziali realizzati con conduttori isolati giallo/verde di sezione minima pari a 6 mm²; ove sia richiesta l’ispezionabilità e il sezionamento dei punti di collegamento distribuiti sull’impianto, questi saranno eseguiti con idonei dispositivi quali capicorda ad occhiello sui serramenti metallici, cassette da incasso dotate di morsetti a cavallotto tipo CDIE EQUIBOX serie EB o equivalente per tubazioni incassate di adduzione e scarico, morsetti a barra asolata tipo CDIE EQUIBOX serie EBM per collettori complanari e altri materiali che rendano accessibili i collegamenti. Nelle installazioni ad incasso o sotto pavimento i collegamenti dovranno essere sempre posati entro cassette o cavidotti, non essendo ammessa la posa sotto intonaco o sotto pavimento senza adeguata protezione meccanica; in particolare, dovranno essere eseguiti i collegamenti equipotenziali delle tubazioni in ingresso e uscita dalle centrali, delle canalizzazioni in lamiera in ingresso e uscita dai locali tecnici e in corrispondenza delle uscite dai cavedi verticali ai piani, delle tubazioni nei cunicoli, delle tubazioni per ventilconvettori a pavimento dei piani, delle adduzioni e scarichi all’ingresso dei servizi igienici e delle parti metalliche dell’edificio quali finestre e infissi quando costituenti masse estranee. Nel pavimento della cabina MT/BT dovrà essere realizzata una maglia equipotenziale incassata nel sottofondo, costituita da rete metallica elettrosaldata in tondino di ferro diametro 8 mm con maglia di lato 20 cm predisposta dall’appaltatore delle opere civili, oppure in corda o tondo di rame nudo stagnato con lato della maglia pari a 1 m e sezione minima di 35 mm²; la maglia dovrà essere posata nel massetto a una profondità di 10–15 cm e collegata al dispersore di terra ai quattro angoli o ai lati in modo da rendere equipotenziale il piano di calpestio. Le eventuali piastre di misura equipotenziale, ove previste, dovranno essere alloggiate entro cassette incassate o comunque protette con coperchio rimovibile mediante attrezzo. La viteria e bulloneria impiegata per i collegamenti di terra e i relativi materiali accessori dovranno essere in rame, acciaio inossidabile o acciaio zincato a caldo in accordo con il materiale del dispersore; le superfici di contatto in rame dovranno essere stagnate oppure ravvivate e in ogni caso sgrassate prima della giunzione; per i collegamenti inglobati in strutture in calcestruzzo è consentito esclusivamente l’uso di connettori a compressione in rame a C o saldature alluminotermiche; i capicorda per le terminazioni dei conduttori cordati e i connettori per giunzioni e derivazioni dovranno essere del tipo a compressione in rame stagnato; tutti i collegamenti al collettore di terra di cabina dovranno essere eseguiti singolarmente per ogni connessione, essendo vietate giunzioni di due o più collegamenti sul medesimo capicorda o sul medesimo bullone di serraggio; le connessioni a tubazioni metalliche saranno effettuate mediante collari dedicati dotati di morsetti a vite per il collegamento del conduttore equipotenziale, con esclusione delle fascette stringitubo metalliche regolabili. Tutti i punti accessibili connessi agli impianti di terra, incluse le scatole di ispezione, i nodi di terra e le piastre di misura equipotenziale, dovranno riportare il simbolo grafico di messa a terra; i conduttori di protezione attestati alla sbarra dovranno essere muniti di contrassegno che consenta l’immediata identificazione della provenienza; le marcature dovranno essere conformi alla CEI 16-7 art. 3 e realizzate con anelli o tubetti porta-etichette ovvero con tubetti presiglati termorestringenti, non essendo ammesse identificazioni eseguite a mano su etichette o sulle guaine dei cavi. All’interno delle cassette dei nodi equipotenziali dovrà essere presente lo schema dettagliato di tutte le connessioni, con tabella delle sigle dei cavi e della relativa destinazione; i pozzetti della rete di dispersione dovranno essere rintracciabili mediante cartelli indicatori di messa a terra posti nelle immediate vicinanze e riportare, oltre alla numerazione del dispersore indicata negli elaborati di progetto o definita dalla Direzione Lavori, anche le distanze dal cartello stesso; ove non sia possibile fissare cartelli indicatori, i pozzetti dovranno essere contrassegnati in modo visibile con il simbolo di messa a terra e con la numerazione del dispersore, mediante vernice ad alta resistenza agli agenti atmosferici o con contrassegni, targhette o altri dispositivi definiti dalla Direzione Lavori, fissati con tasselli ad espansione.$q$,$q$Messa a terra e collegamenti equipotenziali di impianti, masse e masse estranee.$q$,$q$$q$,$q$1) CEI EN 50522 (Messa a terra degli impianti elettrici): stabilisce i requisiti generali per la progettazione e la verifica degli impianti di messa a terra, compresi i criteri di accettazione.
2) CEI 64-8 (Impianti elettrici per edifici) - Parte 3.2: fornisce indicazioni sui requisiti di sicurezza e i metodi di verifica per la messa a terra, inclusa la verifica della continuità dei conduttori di terra.
3) CEI 11-27 (Lavori elettrici): stabilisce le procedure di verifica e accettazione per gli impianti di messa a terra, inclusi i requisiti di sicurezza per il personale che esegue i lavori.
4) CEI EN 62305 (Protezione contro i fulmini): specifica i criteri di accettazione per i sistemi di protezione contro i fulmini, che includono anche la messa a terra.
Misurazione: Misurazione in funzione ai metri effettivamente posati dei cavi di distribuzione dell'impianto realizzato in funzione della sezione dei cavi stessi e misurazione delle quantità realizzate in funzione del progetto e delle eventuali varianti tecniche concordate con la DL$q$,$q$Dichiarazione di conformità del costruttore, marcatura CE ove applicabile, schede tecniche e certificazioni di prodotto.$q$)
) AS v(titolo,category_id,descrizione,caratteristiche_dimensionali,riferimenti_normativi,caratteristiche_tecniche,tipo_impiego,modalita_installazione,controlli_collaudi,documentazione)
WHERE NOT EXISTS (SELECT 1 FROM capitolato.technical_elements e WHERE e.titolo=v.titolo);