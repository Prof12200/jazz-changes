/* Jazz Changes — app logic (v3). Data: tunes.json, cadenze.json; songs.json and trees.json for the whole-tune view. */
{
/* ================= constants ================= */
const DEG=['I','bII','II','bIII','III','IV','#IV','V','bVI','VI','bVII','VII'];
const SH=['II-V-I','V-I','II-V','V','subV-I','II-subV-I','viio7-I'];
const OUT=['risolta','evitata','inganno V→VI','inganno V→bVI','vamp','catena II–V','turnaround'];
const XS=['nessuna','b9','#9','b13','#11','#5','alt','9 / 13'];
const STY={'Swing':['Medium Swing','Up Tempo Swing','Medium Up Swing','Slow Swing','Medium Slow'],'Ballad':['Ballad'],'Latin / bossa':['Bossa Nova','Latin','Samba','Afro'],'Waltz':['Waltz'],'Even 8ths / funk':['Even 8ths','Funk','Rock Pop']};
const SP={0:['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],9:['A','Bb','B','C','C#','D','D#','E','F','F#','G','G#']};
const KMAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],KMIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},RB={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const $=id=>document.getElementById(id);
const store={get:(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const getData=n=>window.JC_DATA?Promise.resolve(window.JC_DATA[n]):fetch(n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()});
let T=[],R=[],SONGS=null,TREEBY=null;
let LANG=store.get('jc-lang',(navigator.language||'en').toLowerCase().startsWith('it')?'it':'en');
let transpose=store.get('jc-trans','0')=='1',SHOWDEG=store.get('jc-deg','0')=='1',NOTA=store.get('jc-nota','berklee');

/* ================= i18n ================= */
const TX={
en:{subtitle:'Cadences in 1,382 jazz standards, for ear training',about:'About',settings:'Settings',beginner:'Beginner',intermediate:'Intermediate',expert:'Expert',wholeTune:'♪ Explore a whole tune',loading:'Loading the catalogue…',
bTitle:'Learn the cadences, step by step',bHint:'Six short lessons. In each one: read the idea, listen to three examples (the blue sign is only the reference tonic), then take the 5-question quiz. Four right answers complete the lesson.',
prev3:'← Previous',more3:'3 more examples →',lessonQuiz:'Lesson quiz',anthology:'Example anthology',quiz:'Ear-training quiz',catalogue:'Explore the catalogue',
iQuizHint:'Choose the target degrees and outcomes to practise. You hear the tonic, then a cadence: which degree does it go to?',eQuizHint:'Questions come from the cadences that match the filters in “Explore the catalogue”.',askMode:'also ask major / minor',
searchTune:'Search a tune: Stella, Autumn…',filters:'Filters',fQuick:'Quick examples',fKind:'What are you looking for',fTarget:'Target key (degree relative to the tonic)',fMode:'Mode of the target key',fShape:'Shape',fOutcome:'Outcome',fTens:'Tensions on the V',fBorrow:'Borrowed chords (modal interchange)',fStyle:'Style',fFame:'How well known the tune is',fForm:'Tune form',clear:'Clear filters',
tuneTitle:'Explore a whole tune',tuneHint:'Type a title. You get the whole form bar by bar: a map of the keys it visits, the analysis of every chord and, for about 140 tunes, the structure from the expert trees.',typeTitle:'Type a title: Stella By Starlight, Autumn Leaves…',
footer:'Data: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), Tom Lord discography. The analysis is automatic: read it with a critical eye.',tempo:'Tempo',
listen:'▶ Listen',cadOnly:'Cadence only',tonic:'Tonic',roots:'Roots',rootsTip:'Roots only: hear just the bass movement',arp:'Arpeggio',arpTip:'Arpeggio: hear the notes of each chord one by one, from the bottom up',setTon:'Reference tonic',setTonP:'What you hear before each example: always a plain major or minor triad, without jazz extensions.',tonChord:'Chord',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Open the whole tune',
origKey:k=>`original: ${k}`,bars:'bars',section:'section',keyEst:'key estimated',readIn:'read in',goesHere:'→ goes here',
cadTo:(s,k,rel)=>`${s} to <b>${k}</b> (${rel})`,cadHome:(s,k)=>`${s} in the home key (<b>${k}</b>)`,interch:(b)=>`Modal interchange: <b>${b}</b>`,
shape:{'II-V-I':'II–V–I','V-I':'V–I','II-V':'II–V','V':'V7','subV-I':'subV–I','II-subV-I':'II–subV–I','viio7-I':'viio7–I'},
out:{'risolta':'resolved','evitata':'evaded','inganno V→VI':'deceptive V→VI','inganno V→bVI':'deceptive V→bVI','vamp':'vamp','catena II–V':'II–V chain','turnaround':'turnaround','prestito':'borrowed from minor'},
outLong:(o,a)=>({risolta:`resolves to ${a}`,evitata:`evaded (goes to ${a})`,turnaround:'turnaround (back to the top)',vamp:'vamp: the V goes back to the II','catena II–V':`chain of parallel II–Vs (goes to ${a})`}[o]||`deceptive (goes to ${a})`),
borrowedOut:(a,b)=>`borrowed from the parallel minor${a?`, between ${a} and ${b}`:''}`,
major:'major',minor:'minor',ofKey:'of',none:'none',other:'Other',cadences:'Cadences',interchange:'Modal interchange',blues:'blues',notBlues:'not blues',andUp:'and up',
presets:['II–V to the III','II–V–I to the minor II','Dominants of the IV','Tritone substitutes','Diminished = V7b9','Deceptive cadences','Evaded cadences','IVm and bVII7'],
noMatch:'Nothing matches these filters. Remove a filter or clear them all.',showMore:n=>`Show more (${n})`,entries:n=>`${n} entries`,
newQ:'New question',replayTonic:'Replay tonic',replayIIV:'Replay II–V only',replayAll:'Replay all',check:'Check',review:n=>`Review mistakes (${n})`,pressNew:'Press “New question”.',noQ:'No cadences match: widen the selection.',
chooseAns:'Choose an answer first.',chooseMode:'Choose major or minor too.',correct:'Correct!',notQuite:'Not quite.',itWas:(c,o)=>`It was ${c} — ${o}.`,score:'Score',byCat:'By category',reviewing:'Reviewing your mistakes',
lesson:'Lesson',done:'done',nextLesson:'Next lesson →',lessonDone:'Lesson complete! You can go on to the next one.',lessonProg:(ok,n)=>`${ok} right out of ${n} — four right answers out of five complete the lesson.`,
lessons:[['II–V–I to the tonic','The home cadence: the II prepares the V, the V resolves to the I. Listen to the bass falling by fifths and to the 7th of each chord sliding down a half step.'],
['II–V–I to the II (minor)','A short trip to the minor II (Dm7 in C). The II–V is “borrowed” from D minor: its II is often half-diminished and its V has a b9.'],
['II–V–I to the IV','Moving to the subdominant (F in C). Very often the I becomes I7 and works as the V of the IV.'],
['II–V–I to the VI (minor)','The relative minor (Am in C): the most common way to colour a tune with minor.'],
['Tritone substitute','bII7 → I instead of V7 → I: the bass slides down a half step instead of falling a fifth.'],
['Evaded II–V','The II–V promises a key, then goes elsewhere. Listen to where it “wants” to go, and to where it actually lands.']],
quizOpts:'Which cadence did you hear?',
notaLabel:'Notation of the cadence in the target key',formulaHint:'Pick a formula: you get 2–3 bar passages from well-known tunes, chosen to show different outcomes. The grey chord after the cadence shows where it actually goes.',filterForm:'Filter formulas: V7/III, subV7, F#m7b5, IVm…',allTunes:'All tunes',only5:'★★★★★ only',cases:'cases',casesIn:n=>`${n} cases in the repertoire. Outcomes (click one to see only those):`,allOut:'all outcomes',noEx:'No examples.',startAgain:'Start again',inC:'in C:',degreesInKey:"degrees in the tune's key:",example:'Example',
showUnder:'Show under each chord:',nDeg:"Degrees in the tune's key",nBerk:'Berklee',nTarget:'Target key',playTune:'▶ Play the tune',playFrom:'Play from the selected chord',clickChord:'Click a chord to hear it and read its analysis.',
legII:'II (preparation)',legV:'V7 that resolves',legVN:'V7 that does not resolve',legBD:'backdoor bVII7',legO:'arrival / other',legL2:'secondary cadence',keymap:'Keys visited (click to jump):',
viewAnalysis:'Analysis',viewStructure:'Structure: weight and reduction',noTree:'The structure view needs an expert tree: about 140 tunes have one (marked “tree”).',famous:'Famous tunes:',noTitle:'No tune with this title.',tree:'tree',
degreeIn:k=>`degree in ${k}`,secCad:(k,r,d,ev)=>`Secondary cadence: <b>${k}</b> (${r}) — here it is the <b>${d}</b>${ev?' (the resolution is evaded)':''}.`,noSec:'No secondary cadence on this chord.',bar:'bar',borrowedFrom:b=>`borrowed from the parallel minor (${b})`,
role:{ii:'Preparation: the II of a II–V',v:'Dominant that resolves',vn:'Dominant that does not resolve (evaded, deceptive or turnaround)',bd:'Backdoor dominant (bVII7 → I)',bl:'Blues colour chord (I7 / IV7)',o:'Arrival or other chord'},
weightAs:'Weight measured as:',wDist:'Distance to the final tonic',wPrep:'How many chords prepare it',structural:'more structural',ornamental:'more ornamental',reduction:'Reduction',skeleton:'skeleton',complete:'complete',playLevel:'▶ Play this level',clearArrows:'Clear arrows',
levelOf:(l,m,n)=>`Level ${l} of ${m} · ${n} chords`,lvlComplete:' (complete)',lvlFinal:' (final tonic only)',clickGoal:'Click a chord: arrows show the chain of its goals, up to the final tonic.',distP:(d,w)=>`distance to the final tonic: <b>${d}</b> · chords that prepare it: <b>${w}</b>`,playChain:'Play the chain of goals',
refTonic:k=>`♪ Reference: tonic of ${k}`,refOnly:'Only the starting point — not part of the cadence.',refShort:'reference only — the cadence comes next',readAs:k=>` (read as ${k})`,
nowPlaying:'Now playing:',nothing:'Nothing playing. Press ▶ Listen on an example.',
setTitle:'Settings',setMovable:'Movable do: read in C / A minor',setMovableP:'Rewrites chord symbols as if every tune were in C major or A minor. The sound stays in the original key.',setDeg:"Show degrees in the tune's key",setDegP:'Also shows each chord’s degree relative to the tune’s tonic (e.g. #IVm7b5 – VII7) under the examples and in the formulas.',setNota:'Notation of secondary cadences',setNotaP:'Used in the anthology formulas.',setLang:'Language',setTour:'Show the guided tour again',on:'On',off:'Off',
tour:[['Welcome to Jazz Changes','Choose a level at the top: <b>Beginner</b> (six short lessons), <b>Intermediate</b> (example anthology and quiz) or <b>Expert</b> (the whole catalogue with every filter).'],['Listening','<b>▶ Listen</b> plays the tonic of the tune — marked by a <b>blue sign</b>, it is only the reference — and then the cadence. The <b>player at the bottom</b> stops or replays; <kbd>Space</kbd> does the same.'],['Colours and whole tunes','Colours always mean the same function: <span style="color:var(--iiI);font-weight:600">purple = II</span>, <span style="color:var(--vI);font-weight:600">coral = V</span>, <span style="color:var(--teal);font-weight:600">green = target key</span>. The black button <b>♪ Explore a whole tune</b> shows any of the 1,382 tunes bar by bar.']],
next:'Next',skip:'Skip',finish:'Start'},
it:{subtitle:'Le cadenze di 1.382 standard jazz, per l’ear training',about:'Informazioni',settings:'Impostazioni',beginner:'Principiante',intermediate:'Intermedio',expert:'Esperto',wholeTune:'♪ Esplora un brano intero',loading:'Carico il catalogo…',
bTitle:'Impara le cadenze, passo dopo passo',bHint:'Sei brevi lezioni. In ognuna: leggi l’idea, ascolta tre esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz di 5 domande. Quattro risposte giuste completano la lezione.',
prev3:'← Precedenti',more3:'Altri 3 esempi →',lessonQuiz:'Quiz della lezione',anthology:'Antologia di esempi',quiz:'Quiz d’ascolto',catalogue:'Esplora il catalogo',
iQuizHint:'Scegli i gradi di arrivo e gli esiti da esercitare. Senti la tonica, poi una cadenza: verso quale grado va?',eQuizHint:'Le domande vengono dalle cadenze che corrispondono ai filtri di “Esplora il catalogo”.',askMode:'chiedi anche maggiore / minore',
searchTune:'Cerca un brano: Stella, Autumn…',filters:'Filtri',fQuick:'Esempi rapidi',fKind:'Cosa cerchi',fTarget:'Tonalità di arrivo (grado rispetto alla tonica)',fMode:'Modo della tonalità di arrivo',fShape:'Forma',fOutcome:'Esito',fTens:'Tensioni del V',fBorrow:'Prestiti (interscambio modale)',fStyle:'Stile',fFame:'Notorietà del brano',fForm:'Forma del brano',clear:'Azzera i filtri',
tuneTitle:'Esplora un brano intero',tuneHint:'Scrivi un titolo. Vedi tutta la forma battuta per battuta: la mappa delle tonalità visitate, l’analisi di ogni accordo e, per circa 140 brani, la struttura dagli alberi degli esperti.',typeTitle:'Scrivi un titolo: Stella By Starlight, Autumn Leaves…',
footer:'Dati: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), discografia di Tom Lord. L’analisi è automatica: va letta con occhio critico.',tempo:'Tempo',
listen:'▶ Ascolta',cadOnly:'Solo cadenza',tonic:'Tonica',roots:'Bassi',rootsTip:'Solo fondamentali: senti solo il movimento del basso',arp:'Arpeggio',arpTip:'Arpeggio: senti le note di ogni accordo una alla volta, dal basso verso l’alto',setTon:'Tonica di riferimento',setTonP:'Ciò che senti prima di ogni esempio: sempre una semplice triade maggiore o minore, senza estensioni jazz.',tonChord:'Accordo',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Apri il brano intero',
origKey:k=>`originale: ${k}`,bars:'batt.',section:'sezione',keyEst:'tonalità stimata',readIn:'letto in',goesHere:'→ va qui',
cadTo:(s,k,rel)=>`${s} verso <b>${k}</b> (${rel})`,cadHome:(s,k)=>`${s} nella tonalità d’impianto (<b>${k}</b>)`,interch:(b)=>`Interscambio modale: <b>${b}</b>`,
shape:{'II-V-I':'II–V–I','V-I':'V–I','II-V':'II–V','V':'V7','subV-I':'subV–I','II-subV-I':'II–subV–I','viio7-I':'viio7–I'},
out:{'risolta':'risolta','evitata':'evitata','inganno V→VI':'inganno V→VI','inganno V→bVI':'inganno V→bVI','vamp':'vamp','catena II–V':'catena di II–V','turnaround':'turnaround','prestito':'prestito dal minore'},
outLong:(o,a)=>({risolta:`risolve su ${a}`,evitata:`evitata (va su ${a})`,turnaround:'turnaround (torna all’inizio)',vamp:'vamp: il V torna sul II','catena II–V':`catena di II–V paralleli (va su ${a})`}[o]||`inganno (va su ${a})`),
borrowedOut:(a,b)=>`prestito dal minore parallelo${a?`, tra ${a} e ${b}`:''}`,
major:'maggiore',minor:'minore',ofKey:'di',none:'nessuna',other:'Altro',cadences:'Cadenze',interchange:'Interscambio modale',blues:'blues',notBlues:'non blues',andUp:'e oltre',
presets:['II–V verso il III','II–V–I verso il II minore','Dominanti del IV','Sostituti di tritono','Diminuiti = V7b9','Cadenze d’inganno','Cadenze evitate','IVm e bVII7'],
noMatch:'Nessun risultato con questi filtri. Togli un filtro o azzerali.',showMore:n=>`Mostra altri (${n})`,entries:n=>`${n} voci`,
newQ:'Nuova domanda',replayTonic:'Riascolta la tonica',replayIIV:'Solo II–V',replayAll:'Riascolta tutto',check:'Controlla',review:n=>`Ripassa gli errori (${n})`,pressNew:'Premi “Nuova domanda”.',noQ:'Nessuna cadenza corrisponde: allarga la selezione.',
chooseAns:'Scegli prima una risposta.',chooseMode:'Scegli anche maggiore o minore.',correct:'Giusto!',notQuite:'Non esattamente.',itWas:(c,o)=>`Era ${c} — ${o}.`,score:'Punteggio',byCat:'Per categoria',reviewing:'Stai ripassando i tuoi errori',
lesson:'Lezione',done:'fatta',nextLesson:'Lezione successiva →',lessonDone:'Lezione completata! Puoi passare alla successiva.',lessonProg:(ok,n)=>`${ok} giuste su ${n} — quattro risposte giuste su cinque completano la lezione.`,
lessons:[['II–V–I verso la tonica','La cadenza di casa: il II prepara il V, il V risolve sul I. Ascolta il basso che scende per quinte e la settima di ogni accordo che scende di semitono.'],
['II–V–I verso il II (minore)','Una breve visita al II minore (Dm7 in Do). Il II–V è “preso in prestito” da Re minore: spesso il II è semidiminuito e il V ha la b9.'],
['II–V–I verso il IV','Il passaggio alla sottodominante (Fa in Do). Molto spesso il I diventa I7 e funziona da V del IV.'],
['II–V–I verso il VI (minore)','La relativa minore (Am in Do): il modo più comune per colorare un brano di minore.'],
['Sostituto di tritono','bII7 → I invece di V7 → I: il basso scende di semitono invece di scendere di quinta.'],
['II–V evitato','Il II–V promette una tonalità, poi va altrove. Ascolta dove “vorrebbe” andare e dove arriva davvero.']],
quizOpts:'Quale cadenza hai sentito?',
notaLabel:'Grafia della cadenza nella tonalità di arrivo',formulaHint:'Scegli una formula: ottieni passaggi di 2–3 battute da brani noti, scelti per mostrare esiti diversi. L’accordo grigio dopo la cadenza mostra dove va davvero.',filterForm:'Filtra le formule: V7/III, subV7, F#m7b5, IVm…',allTunes:'Tutti i brani',only5:'Solo ★★★★★',cases:'casi',casesIn:n=>`${n} casi nel repertorio. Esiti (clicca per vedere solo quelli):`,allOut:'tutti gli esiti',noEx:'Nessun esempio.',startAgain:'Ricomincia',inC:'in Do:',degreesInKey:'gradi nella tonalità del brano:',example:'Esempio',
showUnder:'Sotto ogni accordo:',nDeg:'Gradi nella tonalità del brano',nBerk:'Berklee',nTarget:'Tonalità di arrivo',playTune:'▶ Suona il brano',playFrom:'Suona dall’accordo selezionato',clickChord:'Clicca un accordo per ascoltarlo e leggerne l’analisi.',
legII:'II (preparazione)',legV:'V7 che risolve',legVN:'V7 che non risolve',legBD:'backdoor bVII7',legO:'arrivo / altro',legL2:'cadenza secondaria',keymap:'Tonalità visitate (clicca per andarci):',
viewAnalysis:'Analisi',viewStructure:'Struttura: peso e riduzione',noTree:'La vista struttura richiede un albero degli esperti: circa 140 brani ce l’hanno (segnati “albero”).',famous:'Brani famosi:',noTitle:'Nessun brano con questo titolo.',tree:'albero',
degreeIn:k=>`grado in ${k}`,secCad:(k,r,d,ev)=>`Cadenza secondaria: <b>${k}</b> (${r}) — qui è il <b>${d}</b>${ev?' (la risoluzione è evitata)':''}.`,noSec:'Nessuna cadenza secondaria su questo accordo.',bar:'batt.',borrowedFrom:b=>`prestito dal minore parallelo (${b})`,
role:{ii:'Preparazione: il II di un II–V',v:'Dominante che risolve',vn:'Dominante che non risolve (evitata, d’inganno o turnaround)',bd:'Dominante backdoor (bVII7 → I)',bl:'Accordo di colore blues (I7 / IV7)',o:'Arrivo o altro accordo'},
weightAs:'Peso misurato come:',wDist:'Distanza dalla tonica finale',wPrep:'Quanti accordi lo preparano',structural:'più strutturale',ornamental:'più ornamentale',reduction:'Riduzione',skeleton:'scheletro',complete:'completo',playLevel:'▶ Suona questo livello',clearArrows:'Togli le frecce',
levelOf:(l,m,n)=>`Livello ${l} di ${m} · ${n} accordi`,lvlComplete:' (completo)',lvlFinal:' (solo la tonica finale)',clickGoal:'Clicca un accordo: le frecce mostrano la catena delle sue mete, fino alla tonica finale.',distP:(d,w)=>`distanza dalla tonica finale: <b>${d}</b> · accordi che lo preparano: <b>${w}</b>`,playChain:'Suona la catena delle mete',
refTonic:k=>`♪ Riferimento: tonica di ${k}`,refOnly:'È solo il punto di partenza — non fa parte della cadenza.',refShort:'solo riferimento — poi la cadenza',readAs:k=>` (letta come ${k})`,
nowPlaying:'In ascolto:',nothing:'Niente in riproduzione. Premi ▶ Ascolta su un esempio.',
setTitle:'Impostazioni',setMovable:'Do mobile: leggi in Do / La minore',setMovableP:'Riscrive le sigle come se ogni brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale.',setDeg:'Mostra i gradi nella tonalità del brano',setDegP:'Mostra anche il grado di ogni accordo rispetto alla tonica del brano (es. #IVm7b5 – VII7) sotto gli esempi e nelle formule.',setNota:'Grafia delle cadenze secondarie',setNotaP:'Usata nelle formule dell’antologia.',setLang:'Lingua',setTour:'Rivedi il tour guidato',on:'Sì',off:'No',
tour:[['Benvenuto in Jazz Changes','Scegli un livello in alto: <b>Principiante</b> (sei brevi lezioni), <b>Intermedio</b> (antologia di esempi e quiz) o <b>Esperto</b> (tutto il catalogo con tutti i filtri).'],['Ascoltare','<b>▶ Ascolta</b> suona la tonica del brano — segnalata da un <b>riquadro blu</b>, è solo il riferimento — e poi la cadenza. Il <b>lettore in basso</b> ferma o ripete; <kbd>Spazio</kbd> fa lo stesso.'],['Colori e brani interi','I colori indicano sempre la stessa funzione: <span style="color:var(--iiI);font-weight:600">viola = II</span>, <span style="color:var(--vI);font-weight:600">corallo = V</span>, <span style="color:var(--teal);font-weight:600">verde = tonalità di arrivo</span>. Il pulsante nero <b>♪ Esplora un brano intero</b> mostra uno qualsiasi dei 1.382 brani battuta per battuta.']],
next:'Avanti',skip:'Salta',finish:'Inizia'}};
if(window.JC_DEMO){TX.en.subtitle='Demo · 10 tunes';TX.it.subtitle='Demo · 10 brani'}
const tr=(k,...a)=>{const v=TX[LANG][k]!==undefined?TX[LANG][k]:TX.en[k];return typeof v=='function'?v(...a):v};
const fmt=n=>n.toLocaleString(LANG=='it'?'it-IT':'en-US');
const ML=m=>m=='m'?tr('minor'):tr('major');
function applyStatic(){document.documentElement.lang=LANG;$('settings').setAttribute('aria-label',tr('settings'));document.querySelectorAll('[data-t]').forEach(e=>{e.innerHTML=tr(e.dataset.t)});document.querySelectorAll('[data-tp]').forEach(e=>{e.placeholder=tr(e.dataset.tp);e.setAttribute('aria-label',tr(e.dataset.tp))})}

/* ================= keys and transposition ================= */
function pcOf(n){let p=PC[n[0]];for(const a of n.slice(1))p+=a=='#'?1:a=='b'?-1:0;return(p+12)%12}
const tgtOf=m=>m=='m'?9:0;
function shiftFor(tonic,mode){if(!transpose)return 0;let s=(tgtOf(mode)-tonic+12)%12;return s>6?s-12:s}
const pretty=s=>s.replace(/0(7?)$/,(m,a)=>'o'+a).replace(/0(7?)\//,(m,a)=>'o'+a+'/');
function spellT(pc,tonic,mode){const tg=tgtOf(mode),sh=shiftFor(tonic,mode);return SP[tg][((pc+sh-tg)%12+12)%12]}
function transSym(s,tonic,mode){s=pretty(s);if(!transpose)return s;const f=n=>spellT(pcOf(n),tonic,mode);return s.replace(/^([A-G][b#]?)/,m=>f(m)).replace(/\/([A-G][b#]?)$/,(x,m)=>'/'+f(m))}
const keyNameOf=(pc,mode)=>(mode=='m'?KMIN[pc]:KMAJ[pc]);
function realKey(tonic,mode){return keyNameOf(tonic,mode)+' '+ML(mode)}
function keyLabel(tonic,mode){const t=transpose?tgtOf(mode):tonic;return(mode=='m'?SP[9][(t-9+12)%12]:SP[0][t])+' '+ML(mode)}
const readAs=(t,m)=>transpose&&keyLabel(t,m)!=realKey(t,m)?keyLabel(t,m):'';
function transKey(k,tonic,mode){if(!k)return k;const[n,...r]=k.split(' ');const mo=/min/i.test(r.join(' '))?'m':'M';return(transpose?spellT(pcOf(n),tonic,mode):n)+' '+ML(mo)}
function transRel(rel,tonic,mode){if(!rel)return rel;return rel.replace(/of ([A-G][b#]?)$/,(x,n)=>tr('ofKey')+' '+(transpose?spellT(pcOf(n),tonic,mode):n))}
const tonicOf=r=>T[r.t][3],modeOf=r=>T[r.t][4],sym=(r,s)=>transSym(s,tonicOf(r),modeOf(r));
function inC(num){const m=num.match(/^([b#]?)(VII|VI|V|IV|III|II|I)(.*)$/);if(!m)return num;const pc=(RB[m[2]]+(m[1]=='#'?1:m[1]=='b'?-1:0)+12)%12;return SP[0][pc]+m[3]}

/* ================= audio and player ================= */
let ac,master,live=[],timers=[],playing=false,endT=null;
const NOW={label:'',seq:null,bass:false};
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.9;master.connect(c);c.connect(ac.destination)}if(ac.state=='suspended')ac.resume();return ac}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function chord(notes,t0,dur,v,step){if(v===true||v=='bass')notes=[notes[0],notes[0]+12];const arp=v=='arp';if(arp&&!step)step=Math.min(.22,dur/(notes.length+1));const a=audio(),t00=t0,rel0=Math.min(dur,2.2)+.6;notes.forEach((m,i)=>{const t0=arp?t00+i*step:t00,rel=arp?Math.max(.5,rel0-i*step):rel0;const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(i?2600:900,t0);f.frequency.exponentialRampToValueAtTime(i?900:400,t0+rel);const amp=i?.13:.22;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(amp,t0+.012);g.gain.exponentialRampToValueAtTime(amp*.35,t0+.35);g.gain.exponentialRampToValueAtTime(.0001,t0+rel);[['triangle',0],['sine',4]].forEach(([w,d])=>{const o=a.createOscillator();o.type=w;o.frequency.value=mtof(m);o.detune.value=d;o.connect(f);o.start(t0);o.stop(t0+rel+.05);live.push(o)});f.connect(g);g.connect(master)})}
function stopAll(){live.forEach(o=>{try{o.stop()}catch(e){}});live=[];timers.forEach(clearTimeout);timers=[];document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));hideTonic();playing=false;renderPlayer()}
const spb=()=>60/Number($('bpm').value);
/* reference tonic: plain triad (no jazz extensions); setting: chord, arpeggio or I–V–I */
let TONREF=store.get('jc-tonref','chord');
function triadI(t,mode){const b=40+((t-40)%12+12)%12;return[b,b+12,b+12+(mode=='m'?3:4),b+19]}
function triadV(t){const b=40+((t-40)%12+12)%12,vb=b-5>=36?b-5:b+7;return[vb,b+11,b+14,b+19]}
function tonicSeq(tonic,mode,box){const tn={tonic,mode,box};
  if(TONREF=='arp')return[{notes:triadI(tonic,mode),beats:4,arp:true,tonic:tn,gap:true}];
  if(TONREF=='ivi')return[{notes:triadI(tonic,mode),beats:2,tonic:tn},{notes:triadV(tonic),beats:2,tonic:tn},{notes:triadI(tonic,mode),beats:4,tonic:tn,gap:true}];
  return[{notes:triadI(tonic,mode),beats:4,tonic:tn,gap:true}]}
/* seq items: {notes,beats,el?,tonic?} */
function play(seq,bass,label){stopAll();if(!seq.length)return;NOW.seq=seq;NOW.bass=bass;if(label!==undefined)NOW.label=label;playing=true;renderPlayer();
  const a=audio(),s=spb();let t=a.currentTime+.08,acc=0;
  seq.forEach(it=>{const du=it.beats*s;chord(it.notes,t+acc,du,it.arp?'arp':bass,it.arp?s/2:0);const st=acc;
    timers.push(setTimeout(()=>{document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));if(it.el&&it.el.isConnected)it.el.classList.add('now');if(it.tonic)showTonic(it.tonic);else hideTonic()},(st+.08)*1000));
    timers.push(setTimeout(()=>{if(it.el)it.el.classList.remove('now');if(it.tonic)hideTonic()},(st+du+.05)*1000));
    acc+=du+(it.gap?s*.6:0)});
  timers.push(setTimeout(()=>{playing=false;renderPlayer()},(acc+.3)*1000))}
function renderPlayer(){$('p-now').innerHTML=NOW.label?`${tr('nowPlaying')} <b>${esc(NOW.label)}</b>`:esc(tr('nothing'));$('p-replay').disabled=!NOW.seq}
function showTonic(o){const ra=readAs(o.tonic,o.mode);const k=realKey(o.tonic,o.mode)+(ra?tr('readAs',ra):'');const tt=$('toast');tt.innerHTML=`<b>${esc(tr('refTonic',k))}</b><span>${esc(tr('refOnly'))}</span>`;tt.hidden=false;
  if(o.box&&o.box.isConnected){o.box.querySelectorAll('.reftone').forEach(e=>e.remove());const d=document.createElement('div');d.className='reftone';d.innerHTML=`<b>${esc(tr('tonic'))} · ${esc(k)}</b><span>${esc(tr('refShort'))}</span>`;o.box.appendChild(d)}}
function hideTonic(){$('toast').hidden=true;document.querySelectorAll('.reftone').forEach(e=>e.remove())}
$('p-stop').onclick=stopAll;$('p-replay').onclick=()=>{if(NOW.seq)play(NOW.seq,NOW.bass)};
$('bpm').oninput=e=>$('bpmo').textContent=e.target.value+' bpm';
/* keyboard context: what Space / T / R / arrows act on */
const CTX={replay:null,tonic:null,roots:null,arp:null,next:null,prev:null};
const setCtx=o=>Object.assign(CTX,{replay:null,tonic:null,roots:null,arp:null},o);
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,select,textarea'))return;
  if(e.key=='Escape'){if(!$('help').hidden){$('help').hidden=true;return}stopAll();if(TU.view=='structure')clearSel();return}
  if(!$('help').hidden)return;
  if(e.key==' '){e.preventDefault();if(playing)stopAll();else if(CTX.replay)CTX.replay();else if(NOW.seq)play(NOW.seq,NOW.bass)}
  else if(e.key=='t'||e.key=='T'){if(CTX.tonic)CTX.tonic()}
  else if(e.key=='r'||e.key=='R'){if(CTX.roots)CTX.roots()}
  else if(e.key=='a'||e.key=='A'){if(CTX.arp)CTX.arp()}
  else if(e.key=='ArrowRight'){if(CTX.next){e.preventDefault();CTX.next()}}
  else if(e.key=='ArrowLeft'){if(CTX.prev){e.preventDefault();CTX.prev()}}});

/* ================= help, about, settings, tour ================= */
const HELP={en:{
outcomes:['Outcomes of a cadence',`<ul><li><b>Resolved</b>: the V goes where it points (A7 → Dm).</li><li><b>Evaded</b>: the V goes somewhere else (A7 → Cm7).</li><li><b>Deceptive V→VI / V→bVI</b>: the V lands on the VI or bVI of its key (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: the V goes back to its II (Bbm7 – Eb7 – Bbm7): a prolongation, not a cadence.</li><li><b>II–V chain</b>: parallel II–Vs a step or half-step apart (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: at the end of the form, leading back to the top.</li></ul>`],
notations:['Four ways to write the cadence',`<p>Example: Em7b5 – A7 in Bb major, heading to D minor (the III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — the slash reads “of”.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classical</b> Roman numerals: iiø7/iii – V7/iii — lower case for minor and half-diminished chords.</li><li><b>Local key</b>: iii: iiø7 – V7 → i — first the target key, then the degrees inside it.</li></ul><p>“in C” gives the same chords as they would read in C (F#m7b5 – B7).</p>`],
colors:['Reading the whole tune',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">purple</span> II: preparation of a V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">coral</span> V7 that resolves (also tritone subs and diminished chords acting as V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">dashed</span> V7 that does not resolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">pink</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grey</span> arrival and other chords</li></ul><p><b>Under each chord</b> you can show: the degree in the tune's key (#IVm7b5), the Berklee label (IIm7(b5)/III), or the target key (green line: D minor (III of Bb): II).</p><p>The <b>key map</b> above the grid summarises the keys the tune visits; click a segment to jump there.</p>`],
weight:['How heavy is a chord?',`<p>In the expert tree every chord <b>points</b> to another chord: the one it prepares or prolongs. Following the arrows you always reach the final tonic. Example in C major:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distance to the final tonic</b>: how many steps to the last Cmaj7. A7 is 3 steps away (surface), G7 is 1 step (structural).</li><li><b>How many chords prepare it</b>: G7 is prepared by Dm7, which is prepared by A7: 2. A7: 0.</li></ul><p>The first Cmaj7 is only 1 step from the end (it prolongs the final tonic) but nothing prepares it. Dark = heavy, light = ornamental.</p><p><b>Reduction</b>: the slider removes the lightest chords first; each removed chord lends its time to the chord it points to. Click a chord to see its goals; <kbd>Esc</kbd> clears the arrows.</p>`]},
it:{
outcomes:['Esiti di una cadenza',`<ul><li><b>Risolta</b>: il V va dove punta (A7 → Dm).</li><li><b>Evitata</b>: il V va altrove (A7 → Cm7).</li><li><b>Inganno V→VI / V→bVI</b>: il V arriva sul VI o sul bVI della sua tonalità (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: il V torna sul suo II (Bbm7 – Eb7 – Bbm7): è un prolungamento, non una cadenza.</li><li><b>Catena di II–V</b>: II–V paralleli a distanza di tono o semitono (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: alla fine della forma, per tornare all’inizio.</li></ul>`],
notations:['Quattro modi di scrivere la cadenza',`<p>Esempio: Em7b5 – A7 in Sib maggiore, verso Re minore (il III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — la barra si legge “del”.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classica</b> (numeri romani): iiø7/iii – V7/iii — minuscole per gli accordi minori e semidiminuiti.</li><li><b>Tonalità locale</b>: iii: iiø7 – V7 → i — prima la tonalità di arrivo, poi i gradi al suo interno.</li></ul><p>“in Do” dà gli stessi accordi come si leggerebbero in Do (F#m7b5 – B7).</p>`],
colors:['Leggere il brano intero',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">viola</span> II: preparazione di un V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">corallo</span> V7 che risolve (anche sostituti di tritono e diminuiti con funzione di V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">tratteggio</span> V7 che non risolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">rosa</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grigio</span> arrivi e altri accordi</li></ul><p><b>Sotto ogni accordo</b> puoi mostrare: il grado nella tonalità del brano (#IVm7b5), l’etichetta Berklee (IIm7(b5)/III) o la tonalità di arrivo (linea verde: Re minore (III di Bb): II).</p><p>La <b>mappa delle tonalità</b> sopra la griglia riassume le tonalità visitate; clicca un segmento per andarci.</p>`],
weight:['Quanto pesa un accordo?',`<p>Nell’albero degli esperti ogni accordo <b>punta</b> a un altro: quello che prepara o prolunga. Seguendo le frecce si arriva sempre alla tonica finale. Esempio in Do maggiore:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distanza dalla tonica finale</b>: quanti passi fino all’ultimo Cmaj7. A7 è a 3 passi (superficie), G7 a 1 passo (strutturale).</li><li><b>Quanti accordi lo preparano</b>: G7 è preparato da Dm7, che è preparato da A7: 2. A7: 0.</li></ul><p>Il primo Cmaj7 è a 1 solo passo dalla fine (prolunga la tonica finale) ma nessuno lo prepara. Scuro = pesante, chiaro = ornamentale.</p><p><b>Riduzione</b>: il cursore toglie per primi gli accordi più leggeri; ogni accordo tolto cede il suo tempo a quello verso cui punta. Clicca un accordo per vedere le sue mete; <kbd>Esc</kbd> toglie le frecce.</p>`]}};
const REFS=`<ul class="refs">
<li>Harasim, D., Finkensiep, C., Ericson, P., O'Donnell, T. J., &amp; Rohrmeier, M. (2020). The Jazz Harmony Treebank. <i>Proceedings of the 21st International Society for Music Information Retrieval Conference (ISMIR)</i>, 207–215. <a href="https://doi.org/10.5281/zenodo.4245406" target="_blank" rel="noopener">doi:10.5281/zenodo.4245406</a></li>
<li>Rohrmeier, M. (2020). The syntax of jazz harmony: Diatonic tonality, phrase structure, and form. <i>Music Theory and Analysis</i>, 7(1), 1–62. <a href="https://doi.org/10.11116/MTA.7.1.1" target="_blank" rel="noopener">doi:10.11116/MTA.7.1.1</a></li>
<li>Cecchetti, G., Herff, S. A., Finkensiep, C., Harasim, D., &amp; Rohrmeier, M. A. (2023). Hearing functional harmony in jazz: A perceptual study of music-theoretical accounts of extended tonality. <i>Musicae Scientiae</i>, 27(3). <a href="https://doi.org/10.1177/10298649221122245" target="_blank" rel="noopener">doi:10.1177/10298649221122245</a></li>
<li>Rohrmeier, M. (2011). Towards a generative syntax of tonal harmony. <i>Journal of Mathematics and Music</i>. <a href="https://doi.org/10.1080/17459737.2011.573676" target="_blank" rel="noopener">doi:10.1080/17459737.2011.573676</a></li>
<li>Shanahan, D., Broze, Y., &amp; Rodgers, R. (2012). A diachronic analysis of harmonic schemata in jazz. <i>Proceedings of the 12th ICMPC and 8th ESCOM</i>, 909–917.</li>
<li>Mulholland, J., &amp; Hojnacki, T. (2013). <i>The Berklee Book of Jazz Harmony</i>. Berklee Press.</li>
<li>Levine, M. (1995). <i>The Jazz Theory Book</i>. Sher Music.</li>
<li>Lerdahl, F., &amp; Jackendoff, R. (1983). <i>A Generative Theory of Tonal Music</i>. MIT Press.</li></ul>`;
const TOOLS=`<ul class="refs"><li><a href="https://www.irealpro.com/main-playlists" target="_blank" rel="noopener">iReal Pro playlists</a> · iReal Pro corpus on <a href="https://zenodo.org/record/3546040" target="_blank" rel="noopener">Zenodo</a> (Shanahan et al.)</li><li><a href="https://github.com/DCMLab/JazzHarmonyTreebank" target="_blank" rel="noopener">Jazz Harmony Treebank</a> (DCML, EPFL) — CC BY-NC-SA 4.0</li><li><a href="https://www.hooktheory.com" target="_blank" rel="noopener">Hooktheory</a></li><li><a href="https://umsl.edu/~owsleydc/tune_rank.htm" target="_blank" rel="noopener">Frequency of tunes recorded in jazz</a> (Tom Lord discography, UMSL)</li><li><a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API" target="_blank" rel="noopener">Web Audio API</a> · <a href="https://fonts.google.com/specimen/Source+Serif+4" target="_blank" rel="noopener">Source Serif 4</a> · <a href="https://fonts.google.com/specimen/Inter" target="_blank" rel="noopener">Inter</a> · <a href="https://pages.github.com" target="_blank" rel="noopener">GitHub Pages</a> · Python · Claude (Anthropic)</li></ul>`;
const ABOUT={en:['About Jazz Changes',`<p>Jazz Changes is an ear-training and harmony tool built on the chord changes of 1,382 jazz standards. It finds the cadences in each tune, labels their function, and lets you hear them in context.</p><h4>How it works</h4><ol>
<li><b>Data.</b> Chord changes from the iReal Pro community playlists (JazzStandards JSON). Missing keys come from the Jazz Harmony Treebank (199 tunes) or are estimated (34 tunes, marked “key estimated”).</li>
<li><b>Representation.</b> As in the Hooktheory dataset (root pitch class, intervals, inversion, onset and duration in beats, key as tonic plus scale), extended with a base quality kept apart from the tensions, the written bass and the section.</li>
<li><b>Analysis rules.</b> II–V and II–V–I; primary and secondary dominants; tritone substitutes; backdoor; diminished chords as rootless dominants; bVI → V; plagal cadences and the blues IV7; the 12-bar blues; deceptive and evaded cadences; vamps; chains of parallel II–Vs; turnarounds; modal interchange.</li>
<li><b>Two levels.</b> Degree in the tune's key, and function in the key the cadence is heading to, in Berklee secondary-dominant notation. Movable do rewrites the symbols in C / A minor without changing the sound.</li>
<li><b>Validation.</b> About 90% of the relations found are confirmed by the 150 expert trees of the Jazz Harmony Treebank.</li>
<li><b>Structure.</b> Rohrmeier's generative syntax: every chord prepares or prolongs another. From the trees come chord weight, reduction and chains of goals. Whether listeners hear these relations was tested by Cecchetti et al. (2023).</li>
<li><b>Popularity.</b> ★★★★★ and ★★★★ from the number of recordings in the Tom Lord discography plus a curated list; ★★★ to ★ estimated from the composer.</li>
<li><b>Sound.</b> Synthesised in the browser with voice-led voicings; “Roots” plays only the bass line, the arpeggio button plays each chord note by note; the reference tonic is a plain triad.</li></ol>
<h4>Limits</h4><p>The analysis is automatic and meant as a starting point for discussion. Some keys are estimated; the expert trees use simplified chord symbols; melodies are not included.</p><h4>References</h4>${REFS}<h4>Data and tools</h4>${TOOLS}<p class="note">For educational, non-commercial use.</p>`],
it:['Informazioni su Jazz Changes',`<p>Jazz Changes è uno strumento di ear training e armonia costruito sulle sigle di 1.382 standard jazz. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.</p><h4>Come funziona</h4><ol>
<li><b>Dati.</b> Sigle dalle playlist della comunità di iReal Pro (JSON JazzStandards). Le tonalità mancanti vengono dal Jazz Harmony Treebank (199 brani) o sono stimate (34 brani, segnati “tonalità stimata”).</li>
<li><b>Rappresentazione.</b> Come nel dataset Hooktheory (fondamentale come classe di altezza, intervalli, rivolto, inizio e durata in tempi, tonalità come tonica più scala), con in più la qualità di base separata dalle tensioni, il basso scritto e la sezione.</li>
<li><b>Regole di analisi.</b> II–V e II–V–I; dominanti primarie e secondarie; sostituti di tritono; backdoor; diminuiti come dominanti senza fondamentale; bVI → V; cadenze plagali e IV7 del blues; blues di 12 battute; cadenze d’inganno ed evitate; vamp; catene di II–V paralleli; turnaround; interscambio modale.</li>
<li><b>Due livelli.</b> Grado nella tonalità del brano e funzione nella tonalità verso cui va la cadenza, in grafia Berklee. Il do mobile riscrive le sigle in Do / La minore senza cambiare il suono.</li>
<li><b>Verifica.</b> Circa il 90% delle relazioni trovate è confermato dai 150 alberi degli esperti del Jazz Harmony Treebank.</li>
<li><b>Struttura.</b> Sintassi generativa di Rohrmeier: ogni accordo prepara o prolunga un altro. Dagli alberi derivano peso degli accordi, riduzione e catene di mete. Se gli ascoltatori percepiscano queste relazioni è stato verificato da Cecchetti et al. (2023).</li>
<li><b>Notorietà.</b> ★★★★★ e ★★★★ dal numero di incisioni nella discografia di Tom Lord più un elenco curato; da ★★★ a ★ stimate in base al compositore.</li>
<li><b>Suono.</b> Sintetizzato nel browser con voicing a condotta delle voci; “Bassi” suona solo la linea di basso, il pulsante arpeggio suona ogni accordo nota per nota; la tonica di riferimento è una semplice triade.</li></ol>
<h4>Limiti</h4><p>L’analisi è automatica e va intesa come punto di partenza per la discussione. Alcune tonalità sono stimate; gli alberi usano sigle semplificate; le melodie non sono incluse.</p><h4>Bibliografia</h4>${REFS}<h4>Dati e strumenti</h4>${TOOLS}<p class="note">Per uso didattico, non commerciale.</p>`]};
function openModal(title,html,wide){$('help-t').textContent=title;$('help-b').innerHTML=html;$('help').classList.toggle('wide',!!wide);$('help').hidden=false;$('help').scrollTop=0;$('help-x').focus()}
function openHelp(k){const h=HELP[LANG][k]||HELP.en[k];if(h)openModal(h[0],h[1])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(b){e.preventDefault();e.stopPropagation();openHelp(b.dataset.help)}});
$('help-x').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target.id=='help')$('help').hidden=true};
$('about').onclick=()=>openModal(ABOUT[LANG][0],ABOUT[LANG][1],true);
const NOTAS=[['berklee','Berklee: IIm7(b5)/III – V7/III'],['jazz','Jazz: IIm7b5 – V7 of IIIm'],['classical','Classical: iiø7/iii – V7/iii'],['local','Local key: iii: iiø7 – V7 → i']];
function openSettings(){const seg=(id,v)=>`<span class="seg"><button data-set="${id}" data-v="1" class="${v?'on':''}">${tr('on')}</button><button data-set="${id}" data-v="0" class="${v?'':'on'}">${tr('off')}</button></span>`;
  openModal(tr('setTitle'),`<div class="setrow"><b>${tr('setMovable')}</b>${seg('trans',transpose)}<p>${tr('setMovableP')}</p></div>
  <div class="setrow"><b>${tr('setTon')}</b><span class="seg">${[['chord','tonChord'],['arp','tonArp'],['ivi','tonIVI']].map(([k,l])=>`<button data-set="tonref" data-v="${k}" class="${TONREF==k?'on':''}">${tr(l)}</button>`).join('')}</span><p>${tr('setTonP')}</p><button class="ghost" id="s-tonplay">▶ ${tr('tonic')}</button></div>
  <div class="setrow"><b>${tr('setDeg')}</b>${seg('deg',SHOWDEG)}<p>${tr('setDegP')}</p></div>
  <div class="setrow"><b>${tr('setNota')} <button class="q" data-help="notations" aria-label="?">?</button></b><select id="s-nota" style="width:auto">${NOTAS.map(([k,l])=>`<option value="${k}"${k==NOTA?' selected':''}>${esc(l)}</option>`).join('')}</select><p>${tr('setNotaP')}</p></div>
  <div class="setrow"><b>${tr('setLang')}</b><span class="seg"><button data-set="lang" data-v="en" class="${LANG=='en'?'on':''}">English</button><button data-set="lang" data-v="it" class="${LANG=='it'?'on':''}">Italiano</button></span></div>
  <div class="setrow"><button id="s-tour">${tr('setTour')}</button></div>`);
  $('help-b').onclick=e=>{const b=e.target.closest('[data-set]');if(b){const k=b.dataset.set,v=b.dataset.v;
      if(k=='trans'){transpose=v=='1';store.set('jc-trans',v)}else if(k=='deg'){SHOWDEG=v=='1';store.set('jc-deg',v)}else if(k=='lang'){LANG=v;store.set('jc-lang',v);applyStatic()}else if(k=='tonref'){TONREF=v;store.set('jc-tonref',v);openSettings();play(tonicSeq(0,'M',null),'',tr('tonic'));return}
      stopAll();refreshAll();openSettings();return}
    if(e.target.id=='s-tonplay'){play(tonicSeq(0,'M',null),'',tr('tonic'));return}
    if(e.target.id=='s-tour'){$('help').hidden=true;tour(0)}};
  $('s-nota').onchange=e=>{NOTA=e.target.value;store.set('jc-nota',NOTA);refreshAll()}}
$('settings').onclick=openSettings;
function tour(i){const st=tr('tour');if(i>=st.length){store.set('jc-tour','1');$('help').hidden=true;return}
  openModal(st[i][0],`<p>${st[i][1]}</p><p class="note">${i+1} / ${st.length}</p><div class="acts" style="justify-content:flex-end;margin-top:12px"><button class="ghost" id="tour-skip">${tr('skip')}</button><button class="main" id="tour-next">${i==st.length-1?tr('finish'):tr('next')}</button></div>`);
  $('tour-next').onclick=()=>tour(i+1);$('tour-skip').onclick=()=>tour(99)}

/* ================= example cards ================= */
const catShape=r=>tr('shape')[r.sh]||r.sh;
function cadSentence(r){const t=tonicOf(r),mo=modeOf(r);if(r.k=='i')return tr('interch',r.bo);
  if(r.g=='I')return tr('cadHome',catShape(r),esc(keyLabel(t,mo)));
  const pc=(t+DEG.indexOf(r.g))%12,mn=r.m=='m';const nm=(transpose?spellT(pc,t,mo):keyNameOf(pc,mn?'m':'M'))+' '+ML(mn?'m':'M');const home=keyLabel(t,mo).split(' ')[0];
  return tr('cadTo',catShape(r),esc(nm),esc(r.g+' '+tr('ofKey')+' '+home))}
const barsTxt=r=>r.e&&r.e>r.b?r.b+'–'+r.e:r.b;
function bkLabel(r,j){const l=r.l.split('|')[j],n=r.n.split('|')[j];if(r.k!='c')return l?[l,'f-bo']:['',''];if(!l)return['',''];const q=n.replace(/^[b#]?[IV]+/,'');const sl=r.g=='I'?'':'/'+r.g;
  if(l=='II')return['II'+q.replace(/^m7b5$/,'m7(b5)')+sl,'f-ii'];if(l=='V')return['V'+q+sl,'f-v'];if(l=='subV')return['subV'+q+sl,'f-v'];if(l=='viio7')return['VIIo7'+sl,'f-v'];return[n,'f-i']}
const CLEF='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M3.5 8a4.2 4.2 0 1 1 8.4-.3c0 4.8-3.9 8.4-8.6 10.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="5" cy="8.1" r="2" fill="currentColor"/><circle cx="15.6" cy="5.6" r="1.25" fill="currentColor"/><circle cx="15.6" cy="10.2" r="1.25" fill="currentColor"/></svg>';
const ARP='<svg viewBox="0 0 22 20" width="19" height="17" aria-hidden="true"><path d="M5.6 15V7.4L19.6 2.6V10.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.6 7.4L19.6 2.6" stroke="currentColor" stroke-width="3"/><path d="M12.6 12.7V5" stroke="currentColor" stroke-width="1.5"/><ellipse cx="3.9" cy="15.4" rx="2.2" ry="1.6" transform="rotate(-20 3.9 15.4)" fill="currentColor"/><ellipse cx="10.9" cy="13.1" rx="2.2" ry="1.6" transform="rotate(-20 10.9 13.1)" fill="currentColor"/><ellipse cx="17.9" cy="10.8" rx="2.2" ry="1.6" transform="rotate(-20 17.9 10.8)" fill="currentColor"/></svg>';
const arpBtn=(attr,on)=>`<button class="ico arpb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('arpTip'))}" aria-label="${esc(tr('arp'))}">${ARP}</button>`;
const vBtns=(mk,v)=>rootsBtn(mk('bass'),v=='bass')+arpBtn(mk('arp'),v=='arp');
const nextV=(v,k)=>v==k?'':k;
function showV(box,v){box.querySelectorAll('.rootsb,.arpb').forEach(b=>{const on=b.classList.contains('rootsb')?v=='bass':v=='arp';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const rootsBtn=(attr,on)=>`<button class="ico rootsb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('rootsTip'))}" aria-label="${esc(tr('roots'))}">${CLEF}</button>`;
function card(r,idx){const cs=r.c.split('|'),ns=r.n.split('|'),t=T[r.t],ra=readAs(tonicOf(r),modeOf(r));
  const meta=[realKey(tonicOf(r),modeOf(r))+(ra?' · '+tr('readIn')+' '+ra:''),t[2],r.s?tr('section')+' '+r.s:'',t[7]==2?tr('keyEst'):''].filter(Boolean).join(' · ');
  const out=r.k=='c'?' · '+tr('out')[r.o]:'';
  return `<article class="card" data-i="${idx}"><div class="hd"><button class="tt" data-open="${r.t}" data-bar="${r.b}" title="${esc(tr('openTune')+' — '+meta)}">${esc(t[0])}</button><span class="fame" aria-label="${t[6]}/5">${stars(t[6])}</span>
  <p class="sent">${cadSentence(r)}${esc(out)} · ${esc(tr('bars'))} ${barsTxt(r)}${ra?' · '+esc(tr('origKey',realKey(tonicOf(r),modeOf(r)))):''}</p></div>
  <div class="staff">${cs.map((c,j)=>{const cx=r.a&&j==cs.length-1;const[bl,cl]=cx?[tr('goesHere'),'f-ctx']:bkLabel(r,j);return `<div class="ms${cx?' ctx':''}" data-j="${j}"><div class="sym">${esc(sym(r,c))}</div>${SHOWDEG?`<div class="num">${esc(ns[j])}</div>`:''}<div class="loc ${cl}">${esc(bl)}</div></div>`}).join('')}</div>
  <div class="acts"><button class="main listen" data-a="both">${tr('listen')}</button><button data-a="cad">${tr('cadOnly')}</button><button class="ghost" data-a="tonic">${tr('tonic')}</button>${vBtns(k=>`data-a="${k}"`,'')}</div></article>`}
function cadSeq(r,el,onlyIIV){const ls=r.l.split('|'),ms=el?el.querySelectorAll('.ms'):[];const out=[];r.v.forEach((v,j)=>{if(onlyIIV&&!['II','V','subV','viio7'].includes(ls[j]))return;out.push({notes:v,beats:r.d[j],el:ms[j]})});return out}
const recLabel=r=>T[r.t][0]+', '+tr('bars')+' '+barsTxt(r);
function cardAct(c,r,a){const bass=c.dataset.v||'';const tn=tonicSeq(tonicOf(r),modeOf(r),c);
  if(a=='bass'||a=='arp'){c.dataset.v=nextV(bass,a);showV(c,c.dataset.v);return}
  if(a=='tonic')play(tn,bass,recLabel(r)+' — '+tr('tonic'));else if(a=='cad')play(cadSeq(r,c),bass,recLabel(r));else play([...tn,...cadSeq(r,c)],bass,recLabel(r))}
function cardClick(e,getR,nav){const c=e.target.closest('.card');if(!c)return;const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open,+o.dataset.bar);return}
  const r=getR(c);setCtx(Object.assign({replay:()=>cardAct(c,r,'both'),tonic:()=>cardAct(c,r,'tonic'),roots:()=>cardAct(c,r,'bass'),arp:()=>cardAct(c,r,'arp')},nav||{}));
  const b=e.target.closest('[data-a]');if(b){cardAct(c,r,b.dataset.a);return}
  const m=e.target.closest('.ms');if(m){stopAll();chord(r.v[m.dataset.j],audio().currentTime+.02,1.6,c.dataset.v||'')}}
const famous=(ids,min)=>{const s=ids.filter(i=>T[R[i].t][6]>=min);return s.length?s:ids};
function spread(ids){const o=ids.slice().sort((a,b)=>(T[R[b].t][6]-T[R[a].t][6])||((a*7919)%101-(b*7919)%101));const seen=new Set(),res=[],rest=[];for(const i of o){if(seen.has(R[i].t))rest.push(i);else{seen.add(R[i].t);res.push(i)}}return res.concat(rest)}
const arrival=r=>{const n=r.n.split('|');return n[n.length-1]};
function outcomeOf(r){if(r.k=='i'){const n=r.n.split('|');return tr('borrowedOut',n.length>2?n[0]:'',n[2]||'')}return tr('outLong',r.o,arrival(r))}

/* ================= quiz engine (stats, review of mistakes) ================= */
function makeQuiz(root,cfg){const Q={cur:null,ans:null,mans:null,done:false,ok:0,n:0,bass:'',stats:{},wrong:[],review:false};
  root.innerHTML=`<div class="acts" style="margin:12px 0"><button class="main" data-q="new"></button><button data-q="tonic"></button><button data-q="iiv"></button><button data-q="all"></button>${vBtns(k=>`data-q="${k}"`,'')}<button class="ghost" data-q="rev" hidden></button></div><div class="qb" style="position:relative;min-height:60px;border-radius:12px"></div><p style="margin:10px 0 0"><span class="qsl"></span> <span class="score">0 / 0</span></p><div class="qst"></div>`;
  const qb=root.querySelector('.qb');
  const labels=()=>{root.querySelector('[data-q="new"]').textContent=tr('newQ');root.querySelector('[data-q="tonic"]').textContent=tr('replayTonic');root.querySelector('[data-q="iiv"]').textContent=tr('replayIIV');root.querySelector('[data-q="all"]').textContent=tr('replayAll');root.querySelector('.qsl').textContent=tr('score');const rv=root.querySelector('[data-q="rev"]');rv.hidden=!Q.wrong.length;rv.textContent=tr('review',Q.wrong.length);if(!Q.cur)qb.innerHTML=`<p class="note">${esc(tr('pressNew'))}</p>`};
  const qlabel=()=>tr('quiz');
  const playQ=w=>{const r=Q.cur;if(!r)return;setCtx({replay:()=>playQ('all'),tonic:()=>playQ('tonic'),roots:()=>toggleB('bass'),arp:()=>toggleB('arp')});const tn=tonicSeq(tonicOf(r),modeOf(r),qb);if(w=='tonic')play(tn,Q.bass,qlabel());else if(w=='iiv')play(cadSeq(r,null,true),Q.bass,qlabel());else play([...tn,...cadSeq(r,null)],Q.bass,qlabel())};
  const toggleB=k=>{Q.bass=nextV(Q.bass,k);showV(root.querySelector('.acts'),Q.bass)};
  const optLabel=k=>{const o=cfg.options(Q.cur).find(x=>x[0]==k);return o?o[1]:k};
  function statsHtml(){const ks=Object.keys(Q.stats);if(!ks.length)return'';return `<table class="stats"><tr><td colspan="2" class="note">${esc(tr('byCat'))}</td></tr>${ks.map(k=>`<tr><td>${esc(Q.stats[k].l)}</td><td>${Q.stats[k].ok} / ${Q.stats[k].n}</td></tr>`).join('')}</table>`}
  function show(){const r=Q.cur;const opts=cfg.options(r);const askM=cfg.askMode&&cfg.askMode();const ans=cfg.answer(r);
    let h=(Q.review?`<p class="note">${esc(tr('reviewing'))}</p>`:'')+(cfg.words?`<p class="note" style="margin:0">${esc(tr('quizOpts'))}</p>`:'')+`<div class="qopts${cfg.words?' words':''}">${opts.map(([k,l])=>`<button data-qd="${esc(k)}" class="${Q.done?(k==ans?'ok':k==Q.ans?'no':''):(k==Q.ans?'on':'')}">${esc(l)}</button>`).join('')}</div>`;
    if(askM)h+=`<div class="qopts words">${['M','m'].map(m=>`<button data-qm="${m}" class="${Q.done?(m==r.m?'ok':m==Q.mans?'no':''):(m==Q.mans?'on':'')}">${ML(m)}</button>`).join('')}</div>`;
    if(!Q.done)h+=`<div class="acts"><button class="main" data-q="check">${tr('check')}</button></div><p class="note qerr" style="color:var(--red)"></p>`;
    else h+=`<div class="verdict ${Q.lastOk?'ok':'no'}">${esc(Q.lastOk?tr('correct'):tr('notQuite'))}<span>${tr('itWas',cadSentence(r),esc(outcomeOf(r)))}</span></div>`+card(r,R.indexOf(r));
    qb.innerHTML=h;root.querySelector('.qst').innerHTML=statsHtml()}
  root.addEventListener('click',e=>{const q=e.target.closest('[data-q]');
    if(q){const a=q.dataset.q;if(a=='bass'||a=='arp'){toggleB(a);return}
      if(a=='new'||a=='rev'){Q.review=a=='rev'||(Q.review&&Q.wrong.length>0&&a!='new');const pool=Q.review?Q.wrong.slice():cfg.pool();if(!pool.length){qb.innerHTML=`<p class="note">${esc(tr('noQ'))}</p>`;Q.review=false;return}
        Q.cur=R[pool[Math.floor(Math.random()*pool.length)]];Q.ans=Q.mans=null;Q.done=false;show();playQ('all')}
      else if(a=='check'){const askM=cfg.askMode&&cfg.askMode();if(!Q.ans||(askM&&!Q.mans)){qb.querySelector('.qerr').textContent=Q.ans?tr('chooseMode'):tr('chooseAns');return}
        const ans=cfg.answer(Q.cur);Q.lastOk=Q.ans==ans&&(!askM||Q.mans==Q.cur.m);Q.n++;if(Q.lastOk)Q.ok++;Q.done=true;
        const st=Q.stats[ans]||(Q.stats[ans]={l:optLabel(ans),ok:0,n:0});st.n++;if(Q.lastOk)st.ok++;
        const idx=R.indexOf(Q.cur);if(Q.lastOk)Q.wrong=Q.wrong.filter(i=>i!==idx);else if(!Q.wrong.includes(idx))Q.wrong.push(idx);if(!Q.wrong.length)Q.review=false;
        root.querySelector('.score').textContent=Q.ok+' / '+Q.n;labels();show();cfg.onAnswer&&cfg.onAnswer(Q.lastOk)}
      else playQ(a);return}
    if(Q.done){cardClick(e,()=>Q.cur);return}
    const d=e.target.closest('[data-qd]'),m=e.target.closest('[data-qm]');if(d){Q.ans=d.dataset.qd;show()}if(m){Q.mans=m.dataset.qm;show()}});
  labels();
  return{refresh:()=>{labels();if(Q.cur)show()},reset:()=>{Object.assign(Q,{cur:null,ans:null,mans:null,done:false,ok:0,n:0,stats:{},wrong:[],review:false});root.querySelector('.score').textContent='0 / 0';root.querySelector('.qst').innerHTML='';labels()}}}
const degOptions=(pool,r)=>{const cnt={};pool.forEach(i=>cnt[R[i].g]=(cnt[R[i].g]||0)+1);let o=DEG.filter(d=>cnt[d]).sort((a,b)=>cnt[b]-cnt[a]).slice(0,8);if(!o.includes(r.g))o[o.length?o.length-1:0]=r.g;return DEG.filter(d=>o.includes(d)).map(d=>[d,d])};

/* ================= beginner: lessons ================= */
const TILES=[['t1',r=>r.sh=='II-V-I'&&r.g=='I'&&r.o=='risolta'],['t2',r=>r.sh=='II-V-I'&&r.g=='II'&&r.m=='m'],['t3',r=>r.sh=='II-V-I'&&r.g=='IV'&&r.m=='M'],['t4',r=>r.sh=='II-V-I'&&r.g=='VI'&&r.m=='m'],['t5',r=>(r.sh=='subV-I'||r.sh=='II-subV-I')&&r.g=='I'],['t6',r=>r.sh=='II-V'&&r.o=='evitata']];
const B={L:0,page:0,pools:{},done:new Set(store.get('jc-lessons','').split(',').filter(Boolean)),lq:{ok:0,n:0}};let bQuiz,LES=[];
function initBeginner(){TILES.forEach(([id,f])=>{B.pools[id]=spread(famous(R.map((r,i)=>i).filter(i=>R[i].k=='c'&&f(R[i])),4))});LES=TILES.map((t,i)=>i).filter(i=>B.pools[TILES[i][0]].length);
  $('b-steps').onclick=e=>{const s=e.target.closest('[data-l]');if(!s)return;goLesson(+s.dataset.l)};
  $('b-more').onclick=()=>bPage(1);$('b-prev').onclick=()=>bPage(-1);
  $('b-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>bPage(1),prev:()=>bPage(-1)});
  $('b-lesson').onclick=e=>{if(e.target.id=='b-next'){const k=LES.indexOf(B.L);if(k<LES.length-1)goLesson(LES[k+1])}};
  goLesson(LES[0]||0)}
function bPage(d){const n=B.pools[TILES[B.L][0]].length;const pages=Math.ceil(n/3);B.page=((B.page+d)%pages+pages)%pages;stopAll();renderBex();setCtx({next:()=>bPage(1),prev:()=>bPage(-1)})}
function goLesson(L){B.L=L;B.page=0;B.lq={ok:0,n:0};stopAll();renderB();
  const k=LES.indexOf(L),opts=LES.slice(0,Math.max(k+1,2)).map(i=>TILES[i][0]);const pool=[...new Set(opts.flatMap(id=>B.pools[id]))];
  bQuiz=makeQuiz($('b-quiz'),{words:true,pool:()=>pool,answer:r=>TILES.find(t=>t[1](r))[0],options:()=>opts.map(id=>[id,tr('lessons')[TILES.findIndex(t=>t[0]==id)][0]]),
    onAnswer:ok=>{B.lq.n++;if(ok)B.lq.ok++;if(B.lq.ok>=4&&!B.done.has(String(L))){B.done.add(String(L));store.set('jc-lessons',[...B.done].join(','));renderB()}else renderBhint()}});
  setCtx({next:()=>bPage(1),prev:()=>bPage(-1)})}
function renderBhint(){$('b-qhint').textContent=B.done.has(String(B.L))?tr('lessonDone'):tr('lessonProg',B.lq.ok,B.lq.n)}
function renderB(){if(!R.length||!LES.length)return;const ls=tr('lessons');
  $('b-steps').innerHTML=LES.map((i,k)=>`<button class="step${i==B.L?' on':''}${B.done.has(String(i))?' done':''}" data-l="${i}">${k+1}. ${esc(ls[i][0])}${B.done.has(String(i))?' ✓':''}</button>`).join('');
  const k=LES.indexOf(B.L);
  $('b-lesson').innerHTML=`<h2>${esc(tr('lesson'))} ${k+1}: ${esc(ls[B.L][0])}</h2><p class="lesson-intro">${esc(ls[B.L][1])}</p>${B.done.has(String(B.L))&&k<LES.length-1?`<p style="margin:10px 0 0"><button class="main" id="b-next">${esc(tr('nextLesson'))}</button></p>`:''}`;
  renderBex();renderBhint();if(bQuiz)bQuiz.refresh()}
function renderBex(){const ids=B.pools[TILES[B.L][0]].slice(B.page*3,B.page*3+3);$('b-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${B.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('');
  const n=B.pools[TILES[B.L][0]].length;$('b-more').hidden=n<=3;$('b-prev').hidden=n<=3}

/* ================= notation of secondary cadences + anthology ================= */
const low=g=>g.replace(/[IV]+/,x=>x.toLowerCase());
const MINQ=q=>/^(m(?!aj)|ø|o)/.test(q);
const clsQ=q=>q.replace(/^m7b5$/,'ø7').replace(/^mMaj7$/,'(maj7)').replace(/^m(?!aj)/,'').replace(/^o7$/,'°7').replace(/^o$/,'°');
function targetKeyCad(ids){const rs=ids.map(i=>R[i]).filter(r=>r.k=='c');if(!rs.length)return'';const r=rs[0],g=r.g;const minor=rs.filter(x=>x.m=='m').length*2>rs.length;
  const ch=[];r.n.split('|').forEach((n,j)=>{const l=r.l.split('|')[j];if(!['II','V','subV','viio7'].includes(l))return;ch.push([l,n.replace(/^[b#]?[IV]+/,'')])});if(!ch.length)return'';
  const tJ=g+(minor&&g!='I'?'m':''),tC=minor?low(g):g,tonic=minor?'i':'I';
  const jz=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q;const bk=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q.replace(/^m7b5$/,'m7(b5)');
  const cl=([l,q])=>l=='viio7'?'vii°7':l=='subV'?'bII'+q:(MINQ(q)?l.toLowerCase():l)+clsQ(q);
  if(g=='I'){const tj=minor?'Im':'I';return NOTA=='jazz'?ch.map(jz).join(' – ')+' → '+tj:NOTA=='berklee'?ch.map(bk).join(' – ')+' → '+tj:NOTA=='classical'?ch.map(cl).join(' – ')+' → '+tonic:tonic+': '+ch.map(cl).join(' – ')+' → '+tonic}
  return NOTA=='jazz'?ch.map(jz).join(' – ')+' of '+tJ:NOTA=='berklee'?ch.map(c=>bk(c)+'/'+g).join(' – '):NOTA=='classical'?ch.map(c=>cl(c)+'/'+tC).join(' – '):tC+': '+ch.map(cl).join(' – ')+' → '+tonic}
let FORMS=null,FAMB=new Set();
function formulaOf(r){if(r.k=='i')return'Interchange: '+r.bo;const n=r.n.split('|'),l=r.l.split('|');const f=n.filter((x,j)=>l[j]&&!['I','VI','bVI'].includes(l[j])).join(' → ');return f?f+'§'+r.g:''}
const fname=k=>{const[f,g]=k.split('§');return g===undefined||!FAMB.has(f)?f.replace('Interchange: ',tr('interchange')+': '):f+' (→ '+g+')'};
function formulaInC(k){if(k.startsWith('Interchange: '))return inC(k.slice(13));return k.split('§')[0].split(' → ').map(inC).join(' – ')}
function buildForms(){if(FORMS)return;const m=new Map();R.forEach((r,i)=>{const f=formulaOf(r);if(!f)return;if(!m.has(f))m.set(f,[]);m.get(f).push(i)});FORMS=[...m.entries()].filter(e=>e[1].length>=3).sort((a,b)=>b[1].length-a[1].length);
  const c={};FORMS.forEach(([k])=>{const f=k.split('§')[0];c[f]=(c[f]||0)+1});FAMB=new Set(Object.keys(c).filter(f=>c[f]>1))}
const coarse=r=>r.k=='i'?'prestito':r.o;
function makeAnth(root,defFame){buildForms();const A={cur:0,page:0,of:null};
  root.innerHTML=`<div class="panel"><h2></h2><p class="hint ah"></p><div style="display:flex;flex-wrap:wrap;gap:8px"><input type="search" class="fq" style="flex:1;min-width:200px"><select class="fame" style="width:auto;min-width:150px"></select><select class="fsel" style="flex:2;min-width:260px"></select></div><div class="fhead" style="margin-top:16px"></div></div><div class="exl"></div><p class="acts"><button class="ghost exp"></button><button class="exm"></button></p>`;
  const q=s=>root.querySelector(s);let fameV=String(defFame);
  const lab=x=>{const tk=targetKeyCad(x[1]);return(tk||fname(x[0]))+'  ·  '+tr('inC')+' '+formulaInC(x[0])+(SHOWDEG?'  ·  '+fname(x[0]):'')};
  const fill=()=>{const f=q('.fq').value.trim().toLowerCase();const opts=FORMS.map((x,i)=>[x,i]).filter(([x])=>!f||(lab(x)+' '+fname(x[0])).toLowerCase().includes(f));q('.fsel').innerHTML=opts.map(([x,i])=>`<option value="${i}"${A.cur===i?' selected':''}>${esc(lab(x))} — ${fmt(x[1].length)} ${esc(tr('cases'))}</option>`).join('');if(opts.length&&!opts.some(([x,i])=>i===A.cur)){A.cur=opts[0][1];A.page=0;A.of=null;render()}};
  const order=()=>{let ids=famous(FORMS[A.cur][1],+q('.fame').value);if(A.of)ids=ids.filter(i=>coarse(R[i])==A.of);const g=new Map();ids.forEach(i=>{const o=coarse(R[i]);if(!g.has(o))g.set(o,[]);g.get(o).push(i)});const groups=[...g.values()].sort((a,b)=>b.length-a.length).map(spread);const out=[];for(let k=0,left=true;left;k++){left=false;for(const l of groups)if(k<l.length){left=true;out.push(l[k])}}return out};
  const page=d=>{const n=order().length,p=Math.max(1,Math.ceil(n/3));A.page=((A.page+d)%p+p)%p;stopAll();render();setCtx({next:()=>page(1),prev:()=>page(-1)})};
  function statics(){q('h2').textContent=tr('anthology');q('.ah').textContent=tr('formulaHint');q('.fq').placeholder=tr('filterForm');q('.fame').innerHTML=[['0',tr('allTunes')],['3','★★★ '+tr('andUp')],['4','★★★★ '+tr('andUp')],['5',tr('only5')]].map(([v,l])=>`<option value="${v}"${v==fameV?' selected':''}>${esc(l)}</option>`).join('');q('.exp').textContent=tr('prev3')}
  function render(){const F=FORMS[A.cur];if(!F)return;const oc={};F[1].forEach(i=>{const o=coarse(R[i]);oc[o]=(oc[o]||0)+1});const tk=targetKeyCad(F[1]);
    q('.fhead').innerHTML=`<div class="formula">${esc(tk||fname(F[0]))} <button class="q" data-help="notations" aria-label="?">?</button></div><div class="inc"><span class="note">${esc(tr('inC'))}</span> ${esc(formulaInC(F[0]))}</div>${SHOWDEG&&tk?`<div class="degl"><span class="note">${esc(tr('degreesInKey'))}</span> ${esc(fname(F[0]))}</div>`:''}<div class="note" style="margin:6px 0 8px">${esc(tr('casesIn',fmt(F[1].length)))} <button class="q" data-help="outcomes" aria-label="?">?</button></div><div class="chips">${Object.entries(oc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([o,c])=>`<button class="chip${A.of==o?' on':''}" data-of="${esc(o)}">${esc(tr('out')[o]||o)} · ${c}</button>`).join('')}${A.of?`<button class="chip" data-of="">${esc(tr('allOut'))}</button>`:''}</div>`;
    const ord=order();const ids=ord.slice(A.page*3,A.page*3+3);
    q('.exl').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${A.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;
    q('.exm').hidden=q('.exp').hidden=ord.length<=3;q('.exm').textContent=(A.page+1)*3>=ord.length?tr('startAgain'):tr('more3')}
  statics();const pre=FORMS.findIndex(f=>f[0]=='#IVm7b5 → VII7§III');A.cur=pre>=0?pre:0;fill();render();
  q('.fq').oninput=fill;q('.fame').onchange=e=>{fameV=e.target.value;A.page=0;stopAll();render()};q('.fsel').onchange=e=>{A.cur=+e.target.value;A.page=0;A.of=null;stopAll();render()};
  q('.fhead').onclick=e=>{const b=e.target.closest('[data-of]');if(!b)return;A.of=b.dataset.of||null;A.page=0;render()};
  q('.exm').onclick=()=>page(1);q('.exp').onclick=()=>page(-1);
  q('.exl').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>page(1),prev:()=>page(-1)});
  return{refresh:()=>{statics();fill();render()}}}

/* ================= intermediate ================= */
const I={degs:new Set(['II','III','IV','V','VI']),outs:new Set(['risolta'])};let iAnth,iQuiz;
function renderIchips(){$('i-qdeg').innerHTML=`<span class="note" style="align-self:center">${esc(tr('fTarget'))}:</span>`+['I','bII','II','bIII','III','IV','V','bVI','VI','bVII'].map(d=>`<button class="chip${I.degs.has(d)?' on':''}" data-d="${d}">${d}</button>`).join('');
  $('i-qout').innerHTML=`<span class="note" style="align-self:center">${esc(tr('fOutcome'))}:</span>`+['risolta','evitata'].map(o=>`<button class="chip${I.outs.has(o)?' on':''}" data-o="${o}">${esc(tr('out')[o])}</button>`).join('')}
function initIntermediate(){iAnth=makeAnth($('i-ant'),4);renderIchips();
  $('i-qdeg').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=b.dataset.d;I.degs.has(d)?I.degs.delete(d):I.degs.add(d);if(!I.degs.size)I.degs.add(d);renderIchips()};
  $('i-qout').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o;I.outs.has(o)?I.outs.delete(o):I.outs.add(o);if(!I.outs.size)I.outs.add(o);renderIchips()};
  iQuiz=makeQuiz($('i-quiz'),{pool:()=>R.map((r,i)=>i).filter(i=>{const r=R[i];return r.k=='c'&&T[r.t][6]>=3&&I.degs.has(r.g)&&I.outs.has(r.o)&&r.sh!='V'}),answer:r=>r.g,options:()=>DEG.filter(d=>I.degs.has(d)).map(d=>[d,d])});
  $('i-tab-a').onclick=()=>{$('i-ant').hidden=false;$('i-qz').hidden=true;$('i-tab-a').classList.add('on');$('i-tab-q').classList.remove('on')};
  $('i-tab-q').onclick=()=>{$('i-ant').hidden=true;$('i-qz').hidden=false;$('i-tab-q').classList.add('on');$('i-tab-a').classList.remove('on');if(location.hash!='#quiz')history.replaceState(null,'','#quiz');$('nav-quiz').classList.add('on');$('nav-intermediate').classList.remove('on')};
  $('i-tab-a').addEventListener('click',()=>{if(location.hash=='#quiz')history.replaceState(null,'','#intermediate');$('nav-quiz').classList.remove('on');$('nav-intermediate').classList.add('on')})}

/* ================= expert: catalogue ================= */
const F={k:new Set(['c']),g:new Set(),m:new Set(),sh:new Set(),o:new Set(),x:new Set(),bo:new Set(),st:new Set(),bl:new Set(),fa:new Set(),q:''};
let view=[],shown=0,eAnth,eQuiz,BOS=[];
function xcat(x){if(!x||!x.length)return['nessuna'];const o=[];for(const a of x){if(['b9','#9','b13','#11','#5','alt'].includes(a))o.push(a);if(a=='9'||a=='13')o.push('9 / 13')}return o.length?o:['nessuna']}
function styleOf(r){const rh=T[r.t][2];for(const k in STY)if(STY[k].includes(rh))return k;return'Other'}
function match(r){if(F.k.size&&!F.k.has(r.k))return false;
  if(r.k=='c'){if(F.g.size&&!F.g.has(r.g))return false;if(F.m.size&&!F.m.has(r.m))return false;if(F.sh.size&&!F.sh.has(r.sh))return false;if(F.o.size&&!F.o.has(r.o))return false;if(F.x.size&&!xcat(r.x).some(a=>F.x.has(a)))return false}
  else if(F.bo.size&&!F.bo.has(r.bo))return false;
  if(F.st.size&&!F.st.has(styleOf(r)))return false;if(F.fa.size&&T[r.t][6]<Math.min(...[...F.fa].map(Number)))return false;
  if(F.bl.size&&!F.bl.has(T[r.t][5]?'blues':'non blues'))return false;if(F.q&&!T[r.t][0].toLowerCase().includes(F.q))return false;return true}
function chipRow(id,key,vals,labels){$(id).innerHTML=vals.map((v,i)=>`<button class="chip${F[key].has(v)?' on':''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${F[key].has(v)}">${esc(labels?labels[i]:v)}</button>`).join('')}
const PRE=[{g:['III'],sh:['II-V-I','II-V']},{g:['II'],m:['m'],sh:['II-V-I']},{g:['IV'],sh:['V-I','V']},{sh:['subV-I','II-subV-I']},{sh:['viio7-I']},{o:['inganno V→VI','inganno V→bVI']},{o:['evitata']},{k:['i'],bo:['IVm7','IVm6','IVm','bVII7']}];
function renderFilters(){chipRow('f-k','k',['c','i'],[tr('cadences'),tr('interchange')]);chipRow('f-g','g',DEG);chipRow('f-m','m',['M','m'],[tr('major'),tr('minor')]);
  chipRow('f-sh','sh',SH,SH.map(s=>tr('shape')[s]));chipRow('f-o','o',OUT,OUT.map(o=>tr('out')[o]));chipRow('f-x','x',XS,[tr('none'),...XS.slice(1)]);chipRow('f-bo','bo',BOS);
  chipRow('f-st','st',[...Object.keys(STY),'Other'],[...Object.keys(STY),tr('other')]);chipRow('f-bl','bl',['blues','non blues'],[tr('blues'),tr('notBlues')]);chipRow('f-fa','fa',['5','4','3','2'],['★★★★★','★★★★ '+tr('andUp'),'★★★ '+tr('andUp'),'★★ '+tr('andUp')]);
  $('presets').innerHTML=tr('presets').map((p,i)=>`<button class="chip" data-p="${i}">${esc(p)}</button>`).join('')}
function renderList(reset){if(reset){shown=0;$('list').innerHTML=''}
  if(!view.length){$('list').innerHTML=`<div class="empty">${esc(tr('noMatch'))}</div>`;$('more').hidden=true;return}
  const add=view.slice(shown,shown+30);$('list').insertAdjacentHTML('beforeend',add.map(i=>card(R[i],i)).join(''));shown+=add.length;$('more').hidden=shown>=view.length;$('more').textContent=tr('showMore',fmt(view.length-shown))}
function update(){view=[];R.forEach((r,i)=>{if(match(r))view.push(i)});renderFilters();$('count').textContent=tr('entries',fmt(view.length));renderList(true)}
function initExpert(){const bc={};R.forEach(r=>{if(r.k=='i')bc[r.bo]=(bc[r.bo]||0)+1});BOS=Object.keys(bc).sort((a,b)=>bc[b]-bc[a]);
  $('presets').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRE[b.dataset.p];for(const k of['g','m','sh','o','x','bo','st','bl'])F[k]=new Set(p[k]||[]);F.k=new Set(p.k||['c']);update()};
  document.querySelector('aside').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const s=F[b.dataset.k],v=b.dataset.v;if(b.dataset.k=='fa'){const on=s.has(v);s.clear();if(!on)s.add(v)}else s.has(v)?s.delete(v):s.add(v);if(b.dataset.k=='bo'&&s.size)F.k.add('i');update()});
  $('q').oninput=e=>{F.q=e.target.value.trim().toLowerCase();update()};
  $('reset').onclick=()=>{for(const k of['g','m','sh','o','x','bo','st','bl','fa'])F[k].clear();F.k=new Set(['c']);F.q='';$('q').value='';update()};
  $('more').onclick=()=>renderList(false);$('list').onclick=e=>cardClick(e,c=>R[c.dataset.i]);
  eAnth=makeAnth($('e-a'),0);
  eQuiz=makeQuiz($('e-quiz'),{pool:()=>view.filter(i=>R[i].k=='c'),answer:r=>r.g,options:r=>degOptions(view.filter(i=>R[i].k=='c'),r),askMode:()=>$('e-qmode').checked});
  const tabs=[['e-tab-x','e-x'],['e-tab-a','e-a'],['e-tab-q','e-q']];tabs.forEach(([b,v])=>$(b).onclick=()=>tabs.forEach(([b2,v2])=>{$(v2).hidden=v2!=v;$(b2).classList.toggle('on',b2==b)}));
  if(window.innerWidth<900)$('fd').open=false;update()}

/* ================= whole tune ================= */
const TU={i:-1,view:'analysis',sel:-1,L:99,mode:'depth',segs:[],bar:0,bass:'',nota:store.get('jc-tnota','berklee')};
async function loadSongs(){if(SONGS)return;$('t-body').innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;const[s,t]=await Promise.all([getData('songs'),getData('trees')]);SONGS=s;TREEBY={};t.forEach(x=>{x.W=x.l.map(()=>1);x.l.map((c,i)=>i).sort((a,b)=>x.l[b][4]-x.l[a][4]).forEach(i=>{const h=x.l[i][5];if(h>=0)x.W[h]+=x.W[i]});x.maxD=Math.max(...x.l.map(c=>c[4]));TREEBY[x.t]=x})}
function suggest(){const q=$('t-q').value.trim().toLowerCase();let ids=T.map((t,i)=>i);ids=q?ids.filter(i=>T[i][0].toLowerCase().includes(q)):ids.filter(i=>T[i][6]>=4);ids.sort((a,b)=>(T[b][6]-T[a][6])||T[a][0].localeCompare(T[b][0]));
  $('t-sugg').innerHTML=(q?'':`<span class="note" style="align-self:center">${esc(tr('famous'))}</span>`)+ids.slice(0,q?14:12).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])} <span class="fame">${'★'.repeat(T[i][6])}</span>${TREEBY&&TREEBY[i]?' · '+esc(tr('tree')):''}</button>`).join('')+(q&&!ids.length?`<span class="note">${esc(tr('noTitle'))}</span>`:'')}
$('t-q').oninput=suggest;$('t-sugg').onclick=e=>{const b=e.target.closest('[data-open]');if(b)openTune(+b.dataset.open)};
function openTune(i,bar){TU.i=i;TU.sel=-1;TU.bar=bar||0;TU.view='analysis';const h='tune-'+i;if(location.hash!='#'+h)location.hash=h;else route()}
async function renderTune(){await loadSongs();suggest();if(TU.i<0){$('t-body').innerHTML='';return}
  const t=T[TU.i],tr0=TREEBY[TU.i],ra=readAs(t[3],t[4]);
  $('t-body').innerHTML=`<div class="panel"><div class="hd" style="gap:6px 12px"><h2 style="margin:0">${esc(t[0])}</h2><span class="fame">${stars(t[6])}</span><span class="note">${esc(realKey(t[3],t[4]))}${ra?' · '+esc(tr('readIn')+' '+ra):''}${t[7]==2?' ('+esc(tr('keyEst'))+')':''} · ${esc(t[1])} · ${esc(t[2])}</span></div>
   <div class="tabs" style="margin:12px 0 0"><button data-v="analysis" class="${TU.view=='analysis'?'on':''}">${esc(tr('viewAnalysis'))}</button><button data-v="structure" class="${TU.view=='structure'?'on':''}" ${tr0?'':'disabled'}>${esc(tr('viewStructure'))}</button><button class="q" data-help="${TU.view=='analysis'?'colors':'weight'}" aria-label="?">?</button></div>${tr0?'':`<p class="note" style="margin:6px 0 0">${esc(tr('noTree'))}</p>`}</div><div id="t-view"></div>`;
  $('t-body').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;TU.view=b.dataset.v;TU.sel=-1;stopAll();renderTune()};
  TU.view=='analysis'?renderAnalysis():renderStructure()}
function bkSlot(c){const q=c[3].replace(/^[b#]?[IV]+/,'');if(!c[6]||!c[8]||c[8]=='I')return c[3];const g=c[7].split(' of ')[0];if(c[8]=='II')return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/'+g;if(c[8]=='V')return'V'+q+'/'+g;if(c[8]=='subV')return'subV'+q+'/'+g;return c[3]}
const KMC={I:'#dbe9f7',II:'#e4e1fb',bII:'#ece9e2',bIII:'#f8ead2',III:'#d5f0e6',IV:'#f8e6c7','#IV':'#ece9e2',V:'#f8ddd3',bVI:'#f6dde6',VI:'#f6dde6',bVII:'#ece9e2',VII:'#ece9e2'};
function keyMap(S,bpb,nb,ton,mo){/* key region of each bar: the target of the secondary cadence it belongs to, otherwise the home key */
  const reg=[];for(let b=0;b<nb;b++){const st=b*bpb;let k=S.s.findIndex(c=>c[1]<=st+1e-6&&c[1]+c[2]>st+1e-6);if(k<0)k=S.s.findIndex(c=>c[1]>=st);const c=S.s[k]||[];
    const deg=c[6]&&c[7]?c[7].split(' of ')[0]:'I';const name=c[6]?transKey(c[6],ton,mo):keyLabel(ton,mo);reg.push([deg,name,k])}
  const segs=[];reg.forEach((r,b)=>{const s=segs[segs.length-1];if(s&&s.deg==r[0]&&s.name==r[1])s.n++;else segs.push({deg:r[0],name:r[1],b,n:1,k:r[2]})});return segs}
function renderAnalysis(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01);
  const segs=keyMap(S,bpb,nb,ton,mo);
  $('t-view').innerHTML=`<div class="panel"><p class="note" style="margin:0">${esc(tr('keymap'))}</p><div class="keymap">${segs.map(s=>`<button style="flex:${s.n} 1 0;background:${KMC[s.deg]||'#ece9e2'}" data-kb="${s.b}" title="${esc(tr('bars')+' '+(s.b+1)+'–'+(s.b+s.n)+': '+s.name+' ('+s.deg+')')}">${esc(s.deg)}</button>`).join('')}</div>
   <div class="legend"><span><i style="background:var(--ii)"></i>${esc(tr('legII'))}</span><span><i style="background:var(--v)"></i>${esc(tr('legV'))}</span><span><i style="border:1.5px dashed #D85A30"></i>${esc(tr('legVN'))}</span><span><i style="background:var(--bd)"></i>${esc(tr('legBD'))}</span><span><i style="background:var(--o)"></i>${esc(tr('legO'))}</span></div>
   <div class="acts" style="margin-bottom:10px"><span class="note">${esc(tr('showUnder'))}</span><span class="seg" id="tnota">${[['degrees',tr('nDeg')],['berklee',tr('nBerk')],['target',tr('nTarget')]].map(([k,l])=>`<button data-tn="${k}" class="${TU.nota==k?'on':''}" aria-pressed="${TU.nota==k}">${esc(l)}</button>`).join('')}</span></div>
   <div class="acts" style="margin-bottom:12px"><button class="main" id="tp-all">${esc(tr('playTune'))}</button><button id="tp-from">${esc(tr('playFrom'))}</button><button class="ghost" id="tp-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="tp-${k}"`,TU.bass)}</div>
   <div class="tgrid" id="tgrid"></div><div class="info" id="tinfo">${esc(tr('clickChord'))}</div></div>`;
  let html='',prevSec=null;
  for(let b=0;b<nb;b++){const st=b*bpb,en=st+bpb;const idx=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    let sec='';if(idx.length&&S.s[idx[0]][12]!==prevSec&&S.s[idx[0]][1]<st+1e-6){sec=S.s[idx[0]][12];prevSec=sec}
    html+=`<div class="tb" data-bar="${b}"><span class="bn">${b+1}</span>${sec?`<span class="sec">${esc(sec)}</span>`:''}`+(idx.length?idx.map(i=>{const c=S.s[i];
      const l2=TU.nota!='target'?'':c[6]?`<div class="l2"><div class="k">${c[9]?esc(transKey(c[6],ton,mo)+' ('+transRel(c[7],ton,mo)+')'):''}</div><div class="d">${esc(c[8])}${(c[8]=='V'||c[8]=='subV')&&!c[10]?` <span class="note" style="font:400 10px Inter">${esc(tr('out').evitata)}</span>`:''}</div></div>`:'';
      return `<div class="tc" data-s="${i}"><div class="tch r-${c[4]}" title="${esc(tr('role')[c[4]])}"><div class="s">${esc(transSym(c[0],ton,mo))}</div>${TU.nota=='target'?'':`<div class="n tn-${TU.nota}">${esc(TU.nota=='berklee'?bkSlot(c):c[3])}${c[5]?' · borrowed':''}</div>`}</div>${l2}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('tgrid').innerHTML=html;
  const elOf=i=>$('tgrid').querySelector(`.tc[data-s="${i}"] .tch`);
  const seqFrom=k=>S.s.slice(k).map((c,j)=>({notes:c[11],beats:Math.min(c[2],8),el:elOf(k+j)}));
  const tl=()=>t[0];
  const ctx=()=>setCtx({replay:()=>play(seqFrom(TU.sel>=0?TU.sel:0),TU.bass,tl()),tonic:()=>play(tonicSeq(ton,mo,null),TU.bass,tl()+' — '+tr('tonic')),roots:()=>$('tp-bass').click(),arp:()=>$('tp-arp').click()});ctx();
  $('tnota').onclick=e=>{const b=e.target.closest('[data-tn]');if(!b)return;TU.nota=b.dataset.tn;store.set('jc-tnota',TU.nota);const sel=TU.sel;renderAnalysis();if(sel>=0)selectSlot(sel,false)};
  $('t-view').querySelector('.keymap').onclick=e=>{const b=e.target.closest('[data-kb]');if(!b)return;const bar=$('tgrid').querySelector(`.tb[data-bar="${b.dataset.kb}"]`);bar&&bar.scrollIntoView({block:'center',behavior:'smooth'});const tc=bar&&bar.querySelector('.tc');if(tc)selectSlot(+tc.dataset.s,true)};
  $('tgrid').onclick=e=>{const c=e.target.closest('.tc');if(!c)return;selectSlot(+c.dataset.s,true)};
  function selectSlot(i,sound){TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));const el=elOf(i);if(el)el.classList.add('sel');const c=S.s[i];
    $('tinfo').innerHTML=`<b>${esc(transSym(c[0],ton,mo))}</b> · ${esc(tr('bar'))} ${Math.floor(c[1]/bpb)+1} · ${esc(tr('degreeIn',keyLabel(ton,mo)))}: <b>${esc(c[3])}</b> · Berklee: <b>${esc(bkSlot(c))}</b><br>${esc(tr('role')[c[4]])}${c[5]?' · '+esc(tr('borrowedFrom',c[5])):''}<br>`+(c[6]?tr('secCad',esc(transKey(c[6],ton,mo)),esc(transRel(c[7],ton,mo)),esc(c[8]),(c[8]=='V'||c[8]=='subV')&&!c[10]):esc(tr('noSec')));
    if(sound){stopAll();chord(c[11],audio().currentTime+.02,1.6,TU.bass)}}
  $('tp-all').onclick=()=>play(seqFrom(0),TU.bass,tl());$('tp-from').onclick=()=>play(seqFrom(TU.sel>=0?TU.sel:0),TU.bass,tl());$('tp-ton').onclick=()=>play(tonicSeq(ton,mo,null),TU.bass,tl()+' — '+tr('tonic'));
  ['bass','arp'].forEach(k=>$('tp-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  if(TU.bar){const k=S.s.findIndex(c=>Math.floor(c[1]/bpb)+1>=TU.bar);if(k>=0){selectSlot(k,false);const el=elOf(k);el&&el.scrollIntoView({block:'center',behavior:'smooth'})}TU.bar=0}}
const RAMP=['#042C53','#0C447C','#185FA5','#378ADD','#85B7EB','#B5D4F4','#E6F1FB'],INK=['#E6F1FB','#E6F1FB','#E6F1FB','#ffffff','#042C53','#042C53','#0C447C'];
const zD=d=>d<=0?0:d<=1?1:d<=2?2:d<=4?3:d<=6?4:d<=7?5:6,zW=n=>{const w=n+1;return w>=30?0:w>=12?1:w>=6?2:w>=4?3:w>=3?4:w>=2?5:6};
function renderStructure(){const x=TREEBY[TU.i];if(TU.L>x.maxD)TU.L=x.maxD;
  $('t-view').innerHTML=`<div class="panel"><div class="acts" id="smode" style="margin-bottom:8px"><span class="note">${esc(tr('weightAs'))}</span><button data-m="depth" class="${TU.mode=='depth'?'on':''}">${esc(tr('wDist'))}</button><button data-m="dep" class="${TU.mode=='dep'?'on':''}">${esc(tr('wPrep'))}</button><button class="q" data-help="weight" aria-label="?">?</button></div>
   <div class="legend"><span>${esc(tr('structural'))}</span><span class="ramp">${RAMP.map(c=>`<span style="background:${c}"></span>`).join('')}</span><span>${esc(tr('ornamental'))}</span></div>
   <div class="acts" style="margin-bottom:10px"><label class="note" for="tl">${esc(tr('reduction'))}</label><span class="note">${esc(tr('skeleton'))}</span><input type="range" id="tl" min="0" max="${x.maxD}" step="1" value="${TU.L}" style="flex:1;min-width:140px"><span class="note">${esc(tr('complete'))}</span></div>
   <div class="acts" style="margin-bottom:10px"><span class="note" id="tlv"></span><span style="flex:1"></span><button class="main" id="ts-play">${esc(tr('playLevel'))}</button><button class="ghost" id="ts-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="ts-${k}"`,TU.bass)}<button id="ts-clr">${esc(tr('clearArrows'))} <kbd>Esc</kbd></button></div>
   <div class="gw" id="gw"><svg class="ov"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="#D85A30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><g id="arcs"></g></svg><div class="tgrid" id="sgrid"></div></div>
   <div class="info" id="sinfo">${esc(tr('clickGoal'))}</div></div>`;
  $('smode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;TU.mode=b.dataset.m;renderStructure()};
  $('tl').oninput=e=>{TU.L=+e.target.value;stopAll();drawStructure()};
  const lvlSeq=()=>TU.segs.map(g=>({notes:x.l[g[0]][6],beats:g[2]-g[1],el:$('sgrid').querySelector(`.sg[data-k="${g[0]}"][data-st="${g[1]}"]`)}));
  $('ts-play').onclick=()=>play(lvlSeq(),TU.bass,T[TU.i][0]);
  ['bass','arp'].forEach(k=>$('ts-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  $('ts-ton').onclick=()=>play(tonicSeq(x.tonic,x.mode,null),TU.bass,T[TU.i][0]+' — '+tr('tonic'));$('ts-clr').onclick=clearSel;
  setCtx({replay:()=>play(lvlSeq(),TU.bass,T[TU.i][0]),tonic:()=>$('ts-ton').click(),roots:()=>$('ts-bass').click(),arp:()=>$('ts-arp').click()});
  $('sgrid').onclick=e=>{const s=e.target.closest('.sg');if(!s){clearSel();return}TU.sel=+s.dataset.k;showPath(true)};
  drawStructure()}
function drawStructure(){const x=TREEBY[TU.i],L=TU.L,bpb=x.bpb,nb=Math.ceil(x.beats/bpb-0.01),own=[];
  x.l.forEach((c,i)=>{let k=i;while(x.l[k][4]>L)k=x.l[k][5];for(let b=Math.round(c[2]*2);b<Math.round((c[2]+c[3])*2);b++)own[b]=k});
  const segs=[];own.forEach((k,b)=>{if(k===undefined)return;const s=segs[segs.length-1];if(s&&s[0]===k&&s[2]*2===b)s[2]=(b+1)/2;else segs.push([k,b/2,(b+1)/2])});TU.segs=segs;
  const z=k=>TU.mode=='depth'?zD(x.l[k][4]):zW(x.W[k]-1);let h='';
  for(let b=0;b<nb;b++){const st=segs.filter(s=>s[1]>=b*bpb&&s[1]<(b+1)*bpb);h+=`<div class="tb" style="min-height:66px"><span class="bn">${b+1}</span>`+(st.length?st.map(s=>{const k=s[0],c=x.l[k],q=z(k);return `<div class="sg" data-k="${k}" data-st="${s[1]}" style="background:${RAMP[q]};color:${INK[q]}"><div class="s" style="font-size:${[22,20,18.5,17,16,14.5,13.5][q]}px">${esc(transSym(c[0],x.tonic,x.mode))}</div><div class="n">${esc(c[1])}</div></div>`}).join(''):'<div class="cont">—</div>')+'</div>'}
  $('sgrid').innerHTML=h;$('tlv').textContent=tr('levelOf',L,x.maxD,new Set(segs.map(s=>s[0])).size)+(L==x.maxD?tr('lvlComplete'):L==0?tr('lvlFinal'):'');
  if(TU.sel>=0){let k=TU.sel;while(x.l[k][4]>L)k=x.l[k][5];TU.sel=k;showPath(false)}else $('arcs').innerHTML=''}
function clearSel(){TU.sel=-1;const a=$('arcs');if(a)a.innerHTML='';document.querySelectorAll('.sg.path').forEach(e=>e.classList.remove('path'));const si=$('sinfo');if(si)si.innerHTML=esc(tr('clickGoal'))}
function showPath(sound){const x=TREEBY[TU.i],k0=TU.sel,ch=[k0];let k=k0;while(x.l[k][5]>=0){k=x.l[k][5];ch.push(k)}
  document.querySelectorAll('.sg.path').forEach(e=>e.classList.remove('path'));const gw=$('gw').getBoundingClientRect();
  const elFor=i=>{const all=[...$('sgrid').querySelectorAll(`.sg[data-k="${i}"]`)];const on=x.l[i][2];return all.find(e=>{const s=TU.segs.find(g=>g[0]==i&&g[1]==+e.dataset.st);return s&&s[1]<=on+1e-6&&on<s[2]})||all[0]};
  const pts=ch.map(i=>{const e=elFor(i);if(!e)return null;e.classList.add('path');const r=e.getBoundingClientRect();return[r.left-gw.left+r.width/2,r.top-gw.top+4]});
  let h='';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(!a||!b||(Math.abs(a[0]-b[0])<2&&Math.abs(a[1]-b[1])<2))continue;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),lift=Math.min(46,14+d*.12);
    h+=`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${((a[0]+b[0])/2).toFixed(1)} ${(Math.min(a[1],b[1])-lift).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="#D85A30" stroke-width="1.6" stroke-linecap="round" marker-end="url(#ah)"/>`}
  $('arcs').innerHTML=h;const bar=i=>Math.floor(x.l[i][2]/x.bpb)+1;
  $('sinfo').innerHTML=`<b>${esc(transSym(x.l[k0][0],x.tonic,x.mode))}</b> (${esc(tr('bar'))} ${bar(k0)}) · ${tr('distP',x.l[k0][4],x.W[k0]-1)}<br>`+ch.map(i=>`${esc(transSym(x.l[i][0],x.tonic,x.mode))} <span class="note">${bar(i)}</span>`).join(' → ')+`<div class="acts" style="margin-top:8px"><button id="pp">${esc(tr('playChain'))}</button><button id="px">${esc(tr('clearArrows'))}</button></div>`;
  $('pp').onclick=()=>play(ch.map(i=>({notes:x.l[i][6],beats:2,el:elFor(i)})),TU.bass,T[TU.i][0]);$('px').onclick=clearSel;
  if(sound){stopAll();chord(x.l[k0][6],audio().currentTime+.02,1.4,TU.bass)}}
window.addEventListener('resize',()=>{if(TU.view=='structure'&&TU.sel>=0&&$('gw'))showPath(false)});

/* ================= refresh, routing, start ================= */
function refreshAll(){if(!R.length)return;applyStatic();renderPlayer();renderB();if(bQuiz)bQuiz.refresh();if(iAnth){iAnth.refresh();renderIchips();iQuiz.refresh()}if(eAnth){eAnth.refresh();update();eQuiz.refresh()}if(SONGS&&TU.i>=0&&!$('v-tune').hidden)renderTune();else if(!$('v-tune').hidden)suggest()}
const VIEWS=['beginner','intermediate','expert','tune'];
function route(){if(!R.length)return;const h=location.hash.slice(1);const isQ=h=='quiz';let v=isQ?'intermediate':VIEWS.includes(h)?h:'beginner';const m=h.match(/^tune-(\d+)$/);if(m){v='tune';if(+m[1]!==TU.i){TU.i=+m[1];TU.sel=-1}}
  stopAll();VIEWS.forEach(x=>{$('v-'+x).hidden=x!=v});['beginner','intermediate','expert'].forEach(x=>$('nav-'+x).classList.toggle('on',x==v));$('nav-tune').classList.toggle('on',v=='tune');$('nav-quiz').classList.toggle('on',isQ);if(isQ)$('nav-intermediate').classList.remove('on');
  if(v=='intermediate'&&!iAnth)initIntermediate();if(v=='intermediate')(isQ?$('i-tab-q'):$('i-tab-a')).click();if(v=='expert'&&!eAnth)initExpert();if(v=='tune')renderTune();if(v=='beginner')setCtx({next:()=>bPage(1),prev:()=>bPage(-1)});window.scrollTo({top:0})}
['beginner','intermediate','expert'].forEach(x=>$('nav-'+x).onclick=()=>{location.hash=x});$('nav-quiz').onclick=()=>{location.hash='quiz'};$('nav-tune').onclick=()=>{location.hash=TU.i>=0?'tune-'+TU.i:'tune'};
window.addEventListener('hashchange',route);
applyStatic();renderPlayer();
Promise.all([getData('tunes'),getData('cadenze')]).then(([t,r])=>{T=t;R=r;$('loading').hidden=true;initBeginner();route();if(store.get('jc-tour','0')!='1')tour(0)})
 .catch(()=>{$('loading').textContent='Could not load the catalogue. Reload the page.'});
}
