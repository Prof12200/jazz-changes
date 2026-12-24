/* EarDegree — app logic (v3). Data: tunes.json, cadenze.json; songs.json and trees.json for the whole-tune view. */
{
/* ================= constants ================= */
const DEG=['I','bII','II','bIII','III','IV','#IV','V','bVI','VI','bVII','VII'];
const SH=['II-V-I','V-I','II-V','V','subV-I','II-subV-I','viio7-I'];
const OUT=['risolta','evitata','inganno V→VI','inganno V→bVI','vamp','catena II–V','turnaround'];
const XS=['nessuna','b9','#9','b13','#11','#5','alt','9 / 13'];
const STY={'Swing':['Medium Swing','Up Tempo Swing','Medium Up Swing','Slow Swing','Medium Slow'],'Ballad':['Ballad'],'Latin / bossa':['Bossa Nova','Latin','Samba','Afro'],'Waltz':['Waltz'],'Even 8ths / funk':['Even 8ths','Funk','Rock Pop'],'Pop':['Pop']};
const SP={0:['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],9:['A','Bb','B','C','C#','D','D#','E','F','F#','G','G#']};
const KMAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],KMIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},RB={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const $=id=>document.getElementById(id);
const store={get:(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const getData=n=>window.JC_DATA?Promise.resolve(window.JC_DATA[n]):fetch(n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()});
let T=[],R=[],SONGS=null,TREEBY=null;
let LANG=store.get('jc-lang',(navigator.language||'en').toLowerCase().startsWith('it')?'it':'en');
/* from this version Berklee is the default notation everywhere: earlier saved choices are reset once */
if(store.get('jc-nota-v','')!='2'){store.set('jc-nota','berklee');store.set('jc-tnota','berklee');store.set('jc-nota-v','2')}
if(store.get('jc-trans-v','')!='2'){store.set('jc-trans','1');store.set('jc-trans-v','2')}
let transpose=store.get('jc-trans','1')=='1',SHOWDEG=store.get('jc-deg','0')=='1',NOTA=store.get('jc-nota','berklee');

/* ================= i18n ================= */
const TX={
en:{popCadS:(a,b)=>`${a} · ${b}`,popOut:(a,b)=>`${a} — resolves to the tonic without a dominant`,popCads:'Pop / modal cadences',famNoteP:'Typical of pop and rock: they reach the tonic without a V7.',fam_p:'Pop and modal cadences',
pop_mix:'Mixolydian cadence bVII → I',pop_dplag:'Double plagal bVII → IV → I',pop_eol:'Aeolian cadence bVI → bVII → I',pop_plag:'Plagal cadence IV → I',pop_plagm:'Minor plagal IVm → I',pop_cmed:'Chromatic mediant',
repAll:'All',doShort:'Movable do',keysT:'Keyboard shortcuts',keysB:'<ul><li><kbd>Space</kbd> play / stop</li><li><kbd>T</kbd> tonic</li><li><kbd>R</kbd> roots (bass)</li><li><kbd>A</kbd> arpeggio</li><li><kbd>C</kbd> movable do</li><li><kbd>←</kbd> <kbd>→</kbd> previous / next</li><li><kbd>Esc</kbd> stop</li></ul>',ytWhole:'Original recording on YouTube',ytParts:'The red round icon next to each section name in the chart opens the original recording at that section.',lsortBy:'Order',lsortFame:'Best known',msLink:'Score on MuseScore',nfMark:'Non-functional harmony: partial automatic analysis',extNoteV:'Chords rebuilt from transcriptions and the Chordify grid, checked by ear by the teacher. No Hooktheory or YouTube links.',repPop:'International pop',repIta:'Italian pop',extNote:'Chord chart from an external transcription, not checked against the recording: no Hooktheory or YouTube links.',repNF:'Non-functional harmony',nfTitle:'Non-functional harmony.',nfIntro:'Tunes (pop and modal jazz) that the functional rules explain only in part: modal harmony, colour chords, chromatic or parallel motion, pedals and static harmony. Here the automatic analysis is partial — listen first for the colour, the bass line and the common tones.',
nfg_modale:'Modal harmony',nfg_colore:'Colour chords',nfg_cromatismo:'Chromaticism and parallel motion',nfg_pedale:'Pedal and static harmony',
nfgD_modale:'One mode held for a long time (dorian, mixolydian, lydian…): the tonic is a colour, not the goal of a cadence.',nfgD_colore:'sus, add9, maj7#11 and extended chords chosen for their sound more than for their function.',nfgD_cromatismo:'Chords that slide by half or whole steps, or move in parallel, without dominant–tonic relationships.',nfgD_pedale:'A bass note held under changing chords, or one chord held for many bars.',
nfWarnT:'Partial automatic analysis.',nfWarnJ:a=>`Modal jazz tune (group: ${a}): the functional rules read long modal chords as dominants or borrowed chords. Treat the colours and the labels below as approximate.`,nfWarn:(a,b)=>`The functional rules explain only ${a}% of the chords (group: ${b}). Chords without a role are not mistakes: listen for colour, bass line and common tones.`,ytFrom:(a,b)=>`original from ${a}`,addedSec:a=>`Sections added from an external chart (not aligned to the recording): ${a}.`,verifySec:a=>`To be checked (the chart differs from Hooktheory): ${a}.`,subtitle:'Key maps and ear training on real tunes',about:'About',settings:'Settings',beginner:'Beginner',intermediate:'Intermediate',expert:'Expert',wholeTune:'♪ Explore a whole tune',loading:'Loading the catalogue…',
bTitle:'Learn the cadences, step by step',bHint:'Six short lessons. In each one: read the idea, listen to three examples (the blue sign is only the reference tonic), then take the 5-question quiz. Four right answers complete the lesson.',
prev3:'← Previous',more3:'3 more examples →',lessonQuiz:'Lesson quiz',anthology:'Example anthology',quiz:'Ear-training quiz',catalogue:'Explore the catalogue',
iQuizHint:'Choose the target degrees and outcomes to practise. You hear the tonic, then a cadence: which degree does it go to?',eQuizHint:'Questions come from the cadences that match the filters in “Explore the catalogue”.',askMode:'also ask whether the arrival is major or minor',
searchTune:'Search a title or a composer: Stella, Monk…',filters:'Filters',fQuick:'Quick examples',fKind:'What are you looking for',fTarget:'Target key (degree relative to the tonic)',fMode:'Mode of the target key',fShape:'Shape',fOutcome:'Outcome',fTens:'Tensions on the V',fBorrow:'Borrowed chords (modal interchange)',fStyle:'Style',fFame:'How well known the tune is',fForm:'Tune form',clear:'Clear filters',
tuneTitle:'Tunes by difficulty',tuneHint:'All 1,382 tunes in five levels of difficulty, the best known first. Open one to see the analysis bar by bar, the inner voices, the circle of fifths and, for about 140 tunes, the expert structure; or transcribe it by ear.',typeTitle:'Search a title or a composer: Autumn Leaves, Monk, Jobim…',
footer:'Data: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), Tom Lord discography; pop songs: Hooktheory TheoryTab (harmony only). The analysis is automatic: read it with a critical eye.',tempo:'Tempo',
listen:'▶ Listen',cadOnly:'Cadence only',tonic:'Tonic',setMet:'Position in the phrase',setMetP:'Deviation and Compose also consider where a chord falls: bar 1–4 of a 4-bar cycle, and downbeat or middle of the bar. A V7 on the first bar of a phrase, or a I on the second, is rarer than the same chord elsewhere.',roots:'Roots',ba:'Bass + chord',baTip:'Bass and chord: first the root, low, then the chord above it',rootsTip:'Roots only: hear just the bass movement',arp:'Arpeggio',arpTip:'Arpeggio: hear the notes of each chord one by one, from the bottom up',setTon:'Reference tonic',setVoic:'Voicing register',voicG:'Low',voicA:'High',voicO:'Simple',setVoicP:'How the chords are voiced when a progression plays. Low and High: rootless jazz voicings (A/B) that move to the nearest notes, the 7th falling to the 3rd; the bass plays the root separately. Low: lowest note between C3 and B3. High: all notes between F3 and A4. Simple: the earlier close voicing, without voice leading.',setTonP:'What you hear before each example: always a plain major or minor triad, without jazz extensions.',tonChord:'Chord',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Open the whole tune',
viewTracks:'Key map',scheda:'Harmonic profile',schedaNone:'No distinctive harmonic features.',schedaBack:'← Harmonic profile',tkPrev:'Previous chord',tkNext:'Next chord',tkPlay:'▶ Play',tkPause:'❚❚ Pause',tkWatch:'Watch',tkGuess:'Guess',tkAll:'Whole tune',tkGhost:'Roads not taken',tkTitle:'Tonal areas as tracks',tkPas:'passing',tkSur:(r,p)=>`Surprise: road ${r} (${p}%)`,tkRare:'rare',tkOther:'Other areas',tkHome:'home',tkRel:'relative',tkExt:'Extend the key map',tkGhostK:'ghost region',tkExp:k=>`expected: ${k}`,tkFnN:{T:'tonic',Tw:'weak tonic (prolongation)',Ts:'tonic substitute (deceptive)',S:'subdominant',D:'dominant',P:'chain link (preparation)',pas:'passing'},tkFifths:'fifths',tkFrom:b=>`from bar ${b}`,tkIn:'in',viewVoices:'Guide tones',voHint:'The guide-tone line: the 3rd and the 7th of each chord, always moving to the nearest note (often a half step, or the same note held). Choose where it starts and whether to see one line or both.',voStart:'Start on:',vo3:'3rd',vo7:'7th',voLines:'Show:',voOne:'one line',voTwo:'both lines',voBass:'▶ Bass + line',voOnly:'▶ Line only',voNote:'Click a note to hear it with its bass. Sixth chords use the 6th, triads the root, sus chords the 4th; on m7b5 chords the b5 can be used too.',
c5Title:'Circle of fifths: keys visited',c5Play:'▶ Play from this bar',c5InKey:'Key:',c5Toward:'cadence toward',c5Side:'The circle and this box follow the music. Move the slider to choose where to start.',c5Hint:'Arrows show each move to a new key, with the cadence that leads there; older arrows fade. A dashed ring marks a key that is prepared but never reached (evaded cadence). Move the slider or play the tune.',homeTitle:'Where do you want to start?',hWelcome:'Welcome back',hProg:'Your progress',hFirstQ:'Take your first quiz to fill the ring',revLes:'review',hOf:'of',hCadOk:'cadences recognised',hAcc30:(a,n)=>a+'% right answers · '+n+' in the last 30 days',hNoAns:'No quiz answers yet',hTunesN:n=>n==1?'tune analysed':'tunes analysed',hCompsN:n=>n==1?'progression composed':'progressions composed',hLast:'Last:',hNoneYet:'None yet',hCompCur:'One in progress',hStreak:'Days in a row',hWeek:'Answers this week',hAcc:'Right answers',hAccN:'last 30 days',hDays:n=>n==1?'day':'days',hRecent:'Recent activity',hNoRecent:'Nothing yet: open a tune or start a lesson.',hTrend:'Quiz trend',hTrendN:'Right answers per week',hNoTrend:'The chart appears after a few quiz answers.',hTryT:'A tune for you',hOpenB:'Open',hCompT:'Your progression',hCompN:n=>`${n} chords`,hLessT:'Lesson',hTuneT:'Tune',setData:'Your progress',helpMode:'Help: show hints on this page',sndT:'Sound',sndP:'Piano',sndS:'Synth',useT:'Test mode',useOn:'Active: this browser sends anonymous usage counts (which pages and functions you use, how many times). No names, no e-mail, no answers.',useOff:'Not active. If you join, the site sends anonymous usage counts (which pages and functions you use): it helps us understand what to improve.',useStart:'Join the test',useStop:'Leave the test',useNow:'Not sent yet:',useHi:'Test mode on: thank you! Anonymous usage counts will be sent. You can leave the test in Settings.',useBye:'Test mode off.',setDataP:'Progress is kept only in this browser. Save it to a file to keep a copy or move it to another device.',setSave:'Save progress',setLoad:'Load progress',setReset:'Reset progress',setReset2:'Confirm: delete all progress',setResetOk:'Progress reset: you start again from First steps.',setLoaded:'Progress loaded.',setBad:'This file does not contain Harmony Atlas progress.',hToday:'Today, 5 minutes',hTodayDue:n=>`${HMAX} questions: first ${n==1?'the cadence':n+' cadences'} you got wrong, then new ones`,hTodayNew:()=>`${HMAX} questions on cadences for your level`,hTodayFirst:()=>`${HMAX} questions to find your starting point`,hTodayCats:'You will practise:',hStart:'Start',hQn:(a,b)=>`Question ${a} of ${b}`,hDone:'Done for today ✓ Come back tomorrow, or keep going.',hMore:'Keep going',hMap:'Progress',hMapSum:(a,b)=>`You recognise ${a} of ${b} cadences`,hMapLeg:['not yet heard','to practise','almost','recognised'],hMapProg:'Key:',hMapHint:'Every quiz answer updates the map. Click the cadences you want to practise (or the dots of a row to take the whole row): examples and quiz will use only those. With nothing selected, you practise the cadences marked “to practise” and “almost”.',hRec:'A tune for you',hRecWhy:'Level suited to you · it contains:',hOther:'Another one',hOpen:'Open',hExplore:'Explore',dTrain:'Train',dAnalyse:'Analyse',dCompose:'Compose',homeComp:'Build your own chord progression, choosing chord after chord among those the repertoire suggests.',hPath:'Your course',hPathN:(a,b)=>a+' of '+b+(b==1?' lesson':' lessons')+' completed',homeLearn:'A step-by-step course: from the basic cadences to the hardest ones, with examples and quizzes.',homeCad:'Practise on one kind of cadence, chosen by formula or with filters.',homeTunes:'1,382 tunes by difficulty: analyse them bar by bar or transcribe them by ear.',
contTitle:'Pick up where you left off:',continueB:'Continue →',toQuiz:'Go to the quiz →',stepEx:'Listen to the examples',stepQuiz:'Quiz',
lHintGs:'Six steps, from First steps to Expert. Each lesson: listen to the examples, then take the quiz.',lHintFs:'Choose the tunes and the cadences, then practise.',howWorks:'How does it work?',
tabFormula:'By category',tabFilters:'With filters',moreFilters:'More filters',tuneHintS:'Five levels of difficulty: click a number to filter, click it again to show all.',
playBtn:'Play',stopBtn:'Stop',ready:'Ready:',lastPlayed:'Last played:',fromBar:b=>`from bar ${b}`,playHint:'▶ in the player at the bottom plays from the selected chord.',
diffN:n=>`Difficulty ${n}/5`,eQuizHintN:n=>`Questions on the ${n} cadences selected in “With filters”.`,c5TitleS:'Circle of fifths',c5Zoom:'Enlarge the circle',lastCad:'Last cadence',
voListen:'Listen to:',voBassS:'bass + line',voOnlyS:'line only',guideTitle:'Guide to Berklee notation',gIntro:'How chords are labelled in this site, with examples in C major (or A minor). Press ▶ to hear the tonic and then the progression.',gCmpT:'Berklee and the other notations',gCmpP:'The same cadence in the four notations you can choose in the settings.',gChords:'Chords',gClassical:'Classical',gLocal:'Local key',inAm:'in A minor',rateLabel:'Your rating',rateUp:'I like it: add to my favourites',rateDown:'Not for me: leave it out of the exercises',favs:'Favourites',disliked:'Not for me',noFav:'No favourites yet: open a tune and click ☆ to add it.',favAdd:'Add to favourites',favOn:'Favourite',onlyFavs:'only my favourites',fbLabel:'Your feedback',fb_like:'I like it',fb_hard:'Too hard',fb_easy:'Too easy',fb_unclear:'Unclear cadence',fbUnclearTune:'Unclear analysis',fbThanks:'Thanks!',fbSent:'Your feedback was recorded anonymously.',fbLocal:'Saved in this browser.',
qCtxHint:'First 4 bars of context, then the bars marked ? — the question is only about those.',qFrom:(b,t)=>`Example from bar ${b} of “${t}”`,rngLab:b=>`Bars ${b}`,q2Title:'Quiz',q2N:(i,n)=>`Question ${i} of ${n}`,q2Ty:['','Next chord','Cadence that resolves','Evaded cadence','Cascade of dominants','Colour of the dominant'],q2Replay:'Play again',q2FromSec:s=>`From the start of ${s}`,q2P1:'Which chord is at the ?',q2P2:'Where does the cadence resolve?',q2P3:e=>`The dominant does not go to ${e}, as expected. Which chord arrives?`,q2P4:'Chain of dominants: which is the next link?',q2P5:'Which colour does this dominant have?',q2Was:(s,d)=>`It was ${s} (${d}).`,q2Cmp:'Compare the three',q2Open:t=>`Open “${t}” at these bars`,q2Next:'Next',q2End:'See the result',q2Done:(o,n)=>`${o} right answer${o==1?'':'s'} out of ${n}`,q2Again:'More questions',q2Lv:l=>`Level reached: ${l}`,q2Tunes:'Tunes to practise on',q2Less:'To study in Train',q2Go:'Go to the lesson',q2Len:'Questions:',q2Diff:'Difficulty',rngPlay:'Play these bars',rngAll:'Whole tune',statsTitle:'Repertoire statistics',stIntro:'What 1,382 jazz standards tell us about cadences and modulations. Click a chart to reach the tunes or the cadences behind it.',
st1T:'Map of modulations',st1P:'Every move to a new key, in all the tunes, read as if each tune were in C major (or A minor). The thicker the arrow, the more tunes make that move; the darker the circle, the more tunes visit that key.',st1Top:'Arrows shown:',st1Click:'Click an arrow to see which tunes make that move.',homeKey:'home key',
st2T:'How common each cadence is',st2P:'One bar per category: its length is the number of tunes where it appears, the green part the share of cases that resolve. Click to listen to its examples.',
st3T:'What happens when a dominant does not resolve',st3P:'For each V7 category, the share of each outcome. Click a colour to listen to those cases.',
st4T:'Harmonic profile of a composer',st4P:'How the tunes of one composer compare with the whole repertoire on the nine difficulty criteria, and which cadences they use more than average.',
composer:'Composer:',avgDiff:'average difficulty',more:'more than average',less:'less than average',compNote:'Bar: the composer’s average. Black line: the average of the whole repertoire.',typCad:'Cadences used more than average (× how many times)',
fam_V:'V7 dominants (with or without their II)',fam_subV:'Tritone substitutes',fam_viio7:'Diminished chords as dominants',fam_i:'Borrowed chords (modal interchange)',
famNoteS:'They are recognised only when they resolve, so the resolved share is not shown.',famNoteI:'Borrowed chords are colours, not cadences: no resolved share.',
catHint:'Each category groups the same dominant toward the same target, with or without its II and with any tension. Choose one in the chart.',catChartT:'All categories',
legRes:'resolves',legUnres:'does not resolve',legLen:'length = number of tunes',thLabel:'Show:',thN:n=>`in at least ${n} tunes`,thAll:'all',ordDiffC:'easiest first',ordFreqC:'most common first',
catCount:(n,t)=>`${n} ${n=='1'?'case':'cases'} in ${t} ${t=='1'?'tune':'tunes'}.`,variant:'Variant:',allVar:'all',withII:'with the II',iiVar:{mM:'IIm7 to major',hm:'IIm7(b5) to minor',mm:'IIm7 to minor',hM:'IIm7(b5), resolves to major'},loanII:(k,z)=>`Secondary cadence: II–V toward <b>${k}</b>, resolves to <b>${z}</b>`,withoutII:'without the II',pLearn:'Learn',doLabel:'Movable do (C / Am)',doTip:'Shows every chord as if the tune were in C major or A minor. The sound stays in the original key. Shortcut: C',doKey:'C',borrowedShort:'borrowed',pCad:'Cadences',pTunes:'Tunes',menu:'Menu',lTitle:'Train your ear on cadences',mGuided:'Guided course',mFree:'Quiz of your choice',
lHintG:'Start with First steps, then climb the five levels. In each lesson: read the idea, listen to the examples (the blue sign is only the reference tonic), then take the quiz: four right answers out of five complete the lesson. The examples come from tunes of the right difficulty.',
lHintF:'Choose how difficult the tunes should be, how many of them, and which cadences: you get examples and a quiz on that material.',
fTuneDiff:'Difficulty of the tunes',fHowMany:'How many tunes (the best known first)',fCadLevel:'Cadences',allOfThem:'all',upTo:l=>`up to: ${l}`,freeCount:n=>`${n} examples`,fSel:n=>n==1?'1 cadence selected':n+' cadences selected',fAutoWeak:'Nothing selected: cadences to practise and almost',fAutoL1:'Nothing selected: first-row cadences',fRow:'select the whole row',fClr:'Clear selection',fHard:'Also hard examples (less known tunes, evaded cadences, altered chords, fast harmonic rhythm)',
levels:['First steps','Level one','Basic','Intermediate','Advanced','Expert'],tuneLevel:'tune level',
levelDone:l=>`Level complete: ${l}!`,nextLevel:'Next level →',tryTunes:'♪ Transcribe a tune of this level',
les:{c0a:['II–V–I in major','The home cadence: the II prepares the V, the V resolves to the I. Listen to the bass falling by fifths and to the 7th of each chord sliding down a half step.'],
c0b:['II–V–I in minor','The same path in a minor key: the II is half-diminished (m7b5), the V often has a b9, and the arrival is a minor chord. Darker and more tense.'],
c0c:['Deceptive cadence V→VI','The V promises the tonic, but lands on the VI (G7 → Am in C). The bass rises a step instead of falling a fifth: a surprise that keeps the music going.'],
c1a:['II–V–I to the IV','Moving to the subdominant (F in C). Very often the I becomes I7 and works as the V of the IV.'],
c1b:['II–V–I to the VI (minor)','The relative minor (Am in C): the most common way to colour a tune with minor.'],
c1c:['Secondary dominants (V–I)','A dominant without its II, pointing to a degree of the key: V7/II, V7/IV, V7/V, V7/VI. Listen to the leading tone that pulls up a half step.'],
c2a:['II–V–I to the II (minor)','A short visit to the minor II (Dm7 in C). The II–V is borrowed from D minor: its II is often half-diminished and its V has a b9.'],
c2b:['II–V to the III','Heading to the minor III (Em in C, Dm in Bb): a classic opening, as in Stella By Starlight. Sometimes it arrives, sometimes it is evaded.'],
c2c:['Tritone substitute','bII7 → I instead of V7 → I: the bass slides down a half step instead of falling a fifth.'],
c3a:['Evaded II–V','The II–V promises a key, then goes elsewhere. Listen to where it “wants” to go, and to where it actually lands.'],
c3b:['Deceptive cadence V→bVI','The V lands on the bVI, a chord borrowed from minor (G7 → Ab in C): a darker, warmer surprise.'],
c3c:['Modal interchange: IVm and bVII7','Chords borrowed from the parallel minor: the minor IV (Fm in C) and the backdoor dominant bVII7 (Bb7 → C).'],
c4a:['Chains of II–V','Parallel II–Vs a step or a half step apart (Em7 A7 | Ebm7 Ab7 | Dm7): the ear follows the slide, not each key.'],
c4b:['Diminished chords as V7b9','A diminished seventh resolving up a half step works as a dominant without its root (C#o7 → Dm = A7b9 → Dm).'],
c4c:['Cadences to distant major keys','II–V–I to keys far from home on the circle of fifths: bIII, bVI, bII, #IV, bVII, VII.'],
c5a:['Vamps and turnarounds','The V goes back to its II (vamp), or the cadence leads back to the top of the form (turnaround): prolongations rather than arrivals.'],
c5b:['Altered dominants','V7 with b9, #9, b13, #5 or alt: the same function, a more tense colour. Recognise the cadence through the colour.'],
c5c:['Cadences to distant minor keys','II–V–I to minor keys far from home: the hardest arrivals to place by ear.'],
c5d:['Dominants with mixed colours','V7 with #11, or with alterations from different modes (b9 with 13, a 13 towards a minor chord): the colour of the dominant does not foretell the mode of the arrival.']},
cTitle:'Catalogue of cadences',cHint:'Pick a cadence and listen to it in real tunes. From the easiest.',catMenu:'Catalogue of cadences',exFilt:'Filter the examples',
sortBy:'Order:',sortDiff:'easiest first',sortFame:'best-known tunes first',sortOrder:'by tune',ordDiff:'easiest formulas first',ordFreq:'most common formulas first',difficulty:'Difficulty',
allLevels:'All levels',tunesWord:'tunes',showAllN:n=>`show all (${n})`,whyLevel:n=>`Why this difficulty?`,
crit:['Key changes','Distance of the keys (circle of fifths)','Evaded and deceptive cadences','Modal interchange','Unusual progressions','Modal / static harmony','Chromatic tensions','Slash chords','Diminished chords'],
profNote:'Each criterion is counted every 8 bars, so long and short tunes are compared fairly. Each bar compares this tune with the other 1,381: more cells = more of that feature. Key changes and distance count double.',backTunes:'← All tunes',
viewTranscribe:'Transcribe',txHint:'Listen and write the chords: one box per chord. Use the helps only if you need them: each one costs 5 points. Press Enter to move to the next box.',
txSection:'Section:',txWhole:'Whole tune',txPlay:'▶ Play',txHelps:'Helps:',hCol:'Function colours',hKey:'Key map',hRoot:'Bass degree',hQual:'Chord quality',
txCheck:'Check',txSolution:'Show solution',txMovable:k=>`Movable do: write the chords as if the tune were in ${k}.`,txKey:k=>`Key: ${k}.`,
txTip:'You can write Dm7, D-7 or Dmi7; Bø or Bm7b5; Co7 or Cdim7. After checking, click a box to hear your chord and then the right one.',
txScore:(ok,n,h,u)=>`${ok} right out of ${n}${h?` · ${h} with the right root`:''} · helps used: ${u}`,txSolShown:'Solution shown: try again with Start again.',txPct:p=>`Score: ${p}%`,
origKey:k=>`original: ${k}`,bars:'bars',section:'section',keyEst:'key estimated',readIn:'read in',goesHere:'→ goes here',
cadTo:(s,k,rel)=>`${s} to <b>${k}</b> (${rel})`,cadHome:(s,k)=>`${s} in the home key (<b>${k}</b>)`,interch:(b)=>`Modal interchange: <b>${b}</b>`,
shape:{'II-V-I':'II–V–I','V-I':'V–I','II-V':'II–V','V':'V7','subV-I':'subV–I','II-subV-I':'II–subV–I','viio7-I':'viio7–I'},
out:{'risolta':'resolved','evitata':'evaded','inganno V→VI':'deceptive V→VI','inganno V→bVI':'deceptive V→bVI','vamp':'vamp','catena II–V':'II–V chain','turnaround':'turnaround','prestito':'borrowed from minor'},
outLong:(o,a)=>({risolta:`resolves to ${a}`,evitata:`evaded (goes to ${a})`,turnaround:'turnaround (back to the top)',vamp:'vamp: the V goes back to the II','catena II–V':`chain of parallel II–Vs (goes to ${a})`}[o]||`deceptive (goes to ${a})`),
borrowedOut:(a,b)=>`borrowed from the parallel minor${a?`, between ${a} and ${b}`:''}`,
major:'major',minor:'minor',ofKey:'of',none:'none',other:'Other',cadences:'Cadences',interchange:'Modal interchange',blues:'blues',notBlues:'not blues',andUp:'and up',
presets:['II–V to the III','II–V–I to the minor II','Dominants of the IV','Tritone substitutes','Diminished = V7b9','Deceptive cadences','Evaded cadences','IVm and bVII7'],
noMatch:'Nothing matches these filters. Remove a filter or clear them all.',showMore:n=>`Show more (${n})`,entries:n=>`${n} entries`,
newQ:'New question',replayTonic:'Replay tonic',replayIIV:'Only the bars with ?',replayAll:'Replay all',check:'Check',review:n=>`Review mistakes (${n})`,pressNew:'Press “New question”.',noQ:'No cadences match: widen the selection.',
chooseAns:'Choose an answer first.',chooseMode:'Choose major or minor too.',correct:'Correct!',notQuite:'Not quite.',itWas:(c,o)=>`It was ${c} — ${o}.`,score:'Score',byCat:'By category',reviewing:'Reviewing your mistakes',
lesson:'Lesson',done:'done',nextLesson:'Next lesson →',lessonDone:'Lesson complete! You can go on to the next one.',lessonProg:(ok,n)=>`${ok} right out of ${n} — four right answers complete the lesson.`,
lessons:[['II–V–I to the tonic','The home cadence: the II prepares the V, the V resolves to the I. Listen to the bass falling by fifths and to the 7th of each chord sliding down a half step.'],
['II–V–I to the II (minor)','A short trip to the minor II (Dm7 in C). The II–V is “borrowed” from D minor: its II is often half-diminished and its V has a b9.'],
['II–V–I to the IV','Moving to the subdominant (F in C). Very often the I becomes I7 and works as the V of the IV.'],
['II–V–I to the VI (minor)','The relative minor (Am in C): the most common way to colour a tune with minor.'],
['Tritone substitute','bII7 → I instead of V7 → I: the bass slides down a half step instead of falling a fifth.'],
['Evaded II–V','The II–V promises a key, then goes elsewhere. Listen to where it “wants” to go, and to where it actually lands.']],
quizOpts:'Which cadence did you hear?',qDegQ:'Where does the cadence go? Choose the degree it arrives on, counted from the tonic you heard first.',qModeQ:'Is the arrival chord major or minor?',qDegIntro:'<b>How this quiz works</b><ol><li>Press <b>New question</b>. You hear the <b>tonic of the tune</b> (marked by the blue sign), then <b>a few bars of the tune</b>: the question is only about the last bars, marked <b>?</b>.</li><li>Decide <b>which degree of the key the cadence goes to</b>: II if, in C, it lands on D minor; IV if it lands on F; I if it goes back to the tonic. Under each degree you see the note it means in C.</li><li>Click the degree, then <b>Check</b>. The answer shows the cadence written out and the tune it comes from.</li></ol><p class="note">Tip: sing the tonic, then follow the bass of the last chords. “Replay tonic” and “Only the bars with ?” help you compare.</p>',
notaLabel:'Notation of the cadence in the target key',formulaHint:'Pick a formula: you get 2–3 bar passages from well-known tunes, chosen to show different outcomes. The grey chord after the cadence shows where it actually goes.',filterForm:'Filter formulas: V7/III, subV7, F#m7b5, IVm…',allTunes:'All tunes',only5:'★★★★★ only',cases:'cases',casesIn:n=>`${n} cases in the repertoire. Outcomes (click one to see only those):`,allOut:'all outcomes',noEx:'No examples.',startAgain:'Start again',inC:'in C:',inKeyArr:'→',degreesInKey:"degrees in the tune's key:",example:'Example',
showUnder:'Show under each chord:',nDeg:"Degrees in the tune's key",nBerk:'Berklee',nTarget:'Target key',playTune:'▶ Play the tune',playFrom:'Play from the selected chord',omniPh:'Search a tune, composer, cadence or progression (Dm7 G7 C · II V I)',oTunes:'Tunes',oComp:'Composers',oCads:'Cadences',oProg:'Progression',oProgN:(n,m)=>`in ${n} tunes · ${m} times`,oNone:'Nothing found',oMore:n=>`… and ${n} more`,oLoading:'Searching the tunes…',oTransp:'in any key',oDeg:'degrees in the tune’s key',oHint:'Tip: type chords (Dm7 G7 Cmaj7) or degrees (ii V I, IVm I, bVII7 I) to find every tune that contains them.',oListen:'Listen',showAn:'Show analysis',showAnT:'Show the degrees under every chord. When off, point at a chord (or select it) to read its analysis.',hnV:g=>g=='I'?'Primary dominant':`Dominant of ${g}`,hnS:g=>g=='I'?'Tritone substitute':`Tritone sub to ${g}`,hnD:g=>g=='I'?'Diminished to I':`Diminished to ${g}`,hnI:{IVm:'Minor four',Im:'Minor tonic',bVII7:'Backdoor dominant',bVIImaj7:'Flat seven',bVImaj7:'Flat six',bIIImaj7:'Flat three','bII':'Neapolitan flat two','IIm7(b5)':'Half-diminished two'},famLock:'Advanced: best after the Base level of the course',advFilt:'⚙ Advanced filters',backCat:'← By category',backFilt:'← Filters',quizSel:'🎧 Quiz on this selection',structS:'Structure',structT:'Advanced: weight of every chord and reduction of the tune',compProf:'Harmonic profile of the composer',tagsT:'Harmonic features of the tune — click to find tunes that share them',tagTunes:n=>`${n} tunes share this feature`,tagEx:'Listen to the examples →',kbBtn:'Play the chords on a keyboard',kbT:'Play a progression',kbHint:'Click the keys (or play a MIDI keyboard): the chord is recognised. Add it, then the next one.',kbAdd:'Add chord',kbClear:'Clear',kbUndo:'Remove last',kbSearch:'Search this progression',kbNone:'Play at least three notes',kbMidi:'MIDI keyboard connected',spBtn:'Deviation',spT:'How unexpected each chord is after the previous ones, compared with the whole repertoire (degrees in the home key)',spTip:(v,a,b,n)=>`Deviation ${v} · ${a} after ${b}: ${n?'about 1 time in '+n:'less than 1 time in 1,000'}`,spFirst:'first chord',spCurve:'Deviation curve: click a peak to go to the chord',pComp:'Compose',cpTitle:'Compose',cpHint:'Invent a progression: after every chord, the repertoire suggests where to go.',cpKey:'Key',cpMaj:'major',cpMin:'minor',cpPred:'Predictable',cpSurp:'Surprising',cpRand:'Surprise me',cpTape:'Possible chords, from the most probable',cpRare:n=>'a random chord among '+n+' very rare ones',cpIns2:'Insert',cpFan:'Fan',cpList:'List',cpYour:'Your progression — click a chord to go back to that point and try another branch',cpListen:'▶ Listen',cpUndo:'↶ Undo',cpReset:'Start again',cpExists:'Does this progression exist?',cpAfter:(a,b)=>`After ${a} → ${b}, the repertoire goes to…`,cpAfter1:a=>`After ${a}, the repertoire goes to…`,cpOthers:n=>`${n} more`,cpWhere:x=>`Where ${x} is found`,cpCases:n=>`${n} cases in the repertoire`,cpEx:'for example:',cpThen:'Then, usually:',cpHover:'Scroll the tape to hear a chord and see where it is found.',cpRec:'Recognised:',cpBars:'Chords per bar',cpNone:'No continuation in the repertoire: go back one chord.',cpChoose:'Choose',cpCellT:'Click to work on this bar',cpEdit:'Change this chord',cpRm:'Remove this chord',cpMsB:'Tonal milestone',cpMsT2:'Set a target chord a little further on and insert a cadence leading to it',cpOp:'Mode',cpOpStep:'One chord at a time',cpMsT:'Click to set a tonal milestone here',cpArea:'Target tonal area:',cpVD:{V:'the seventh chord on the fifth degree of the target, falling a fifth onto it.',IIV:'preparation (II) and dominant (V) towards the target: the most used in jazz.',subV:'the dominant a semitone above the target; the bass falls chromatically.',IIsubV:'preparation and tritone substitute; the bass falls by semitones.',VV:'the dominant of the dominant, then the dominant: a chain of fifths.',dim:'a diminished seventh a semitone below the target, rising onto it like a leading tone.',bd:'IVm7 and bVII7 of the target: it arrives from a tone below, a soft sound borrowed from minor.',plag:'from the IV (or IVm) of the target: the “Amen” cadence, without a leading tone.'},cpAn:'Target',cpAnT:'Set a target chord at a bar and choose the cadence that leads to it',cpAnHint:'Choose where to arrive and on which chord; then pick one of the cadences. The percentage is how often the repertoire uses that cadence to reach that chord. The cadence stays fixed: then fill the gaps with the tape.',cpPrepL:'1 bar per chord',cpPrepS:'all in 1 bar',cpIns:'Insert',cpSet:'Settings: form, key, first chord',cpApply:'Apply',cpCancel:'Cancel',cpApplyN:'Changing only the key keeps your chords; changing form, mode or first chord starts again.',cpFirst:'First chord',cpFree:'Free form',cpBarsW:'bars',cpAddBlock:'block',cpStart:'Start',cpDurT:'Length of the next chord',cpBarS:'bar',cpDone:'Form complete ✓',cpFound:'You can hear it in:',cp1:'1 per bar',cp2:'2 per bar',cpIf:x=>`If you choose ${x}`,cpTimes:n=>`${n} times in the repertoire`,cpNext:'then, usually:',cpKeyAsk:'Key',cpExS:'Exists?',cpExp:'Export',cpIrT:'Open in iReal Pro',cpIrP:'The progression opens in iReal Pro if the app is installed on this device. You can also copy the link and open it where you have the app.',cpIrO:'Open in iReal Pro',cpIrC:'Copy link',cpCopied:'Link copied',cpGiro:'Harmony Atlas progression',repMy:'My progressions',myNew:'New progression',myEmpty:'No progressions yet. Write the chords of a tune you know, or save a progression from Compose.',myDraft:'Draft',mySent:'Waiting for confirmation',myBack:'← My progressions',myTitle:'Title',myArtist:'Composer / performer',myKey:'Key',myMeter:'Metre',myAddSec:'+ Section',mySecPh:'C . Am . | F | G7 | %',myListen:'▶ Listen',mySend:'Send ⤒',myDel:'Delete',myDelQ:'Delete this progression?',myBad:n=>`${n} symbol${n==1?'':'s'} not recognised`,myFmt:'Write the chords bar by bar: | separates bars, a dot . lengthens the previous chord by one beat, % repeats the previous bar. Without dots, the chords of a bar share it equally.',myUpT:'Send this progression',myUpP:'It will be checked before it enters Harmony Atlas. Fields with * are required.',myYear:'Year',myGenre:'Genre',myOrder:'Order of the sections in the tune',myYt:'YouTube link',mySrc:'Source link (score, MuseScore…)',myHow:'How did you get the chords?',myHow1:'by ear',myHow2:'from a score',myHow3:'from a website',myName:'Your name (for the credits)',myNote:'Notes',myOk:'I transcribed the chords myself or from a free source',mySendB:'Send',myMiss:'Fill in the title, at least one section with chords, and tick the box.',mySentT:'Sent: waiting for confirmation.',myDemoT:'Demo: nothing is sent from here; on the site it goes to the teacher.',myLimit:'You have sent many progressions today: try again tomorrow.',myBy:x=>`transcribed by ${x}`,cpToMy:'Save in My progressions',myFromCp:'From Compose',followBtn:'Follow',followT:'The chart scrolls with the music and lights up the chord you hear',guessBtn:'Guess the next chord',guessT:'The music stops before each resolution: choose where it goes',guessQ:'Where does it go?',guessOk:'Right!',guessNo:x=>`No: it was ${x}`,guessSc:(a,b)=>`${a} / ${b} right`,guessEnd:'End of the tune',clickChord:'Click a chord to hear it and read its analysis.',
legII:'II (preparation)',legV:'V7 that resolves',legVN:'V7 that does not resolve',legBD:'backdoor bVII7',legO:'arrival / other',legL2:'secondary cadence',keymap:'Keys visited (click to jump):',
viewAnalysis:'Chords',viewStructure:'Structure: weight and reduction',noTree:'The structure view needs an expert tree: about 140 tunes have one (marked “tree”).',famous:'Famous tunes:',noTitle:'No tune with this title.',tree:'tree',
degreeIn:k=>`degree in ${k}`,secCad:(k,r,d,ev)=>`Secondary cadence: <b>${k}</b> (${r}) — here it is the <b>${d}</b>${ev?' (the resolution is evaded)':''}.`,noSec:'No secondary cadence on this chord.',bar:'bar',borrowedFrom:b=>`modal interchange: ${b}`,
role:{ii:'Preparation: the II of a II–V',v:'Dominant that resolves',vn:'Dominant that does not resolve (evaded, deceptive or turnaround)',bd:'Backdoor dominant (bVII7 → I)',bl:'Blues colour chord (I7 / IV7)',o:'Arrival or other chord',mi:'Modal interchange: chord borrowed from a parallel mode'},
weightAs:'Weight measured as:',wDist:'Distance to the final tonic',wPrep:'How many chords prepare it',structural:'more structural',ornamental:'more ornamental',reduction:'Reduction',skeleton:'skeleton',complete:'complete',playLevel:'▶ Play this level',clearArrows:'Clear arrows',
levelOf:(l,m,n)=>`Level ${l} of ${m} · ${n} chords`,lvlComplete:' (complete)',lvlFinal:' (final tonic only)',clickGoal:'Click a chord: arrows show the chain of its goals, up to the final tonic.',distP:(d,w)=>`distance to the final tonic: <b>${d}</b> · chords that prepare it: <b>${w}</b>`,playChain:'Play the chain of goals',
refTonic:k=>`♪ Reference: tonic of ${k}`,refOnly:'Only the starting point — not part of the cadence.',refShort:'reference only — the cadence comes next',readAs:k=>` (read as ${k})`,
nowPlaying:'Now playing:',nothing:'Nothing playing. Press ▶ Listen on an example.',
setTitle:'Settings',setMovable:'Movable do: read in C / A minor',setMovableP:'Rewrites chord symbols as if every tune were in C major or A minor. The sound stays in the original key.',setDeg:"Show degrees in the tune's key",setDegP:'Also shows each chord’s degree relative to the tune’s tonic (e.g. #IVm7b5 – VII7) under the examples and in the formulas.',setNota:'Notation of secondary cadences',setNotaP:'Used in the anthology formulas.',setLang:'Language',setTour:'Show the guided tour again',on:'On',off:'Off',
tour:[['Welcome to Harmony Atlas','The home page shows what to do today and your progress. Three pages at the top: <b>Train</b> (a five-level course and the cadences to listen to), <b>Analyse</b> (the repertoire by difficulty, to analyse or transcribe) and <b>Compose</b> (invent a chord progression). The <b>magnifier</b> 🔍 finds tunes, composers, cadences and progressions; the catalogue of cadences is in the <b>☰</b> menu.'],['Listening','<b>▶ Listen</b> plays the tonic of the tune — marked by a <b>blue sign</b>, it is only the reference — and then the cadence. In whole tunes, the <b>▶ of the player at the bottom</b> plays what you are looking at; <kbd>Space</kbd> does the same.'],['Menu and colours','The <b>☰</b> button opens settings (sound, tonic, language, saving your progress), information and this tour. Colours always mean the same function: <span style="color:var(--iiI);font-weight:600">purple = II</span>, <span style="color:var(--vI);font-weight:600">coral = V</span>, <span style="color:var(--teal);font-weight:600">green = target key</span>.']],
next:'Next',skip:'Skip',finish:'Start'},
it:{popCadS:(a,b)=>`${a} · ${b}`,popOut:(a,b)=>`${a} — arriva alla tonica senza dominante`,popCads:'Cadenze pop / modali',famNoteP:'Tipiche di pop e rock: arrivano alla tonica senza un V7.',fam_p:'Cadenze pop e modali',
pop_mix:'Cadenza misolidia bVII → I',pop_dplag:'Doppia plagale bVII → IV → I',pop_eol:'Cadenza eolia bVI → bVII → I',pop_plag:'Cadenza plagale IV → I',pop_plagm:'Plagale minore IVm → I',pop_cmed:'Mediante cromatica',
repAll:'Tutti',doShort:'Do mobile',keysT:'Scorciatoie da tastiera',keysB:'<ul><li><kbd>Spazio</kbd> suona / ferma</li><li><kbd>T</kbd> tonica</li><li><kbd>R</kbd> fondamentali (basso)</li><li><kbd>A</kbd> arpeggio</li><li><kbd>D</kbd> do mobile</li><li><kbd>←</kbd> <kbd>→</kbd> precedente / successivo</li><li><kbd>Esc</kbd> ferma</li></ul>',ytWhole:'Registrazione originale su YouTube',ytParts:'L’icona rossa rotonda accanto al nome di ogni sezione, negli accordi, apre la registrazione originale da quel punto.',lsortBy:'Ordine',lsortFame:'Più noti',msLink:'Spartito su MuseScore',nfMark:'Armonia non funzionale: analisi automatica parziale',extNoteV:'Giro armonico ricostruito da trascrizioni e dalla griglia di Chordify, verificato all’ascolto dall’insegnante. Niente link a Hooktheory o YouTube.',repPop:'Popular internazionale',repIta:'Popular italiana',extNote:'Giro armonico da una trascrizione esterna, non verificato sul disco: niente link a Hooktheory o YouTube.',repNF:'Armonia non funzionale',nfTitle:'Armonia non funzionale.',nfIntro:'Brani (pop e jazz modale) che le regole funzionali spiegano solo in parte: armonia modale, accordi di colore, cromatismo e movimento parallelo, pedale e armonia statica. Qui l’analisi automatica è parziale: ascolta prima il colore, la linea del basso e le note comuni.',
nfg_modale:'Armonia modale',nfg_colore:'Accordi di colore',nfg_cromatismo:'Cromatismo e movimento parallelo',nfg_pedale:'Pedale e armonia statica',
nfgD_modale:'Un modo mantenuto a lungo (dorico, misolidio, lidio…): la tonica è un colore, non la meta di una cadenza.',nfgD_colore:'sus, add9, maj7#11 e accordi estesi scelti per il suono più che per la funzione.',nfgD_cromatismo:'Accordi che scivolano per semitoni o toni, o si muovono in parallelo, senza rapporti dominante–tonica.',nfgD_pedale:'Una nota di basso tenuta sotto accordi che cambiano, o un accordo tenuto per molte battute.',
nfWarnT:'Analisi automatica parziale.',nfWarnJ:a=>`Brano jazz modale (gruppo: ${a}): le regole funzionali leggono i lunghi accordi modali come dominanti o prestiti. Considera colori ed etichette qui sotto come approssimativi.`,nfWarn:(a,b)=>`Le regole funzionali spiegano solo il ${a}% degli accordi (gruppo: ${b}). Gli accordi senza ruolo non sono errori: ascolta colore, linea del basso e note comuni.`,ytFrom:(a,b)=>`originale da ${a}`,addedSec:a=>`Sezioni aggiunte da una trascrizione esterna (non allineate al disco): ${a}.`,verifySec:a=>`Da verificare (la trascrizione differisce da Hooktheory): ${a}.`,subtitle:'Mappe tonali ed ear training sui brani',about:'Informazioni',settings:'Impostazioni',beginner:'Principiante',intermediate:'Intermedio',expert:'Esperto',wholeTune:'♪ Esplora un brano intero',loading:'Carico il catalogo…',
bTitle:'Impara le cadenze, passo dopo passo',bHint:'Sei brevi lezioni. In ognuna: leggi l’idea, ascolta tre esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz di 5 domande. Quattro risposte giuste completano la lezione.',
prev3:'← Precedenti',more3:'Altri 3 esempi →',lessonQuiz:'Quiz della lezione',anthology:'Antologia di esempi',quiz:'Quiz d’ascolto',catalogue:'Esplora il catalogo',
iQuizHint:'Scegli i gradi di arrivo e gli esiti da esercitare. Senti la tonica, poi una cadenza: verso quale grado va?',eQuizHint:'Le domande vengono dalle cadenze che corrispondono ai filtri di “Esplora il catalogo”.',askMode:'chiedi anche se l’arrivo è maggiore o minore',
searchTune:'Cerca un titolo o un autore: Stella, Monk…',filters:'Filtri',fQuick:'Esempi rapidi',fKind:'Cosa cerchi',fTarget:'Tonalità di arrivo (grado rispetto alla tonica)',fMode:'Modo della tonalità di arrivo',fShape:'Forma',fOutcome:'Esito',fTens:'Tensioni del V',fBorrow:'Prestiti (interscambio modale)',fStyle:'Stile',fFame:'Notorietà del brano',fForm:'Forma del brano',clear:'Azzera i filtri',
tuneTitle:'I brani per difficoltà',tuneHint:'Tutti i 1.382 brani in cinque livelli di difficoltà, prima i più noti. Aprine uno per vedere l’analisi battuta per battuta, le voci interne, il circolo delle quinte e, per circa 140 brani, la struttura degli esperti; oppure trascrivilo a orecchio.',typeTitle:'Cerca un titolo o un autore: Autumn Leaves, Monk, Jobim…',
footer:'Dati: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), discografia di Tom Lord; brani pop: Hooktheory TheoryTab (solo l’armonia). L’analisi è automatica: va letta con occhio critico.',tempo:'Tempo',
listen:'▶ Ascolta',cadOnly:'Solo cadenza',tonic:'Tonica',setMet:'Posizione nella frase',setMetP:'Deviazione e Compose considerano anche dove cade un accordo: battuta 1–4 di un ciclo di 4, e inizio o metà battuta. Un V7 sulla prima battuta di una frase, o un I sulla seconda, è più raro dello stesso accordo altrove.',roots:'Bassi',ba:'Basso + accordo',baTip:'Basso e accordo: prima la fondamentale nel grave, poi l’accordo sopra',rootsTip:'Solo fondamentali: senti solo il movimento del basso',arp:'Arpeggio',arpTip:'Arpeggio: senti le note di ogni accordo una alla volta, dal basso verso l’alto',setTon:'Tonica di riferimento',setVoic:'Registro voicing',voicG:'Grave',voicA:'Acuto',voicO:'Semplice',setVoicP:'Come sono disposti gli accordi quando suona un giro. Grave e Acuto: voicing jazz senza fondamentale (A/B) con condotta delle parti, cioè ogni voce va alla nota più vicina e la 7ª scende alla 3ª; il basso suona la fondamentale a parte. Grave: nota più grave tra Do3 e Si3. Acuto: tutte le note tra Fa3 e La4. Semplice: la disposizione stretta di prima, senza condotta delle parti.',setTonP:'Ciò che senti prima di ogni esempio: sempre una semplice triade maggiore o minore, senza estensioni jazz.',tonChord:'Accordo',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Apri il brano intero',
viewTracks:'Mappa tonale',scheda:'Scheda armonica',schedaNone:'Nessuna caratteristica armonica particolare.',schedaBack:'← Scheda armonica',tkPrev:'Accordo precedente',tkNext:'Accordo successivo',tkPlay:'▶ Riproduci',tkPause:'❚❚ Pausa',tkWatch:'Guarda',tkGuess:'Indovina',tkAll:'Tutto il brano',tkGhost:'Strade non prese',tkTitle:'Aree tonali come binari',tkPas:'di passaggio',tkSur:(r,p)=>`Sorpresa: strada ${r} (${p}%)`,tkRare:'rara',tkOther:'Altre aree',tkHome:'casa',tkRel:'relativa',tkExt:'Estendi la mappa tonale',tkGhostK:'regione fantasma',tkExp:k=>`attesa: ${k}`,tkFnN:{T:'tonica',Tw:'tonica debole (prolungamento)',Ts:'sostituto di tonica (inganno)',S:'sottodominante',D:'dominante',P:'anello di catena (preparazione)',pas:'di passaggio'},tkFifths:'quinte',tkFrom:b=>`da batt. ${b}`,tkIn:'in',viewVoices:'Guide tones',voHint:'La linea delle note guida: 3ª e 7ª di ogni accordo, scegliendo sempre la nota più vicina (spesso un semitono, o la stessa nota tenuta). Scegli da dove parte e se vedere una linea o entrambe.',voStart:'Parti da:',vo3:'3ª',vo7:'7ª',voLines:'Mostra:',voOne:'una linea',voTwo:'due linee',voBass:'▶ Basso + linea',voOnly:'▶ Solo linea',voNote:'Clicca una nota per sentirla con il suo basso. Negli accordi di sesta si usa la 6ª, nelle triadi la fondamentale, nei sus la 4ª; negli m7b5 si può usare anche la b5.',
c5Title:'Circolo delle quinte: tonalità toccate',c5Play:'▶ Suona da questa battuta',c5InKey:'Tonalità:',c5Toward:'cadenza verso',c5Side:'Il circolo e questo riquadro seguono la musica. Sposta il cursore per scegliere da dove partire.',c5Hint:'Le frecce mostrano ogni spostamento di tonalità, con la cadenza che ci porta; le frecce vecchie sbiadiscono. Un anello tratteggiato indica una tonalità preparata ma mai raggiunta (cadenza evitata). Muovi il cursore o suona il brano.',homeTitle:'Da dove vuoi cominciare?',hWelcome:'Bentornato',hProg:'I tuoi progressi',hFirstQ:'Fai il primo quiz per riempire l’anello',revLes:'ripassa',hOf:'su',hCadOk:'cadenze riconosciute',hAcc30:(a,n)=>a+'% di risposte giuste · '+n+' negli ultimi 30 giorni',hNoAns:'Ancora nessuna risposta ai quiz',hTunesN:n=>n==1?'brano analizzato':'brani analizzati',hCompsN:n=>n==1?'giro composto':'giri composti',hLast:'Ultimo:',hNoneYet:'Ancora nessuno',hCompCur:'Uno in corso',hStreak:'Giorni di fila',hWeek:'Risposte questa settimana',hAcc:'Risposte giuste',hAccN:'ultimi 30 giorni',hDays:n=>n==1?'giorno':'giorni',hRecent:'Attività recenti',hNoRecent:'Ancora niente: apri un brano o inizia una lezione.',hTrend:'Andamento dei quiz',hTrendN:'Risposte giuste per settimana',hNoTrend:'Il grafico compare dopo qualche risposta ai quiz.',hTryT:'Un brano per te',hOpenB:'Apri',hCompT:'Il tuo giro',hCompN:n=>`${n} accordi`,hLessT:'Lezione',hTuneT:'Brano',setData:'I tuoi progressi',helpMode:'Aiuto: mostra i suggerimenti su questa pagina',sndT:'Suono',sndP:'Pianoforte',sndS:'Synth',useT:'Modalità tester',useOn:'Attiva: questo browser invia conteggi d’uso anonimi (quali pagine e funzioni usi, quante volte). Niente nomi, niente e-mail, niente risposte.',useOff:'Non attiva. Se partecipi, il sito invia conteggi d’uso anonimi (quali pagine e funzioni usi): ci aiuta a capire cosa migliorare.',useStart:'Partecipa al test',useStop:'Esci dal test',useNow:'Non ancora inviati:',useHi:'Modalità tester attiva: grazie! Verranno inviati conteggi d’uso anonimi. Puoi uscire dal test nelle Impostazioni.',useBye:'Modalità tester disattivata.',setDataP:'I progressi restano solo in questo browser. Salvali in un file per tenerne una copia o portarli su un altro dispositivo.',setSave:'Salva i progressi',setLoad:'Carica i progressi',setReset:'Azzera i progressi',setReset2:'Conferma: cancella tutti i progressi',setResetOk:'Progressi azzerati: si riparte da Primi passi.',setLoaded:'Progressi caricati.',setBad:'Questo file non contiene progressi di Harmony Atlas.',hToday:'Oggi, 5 minuti',hTodayDue:n=>`${HMAX} domande: prima ${n==1?'la cadenza che hai sbagliato':'le '+n+' cadenze che hai sbagliato'}, poi cadenze nuove`,hTodayNew:()=>`${HMAX} domande sulle cadenze del tuo livello`,hTodayFirst:()=>`${HMAX} domande per capire da dove partire`,hTodayCats:'Ti allenerai su:',hStart:'Inizia',hQn:(a,b)=>`Domanda ${a} di ${b}`,hDone:'Fatto per oggi ✓ Torna domani, oppure continua.',hMore:'Continua',hMap:'Progressi',hMapSum:(a,b)=>`Cadenze riconosciute: ${a} su ${b}`,hMapLeg:['mai ascoltata','da allenare','quasi','riconosciuta'],hMapProg:'Legenda:',hMapHint:'Ogni risposta ai quiz aggiorna la mappa. Clicca le cadenze che vuoi allenare (o i puntini di una riga per prenderla tutta): esempi e quiz useranno solo quelle. Se non selezioni nulla, ti alleni sulle cadenze “da allenare” e “quasi”.',hRec:'Un brano per te',hRecWhy:'Livello adatto a te · contiene:',hOther:'Un altro',hOpen:'Apri',hExplore:'Esplora',dTrain:'Allena',dAnalyse:'Analizza',dCompose:'Componi',homeComp:'Costruisci il tuo giro armonico scegliendo accordo dopo accordo tra quelli che suggerisce il repertorio.',hPath:'Il tuo percorso',hPathN:(a,b)=>a+(a==1?' lezione completata su ':' lezioni completate su ')+b,homeLearn:'Un corso passo per passo: dalle cadenze di base alle più difficili, con esempi e quiz.',homeCad:'Esercitati su un tipo di cadenza, scelto per formula o con i filtri.',homeTunes:'1.382 brani per difficoltà: analizzali battuta per battuta o trascrivili a orecchio.',
contTitle:'Riprendi da dove eri rimasto:',continueB:'Continua →',toQuiz:'Passa al quiz →',stepEx:'Ascolta gli esempi',stepQuiz:'Quiz',
lHintGs:'Sei tappe, da Primi passi a Esperto. In ogni lezione: ascolta gli esempi, poi fai il quiz.',lHintFs:'Scegli i brani e le cadenze, poi esercitati.',howWorks:'Come funziona?',
tabFormula:'Per categoria',tabFilters:'Con i filtri',moreFilters:'Altri filtri',tuneHintS:'Cinque livelli di difficoltà: clicca un numero per filtrare, di nuovo per vederli tutti.',
playBtn:'Suona',stopBtn:'Stop',ready:'Pronto:',lastPlayed:'Ultimo ascolto:',fromBar:b=>`dalla batt. ${b}`,playHint:'▶ nel lettore in basso suona dall’accordo selezionato.',
diffN:n=>`Difficoltà ${n}/5`,eQuizHintN:n=>`Domande sulle ${n} cadenze selezionate in “Con i filtri”.`,c5TitleS:'Circolo delle quinte',c5Zoom:'Ingrandisci il circolo',lastCad:'Ultima cadenza',
voListen:'Ascolta:',voBassS:'basso + linea',voOnlyS:'solo linea',guideTitle:'Guida alla notazione Berklee',gIntro:'Come sono etichettati gli accordi in questo sito, con esempi in Do maggiore (o La minore). Premi ▶ per sentire la tonica e poi la successione.',gCmpT:'Berklee e le altre notazioni',gCmpP:'La stessa cadenza nelle quattro notazioni che puoi scegliere nelle impostazioni.',gChords:'Accordi',gClassical:'Classica',gLocal:'Tonalità locale',inAm:'in La minore',rateLabel:'Il tuo giudizio',rateUp:'Mi piace: aggiungi ai preferiti',rateDown:'Non fa per me: escludilo dagli esercizi',favs:'Preferiti',disliked:'Non mi piacciono',noFav:'Ancora nessun preferito: apri un brano e clicca ☆ per aggiungerlo.',favAdd:'Aggiungi ai preferiti',favOn:'Preferito',onlyFavs:'solo i miei preferiti',fbLabel:'Il tuo parere',fb_like:'Mi piace',fb_hard:'Troppo difficile',fb_easy:'Troppo facile',fb_unclear:'Cadenza non chiara',fbUnclearTune:'Analisi non chiara',fbThanks:'Grazie!',fbSent:'La segnalazione è stata registrata in forma anonima.',fbLocal:'Salvato in questo browser.',
qCtxHint:'Prima 4 battute di contesto, poi le battute con il ? — la domanda riguarda solo quelle.',qFrom:(b,t)=>`Esempio da batt. ${b} di «${t}»`,rngLab:b=>`Batt. ${b}`,q2Title:'Quiz',q2N:(i,n)=>`Domanda ${i} di ${n}`,q2Ty:['','Accordo successivo','Cadenza che risolve','Cadenza evitata','Cadenza a cascata','Colore del dominante'],q2Replay:'Riascolta',q2FromSec:s=>`Dall’inizio di ${s}`,q2P1:'Qual è l’accordo con il ?',q2P2:'Dove risolve la cadenza?',q2P3:e=>`Il dominante non va su ${e}, come ci si aspetterebbe. Quale accordo arriva?`,q2P4:'Catena di dominanti: qual è l’anello successivo?',q2P5:'Quale colore ha questo dominante?',q2Was:(s,d)=>`Era ${s} (${d}).`,q2Cmp:'Ascolta le tre a confronto',q2Open:t=>`Apri «${t}» a queste battute`,q2Next:'Avanti',q2End:'Vedi il risultato',q2Done:(o,n)=>`${o} rispost${o==1?'a giusta':'e giuste'} su ${n}`,q2Again:'Altre domande',q2Lv:l=>`Livello raggiunto: ${l}`,q2Tunes:'Brani su cui esercitarti',q2Less:'Da approfondire in Allena',q2Go:'Vai alla lezione',q2Len:'Domande:',q2Diff:'Difficoltà',rngPlay:'Ascolta queste battute',rngAll:'Tutto il brano',statsTitle:'Statistiche del repertorio',stIntro:'Cosa raccontano 1.382 standard jazz su cadenze e modulazioni. Clicca un grafico per arrivare ai brani o alle cadenze che lo compongono.',
st1T:'Mappa delle modulazioni',st1P:'Ogni spostamento verso una nuova tonalità, in tutti i brani, letto come se ogni brano fosse in Do maggiore (o La minore). Più la freccia è spessa, più brani fanno quel percorso; più il cerchio è scuro, più brani toccano quella tonalità.',st1Top:'Frecce mostrate:',st1Click:'Clicca una freccia per vedere quali brani fanno quel percorso.',homeKey:'tonalità d’impianto',
st2T:'Quanto è diffusa ogni cadenza',st2P:'Una barra per categoria: la lunghezza è il numero di brani in cui compare, la parte verde la quota di casi che risolvono. Clicca per ascoltarne gli esempi.',
st3T:'Cosa succede quando una dominante non risolve',st3P:'Per ogni categoria di V7, la quota di ciascun esito. Clicca un colore per ascoltare quei casi.',
st4T:'Profilo armonico di un compositore',st4P:'Come i brani di un compositore si confrontano con tutto il repertorio sui nove criteri di difficoltà, e quali cadenze usa più della media.',
composer:'Compositore:',avgDiff:'difficoltà media',more:'più della media',less:'meno della media',compNote:'Barra: la media del compositore. Linea nera: la media di tutto il repertorio.',typCad:'Cadenze usate più della media (× quante volte)',
fam_V:'Dominanti V7 (con o senza il loro II)',fam_subV:'Sostituti di tritono',fam_viio7:'Diminuiti con funzione di dominante',fam_i:'Prestiti (interscambio modale)',
famNoteS:'Vengono riconosciuti solo quando risolvono, quindi la quota risolta non è indicata.',famNoteI:'I prestiti sono colori, non cadenze: nessuna quota risolta.',
catHint:'Ogni categoria riunisce la stessa dominante verso la stessa meta, con o senza il suo II e con qualunque tensione. Scegline una nel grafico.',catChartT:'Tutte le categorie',
legRes:'risolve',legUnres:'non risolve',legLen:'lunghezza = numero di brani',thLabel:'Mostra:',thN:n=>`in almeno ${n} brani`,thAll:'tutte',ordDiffC:'prima le più facili',ordFreqC:'prima le più diffuse',
catCount:(n,t)=>`${n} ${n=='1'?'caso':'casi'} in ${t} ${t=='1'?'brano':'brani'}.`,variant:'Variante:',allVar:'tutte',withII:'con il II',iiVar:{mM:'IIm7 verso il maggiore',hm:'IIm7(b5) verso il minore',mm:'IIm7 verso il minore',hM:'IIm7(b5), risolve in maggiore'},loanII:(k,z)=>`Cadenza secondaria: II–V verso <b>${k}</b>, risolve in <b>${z}</b>`,withoutII:'senza il II',pLearn:'Impara',doLabel:'Do mobile (Do / Lam)',doTip:'Mostra ogni accordo come se il brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale. Scorciatoia: D',doKey:'D',borrowedShort:'prestito',pCad:'Cadenze',pTunes:'Brani',menu:'Menu',lTitle:'Allena l’orecchio alle cadenze',mGuided:'Corso guidato',mFree:'Quiz a scelta',
lHintG:'Comincia da Primi passi, poi sali i cinque livelli. In ogni lezione: leggi l’idea, ascolta gli esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz: quattro risposte giuste su cinque completano la lezione. Gli esempi vengono da brani della difficoltà giusta.',
lHintF:'Scegli quanto devono essere difficili i brani, quanti, e quali cadenze: ottieni esempi e un quiz su quel materiale.',
fTuneDiff:'Difficoltà dei brani',fHowMany:'Quanti brani (prima i più noti)',fCadLevel:'Cadenze',allOfThem:'tutti',upTo:l=>`fino a: ${l}`,freeCount:n=>`${n} esempi`,fSel:n=>n==1?'1 cadenza selezionata':n+' cadenze selezionate',fAutoWeak:'Nessuna selezione: cadenze da allenare e quasi',fAutoL1:'Nessuna selezione: cadenze della prima riga',fRow:'seleziona tutta la riga',fClr:'Azzera la selezione',fHard:'Anche esempi difficili (brani meno noti, cadenze evitate, accordi alterati, ritmo veloce)',
levels:['Primi passi','Primo livello','Base','Intermedio','Avanzato','Esperto'],tuneLevel:'livello del brano',
levelDone:l=>`Livello completato: ${l}!`,nextLevel:'Livello successivo →',tryTunes:'♪ Trascrivi un brano di questo livello',
les:{c0a:['II–V–I in maggiore','La cadenza di casa: il II prepara il V, il V risolve sul I. Ascolta il basso che scende per quinte e la settima di ogni accordo che scende di semitono.'],
c0b:['II–V–I in minore','Lo stesso percorso in tonalità minore: il II è semidiminuito (m7b5), il V ha spesso la b9 e l’arrivo è un accordo minore. Più scuro e più teso.'],
c0c:['Cadenza d’inganno V→VI','Il V promette la tonica ma arriva sul VI (G7 → Am in Do). Il basso sale di grado invece di scendere di quinta: una sorpresa che fa proseguire la musica.'],
c1a:['II–V–I verso il IV','Il passaggio alla sottodominante (Fa in Do). Molto spesso il I diventa I7 e funziona da V del IV.'],
c1b:['II–V–I verso il VI (minore)','La relativa minore (Am in Do): il modo più comune per colorare un brano di minore.'],
c1c:['Dominanti secondarie (V–I)','Una dominante senza il suo II, diretta verso un grado della tonalità: V7/II, V7/IV, V7/V, V7/VI. Ascolta la sensibile che sale di semitono.'],
c2a:['II–V–I verso il II (minore)','Una breve visita al II minore (Dm7 in Do). Il II–V è preso in prestito da Re minore: spesso il II è semidiminuito e il V ha la b9.'],
c2b:['II–V verso il III','Verso il III minore (Em in Do, Dm in Sib): un inizio classico, come in Stella By Starlight. A volte arriva, a volte viene evitato.'],
c2c:['Sostituto di tritono','bII7 → I invece di V7 → I: il basso scende di semitono invece di scendere di quinta.'],
c3a:['II–V evitato','Il II–V promette una tonalità, poi va altrove. Ascolta dove “vorrebbe” andare e dove arriva davvero.'],
c3b:['Cadenza d’inganno V→bVI','Il V arriva sul bVI, accordo preso dal minore (G7 → Ab in Do): una sorpresa più scura e calda.'],
c3c:['Interscambio modale: IVm e bVII7','Accordi presi dal minore parallelo: il IV minore (Fm in Do) e la dominante backdoor bVII7 (Bb7 → C).'],
c4a:['Catene di II–V','II–V paralleli a distanza di tono o semitono (Em7 A7 | Ebm7 Ab7 | Dm7): l’orecchio segue lo scivolamento, non ogni tonalità.'],
c4b:['Diminuiti come V7b9','Un accordo di settima diminuita che sale di semitono funziona da dominante senza fondamentale (C#o7 → Dm = A7b9 → Dm).'],
c4c:['Cadenze verso tonalità maggiori lontane','II–V–I verso tonalità lontane sul circolo delle quinte: bIII, bVI, bII, #IV, bVII, VII.'],
c5a:['Vamp e turnaround','Il V torna sul suo II (vamp), oppure la cadenza riporta all’inizio della forma (turnaround): prolungamenti più che arrivi.'],
c5b:['Dominanti alterate','V7 con b9, #9, b13, #5 o alt: stessa funzione, colore più teso. Riconosci la cadenza attraverso il colore.'],
c5c:['Cadenze verso tonalità minori lontane','II–V–I verso tonalità minori lontane: gli arrivi più difficili da collocare a orecchio.'],
c5d:['Dominanti con colori misti','V7 con #11, oppure con alterazioni di modi diversi (b9 e 13 insieme, 13 verso un accordo minore): il colore del dominante non anticipa il modo dell’arrivo.']},
cTitle:'Tutte le cadenze',cHint:'Scegli una cadenza e ascoltala in brani veri. Dalle più facili.',catMenu:'Tutte le cadenze',exFilt:'Filtra gli esempi',
sortBy:'Ordine:',sortDiff:'prima le più facili',sortFame:'prima i brani più noti',sortOrder:'per brano',ordDiff:'prima le formule più facili',ordFreq:'prima le formule più comuni',difficulty:'Difficoltà',
allLevels:'Tutti i livelli',tunesWord:'brani',showAllN:n=>`mostra tutti (${n})`,whyLevel:n=>`Perché questa difficoltà?`,
crit:['Cambi di tonalità','Distanza delle tonalità (circolo delle quinte)','Cadenze evitate e d’inganno','Interscambio modale','Successioni insolite','Armonia modale / statica','Tensioni cromatiche','Slash chord','Accordi diminuiti'],
profNote:'Ogni criterio è contato ogni 8 battute, così brani lunghi e corti si confrontano in modo equo. Ogni barra confronta questo brano con gli altri 1.381: più caselle = più presenza di quell’aspetto. Cambi di tonalità e distanza contano il doppio.',backTunes:'← Tutti i brani',
viewTranscribe:'Trascrivi',txHint:'Ascolta e scrivi le sigle: una casella per accordo. Usa gli aiuti solo se servono: ognuno costa 5 punti. Premi Invio per passare alla casella successiva.',
txSection:'Sezione:',txWhole:'Tutto il brano',txPlay:'▶ Suona',txHelps:'Aiuti:',hCol:'Colori di funzione',hKey:'Mappa delle tonalità',hRoot:'Grado del basso',hQual:'Qualità dell’accordo',
txCheck:'Controlla',txSolution:'Mostra la soluzione',txMovable:k=>`Do mobile: scrivi le sigle come se il brano fosse in ${k}.`,txKey:k=>`Tonalità: ${k}.`,
txTip:'Puoi scrivere Dm7, D-7 o Dmi7; Bø o Bm7b5; Co7 o Cdim7. Dopo il controllo, clicca una casella per sentire il tuo accordo e poi quello giusto.',
txScore:(ok,n,h,u)=>`${ok} giusti su ${n}${h?` · ${h} con la fondamentale giusta`:''} · aiuti usati: ${u}`,txSolShown:'Soluzione mostrata: riprova con Ricomincia.',txPct:p=>`Punteggio: ${p}%`,
origKey:k=>`originale: ${k}`,bars:'batt.',section:'sezione',keyEst:'tonalità stimata',readIn:'letto in',goesHere:'→ va qui',
cadTo:(s,k,rel)=>`${s} verso <b>${k}</b> (${rel})`,cadHome:(s,k)=>`${s} nella tonalità d’impianto (<b>${k}</b>)`,interch:(b)=>`Interscambio modale: <b>${b}</b>`,
shape:{'II-V-I':'II–V–I','V-I':'V–I','II-V':'II–V','V':'V7','subV-I':'subV–I','II-subV-I':'II–subV–I','viio7-I':'viio7–I'},
out:{'risolta':'risolta','evitata':'evitata','inganno V→VI':'inganno V→VI','inganno V→bVI':'inganno V→bVI','vamp':'vamp','catena II–V':'catena di II–V','turnaround':'turnaround','prestito':'prestito dal minore'},
outLong:(o,a)=>({risolta:`risolve su ${a}`,evitata:`evitata (va su ${a})`,turnaround:'turnaround (torna all’inizio)',vamp:'vamp: il V torna sul II','catena II–V':`catena di II–V paralleli (va su ${a})`}[o]||`inganno (va su ${a})`),
borrowedOut:(a,b)=>`prestito dal minore parallelo${a?`, tra ${a} e ${b}`:''}`,
major:'maggiore',minor:'minore',ofKey:'di',none:'nessuna',other:'Altro',cadences:'Cadenze',interchange:'Interscambio modale',blues:'blues',notBlues:'non blues',andUp:'e oltre',
presets:['II–V verso il III','II–V–I verso il II minore','Dominanti del IV','Sostituti di tritono','Diminuiti = V7b9','Cadenze d’inganno','Cadenze evitate','IVm e bVII7'],
noMatch:'Nessun risultato con questi filtri. Togli un filtro o azzerali.',showMore:n=>`Mostra altri (${n})`,entries:n=>`${n} voci`,
newQ:'Nuova domanda',replayTonic:'Riascolta la tonica',replayIIV:'Solo le battute con ?',replayAll:'Riascolta tutto',check:'Controlla',review:n=>`Ripassa gli errori (${n})`,pressNew:'Premi “Nuova domanda”.',noQ:'Nessuna cadenza corrisponde: allarga la selezione.',
chooseAns:'Scegli prima una risposta.',chooseMode:'Scegli anche maggiore o minore.',correct:'Giusto!',notQuite:'Non esattamente.',itWas:(c,o)=>`Era ${c} — ${o}.`,score:'Punteggio',byCat:'Per categoria',reviewing:'Stai ripassando i tuoi errori',
lesson:'Lezione',done:'fatta',nextLesson:'Lezione successiva →',lessonDone:'Lezione completata! Puoi passare alla successiva.',lessonProg:(ok,n)=>`${ok} giuste su ${n} — quattro risposte giuste completano la lezione.`,
lessons:[['II–V–I verso la tonica','La cadenza di casa: il II prepara il V, il V risolve sul I. Ascolta il basso che scende per quinte e la settima di ogni accordo che scende di semitono.'],
['II–V–I verso il II (minore)','Una breve visita al II minore (Dm7 in Do). Il II–V è “preso in prestito” da Re minore: spesso il II è semidiminuito e il V ha la b9.'],
['II–V–I verso il IV','Il passaggio alla sottodominante (Fa in Do). Molto spesso il I diventa I7 e funziona da V del IV.'],
['II–V–I verso il VI (minore)','La relativa minore (Am in Do): il modo più comune per colorare un brano di minore.'],
['Sostituto di tritono','bII7 → I invece di V7 → I: il basso scende di semitono invece di scendere di quinta.'],
['II–V evitato','Il II–V promette una tonalità, poi va altrove. Ascolta dove “vorrebbe” andare e dove arriva davvero.']],
quizOpts:'Quale cadenza hai sentito?',qDegQ:'Dove va la cadenza? Scegli il grado su cui arriva, contato dalla tonica che hai sentito per prima.',qModeQ:'L’accordo di arrivo è maggiore o minore?',qDegIntro:'<b>Come funziona questo quiz</b><ol><li>Premi <b>Nuova domanda</b>. Senti la <b>tonica del brano</b> (segnalata dal riquadro blu), poi <b>alcune battute del brano</b>: la domanda riguarda solo le ultime, segnate con <b>?</b>.</li><li>Decidi <b>verso quale grado della tonalità va la cadenza</b>: II se, in Do, arriva su Re minore; IV se arriva su Fa; I se torna alla tonica. Sotto ogni grado vedi la nota che corrisponde in Do.</li><li>Clicca il grado, poi <b>Controlla</b>. La risposta mostra la cadenza scritta e il brano da cui viene.</li></ol><p class="note">Consiglio: canta la tonica, poi segui il basso degli ultimi accordi. “Riascolta la tonica” e “Solo le battute con ?” aiutano a confrontare.</p>',
notaLabel:'Grafia della cadenza nella tonalità di arrivo',formulaHint:'Scegli una formula: ottieni passaggi di 2–3 battute da brani noti, scelti per mostrare esiti diversi. L’accordo grigio dopo la cadenza mostra dove va davvero.',filterForm:'Filtra le formule: V7/III, subV7, F#m7b5, IVm…',allTunes:'Tutti i brani',only5:'Solo ★★★★★',cases:'casi',casesIn:n=>`${n} casi nel repertorio. Esiti (clicca per vedere solo quelli):`,allOut:'tutti gli esiti',noEx:'Nessun esempio.',startAgain:'Ricomincia',inC:'in Do:',inKeyArr:'→',degreesInKey:'gradi nella tonalità del brano:',example:'Esempio',
showUnder:'Sotto ogni accordo:',nDeg:'Gradi nella tonalità del brano',nBerk:'Berklee',nTarget:'Tonalità di arrivo',playTune:'▶ Suona il brano',playFrom:'Suona dall’accordo selezionato',omniPh:'Cerca brano, autore, cadenza o giro (Dm7 G7 C · II V I)',oTunes:'Brani',oComp:'Autori',oCads:'Cadenze',oProg:'Giro armonico',oProgN:(n,m)=>`in ${n} brani · ${m} volte`,oNone:'Nessun risultato',oMore:n=>`… e altri ${n}`,oLoading:'Cerco nei brani…',oTransp:'in qualsiasi tonalità',oDeg:'gradi nella tonalità del brano',oHint:'Suggerimento: scrivi accordi (Dm7 G7 Cmaj7) o gradi (ii V I, IVm I, bVII7 I) per trovare tutti i brani che li contengono.',oListen:'Ascolta',showAn:'Mostra analisi',showAnT:'Mostra i gradi sotto ogni accordo. Se è spento, passa sopra un accordo (o selezionalo) per leggerne l’analisi.',hnV:g=>g=='I'?'Dominante principale':`Dominante del ${g}`,hnS:g=>g=='I'?'Sostituto di tritono':`Sostituto di tritono verso il ${g}`,hnD:g=>g=='I'?'Diminuito verso il I':`Diminuito verso il ${g}`,hnI:{IVm:'Quarto grado minore',Im:'Tonica minore',bVII7:'Dominante backdoor',bVIImaj7:'Settimo grado abbassato',bVImaj7:'Sesto grado abbassato',bIIImaj7:'Terzo grado abbassato','bII':'Secondo napoletano','IIm7(b5)':'Secondo semidiminuito'},famLock:'Avanzate: consigliate dopo il livello Base del corso',advFilt:'⚙ Filtri avanzati',backCat:'← Per categoria',backFilt:'← Filtri',quizSel:'🎧 Quiz su questa selezione',structS:'Struttura',structT:'Avanzato: peso di ogni accordo e riduzione del brano',compProf:'Profilo armonico del compositore',tagsT:'Caratteristiche armoniche del brano: clicca per trovare i brani che le condividono',tagTunes:n=>`${n} brani hanno questa caratteristica`,tagEx:'Ascolta gli esempi →',kbBtn:'Suona gli accordi su una tastiera',kbT:'Suona un giro armonico',kbHint:'Clicca i tasti (o suona una tastiera MIDI): l’accordo viene riconosciuto. Aggiungilo, poi passa al successivo.',kbAdd:'Aggiungi accordo',kbClear:'Cancella',kbUndo:'Togli l’ultimo',kbSearch:'Cerca questo giro',kbNone:'Suona almeno tre note',kbMidi:'Tastiera MIDI collegata',spBtn:'Deviazione',spT:'Quanto è inatteso ogni accordo dopo i precedenti, rispetto a tutto il repertorio (gradi nella tonalità d’impianto)',spTip:(v,a,b,n)=>`Deviazione ${v} · ${a} dopo ${b}: ${n?'circa 1 volta su '+n:'meno di 1 volta su 1.000'}`,spFirst:'primo accordo',spCurve:'Curva della deviazione: clicca un picco per andare all’accordo',pComp:'Compose',cpTitle:'Componi',cpHint:'Inventa un giro armonico: dopo ogni accordo, il repertorio ti suggerisce dove andare.',cpKey:'Tonalità',cpMaj:'maggiore',cpMin:'minore',cpPred:'Prevedibile',cpSurp:'Sorprendente',cpRand:'Sorprendimi',cpTape:'Accordi possibili, dal più probabile',cpRare:n=>'un accordo a caso tra '+n+' molto rari',cpIns2:'Inserisci',cpFan:'Raggiera',cpList:'Elenco',cpYour:'Il tuo giro — clicca un accordo per tornare a quel punto e provare un altro ramo',cpListen:'▶ Ascolta',cpUndo:'↶ Annulla',cpReset:'Ricomincia',cpExists:'Questo giro esiste già?',cpAfter:(a,b)=>`Dopo ${a} → ${b}, nel repertorio viene…`,cpAfter1:a=>`Dopo ${a}, nel repertorio viene…`,cpOthers:n=>`altre ${n}`,cpWhere:x=>`Dove si trova ${x}`,cpCases:n=>`${n} casi nel repertorio`,cpEx:'per esempio:',cpThen:'Dopo, di solito:',cpHover:'Scorri il nastro per ascoltare un accordo e vedere dove si trova.',cpRec:'Riconosciuto:',cpBars:'Accordi per battuta',cpNone:'Nessuna continuazione nel repertorio: torna indietro di un accordo.',cpChoose:'Scegli',cpCellT:'Clicca per lavorare su questa battuta',cpEdit:'Cambia questo accordo',cpRm:'Togli questo accordo',cpMsB:'Tappa tonale',cpMsT2:'Fissa un accordo d’arrivo poco più avanti e inserisci una cadenza che ci porta',cpOp:'Modalità',cpOpStep:'Un accordo alla volta',cpMsT:'Clicca per fissare qui una tappa tonale',cpArea:'Area tonale d’arrivo:',cpVD:{V:'l’accordo di settima sul V grado della meta, che scende di quinta su di essa.',IIV:'preparazione (II) e dominante (V) verso la meta: la più usata nel jazz.',subV:'la dominante a un semitono sopra la meta; il basso scende cromaticamente.',IIsubV:'preparazione e sostituto di tritono; il basso scende per semitoni.',VV:'la dominante della dominante, poi la dominante: una catena di quinte.',dim:'una settima diminuita un semitono sotto la meta, che sale su di essa come una sensibile.',bd:'IVm7 e bVII7 della meta: arriva da un tono sotto, un suono morbido preso dal minore.',plag:'dal IV (o IVm) della meta: la cadenza “dell’Amen”, senza sensibile.'},cpAn:'Meta',cpAnT:'Imposta un accordo d’arrivo in una battuta e scegli la cadenza che ci porta',cpAnHint:'Scegli dove arrivare e su quale accordo; poi una delle cadenze. La percentuale dice quanto spesso il repertorio usa quella cadenza per arrivare a quell’accordo. La cadenza resta fissa: poi riempi i buchi con il nastro.',cpPrepL:'1 batt. per accordo',cpPrepS:'tutto in 1 batt.',cpIns:'Inserisci',cpSet:'Impostazioni: forma, tonalità, primo accordo',cpApply:'Applica',cpCancel:'Annulla',cpApplyN:'Se cambi solo la tonalità il giro resta; se cambi forma, modo o primo accordo si riparte da capo.',cpFirst:'Primo accordo',cpFree:'Forma libera',cpBarsW:'batt.',cpAddBlock:'blocco',cpStart:'Inizia',cpDurT:'Durata del prossimo accordo',cpBarS:'batt.',cpDone:'Forma completa ✓',cpFound:'Lo senti in:',cp1:'1 per batt.',cp2:'2 per batt.',cpIf:x=>`Se scegli ${x}`,cpTimes:n=>`${n} volte nel repertorio`,cpNext:'poi, di solito:',cpKeyAsk:'Tonalità',cpExS:'Esiste già?',cpExp:'Esporta',cpIrT:'Apri in iReal Pro',cpIrP:'Il giro si apre in iReal Pro se l’app è installata su questo dispositivo. Puoi anche copiare il link e aprirlo dove hai l’app.',cpIrO:'Apri in iReal Pro',cpIrC:'Copia il link',cpCopied:'Link copiato',cpGiro:'Giro Harmony Atlas',repMy:'I miei giri',myNew:'Nuovo giro',myEmpty:'Ancora nessun giro. Scrivi gli accordi di un brano che conosci, o salva un giro da Compose.',myDraft:'Bozza',mySent:'In attesa di conferma',myBack:'← I miei giri',myTitle:'Titolo',myArtist:'Autore / interprete',myKey:'Tonalità',myMeter:'Metro',myAddSec:'+ Sezione',mySecPh:'C . Am . | F | G7 | %',myListen:'▶ Ascolta',mySend:'Invia ⤒',myDel:'Elimina',myDelQ:'Eliminare questo giro?',myBad:n=>`${n} sigl${n==1?'a':'e'} non riconosciut${n==1?'a':'e'}`,myFmt:'Scrivi gli accordi battuta per battuta: | separa le battute, il punto . allunga di un movimento l’accordo precedente, % ripete la battuta precedente. Senza punti, gli accordi di una battuta se la dividono in parti uguali.',myUpT:'Invia questo giro',myUpP:'Sarà verificato prima di entrare in Harmony Atlas. I campi con * sono obbligatori.',myYear:'Anno',myGenre:'Genere',myOrder:'Ordine delle sezioni nel brano',myYt:'Link YouTube',mySrc:'Link alla fonte (spartito, MuseScore…)',myHow:'Come hai ricavato gli accordi?',myHow1:'a orecchio',myHow2:'da uno spartito',myHow3:'da un sito',myName:'Il tuo nome (per i crediti)',myNote:'Note',myOk:'Ho trascritto io gli accordi o li ho presi da una fonte libera',mySendB:'Invia',myMiss:'Compila il titolo, almeno una sezione con accordi e spunta la casella.',mySentT:'Inviato: in attesa di conferma.',myDemoT:'Demo: da qui non parte nulla; sul sito arriva all’insegnante.',myLimit:'Oggi hai già inviato molti giri: riprova domani.',myBy:x=>`trascritto da ${x}`,cpToMy:'Salva in I miei giri',myFromCp:'Da Compose',followBtn:'Segui',followT:'La griglia scorre con la musica e illumina l’accordo che senti',guessBtn:'Indovina il prossimo',guessT:'La musica si ferma prima di ogni risoluzione: scegli dove va',guessQ:'Dove va?',guessOk:'Giusto!',guessNo:x=>`No: era ${x}`,guessSc:(a,b)=>`${a} / ${b} giusti`,guessEnd:'Fine del brano',clickChord:'Clicca un accordo per ascoltarlo e leggerne l’analisi.',
legII:'II (preparazione)',legV:'V7 che risolve',legVN:'V7 che non risolve',legBD:'backdoor bVII7',legO:'arrivo / altro',legL2:'cadenza secondaria',keymap:'Tonalità visitate (clicca per andarci):',
viewAnalysis:'Accordi',viewStructure:'Struttura: peso e riduzione',noTree:'La vista struttura richiede un albero degli esperti: circa 140 brani ce l’hanno (segnati “albero”).',famous:'Brani famosi:',noTitle:'Nessun brano con questo titolo.',tree:'albero',
degreeIn:k=>`grado in ${k}`,secCad:(k,r,d,ev)=>`Cadenza secondaria: <b>${k}</b> (${r}) — qui è il <b>${d}</b>${ev?' (la risoluzione è evitata)':''}.`,noSec:'Nessuna cadenza secondaria su questo accordo.',bar:'batt.',borrowedFrom:b=>`interscambio modale: ${b}`,
role:{ii:'Preparazione: il II di un II–V',v:'Dominante che risolve',vn:'Dominante che non risolve (evitata, d’inganno o turnaround)',bd:'Dominante backdoor (bVII7 → I)',bl:'Accordo di colore blues (I7 / IV7)',o:'Arrivo o altro accordo',mi:'Interscambio modale: accordo preso da un modo parallelo'},
weightAs:'Peso misurato come:',wDist:'Distanza dalla tonica finale',wPrep:'Quanti accordi lo preparano',structural:'più strutturale',ornamental:'più ornamentale',reduction:'Riduzione',skeleton:'scheletro',complete:'completo',playLevel:'▶ Suona questo livello',clearArrows:'Togli le frecce',
levelOf:(l,m,n)=>`Livello ${l} di ${m} · ${n} accordi`,lvlComplete:' (completo)',lvlFinal:' (solo la tonica finale)',clickGoal:'Clicca un accordo: le frecce mostrano la catena delle sue mete, fino alla tonica finale.',distP:(d,w)=>`distanza dalla tonica finale: <b>${d}</b> · accordi che lo preparano: <b>${w}</b>`,playChain:'Suona la catena delle mete',
refTonic:k=>`♪ Riferimento: tonica di ${k}`,refOnly:'È solo il punto di partenza — non fa parte della cadenza.',refShort:'solo riferimento — poi la cadenza',readAs:k=>` (letta come ${k})`,
nowPlaying:'In ascolto:',nothing:'Niente in riproduzione. Premi ▶ Ascolta su un esempio.',
setTitle:'Impostazioni',setMovable:'Do mobile: leggi in Do / La minore',setMovableP:'Riscrive le sigle come se ogni brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale.',setDeg:'Mostra i gradi nella tonalità del brano',setDegP:'Mostra anche il grado di ogni accordo rispetto alla tonica del brano (es. #IVm7b5 – VII7) sotto gli esempi e nelle formule.',setNota:'Grafia delle cadenze secondarie',setNotaP:'Usata nelle formule dell’antologia.',setLang:'Lingua',setTour:'Rivedi il tour guidato',on:'Sì',off:'No',
tour:[['Benvenuto in Harmony Atlas','La pagina iniziale ti mostra cosa fare oggi e i tuoi progressi. Tre pagine in alto: <b>Allena</b> (un corso in cinque livelli e l’ascolto delle cadenze), <b>Analizza</b> (il repertorio per difficoltà, da analizzare o trascrivere) e <b>Componi</b> (inventa un giro armonico). La <b>lente</b> 🔍 trova brani, autori, cadenze e giri armonici; il catalogo delle cadenze è nel menu <b>☰</b>.'],['Ascoltare','<b>▶ Ascolta</b> suona la tonica del brano — segnalata da un <b>riquadro blu</b>, è solo il riferimento — e poi la cadenza. Nei brani interi, il <b>▶ del lettore in basso</b> suona ciò che stai guardando; <kbd>Spazio</kbd> fa lo stesso.'],['Menu e colori','Il pulsante <b>☰</b> apre le impostazioni (suono, tonica, lingua, salvataggio dei progressi), le informazioni e questo tour. I colori indicano sempre la stessa funzione: <span style="color:var(--iiI);font-weight:600">viola = II</span>, <span style="color:var(--vI);font-weight:600">corallo = V</span>, <span style="color:var(--teal);font-weight:600">verde = tonalità di arrivo</span>.']],
next:'Avanti',skip:'Salta',finish:'Inizia'}};

const tr=(k,...a)=>{const v=TX[LANG][k]!==undefined?TX[LANG][k]:TX.en[k];return typeof v=='function'?v(...a):v};
const fmt=n=>n.toLocaleString(LANG=='it'?'it-IT':'en-US');
const ML=m=>m=='m'?tr('minor'):tr('major');
function applyStatic(){document.documentElement.lang=LANG;$('nav-do-l').innerHTML=`<svg class="dfork" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8.5 2.5v8a3.5 3.5 0 0 0 7 0v-8M12 14v8"/></svg><span class="sr">${esc(tr('doShort'))}</span>`;$('kbd-do').textContent=tr('doKey');$('nav-do').setAttribute('aria-pressed',transpose);$('nav-do').title=tr('doTip');$('menu').setAttribute('aria-label',tr('menu'));$('help-mode').title=$('help-mode').ariaLabel=tr('helpMode');document.querySelectorAll('[data-t]').forEach(e=>{e.innerHTML=tr(e.dataset.t)});document.querySelectorAll('[data-tp]').forEach(e=>{e.placeholder=tr(e.dataset.tp);e.setAttribute('aria-label',tr(e.dataset.tp))})}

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
const tonicOf=r=>r.lt!=null?r.lt:T[r.t][3],modeOf=r=>r.lm||T[r.t][4],sym=(r,s)=>transSym(s,tonicOf(r),modeOf(r));
function inC(num){const m=num.match(/^([b#]?)(VII|VI|V|IV|III|II|I)(.*)$/);if(!m)return num;const pc=(RB[m[2]]+(m[1]=='#'?1:m[1]=='b'?-1:0)+12)%12;return SP[0][pc]+m[3]}

/* ================= audio and player ================= */
let ac,master,live=[],timers=[],playing=false,endT=null;
let FOLLOW=true;const GS={on:false,ok:0,n:0};
const NOW={label:'',seq:null,bass:false};
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.9;master.connect(c);c.connect(ac.destination);setTimeout(()=>{try{pianoLoad()}catch(e){}},0)}if(ac.state=='suspended')ac.resume();return ac}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function chord(notes,t0,dur,v,step){notes=edvOne(notes);if(v=='ba'&&notes.length>1){const sb=spb(),u=dur>=2*sb-1e-3?sb:dur/2;chord([notes[0]],t0,u*.95,false);chord([null,...notes.slice(1)],t0+u,u*.95,false);return}if(v===true||v=='bass')notes=[notes[0],notes[0]+12];const arp=v=='arp';if(arp&&!step)step=Math.min(spb()/2,dur/notes.length);const a=audio(),t00=t0,rel0=Math.min(dur,2.2)+.6;notes.forEach((m,i)=>{if(m==null)return;const t0=arp?t00+i*step:t00,rel=arp?Math.max(.5,rel0-i*step):rel0;if(pianoNote(a,m,t0,arp?Math.max(.3,dur-i*step):dur,i))return;const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(i?2600:900,t0);f.frequency.exponentialRampToValueAtTime(i?900:400,t0+rel);const amp=i?.13:.22;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(amp,t0+.012);g.gain.exponentialRampToValueAtTime(amp*.35,t0+.35);g.gain.exponentialRampToValueAtTime(.0001,t0+rel);[['triangle',0],['sine',4]].forEach(([w,d])=>{const o=a.createOscillator();o.type=w;o.frequency.value=mtof(m);o.detune.value=d;o.connect(f);o.start(t0);o.stop(t0+rel+.05);live.push(o)});f.connect(g);g.connect(master)})}
/* ===== sampled piano (Salamander Grand Piano, CC-BY 3.0, via Tone.js audio); synth as fallback ===== */
let SND=store.get('jc-snd','piano');const PNO={buf:{},req:false,bases:[...(window.JC_DATA?[]:['piano/']),'https://cdn.jsdelivr.net/gh/Tonejs/audio@master/salamander/','https://tonejs.github.io/audio/salamander/']};
const PNO_N=['C','Ds','Fs','A'];
function pianoLoad(){if(PNO.req||SND!='piano')return;PNO.req=true;const a=audio();const list=[];for(let m=33;m<=96;m+=3){const pc=m%12;if(![0,3,6,9].includes(pc))continue;list.push(m)}
  list.forEach(m=>{const nm=PNO_N[[0,3,6,9].indexOf(m%12)]+(Math.floor(m/12)-1)+'.mp3';const tryB=k=>{if(k>=PNO.bases.length)return;fetch(PNO.bases[k]+nm).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>a.decodeAudioData(b,ok,ko))).then(d=>{PNO.buf[m]=d}).catch(()=>tryB(k+1))};tryB(0)})}
function pianoNote(a,m,t0,dur,i){if(SND!='piano')return false;pianoLoad();let best=null,bd=99;for(const k in PNO.buf){const d=Math.abs(m-k);if(d<bd){bd=d;best=+k}}if(best==null||bd>3)return false;
  const src=a.createBufferSource();src.buffer=PNO.buf[best];src.playbackRate.value=Math.pow(2,(m-best)/12);const g=a.createGain(),amp=i?.42:.6,end=t0+Math.max(.25,dur);
  g.gain.setValueAtTime(amp,t0);g.gain.setValueAtTime(amp,end);g.gain.exponentialRampToValueAtTime(.0001,end+.7);src.connect(g);g.connect(master);src.start(t0);src.stop(end+.75);live.push(src);return true}
function stopAll(){const gq=document.getElementById('gq');if(gq)gq.hidden=true;document.querySelectorAll('.gshide').forEach(x=>x.classList.remove('gshide'));live.forEach(o=>{try{o.stop()}catch(e){}});live=[];timers.forEach(clearTimeout);timers=[];document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));hideTonic();playing=false;renderPlayer()}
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
function play(seq,bass,label){stopAll();if(!seq.length)return;diOnPlay(seq);seq=edvSeq(seq);NOW.seq=seq;NOW.bass=bass;if(label!==undefined)NOW.label=label;playing=true;renderPlayer();
  const a=audio(),s=spb();let t=a.currentTime+.08,acc=0;
  seq.forEach(it=>{const du=it.beats*s;chord(it.notes,t+acc,du,it.arp?'arp':bass,it.arp?s/2:0);const st=acc;
    timers.push(setTimeout(()=>{document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));if(it.el&&it.el.isConnected)it.el.classList.add('now');if(it.tonic)showTonic(it.tonic);else hideTonic();if(it.on)it.on()},(st+.08)*1000));
    timers.push(setTimeout(()=>{if(it.el)it.el.classList.remove('now');if(it.tonic)hideTonic()},(st+du+.05)*1000));
    acc+=du+(it.gap?s*.6:0)});
  timers.push(setTimeout(()=>{playing=false;renderPlayer()},(acc+.3)*1000))}
function renderPlayer(){const pb=$('p-play');pb.innerHTML=`<span aria-hidden="true">${playing?'■':'▶'}</span><span class="pl"> ${esc(playing?tr('stopBtn'):tr('playBtn'))}</span>`;pb.disabled=!playing&&!CTX.replay&&!NOW.seq;
  $('p-now').innerHTML=playing&&NOW.label?`${tr('nowPlaying')} <b>${esc(NOW.label)}</b>`:CTX.replay&&CTX.label?`${tr('ready')} <b>${esc(CTX.label)}</b>`:NOW.label?`${tr('lastPlayed')} <b>${esc(NOW.label)}</b>`:'';
  $('p-replay').disabled=!NOW.seq;$('bpmb').textContent=$('bpm').value+' bpm'}
function showTonic(o){return;const ra=o.box&&o.box.closest&&o.box.closest('.quiz,[id$="quiz"]')?'':readAs(o.tonic,o.mode);const k=realKey(o.tonic,o.mode)+(ra?tr('readAs',ra):'');const tt=$('toast');tt.innerHTML=`<b>${esc(tr('refTonic',k))}</b><span>${esc(tr('refOnly'))}</span>`;tt.hidden=false;
  if(o.box&&o.box.isConnected){o.box.querySelectorAll('.reftone').forEach(e=>e.remove());const d=document.createElement('div');d.className='reftone';d.innerHTML=`<b>${esc(tr('tonic'))} · ${esc(k)}</b><span>${esc(tr('refShort'))}</span>`;o.box.appendChild(d)}}
function hideTonic(){$('toast').hidden=true;document.querySelectorAll('.reftone').forEach(e=>e.remove())}
$('p-play').setAttribute('aria-label','Play / Stop');$('p-play').onclick=()=>{if(playing)stopAll();else if(CTX.replay)CTX.replay();else if(NOW.seq)play(NOW.seq,NOW.bass)};$('p-replay').onclick=()=>{if(NOW.seq)play(NOW.seq,NOW.bass)};
$('bpmb').onclick=()=>{const p=$('player');p.classList.toggle('showtempo');$('bpmb').setAttribute('aria-expanded',p.classList.contains('showtempo'))};
$('bpm').oninput=e=>{$('bpmo').textContent=e.target.value+' bpm';$('bpmb').textContent=e.target.value+' bpm'};
/* keyboard context: what Space / T / R / arrows act on */
const CTX={replay:null,tonic:null,roots:null,arp:null,next:null,prev:null,label:''};
const setCtx=o=>{Object.assign(CTX,{replay:null,tonic:null,roots:null,arp:null,label:''},o);renderPlayer()};
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,select,textarea'))return;
  if(e.key=='Escape'){if(!$('help').hidden){$('help').hidden=true;return}stopAll();if(TU.view=='structure')clearSel();return}
  if(!$('help').hidden)return;
  if(e.key==' '){e.preventDefault();$('p-play').click()}
  else if(e.key=='t'||e.key=='T'){if(CTX.tonic)CTX.tonic()}
  else if(e.key=='r'||e.key=='R'){if(CTX.roots)CTX.roots()}
  else if(e.key=='a'||e.key=='A'){if(CTX.arp)CTX.arp()}
  else if(e.key.toLowerCase()==tr('doKey').toLowerCase()){toggleDo()}
  else if(e.key=='ArrowRight'){if(CTX.next){e.preventDefault();CTX.next()}}
  else if(e.key=='ArrowLeft'){if(CTX.prev){e.preventDefault();CTX.prev()}}});

/* ================= help, about, settings, tour ================= */
const HELP={en:{
outcomes:['Outcomes of a cadence',`<ul><li><b>Resolved</b>: the V goes where it points (A7 → Dm).</li><li><b>Evaded</b>: the V goes somewhere else (A7 → Cm7).</li><li><b>Deceptive V→VI / V→bVI</b>: the V lands on the VI or bVI of its key (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: the V goes back to its II (Bbm7 – Eb7 – Bbm7): a prolongation, not a cadence.</li><li><b>II–V chain</b>: parallel II–Vs a step or half-step apart (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: at the end of the form, leading back to the top.</li></ul>`],
notations:['Four ways to write the cadence',`<p>Example: Em7b5 – A7 in Bb major, heading to D minor (the III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — the slash reads “of”. With nothing added the target is the diatonic chord: in C, V7/III = B7 → Em. A different target is spelled out: V7/IIImaj = B7 → E, V7/IVm = C7 → Fm.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classical</b> Roman numerals: iiø7/iii – V7/iii — lower case for minor and half-diminished chords.</li><li><b>Local key</b>: iii: iiø7 – V7 → i — first the target key, then the degrees inside it.</li></ul><p><b>IIm7 or IIm7(b5)</b>: the half-diminished II makes you expect a minor arrival. In C, Gm7b5 – C7b9 leads you to expect Fm; if Fmaj7 arrives, the II–V heads toward F minor but resolves to F major. In the catalogue the variants separate IIm7 to major and IIm7(b5) to minor; mixed cases have their own variant. Modal interchange in the strict sense refers instead to the tonic of the tune: Dm7b5 – G7b9 → Cmaj7.</p><p>“in C” gives the same chords as they would read in C (F#m7b5 – B7).</p><p><a href="#berklee" onclick="document.getElementById(\'help\').hidden=true">Complete guide to Berklee notation →</a></p>`],
tracks:['Key map',`<p>Each row is a tonal area, ordered by distance from the home key on the circle of fifths. A chord sits on the track of the key it belongs to; a <b>pivot</b> chord, which belongs to two keys, is drawn on both, joined by a purple bar. Chords with a <b>dashed outline</b> are passing. Shape = function: rectangle tonic, block rising to the right subdominant, block falling to the right with a point dominant. Colour = distance of the area from the home key, from blue (home) to orange (far); a thin teal band marks modal interchange.</p><p><b>Watch</b>: at every chord a fan opens with the most likely continuations in the repertoire (thicker = more likely); only one is the composer's choice. Click a road to hear it. <b>Guess</b>: pick the road before moving on. An amber dot marks a surprising choice.</p><p>A <b>dashed arrow</b> leaves a dominant that does not resolve and points to the key it led you to expect: if that key never appears in the tune, it shows up for a moment as a <b>ghost region</b> (dashed track). <b>Extend the key map</b> shows every tonicization, resolved or avoided: the chords also appear, faded, in the region they point to.</p>`],
colors:['Reading the whole tune',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">purple</span> II: preparation of a V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">coral</span> V7 that resolves (also tritone subs and diminished chords acting as V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">dashed</span> V7 that does not resolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">pink</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grey</span> arrival and other chords</li><li><span style="background:var(--mi);color:var(--miT);padding:0 6px;border-radius:4px">teal</span> modal interchange: a chord borrowed from a parallel mode (“from Aeolian”, “from Dorian”…)</li></ul><p><b>Shapes</b>: besides the colour, the II has a bar on the left, the V an arrow (→ resolves, ⇢ tritone substitute that resolves, ↛ does not resolve), the backdoor ↩; a bracket above the chart joins every II–V pair, modal interchange a cut corner. So the chart reads in black and white too, and for colour-blind eyes.</p><p><b>Deviation</b>: how unexpected each chord is after the two previous ones, compared with the whole repertoire, measured on degrees of the home key (major and minor tunes compared separately). If «Position in the phrase» is on in Settings (it is by default), it also counts where the chord falls: bar 1–4 of a 4-bar cycle, and downbeat or middle of the bar. Scale from 0 (very common) to 10 (about 1 time in 1,000): each point means half as often. The bar sits above each chord; the curve above the chart shows the shape of surprise in the tune, and a click on a peak takes you to the chord. In studies of musical expectation this measure is called <i>surprisal</i> (D. Huron, <i>Sweet Anticipation</i>, 2006).</p><p><b>Show analysis</b>: off at the start, so you see only chord symbols and colours, to listen and guess first. Point at a chord, or select it, to read its degree; switch it on to see every degree.</p><p><b>Above the grid</b>: the map of the keys visited (click a segment to jump there), how degrees are labelled (Degrees / Berklee / Target key, see the Berklee notation guide in the ☰ menu) and the Tonic, Roots, Arpeggio buttons. Click a chord: the ▶ in the player below plays from there.</p><p><b>Links.</b> Under the title: YouTube (the original recording), MuseScore (a score) or Hooktheory (the TheoryTab page). In the chart, the small red round icon next to a section name opens the recording at that section.</p><p><b>Under each chord</b> you can show: the degree in the tune's key (#IVm7b5), the Berklee label (IIm7(b5)/III), or the target key (green line: D minor (III of Bb): II).</p><p>The <b>key map</b> above the grid summarises the keys the tune visits; click a segment to jump there.</p>`],
voices:['Inner voices (guide tones)','<p>The 3rd and the 7th define a chord. Linked by the smallest step, they form a smooth line that runs through the whole tune: in a II–V–I the 7th of the II becomes the 3rd of the V, the 7th of the V falls a half step to the 3rd of the I.</p><p><b>One line</b>: the line starting on the chosen tone. <b>Both lines</b>: the 3rd–7th pair as two voices, like the left hand of a pianist.</p><p>Listen with the bass to hear the line against the harmony, or alone to sing it.</p>'],
howLearn:['How the course works','<p><b>Guided course</b>: First steps and five levels, three lessons each. In every lesson: ① listen to the examples — the tonic of the tune is played first, marked by a blue sign, only as a reference — then ② take the quiz. Four right answers out of five complete the lesson; a ✓ appears on the lesson and on the level.</p><p>The examples come from well-known tunes whose difficulty fits the level. The clearest come first: complete cadence (with its II), resolved, in a slow or medium tune, near the beginning of its section. When the lesson is about an evaded or deceptive cadence, the resolution is of course missing.</p><p><b>Find a cadence</b>: type its name and the course takes you to the lesson that contains it. «Train on this cadence» on the All cadences page does the same.</p><p><b>Review the cadences you missed</b>: a quiz with only the cadences you got wrong in the course quizzes.</p><p>Lessons already done are marked ✓ and «review»: you can take them again whenever you like.</p>'],
howComp:['How Compose works','<p>Invent a progression: after every chord, the repertoire suggests where to go.</p><ul><li><b>Form</b>: AA’BA’ (32 or 16 bars: A’ repeats A and changes only its last 2 bars; the last A’ is the same as the first), 12-bar blues, or a free form of up to 4 blocks. All degrees refer to the key of the tune. In the last 2 bars of each block the chords that lead back to the I are marked → I (dominant, II, tritone substitute, backdoor, diminished).</li><li><b>⚙ Settings</b> (next to the title): form and key. Changing only the key transposes your progression; <b>Start again</b> clears the chords and keeps the settings.</li><li><b>Empty bars</b>: point at one to see +, click it to work there (the ? moves). <b>Chords</b>: point at one for ✎ change (the tape reappears there, looking at the chords before and after), ⌫ remove, ▶ listen; click to select it and change its length with ½ · 1 · 2. <b>📍 Tonal milestone</b> (click the “?” and then 📍): choose the tonal area to arrive on (e.g. A, bar 4, IIIm); the app lists the cadences that lead there (V7, II–V, tritone substitute, II–subV, V7/V–V7, diminished, backdoor, plagal) with how often the repertoire uses each one. The cadence you insert stays fixed (dashed outline; × removes it). Then fill the gaps with the tape: near the target, the chords that lead to it are marked → and always stay on the tape.</li><li><b>First chord</b>: the progression starts on the I; click it to see, on the tape, the chords tunes really start with.</li><li><b>Length</b>: ½, 1 or 2 bars for the next chord.</li><li><b>The tape</b>: on the left the starting chord, on the right the possible next chords, from the most probable (top, blue) to the rarest (bottom, orange). The percentage is how often the repertoire goes there after the last chords. Scroll the tape (wheel, finger or ↑↓ arrows): the chord in the central band plays together with the starting chord. <b>Insert</b> (or another click on the chord, or Enter) adds it.</li><li><b>Surprise me</b>, at the end of the tape: very rare chords (below 0.5%) are hidden; Surprise me draws one at random and puts it on the tape (dashed border), to listen to and insert if you like it.</li><li><b>Your progression</b>: click a chord to go back to that point and try another way; ↶ undoes the last choice. The Deviation switch shows how unusual every chord is (bar and curve).</li><li><b>On the right</b>: if you choose that chord, the three most likely chords after it (click one to add both), and tunes where you can hear the passage (click to open them there).</li><li><b>Does it exist?</b> looks for your last chords in all the tunes.</li></ul>'],
howCad:['How the Cadences page works','<p><b>By formula</b>: choose a chord progression (for example IIm7(b5)/III – V7/III) and listen to it in many tunes, with its different outcomes. Formulas go from the easiest; the dots show the difficulty.</p><p>Advanced families (tritone substitutes, diminished chords, borrowed chords) stay closed until you complete level 2 of the course; you can still open them.</p><p><b>⚙ Advanced filters</b>: the whole catalogue, filtered by target key, mode, shape, outcome, tensions, style, how well known the tune is. Start from the quick examples.</p><p><b>🎧 Quiz on this selection</b> (inside the filters): questions on the cadences you selected.</p><p>A composer’s harmonic profile now opens from the composer’s name in each tune.</p>'],
howTunes:['How the Analyse page works','<p>Tunes are grouped in five levels of difficulty (●○○○○ … ●●●●●), computed from nine criteria: open a tune and click the <b>?</b> next to “Difficulty”. In the filter bar, click a number to show that level, click it again to show all; “Best known / A–Z” changes the order; ★ shows your favourites.</p><p>Inside a tune: <b>Analysis</b> (every chord, its function and the circle of fifths, which follows the music), <b>Inner voices</b> (the 3rd–7th line on the staff), <b>Structure</b> (for about 140 tunes with an expert tree) and <b>Transcribe</b> (write the chords by ear).</p><p>The ▶ button of the player at the bottom always plays what you are looking at.</p><p><b>Follow</b>: while the tune plays, the chart scrolls and the chord you hear lights up. <b>Guess the next chord</b>: the chords ahead are hidden; the music stops after every dominant that resolves and you choose, among three chords, where it goes. Then it plays on.</p><p><b>Search</b> (the 🔍 at the top, or press <kbd>/</kbd>): a title, a composer, a cadence (V7/II, tritone…) or a progression. Chords (Dm7 G7 Cmaj7) are found in any key; degrees (ii V I, IVm I, bVII7 I) in the key of each tune. ▶ plays the passage; click to open the tune with the passage highlighted.</p>'],
transcribe:['Transcribing a tune','<p>The tune plays without chord symbols: write one chord per box.</p><ul><li><b>Green</b>: right root and right chord family (m7, 7, maj7, m7b5, o7…). Matching tensions give a small bonus.</li><li><b>Yellow</b>: the root is right, the family is not.</li><li><b>Red</b>: wrong root.</li></ul><p><b>Helps</b>, from the lightest: function colours (where the IIs and Vs are), key map, bass degree, chord quality. Each one costs 5 points.</p><p>Listen to one section at a time, slow the tempo in the player at the bottom, and use the bass or arpeggio buttons to hear inside the chords.</p>'],
circle:['Reading the circle of fifths','<p>Outer ring: major keys; inner ring: their relative minors. Neighbours are a fifth apart: the farther an arrow travels, the more distant the modulation.</p><ul><li><b>Solid arrow</b>: the tune moves to that key; the label is the cadence used (II–V–I, V–I, subV–I, bVII7–I).</li><li><b>Dashed arrow and dashed ring</b>: a key that is prepared and then avoided (evaded cadence).</li><li>The double ring is the home key; the filled circle is where the tune is now.</li><li>Arrows sit above the keys; the latest are darker, older ones fade.</li><li>The <b>+</b> magnifier at the top right opens a large circle: it follows the music like the small one.</li></ul>'],
weight:['How heavy is a chord?',`<p>In the expert tree every chord <b>points</b> to another chord: the one it prepares or prolongs. Following the arrows you always reach the final tonic. Example in C major:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distance to the final tonic</b>: how many steps to the last Cmaj7. A7 is 3 steps away (surface), G7 is 1 step (structural).</li><li><b>How many chords prepare it</b>: G7 is prepared by Dm7, which is prepared by A7: 2. A7: 0.</li></ul><p>The first Cmaj7 is only 1 step from the end (it prolongs the final tonic) but nothing prepares it. Dark = heavy, light = ornamental.</p><p><b>Reduction</b>: the slider removes the lightest chords first; each removed chord lends its time to the chord it points to. Click a chord to see its goals; <kbd>Esc</kbd> clears the arrows.</p>`]},
it:{
outcomes:['Esiti di una cadenza',`<ul><li><b>Risolta</b>: il V va dove punta (A7 → Dm).</li><li><b>Evitata</b>: il V va altrove (A7 → Cm7).</li><li><b>Inganno V→VI / V→bVI</b>: il V arriva sul VI o sul bVI della sua tonalità (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: il V torna sul suo II (Bbm7 – Eb7 – Bbm7): è un prolungamento, non una cadenza.</li><li><b>Catena di II–V</b>: II–V paralleli a distanza di tono o semitono (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: alla fine della forma, per tornare all’inizio.</li></ul>`],
notations:['Quattro modi di scrivere la cadenza',`<p>Esempio: Em7b5 – A7 in Sib maggiore, verso Re minore (il III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — la barra si legge “del”. Senza altre indicazioni la meta è l’accordo diatonico: in Do, V7/III = B7 → Em. Se la meta è diversa lo scriviamo: V7/IIImaj = B7 → E, V7/IVm = C7 → Fm.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classica</b> (numeri romani): iiø7/iii – V7/iii — minuscole per gli accordi minori e semidiminuiti.</li><li><b>Tonalità locale</b>: iii: iiø7 – V7 → i — prima la tonalità di arrivo, poi i gradi al suo interno.</li></ul><p><b>IIm7 o IIm7(b5)</b>: il II semidiminuito fa aspettare un arrivo minore. In Do, Gm7b5 – C7b9 fa aspettare Fm; se arriva Fmaj7, il II–V va verso Fa minore ma risolve in Fa maggiore. Nella pagina Tutte le cadenze le varianti separano IIm7 verso il maggiore e IIm7(b5) verso il minore; i casi misti hanno una variante propria. L’interscambio modale in senso stretto si riferisce invece alla tonica del brano: Dm7b5 – G7b9 → Cmaj7.</p><p>“in Do” dà gli stessi accordi come si leggerebbero in Do (F#m7b5 – B7).</p><p><a href="#berklee" onclick="document.getElementById(\'help\').hidden=true">Guida completa alla notazione Berklee →</a></p>`],
tracks:['Mappa tonale',`<p>Ogni riga è un'area tonale, ordinata per distanza dalla tonalità d'impianto sul circolo delle quinte. Un accordo sta sul binario della tonalità a cui appartiene; un accordo <b>perno</b>, che appartiene a due tonalità, è disegnato su entrambe, unite da una barra viola. Gli accordi con il <b>contorno tratteggiato</b> sono di passaggio. Forma = funzione: rettangolo tonica, blocco in salita sottodominante, blocco in discesa con la punta dominante. Colore = distanza dell'area dalla tonalità d'impianto, dal blu (casa) all'arancio (lontana); una sottile banda verde acqua segnala l'interscambio modale.</p><p><b>Guarda</b>: a ogni accordo si apre un ventaglio con le continuazioni più frequenti nel repertorio (più spesso = più probabile); solo una è la scelta del compositore. Clicca una strada per ascoltarla. <b>Indovina</b>: scegli tu la strada prima di avanzare. Un punto ambra segnala una scelta sorprendente.</p><p>Una <b>freccia tratteggiata</b> parte da una dominante che non risolve e punta alla tonalità che faceva aspettare: se quella tonalità non compare nel brano, appare per un momento come <b>regione fantasma</b> (binario tratteggiato). <b>Estendi la mappa tonale</b> mostra tutte le tonicizzazioni, risolte o evitate: gli accordi compaiono anche, sbiaditi, nella regione a cui puntano.</p>`],
colors:['Leggere il brano intero',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">viola</span> II: preparazione di un V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">corallo</span> V7 che risolve (anche sostituti di tritono e diminuiti con funzione di V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">tratteggio</span> V7 che non risolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">rosa</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grigio</span> arrivi e altri accordi</li><li><span style="background:var(--mi);color:var(--miT);padding:0 6px;border-radius:4px">verde acqua</span> interscambio modale: accordo preso da un modo parallelo (“from Aeolian”, “from Dorian”…)</li></ul><p><b>Forme</b>: oltre al colore, il II ha una barretta a sinistra, il V una freccia (→ risolve, ⇢ sostituto di tritono che risolve, ↛ non risolve), il backdoor ↩; una parentesi sopra la griglia unisce ogni coppia II–V, l’interscambio modale un angolo tagliato. Così la griglia si legge anche in bianco e nero e da chi non distingue bene i colori.</p><p><b>Deviazione</b>: quanto è inatteso ogni accordo dopo i due precedenti, rispetto a tutto il repertorio, misurato sui gradi della tonalità d’impianto (brani maggiori e minori confrontati separatamente). Se nelle Impostazioni è attiva «Posizione nella frase» (lo è di default), conta anche dove cade l’accordo: battuta 1–4 di un ciclo di 4 e inizio o metà battuta. Scala da 0 (normalissimo) a 10 (circa 1 volta su 1.000): ogni punto in più vuol dire metà delle volte. La barretta è sopra ogni accordo; la curva sopra la griglia mostra la forma della sorpresa nel brano, e un clic su un picco porta all’accordo. Negli studi sull’aspettativa musicale questa misura si chiama <i>surprisal</i> (D. Huron, <i>Sweet Anticipation</i>, 2006).</p><p><b>Mostra analisi</b>: all’inizio è spento, così vedi solo sigle e colori, per ascoltare e indovinare prima di leggere. Passa sopra un accordo, o selezionalo, per leggerne il grado; accendilo per vedere tutti i gradi.</p><p><b>Sopra la griglia</b>: la mappa delle tonalità visitate (clicca un segmento per andarci), il modo di leggere i gradi (Gradi / Berklee / Tonalità di arrivo, vedi la Guida alla notazione Berklee nel menu ☰) e i pulsanti Tonica, Bassi, Arpeggio. Clicca un accordo: il ▶ del lettore in basso suona da lì.</p><p><b>Link.</b> Sotto il titolo: YouTube (la registrazione originale), MuseScore (uno spartito) o Hooktheory (la pagina TheoryTab). Negli accordi, la piccola icona rossa rotonda accanto al nome di una sezione apre la registrazione da quel punto.</p><p><b>Sotto ogni accordo</b> puoi mostrare: il grado nella tonalità del brano (#IVm7b5), l’etichetta Berklee (IIm7(b5)/III) o la tonalità di arrivo (linea verde: Re minore (III di Bb): II).</p><p>La <b>mappa delle tonalità</b> sopra la griglia riassume le tonalità visitate; clicca un segmento per andarci.</p>`],
voices:['Voci interne (note guida)','<p>La 3ª e la 7ª definiscono un accordo. Collegate per grado più vicino formano una linea morbida che attraversa tutto il brano: in un II–V–I la 7ª del II diventa la 3ª del V, la 7ª del V scende di semitono sulla 3ª del I.</p><p><b>Una linea</b>: la linea che parte dalla nota scelta. <b>Due linee</b>: la coppia 3ª–7ª a due voci, come la mano sinistra di un pianista.</p><p>Ascoltala con il basso per sentirla contro l’armonia, oppure da sola per cantarla.</p>'],
howLearn:['Come funziona il corso','<p><b>Corso guidato</b>: Primi passi e cinque livelli, tre lezioni ciascuno. In ogni lezione: ① ascolta gli esempi — prima suona la tonica del brano, segnalata da un riquadro blu, solo come riferimento — poi ② fai il quiz. Quattro risposte giuste su cinque completano la lezione; compare un ✓ sulla lezione e sul livello.</p><p>Gli esempi vengono da brani noti, di difficoltà adatta al livello. I primi sono i più chiari: cadenza completa (con il II), risolta, in un brano a tempo lento o medium, vicina all’inizio della sezione. Se la lezione riguarda proprio una cadenza evitata o un inganno, la risoluzione naturalmente manca.</p><p><b>Cerca una cadenza</b>: scrivi il nome e il percorso ti porta alla lezione che la contiene. Anche «Allenati su questa cadenza» nella pagina Tutte le cadenze porta alla sua lezione.</p><p><b>Ripassa le cadenze sbagliate</b>: un quiz solo con le cadenze che hai sbagliato nei quiz del percorso.</p><p>Le lezioni già fatte sono segnate con ✓ e «ripassa»: puoi rifarle quando vuoi.</p>'],
howComp:['Come funziona Componi','<p>Inventa un giro armonico: dopo ogni accordo, il repertorio ti suggerisce dove andare.</p><ul><li><b>Forma</b>: AA’BA’ (32 o 16 battute: A’ ripete A e cambia solo le ultime 2 battute; l’ultimo A’ è uguale al primo), blues in 12 battute, o forma libera fino a 4 blocchi. Tutti i gradi si riferiscono alla tonalità del brano. Nelle ultime 2 battute di ogni blocco gli accordi che riportano al I sono segnati con → I (dominante, II, sostituto di tritono, backdoor, diminuito).</li><li><b>⚙ Impostazioni</b> (accanto al titolo): forma e tonalità. Se cambi solo la tonalità il giro viene trasposto; <b>Ricomincia</b> cancella gli accordi e mantiene le impostazioni.</li><li><b>Battute vuote</b>: passa sopra per vedere +, clicca per lavorare lì (il ? si sposta). <b>Accordi</b>: passa sopra per ✎ cambiare (il nastro ricompare in quel punto, guardando l’accordo prima e quello dopo), ⌫ togliere, ▶ ascoltare; clicca per selezionarlo e cambiarne la durata con ½ · 1 · 2. <b>📍 Tappa tonale</b> (clicca il “?” e poi 📍): scegli l’area tonale d’arrivo (es. A, battuta 4, IIIm); l’app elenca le cadenze che ci portano (V7, II–V, sostituto di tritono, II–subV, V7/V–V7, diminuito, backdoor, plagale) con quanto spesso il repertorio usa ognuna. La cadenza inserita resta fissa (contorno tratteggiato; × la toglie). Poi riempi i buchi con il nastro: vicino alla meta, gli accordi che ci portano sono segnati con → e restano sempre nel nastro.</li><li><b>Primo accordo</b>: il giro parte dal I; cliccalo per vedere nel nastro gli accordi con cui iniziano davvero i brani.</li><li><b>Durata</b>: ½, 1 o 2 battute per il prossimo accordo.</li><li><b>Il nastro</b>: a sinistra l’accordo di partenza, a destra gli accordi possibili dopo, dal più probabile (in alto, blu) al più raro (in basso, arancio). La percentuale dice quanto spesso il repertorio va lì dopo gli ultimi accordi. Scorri il nastro (rotella, dito o frecce ↑↓): l’accordo nella fascia centrale suona insieme a quello di partenza. <b>Inserisci</b> (o un altro clic sull’accordo, o Invio) lo aggiunge.</li><li><b>Sorprendimi</b>, in fondo al nastro: gli accordi molto rari (sotto lo 0,5%) non compaiono; Sorprendimi ne pesca uno a caso e lo mette nel nastro (bordo tratteggiato), da ascoltare e inserire se ti piace.</li><li><b>Il tuo giro</b>: clicca un accordo per tornare a quel punto e provare un’altra strada; ↶ annulla l’ultima scelta. L’interruttore Deviazione mostra quanto è insolito ogni accordo (barretta e curva).</li><li><b>A destra</b>: se scegli quell’accordo, i tre accordi più probabili dopo (clic su uno per aggiungerli entrambi) e i brani dove senti il passaggio (clic per aprirli lì).</li><li><b>Esiste già?</b> cerca gli ultimi accordi del tuo giro in tutti i brani.</li></ul>'],
howCad:['Come funziona la pagina Cadenze','<p><b>Per formula</b>: scegli una successione (per esempio IIm7(b5)/III – V7/III) e ascoltala in molti brani, con i suoi diversi esiti. Le formule partono dalle più facili; i pallini indicano la difficoltà.</p><p>Le famiglie avanzate (sostituti di tritono, diminuiti, prestiti) restano chiuse finché non completi il livello 2 del corso; puoi comunque aprirle.</p><p><b>⚙ Filtri avanzati</b>: tutto il catalogo, filtrato per tonalità di arrivo, modo, forma, esito, tensioni, stile, notorietà del brano. Comincia dagli esempi rapidi.</p><p><b>🎧 Quiz su questa selezione</b> (dentro i filtri): domande sulle cadenze che hai selezionato.</p><p>Il profilo armonico di un compositore ora si apre dal suo nome, nella scheda di ogni brano.</p>'],
howTunes:['Come funziona la pagina Analizza','<p>I brani sono divisi in cinque livelli di difficoltà (●○○○○ … ●●●●●), calcolati da nove criteri: apri un brano e clicca il <b>?</b> accanto a “Difficoltà”. Nella barra dei filtri, un clic su un numero mostra solo quel livello, un secondo clic li mostra tutti; “Più noti / A–Z” cambia l’ordine; ★ mostra i tuoi preferiti.</p><p>Dentro un brano: <b>Analisi</b> (ogni accordo, la sua funzione e il circolo delle quinte, che segue la musica), <b>Voci interne</b> (la linea 3ª–7ª sul pentagramma), <b>Struttura</b> (per circa 140 brani con l’albero degli esperti) e <b>Trascrivi</b> (scrivi le sigle a orecchio).</p><p>Il pulsante ▶ del lettore in basso suona sempre ciò che stai guardando.</p><p><b>Segui</b>: mentre il brano suona, la griglia scorre e l’accordo che senti si illumina. <b>Trova gli accordi</b>: gli accordi successivi sono nascosti; la musica suona fino a un accordo misterioso (?) e tu lo riconosci fra tre. Poi riparte. Con <b>⏱ Sfida</b> il brano non si ferma: rispondi prima che l’accordo finisca. Il tempo parte dimezzato.</p><p><b>Ricerca</b> (la 🔍 in alto, oppure tasto <kbd>/</kbd>): un titolo, un autore, una cadenza (V7/II, tritono…) o un giro armonico. Gli accordi (Dm7 G7 Cmaj7) si trovano in qualsiasi tonalità; i gradi (ii V I, IVm I, bVII7 I) nella tonalità di ogni brano. ▶ suona il passaggio; un clic apre il brano con il passaggio evidenziato.</p>'],
transcribe:['Trascrivere un brano','<p>Il brano suona senza sigle: scrivi un accordo per casella.</p><ul><li><b>Verde</b>: fondamentale e famiglia dell’accordo giuste (m7, 7, maj7, m7b5, o7…). Le tensioni giuste danno un piccolo bonus.</li><li><b>Giallo</b>: la fondamentale è giusta, la famiglia no.</li><li><b>Rosso</b>: fondamentale sbagliata.</li></ul><p><b>Aiuti</b>, dal più leggero: colori di funzione (dove sono i II e i V), mappa delle tonalità, grado del basso, qualità dell’accordo. Ognuno costa 5 punti.</p><p>Ascolta una sezione alla volta, rallenta il tempo nel lettore in basso e usa i pulsanti bassi o arpeggio per sentire dentro gli accordi.</p>'],
circle:['Leggere il circolo delle quinte','<p>Anello esterno: tonalità maggiori; anello interno: le relative minori. Le tonalità vicine distano una quinta: più è lunga la freccia, più è lontana la modulazione.</p><ul><li><b>Freccia piena</b>: il brano va in quella tonalità; l’etichetta è la cadenza usata (II–V–I, V–I, subV–I, bVII7–I).</li><li><b>Freccia e anello tratteggiati</b>: una tonalità preparata e poi evitata (cadenza evitata).</li><li>Il doppio anello è la tonalità d’impianto; il cerchio pieno è dove si trova ora il brano.</li><li>Le frecce stanno sopra le tonalità; le più recenti sono più scure, le più vecchie sbiadiscono.</li><li>La lente <b>+</b> in alto a destra apre il circolo grande: segue la musica come quello piccolo.</li></ul>'],
weight:['Quanto pesa un accordo?',`<p>Nell’albero degli esperti ogni accordo <b>punta</b> a un altro: quello che prepara o prolunga. Seguendo le frecce si arriva sempre alla tonica finale. Esempio in Do maggiore:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distanza dalla tonica finale</b>: quanti passi fino all’ultimo Cmaj7. A7 è a 3 passi (superficie), G7 a 1 passo (strutturale).</li><li><b>Quanti accordi lo preparano</b>: G7 è preparato da Dm7, che è preparato da A7: 2. A7: 0.</li></ul><p>Il primo Cmaj7 è a 1 solo passo dalla fine (prolunga la tonica finale) ma nessuno lo prepara. Scuro = pesante, chiaro = ornamentale.</p><p><b>Riduzione</b>: il cursore toglie per primi gli accordi più leggeri; ogni accordo tolto cede il suo tempo a quello verso cui punta. Clicca un accordo per vedere le sue mete; <kbd>Esc</kbd> toglie le frecce.</p>`]}};
const REFS=`<ul class="refs">
<li>Harasim, D., Finkensiep, C., Ericson, P., O'Donnell, T. J., &amp; Rohrmeier, M. (2020). The Jazz Harmony Treebank. <i>Proceedings of the 21st International Society for Music Information Retrieval Conference (ISMIR)</i>, 207–215. <a href="https://doi.org/10.5281/zenodo.4245406" target="_blank" rel="noopener">doi:10.5281/zenodo.4245406</a></li>
<li>Rohrmeier, M. (2020). The syntax of jazz harmony: Diatonic tonality, phrase structure, and form. <i>Music Theory and Analysis</i>, 7(1), 1–62. <a href="https://doi.org/10.11116/MTA.7.1.1" target="_blank" rel="noopener">doi:10.11116/MTA.7.1.1</a></li>
<li>Cecchetti, G., Herff, S. A., Finkensiep, C., Harasim, D., &amp; Rohrmeier, M. A. (2023). Hearing functional harmony in jazz: A perceptual study of music-theoretical accounts of extended tonality. <i>Musicae Scientiae</i>, 27(3). <a href="https://doi.org/10.1177/10298649221122245" target="_blank" rel="noopener">doi:10.1177/10298649221122245</a></li>
<li>Rohrmeier, M. (2011). Towards a generative syntax of tonal harmony. <i>Journal of Mathematics and Music</i>. <a href="https://doi.org/10.1080/17459737.2011.573676" target="_blank" rel="noopener">doi:10.1080/17459737.2011.573676</a></li>
<li>Shanahan, D., Broze, Y., &amp; Rodgers, R. (2012). A diachronic analysis of harmonic schemata in jazz. <i>Proceedings of the 12th ICMPC and 8th ESCOM</i>, 909–917.</li>
<li>Mulholland, J., &amp; Hojnacki, T. (2013). <i>The Berklee Book of Jazz Harmony</i>. Berklee Press.</li>
<li>Levine, M. (1995). <i>The Jazz Theory Book</i>. Sher Music.</li>
<li>Lerdahl, F., &amp; Jackendoff, R. (1983). <i>A Generative Theory of Tonal Music</i>. MIT Press.</li>
<li>Huron, D. (2006). <i>Sweet Anticipation: Music and the Psychology of Expectation</i>. MIT Press.</li></ul>`;
const TOOLS=`<ul class="refs"><li>Pianoforte: <i>Salamander Grand Piano</i> di Alexander Holm (CC-BY 3.0), campioni distribuiti con <a href="https://tonejs.github.io" target="_blank" rel="noopener">Tone.js</a>.</li><li><a href="https://www.irealpro.com/main-playlists" target="_blank" rel="noopener">iReal Pro playlists</a> · iReal Pro corpus on <a href="https://zenodo.org/record/3546040" target="_blank" rel="noopener">Zenodo</a> (Shanahan et al.)</li><li><a href="https://github.com/DCMLab/JazzHarmonyTreebank" target="_blank" rel="noopener">Jazz Harmony Treebank</a> (DCML, EPFL) — CC BY-NC-SA 4.0</li><li><a href="https://www.hooktheory.com" target="_blank" rel="noopener">Hooktheory</a></li><li><a href="https://umsl.edu/~owsleydc/tune_rank.htm" target="_blank" rel="noopener">Frequency of tunes recorded in jazz</a> (Tom Lord discography, UMSL)</li><li><a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API" target="_blank" rel="noopener">Web Audio API</a> · <a href="https://fonts.google.com/specimen/Source+Serif+4" target="_blank" rel="noopener">Source Serif 4</a> · <a href="https://fonts.google.com/specimen/Inter" target="_blank" rel="noopener">Inter</a> · <a href="https://pages.github.com" target="_blank" rel="noopener">GitHub Pages</a> · Python · Claude (Anthropic)</li></ul>`;
const ABOUT={en:['About Harmony Atlas',`<p>Harmony Atlas is an ear-training and harmony tool built on the chord changes of 1,382 jazz standards. It finds the cadences in each tune, labels their function, and lets you hear them in context.</p><h4>How it works</h4><ol>
<li><b>Data.</b> Chord changes from the iReal Pro community playlists (JazzStandards JSON). Missing keys come from the Jazz Harmony Treebank (199 tunes) or are estimated (34 tunes, marked “key estimated”).</li>
<li><b>Representation.</b> As in the Hooktheory dataset (root pitch class, intervals, inversion, onset and duration in beats, key as tonic plus scale), extended with a base quality kept apart from the tensions, the written bass and the section.</li>
<li><b>Analysis rules.</b> II–V and II–V–I; primary and secondary dominants; tritone substitutes; backdoor; diminished chords as rootless dominants; bVI → V; plagal cadences and the blues IV7; the 12-bar blues; deceptive and evaded cadences; vamps; chains of parallel II–Vs; turnarounds; modal interchange.</li>
<li><b>Two levels.</b> Degree in the tune's key, and function in the key the cadence is heading to, in Berklee secondary-dominant notation. Movable do rewrites the symbols in C / A minor without changing the sound.</li>
<li><b>Validation.</b> About 90% of the relations found are confirmed by the 150 expert trees of the Jazz Harmony Treebank.</li>
<li><b>Structure.</b> Rohrmeier's generative syntax: every chord prepares or prolongs another. From the trees come chord weight, reduction and chains of goals. Whether listeners hear these relations was tested by Cecchetti et al. (2023).</li>
<li><b>Difficulty of the tunes.</b> Five levels from nine criteria, each counted every 8 bars: key changes and the distance travelled on the circle of fifths (these two count double), evaded and deceptive cadences, modal interchange, progressions no rule explains, modal or static harmony (sus chords, long chords), chromatic tensions, slash chords and diminished chords. Each tune is compared with the others; the levels hold one fifth of the repertoire each.</li>
<li><b>Popularity.</b> Used only behind the scenes, to show the best-known tunes first (number of recordings in the Tom Lord discography plus a curated list).</li>
<li><b>Sound.</b> Synthesised in the browser with voice-led voicings; “Roots” plays only the bass line, the arpeggio button plays each chord note by note; the reference tonic is a plain triad.</li></ol>
<h4>Feedback</h4><p>The buttons 👍 😓 😌 ❓ send, if enabled, one anonymous row: date, page, tune, bars, cadence and kind of feedback. No names, e-mail addresses or identifiers are collected; your own choices are kept only in your browser.</p><h4>Limits</h4><p>The analysis is automatic and meant as a starting point for discussion. Some keys are estimated; the expert trees use simplified chord symbols; melodies are not included.</p><h4>References</h4>${REFS}<h4>Data and tools</h4>${TOOLS}<p class="note">For educational, non-commercial use.</p>`],
it:['Informazioni su Harmony Atlas',`<p>Harmony Atlas è uno strumento di ear training e armonia costruito sulle sigle di 1.382 standard jazz. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.</p><h4>Come funziona</h4><ol>
<li><b>Dati.</b> Sigle dalle playlist della comunità di iReal Pro (JSON JazzStandards). Le tonalità mancanti vengono dal Jazz Harmony Treebank (199 brani) o sono stimate (34 brani, segnati “tonalità stimata”).</li>
<li><b>Rappresentazione.</b> Come nel dataset Hooktheory (fondamentale come classe di altezza, intervalli, rivolto, inizio e durata in tempi, tonalità come tonica più scala), con in più la qualità di base separata dalle tensioni, il basso scritto e la sezione.</li>
<li><b>Regole di analisi.</b> II–V e II–V–I; dominanti primarie e secondarie; sostituti di tritono; backdoor; diminuiti come dominanti senza fondamentale; bVI → V; cadenze plagali e IV7 del blues; blues di 12 battute; cadenze d’inganno ed evitate; vamp; catene di II–V paralleli; turnaround; interscambio modale.</li>
<li><b>Due livelli.</b> Grado nella tonalità del brano e funzione nella tonalità verso cui va la cadenza, in grafia Berklee. Il do mobile riscrive le sigle in Do / La minore senza cambiare il suono.</li>
<li><b>Verifica.</b> Circa il 90% delle relazioni trovate è confermato dai 150 alberi degli esperti del Jazz Harmony Treebank.</li>
<li><b>Struttura.</b> Sintassi generativa di Rohrmeier: ogni accordo prepara o prolunga un altro. Dagli alberi derivano peso degli accordi, riduzione e catene di mete. Se gli ascoltatori percepiscano queste relazioni è stato verificato da Cecchetti et al. (2023).</li>
<li><b>Difficoltà dei brani.</b> Cinque livelli da nove criteri, ognuno contato ogni 8 battute: cambi di tonalità e distanza percorsa sul circolo delle quinte (questi due contano il doppio), cadenze evitate e d’inganno, interscambio modale, successioni che nessuna regola spiega, armonia modale o statica (accordi sus, accordi lunghi), tensioni cromatiche, slash chord e accordi diminuiti. Ogni brano è confrontato con gli altri; ogni livello contiene un quinto del repertorio.</li>
<li><b>Notorietà.</b> Usata solo dietro le quinte, per mostrare prima i brani più noti (numero di incisioni nella discografia di Tom Lord più un elenco curato).</li>
<li><b>Suono.</b> Sintetizzato nel browser con voicing a condotta delle voci; “Bassi” suona solo la linea di basso, il pulsante arpeggio suona ogni accordo nota per nota; la tonica di riferimento è una semplice triade.</li></ol>
<h4>Segnalazioni</h4><p>I pulsanti 👍 😓 😌 ❓ inviano, se attivi, una sola riga anonima: data, pagina, brano, battute, cadenza e tipo di segnalazione. Non vengono raccolti nomi, indirizzi email o identificativi; le tue scelte restano solo nel tuo browser.</p><h4>Limiti</h4><p>L’analisi è automatica e va intesa come punto di partenza per la discussione. Alcune tonalità sono stimate; gli alberi usano sigle semplificate; le melodie non sono incluse.</p><h4>Bibliografia</h4>${REFS}<h4>Dati e strumenti</h4>${TOOLS}<p class="note">Per uso didattico, non commerciale.</p>`]};
function openModal(title,html,wide){$('help-t').textContent=title;$('help-b').innerHTML=html;$('help').classList.toggle('wide',!!wide);$('help').hidden=false;$('help').scrollTop=0;$('help-x').focus()}
function openHelp(k){const h=HELP[LANG][k]||HELP.en[k];if(h)openModal(h[0],h[1])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(b){e.preventDefault();e.stopPropagation();openHelp(b.dataset.help)}});
$('help-x').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target.id=='help')$('help').hidden=true};
function openMenu(){openModal('Harmony Atlas',`<div class="menul"><button data-mi="set">⚙ ${esc(tr('settings'))}</button><button data-mi="diario">👥 ${esc(dt('dTitle'))}</button><button data-mi="cad">♪ ${esc(tr('catMenu'))}</button><button data-mi="stats">📊 ${esc(tr('statsTitle'))}</button><button data-mi="guide">✎ ${esc(tr('guideTitle'))}</button><button data-mi="about">ⓘ ${esc(tr('about'))}</button><button data-mi="tour">↺ ${esc(tr('setTour'))}</button></div>`);$('help-b').onclick=e=>{const b=e.target.closest('[data-mi]');if(!b)return;const k=b.dataset.mi;if(k=='cad'){$('help').hidden=true;location.hash='cadences'}else if(k=='stats'){$('help').hidden=true;location.hash='stats'}else if(k=='guide'){$('help').hidden=true;location.hash='berklee'}else if(k=='diario'){$('help').hidden=true;location.hash='diario'}else if(k=='set')openSettings();else if(k=='about')openModal(ABOUT[LANG][0],`<p><b>${esc(tr('subtitle'))}</b></p>`+ABOUT[LANG][1]+`<p class="note">${tr('footer')}</p>`,true);else{$('help').hidden=true;tour(0)}}}
$('menu').onclick=openMenu;
function toggleDo(){transpose=!transpose;store.set('jc-trans',transpose?'1':'0');stopAll();refreshAll();applyStatic()}
$('nav-do').onclick=toggleDo;
const NOTAS=[['berklee','Berklee: IIm7(b5)/III – V7/III'],['jazz','Jazz: IIm7b5 – V7 of IIIm'],['classical','Classical: iiø7/iii – V7/iii'],['local','Local key: iii: iiø7 – V7 → i']];
function openSettings(){const seg=(id,v)=>`<span class="seg"><button data-set="${id}" data-v="1" class="${v?'on':''}">${tr('on')}</button><button data-set="${id}" data-v="0" class="${v?'':'on'}">${tr('off')}</button></span>`;
  openModal(tr('setTitle'),`<div class="setrow"><b>${tr('setMovable')}</b>${seg('trans',transpose)}<p>${tr('setMovableP')}</p></div>
  <div class="setrow"><b>${tr('setTon')}</b><span class="seg">${[['chord','tonChord'],['arp','tonArp'],['ivi','tonIVI']].map(([k,l])=>`<button data-set="tonref" data-v="${k}" class="${TONREF==k?'on':''}">${tr(l)}</button>`).join('')}</span><p>${tr('setTonP')}</p><button class="ghost" id="s-tonplay">▶ ${tr('tonic')}</button></div>
  <div class="setrow"><b>${tr('setDeg')}</b>${seg('deg',SHOWDEG)}<p>${tr('setDegP')}</p></div>
  <div class="setrow"><b>${tr('setNota')} <button class="q" data-help="notations" aria-label="?">?</button></b><select id="s-nota" style="width:auto">${NOTAS.map(([k,l])=>`<option value="${k}"${k==NOTA?' selected':''}>${esc(l)}</option>`).join('')}</select><p>${tr('setNotaP')}</p></div>
  <div class="setrow"><b>${tr('setData')}</b><div class="acts"><button id="set-save">⤓ ${esc(tr('setSave'))}</button><button id="set-load">⤒ ${esc(tr('setLoad'))}</button><button id="set-reset" class="ghost">↺ ${esc(tr('setReset'))}</button><input type="file" id="set-file" accept=".json,application/json" hidden></div><p>${tr('setDataP')}</p></div>
  <div class="setrow"><b>${esc(tr('sndT'))}</b><div class="acts"><span class="seg"><button data-snd="piano" class="${SND=='piano'?'on':''}">${esc(tr('sndP'))}</button><button data-snd="synth" class="${SND!='piano'?'on':''}">${esc(tr('sndS'))}</button></span></div></div>${useSetRow()}<div class="setrow"><b>${esc(tr('setVoic'))}</b><span class="seg">${[['grave','voicG'],['acuto','voicA'],['off','voicO']].map(([k,l])=>`<button data-set="voic" data-v="${k}" class="${VOIC==k?'on':''}">${esc(tr(l))}</button>`).join('')}</span><p>${esc(tr('setVoicP'))}</p><button class="ghost" id="s-voicplay">▶ II – V – I</button></div>${diSetRow()}<div class="setrow"><b>${tr('setMet')}</b>${seg('met',METPOS)}<p>${tr('setMetP')}</p></div>
  <div class="setrow"><b>${tr('setLang')}</b><span class="seg"><button data-set="lang" data-v="en" class="${LANG=='en'?'on':''}">English</button><button data-set="lang" data-v="it" class="${LANG=='it'?'on':''}">Italiano</button></span></div>
  <div class="setrow"><button id="s-tour">${tr('setTour')}</button></div>`);
  $('help-b').onclick=e=>{const b=e.target.closest('[data-set]');if(b){const k=b.dataset.set,v=b.dataset.v;
      if(k=='trans'){transpose=v=='1';store.set('jc-trans',v)}else if(k=='deg'){SHOWDEG=v=='1';store.set('jc-deg',v)}else if(k=='met'){METPOS=v=='1';store.set('jc-metpos',v);if($('v-compose')&&!$('v-compose').hidden)renderCompose()}else if(k=='lang'){LANG=v;store.set('jc-lang',v);applyStatic()}else if(k=='voic'){VOIC=v;store.set('jc-voic',v);EDVC.clear();openSettings();edvDemo();return}else if(k=='tonref'){TONREF=v;store.set('jc-tonref',v);openSettings();play(tonicSeq(0,'M',null),'',tr('tonic'));return}
      stopAll();refreshAll();openSettings();return}
    if(e.target.id=='s-voicplay'){edvDemo();return}
    if(e.target.id=='s-tonplay'){play(tonicSeq(0,'M',null),'',tr('tonic'));return}
    if(e.target.id=='s-tour'){$('help').hidden=true;tour(0)}};
  $('s-nota').onchange=e=>{NOTA=e.target.value;store.set('jc-nota',NOTA);refreshAll()}}

function tour(i){const st=tr('tour');if(i>=st.length){store.set('jc-tour','1');$('help').hidden=true;return}
  openModal(st[i][0],`<p>${st[i][1]}</p><p class="note">${i+1} / ${st.length}</p><div class="acts" style="justify-content:flex-end;margin-top:12px"><button class="ghost" id="tour-skip">${tr('skip')}</button><button class="main" id="tour-next">${i==st.length-1?tr('finish'):tr('next')}</button></div>`);
  $('tour-next').onclick=()=>tour(i+1);$('tour-skip').onclick=()=>tour(99)}

/* ================= example cards ================= */
const catShape=r=>tr('shape')[r.sh]||r.sh;
function cadSentence(r){const t=tonicOf(r),mo=modeOf(r);if(r.k=='i')return tr('interch',r.bo+' · '+fromMode(r.bo));if(r.k=='p')return tr('popCadS',esc(popName(r.pc)),esc(keyLabel(t,mo)));
  if(r.g=='I')return tr('cadHome',catShape(r),esc(keyLabel(t,mo)));
  const pc=(t+DEG.indexOf(r.g))%12,mn=r.m=='m';const nm=(transpose?spellT(pc,t,mo):keyNameOf(pc,mn?'m':'M'))+' '+ML(mn?'m':'M');const home=keyLabel(t,mo).split(' ')[0];
  return tr('cadTo',catShape(r),esc(nm),esc(r.g+' '+tr('ofKey')+' '+home))}
const barsTxt=r=>r.e&&r.e>r.b?r.b+'–'+r.e:r.b;
function bkLabel(r,j){const l=r.l.split('|')[j],n=r.n.split('|')[j];if(r.k!='c')return l?[l,'f-bo']:['',''];if(!l)return['',''];const q=n.replace(/^[b#]?[IV]+/,'');const sl=r.g=='I'?'':'/'+r.g;
  if(l=='II')return['II'+q.replace(/^m7b5$/,'m7(b5)')+sl,'f-ii'];if(l=='V')return['V'+q+sl,'f-v'];if(l=='subV')return['subV'+q+sl,'f-v'];if(l=='viio7')return['VIIo7'+sl,'f-v'];return[n,'f-i']}
const CLEF='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M3.5 8a4.2 4.2 0 1 1 8.4-.3c0 4.8-3.9 8.4-8.6 10.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="5" cy="8.1" r="2" fill="currentColor"/><circle cx="15.6" cy="5.6" r="1.25" fill="currentColor"/><circle cx="15.6" cy="10.2" r="1.25" fill="currentColor"/></svg>';
const ARP='<svg viewBox="0 0 22 20" width="19" height="17" aria-hidden="true"><path d="M5.6 15V7.4L19.6 2.6V10.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.6 7.4L19.6 2.6" stroke="currentColor" stroke-width="3"/><path d="M12.6 12.7V5" stroke="currentColor" stroke-width="1.5"/><ellipse cx="3.9" cy="15.4" rx="2.2" ry="1.6" transform="rotate(-20 3.9 15.4)" fill="currentColor"/><ellipse cx="10.9" cy="13.1" rx="2.2" ry="1.6" transform="rotate(-20 10.9 13.1)" fill="currentColor"/><ellipse cx="17.9" cy="10.8" rx="2.2" ry="1.6" transform="rotate(-20 17.9 10.8)" fill="currentColor"/></svg>';
const arpBtn=(attr,on)=>`<button class="ico vbtn arpb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('arpTip'))}" aria-label="${esc(tr('arp'))}">${ARP}<span class="vl">${esc(tr('arp'))}</span></button>`;
const BAI='<svg viewBox="0 0 24 20" width="20" height="17" aria-hidden="true"><path d="M1 5.5h22M1 9.5h22M1 13.5h22" stroke="currentColor" stroke-width=".9" opacity=".55"/><path d="M2.5 18.5h6" stroke="currentColor" stroke-width="1.1"/><ellipse cx="5.5" cy="17.6" rx="2.3" ry="1.6" transform="rotate(-20 5.5 17.6)" fill="currentColor"/><ellipse cx="17" cy="13.5" rx="2.2" ry="1.55" transform="rotate(-20 17 13.5)" fill="currentColor"/><ellipse cx="17" cy="9.5" rx="2.2" ry="1.55" transform="rotate(-20 17 9.5)" fill="currentColor"/><ellipse cx="17" cy="5.5" rx="2.2" ry="1.55" transform="rotate(-20 17 5.5)" fill="currentColor"/><path d="M19.1 13.2V1.5" stroke="currentColor" stroke-width="1.2"/></svg>';
const baBtn=(attr,on)=>`<button class="ico vbtn bab${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('baTip'))}" aria-label="${esc(tr('ba'))}">${BAI}<span class="vl">${esc(tr('ba'))}</span></button>`;
const vBtns=(mk,v)=>rootsBtn(mk('bass'),v=='bass')+baBtn(mk('ba'),v=='ba')+arpBtn(mk('arp'),v=='arp');
const nextV=(v,k)=>v==k?'':k;
function showV(box,v){box.querySelectorAll('.rootsb,.arpb,.bab').forEach(b=>{const on=b.classList.contains('rootsb')?v=='bass':b.classList.contains('bab')?v=='ba':v=='arp';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const rootsBtn=(attr,on)=>`<button class="ico vbtn rootsb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('rootsTip'))}" aria-label="${esc(tr('roots'))}">${CLEF}<span class="vl">${esc(tr('roots'))}</span></button>`;
function card(r,idx,where){const cs=r.c.split('|'),ns=r.n.split('|'),t=T[r.t],ra=readAs(tonicOf(r),modeOf(r));
  const meta=[ra||realKey(tonicOf(r),modeOf(r)),t[2],r.s?tr('section')+' '+r.s:'',t[7]==2?tr('keyEst'):''].filter(Boolean).join(' · ');
  const out=r.k=='c'?' · '+tr('out')[r.o]:'';
  return `<article class="card" data-i="${idx}"><div class="hd"><button class="tt" data-open="${r.t}" data-bar="${r.b}" title="${esc(tr('openTune')+' — '+meta)}">${esc(t[0])}</button>${diBtn(diRecItem(r))}${fbBtns(fbRec(r,where||'esempio'))}
  <p class="sent">${cadSentence(r)}${esc(out)} · ${esc(tr('bars'))} ${barsTxt(r)}</p></div>
  <div class="staff">${cs.map((c,j)=>{const cx=r.a&&j==cs.length-1;const[bl,cl]=cx?[tr('goesHere'),'f-ctx']:bkLabel(r,j);return `<div class="ms${cx?' ctx':''}" data-j="${j}"><div class="sym">${esc(sym(r,c))}</div>${SHOWDEG?`<div class="num">${esc(ns[j])}</div>`:''}<div class="loc ${cl}">${esc(bl)}</div></div>`}).join('')}</div>
  <div class="acts"><button class="main listen" data-a="both">${tr('listen')}</button><button data-a="cad">${tr('cadOnly')}</button><button data-a="tonic">${tr('tonic')}</button>${vBtns(k=>`data-a="${k}"`,'')}</div></article>`}
function cadSeq(r,el,onlyIIV){const ls=r.l.split('|'),ms=el?el.querySelectorAll('.ms'):[];const out=[];r.v.forEach((v,j)=>{if(onlyIIV&&!['II','V','subV','viio7'].includes(ls[j]))return;out.push({notes:v,beats:j==r.v.length-1&&r.o=='risolta'?Math.max(r.d[j],4):r.d[j],el:ms[j]})});return out}
const recLabel=r=>T[r.t][0]+', '+tr('bars')+' '+barsTxt(r);
function cardAct(c,r,a){if(a=='both'||a=='cad')diOnCard(r);const bass=c.dataset.v||'';const tn=tonicSeq(tonicOf(r),modeOf(r),c);
  if(['bass','arp','ba'].includes(a)){c.dataset.v=nextV(bass,a);showV(c,c.dataset.v);return}
  if(a=='tonic')play(tn,bass,recLabel(r)+' — '+tr('tonic'));else if(a=='cad')play(cadSeq(r,c),bass,recLabel(r));else play([...tn,...cadSeq(r,c)],bass,recLabel(r))}
function cardCtx(c,r,nav){if(!c)return;setCtx(Object.assign({label:recLabel(r),replay:()=>cardAct(c,r,'both'),tonic:()=>cardAct(c,r,'tonic'),roots:()=>cardAct(c,r,'bass'),arp:()=>cardAct(c,r,'arp')},nav||{}))}
const firstCardCtx=(box,nav)=>{const c=box.querySelector('.card');if(c)cardCtx(c,R[c.dataset.i],nav);else setCtx(nav||{})};
function cardClick(e,getR,nav){const c=e.target.closest('.card');if(!c)return;const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open,+o.dataset.bar);return}
  const r=getR(c);cardCtx(c,r,nav);
  const b=e.target.closest('[data-a]');if(b){cardAct(c,r,b.dataset.a);return}
  const m=e.target.closest('.ms');if(m){stopAll();chord(r.v[m.dataset.j],audio().currentTime+.02,1.6,c.dataset.v||'')}}
const famous=(ids,min)=>{const s=ids.filter(i=>T[R[i].t][6]>=min);return s.length?s:ids};
function spread(ids){const o=ids.slice().sort((a,b)=>(T[R[b].t][6]-T[R[a].t][6])||((a*7919)%101-(b*7919)%101));const seen=new Set(),res=[],rest=[];for(const i of o){if(seen.has(R[i].t))rest.push(i);else{seen.add(R[i].t);res.push(i)}}return res.concat(rest)}
const arrival=r=>{const n=r.n.split('|');return n[n.length-1]};
function outcomeOf(r){if(r.k=='p')return tr('popOut',popName(r.pc));if(r.k=='i'){const n=r.n.split('|');return tr('borrowedOut',n.length>2?n[0]:'',n[2]||'')}return tr('outLong',r.o,arrival(r))}

/* ================= quiz engine (stats, review of mistakes) ================= */
function makeQuiz(root,cfg){const Q={cur:null,ans:null,mans:null,done:false,ok:0,n:0,bass:'',stats:{},wrong:[],review:false};
  root.innerHTML=`<div class="acts" style="margin:12px 0"><button class="main" data-q="new"></button><button data-q="tonic"></button><button data-q="iiv"></button><button data-q="all"></button>${vBtns(k=>`data-q="${k}"`,'')}<button class="ghost" data-q="rev" hidden></button></div><div class="qtl" hidden></div><div class="qb" style="position:relative;min-height:60px;border-radius:12px"></div><p style="margin:10px 0 0"><span class="qsl"></span> <span class="score">0 / 0</span></p><div class="qst"></div>`;
  const qb=root.querySelector('.qb');
  const labels=()=>{root.querySelector('[data-q="new"]').textContent=tr('newQ');root.querySelector('[data-q="tonic"]').textContent=tr('replayTonic');root.querySelector('[data-q="iiv"]').textContent=tr('replayIIV');root.querySelector('[data-q="all"]').textContent=tr('replayAll');root.querySelector('.qsl').textContent=tr('score');const rv=root.querySelector('[data-q="rev"]');rv.hidden=!Q.wrong.length;rv.textContent=tr('review',Q.wrong.length);if(!Q.cur)qb.innerHTML=cfg.intro?`<div class="qintro">${cfg.intro()}</div>`:`<p class="note">${esc(tr('pressNew'))}</p>`};
  const qlabel=()=>tr('quiz');
  /* context: the 4 bars before the cadence, then the bars of the question (marked "?") */
  const qtl=root.querySelector('.qtl');let QS=null;
  function buildCtx(r){QS=null;const S=SONGS&&SONGS[r.t];if(!S){qtl.hidden=true;return}const bpb=S.bpb,b0=r.b-1,b1=Math.max(r.e||r.b,r.b),c0=Math.max(0,b0-4);
    const bars=[];for(let b=c0;b<b1;b++)bars.push(b);
    qtl.innerHTML=`<div class="qtlh"><span>${esc(tr('qFrom',c0+1,T[r.t][0]))}</span>${fbBtns(fbRec(r,'quiz'))}</div><div class="qtlr">${bars.map((b,k)=>`<span class="qbar${b>=b0?' qq':''}" data-b="${b}">${k?'':`<small>${esc(tr('bars'))}</small>`}${b>=b0?'?':b+1}</span>`).join('')}</div><p class="note" style="margin:6px 0 0">${esc(tr('qCtxHint'))}</p>`;qtl.hidden=false;
    const box=b=>qtl.querySelector(`.qbar[data-b="${b}"]`);const it=c=>({notes:c[11],beats:Math.min(c[2],8),el:box(Math.floor(c[1]/bpb+1e-6))});
    /* the cadence itself: the chords of the record, found in the song from the first bar of the question; nothing after the arrival */
    const inQ=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=b0*bpb-1e-6&&S.s[i][1]<b1*bpb-1e-6),want=r.c.split('|'),n=want.length;
    let st=inQ.findIndex((i,k)=>k+n<=inQ.length&&want.every((w,j)=>S.s[inQ[k+j]][0]==w));
    if(st<0)st=inQ.findIndex((i,k)=>k+n<=inQ.length&&r.d.every((d,j)=>Math.abs(S.s[inQ[k+j]][2]-d)<1e-6));
    if(st<0)st=Math.max(0,inQ.length-n);
    const cadIdx=inQ.slice(st,st+n),first=cadIdx.length?cadIdx[0]:inQ[0];
    const ctx=S.s.filter((c,i)=>c[1]>=c0*bpb-1e-6&&i<first).map(it),qq=cadIdx.map(i=>it(S.s[i]));
    if(qq.length&&r.o=='risolta'){const L=qq[qq.length-1];L.beats=Math.max(L.beats,4)}
    if(qq.length)QS={ctx,qq}}
  const playQ=w=>{const r=Q.cur;if(!r)return;setCtx({label:qlabel(),replay:()=>playQ('all'),tonic:()=>playQ('tonic'),roots:()=>toggleB('bass'),arp:()=>toggleB('arp')});const tn=tonicSeq(tonicOf(r),modeOf(r),qb);
    if(w=='tonic')play(tn,Q.bass,qlabel());else if(w=='iiv')play(QS?QS.qq:cadSeq(r,null),Q.bass,qlabel());else play([...tn,...(QS?[...QS.ctx,...QS.qq]:cadSeq(r,null))],Q.bass,qlabel())};
  const toggleB=k=>{Q.bass=nextV(Q.bass,k);showV(root.querySelector('.acts'),Q.bass)};
  const optLabel=k=>{const o=cfg.options(Q.cur).find(x=>x[0]==k);return o?o[1]:k};
  function statsHtml(){const ks=Object.keys(Q.stats);if(!ks.length)return'';return `<table class="stats"><tr><td colspan="2" class="note">${esc(tr('byCat'))}</td></tr>${ks.map(k=>`<tr><td>${esc(Q.stats[k].l)}</td><td>${Q.stats[k].ok} / ${Q.stats[k].n}</td></tr>`).join('')}</table>`}
  function show(){const r=Q.cur;const opts=cfg.options(r);const askM=cfg.askMode&&cfg.askMode();const ans=cfg.answer(r);
    let h=(Q.review?`<p class="note">${esc(tr('reviewing'))}</p>`:'')+(cfg.prompt?`<p class="qprompt">${esc(cfg.prompt())}</p>`:cfg.words?`<p class="qprompt">${esc(tr('quizOpts'))}</p>`:'')+`<div class="qopts${cfg.words?' words':''}">${opts.map(([k,l,sub])=>`<button data-qd="${esc(k)}" class="${Q.done?((k==ans||(cfg.accept&&cfg.accept(r,k)))?'ok':k==Q.ans?'no':''):(k==Q.ans?'on':'')}">${esc(l)}${sub?`<small>${esc(sub)}</small>`:''}</button>`).join('')}</div>`;
    if(askM)h+=`<p class="qprompt">${esc(tr('qModeQ'))}</p><div class="qopts words">${['M','m'].map(m=>`<button data-qm="${m}" class="${Q.done?(m==r.m?'ok':m==Q.mans?'no':''):(m==Q.mans?'on':'')}">${ML(m)}</button>`).join('')}</div>`;
    if(!Q.done)h+=`<div class="acts"><button class="main" data-q="check">${tr('check')}</button></div><p class="note qerr" style="color:var(--red)"></p>`;
    else h+=`<div class="verdict ${Q.lastOk?'ok':'no'}">${esc(Q.lastOk?tr('correct'):tr('notQuite'))}<span>${tr('itWas',cadSentence(r),esc(outcomeOf(r)))}</span></div>`+card(r,R.indexOf(r),'quiz');
    qb.innerHTML=h;root.querySelector('.qst').innerHTML=statsHtml()}
  root.addEventListener('click',e=>{const q=e.target.closest('[data-q]');
    if(q){const a=q.dataset.q;if(['bass','arp','ba'].includes(a)){toggleB(a);return}
      if(a=='new'||a=='rev'){Q.review=a=='rev'||(Q.review&&Q.wrong.length>0&&a!='new');const pool=Q.review?Q.wrong.slice():cfg.pool();if(!pool.length){qb.innerHTML=`<p class="note">${esc(tr('noQ'))}</p>`;Q.review=false;return}
        Q.cur=R[pool[Math.floor(Math.random()*pool.length)]];Q.ans=Q.mans=null;Q.done=false;
        const go=()=>{buildCtx(Q.cur);show();playQ('all')};if(SONGS)go();else{qb.innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;loadSongs().then(go).catch(go)}}
      else if(a=='check'){const askM=cfg.askMode&&cfg.askMode();if(!Q.ans||(askM&&!Q.mans)){qb.querySelector('.qerr').textContent=Q.ans?tr('chooseMode'):tr('chooseAns');return}
        const ans=cfg.answer(Q.cur);Q.lastOk=(cfg.accept?cfg.accept(Q.cur,Q.ans):Q.ans==ans)&&(!askM||Q.mans==Q.cur.m);Q.n++;if(Q.lastOk)Q.ok++;Q.done=true;
        const st=Q.stats[ans]||(Q.stats[ans]={l:optLabel(ans),ok:0,n:0});st.n++;if(Q.lastOk)st.ok++;
        const idx=R.indexOf(Q.cur);progRec(idx,Q.lastOk);HASK.add(idx);if(Q.lastOk)Q.wrong=Q.wrong.filter(i=>i!==idx);else if(!Q.wrong.includes(idx))Q.wrong.push(idx);if(!Q.wrong.length)Q.review=false;
        root.querySelector('.score').textContent=Q.ok+' / '+Q.n;labels();show();cfg.onAnswer&&cfg.onAnswer(Q.lastOk)}
      else playQ(a);return}
    if(Q.done){cardClick(e,()=>Q.cur);return}
    const d=e.target.closest('[data-qd]'),m=e.target.closest('[data-qm]');if(d){Q.ans=d.dataset.qd;show()}if(m){Q.mans=m.dataset.qm;show()}});
  labels();
  return{refresh:()=>{labels();if(Q.cur)show()},reset:()=>{Object.assign(Q,{cur:null,ans:null,mans:null,done:false,ok:0,n:0,stats:{},wrong:[],review:false});root.querySelector('.score').textContent='0 / 0';root.querySelector('.qst').innerHTML='';labels()}}}
const degOptions=(pool,r)=>{const cnt={};pool.forEach(i=>cnt[R[i].g]=(cnt[R[i].g]||0)+1);let o=DEG.filter(d=>cnt[d]).sort((a,b)=>cnt[b]-cnt[a]).slice(0,8);if(!o.includes(r.g))o[o.length?o.length-1:0]=r.g;const mo=modeOf(r),t0=transpose?tgtOf(mo):tonicOf(r);return DEG.filter(d=>o.includes(d)).map(d=>[d,d,tr('inKeyArr')+' '+SP[0][(t0+DEG.indexOf(d))%12]])};
const degOpt=d=>[d,d,tr('inC')+' '+inC(d)];
const DEGQ={intro:()=>tr('qDegIntro'),prompt:()=>tr('qDegQ')};

/* ================= course (page "Learn") ================= */
const XT=r=>(r.x||[]).some(a=>['alt','#9','b13','#5','b9'].includes(a));
const FAR=['bII','bIII','#IV','bVI','bVII','VII'];
const isC=r=>r.k=='c';
/* level 0 = first steps; 1–5 = the course. Each lesson: id + predicate on a cadence record */
const COURSE=[
 [['c0a',r=>isC(r)&&r.sh=='II-V-I'&&r.g=='I'&&r.m=='M'&&r.o=='risolta'],['c0b',r=>isC(r)&&r.sh=='II-V-I'&&r.m=='m'&&r.o=='risolta'],['c0c',r=>isC(r)&&r.o=='inganno V→VI']],
 [['c1a',r=>isC(r)&&r.sh=='II-V-I'&&r.g=='IV'&&r.m=='M'&&r.o=='risolta'],['c1b',r=>isC(r)&&r.sh=='II-V-I'&&r.g=='VI'&&r.m=='m'&&r.o=='risolta'],['c1c',r=>isC(r)&&r.sh=='V-I'&&['II','IV','V','VI'].includes(r.g)&&r.o=='risolta']],
 [['c2a',r=>isC(r)&&r.sh=='II-V-I'&&r.g=='II'&&r.m=='m'&&r.o=='risolta'],['c2b',r=>isC(r)&&(r.sh=='II-V-I'||r.sh=='II-V')&&r.g=='III'&&r.m=='m'],['c2c',r=>isC(r)&&(r.sh=='subV-I'||r.sh=='II-subV-I')&&r.o=='risolta']],
 [['c3a',r=>isC(r)&&r.sh=='II-V'&&r.o=='evitata'],['c3b',r=>isC(r)&&r.o=='inganno V→bVI'],['c3c',r=>r.k=='i'&&['IVm7','IVm6','IVm','bVII7'].includes(r.bo)]],
 [['c4a',r=>isC(r)&&r.o=='catena II–V'],['c4b',r=>isC(r)&&r.sh=='viio7-I'],['c4c',r=>isC(r)&&FAR.includes(r.g)&&r.m=='M'&&r.o=='risolta']],
 [['c5a',r=>isC(r)&&(r.o=='vamp'||r.o=='turnaround')],['c5b',r=>isC(r)&&XT(r)&&r.o=='risolta'&&!isExotic(r)],['c5c',r=>isC(r)&&FAR.includes(r.g)&&r.m=='m'],['c5d',r=>isC(r)&&r.o=='risolta'&&isExotic(r)]]];
const LV=()=>tr('levels');
const lessonTxt=id=>tr('les')[id]||[id,''];
const tuneLv=r=>T[r.t][8]||3;
/* examples of a lesson: famous tunes of a difficulty that fits the level, relaxing the limits if there are too few */
/* clear examples: slow harmonic rhythm; alterations kept when they come from the minor mode (b9, b13, #5, #9:
   towards a minor tonic they confirm it, towards a major tonic they are modal interchange), dropped when foreign (#11, b5) */
const ALT_BAD=new Set(['#11','b5','11']),ALT_MIN=new Set(['b9','#9','b13','#5','alt']);
/* mixed or foreign colours (expert level): #11/b5, a natural 13 towards a minor tonic, minor-mode alterations mixed with 9/13 */
function isExotic(r){const x=r.x||[];return x.some(v=>ALT_BAD.has(v))||(r.m=='m'&&x.includes('13'))||(x.some(v=>ALT_MIN.has(v))&&x.some(v=>v=='13'||v=='9'))}
function isClear(r,lv=2){if(r.k!='c')return true;const d=r.d||[];if(lv===0||lv===false)return d.every(x=>x>=1);if(d.slice(0,-1).some(x=>x<2))return false;if(r.o=='risolta'&&d.length>1&&d[d.length-1]<4)return false;
  if(lv>=2&&isExotic(r))return false;return true}
/* examples the teacher removed in the review sheet (Google Sheet "Esempi", column Tieni = no), synced through the feedback Apps Script */
let EXCL=null;const exclSet=()=>EXCL||(EXCL=new Set((jget('jc-excl',{ids:[]}).ids)||[]));
function recId(r){return r.k=='c'?r.t+':'+r.b+':'+r.g+':'+r.sh:r.t+':'+r.b+':i'}
const notExcl=i=>{const E=exclSet();return!E.size||!E.has(recId(R[i]))};
function exclSync(){const url=window.JC_FEEDBACK_URL;if(!url||window.JC_DATA)return;fetch(url+(url.includes('?')?'&':'?')+'q=excluded').then(r=>r.json()).then(d=>{if(!d||!Array.isArray(d.ids))return;
  const E=exclSet(),nw=new Set(d.ids),same=nw.size==E.size&&[...nw].every(x=>E.has(x));store.set('jc-excl',JSON.stringify({ids:d.ids,at:Date.now()}));if(same)return;EXCL=nw;
  COURSE.forEach((x,L)=>CO.pools[L]=lessonPools(L));ALLC=null;if(document.body.dataset.view=='learn')renderLearn()}).catch(()=>{})}
function oneEach(ids,key){const seen=new Set();return ids.filter(i=>{const k=key(R[i]);if(seen.has(k))return false;seen.add(k);return true})}
/* clear examples first (Laura 23/12): complete cadence with its II, resolved, slow or medium tempo, unhurried chords, usual II for the arrival; then the best known tunes */
const EX_SLOW=new Set(['Ballad','Slow Swing','Medium Slow','Medium Swing','Bossa Nova','Slow Rock']),EX_FAST=new Set(['Up Tempo Swing','Medium Up Swing','Samba']);
/* bars between the beginning of the section and the cadence */
const EXSEC={};function secDist(r){const S=SONGS&&SONGS[r.t];if(!S||!S.s)return 0;const x=EXSEC[r.t]||(EXSEC[r.t]=sections(S,S.bpb||4)),b=r.b-1,k=x.find(y=>b>=y.b0&&b<=y.b1);return k?b-k.b0:0}
function exPen(r,mode){let p=Math.min(30,Math.max(0,secDist(r)-4)*3);const st=T[r.t][2];p+=EX_FAST.has(st)?40:EX_SLOW.has(st)?0:10;if(r.k!='c')return p;const l=r.l.split('|'),a=arrOf(r),q=iiQ(r),d=r.d||[];
  if(r.o!='risolta')p+=100;if(!l.includes('II')&&!l.includes('viio7'))p+=40;if(!isClear(r,1))p+=30;if(isExotic(r))p+=20;if(mode&&r.m!=mode)p+=50;
  if(r.o=='risolta'&&!tgQual(a))p+=20;if(r.o=='risolta'&&tgQual(a)&&tgQual(a)!=r.m)p+=20;if(q&&r.o=='risolta'&&tgQual(a)&&(q=='h')!=(tgQual(a)=='m'))p+=35;if(st!='Ballad'&&d.slice(0,-1).some(x=>x<4))p+=5;return p}
const exClear=(i,mode)=>exPen(R[i],mode)<15;
function clearSort(ids,mode){const v=new Map(ids.map(i=>[i,exPen(R[i],mode)-3*T[R[i].t][6]+12*Math.max(0,nsIIStep(R[i])-1)])),o=ids.slice().sort((a,b)=>v.get(a)-v.get(b)||a-b),seen=new Set(),res=[],rest=[];for(const i of o)seen.has(R[i].t)?rest.push(i):(seen.add(R[i].t),res.push(i));return res.concat(rest)}
function lessonPools(L){const seen=new Set(),out={};
  COURSE[L].forEach(([id,f])=>{const all=R.map((r,i)=>i).filter(i=>notExcl(i)&&!seen.has(i)&&f(R[i]));const best=clearSort(all,{c0b:'m',c1b:'m',c2a:'m',c2b:'m'}[id]);let ids=[],first=null;
    const tries=[[Math.max(1,L),4,2],[Math.max(2,L),4,2],[5,4,2],[5,4,1],[5,4,0],[Math.max(2,L),3,2],[5,3,1],[5,3,0],[5,0,0]];
    for(const[maxLv,minFame,lv]of tries){ids=oneEach(best.filter(i=>tuneLv(R[i])<=maxLv&&T[R[i].t][6]>=minFame&&isClear(R[i],lv)),r=>r.t+':'+r.g+':'+r.sh);if(ids.length>=6&&!first)first=ids;if(ids.length>=6&&new Set(ids.filter(i=>exClear(i)).map(i=>R[i].t)).size>=3){first=ids;break}}
    if(first)ids=first;ids=clearSort(ids.length?ids:all,{c0b:'m',c1b:'m',c2a:'m',c2b:'m'}[id]);ids.forEach(i=>seen.add(i));out[id]=ids});return out}
const CO={mode:store.get('jc-lmode','guided'),L:+store.get('jc-level','0'),les:0,page:0,pools:{},done:new Set(store.get('jc-done','').split(',').filter(Boolean)),lq:{ok:0,n:0}};
let lQuiz,fQuiz;
const lessonsOf=L=>COURSE[L].filter(([id])=>(CO.pools[L]||{})[id]&&CO.pools[L][id].length);
const levelDone=L=>lessonsOf(L).every(([id])=>CO.done.has(id));
function initLearn(){COURSE.forEach((x,L)=>CO.pools[L]=lessonPools(L));setTimeout(exclSync,1500);
  $('l-mode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;CO.mode=b.dataset.m;store.set('jc-lmode',CO.mode);stopAll();renderLearn()};
  $('l-path').onclick=e=>{const b=e.target.closest('[data-lv]');if(!b)return;goLevel(+b.dataset.lv)};
  $('l-steps').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;goLesson(+b.dataset.l)};
  $('l-stepsw').onclick=e=>{const b=e.target.closest('[data-st]');if(!b)return;setStep(b.dataset.st)};$('l-toquiz').onclick=()=>setStep('quiz');
  $('l-more').onclick=()=>lPage(1);$('l-prev').onclick=()=>lPage(-1);
  $('l-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>lPage(1),prev:()=>lPage(-1)});
  $('l-lesson').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const g=b.dataset.go;if(g=='next')goLesson(CO.les+1);else if(g=='level')goLevel(CO.L+1);else if(g=='tunes'){TL.lv=Math.max(1,CO.L);location.hash='tunes'}});
  initFree();CO.L=Math.min(CO.L,COURSE.length-1);if(!lessonsOf(CO.L).length)CO.L=0;goLesson(Math.min(+store.get('jc-les','0'),lessonsOf(CO.L).length-1),true)}
function goLevel(L){if(!lessonsOf(L).length&&L>0)L=0;CO.L=L;store.set('jc-level',L);goLesson(0)}
function curPool(){const ls=lessonsOf(CO.L);return ls[CO.les]?CO.pools[CO.L][ls[CO.les][0]]:[]}
const lnav={next:()=>lPage(1),prev:()=>lPage(-1)};
function lPage(d){const n=curPool().length,p=Math.max(1,Math.ceil(n/3));CO.page=((CO.page+d)%p+p)%p;stopAll();renderLex()}
function setStep(st){CO.step=st;stopAll();renderLearn();if(st=='quiz'&&lQuiz&&!lQuiz.started){lQuiz.started=true;lQuiz.start()}if(st=='quiz')$('l-qwrap').scrollIntoView({block:'start',behavior:'smooth'})}
function goLesson(k,quiet){const ls=lessonsOf(CO.L);if(!ls.length)return;CO.les=Math.max(0,Math.min(k,ls.length-1));CO.page=0;CO.step='ex';CO.lq={ok:0,n:0};stopAll();store.set('jc-les',CO.les);
  if(!quiet)setLast({t:'lesson',L:CO.L,les:CO.les});
  const lid=ls[CO.les][0],pool=(CO.pools[CO.L][lid]||[]).slice(),asked=new Set();
  /* quiz of a lesson (14/12): mixes the lesson with cases of the other lessons of this level and of the earlier levels, so the answer is never known in advance */
  const qKey=i=>R[i].k+'|'+R[i].g+'|'+R[i].sh+'|'+R[i].m,qCnt={};pool.forEach(i=>qCnt[qKey(i)]=(qCnt[qKey(i)]||0)+1);const qTop=Object.keys(qCnt).sort((a,b)=>qCnt[b]-qCnt[a])[0];
  let others=[];const _oth=prev=>{const o=[];for(let L=0;L<=CO.L;L++)lessonsOf(L).forEach(([id],j)=>{if(L==CO.L&&(id==lid||(prev&&j>CO.les)))return;(CO.pools[L][id]||[]).forEach(i=>{if(qKey(i)!=qTop)o.push(i)})});return o};others=_oth(true);if(!others.length)others=_oth(false);
  let qPlan=[];
  lQuiz=quiz2($('l-quiz'),{n:()=>5,lvl:()=>CO.L,next:st=>{if(st.i==0&&!st.hist.length&&(!qPlan.length||qPlan.used))qPlan=shuffle([1,1,0,0,Math.random()<.5?1:0]);qPlan.used=1;
      const fromLesson=!others.length||qPlan[st.i%5]!==0,base=fromLesson?pool:others;const c=base.filter(i=>!asked.has(i));const src=c.length?c:base;if(!src.length)return null;let i=src[Math.floor(Math.random()*src.length)];if(!fromLesson){const W=j=>{const ct=CATBY[catOf(R[j])];const t=ct?stOf(ct):0;return t==1?3:t==2?2:1};let tot=0;src.forEach(j=>tot+=W(j));let x=Math.random()*tot;for(const j of src){x-=W(j);if(x<=0){i=j;break}}}asked.add(i);return qFromRec(i)},
    onAnswer:(q,ok)=>{CO.lq.n++;if(ok)CO.lq.ok++;if(CO.lq.ok>=4&&!CO.done.has(lid)){CO.done.add(lid);store.set('jc-done',[...CO.done].join(','))}renderLhint();renderStepsw()},
    onDone:(st,root)=>{const b=root.querySelector('.q2rec');if(b)b.innerHTML=`<p class="hsub">${esc(CO.done.has(lid)?tr('lessonDone'):tr('lessonProg',CO.lq.ok,CO.lq.n))}</p>`;renderStepsw()}});lQuiz.started=false;
  renderLearn()}
function renderLhint(){const id=(lessonsOf(CO.L)[CO.les]||[])[0];$('l-qhint').textContent=CO.done.has(id)?tr('lessonDone'):tr('lessonProg',CO.lq.ok,CO.lq.n)}
function renderStepsw(){const id=(lessonsOf(CO.L)[CO.les]||[])[0];$('l-stepsw').innerHTML=`<button data-st="ex" class="${CO.step=='ex'?'on':''}" aria-pressed="${CO.step=='ex'}">① ${esc(tr('stepEx'))}</button><button data-st="quiz" class="${CO.step=='quiz'?'on':''}${CO.done.has(id)?' done':''}" aria-pressed="${CO.step=='quiz'}">② ${esc(tr('stepQuiz'))}${CO.done.has(id)?' ✓':CO.lq.n?` (${CO.lq.ok}/${CO.lq.n})`:''}</button>`}
function renderLearn(){if(!R.length)return;homeMap();$('l-map').hidden=CO.mode=='guided';const guided=CO.mode=='guided';
  $('l-mode').innerHTML=[['guided',tr('mGuided')],['free',tr('mFree')]].map(([k,l])=>`<button data-m="${k}" class="${CO.mode==k?'on':''}" aria-pressed="${CO.mode==k}">${esc(l)}</button>`).join('');
  $('l-guided').hidden=!guided;$('l-free').hidden=guided;$('l-hint').innerHTML=`${esc(guided?tr('lHintGs'):tr('lHintFs'))} <button class="linkb" data-help="howLearn">${esc(tr('howWorks'))}</button>`;
  if(!guided){renderFree();return}
  $('l-path').innerHTML=pathHTML('data-lv',1).html;
  const ls=lessonsOf(CO.L);
  $('l-steps').innerHTML=ls.map(([id],k)=>`<button role="tab" aria-selected="${k==CO.les}" class="${k==CO.les?'on':''}${CO.done.has(id)?' done':''}" data-l="${k}">${k+1}. ${esc(lessonTxt(id)[0])}${CO.done.has(id)?` ✓ <small class="rip">${esc(tr('revLes'))}</small>`:''}</button>`).join('');
  const id=ls[CO.les][0],tx=lessonTxt(id),lastL=CO.les==ls.length-1;
  let act='';if(CO.done.has(id)){if(!lastL)act=`<button class="main" data-go="next">${esc(tr('nextLesson'))}</button>`;else if(levelDone(CO.L))act=`<p class="lvdone">${esc(tr('levelDone',LV()[CO.L]))}</p>${CO.L<COURSE.length-1?`<button class="main" data-go="level">${esc(tr('nextLevel'))}</button>`:''}<button data-go="tunes">${esc(tr('tryTunes'))}</button>`}
  $('l-head').innerHTML=`<p class="note" style="margin:0">${esc(LV()[CO.L])} · ${esc(tr('lesson'))} ${CO.les+1} / ${ls.length}</p><h2>${esc(tx[0])} ${diBtn(diLesItem())}</h2><p class="lesson-intro">${esc(tx[1])}</p>${act?`<div class="acts" style="margin-top:10px">${act}</div>`:''}`;
  renderStepsw();$('l-exwrap').hidden=CO.step!='ex';$('l-qwrap').hidden=CO.step!='quiz';
  renderLex();renderLhint();if(lQuiz)lQuiz.refresh()}
function renderLex(){const pool=curPool(),ids=pool.slice(CO.page*3,CO.page*3+3);
  $('l-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${CO.page*3+j+1} · ${esc(outcomeOf(R[i]))}${nsIIStepTxt(R[i])}</p>`+card(R[i],i)).join('');
  $('l-more').hidden=$('l-prev').hidden=pool.length<=3;if(CO.step=='ex'&&!$('v-learn').hidden)firstCardCtx($('l-ex'),lnav)}
/* free choice: difficulty of the tunes, how many tunes, cadences up to a level */
const FR={sel:new Set(store.get('jc-fsel','').split('~').filter(Boolean)),page:0,pool:[],auto:'',hard:store.get('jc-fhard','')=='1'};
function freeCats(){const cs=mapCats();let ids=cs.filter(c=>FR.sel.has(c.id)).map(c=>c.id);FR.auto='';
  if(!ids.length){ids=cs.filter(c=>{const t=stOf(c);return t==1||t==2}).map(c=>c.id);FR.auto=ids.length?'weak':''}
  if(!ids.length){ids=cs.filter(c=>c.lv==1).map(c=>c.id);FR.auto='lv1'}return new Set(ids)}
function freePool(){const ok=freeCats(),fam=i=>T[i]?T[i][6]:0;const base=R.map((r,i)=>i).filter(i=>(R[i].k=='c'||nsFamPI(R[i]))&&rateOf(R[i].t)>=0&&ok.has(catOf(R[i]))&&(FR.hard||notExcl(i))).sort((a,b)=>(fam(R[b].t)-fam(R[a].t))||a-b);
  if(FR.hard)return spread(base);const clr=oneEach(clearSort(base).filter(i=>fam(R[i].t)>=4&&isClear(R[i])),r=>r.t+':'+catOf(r));return clearSort(clr.length>=Math.min(8,base.length)?clr:oneEach(base.filter(i=>isClear(R[i],0)),r=>r.t+':'+catOf(r)).concat(base).filter((v,k,a)=>a.indexOf(v)==k))}
function initFree(){$('lf-hard').checked=FR.hard;$('lf-hard').onchange=e=>{FR.hard=e.target.checked;store.set('jc-fhard',FR.hard?'1':'');FR.page=0;renderFree()};$('lf-clr').onclick=()=>{FR.sel.clear();store.set('jc-fsel','');FR.page=0;homeMap();renderFree()};
  $('lf-more').onclick=()=>fPage(1);$('lf-prev').onclick=()=>fPage(-1);$('lf-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>fPage(1),prev:()=>fPage(-1)});
  const fAsked=new Set();const fCmp=()=>{const P=FR.pool.filter(i=>REP(R[i].t)!='pop'),ans=new Set(P.map(i=>R[i].g+'|'+R[i].m));if(ans.size>=3||!P.length)return{ids:[],cats:[]};const sel=new Set(P.map(i=>catOf(R[i]))),shp=new Set(P.map(i=>R[i].sh)),cnt={};
    R.forEach((r,i)=>{if(r.k!='c'||sel.has(catOf(r))||!shp.has(r.sh)||ans.has(r.g+'|'+r.m)||REP(r.t)=='pop'||!T[r.t]||T[r.t][6]<3||!isClear(r,0))return;(cnt[catOf(r)]=cnt[catOf(r)]||[]).push(i)});
    const cats=Object.keys(cnt).sort((a,b)=>cnt[b].length-cnt[a].length).slice(0,Math.max(2,4-ans.size));return{ids:cats.flatMap(k=>cnt[k]),cats}};
  fQuiz=quiz2($('lf-quiz'),{n:()=>10,lvl:()=>Math.max(0,Math.min(4,userLv())),next:st=>{if(!st||st.i==0){FR.cmp=fCmp();let n=$('lf-cmp');if(!n){n=document.createElement('p');n.id='lf-cmp';n.className='note';$('lf-quiz').insertAdjacentElement('beforebegin',n)}n.hidden=!FR.cmp.cats.length;n.textContent=FR.cmp.cats.length?(LANG=='it'?`Con una sola meta la risposta sarebbe sempre la stessa: ho aggiunto ${FR.cmp.cats.length} cadenze di confronto (${FR.cmp.cats.map(k=>CATBY[k]?catName(CATBY[k]):k).join(', ')}).`:`With a single target the answer would always be the same: ${FR.cmp.cats.length} comparison cadences added (${FR.cmp.cats.map(k=>CATBY[k]?catName(CATBY[k]):k).join(', ')}).`):''}
    const useC=FR.cmp&&FR.cmp.ids.length&&Math.random()<.5,base=useC?FR.cmp.ids:FR.pool;const c=base.filter(i=>!fAsked.has(i)&&REP(R[i].t)!='pop');const src=c.length?c:base;if(!src.length)return null;const i=src[Math.floor(Math.random()*Math.min(src.length,200))];fAsked.add(i);return qFromRec(i)}});fQuiz.started=false}
function fPage(d){const p=Math.max(1,Math.ceil(FR.pool.length/3));FR.page=((FR.page+d)%p+p)%p;stopAll();renderFex()}
function renderFree(){FR.pool=freePool();const n=FR.sel.size;
  $('lf-count').textContent=(n?tr('fSel',n):FR.auto=='weak'?tr('fAutoWeak'):tr('fAutoL1'))+' · '+tr('freeCount',fmt(FR.pool.length));$('lf-clr').hidden=!n;const key=FR.pool.length+':'+FR.pool.slice(0,5).join(',')+':'+FR.hard;setTimeout(()=>{if(fQuiz&&!$('l-free').hidden&&!$('v-learn').hidden&&fQuiz.key!==key){fQuiz.key=key;fQuiz.start()}},30)}
function renderFex(){const ids=FR.pool.slice(FR.page*3,FR.page*3+3);setTimeout(()=>{if(!$('l-free').hidden&&!$('v-learn').hidden)firstCardCtx($('lf-ex'),{next:()=>fPage(1),prev:()=>fPage(-1)})});$('lf-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${FR.page*3+j+1} · ${esc(outcomeOf(R[i]))}${nsIIStepTxt(R[i])}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;$('lf-more').hidden=$('lf-prev').hidden=FR.pool.length<=3}

/* ================= difficulty of cadences ================= */
/* quality of the II ('h' = m7b5, 'm' = other, '' = no II) and of the arrival chord of a cadence record */
const semiQ=x=>/^[A-G][b#]?(m7b5|ø|h7?)/.test(x||''),dimQ=x=>/^[A-G][b#]?(o|0|dim)/.test(x||''),majQ=x=>/^[A-G][b#]?(6|maj|M|\^|add|$|\/)/.test(x||'');
function iiQ(r){const j=r.k=='c'?r.l.split('|').indexOf('II'):-1;return j<0?'':semiQ(r.c.split('|')[j])?'h':'m'}
/* mode a II–V heads to: the arrival if it resolves, otherwise the expected target */
function iiTo(r){const a=r.o=='risolta'?tgQual(arrOf(r)):'';return a||r.m}
/* variant of an example: mM = IIm7 to major, hm = IIm7b5 to minor, mm / hM = the mixed ones, n = no II */
const iiVar=r=>{const q=iiQ(r);return q?q+iiTo(r):'n'};
function arrOf(r){const l=r.l.split('|'),j=Math.max(l.lastIndexOf('V'),l.lastIndexOf('subV'),l.lastIndexOf('viio7'));return j<0?'':r.c.split('|')[j+1]||''}
function qualScore(r){const h=iiQ(r)=='h',a=arrOf(r);return(h?1.5+(r.o=='risolta'&&majQ(a)?1:0):r.m=='m'?1:0)+(r.o!='vamp'&&(semiQ(a)||dimQ(a))?1:0)}
/* minor II–V (with IIm7b5) of a degree that resolves to a major chord: chord i is its II or its V. Returns the minor key it comes from */
function loanII(S,i){const s=S.s,c=s[i];if(!c||!c[6]||!/^(II|V)$/.test(c[8]))return'';let v=i;if(c[8]=='II'){while(v<s.length&&s[v][8]=='II'&&s[v][7]==c[7])v++}else while(v&&s[v-1][8]=='V'&&s[v-1][7]==c[7])v--;
  const V=s[v],II=s[v-1];if(!V||!II||V[8]!='V'||V[7]!=c[7]||II[8]!='II'||II[7]!=c[7]||!semiQ(pretty(II[0])))return'';let z=v;while(z<s.length&&s[z][8]=='V'&&s[z][7]==c[7])z++;
  const Z=s[z];if(!Z||!s[z-1][10])return'';const p=pretty(Z[0]);return majQ(p)&&(tgRoot(p)-tgRoot(pretty(V[0]))+12)%12==5?c[6].split(' ')[0]+' minor':''}
let CSC=null;
function cadScore(r){if(r.k=='p')return 3+(['plag','mix'].includes(r.pc)?0:1);if(r.k=='i')return 4+(['IVm7','IVm6','IVm','bVII7'].includes(r.bo)?0:1.5);const pc=DEG.indexOf(r.g),d=Math.min((pc*7)%12,12-(pc*7)%12);
  return d*.8+qualScore(r)+({risolta:0,evitata:3.5,'inganno V→VI':1.5,'inganno V→bVI':2.5,'catena II–V':3,vamp:1,turnaround:1.5}[r.o]||1)+(/subV/.test(r.sh)?2:0)+(r.sh=='viio7-I'?2:0)+(r.sh=='V'?.5:0)+(XT(r)?1:0)}
const lb=(a,v)=>{let lo=0,hi=a.length;while(lo<hi){const m=lo+hi>>1;a[m]<v?lo=m+1:hi=m}return lo};
function cadScores(){if(CSC)return CSC;const s=R.map(cadScore),o=s.slice().sort((a,b)=>a-b);CSC={s,lv:s.map(v=>Math.min(5,Math.floor((lb(o,v)+lb(o,v+1e-9))/2/o.length*5)+1))};return CSC}
const dots=n=>'●'.repeat(n)+'○'.repeat(5-n);

/* ================= notation of secondary cadences + anthology ================= */
const low=g=>g.replace(/[IV]+/,x=>x.toLowerCase());
const MINQ=q=>/^(m(?!aj)|ø|o)/.test(q);
const clsQ=q=>q.replace(/^m7b5$/,'ø7').replace(/^mMaj7$/,'(maj7)').replace(/^m(?!aj)/,'').replace(/^o7$/,'°7').replace(/^o$/,'°');
/* === qualità della meta delle dominanti secondarie (22/12) === */
const TGDEF={II:'m',III:'m',VI:'m',IV:'M',V:'M',bII:'M',bIII:'M',bVI:'M',bVII:'M'};
function tgQual(sy){const m=pretty(sy||'').match(/^[A-G][b#]?([^/]*)/);if(!m)return'';const q=m[1];if(/^(m7b5|o|°|dim)/.test(q))return'';if(/^(maj|M|6|add|$)/.test(q))return'M';return/^(m|-)/.test(q)?'m':''}
const tgRoot=sy=>{const m=pretty(sy||'').match(/^([A-G][b#]?)/);return m?pcOf(m[1]):null};
const TGUP={V:5,subV:11,viio7:1};
/* suffix after the degree: '' = diatonic target (or target not reached) */
function tgSfx(g,l,from,to){if(!g||g=='I'||!to||!(l in TGUP))return'';const a=tgRoot(from),b=tgRoot(to);if(a==null||b==null||(b-a+12)%12!=TGUP[l])return'';const q=tgQual(to);return!q||q==TGDEF[g]?'':q=='M'?'maj':'m'}
/* same, for chord i of a tune: a related II looks ahead to its dominant */
function tgSlot(S,i){const s=S.s,n=s.length,c0=s[i],g=c0[7]?c0[7].split(' of ')[0]:'';let k=i;
  if(c0[8]=='II'){let j=i+1;while(j<n&&j<=i+3&&s[j][7]==c0[7]&&s[j][8]=='II')j++;if(j>=n||s[j][7]!=c0[7]||!(s[j][8]in TGUP))return'';k=j}
  const c=s[k];let j=k+1;while(j-k<n&&tgRoot(s[j%n][0])==tgRoot(c[0]))j++;return tgSfx(g,c[8],c[0],s[j%n][0])}
/* same, for a cadence record */
function tgRec(r){if(r.k!='c')return'';const l=r.l.split('|'),c=r.c.split('|');let k=-1;l.forEach((x,j)=>{if(x in TGUP)k=j});return k<0?'':tgSfx(r.g,l[k],c[k],c[k+1])}
const tgMinor=(g,x)=>x=='m'||(x==''&&TGDEF[g]=='m');
const tgSplit=g=>{const m=String(g).match(/^([b#]?(?:VII|VI|IV|V|III|II|I))(maj|m)?$/);return m?[m[1],m[2]||'']:[g,'']};
function targetKeyCad(ids){const rs=ids.map(i=>R[i]).filter(r=>r.k=='c');if(!rs.length)return'';const r=rs[0],g=r.g,sx=tgRec(r);const minor=g=='I'||!TGDEF[g]&&!sx?rs.filter(x=>x.m=='m').length*2>rs.length:tgMinor(g,sx);
  const ch=[];r.n.split('|').forEach((n,j)=>{const l=r.l.split('|')[j];if(!['II','V','subV','viio7'].includes(l))return;ch.push([l,n.replace(/^[b#]?[IV]+/,'')])});if(!ch.length)return'';
  const tJ=g+(minor&&g!='I'?'m':''),tC=minor?low(g):g,tonic=minor?'i':'I';
  const jz=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q;const bk=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q.replace(/^m7b5$/,'m7(b5)');
  const cl=([l,q])=>l=='viio7'?'vii°7':l=='subV'?'bII'+q:(MINQ(q)?l.toLowerCase():l)+clsQ(q);
  if(g=='I'){const tj=minor?'Im':'I';return NOTA=='jazz'?ch.map(jz).join(' – ')+' → '+tj:NOTA=='berklee'?ch.map(bk).join(' – ')+' → '+tj:NOTA=='classical'?ch.map(cl).join(' – ')+' → '+tonic:tonic+': '+ch.map(cl).join(' – ')+' → '+tonic}
  return NOTA=='jazz'?ch.map(jz).join(' – ')+' of '+tJ:NOTA=='berklee'?ch.map(c=>bk(c)+'/'+g+sx).join(' – '):NOTA=='classical'?ch.map(c=>cl(c)+'/'+tC).join(' – '):tC+': '+ch.map(cl).join(' – ')+' → '+tonic}
let FORMS=null,FAMB=new Set();
function formulaOf(r){if(r.k=='p')return'Pop: '+popName(r.pc);if(r.k=='i')return'Interchange: '+r.bo;const n=r.n.split('|'),l=r.l.split('|');const f=n.filter((x,j)=>l[j]&&!['I','VI','bVI'].includes(l[j])).join(' → ');return f?f+'§'+r.g+tgRec(r):''}
const fname=k=>{const[f,g]=k.split('§');return g===undefined||!FAMB.has(f)?f.replace('Interchange: ',tr('interchange')+': '):f+' (→ '+g+')'};
function formulaInC(k){if(k.startsWith('Interchange: '))return inC(k.slice(13));return k.split('§')[0].split(' → ').map(inC).join(' – ')}
function buildForms(){if(FORMS)return;const m=new Map();R.forEach((r,i)=>{const f=formulaOf(r);if(!f)return;if(!m.has(f))m.set(f,[]);m.get(f).push(i)});FORMS=[...m.entries()].filter(e=>e[1].length>=3).sort((a,b)=>b[1].length-a[1].length);
  const c={};FORMS.forEach(([k])=>{const f=k.split('§')[0];c[f]=(c[f]||0)+1});FAMB=new Set(Object.keys(c).filter(f=>c[f]>1))}
const coarse=r=>r.k=='i'?'prestito':r.k=='p'?'pop':r.o;
/* parallel mode a borrowed chord comes from (Berklee convention: "bIIImaj7 · from Aeolian") */
function borrowMode(n){n=String(n||'').replace(/\s*\(.*\)$/,'');const m=n.match(/^([b#]?)(VII|VI|IV|V|III|II|I)(.*)$/);if(!m)return'minor';const acc=m[1],deg=m[2],q=m[3];
  if(acc=='#'&&deg=='IV')return'Lydian';
  if(acc=='b'&&deg=='II')return'Phrygian';
  if(acc=='b'&&deg=='VII')return /^(maj7|6|)$/.test(q)?'Mixolydian':'Aeolian';
  if(!acc&&deg=='IV'&&q=='7')return'Dorian';
  if(!acc&&deg=='V'&&/^m/.test(q))return'Mixolydian';
  if(!acc&&deg=='I'&&q=='m6')return'Dorian';
  if(!acc&&deg=='I'&&/^m\(maj7\)/.test(q))return'melodic minor';
  return'Aeolian'}
const fromMode=n=>'from '+borrowMode(n);
function formDiff(ids){const cs=cadScores().s;const m=ids.reduce((a,i)=>a+cs[i],0)/ids.length;return m+2*(1-Math.log(ids.length)/Math.log(FORMS[0][1].length+1))}
/* ================= cadence categories: same dominant toward the same target = one category ================= */
const IGRP=bo=>/^IVm/.test(bo)?'IVm':/^Im/.test(bo)?'Im':/^bVII7/.test(bo)?'bVII7':/^bVII/.test(bo)?'bVIImaj7':/^bVI/.test(bo)?'bVImaj7':/^bIII/.test(bo)?'bIIImaj7':/^bII/.test(bo)?'bII':/^IIm7b5/.test(bo)?'IIm7(b5)':bo;
function catOf(r){if(r.k=='p')return'p|'+r.pc;if(r.k=='i')return'i|'+IGRP(r.bo);const l=r.l.split('|');const k=l.includes('subV')?'subV':l.includes('viio7')?'viio7':l.includes('V')?'V':null;return k?k+'|'+r.g+tgRec(r):null}
const FAMS=['V','subV','viio7','i','p'];
const POPC={mix:['bVII → I','Bb → C'],dplag:['bVII → IV → I','Bb → F → C'],eol:['bVI → bVII → I','Ab → Bb → C'],plag:['IV → I','F → C'],plagm:['IVm → I','Fm → C'],cmed:['I ↔ bIII / III / bVI / VI','C → Ab, C → E …']};
const popName=pc=>tr('pop_'+pc);
let CATS=null,CATBY={};
function buildCats(){if(CATS)return CATS;const m=new Map();R.forEach((r,i)=>{if(ST.nocls&&REP(r.t)=='cls')return;const c=catOf(r);if(!c)return;if(!m.has(c))m.set(c,[]);m.get(c).push(i)});
  const cs=cadScores().s;const maxN=Math.max(...[...m.values()].map(x=>x.length));
  CATS=[...m.entries()].map(([id,ids])=>{const[fam,g0]=id.split('|');const[g,sx]=['i','p'].includes(fam)?[g0,'']:tgSplit(g0);const tunes=new Set(ids.map(i=>R[i].t)).size;const res=ids.filter(i=>R[i].o=='risolta').length;
    const minor=['i','p'].includes(fam)||g=='I'||!TGDEF[g]&&!sx?ids.filter(i=>R[i].m=='m').length*2>ids.length:tgMinor(g,sx);const d=ids.reduce((a,i)=>a+cs[i],0)/ids.length+2*(1-Math.log(ids.length)/Math.log(maxN+1));
    return{id,fam,g,sx,ids,tunes,res,minor,d}});
  const ds=CATS.map(c=>c.d).sort((a,b)=>a-b);CATS.forEach(c=>{c.lv=Math.min(5,Math.floor(lb(ds,c.d)/ds.length*5)+1);CATBY[c.id]=c});return CATS}
function humName(c){if(c.fam=='p')return popName(c.g);if(c.fam=='i')return tr('hnI')[c.g]||c.g;return tr({V:'hnV',subV:'hnS',viio7:'hnD'}[c.fam],c.g+(c.sx||''))}
const catSub=c=>c.fam=='p'?catInC(c):catName(c)+' · '+catInC(c);
function catName(c){if(c.fam=='p')return popName(c.g);if(c.fam=='i')return c.g;const p={V:'V7',subV:'subV7',viio7:'VIIo7'}[c.fam];return c.g=='I'?p+' → I'+(c.minor?'m':''):p+'/'+c.g+(c.sx||'')}
function catInC(c){if(c.fam=='p')return(POPC[c.g]||['',''])[1];if(c.fam=='i')return inC(c.g.replace(/\(b5\)/,'b5'));const t=DEG.indexOf(c.g),d={V:7,subV:1,viio7:11}[c.fam],r=(t+d)%12;if(c.minor&&c.g=='I'){const N=SP[9];return(c.fam=='viio7'?['A','A#','B','C','C#','D','D#','E','F','F#','G','G#'][r]+'o7':N[r]+'7')+' → '+N[t]+'m'}const tg=SP[0][t]+(c.minor?'m':'');return(c.fam=='viio7'?['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][r]+'o7':SP[0][r]+'7')+' → '+tg}
const splitFam=f=>f=='V';
/* horizontal bars: length = number of tunes, split resolved / not resolved for the V7 family */
function catChart(list,sel,clickAttr){const max=Math.max(1,...list.map(c=>c.tunes));let h='';
  for(const f of FAMS){const g=list.filter(c=>c.fam==f);if(!g.length)continue;const op=g.some(c=>c.id==sel)||(!sel&&f==FAMS.find(x=>list.some(c=>c.fam==x)));const lk=['subV','viio7','i'].includes(f)&&!advOpen();h+=`<details class="cfam${lk?' lk':''}"${op?' open':''}><summary><h4>${esc(tr('fam_'+f))} <span class="note">${g.length}</span></h4>${lk?`<span class="lkn">🔒 ${esc(tr('famLock'))}</span>`:''}</summary>${!splitFam(f)?`<p class="note">${esc(tr(f=='i'?'famNoteI':f=='p'?'famNoteP':'famNoteS'))}</p>`:''}`;
    h+=g.map(c=>{const w=c.tunes/max*100,rp=c.ids.length?c.res/c.ids.length:0;return `<button class="crow${c.id==sel?' on':''}" ${clickAttr}="${esc(c.id)}" title="${esc(humName(c)+' · '+catName(c)+' · '+tr('inC')+' '+catInC(c))}"><span class="cl">${esc(humName(c))}<small>${esc(catSub(c))}</small></span><span class="cb"><span class="cbar" style="width:${w.toFixed(1)}%">${splitFam(f)?`<i class="r" style="width:${(rp*100).toFixed(1)}%"></i><i class="u"></i>`:'<i class="n" style="width:100%"></i>'}</span></span><span class="cn">${fmt(c.tunes)}${splitFam(f)?` · ${Math.round(rp*100)}%`:''}</span></button>`}).join('')+'</details>'}
  return h}
function makeAnth(root,defFame){buildCats();const A={cur:null,page:0,of:null,ii:'',ord:store.get('jc-aord','diff'),th:+store.get('jc-ath','20')};
  root.innerHTML=`<div class="panel"><h2 hidden></h2><p class="hint ah" hidden></p><div class="acts" hidden><label class="note ordl"></label><select class="ford" style="width:auto"></select><label class="note thl"></label><select class="fth" style="width:auto"></select><select class="fame" style="width:auto"></select></div>
   <div class="cchart"><div class="clist"></div></div><div class="fhead" style="margin-top:16px"></div></div><div class="exl"></div><p class="acts"><button class="ghost exp"></button><button class="exm"></button></p><div class="nsx5"></div>`;
  const q=s=>root.querySelector(s);let fameV=String(defFame);
  const visible=()=>{const th=T.length>200?20:1;let l=CATS.filter(c=>c.tunes>=th);l.sort((a,b)=>a.d-b.d);return l};
  const cur=()=>CATBY[A.cur];
  const order=()=>{const c=cur();if(!c)return[];let ids=famous(c.ids,+fameV);if(A.ii)ids=ids.filter(i=>iiVar(R[i])==A.ii);if(A.of)ids=ids.filter(i=>coarse(R[i])==A.of);
    return clearSort(ids,c.fam=='V'&&c.g=='I'&&A.ii[0]!='h'&&A.ii!='mm'?(c.minor?'m':'M'):'')};
  const page=d=>{const n=order().length,p=Math.max(1,Math.ceil(n/3));A.page=((A.page+d)%p+p)%p;stopAll();render()};
  function statics(){q('h2').textContent=tr('anthology');q('.ah').textContent=tr('catHint');q('.ordl').textContent=tr('sortBy');q('.thl').textContent=tr('thLabel');
    q('.ford').innerHTML=[['diff',tr('ordDiffC')],['freq',tr('ordFreqC')]].map(([v,l])=>`<option value="${v}"${A.ord==v?' selected':''}>${esc(l)}</option>`).join('');
    q('.fth').innerHTML=[10,20,50,0].map(v=>`<option value="${v}"${A.th==v?' selected':''}>${esc(v?tr('thN',v):tr('thAll'))}</option>`).join('');
    q('.fame').innerHTML=[['0',tr('allTunes')],['3','★★★ '+tr('andUp')],['4','★★★★ '+tr('andUp')],['5',tr('only5')]].map(([v,l])=>`<option value="${v}"${v==fameV?' selected':''}>${esc(l)}</option>`).join('');
    q('.exp').textContent=tr('prev3')}
  function drawChart(){const l=visible();if(!l.find(c=>c.id==A.cur)&&!(CATBY[A.cur]&&CATBY[A.cur].par&&l.includes(CATBY[A.cur].par)))A.cur=(l[0]||{}).id;q('.clist').innerHTML=catList(l,A.cur)}
  function render(){const c=cur();if(!c){q('.fhead').innerHTML='';q('.exl').innerHTML='';return}
    const oc={};c.ids.forEach(i=>{const o=coarse(R[i]);oc[o]=(oc[o]||0)+1});const nII={mM:0,hm:0,mm:0,hM:0,n:0};c.ids.forEach(i=>nII[iiVar(R[i])]++);
    q('.fhead').innerHTML=`<div class="formula">${esc(c.fam=='p'||c.fam=='i'?humName(c):catName(c))} <button class="q" data-help="notations" aria-label="?">?</button></div><div class="inc"><span class="note">${esc(c.minor&&c.g=='I'&&c.fam!='p'&&c.fam!='i'?(LANG=='it'?'in La minore:':'in A minor:'):tr('inC'))}</span> ${esc(catInC(c))}</div>
     <div class="note" style="margin:6px 0 8px"><span class="badge">${esc(nsCadGT(c.lv))}</span> ${esc(tr('catCount',fmt(c.ids.length),fmt(c.tunes)))}${nsCatRes(c)}</div>${nsCatMore(c)}
     ${c.fam=='V'?`<div class="chips" style="margin-bottom:6px"><span class="note" style="align-self:center">${esc(tr('variant'))}</span>${[['',tr('allVar'),c.ids.length],...['mM','hm','mm','hM'].map(k=>[k,tr('iiVar')[k],nII[k]]),['n',tr('withoutII'),nII.n]].filter(x=>!x[0]||x[2]||x[0]!='n').map(([v,l,n])=>`<button class="chip${A.ii==v?' on':''}${n?'':' nsv0'}" data-ii="${v}"${n?'':' disabled title="'+esc(LANG=='it'?'Nessun caso nei brani analizzati':'No cases in the analysed tunes')+'"'}>${esc(l)} · ${fmt(n)}</button>`).join('')}</div>`:''}<details class="exf"${A.of?' open':''}><summary>⋯ ${esc(tr('exFilt'))}</summary>
     <div class="chips"><span class="note" style="align-self:center">${esc(tr('fOutcome'))}</span>${Object.entries(oc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([o,n])=>`<button class="chip${A.of==o?' on':''}" data-of="${esc(o)}">${esc(tr('out')[o]||o)} · ${fmt(n)}</button>`).join('')}${A.of?`<button class="chip" data-of="">${esc(tr('allOut'))}</button>`:''}</div></details>`;
    const ord=order();const ids=ord.slice(A.page*3,A.page*3+3);
    q('.exl').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${A.page*3+j+1} · ${esc(outcomeOf(R[i]))}${nsIIStepTxt(R[i])}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;
    q('.exm').hidden=q('.exp').hidden=ord.length<=3;q('.exm').textContent=(A.page+1)*3>=ord.length?tr('startAgain'):tr('more3');if(root.offsetParent)firstCardCtx(q('.exl'),{next:()=>page(1),prev:()=>page(-1)});nsCat5(c,root)}
  const pick=id=>{A.cur=id;A.page=0;A.of=null;A.ii='';stopAll();drawChart();render();q('.fhead').scrollIntoView({block:'start',behavior:'smooth'})};
  statics();A.cur=null;drawChart();render();
  q('.ford').onchange=e=>{A.ord=e.target.value;store.set('jc-aord',A.ord);drawChart()};q('.fth').onchange=e=>{A.th=+e.target.value;store.set('jc-ath',A.th);drawChart();render()};
  q('.fame').onchange=e=>{fameV=e.target.value;A.page=0;stopAll();render()};
  q('.clist').onclick=e=>{const b=e.target.closest('[data-cat]');if(b)pick(b.dataset.cat)};
  q('.fhead').onclick=e=>{const b=e.target.closest('[data-of]'),v=e.target.closest('[data-ii]');if(b){A.of=b.dataset.of||null;A.page=0;render()}else if(v){A.ii=v.dataset.ii;A.page=0;render()}};
  q('.exm').onclick=()=>page(1);q('.exp').onclick=()=>page(-1);
  q('.exl').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>page(1),prev:()=>page(-1)});
  return{refresh:()=>{statics();drawChart();render()},show:()=>render(),open:(id,of)=>{if(!CATBY[id])return;if(CATBY[id].tunes<A.th){A.th=0;statics()}pick(id);if(of){A.of=of;render()}}}}


/* ================= expert: catalogue ================= */
const F={k:new Set(['c']),g:new Set(),m:new Set(),sh:new Set(),o:new Set(),x:new Set(),bo:new Set(),st:new Set(),bl:new Set(),fa:new Set(),q:''};
let view=[],shown=0,eAnth,eQuiz,BOS=[];
function xcat(x){if(!x||!x.length)return['nessuna'];const o=[];for(const a of x){if(['b9','#9','b13','#11','#5','alt'].includes(a))o.push(a);if(a=='9'||a=='13')o.push('9 / 13')}return o.length?o:['nessuna']}
function styleOf(r){const rh=T[r.t][2];for(const k in STY)if(STY[k].includes(rh))return k;return'Other'}
function match(r){if(F.k.size&&!F.k.has(r.k))return false;
  if(r.k=='c'){if(F.g.size&&!F.g.has(r.g))return false;if(F.m.size&&!F.m.has(r.m))return false;if(F.sh.size&&!F.sh.has(r.sh))return false;if(F.o.size&&!F.o.has(r.o))return false;if(F.x.size&&!xcat(r.x).some(a=>F.x.has(a)))return false}
  else if(r.k=='i'&&F.bo.size&&!F.bo.has(r.bo))return false;
  if(F.st.size&&!F.st.has(styleOf(r)))return false;if(F.fa.size&&T[r.t][6]<Math.min(...[...F.fa].map(Number)))return false;
  if(F.bl.size&&!F.bl.has(T[r.t][5]?'blues':'non blues'))return false;if(F.q&&!norm(T[r.t][0]).includes(F.q)&&!norm(T[r.t][1]).includes(F.q))return false;return true}
let FC={};
const FVAL={k:r=>[r.k],g:r=>r.k=='c'?[r.g]:[],m:r=>r.k=='c'?[r.m]:[],sh:r=>r.k=='c'?[r.sh]:[],o:r=>r.k=='c'?[r.o]:[],x:r=>r.k=='c'?xcat(r.x):[],bo:r=>r.k=='i'?[r.bo]:[],st:r=>[styleOf(r)],bl:r=>[T[r.t][5]?'blues':'non blues'],fa:r=>['5','4','3','2'].filter(v=>T[r.t][6]>=+v)};
function facets(){FC={};for(const key in FVAL){const keep=F[key];F[key]=new Set();if(key=='k'&&!keep.size)F[key]=keep;const c={};R.forEach(r=>{if(!match(r))return;FVAL[key](r).forEach(v=>c[v]=(c[v]||0)+1)});F[key]=keep;FC[key]=c}}
function chipRow(id,key,vals,labels){const c=FC[key]||{};$(id).innerHTML=vals.map((v,i)=>{const n=c[v]||0,on=F[key].has(v);return`<button class="chip${on?' on':''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${on}"${!n&&!on?' disabled':''}>${esc(labels?labels[i]:v)} <span class="note">${fmt(n)}</span></button>`}).join('')}
const PRE=[{g:['III'],sh:['II-V-I','II-V']},{g:['II'],m:['m'],sh:['II-V-I']},{g:['IV'],sh:['V-I','V']},{sh:['subV-I','II-subV-I']},{sh:['viio7-I']},{o:['inganno V→VI','inganno V→bVI']},{o:['evitata']},{k:['i'],bo:['IVm7','IVm6','IVm','bVII7']}];
function renderFilters(){chipRow('f-k','k',['c','i','p'],[tr('cadences'),tr('interchange'),tr('popCads')]);chipRow('f-g','g',DEG);chipRow('f-m','m',['M','m'],[tr('major'),tr('minor')]);
  chipRow('f-sh','sh',SH,SH.map(s=>tr('shape')[s]));chipRow('f-o','o',OUT,OUT.map(o=>tr('out')[o]));chipRow('f-x','x',XS,[tr('none'),...XS.slice(1)]);chipRow('f-bo','bo',BOS);
  chipRow('f-st','st',[...Object.keys(STY),'Other'],[...Object.keys(STY),tr('other')]);chipRow('f-bl','bl',['blues','non blues'],[tr('blues'),tr('notBlues')]);chipRow('f-fa','fa',['5','4','3','2'],['★★★★★','★★★★ '+tr('andUp'),'★★★ '+tr('andUp'),'★★ '+tr('andUp')]);
  $('presets').innerHTML=tr('presets').map((p,i)=>`<button class="chip" data-p="${i}">${esc(p)}</button>`).join('')}
function renderList(reset){if(reset){shown=0;$('list').innerHTML=''}
  if(!view.length){$('list').innerHTML=`<div class="empty">${esc(tr('noMatch'))}</div>`;$('more').hidden=true;return}
  const add=view.slice(shown,shown+30);$('list').insertAdjacentHTML('beforeend',add.map(i=>card(R[i],i)).join(''));shown+=add.length;$('more').hidden=shown>=view.length;$('more').textContent=tr('showMore',fmt(view.length-shown))}
let ESORT=store.get('jc-esort','diff');
function update(){view=[];R.forEach((r,i)=>{if(match(r))view.push(i)});facets();if(ESORT!='order'){const cs=cadScores().s;view.sort(ESORT=='diff'?(a,b)=>cs[a]-cs[b]||T[R[b].t][6]-T[R[a].t][6]:(a,b)=>T[R[b].t][6]-T[R[a].t][6]||a-b)}
  $('e-sort').innerHTML=[['diff',tr('sortDiff')],['fame',tr('sortFame')],['order',tr('sortOrder')]].map(([v,l])=>`<option value="${v}"${ESORT==v?' selected':''}>${esc(l)}</option>`).join('');renderFilters();$('count').textContent=tr('entries',fmt(view.length));$('e-qhint').textContent=tr('eQuizHintN',fmt(view.filter(i=>R[i].k=='c').length));renderList(true)}
function initExpert(){const bc={};R.forEach(r=>{if(r.k=='i')bc[r.bo]=(bc[r.bo]||0)+1});BOS=Object.keys(bc).sort((a,b)=>bc[b]-bc[a]);
  $('presets').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRE[b.dataset.p];for(const k of['g','m','sh','o','x','bo','st','bl'])F[k]=new Set(p[k]||[]);F.k=new Set(p.k||['c']);update()};
  document.querySelector('aside').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const s=F[b.dataset.k],v=b.dataset.v;if(b.dataset.k=='fa'){const on=s.has(v);s.clear();if(!on)s.add(v)}else s.has(v)?s.delete(v):s.add(v);if(b.dataset.k=='bo'&&s.size)F.k.add('i');update()});
  $('q').oninput=e=>{F.q=norm(e.target.value.trim());update()};
  $('reset').onclick=()=>{for(const k of['g','m','sh','o','x','bo','st','bl','fa'])F[k].clear();F.k=new Set(['c']);F.q='';$('q').value='';update()};
  $('e-sort').onchange=e=>{ESORT=e.target.value;store.set('jc-esort',ESORT);update()};
  $('more').onclick=()=>renderList(false);$('list').onclick=e=>cardClick(e,c=>R[c.dataset.i]);
  eAnth=makeAnth($('e-a'),0);
  eQuiz=makeQuiz($('e-quiz'),{...DEGQ,pool:()=>view.filter(i=>R[i].k=='c'),answer:r=>r.g,options:r=>degOptions(view.filter(i=>R[i].k=='c'),r),askMode:()=>$('e-qmode').checked});
  const tabs=[['e-tab-a','e-a'],['e-tab-x','e-x'],['e-tab-q','e-q']];tabs.forEach(([b,v])=>$(b).onclick=()=>{stopAll();tabs.forEach(([b2,v2])=>{$(v2).hidden=v2!=v;$(b2).classList.toggle('on',b2==b)});cadNav();if(v=='e-a')eAnth.show();else if(v=='e-x')firstCardCtx($('list'));else setCtx({})});
  update();eAnth.show();cadNav()}

/* ================= whole tune ================= */
const TU={sp:store.get('jc-surp','0')=='1',an:store.get('jc-showan','0')=='1',i:-1,view:'analysis',sel:-1,L:99,mode:'depth',segs:[],bar:0,bass:'',nota:store.get('jc-tnota','berklee')};
async function loadSongs(){if(SONGS)return;$('t-body').innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;const[s,t]=await Promise.all([getData('songs'),getData('trees')]);SONGS=s;edvTagS();TREEBY={};t.forEach(x=>{x.W=x.l.map(()=>1);x.l.map((c,i)=>i).sort((a,b)=>x.l[b][4]-x.l[a][4]).forEach(i=>{const h=x.l[i][5];if(h>=0)x.W[h]+=x.W[i]});x.maxD=Math.max(...x.l.map(c=>c[4]));TREEBY[x.t]=x})}
/* ================= feedback: 4 buttons on tunes, examples and quiz questions =================
   Each click is remembered in this browser and, if a collection address is configured (config.js),
   sent as one anonymous row: date, where, tune, bars, cadence, kind of feedback, +1 / -1. No personal data. */
const FBK=['like','hard','easy','unclear'];
let FBS={};try{FBS=JSON.parse(store.get('jc-fb','{}'))||{}}catch(e){}
try{const old=JSON.parse(store.get('jc-rate','{}'));for(const k in old)if(old[k]>0){const key='brano|'+k+'|';FBS[key]=FBS[key]||[];if(!FBS[key].includes('like'))FBS[key].push('like')}store.set('jc-rate','{}');store.set('jc-fb',JSON.stringify(FBS))}catch(e){}
const fbTune=i=>({w:'brano',t:T[i][0],b:'',c:''});
const fbRec=(r,w)=>({w,t:T[r.t][0],b:String(barsTxt(r)),c:r.k=='c'?r.c.split('|').join(' ')+' → '+r.g+(r.m=='m'?'m':'')+' · '+r.o:r.k=='p'?'pop '+r.pc+' '+r.c.split('|').join(' '):'interscambio '+r.bo});
const fbKey=it=>it.w+'|'+it.t+'|'+it.b;
const fbHas=(it,k)=>(FBS[fbKey(it)]||[]).includes(k);
const rateOf=i=>fbHas(fbTune(i),'like')?1:0;
const rateMark=i=>rateOf(i)>0?' <span class="favm">★</span>':'';
function fbSend(it,k,v){const url=window.JC_FEEDBACK_URL;if(!url)return;
  try{fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({where:it.w,tune:it.t,bars:it.b,cadence:it.c,feedback:k,value:v,lang:LANG})}).catch(()=>{})}catch(e){}}
function fbToggle(it,k){const key=fbKey(it),cur=FBS[key]||[];let next;
  if(cur.includes(k)){next=cur.filter(x=>x!=k);fbSend(it,k,-1)}
  else{next=[...cur,k];fbSend(it,k,1);const opp={hard:'easy',easy:'hard'}[k];if(opp&&cur.includes(opp)){next=next.filter(x=>x!=opp);fbSend(it,opp,-1)}}
  if(next.length)FBS[key]=next;else delete FBS[key];store.set('jc-fb',JSON.stringify(FBS))}
const FBI={like:'👍',hard:'😓',easy:'😌',unclear:'❓'};
function fbBtns(it){const fav=fbHas(it,'like');const more=FBK.filter(k=>k!='like');const nOn=more.filter(k=>fbHas(it,k)).length;
  return `<div class="fb" role="group" aria-label="${esc(tr('fbLabel'))}" data-fb-item="${esc(JSON.stringify(it))}"><button class="fbb fbstar${fav?' on':''}" data-fb="like" aria-pressed="${fav}" title="${esc(tr(fav?'favOn':'favAdd'))}"><span aria-hidden="true">${fav?'★':'☆'}</span></button>`+
  `<details class="fbmore"><summary class="fbb" title="${esc(tr('fbLabel'))}" aria-label="${esc(tr('fbLabel'))}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5V16.5H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/></svg>${nOn?`<span class="fbn">${nOn}</span>`:''}</summary><div class="fbmenu">`+
  more.map(k=>{const on=fbHas(it,k);const l=k=='unclear'&&it.w=='brano'?tr('fbUnclearTune'):tr('fb_'+k);return `<button class="${on?'on':''}" data-fb="${k}" aria-pressed="${on}"><span aria-hidden="true">${FBI[k]}</span> ${esc(l)}${on?' ✓':''}</button>`}).join('')+`</div></details></div>`}
document.addEventListener('click',e=>{document.querySelectorAll('details.fbmore[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fb]');if(!b)return;e.stopPropagation();const box=b.closest('.fb');let it;try{it=JSON.parse(box.dataset.fbItem)}catch(x){return}
  fbToggle(it,b.dataset.fb);box.outerHTML=fbBtns(it);const tt=$('toast');tt.innerHTML=`<b>${esc(tr('fbThanks'))}</b><span>${esc(window.JC_FEEDBACK_URL?tr('fbSent'):tr('fbLocal'))}</span>`;tt.hidden=false;clearTimeout(window.__fbT);window.__fbT=setTimeout(()=>{tt.hidden=true},1600)},true);
/* ================= tune library (page "Tunes") ================= */
const TL={lv:0,q:'',all:new Set(),fav:0,rep:'all',sort:store.get('jc-lsort','fame')};
const META=i=>T[i][11]||{};const REP=i=>META(i).rep||'jazz';const NF=i=>!!META(i).nf;
const NFG=['modale','colore','cromatismo','pedale'];
function repOk(i){return TL.rep=='all'||(TL.rep=='nf'?NF(i):REP(i)==TL.rep)}
const ICO={vid:'<svg class="xico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>',score:'<svg class="xico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 2v5h5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 10v6.2a1.8 1.8 0 1 1-1.2-1.7V11l3.5-.9" fill="currentColor"/></svg>',tab:'<svg class="xico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18M9 9v11M15 9v11" stroke="currentColor" stroke-width="1.5"/></svg>'};
const mss=x=>Math.floor(x/60)+':'+String(Math.round(x%60)).padStart(2,'0');
const ytAt=(u,t)=>u+(u.includes('?')?'&':'?')+'t='+Math.round(t)+'s';
const CRIT=()=>tr('crit');
function renderLib(){const q=TL.q;let ids=T.map((t,i)=>i).filter(nsLibOk);const byC=i=>nsFz(T[i][1],q)>0;if(q)ids=ids.filter(i=>nsFz(T[i][0],q)>0||byC(i));const base=TL.fav?ids.filter(i=>rateOf(i)==TL.fav):ids;if(TL.lv)ids=ids.filter(i=>T[i][8]==TL.lv);if(TL.fav)ids=ids.filter(i=>rateOf(i)==TL.fav);const preRep=ids;ids=ids.filter(repOk);
  const nLv=l=>base.filter(i=>T[i][8]==l&&repOk(i)).length;
  ids.sort(TL.cad&&TL.sort!='az'?nsLibCmp:TL.sort=='az'?(a,b)=>T[a][0].localeCompare(T[b][0]):(a,b)=>(T[b][6]-T[a][6])||T[a][0].localeCompare(T[b][0]));
  const nUp=T.filter((t,i)=>rateOf(i)>0).length;
  const nR=k=>preRep.filter(i=>{const o=TL.rep;TL.rep=k;const r=repOk(i);TL.rep=o;return r}).length;
  $('lib-rep').innerHTML=[['all',tr('repAll')],['jazz','Jazz'],['pop',tr('repPop')],['ita',tr('repIta')],['cls',tr('repCls')],['nf',tr('repNF')],['my',tr('repMy')]].map(([k,l])=>{const n=k=='my'?myAll().length:nR(k);return`<button class="chip${TL.rep==k?' on':''}${k=='my'?' mychip':''}" data-rep="${k}" aria-pressed="${TL.rep==k}"${!n&&TL.rep!=k&&k!='my'?' disabled':''}>${esc(l)} <span class="note">${fmt(n)}</span></button>`}).join('');
  if(TL.rep=='my'){$('lib-nf').hidden=true;$('lib-lv').hidden=true;$('lib-list').innerHTML=myListHtml();return}
  $('lib-nf').hidden=TL.rep!='nf';$('lib-nf').innerHTML=`<b>⚠ ${esc(tr('nfTitle'))}</b> ${esc(tr('nfIntro'))}`;
  $('lib-lv').hidden=TL.rep=='nf';
  if(TL.rep=='nf'){let h='';for(const g of NFG){const l=ids.filter(i=>META(i).grp==g);if(!l.length)continue;h+=`<div class="libg"><h3>${esc(tr('nfg_'+g))} <span class="note">${fmt(l.length)} ${esc(nsTW(l.length))}</span></h3><p class="note" style="margin:0 0 6px">${esc(tr('nfgD_'+g))}</p><div class="chips">${l.map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1])}">${esc(T[i][0])} <span class="note">· ${esc(T[i][1])}${REP(i)!='jazz'?' · '+META(i).cov+'%':''}</span></button>`).join('')}</div></div>`}$('lib-list').innerHTML=h||`<div class="empty">${esc(tr('noTitle'))}</div>`;return}
  $('lib-lv').innerHTML=`<button class="chip${TL.fav==1?' on':''}" data-fav="1" aria-pressed="${TL.fav==1}">★ ${esc(tr('favs'))} <span class="note">${nUp}</span></button><span class="sep"></span>`+`<span class="note" style="align-self:center">${esc(tr('difficulty'))}:</span>`+[1,2,3,4,5].map(l=>`<button class="chip${TL.lv==l?' on':''}" data-lv="${l}" aria-pressed="${TL.lv==l}" title="${esc(tr('diffN',l))}" style="min-width:2.4em;justify-content:center"${!nLv(l)&&TL.lv!=l?' disabled':''}>${l} <span class="note">${fmt(nLv(l))}</span></button>`).join('')+`<span class="sep"></span><span class="note" style="align-self:center">${esc(tr('lsortBy'))}:</span>`+[['fame',tr('lsortFame')],['az','A–Z']].map(([k,l])=>`<button class="chip${TL.sort==k?' on':''}" data-sort="${k}" aria-pressed="${TL.sort==k}">${esc(l)}</button>`).join('');
  let h='';for(const l of[1,2,3,4,5]){const g=ids.filter(i=>T[i][8]==l);if(!g.length)continue;const lim=q||TL.all.has(l)?g.length:24;
    h+=`<div class="libg"><h3 title="${esc(tr('diffN',l))}"><span class="dots" aria-label="${esc(tr('diffN',l))}">${dots(l)}</span> <span class="note">${fmt(g.length)} ${esc(nsTW(g.length))}</span></h3><div class="chips">${g.slice(0,lim).map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1]+' · '+T[i][2])}${NF(i)?' · '+esc(tr('nfMark')):''}">${esc(T[i][0])}${NF(i)?' <span class="nfm" aria-label="'+esc(tr('nfMark'))+'">⚠</span>':''}${rateMark(i)}${nsLibN(i)}${(q&&byC(i))||REP(i)!='jazz'?` <span class="note">· ${esc(T[i][1])}</span>`:''} <span class="fame">${'★'.repeat(T[i][6])}</span></button>`).join('')}${g.length>lim?`<button class="chip ghost" data-all="${l}">${esc(tr('showAllN',fmt(g.length)))}</button>`:''}</div></div>`}
  $('lib-list').innerHTML=h||`<div class="empty">${esc(TL.fav?tr('noFav'):tr('noTitle'))}</div>`}
function initLib(){$('t-q').oninput=e=>{TL.q=norm(e.target.value.trim());renderLib()};
  $('lib-rep').onclick=e=>{const b=e.target.closest('[data-rep]');if(!b)return;TL.rep=b.dataset.rep;renderLib()};
  $('lib-lv').onclick=e=>{const f=e.target.closest('[data-fav]');if(f){TL.fav=TL.fav==+f.dataset.fav?0:+f.dataset.fav;renderLib();return}const so=e.target.closest('[data-sort]');if(so){TL.sort=so.dataset.sort;store.set('jc-lsort',TL.sort);renderLib();return}const b=e.target.closest('[data-lv]');if(!b)return;TL.lv=TL.lv==+b.dataset.lv?0:+b.dataset.lv;renderLib()};
  $('lib-list').onclick=e=>{const a=e.target.closest('[data-all]');if(a){TL.all.add(+a.dataset.all);renderLib();return}const b=e.target.closest('[data-open]');if(b)openTune(+b.dataset.open)}}
function profileHtml(t){const c=CRIT();return `<div class="prof"><table>${t[10].map((v,k)=>`<tr><td>${esc(c[k])}</td><td><span class="bar10">${'<i class="on"></i>'.repeat(v+1)}${'<i></i>'.repeat(9-v)}</span></td></tr>`).join('')}</table><p class="note">${esc(tr('profNote'))}</p></div>`}

/* ================= transcribe ================= */
/* chord class: root + family; tensions give a bonus */
function chordClass(q){q=q.replace(/\s/g,'');
  if(/^(07|o7|°7|dim7)/.test(q))return'o7';if(/^(m7b5|ø|-7b5|mi7b5|min7b5|m7\(b5\)|h7?$)/.test(q))return'ø';if(/^(\+7|aug7|7\+)/.test(q))return'7';if(/^(0|o|°|dim)$/.test(q))return'o';
  if(/^(mmaj|mMaj|m\(maj|-maj|-Δ|mΔ|m\^|-\^|mM7)/.test(q))return'mM';if(/^(maj|Maj|MA|Ma|Δ|\^|M(?=7|9|13|$))/.test(q))return'M';
  if(/^(m|-|mi|min)(?!aj)/.test(q))return'm';if(/sus/.test(q))return'sus';if(/^(7|9|11|13|alt)/.test(q))return'7';if(/^(\+|aug)/.test(q))return'+';return'M'}
const tensSig=q=>(q.match(/b9|#9|b13|#11|#5|b5|alt/g)||[]).sort().join(',');
function readChord(s){s=(s||'').trim().replace(/♭/g,'b').replace(/♯/g,'#').replace(/\s+/g,'');const m=s.match(/^([A-Ga-g])([b#]?)(.*?)(?:\/([A-Ga-g][b#]?))?$/);if(!m)return null;
  const root=m[1].toUpperCase()+m[2],q=m[3];return{pc:pcOf(root),cls:chordClass(q),ts:tensSig(q),q}}
const CLS_IV={M:[4,7,11],m:[3,7,10],'7':[4,7,10],'ø':[3,6,10],o7:[3,6,9],o:[3,6],mM:[3,7,11],sus:[5,7,10],'+':[4,8]};
function userVoicing(pc){return cl=>{const b=40+((pc-40)%12+12)%12;let prev=54;return[b,...(CLS_IV[cl]||CLS_IV.M).map(x=>{const p=(pc+x)%12;const n=prev+1+((p-prev-1)%12+12)%12;prev=n;return n})]}}
const TX_={sec:-1,help:new Set(),used:new Set(),ans:{},checked:false,shown:false,focus:null};
function sections(S,bpb){const out=[];S.s.forEach(c=>{const b=Math.floor(c[1]/bpb+1e-6);const l=out[out.length-1];if(!l||l.name!=c[12])out.push({name:c[12],b0:b,b1:b});else l.b1=Math.max(l.b1,Math.floor((c[1]+c[2]-1e-6)/bpb))});return out}
function renderTranscribe(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01),secs=sections(S,bpb);
  if(TX_.tune!==TU.i){Object.assign(TX_,{tune:TU.i,sec:-1,help:new Set(),used:new Set(),ans:{},checked:false,shown:false,focus:null})}
  const b0=TX_.sec<0?0:secs[TX_.sec].b0,b1=TX_.sec<0?nb-1:secs[TX_.sec].b1;
  const idx=S.s.map((c,i)=>i).filter(i=>{const b=Math.floor(S.s[i][1]/bpb+1e-6);return b>=b0&&b<=b1});
  const H=k=>TX_.help.has(k);const disp=i=>transSym(S.s[i][0],ton,mo);
  const HELPS=[['col',tr('hCol')],['key',tr('hKey')],['root',tr('hRoot')],['qual',tr('hQual')]];
  $('t-view').innerHTML=`<div class="panel"><p class="hint" style="margin-top:0">${esc(tr('txHint'))}</p>
   <div class="acts" style="margin-bottom:8px"><label class="note" for="tx-sec">${esc(tr('txSection'))}</label><select id="tx-sec" style="width:auto">${[`<option value="-1">${esc(tr('txWhole'))} (${nb} ${esc(tr('bars'))})</option>`,...secs.map((s,k)=>`<option value="${k}"${TX_.sec==k?' selected':''}>${esc(s.name||'—')} · ${esc(tr('bars'))} ${s.b0+1}–${s.b1+1}</option>`)].join('')}</select></div>
   <div class="acts" style="margin-bottom:8px"><span class="note">${esc(tr('txHelps'))}</span>${HELPS.map(([k,l])=>`<button class="chip${H(k)?' on':''}" data-h="${k}" aria-pressed="${H(k)}">${esc(l)}</button>`).join('')}</div>
   ${H('key')?`<div class="keymap">${keyMap(S,bpb,nb,ton,mo).filter(s=>s.b+s.n-1>=b0&&s.b<=b1).map(s=>`<span style="flex:${Math.min(s.b+s.n-1,b1)-Math.max(s.b,b0)+1} 1 0;background:${KMC[s.deg]||'#ece9e2'}" title="${esc(s.name)}">${esc(s.deg)}</span>`).join('')}</div>`:''}
   <div class="tgrid" id="txgrid"></div>
   <div class="txdock" id="tx-dock" role="dialog" aria-label="${esc(tr('viewTranscribe'))}"><div class="acts"><button id="tx-ton" class="ico" title="${esc(tr('tonic'))}" aria-label="${esc(tr('tonic'))}"><span aria-hidden="true" class="txhome">⌂</span></button>${vBtns(k=>`id="tx-${k}"`,TU.bass)}</div><div class="palette" id="tx-pal"><div>${(transpose?SP[tgtOf(mo)]:KMAJ).map(n=>`<button data-r="${n}">${n}</button>`).join('')}</div><div>${['maj7','6','m7','m6','7','m7b5','o7','7b9','7alt','7sus','mMaj7'].map(q=>`<button data-q="${q}">${q}</button>`).join('')}</div></div></div>
   <div class="acts" style="margin-top:12px"><button class="main" id="tx-check">${esc(tr('txCheck'))}</button><button id="tx-sol">${esc(tr('txSolution'))}</button><button class="ghost" id="tx-reset">${esc(tr('startAgain'))}</button></div>
   <div id="tx-res"></div><p class="note">${esc(transpose?tr('txMovable',keyLabel(ton,mo)):tr('txKey',realKey(ton,mo)))} ${esc(tr('txTip'))}</p></div>`;
  let html='';for(let b=b0;b<=b1;b++){const st=b*bpb,en=st+bpb;const ii=idx.filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    html+=`<div class="tb" data-bar="${b}"><span class="bn">${b+1}</span>`+(ii.length?ii.map(i=>{const c=S.s[i],a=TX_.ans[i]||'';let st2='';
      if((TX_.checked&&a.trim())||TX_.shown){const u=readChord(a),k=readChord(disp(i));st2=!u?'no':u.pc==k.pc&&txSame(u.cls,k.cls)?'ok':u.pc==k.pc?'half':'no';if(st2=='ok'&&u.q.replace(/[()]/g,'')!=k.q.replace(/[()]/g,''))st2+=' okt'}
      const hint=[H('root')?c[3].match(/^[b#]?[IV]+/)[0]:'',H('qual')?(readChord(c[0])||{}).cls:''].filter(Boolean).join(' ');
      return `<div class="tc tx ${H('col')?'r-'+c[4]:''} ${st2}" data-s="${i}"><input class="tin" data-s="${i}" value="${esc(a)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(tr('bar'))} ${b+1}">${hint?`<div class="txh">${esc(hint)}</div>`:''}${(TX_.shown&&!st2.startsWith('ok'))||/okt/.test(st2)?`<div class="txsol">${/okt/.test(st2)?'✓ ':''}${esc(disp(i))}</div>`:''}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('txgrid').innerHTML=html;
  const inputs=[...$('txgrid').querySelectorAll('.tin')];
  const boxOf=i=>$('txgrid').querySelector(`.tc[data-s="${i}"]`);
  const seq=()=>idx.map(i=>({notes:S.s[i][11],beats:Math.min(S.s[i][2],8),el:boxOf(i)}));
  const pl=()=>play(seq(),TU.bass,t[0]+' — '+tr('viewTranscribe'));
  $('tx-ton').onclick=()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic'));
  ['bass','arp','ba'].forEach(k=>$('tx-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  setCtx({label:t[0]+' · '+(TX_.sec<0?tr('txWhole'):tr('txSection')+' '+(secs[TX_.sec].name||'')),replay:pl,tonic:()=>$('tx-ton').click(),roots:()=>$('tx-bass').click(),arp:()=>$('tx-arp').click()});
  $('tx-sec').onchange=e=>{TX_.sec=+e.target.value;TX_.checked=TX_.shown=false;stopAll();renderTranscribe()};
  $('t-view').querySelector('[data-h]').parentNode.onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h;if(TX_.help.has(k))TX_.help.delete(k);else{TX_.help.add(k);TX_.used.add(k)}renderTranscribe()};
  inputs.forEach((inp,n)=>{inp.onfocus=()=>{TX_.focus=+inp.dataset.s;txDockShow(inp)};inp.onblur=()=>setTimeout(txDockHide,120);inp.oninput=()=>{TX_.ans[inp.dataset.s]=inp.value};
    inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();const nx=inputs[n+1];if(nx)nx.focus();else $('tx-check').click()}}});
  $('txgrid').onclick=e=>{const box=e.target.closest('.tc');if(!box||e.target.tagName=='INPUT')return;const i=+box.dataset.s;stopAll();const a=audio().currentTime+.02;
    const u=readChord(TX_.ans[i]);if((TX_.checked||TX_.shown)&&u&&!box.classList.contains('ok')){chord(userVoicing((u.pc-shiftFor(ton,mo)+12)%12)(u.cls),a,1.3,TU.bass);chord(S.s[i][11],a+1.6,1.6,TU.bass)}else chord(S.s[i][11],a,1.6,TU.bass)};
  $('tx-pal').onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()};
  $('tx-pal').onclick=e=>{const r=e.target.closest('[data-r]'),q=e.target.closest('[data-q]');if(!r&&!q)return;let i=TX_.focus;if(i==null||!idx.includes(i))i=idx.find(k=>!TX_.ans[k]);if(i==null)return;
    const cur=TX_.ans[i]||'',m=cur.match(/^([A-Ga-g][b#]?)(.*)$/);TX_.ans[i]=r?r.dataset.r+(m?m[2]:''):(m?m[1]:'C')+q.dataset.q;const inp=$('txgrid').querySelector(`.tin[data-s="${i}"]`);inp.value=TX_.ans[i];TX_.focus=i;inp.focus()};
  $('tx-check').onclick=()=>{TX_.checked=true;renderTranscribe();showRes()};$('tx-sol').onclick=()=>{TX_.shown=true;TX_.used.add('sol');renderTranscribe();showRes()};
  $('tx-reset').onclick=()=>{TX_.ans={};TX_.checked=TX_.shown=false;TX_.used=new Set(TX_.help);renderTranscribe()};
  function showRes(){let ok=0,half=0,bonus=0;idx.forEach(i=>{const u=readChord(TX_.ans[i]),k=readChord(disp(i));if(!u)return;if(u.pc==k.pc&&txSame(u.cls,k.cls)){ok++;if(u.ts==k.ts&&k.ts)bonus++}else if(u.pc==k.pc)half++});
    const n=idx.length,helps=[...TX_.used].filter(k=>k!='sol').length,pct=Math.max(0,Math.round((ok+half*.5+bonus*.25)/n*100)-helps*5);
    $('tx-res').innerHTML=`<div class="verdict ${ok==n?'ok':'no'}">${esc(tr('txScore',ok,n,half,helps))}<span>${TX_.used.has('sol')?esc(tr('txSolShown')):esc(tr('txPct',pct))}</span></div>`}
  if(TX_.checked||TX_.shown)showRes();const pl0=$('player');if(pl0)document.documentElement.style.setProperty('--plh',pl0.offsetHeight+'px')}

function openTune(i,bar){TU.i=i;TU.sel=-1;TU.bar=bar||0;TU.view='analysis';const h='tune-'+i;if(location.hash!='#'+h)location.hash=h;else route()}
function extHtml(i){const m=META(i);let h=m.by?`<p class="note" style="margin:8px 0 0">✎ ${esc(tr('myBy',m.by))}</p>`:'';
  if(m.nf)h+=`<div class="nfwarn">⚠ <b>${esc(tr('nfWarnT'))}</b> ${esc(m.cov!=null?tr('nfWarn',m.cov,tr('nfg_'+m.grp)):tr('nfWarnJ',tr('nfg_'+m.grp)))}</div>`;
  if(!m.ext){const ad=(m.parts||[]).filter(p=>p[5]==1).map(p=>p[0]),vf=(m.parts||[]).filter(p=>p[5]==2).map(p=>p[0]);if(ad.length||vf.length)h+=`<p class="note" style="margin:8px 0 0">${ad.length?esc(tr('addedSec',ad.join(', '))):''}${vf.length?' '+esc(tr('verifySec',vf.join(', '))):''}</p>`}
  const yt=(m.parts||[]).find(p=>p[1]);
  if(m.ht||m.ms||yt||m.ext){h+=`<div class="extl">${m.ext?`<span class="xinfo" tabindex="0" title="${esc(tr(m.ver?'extNoteV':'extNote'))}" aria-label="${esc(tr(m.ver?'extNoteV':'extNote'))}">ⓘ</span>`:''}${yt?`<a class="ext-yt" href="${esc(yt[1])}" target="_blank" rel="noopener" title="${esc(tr('ytWhole'))}">${ICO.vid}YouTube</a>`:''}${m.ms?`<a class="ext-ms" href="${esc(m.ms)}" target="_blank" rel="noopener" title="${esc(tr('msLink'))}">${ICO.score}MuseScore</a>`:''}${m.ht?`<a class="ext-ht" href="${esc(m.ht)}" target="_blank" rel="noopener" title="TheoryTab · Hooktheory">${ICO.tab}Hooktheory</a>`:''}</div>`}
  return h}
async function renderTune(){if(TU.my){$('lib').hidden=true;$('t-crumb').hidden=true;myEditor(TU.my);return}$('lib').hidden=TU.i>=0;$('t-crumb').hidden=TU.i<0;if(TU.i<0){$('t-body').innerHTML='';renderLib();setCtx({});return}await loadSongs();
  {const t=T[TU.i];$('t-crumb').innerHTML=`<button data-cr="0">← ${esc(tr('pTunes'))}</button>${REP(TU.i)!='jazz'||NF(TU.i)?` · <button data-rep="${NF(TU.i)?'nf':REP(TU.i)}">${esc(NF(TU.i)?tr('repNF'):tr(REP(TU.i)=='ita'?'repIta':REP(TU.i)=='cls'?'repCls':'repPop'))}</button>`:''}`;setLast({t:'tune',i:TU.i})}
  const t=T[TU.i],tr0=TREEBY[TU.i],ra=readAs(t[3],t[4]);
  $('t-body').innerHTML=`<div class="panel"><div class="hd" style="gap:6px 12px"><h2 style="margin:0">${esc(t[0])}</h2><span class="fame">${stars(t[6])}</span><span class="badge" title="${esc(tr('diffN',t[8]))}">${esc(tr('difficulty'))} ${dots(t[8])}</span><button class="q" data-prof="1" aria-label="${esc(tr('whyLevel',t[8]))}" title="${esc(tr('whyLevel',t[8]))}">?</button><span class="note">${esc(ra||realKey(t[3],t[4]))}${t[7]==2?' ('+esc(tr('keyEst'))+')':''} · ${compOk(t[1])?`<button class="linkb compl" data-comp="${esc(t[1])}" title="${esc(tr('compProf'))}">${esc(t[1])}</button>`:esc(t[1])} · ${esc(t[2])}</span></div>
   <div class="tabs" style="margin:12px 0 0"><button data-v="analysis" class="${TU.view=='analysis'?'on':''}">${esc(tr('viewAnalysis'))}</button><button data-v="tracks" class="${TU.view=='tracks'?'on':''}">${esc(tr('viewTracks'))}</button><button data-v="voices" class="${TU.view=='voices'?'on':''}">${esc(tr('viewVoices'))}</button><button data-v="transcribe" class="${TU.view=='transcribe'?'on':''}">✎ ${esc(tr('viewTranscribe'))}</button>${tr0?`<button data-v="structure" class="tadv${TU.view=='structure'?' on':''}" title="${esc(tr('structT'))}">${esc(tr('structS'))}</button>`:''}<button class="q" data-help="${{analysis:'colors',voices:'voices',structure:'weight',transcribe:'transcribe',tracks:'tracks'}[TU.view]}" aria-label="?">?</button></div>${tr0||TU.view!='structure'?'':`<p class="note" style="margin:6px 0 0">${esc(tr('noTree'))}</p>`}${extHtml(TU.i)}<div class="fbrow"><button class="fbb schb" data-scheda="${TU.i}" title="${esc(tr('scheda'))}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg><span>${esc(tr('scheda'))}</span></button>${diBtn(diTuneItem(TU.i))}${fbBtns(fbTune(TU.i))}</div></div><div id="t-view"></div><div id="t-rec">${tuneRecHtml(TU.i)}</div>`;
  {const h2=$('t-body').querySelector('.panel .hd h2'),cr=$('t-crumb');if(h2&&cr&&!TU.my){cr.hidden=true;h2.closest('.panel').classList.add('thead');tuneHead(h2);{const bd=h2.parentNode.querySelector('.badge');if(bd)bd.textContent=bd.textContent.replace(/^[^●○]*/,'')}{const sb=$('t-body').querySelector('.schb span');if(sb){sb.closest('.schb').title=sb.textContent;sb.classList.add('sr')}}h2.insertAdjacentHTML('beforebegin',`<button class="tback" title="${esc(tr('pTunes'))}" aria-label="${esc(tr('pTunes'))}">←</button>`);h2.previousElementSibling.onclick=()=>{const x=cr.querySelector('[data-cr="0"]');if(x)x.click()}}}
  {const cb=$('t-body').querySelector('[data-comp]');if(cb)cb.onclick=e=>{e.stopPropagation();ST.comp=cb.dataset.comp;openModal(tr('compProf')+' · '+ST.comp,composerHtml(true),true)}}
  $('t-body').querySelector('[data-prof]').onclick=e=>{e.preventDefault();e.stopPropagation();openModal(tr('whyLevel',t[8]),profileHtml(t))};
  
  $('t-body').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;if(TKV.timer){clearTimeout(TKV.timer);TKV.timer=null}TU.view=b.dataset.v;TU.sel=-1;stopAll();renderTune()};
  ({analysis:renderAnalysis,voices:renderVoices,structure:renderStructure,transcribe:renderTranscribe,tracks:renderTracks}[TU.view]||renderAnalysis)()}
function bkSlot(c,i,S){{const D=dimFn(c,i,S);if(D)return D.lab}const q=c[3].replace(/^[b#]?[IV]+/,''),nx=S&&i!=null?S.s[i+1]:null,rt=x=>{const m=pretty(x[0]).match(/^([A-G][b#]?)/);return m?pcOf(m[1]):null},g=c[6]&&c[7]?c[7].split(' of ')[0]:'',ev='';
  /* related II of a tritone substitute (Berklee: IIm7/subV7), also toward the home tonic */
  if(nx&&c[4]=='ii'&&(rt(nx)-rt(c)+12)%12==11)return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/subV7'+(g&&c[8]=='II'?'/'+g:'');
  /* tritone substitute toward the home tonic */
  if(nx&&c[4]=='v'&&!c[6]&&(rt(c)-rt(nx)+12)%12==1)return'subV'+q;
  if(!c[6]||!c[8]||c[8]=='I')return c[3];
  const sx=S&&i!=null?tgSlot(S,i):'';
  if(c[8]=='II')return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/'+g+sx;if(c[8]=='V')return'V'+q+'/'+g+sx+(c[10]?'':ev);if(c[8]=='subV')return'subV'+q+'/'+g+sx+(c[10]?'':ev);return c[3]}
const KMC={I:'#dbe9f7',II:'#e4e1fb',bII:'#ece9e2',bIII:'#f8ead2',III:'#d5f0e6',IV:'#f8e6c7','#IV':'#ece9e2',V:'#f8ddd3',bVI:'#f6dde6',VI:'#f6dde6',bVII:'#ece9e2',VII:'#ece9e2'};
function keyMap(S,bpb,nb,ton,mo){/* key region of each bar: the target of the secondary cadence it belongs to, otherwise the home key */
  const reg=[];for(let b=0;b<nb;b++){const st=b*bpb;let k=S.s.findIndex(c=>c[1]<=st+1e-6&&c[1]+c[2]>st+1e-6);if(k<0)k=S.s.findIndex(c=>c[1]>=st);const c=S.s[k]||[];
    const deg=c[6]&&c[7]?c[7].split(' of ')[0]:'I';const name=c[6]?transKey(c[6],ton,mo):keyLabel(ton,mo);reg.push([deg,name,k])}
  const segs=[];reg.forEach((r,b)=>{const s=segs[segs.length-1];if(s&&s.deg==r[0]&&s.name==r[1])s.n++;else segs.push({deg:r[0],name:r[1],b,n:1,k:r[2]})});return segs}
function renderAnalysis(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01);
  const segs=keyMap(S,bpb,nb,ton,mo);
  $('t-view').innerHTML=`<div class="anlay"><div class="panel anmain"><div class="keymap" title="${esc(tr('keymap'))}">${segs.map(s=>`<button style="flex:${s.n} 1 0;background:${KMC[s.deg]||'#ece9e2'}" data-kb="${s.b}" title="${esc(tr('bars')+' '+(s.b+1)+'–'+(s.b+s.n)+': '+s.name+' ('+s.deg+')')}">${esc(s.deg)}</button>`).join('')}</div>
   <div id="spcurve" title="${esc(tr('spCurve'))}"${TU.sp?'':' hidden'}></div><div id="tdcurve" title="${esc(tr('tdCurve'))}"${TU.td?'':' hidden'}></div><div class="acts" style="margin-bottom:10px"><button id="tp-an" class="swb${TU.an?' on':''}" aria-pressed="${TU.an}" title="${esc(tr('showAnT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('showAn'))}</button><button id="tp-sp" class="swb${TU.sp?' on':''}" aria-pressed="${TU.sp}" title="${esc(tr('spT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('spBtn'))}</button><button id="tp-td" class="swb${TU.td?' on':''}" aria-pressed="${TU.td}" title="${esc(tr('tdT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('tdBtn'))}</button><button class="q" data-help="tdist" aria-label="?">?</button><label class="note tnotal" id="tnota" title="${esc(tr('showUnder'))}"${TU.an?'':' hidden'}>${esc(LANG=='it'?'Notazione':'Notation')} <select id="tnota-s" style="width:auto">${[['degrees',tr('nDeg')],['berklee',tr('nBerk')],['target',tr('nTarget')]].map(([k,l])=>`<option value="${k}"${TU.nota==k?' selected':''}>${esc(l)}</option>`).join('')}</select></label></div>
   <div class="acts" style="margin-bottom:12px"><button id="tp-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="tp-${k}"`,TU.bass)}<span class="sep"></span><button id="tp-fol" class="${FOLLOW?'on':''}" aria-pressed="${FOLLOW}" title="${esc(tr('followT'))}">${esc(tr('followBtn'))}</button><button id="tp-gs" class="${GS.on?'on':''}" aria-pressed="${GS.on}" title="${esc(tr('guessT'))}">${esc(tr('guessBtn'))}</button><button id="tp-ch" class="${NS.ch?'on':''}" aria-pressed="${!!NS.ch}" title="${LANG=='it'?'Il brano non si ferma: rispondi prima che l’accordo finisca':'The tune does not stop: answer before the chord ends'}"${GS.on?'':' hidden'}>⏱ ${LANG=='it'?'Sfida':'Challenge'}</button><span class="note" id="gsc">${GS.on&&GS.n?esc(tr('guessSc',GS.ok,GS.n)):''}</span></div>
   <div class="tgrid${TU.an?'':' noan'}${TU.sp?' sp':''}" id="tgrid"></div><div class="info" id="tinfo">${esc(tr('clickChord'))}</div>
   </div>
   <div class="panel anside"><h3 class="c5h">${esc(tr('c5TitleS'))} <button class="q" data-help="circle" aria-label="?">?</button></h3>
   <div class="acts" hidden><label class="note" for="c5r">${esc(tr('bar'))}</label><input type="range" id="c5r" min="1" max="${nb}" step="1" value="1" style="flex:1;min-width:120px"></div>
   <div class="c5grid"><div class="c5side"><div class="c5now" aria-live="polite"><div class="note" id="c5-bar"></div><div class="c5sym" id="c5-sym"></div><div class="c5bk" id="c5-bk"></div><div class="c5key" id="c5-key"></div></div></div><div class="c5box"><button class="ico c5zoom" id="c5zoom" type="button" title="${esc(tr('c5Zoom'))}" aria-label="${esc(tr('c5Zoom'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg></button><div id="c5" class="c5wrap"></div></div></div><p class="note" id="c5t" style="margin:6px 0 0"></p></div></div>`;
  const RCL={ii:'f-ii',v:'f-v',vn:'f-v',bd:'f-bo',bl:'f-v',o:'f-i'};
  const setC5=(pos,ci)=>{const r=circleSVG(S,ton,mo,pos);$('c5').innerHTML=r.svg;const zb=$('c5big');if(zb)zb.innerHTML=r.svg;const b=Math.min(nb,Math.floor(pos/bpb+1e-6)+1);$('c5r').value=b;
    if(ci==null){ci=0;S.s.forEach((c,k)=>{if(c[1]<=pos+1e-6)ci=k})}const c=S.s[ci];
    $('c5-bar').textContent=tr('bar')+' '+(Math.floor(c[1]/bpb+1e-6)+1);$('c5-sym').textContent=transSym(c[0],ton,mo);const bk=$('c5-bk');bk.textContent=bkSlot(c,ci,S);bk.className='c5bk '+(RCL[c[4]]||'');
    $('c5-key').innerHTML=`${esc(tr('c5InKey'))} <b>${esc(keyNameOf((r.cur.pc+shiftFor(ton,mo)+12)%12,r.cur.mode)+' '+ML(r.cur.mode))}</b>${c[6]?`<br><span class="f-i">${esc(tr('c5Toward'))} ${esc(transKey(c[6],ton,mo))}${c[8]?' ('+esc(c[8])+')':''}</span>`:''}`;
    $('c5t').innerHTML=r.last?`${esc(tr('lastCad'))}: ${esc(r.last.lab)}${r.last.res?'':' ('+esc(tr('out').evitata)+')'}`:''};
  const PRT=(META(TU.i).parts||[]);const secYt=x=>{const p=PRT.find(q=>q[0]==x&&q[1]);return p?`<a class="ytp" href="${esc(ytAt(p[1],p[2]))}" target="_blank" rel="noopener" title="${esc(tr('ytFrom',mss(p[2])))}" onclick="event.stopPropagation()">${ICO.vid}</a>`:''};
  let html='',prevSec=null;
  for(let b=0;b<nb;b++){const st=b*bpb,en=st+bpb;const idx=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    let sec='';if(idx.length&&S.s[idx[0]][12]!==prevSec&&S.s[idx[0]][1]<st+1e-6){sec=S.s[idx[0]][12];prevSec=sec}
    html+=`<div class="tb" data-bar="${b}"><span class="bn">${b+1}</span>${sec?`<span class="sec">${secYt(sec)}${esc(sec)}</span>`:''}`+(idx.length?idx.map(i=>{const c=S.s[i];
      const l2=TU.nota!='target'?'':c[6]?`<div class="l2"><div class="k">${c[9]?esc(transKey(c[6],ton,mo)+' ('+transRel(c[7],ton,mo)+')'):''}</div><div class="d">${esc(c[8])}${(c[8]=='V'||c[8]=='subV')&&!c[10]?` <span class="note" style="font:400 10px Inter">${esc(tr('out').evitata)}</span>`:''}</div></div>`:'';
      const rt=x=>{const m=x&&pretty(x[0]).match(/^([A-G][b#]?)/);return m?pcOf(m[1]):null},nx=S.s[i+1],pv=S.s[i-1],sv=c[4]=='v'&&nx&&(rt(c)-rt(nx)+12)%12==1,brl=c[4]=='ii'&&nx,brr=pv&&pv[4]=='ii';
      const dA=(dimFn(c,i,S)||{}).k=='asc';return `<div class="tc${brl?' brl':''}${brr?' brr':''}" data-s="${i}"><div class="tch r-${dA?'v':c[5]&&c[4]=='o'?'mi':c[4]}${sv?' sv':''}" title="${esc(tr('role')[c[5]&&c[4]=='o'?'mi':c[4]])}"><div class="s">${esc(transSym(c[0],ton,mo))}</div>${TU.nota=='target'?'':`<div class="n tn-${TU.nota}">${esc(TU.nota=='berklee'?bkSlot(c,i,S):c[3])}${c[5]?`<span class="fm">${esc(fromMode(c[5]))}</span>`:''}</div>`}</div>${l2}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('tgrid').innerHTML=html;setTimeout(g2Mount);spApply(TU.i,S,bpb,nb,ton,mo,k=>{selectSlot(k,true);const e=$('tgrid').querySelector(`.tc[data-s="${k}"]`);e&&e.scrollIntoView({block:'center',behavior:'smooth'})});tdApply(TU.i,S,bpb,nb,ton,mo,k=>{selectSlot(k,true);const e=$('tgrid').querySelector(`.tc[data-s="${k}"]`);e&&e.scrollIntoView({block:'center',behavior:'smooth'})});
  const elOf=i=>$('tgrid').querySelector(`.tc[data-s="${i}"] .tch`);
  const follow=i=>{const el=elOf(i);if(!el)return;el.closest('.tc').classList.remove('fut');TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));
    if(!FOLLOW)return;const r=el.getBoundingClientRect(),pb=$('player').offsetHeight+20;if(r.top<70||r.bottom>innerHeight-pb)el.scrollIntoView({block:'center',behavior:'smooth'})};
  const seqFrom=(k,to)=>S.s.slice(k,to==null?undefined:to+1).map((c,j)=>({notes:c[11],beats:Math.min(c[2],8),el:elOf(k+j),on:()=>{if($('c5'))setC5(c[1],k+j);follow(k+j)}}));
  /* guess the next chord: stop after every V (or backdoor) that resolves */
  const stops=S.s.map((c,i)=>i).filter(i=>i+1<S.s.length&&(S.s[i][4]=='v'||S.s[i][4]=='vn'||S.s[i][4]=='bd'||S.s[i][4]=='ii')&&S.s[i+1][0]!==S.s[i][0]);
  const symAt=i=>transSym(S.s[i][0],ton,mo);
  const masks=k=>{$('tgrid').querySelectorAll('.tc').forEach(x=>x.classList.toggle('fut',GS.on&&+x.dataset.s>=k))};
  const scoreTxt=()=>{const g=$('gsc');if(g)g.textContent=GS.on&&GS.n?tr('guessSc',GS.ok,GS.n):''};
  function guessOpts(i){const right=symAt(i),m=pretty(S.s[i][0]).match(/^([A-G][b#]?)(.*)$/);if(!m)return[right];
    const pc=pcOf(m[1]),q=m[2],min=/^m(?!aj)/.test(q),nm=x=>transSym(SP[0][(pc+x+12)%12],ton,mo);
    const cand=[min?nm(8)+'maj7':nm(9)+'m7',min?nm(3)+'maj7':nm(5)+'maj7',min?nm(0)+'maj7':nm(0)+'m7',nm(7)+(min?'m7':'7'),nm(2)+'m7'];
    const out=[right];cand.forEach(x=>{if(out.length<3&&!out.includes(x))out.push(x)});
    for(let j=out.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[out[j],out[r]]=[out[r],out[j]]}return out}
  function guessAsk(p){const i=p+1,g=$('gq');const opts=guessOpts(i),right=symAt(i);
    g.innerHTML=`<b>${esc(LANG=='it'?'Che accordo hai sentito?':'Which chord did you hear?')}</b> <span class="note">${esc(symAt(p))} → ?</span> <button class="ghost gqre" data-re="1">▶ ${esc(LANG=='it'?'Riascolta':'Listen again')}</button><div class="gqo">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;g.hidden=false;
    const el=elOf(i);if(el){el.classList.add('ask');el.scrollIntoView({block:'center',behavior:'smooth'})}const sd=document.querySelector('.anside');if(sd)sd.classList.add('gshide');
    g.onclick=e=>{if(e.target.closest('[data-re]')){play(seqFrom(p,i),TU.bass,t[0]);return}const b=e.target.closest('[data-o]');if(!b)return;const ok=b.dataset.o==right;GS.n++;if(ok)GS.ok++;scoreTxt();
      g.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.dataset.o==right)x.classList.add('ok');else if(x==b)x.classList.add('no')});
      g.querySelector('.note').textContent=ok?tr('guessOk'):tr('guessNo',right);if(el){el.classList.remove('ask');el.classList.add(ok?'gok':'gno');el.closest('.tc').classList.remove('fut')}const sd=document.querySelector('.anside');if(sd)sd.classList.remove('gshide');
      timers.push(setTimeout(()=>guessRun(i),900))}}
  function guessRun(k){masks(k);const p=stops.find(x=>x>=k);if(p!=null){const ea=elOf(p+1);if(ea)ea.classList.add('ask');nsQMark()}play(seqFrom(k,p!=null?p+1:p),TU.bass,t[0]);{const g=$('gq');if(p!=null){g.innerHTML=`<b>${esc(LANG=='it'?'Ascolta…':'Listen…')}</b> <span class="note">${esc(LANG=='it'?'alla battuta '+barOf(p+1)+' suona l’accordo misterioso (?): poi riconoscilo fra tre':'at bar '+barOf(p+1)+' the mystery chord (?) plays: then recognise it among three')}</span>`;g.onclick=null;g.hidden=false}else g.hidden=true}
    if(p==null){const tot=S.s.slice(k).reduce((a,c)=>a+Math.min(c[2],8),0);timers.push(setTimeout(()=>{const g=$('gq');g.innerHTML=`<b>${esc(tr('guessEnd'))}</b> <span class="note">${esc(GS.n?tr('guessSc',GS.ok,GS.n):'')}</span>`;g.hidden=false;g.onclick=()=>{g.hidden=true}},(tot*spb()+.4)*1000));return}
    const tot=S.s.slice(k,p+2).reduce((a,c)=>a+Math.min(c[2],8),0);timers.push(setTimeout(()=>guessAsk(p),(tot*spb()+.15)*1000))}
    /* 22/12 22:44 Laura: la Sfida si sceglie per DIFFICOLTA' (cursore a 5 livelli), che regola insieme tempo e quanti accordi riconoscere */
  const CHLV=[[.5,'Molto facile','Very easy','tempo molto lento, solo dove risolvono le dominanti (uno sì e uno no)','very slow, only where dominants resolve (every other one)'],
    [.6,'Facile','Easy','tempo lento, dopo ogni V7, II e backdoor','slow, after every V7, II and backdoor'],
    [.75,'Media','Medium','un po’ più lento, molti accordi: le risoluzioni e un cambio di accordo su due','a bit slower, many chords: resolutions and every other chord change'],
    [.9,'Difficile','Hard','quasi a tempo, tutti i cambi di accordo','almost in tempo, every chord change'],
    [1,'Esperto','Expert','tempo del brano, tutti i cambi di accordo','tune tempo, every chord change']];
  function chalAsks(k,lv){const N=S.s.length,res=stops.filter(p=>p>=k&&p+1<N).map(p=>p+1),from=Math.min(N,k+2),chg=[];for(let i=from;i<N;i++)if(S.s[i][0]!==S.s[i-1][0])chg.push(i);
    if(lv==0){const v=stops.filter(p=>p>=k&&p+1<N&&S.s[p][4]=='v').map(p=>p+1);return v.filter((_,j)=>j%2==0)}
    if(lv==1)return res;if(lv==2){const st=new Set(res);chg.forEach((i,j)=>{if(j%2==0)st.add(i)});return[...st].sort((a,b)=>a-b)}return chg}
  function guessChal(k){const it=LANG=='it',g=$('gq'),b=$('bpm');const v0=NS.chBpm0||(b?+b.value:100);NS.chBpm0=v0;let lv=+(store.get('jc-chlv','1'));if(!(lv>=0&&lv<5))lv=1;
    g.innerHTML=`<b>${it?'Sfida: scegli la difficoltà':'Challenge: choose the difficulty'}</b><div class="nschr nschlv"><span class="note">${it?'facile':'easy'}</span><input type="range" id="nsch-lv" min="0" max="4" step="1" value="${lv}"><span class="note">${it?'esperto':'expert'}</span></div><div id="nsch-d" class="note"></div><div class="nschr"><button class="main" id="nsch-go">▶ ${it?'Parti':'Start'}</button></div>`;g.hidden=false;g.onclick=null;
    const r=$('nsch-lv'),d=$('nsch-d'),bp=()=>Math.max(40,Math.round(v0*CHLV[lv][0]/5)*5),set=()=>{lv=+r.value;const L=CHLV[lv];d.innerHTML=`<b>${esc(it?L[1]:L[2])}</b> · ${esc(it?L[3]:L[4])}<br>${bp()} bpm · ${chalAsks(k,lv).length} ${it?'accordi da riconoscere':'chords to recognise'}`};
    r.oninput=set;set();
    $('nsch-go').onclick=()=>{store.set('jc-chlv',String(lv));NS.chLv=lv;if(b){b.value=bp();b.dispatchEvent(new Event('input'))}guessChalGo(k)}}
  function guessChalGo(k){NS.chMiss=[];masks(k);const it=LANG=='it',s=spb(),g=$('gq');const starts=[];let acc=0;for(let j=k;j<S.s.length;j++){starts[j]=acc;acc+=Math.min(S.s[j][2],8)*s}
    const asks=chalAsks(k,NS.chLv!=null?NS.chLv:1),isAsk=new Set(asks);
    asks.forEach(i=>{const el=elOf(i);if(el)el.classList.add('ask')});nsQMark();
    g.innerHTML=`<b>${it?'Sfida':'Challenge'}</b> <span class="note">${it?'Il brano non si ferma: riconosci ogni accordo misterioso (?) prima che finisca.':'The tune does not stop: recognise each mystery chord (?) before it ends.'}</span>`;play(seqFrom(k),TU.bass,t[0]);g.onclick=null;g.hidden=false;
    for(let j=k;j<S.s.length;j++){if(isAsk.has(j))continue;const jj=j;timers.push(setTimeout(()=>{const tc=$('tgrid').querySelector(`.tc[data-s="${jj}"]`);if(tc)tc.classList.remove('fut')},(starts[j]+.1)*1000))}
    asks.forEach(i=>timers.push(setTimeout(()=>chalAsk(i),(starts[i]+.08)*1000)));
    timers.push(setTimeout(()=>{const M=NS.chMiss||[];
      const list=M.length?`<div class="nschm"><div class="note">${it?'Da ripassare (tocca ▶ per riascoltare con i due accordi prima):':'To review (tap ▶ to hear it with the two chords before):'}</div>${M.map((m,j)=>`<div class="nschmi"><button data-mr="${j}" title="${it?'Riascolta':'Listen again'}">▶</button><span class="note">${it?'batt.':'bar'} ${m.bar}</span> <b>${esc(m.right)}</b> <span class="${m.given?'nschno':'nschto'}">${m.given?(it?'hai scelto ':'you chose ')+esc(m.given):(it?'tempo scaduto':'time up')}</span></div>`).join('')}</div>`:(GS.n?`<div class="note">${it?'Nessun errore: tutti riconosciuti!':'No mistakes: all recognised!'}</div>`:'');
      g.innerHTML=`<b>${esc(tr('guessEnd'))}</b> <span class="note">${esc(GS.n?tr('guessSc',GS.ok,GS.n):'')}</span>${list}<div class="nschr"><button id="nsch-again">↻ ${it?'Rifai la sfida':'Try again'}</button><button id="nsch-close">${it?'Chiudi':'Close'}</button></div>`;
      g.onclick=e=>{const r=e.target.closest('[data-mr]');if(r){const m=M[+r.dataset.mr];stopAll();play(seqFrom(Math.max(0,m.i-2),m.i),TU.bass,t[0]);setTimeout(()=>{g.hidden=false},0);return}
        if(e.target.closest('#nsch-again')){stopAll();GS.ok=GS.n=0;scoreTxt();$('tgrid').querySelectorAll('.ask,.gok,.gno').forEach(x=>x.classList.remove('ask','gok','gno'));selectSlot(0,false);guessChal(0);return}
        if(e.target.closest('#nsch-close'))g.hidden=true};g.hidden=false},(acc+.4)*1000));
    function chalAsk(i){const opts=guessOpts(i),right=symAt(i),el=elOf(i),dur=Math.min(S.s[i][2],8)*s;let done=false;
      g.innerHTML=`<b>${it?'Che accordo è?':'Which chord is it?'}</b> <span class="note">${it?'batt. ':'bar '}${barOf(i)}</span><div class="gqo">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="nschbar"><i style="animation-duration:${dur.toFixed(2)}s"></i></div>`;g.hidden=false;
      const fin=b=>{if(done)return;done=true;const ok=!!b&&b.dataset.o==right;GS.n++;if(ok)GS.ok++;scoreTxt();
        g.querySelectorAll('.gqo button').forEach(x=>{x.disabled=true;if(x.dataset.o==right)x.classList.add('ok');else if(x==b)x.classList.add('no')});
        g.querySelector('.note').textContent=ok?tr('guessOk'):b?tr('guessNo',right):(it?'Tempo scaduto: era ':'Time is up: it was ')+right;const bar=g.querySelector('.nschbar');if(bar)bar.remove();
        if(!ok)NS.chMiss.push({i,bar:barOf(i),right,given:b?b.dataset.o:null});if(el){el.classList.remove('ask');el.classList.add(ok?'gok':'gno');const tc=el.closest('.tc');if(tc)tc.classList.remove('fut')}};
      g.onclick=e=>{const b=e.target.closest('[data-o]');if(b)fin(b)};timers.push(setTimeout(()=>fin(null),dur*1000))}}
const runFrom=k=>GS.on?(NS.ch?guessChal(k):guessRun(k)):play(seqFrom(k),TU.bass,t[0]);
  const start=()=>TU.sel>=0?TU.sel:0,barOf=i=>Math.floor(S.s[i][1]/bpb+1e-6)+1;
  /* the player at the bottom plays the tune from the selected chord */
  const ctx=()=>setCtx({label:t[0]+' · '+tr('fromBar',barOf(start())),replay:()=>runFrom(GS.on&&start()==S.s.length-1?0:start()),tonic:()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic')),roots:()=>$('tp-bass').click(),arp:()=>$('tp-arp').click()});
  $('tnota-s').onchange=e=>{TU.nota=e.target.value;store.set('jc-tnota',TU.nota);const sel=TU.sel;renderAnalysis();if(sel>=0)selectSlot(sel,false)};
  $('t-view').querySelector('.keymap').onclick=e=>{const b=e.target.closest('[data-kb]');if(!b)return;const bar=$('tgrid').querySelector(`.tb[data-bar="${b.dataset.kb}"]`);bar&&bar.scrollIntoView({block:'center',behavior:'smooth'});const tc=bar&&bar.querySelector('.tc');if(tc)selectSlot(+tc.dataset.s,true)};
  $('tgrid').onclick=e=>{const c=e.target.closest('.tc');if(!c||c.classList.contains('fut'))return;selectSlot(+c.dataset.s,true)};
  /* link with bars (#tune-12-b9-11): highlight them and let the player play just those bars, after the tonic */
  {const old=$('trng');if(old)old.remove();const G=TU.range;if(G&&G.t==TU.i){const ks=S.s.map((c,i)=>i).filter(i=>barOf(i)>=G.b&&barOf(i)<=G.e);
    if(ks.length){const k0=ks[0],k1=ks[ks.length-1],lab=tr('rngLab',G.b===G.e?G.b:G.b+'–'+G.e);
      $('tgrid').querySelectorAll('.tb').forEach(x=>x.classList.toggle('rng',+x.dataset.bar>=G.b-1&&+x.dataset.bar<=G.e-1));
      $('tgrid').insertAdjacentHTML('beforebegin',`<div id="trng" class="trng"><b>${esc(lab)}</b><button class="main" id="trng-p">▶ ${esc(tr('rngPlay'))}</button><button class="ghost" id="trng-a">${esc(tr('rngAll'))}</button></div>`);
      const playR=()=>{stopAll();const sq=seqFrom(k0,k1);const L=sq[sq.length-1];if(L)L.beats=Math.max(L.beats,4);play([...tonicSeq(ton,mo,null),...sq],TU.bass,t[0]+' · '+lab)};
      $('trng-p').onclick=playR;$('trng-a').onclick=()=>{location.hash='tune-'+TU.i};
      setTimeout(()=>{selectSlot(k0,false);setCtx({label:t[0]+' · '+lab,replay:playR,tonic:()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic')),roots:()=>$('tp-bass').click(),arp:()=>$('tp-arp').click()});const el=elOf(k0);el&&el.scrollIntoView({block:'center',behavior:'smooth'})},60)}}}
  function selectSlot(i,sound){TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));const el=elOf(i);if(el)el.classList.add('sel');const c=S.s[i];
    {const it=LANG=='it',f=g2Fn(S,i),ti=$('tinfo'),ev=c[6]&&(c[8]=='V'||c[8]=='subV')&&!c[10],FN={T:it?'tonica':'tonic',S:it?'preparazione':'pre-dominant',D:it?'dominante':'dominant',O:''};
    ti.className='info ticard';ti.dataset.f=f;ti.innerHTML=`<div class="tihead"><b class="tiS">${esc(transSym(c[0],ton,mo))}</b>${FN[f]?`<span class="tifn">${esc(FN[f])}</span>`:''}<span class="tibar">${esc(tr('bar'))} ${barOf(i)}</span></div><div class="tibody"><div>${esc(c[3])} ${esc(tr('degOf'))} <b>${esc(keyLabel(ton,mo))}</b></div><div>${esc(tr('anLab'))}: <b>${esc(bkSlot(c,i,S))}</b>${ev?' · <span class="tiev">'+esc(it?'cadenza evitata':'avoided cadence')+'</span>':''}${(D=>D&&D.txt?' · '+esc(D.txt):'')(dimFn(c,i,S))}</div>${/^(vn|bd|bl)$/.test(c[4])&&!c[6]?'<div>'+esc(tr('role')[c[4]])+'</div>':''}${c[5]?'<div>'+esc(tr('borrowedFrom',c[5]+' · '+fromMode(c[5])))+'</div>':''}${loanII(S,i)?`<div class="tiloan">${tr('loanII',esc(transKey(loanII(S,i),ton,mo)),esc(transKey(c[6],ton,mo)))} (${esc(transRel(c[7],ton,mo))}) <button class="q" data-help="notations" aria-label="?">?</button></div>`:c[6]?`<div>${esc(it?'Cadenza secondaria verso il':'Secondary cadence toward')} <b>${esc(transKey(c[6],ton,mo))}</b> (${esc(transRel(c[7],ton,mo))})</div>`:''}</div>`;
    ti.classList.remove('tiflip');void ti.offsetWidth;ti.classList.add('tiflip')}
    setC5(c[1],i);ctx();if(sound){stopAll();chord(c[11],audio().currentTime+.02,1.6,TU.bass)}}
  $('c5r').oninput=e=>{stopAll();const b=+e.target.value;let k=S.s.findIndex(c=>c[1]>=(b-1)*bpb-1e-6);if(k<0)k=S.s.length-1;selectSlot(k,false)};
  $('tp-ton').onclick=()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic'));
  $('tp-an').onclick=e=>{TU.an=!TU.an;store.set('jc-showan',TU.an?'1':'0');const b=e.currentTarget;b.classList.toggle('on',TU.an);b.setAttribute('aria-pressed',TU.an);$('tnota').hidden=!TU.an;$('tgrid').classList.toggle('noan',!TU.an)};
  $('tp-sp').onclick=e=>{TU.sp=!TU.sp;store.set('jc-surp',TU.sp?'1':'0');const b=e.currentTarget;b.classList.toggle('on',TU.sp);b.setAttribute('aria-pressed',TU.sp);$('tgrid').classList.toggle('sp',TU.sp);$('spcurve').hidden=!TU.sp;if(TU.sp)spCurveDraw()};
  $('tp-td').onclick=e=>{TU.td=!TU.td;store.set('jc-tdist',TU.td?'1':'0');const b=e.currentTarget;b.classList.toggle('on',TU.td);b.setAttribute('aria-pressed',TU.td);$('tdcurve').hidden=!TU.td;if(TU.td)tdCurveDraw()};
  $('tp-fol').onclick=e=>{FOLLOW=!FOLLOW;store.set('jc-follow',FOLLOW?'1':'0');e.currentTarget.classList.toggle('on',FOLLOW);e.currentTarget.setAttribute('aria-pressed',FOLLOW)};
  $('tp-gs').onclick=e=>{GS.on=!GS.on;GS.ok=GS.n=0;stopAll();e.currentTarget.classList.toggle('on',GS.on);e.currentTarget.setAttribute('aria-pressed',GS.on);scoreTxt();
    $('tgrid').querySelectorAll('.ask,.gok,.gno').forEach(x=>x.classList.remove('ask','gok','gno'));masks(GS.on?0:1e9);nsGsTempo(GS.on);{const c=$('tp-ch');if(c)c.hidden=!GS.on}if(GS.on){selectSlot(0,false);NS.ch?guessChal(0):guessRun(0)}};const _ch=$('tp-ch');if(_ch)_ch.onclick=e=>{NS.ch=!NS.ch;store.set('jc-gch',NS.ch?'1':'0');e.currentTarget.classList.toggle('on',NS.ch);e.currentTarget.setAttribute('aria-pressed',NS.ch);if(GS.on){stopAll();GS.ok=GS.n=0;scoreTxt();$('tgrid').querySelectorAll('.ask,.gok,.gno').forEach(x=>x.classList.remove('ask','gok','gno'));selectSlot(0,false);NS.ch?guessChal(0):guessRun(0)}};
  ['bass','arp','ba'].forEach(k=>$('tp-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  let k0=TU.sel>=0?TU.sel:0;if(TU.bar){const k=S.s.findIndex(c=>Math.floor(c[1]/bpb)+1>=TU.bar);if(k>=0){k0=k;setTimeout(()=>{const el=elOf(k);el&&el.scrollIntoView({block:'center',behavior:'smooth'})},50)}TU.bar=0}
  if(TU.hl&&TU.hl[0]==TU.i){const[,a,b]=TU.hl;TU.hl=null;k0=a;for(let k=a;k<=b;k++){const e=elOf(k);if(e)e.classList.add('hl')}setTimeout(()=>{const e=elOf(a);e&&e.scrollIntoView({block:'center',behavior:'smooth'})},60)}
  selectSlot(k0,false);if(GS.on)masks(k0+1)}
const RAMP=['#042C53','#0C447C','#185FA5','#378ADD','#85B7EB','#B5D4F4','#E6F1FB'],INK=['#E6F1FB','#E6F1FB','#E6F1FB','#ffffff','#042C53','#042C53','#0C447C'];
const zD=d=>d<=0?0:d<=1?1:d<=2?2:d<=4?3:d<=6?4:d<=7?5:6,zW=n=>{const w=n+1;return w>=30?0:w>=12?1:w>=6?2:w>=4?3:w>=3?4:w>=2?5:6};
function renderStructure(){const x=TREEBY[TU.i];if(TU.L>x.maxD)TU.L=x.maxD;
  $('t-view').innerHTML=`<div class="panel"><div class="acts" id="smode" style="margin-bottom:8px"><span class="note">${esc(tr('weightAs'))}</span><button data-m="depth" class="${TU.mode=='depth'?'on':''}">${esc(tr('wDist'))}</button><button data-m="dep" class="${TU.mode=='dep'?'on':''}">${esc(tr('wPrep'))}</button><button class="q" data-help="weight" aria-label="?">?</button></div>
   <div class="legend"><span>${esc(tr('structural'))}</span><span class="ramp">${RAMP.map(c=>`<span style="background:${c}"></span>`).join('')}</span><span>${esc(tr('ornamental'))}</span></div>
   <div class="acts" style="margin-bottom:10px"><label class="note" for="tl">${esc(tr('reduction'))}</label><span class="note">${esc(tr('skeleton'))}</span><input type="range" id="tl" min="0" max="${x.maxD}" step="1" value="${TU.L}" style="flex:1;min-width:140px"><span class="note">${esc(tr('complete'))}</span></div>
   <div class="acts" style="margin-bottom:10px"><span class="note" id="tlv"></span><span style="flex:1"></span><button class="ghost" id="ts-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="ts-${k}"`,TU.bass)}<button id="ts-clr">${esc(tr('clearArrows'))} <kbd>Esc</kbd></button></div>
   <div class="gw" id="gw"><svg class="ov"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="#D85A30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><g id="arcs"></g></svg><div class="tgrid" id="sgrid"></div></div>
   <div class="info" id="sinfo">${esc(tr('clickGoal'))}</div></div>`;
  $('smode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;TU.mode=b.dataset.m;renderStructure()};
  $('tl').oninput=e=>{TU.L=+e.target.value;stopAll();drawStructure()};
  const lvlSeq=()=>TU.segs.map(g=>({notes:x.l[g[0]][6],beats:g[2]-g[1],el:$('sgrid').querySelector(`.sg[data-k="${g[0]}"][data-st="${g[1]}"]`)}));
  ['bass','arp','ba'].forEach(k=>$('ts-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  $('ts-ton').onclick=()=>play(tonicSeq(x.tonic,x.mode,null),TU.bass,T[TU.i][0]+' — '+tr('tonic'));$('ts-clr').onclick=clearSel;
  setCtx({label:T[TU.i][0]+' · '+tr('reduction'),replay:()=>play(lvlSeq(),TU.bass,T[TU.i][0]),tonic:()=>$('ts-ton').click(),roots:()=>$('ts-bass').click(),arp:()=>$('ts-arp').click()});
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

/* ================= chord symbols → guide tones ================= */
const LET='CDEFGAB',NATPC=[0,2,4,5,7,9,11];
function parseSym(s){const m=s.match(/^([A-G][b#]?)([^/]*)(?:\/([A-G][b#]?))?$/);if(!m)return null;return{root:m[1],pc:pcOf(m[1]),q:m[2],bass:m[3]||''}}
/* tones: [interval, letter steps, label]; first = 3rd (or 4th), second = 7th (or 6th / root), extra = b5 of half-diminished */
function guideTones(q){const T3=[4,2,'3'],T3m=[3,2,'b3'],T4=[5,3,'4'],T7=[10,6,'b7'],TM7=[11,6,'7'],T6=[9,5,'6'],Tb6=[8,5,'b6'],TR=[0,0,'1'],Tbb7=[9,6,'bb7'],Tb5=[6,4,'b5'];
  const sus=/sus/.test(q);let a,b,x=[];
  if(/^0?7$/.test(q)&&q.startsWith('0')){a=T3m;b=Tbb7}else if(q=='0'||q=='o'){a=T3m;b=TR}
  else if(/^m7b5/.test(q)){a=T3m;b=T7;x=[Tb5]}
  else if(/^mMaj7/.test(q)){a=T3m;b=TM7}
  else if(/^maj/.test(q)){a=T3;b=TM7}
  else if(/^m(6|69)$/.test(q)){a=T3m;b=T6}else if(q=='mb6'){a=T3m;b=Tb6}
  else if(/^m(aug)?$/.test(q)){a=T3m;b=TR}
  else if(/^m/.test(q)){a=T3m;b=T7}
  else if(/^(6|69)$/.test(q)){a=T3;b=T6}
  else if(/^(|add9|aug|sus)$/.test(q)){a=sus?T4:T3;b=TR}
  else{a=sus?T4:T3;b=T7}
  return{a,b,x}}
/* written range of the line: from C4 (under the staff) to G5 (above it), both included */
const LO=60,HI=79;
function nearest(pcs,prev,center){let best=null,bd=1e9;for(const [pc,tone] of pcs)for(let m=36;m<=96;m++){if(((m%12)+12)%12!=pc)continue;const d=prev==null?Math.abs(m-center):Math.abs(m-prev);const tb=Math.abs(m-69)/100;if(d+tb<bd){bd=d+tb;best={m,tone}}}return best}
/* keep a line inside the range by moving it an octave; the jump is placed, when possible, on a common tone
   (a note held from one chord to the next), so the octave change sounds like a restrike, not a leap */
function fitRange(notes,sh){const n=notes.length;let last=0;
  for(let guard=0;guard<200;guard++){let i=notes.findIndex((x,k)=>k>=last&&x&&(x.m+sh<LO||x.m+sh>HI));if(i<0)break;
    const dir=notes[i].m+sh<LO?12:-12;let j=-1;
    for(let k=i;k>last;k--){if(notes[k]&&notes[k-1]&&notes[k].m==notes[k-1].m){const ok=notes.slice(k,i+1).every(x=>!x||(x.m+dir+sh>=LO&&x.m+dir+sh<=HI));if(ok){j=k;break}}}
    if(j<0)j=i;for(let k=j;k<n;k++)if(notes[k])notes[k]={...notes[k],m:notes[k].m+dir};last=j;
    if(notes[j].m+sh<LO||notes[j].m+sh>HI)last=j+1}
  return notes}
function guideLines(S,start,sh){sh=sh||0;const out=[];let pa=null,pb=null;const ctr=67-sh;
  S.s.forEach((c,i)=>{const p=parseSym(c[0]);if(!p){out.push(null);return}const g=guideTones(p.q);const cand=[g.a,g.b,...g.x].map(t=>[(p.pc+t[0])%12,t]);
    let A,B;if(pa==null){const first=start=='7'?g.b:g.a,other=start=='7'?g.a:g.b;A=nearest([[(p.pc+first[0])%12,first]],null,ctr);B=nearest([[(p.pc+other[0])%12,other]],A.m,A.m)}
    else{A=nearest(cand,pa,ctr);const rest=cand.filter(([pc])=>pc!=A.m%12);B=nearest(rest.length?rest:cand,pb,ctr)}
    pa=A.m;pb=B.m;out.push({p,A,B})});
  const As=fitRange(out.map(o=>o&&o.A),sh),Bs=fitRange(out.map(o=>o&&o.B),sh);
  return out.map((o,k)=>o&&{p:o.p,A:As[k],B:Bs[k]})}

/* ================= staff (SVG) ================= */
const ACC={'-2':'𝄫','-1':'♭','0':'♮','1':'♯','2':'𝄪'};
function spellNote(midi,rootName,steps){const li=(LET.indexOf(rootName[0])+steps)%7;let acc=((midi%12)-NATPC[li]+18)%12-6;const nat=midi-acc;return{li,acc,step:(Math.floor(nat/12)-1)*7+li}}
function staffSVG(S,lines,two,ton,mo){const bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01),rows=Math.ceil(nb/4),W=1000,CL=44,BW=(W-CL-4)/4,RH=124,G=9,sh=shiftFor(ton,mo);
  const yOf=(row,step)=>row*RH+52+(38-step)*G/2;let h=`<svg viewBox="0 0 ${W} ${rows*RH+8}" class="staff-svg" role="img" aria-label="guide tones">`;
  for(let r=0;r<rows;r++){for(let l=0;l<5;l++){const y=r*RH+52+l*G;h+=`<line x1="0" x2="${W-4}" y1="${y}" y2="${y}" class="sl"/>`}
    h+=`<text x="2" y="${r*RH+52+4*G-5}" class="clef">𝄞</text>`;for(let b=0;b<=4;b++){const bx=CL+b*BW;if(r*4+b<=nb)h+=`<line x1="${bx}" x2="${bx}" y1="${r*RH+52}" y2="${r*RH+52+4*G}" class="sl"/>`}}
  /* average height decides which voice has stems up */
  let sa=0,sb=0,n=0;lines.forEach(l=>{if(l){sa+=l.A.m;sb+=l.B.m;n++}});const aUp=!two||sa>=sb;
  const glyph=(x,y,d,up,cls)=>{const filled=d<2-1e-6,stem=d<bpb-1e-6||(bpb==3&&d<3-1e-6),dot=Math.abs(d-3)<1e-6||Math.abs(d-1.5)<1e-6,flag=d<1-1e-6;let s=`<ellipse cx="${x}" cy="${y}" rx="5.6" ry="4" transform="rotate(-20 ${x} ${y})" class="${filled?'nh':'nh open'} ${cls}"/>`;
    if(stem){const sx=up?x+5.2:x-5.2,ey=up?y-30:y+30;s+=`<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" class="stem ${cls}"/>`;if(flag)s+=`<path d="M${sx} ${ey}q8 ${up?8:-8} 6 ${up?18:-18}" class="stem ${cls}" fill="none"/>`}
    if(dot)s+=`<circle cx="${x+10}" cy="${y-(Math.round((y)/(G/2))%2?0:2)}" r="1.6" class="dot ${cls}"/>`;return s};
  const lastAcc={};let prevEnd={A:null,B:null};
  lines.forEach((l,i)=>{if(!l)return;const c=S.s[i],on=c[1],du=c[2],rn=transpose?transSym(l.p.root,ton,mo):l.p.root;
    let t=on,first=true;while(t<on+du-1e-6){const bar=Math.floor(t/bpb+1e-6),be=(bar+1)*bpb,seg=Math.min(on+du,be)-t,row=Math.floor(bar/4),bx=CL+(bar%4)*BW,x=bx+16+(t-bar*bpb)/bpb*(BW-30);
      let g=`<g class="gt" data-ci="${i}"${first?'':' data-cont="1"'}>`;
      if(first)g+=`<text x="${x-6}" y="${row*RH+20}" class="csym">${esc(transSym(c[0],ton,mo))}</text>`;
      let accA=null;for(const v of two?['A','B']:['A']){const nt=l[v],dm=nt.m+sh,sp=spellNote(dm,rn,nt.tone[1]),y=yOf(row,sp.step),up=v=='A'?aUp:!aUp,key=bar+':'+sp.step;
        for(let s=28;s>=sp.step;s-=2)g+=`<line x1="${x-9}" x2="${x+9}" y1="${yOf(row,s)}" y2="${yOf(row,s)}" class="sl"/>`;
        for(let s=40;s<=sp.step;s+=2)g+=`<line x1="${x-9}" x2="${x+9}" y1="${yOf(row,s)}" y2="${yOf(row,s)}" class="sl"/>`;
        const showAcc=first&&(sp.acc!=0||(lastAcc[key]!==undefined&&lastAcc[key]!=0))&&lastAcc[key]!==sp.acc;
        if(showAcc){const ax=accA!=null&&Math.abs(accA-y)<14?x-29:x-17;g+=`<text x="${ax}" y="${y+5}" class="acc">${ACC[sp.acc]}</text>`;accA=y}lastAcc[key]=sp.acc;
        g+=glyph(x,y,seg,up,'v'+v);
        if(!first&&prevEnd[v]){const[px,py]=prevEnd[v];g+=`<path d="M${px+6} ${py+(up?-6:6)}Q${(px+x)/2} ${py+(up?-16:16)} ${x-6} ${y+(up?-6:6)}" class="tie" fill="none"/>`}
        prevEnd[v]=[x,y]}
      h+=g+'</g>';first=false;t+=seg;if(t<on+du-1e-6&&Math.floor(t/bpb+1e-6)%4==0)prevEnd={A:null,B:null}}
    /* a tie across a row break is not drawn */
    });
  return h+'</svg>'}

/* ================= voices view ================= */
const VO={mode:store.get('jc-vmode','bass'),start:store.get('jc-vstart','3'),two:store.get('jc-vtwo','0')=='1'};
function renderVoices(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4];const lines=guideLines(S,VO.start,shiftFor(ton,mo));
  const seg=(k,opts,cur)=>`<span class="seg">${opts.map(([v,l])=>`<button data-${k}="${v}" class="${cur==v?'on':''}" aria-pressed="${cur==v}">${esc(l)}</button>`).join('')}</span>`;
  $('t-view').innerHTML=`<div class="panel"><p class="hint" style="margin-top:0">${esc(tr('voHint'))}</p>
   <div class="acts" style="margin-bottom:8px"><span class="note">${esc(tr('voStart'))}</span>${seg('vs',[['3',tr('vo3')],['7',tr('vo7')]],VO.start)}<span class="note" style="margin-left:8px">${esc(tr('voLines'))}</span>${seg('vt',[['0',tr('voOne')],['1',tr('voTwo')]],VO.two?'1':'0')}</div>
   <div class="acts" style="margin-bottom:12px"><span class="note">${esc(tr('voListen'))}</span>${seg('vm',[['bass',tr('voBassS')],['line',tr('voOnlyS')]],VO.mode)}<span class="note">${esc(tr('playHint'))}</span><button class="ghost" id="vo-ton">${esc(tr('tonic'))}</button></div>
   <div id="vo-staff" class="staffwrap">${staffSVG(S,lines,VO.two,ton,mo)}</div><p class="note" style="margin:8px 0 0">${esc(tr('voNote'))}</p></div>`;
  const els=i=>$('vo-staff').querySelector(`.gt[data-ci="${i}"]:not([data-cont])`);
  const seq=withBass=>lines.map((l,i)=>l?{notes:[...(withBass?[S.s[i][11][0]]:[]),l.A.m,...(VO.two?[l.B.m]:[])],beats:Math.min(S.s[i][2],8),el:els(i)}:null).filter(Boolean);
  const pl=b=>play(seq(b),'',t[0]+' — '+tr('viewVoices'));
  $('vo-ton').onclick=()=>play(tonicSeq(ton,mo,null),'',t[0]+' — '+tr('tonic'));
  setCtx({label:t[0]+' · '+tr('viewVoices'),replay:()=>pl(VO.mode=='bass'),tonic:()=>$('vo-ton').click()});
  $('t-view').onclick=e=>{if(!e.target.closest('.acts'))return;const a=e.target.closest('[data-vs]'),b=e.target.closest('[data-vt]'),m=e.target.closest('[data-vm]');if(m){VO.mode=m.dataset.vm;store.set('jc-vmode',VO.mode)}else if(a){VO.start=a.dataset.vs;store.set('jc-vstart',VO.start)}else if(b){VO.two=b.dataset.vt=='1';store.set('jc-vtwo',b.dataset.vt)}else return;stopAll();renderVoices()};
  $('vo-staff').onclick=e=>{const g=e.target.closest('.gt');if(!g)return;const l=lines[+g.dataset.ci];stopAll();chord([S.s[+g.dataset.ci][11][0],l.A.m,...(VO.two?[l.B.m]:[])],audio().currentTime+.02,1.6,'')}}

/* ================= circle of fifths ================= */
const keyParse=s=>{const[n,m]=s.split(' ');return{pc:pcOf(n),mode:/min/i.test(m)?'m':'M'}};
const sameKey=(a,b)=>a&&b&&a.pc==b.pc&&a.mode==b.mode;
function chordKey(c){const p=parseSym(c[0]);if(!p)return null;return{pc:p.pc,mode:/^m(?!aj)/.test(p.q)||/^0/.test(p.q)?'m':'M'}}
/* cadence events: when, where to, which cadence, resolved or evaded */
function keyEvents(S,ton,mo){const home={pc:ton,mode:mo},ev=[],s=S.s,DOM=['v','vn','bd'];
  for(let i=0;i<s.length;i++){const c=s[i];let j=i;if(c[4]=='ii'&&s[i+1]&&DOM.includes(s[i+1][4])&&s[i+1][6]==c[6])j=i+1;else if(!DOM.includes(c[4]))continue;
    const d=s[j],nx=s[j+1];let key;if(d[6])key=keyParse(d[6]);else if(d[4]=='bd'){key=nx?chordKey(nx):home;if(nx&&/^I/.test(nx[3]))key=home}else key=home;
    const res=d[4]=='v'||(d[4]=='bd'&&!!nx)||(d[6]&&d[10]==1);
    const q=parseSym(d[0]);const dk=d[4]=='bd'?'bVII7':(d[8]=='subV'||(!d[6]&&/^bII7/.test(d[3])))?'subV':q&&/^0/.test(q.q)?'VIIo7':'V';
    const lab=(j>i?(dk=='bVII7'?'IVm–':'II–'):'')+dk+(res?'–I':'');ev.push({t:c[1],ta:nx?nx[1]:d[1]+d[2],key,lab,res});i=j}
  return ev}
const C5=pc=>(pc*7)%12;
function circlePos(k,R1,R2,cx,cy){const idx=C5(k.mode=='m'?(k.pc+3)%12:k.pc),a=(idx*30-90)*Math.PI/180,r=k.mode=='m'?R2:R1;return[cx+r*Math.cos(a),cy+r*Math.sin(a),a]}
function circleSVG(S,ton,mo,pos){const cx=280,cy=280,R1=214,R2=146,NR=19,home={pc:ton,mode:mo},sh=shiftFor(ton,mo),ev=keyEvents(S,ton,mo).filter(e=>e.t<=pos+1e-6);
  const dk=k=>({pc:(k.pc+sh+12)%12,mode:k.mode});/* displayed key (movable do) */
  const name=k=>{const d=dk(k);return k.mode=='m'?KMIN[d.pc]+'m':KMAJ[d.pc]};
  const P=k=>circlePos(dk(k),R1,R2,cx,cy);
  /* walk the events: current key, visited keys, evaded targets, arrows */
  let cur=home;const visited=new Map([[home.pc+home.mode,{k:home,lab:''}]]),evaded=new Map(),arrows=[];
  ev.forEach((e,n)=>{if(e.res){if(!sameKey(cur,e.key))arrows.push({from:cur,to:e.key,dash:false,n});cur=e.key;visited.set(e.key.pc+e.key.mode,{k:e.key,lab:e.lab})}
    else{const nxt=ev[n+1];const dest=nxt&&nxt.res&&Math.abs(nxt.t-e.ta)<1e-6?nxt.key:null;if(!visited.has(e.key.pc+e.key.mode)||!sameKey(cur,e.key))evaded.set(e.key.pc+e.key.mode,{k:e.key,lab:e.lab});if(!sameKey(cur,e.key))arrows.push({from:cur,to:e.key,dash:true,dest,n})}});
  let h=`<svg viewBox="0 0 560 560" class="c5" role="img" aria-label="circle of fifths"><defs><marker id="c5a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="#D85A30"/></marker></defs>
   <circle cx="${cx}" cy="${cy}" r="${R1}" class="c5ring"/><circle cx="${cx}" cy="${cy}" r="${R2}" class="c5ring"/>`;
  const total=arrows.length;let ah='';
  arrows.forEach((a,k)=>{const age=total-1-k,op=Math.max(.1,Math.pow(.72,age));const[x1,y1]=P(a.from),[x2,y2]=P(a.to);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
    const sx=x1+ux*(NR+3),sy=y1+uy*(NR+3);const mx=(x1+x2)/2,my=(y1+y2)/2,qx=mx+(cx-mx)*.25,qy=my+(cy-my)*.25;
    if(!a.dash){const ex=x2-ux*(NR+5),ey=y2-uy*(NR+5);ah+=`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" class="c5arr" style="opacity:${op.toFixed(2)}" marker-end="url(#c5a)"/>`}
    else{const px=x1+dx*.72,py=y1+dy*.72;ah+=`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}" class="c5arr dash" style="opacity:${op.toFixed(2)}"/>`;
      if(a.dest){const[x3,y3]=P(a.dest),d2=Math.hypot(x3-px,y3-py)||1;ah+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)}L${(x3-(x3-px)/d2*(NR+5)).toFixed(1)} ${(y3-(y3-py)/d2*(NR+5)).toFixed(1)}" class="c5arr" style="opacity:${op.toFixed(2)}" marker-end="url(#c5a)"/>`}}});
  for(let i=0;i<12;i++)for(const mode of['M','m']){const pcD=mode=='M'?(i*7)%12:((i*7)%12+9)%12;const k={pc:(pcD-sh+12)%12,mode},[x,y,a]=P(k),id=k.pc+k.mode;
    const isCur=sameKey(k,cur),isHome=sameKey(k,home),vis=visited.get(id),evd=evaded.get(id);
    h+=`<g class="c5k${isCur?' cur':vis?' vis':''}${evd&&!vis?' ev':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR}"/>${isHome?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+5}" class="home"/>`:''}${evd&&!vis?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+6}" class="evr"/>`:''}<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dominant-baseline="central">${esc(name(k))}</text></g>`;
    const lab=(vis&&vis.lab)||(evd&&!vis&&evd.lab);if(lab){const r=mode=='M'?R1+NR+18:R2-NR-18;const lx=cx+r*Math.cos(a),ly=cy+r*Math.sin(a);h+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" class="c5lab${evd&&!vis?' ev':''}">${esc(lab)}</text>`}}
  h+=ah;h+=`<text x="${cx}" y="${cy-4}" class="c5c">${esc(name(cur))}</text><text x="${cx}" y="${cy+16}" class="c5c2">${esc(cur.mode=='m'?tr('minor'):tr('major'))}</text></svg>`;
  return{svg:h,cur,last:ev[ev.length-1]}}

/* ================= guide to Berklee notation (page #berklee) ================= */
/* each section: title, text, examples [Berklee label, chords in C (or A minor), optional note]; chords are played after the tonic */
const BG=[
 {k:'M',t:['Degrees of a major key','Gradi della tonalità maggiore'],p:['Roman numerals are always upper case; the chord quality is written after them, exactly as in a chord symbol. The numeral counts from the tonic of the key.','I numeri romani sono sempre maiuscoli; la qualità dell’accordo si scrive dopo, esattamente come in una sigla. Il numero conta dalla tonica della tonalità.'],
  ex:[['Imaj7 · IIm7 · IIIm7 · IVmaj7','Cmaj7 Dm7 Em7 Fmaj7'],['V7 · VIm7 · VIIm7(b5) · Imaj7','G7 Am7 Bm7b5 Cmaj7'],['I6 · IVmaj7 · I6','C6 Fmaj7 C6',['A 6th chord is a tonic too: I6.','Anche l’accordo di sesta è una tonica: I6.']]]},
 {k:'m',t:['Degrees of a minor key','Gradi della tonalità minore'],p:['In minor, degrees are still measured from the major scale of the tonic: the 3rd, 6th and 7th degrees take a flat (bIII, bVI, bVII). The V is usually a dominant 7th, borrowed from harmonic minor.','In minore i gradi si misurano sempre dalla scala maggiore della tonica: il III, il VI e il VII prendono il bemolle (bIII, bVI, bVII). Il V è di solito una settima di dominante, presa dalla minore armonica.'],
  ex:[['Im7 · IIm7(b5) · bIIImaj7 · IVm7','Am7 Bm7b5 Cmaj7 Dm7'],['V7 · bVImaj7 · bVII7 · Im6','E7 Fmaj7 G7 Am6'],['IIm7(b5) · V7(b9) · ImMaj7','Bm7b5 E7b9 AmMaj7',['Tonic minor chords: Im7, Im6, ImMaj7.','Accordi di tonica minore: Im7, Im6, ImMaj7.']]]},
 {k:'M',t:['Qualities and accidentals','Qualità e alterazioni'],p:['A flat or sharp before the numeral moves the root of the chord, not the chord quality: bII7 is a dominant built on the lowered 2nd degree. Inside parentheses: alterations of the chord, such as (b5), (b9), (b13), (#11).','Un bemolle o un diesis prima del numero sposta la fondamentale, non la qualità: bII7 è una dominante costruita sul II abbassato. Fra parentesi: le alterazioni dell’accordo, come (b5), (b9), (b13), (#11).'],
  ex:[['#IVm7(b5) · IVmaj7','F#m7b5 Fmaj7'],['bIIImaj7 · bVImaj7 · bIImaj7 · Imaj7','Ebmaj7 Abmaj7 Dbmaj7 Cmaj7'],['V7(b9) · V7(b13) · V7(#9) · Imaj7','G7b9 G7b13 G7#9 Cmaj7',['Tensions do not change the function.','Le tensioni non cambiano la funzione.']]]},
 {k:'M',t:['Secondary dominants: V7/x','Dominanti secondarie: V7/x'],p:['The slash reads “of”: V7/II is the dominant of the II. It is the chord a fifth above its target, with a major 3rd that works as a temporary leading tone.','La barra si legge “di”: V7/II è la dominante del II. È l’accordo una quinta sopra la sua meta, con la terza maggiore che fa da sensibile temporanea.'],
  ex:[['V7/II → IIm7','A7 Dm7'],['V7/III → IIIm7','B7 Em7'],['V7/IV → IVmaj7','C7 Fmaj7',['Very often the I becomes I7: it is already V7/IV.','Molto spesso il I diventa I7: è già V7/IV.']],['V7/V → V7 → Imaj7','D7 G7 Cmaj7'],['V7/VI → VIm7','E7 Am7']]},
 {k:'M',t:['Related II: IIm7/x – V7/x','Il II relativo: IIm7/x – V7/x'],p:['A secondary dominant can have its own II. Both chords take the same slash. If the target is minor, its II is usually half-diminished: IIm7(b5)/x.','Una dominante secondaria può avere il suo II. Entrambi gli accordi prendono la stessa barra. Se la meta è minore, il suo II è di solito semidiminuito: IIm7(b5)/x.'],
  ex:[['IIm7/IV – V7/IV – IVmaj7','Gm7 C7 Fmaj7'],['IIm7(b5)/II – V7/II – IIm7','Em7b5 A7b9 Dm7'],['IIm7(b5)/III – V7/III – IIIm7','F#m7b5 B7b9 Em7',['The opening of Stella By Starlight, in C.','L’inizio di Stella By Starlight, in Do.']],['IIm7(b5)/VI – V7/VI – VIm7','Bm7b5 E7b9 Am7']]},
 {k:'M',t:['Extended dominants','Dominanti estese'],p:['Dominants that resolve to other dominants, one fifth at a time, until the tonic: each one is the V7 of the next.','Dominanti che risolvono su altre dominanti, una quinta alla volta, fino alla tonica: ognuna è il V7 della successiva.'],
  ex:[['V7/VI – V7/II – V7/V – V7 – Imaj7','E7 A7 D7 G7 Cmaj7',['The bridge of Rhythm Changes is this chain (without the final I).','Il bridge dei Rhythm Changes è questa catena (senza il I finale).']],['V7/II – V7/V – V7 – I6','A7 D7 G7 C6']]},
 {k:'M',t:['Tritone substitutes: subV7','Sostituti di tritono: subV7'],p:['subV7 is the dominant a tritone away from V7: it shares the same 3rd and 7th and resolves down a half step. The slash works as with V7: subV7/II is the substitute of V7/II.','subV7 è la dominante a distanza di tritono dal V7: ha la stessa 3ª e 7ª e risolve scendendo di semitono. La barra funziona come per V7: subV7/II è il sostituto di V7/II.'],
  ex:[['IIm7 – subV7 – Imaj7','Dm7 Db7 Cmaj7'],['subV7/II → IIm7','Eb7 Dm7'],['subV7/V → V7 → Imaj7','Ab7 G7 Cmaj7']]},
 {k:'M',t:['Diminished chords','Accordi diminuiti'],p:['A diminished 7th that rises a half step works as a dominant without its root: VIIo7/II = the V7(b9) of the II without the A. Passing diminished chords are named by their root: #Io7, #IIo7, #IVo7.','Una settima diminuita che sale di semitono funziona da dominante senza fondamentale: VIIo7/II = il V7(b9) del II senza il La. I diminuiti di passaggio si chiamano con la loro fondamentale: #Io7, #IIo7, #IVo7.'],
  ex:[['VIIo7/II → IIm7','C#o7 Dm7'],['Imaj7 · #Io7 · IIm7 · V7','Cmaj7 C#o7 Dm7 G7',['Passing diminished between I and II.','Diminuito di passaggio fra I e II.']],['IVmaj7 · #IVo7 · I6/V','Fmaj7 F#o7 C6/G']]},
 {k:'M',t:['Modal interchange (borrowed chords)','Interscambio modale (prestiti)'],p:['Chords taken from a parallel mode keep their degree and quality, followed by the mode they come from, in English: bIIImaj7 · from Aeolian. Most borrowed chords come from the parallel minor (Aeolian): IVm7, IVm6, bVImaj7, bIIImaj7, IIm7(b5), bVII7. Others: IV7 · from Dorian; bIImaj7 · from Phrygian; bVIImaj7 · from Mixolydian; #IVm7(b5) · from Lydian. In the analysis the label appears under the chord.','Gli accordi presi da un modo parallelo mantengono grado e qualità, seguiti dal modo d’origine, in inglese: bIIImaj7 · from Aeolian. La maggior parte viene dal minore parallelo (eolio): IVm7, IVm6, bVImaj7, bIIImaj7, IIm7(b5), bVII7. Altri casi: IV7 · from Dorian; bIImaj7 · from Phrygian; bVIImaj7 · from Mixolydian; #IVm7(b5) · from Lydian. Nell’analisi l’etichetta compare sotto l’accordo.'],
  ex:[['IVmaj7 – IVm6 (from Aeolian) – Imaj7','Fmaj7 Fm6 Cmaj7'],['IV7 (from Dorian) – Imaj7','F7 Cmaj7'],['bIImaj7 (from Phrygian) – Imaj7','Dbmaj7 Cmaj7'],['bVIImaj7 (from Mixolydian) – Imaj7','Bbmaj7 Cmaj7'],['IVm7 – bVII7 – Imaj7','Fm7 Bb7 Cmaj7',['The backdoor cadence: bVII7 resolves up a step.','La cadenza backdoor: bVII7 risolve salendo di grado.']],['Imaj7 – bVImaj7 – bVII7 – Imaj7','Cmaj7 Abmaj7 Bb7 Cmaj7']]},
 {k:'M',t:['Deceptive and evaded cadences','Cadenze d’inganno ed evitate'],p:['The label of the dominant does not change: what changes is the chord that follows. In the analysis, a V7 that does not resolve has a dashed border.','L’etichetta della dominante non cambia: cambia l’accordo che segue. Nell’analisi, un V7 che non risolve ha il bordo tratteggiato.'],
  ex:[['IIm7 – V7 – VIm7','Dm7 G7 Am7',['Deceptive: V7 → VI.','Inganno: V7 → VI.']],['IIm7 – V7 – bVImaj7','Dm7 G7 Abmaj7',['Deceptive: V7 → bVI.','Inganno: V7 → bVI.']],['IIm7(b5)/III – V7/III – IIm7','F#m7b5 B7 Dm7',['Evaded: the II–V points to E minor, the music goes to D minor.','Evitata: il II–V punta a Mi minore, la musica va a Re minore.']]]},
 {k:'M',t:['Blues dominants','Dominanti del blues'],p:['In the blues, I7 and IV7 are colour chords, not dominants that must resolve: they keep the I and IV labels with the 7th.','Nel blues I7 e IV7 sono accordi di colore, non dominanti che devono risolvere: mantengono le etichette I e IV con la settima.'],
  ex:[['I7 · IV7 · I7 · V7/II','C7 F7 C7 A7'],['IIm7 · V7 · I7','Dm7 G7 C7']]}];
const BGCMP=[['Em7b5 – A7 → Dm (in Bb)','IIm7(b5)/III – V7/III','IIm7b5 – V7 of IIIm','iiø7/iii – V7/iii','iii: iiø7 – V7 → i']];
function symVoicing(sym){const p=parseSym(sym.replace('o','0'));const g=guideTones(p.q);const fifth=/b5|^0/.test(p.q)?6:/#5|aug/.test(p.q)?8:7;
  const ivs=[g.a[0],fifth,g.b[0]||12];if(/b9/.test(p.q))ivs.push(13);if(/#9/.test(p.q))ivs.push(15);if(/b13/.test(p.q))ivs.push(20);
  const b=40+((p.pc-40)%12+12)%12;let prev=54;const out=[b,...ivs.map(x=>{const pc=(p.pc+x)%12;const n=prev+1+((pc-prev-1)%12+12)%12;prev=n;return n})];out.sym=sym;return out}
function renderGuide(){const L=LANG=='it'?1:0;
  $('g-body').innerHTML=`<p class="hint">${esc(tr('gIntro'))}</p><nav class="gtoc">${BG.map((s,i)=>`<a href="#berklee" data-g="${i}">${esc(s.t[L])}</a>`).join('')}</nav>`+
   BG.map((s,i)=>`<section class="panel gsec" id="g-${i}"><h3>${esc(s.t[L])}</h3><p>${esc(s.p[L])}</p><div class="gex">${s.ex.map((e,j)=>`<div class="gr"><button class="ico gplay" data-gs="${i}" data-ge="${j}" aria-label="${esc(tr('listen'))}">▶</button><div><div class="gb">${esc(e[0])}</div><div class="gc">${esc(e[1].split(' ').join(' – '))}${s.k=='m'?' <span class="note">('+esc(tr('inAm'))+')</span>':''}</div>${e[2]?`<div class="note">${esc(e[2][L])}</div>`:''}</div></div>`).join('')}</div></section>`).join('')+
   `<section class="panel gsec"><h3>${esc(tr('gCmpT'))}</h3><p>${esc(tr('gCmpP'))}</p><table class="gtab"><tr><th>${esc(tr('gChords'))}</th><th>Berklee</th><th>Jazz</th><th>${esc(tr('gClassical'))}</th><th>${esc(tr('gLocal'))}</th></tr>${BGCMP.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></section>`;
  const seqOf=(s,e)=>e[1].split(' ').map(sym=>({notes:symVoicing(sym),beats:2}));
  $('g-body').onclick=e=>{const a=e.target.closest('[data-g]');if(a){e.preventDefault();$('g-'+a.dataset.g).scrollIntoView({behavior:'smooth',block:'start'});return}
    const b=e.target.closest('[data-gs]');if(!b)return;const s=BG[+b.dataset.gs],x=s.ex[+b.dataset.ge],box=b.closest('.gr');const items=seqOf(s,x);items.forEach((it,k)=>it.el=box);
    play([...tonicSeq(s.k=='m'?9:0,s.k,box),...items],'',x[0]);setCtx({label:x[0],replay:()=>b.click()})}}

/* ================= statistics page (#stats) ================= */
const ST={comp:store.get('jc-comp','Thelonious Monk'),edge:null};
let MODS=null;
/* key moves of every tune, read relative to its home key (major tunes as if in C, minor tunes as if in A minor) */
function buildMods(){if(MODS)return MODS;const edges=new Map(),visits=new Map();
  T.forEach((t,i)=>{const S=SONGS[i];if(!S||(ST.nocls&&REP(i)=='cls'))return;const home={pc:t[3],mode:t[4]},sh=(tgtOf(t[4])-t[3]+12)%12;const rel=k=>({pc:(k.pc+sh)%12,mode:k.mode});let cur=home;const seenK=new Set(),seenE=new Set();
    keyEvents(S,t[3],t[4]).forEach(e=>{if(!e.res||sameKey(cur,e.key))return;const a=rel(cur),b=rel(e.key),ka=a.pc+a.mode,kb=b.pc+b.mode,ke=ka+'>'+kb;
      if(!seenE.has(ke)){seenE.add(ke);if(!edges.has(ke))edges.set(ke,{a,b,tunes:[]});edges.get(ke).tunes.push(i)}
      if(!seenK.has(kb)){seenK.add(kb);visits.set(kb,(visits.get(kb)||0)+1)}cur=e.key})});
  MODS={edges:[...edges.values()].sort((x,y)=>y.tunes.length-x.tunes.length),visits};return MODS}
const relName=k=>k.mode=='m'?KMIN[k.pc]+'m':KMAJ[k.pc];
function modMapSVG(top){const M=buildMods(),cx=280,cy=280,R1=208,R2=138,NR=22,E=M.edges.slice(0,top),maxE=E.length?E[0].tunes.length:1,maxV=Math.max(1,...M.visits.values());
  const P=k=>circlePos(k,R1,R2,cx,cy);let h=`<svg viewBox="0 0 560 560" class="c5" role="img" aria-label="modulations"><defs><marker id="mma" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="#D85A30"/></marker></defs><circle cx="${cx}" cy="${cy}" r="${R1}" class="c5ring"/><circle cx="${cx}" cy="${cy}" r="${R2}" class="c5ring"/>`;
  E.slice().reverse().forEach((e,k)=>{const[x1,y1]=P(e.a),[x2,y2]=P(e.b),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,mx=(x1+x2)/2,my=(y1+y2)/2,nx=-uy*18,ny=ux*18;
    const w=1+7*e.tunes.length/maxE,id=e.a.pc+e.a.mode+'>'+e.b.pc+e.b.mode,on=ST.edge==id;
    h+=`<path d="M${(x1+ux*(NR+3)).toFixed(1)} ${(y1+uy*(NR+3)).toFixed(1)}Q${(mx+nx).toFixed(1)} ${(my+ny).toFixed(1)} ${(x2-ux*(NR+6)).toFixed(1)} ${(y2-uy*(NR+6)).toFixed(1)}" class="mmarr${on?' on':''}" style="stroke-width:${w.toFixed(1)}" marker-end="url(#mma)" data-edge="${id}"><title>${esc(relName(e.a)+' → '+relName(e.b)+': '+e.tunes.length+' '+tr('tunesWord'))}</title></path>`});
  for(let i=0;i<12;i++)for(const mode of['M','m']){const pc=mode=='M'?(i*7)%12:((i*7)%12+9)%12,k={pc,mode},[x,y]=P(k),v=M.visits.get(pc+mode)||0,home=(pc==0&&mode=='M')||(pc==9&&mode=='m');
    h+=`<g class="c5k${v?' vis':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR}" style="${v?`fill:rgba(15,110,86,${(0.12+0.6*v/maxV).toFixed(2)})`:''}"/>${home?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+5}" class="home"/>`:''}<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}">${esc(relName(k))}</text></g>`}
  return h+`<text x="${cx}" y="${cy-4}" class="c5c">C / Am</text><text x="${cx}" y="${cy+16}" class="c5c2">${esc(tr('homeKey'))}</text></svg>`}
const OUTCOL={risolta:'#1D9E75',evitata:'#D85A30','inganno V→VI':'#7F77DD','inganno V→bVI':'#534AB7','catena II–V':'#BA7517',vamp:'#888780',turnaround:'#D4537E'};
function outcomesHtml(){const cats=buildCats().filter(c=>c.fam=='V'&&c.tunes>=(T.length>200?20:1)).sort((a,b)=>b.tunes-a.tunes);const keys=Object.keys(OUTCOL);
  return `<div class="olegend">${keys.map(k=>`<span><i style="background:${OUTCOL[k]}"></i>${esc(tr('out')[k])}</span>`).join('')}</div>`+cats.map(c=>{const n=c.ids.length,cnt={};c.ids.forEach(i=>{cnt[R[i].o]=(cnt[R[i].o]||0)+1});
    return `<div class="orow"><span class="cl">${esc(humName(c))}<small>${esc(catSub(c))}</small></span><span class="ob">${keys.filter(k=>cnt[k]).map(k=>`<button style="width:${(cnt[k]/n*100).toFixed(2)}%;background:${OUTCOL[k]}" data-cat="${esc(c.id)}" data-of="${esc(k)}" title="${esc(tr('out')[k]+': '+Math.round(cnt[k]/n*100)+'% ('+cnt[k]+')')}"></button>`).join('')}</span><span class="cn">${fmt(n)}</span></div>`}).join('')}
function compOk(n){const minN=T.length>200?8:1;let k=0;for(const t of T)if(t[1]==n)k++;return k>=minN}
function composerHtml(fixed){const by={};T.forEach((t,i)=>{(by[t[1]]=by[t[1]]||[]).push(i)});const minN=T.length>200?8:1,list=Object.keys(by).filter(k=>by[k].length>=minN).sort((a,b)=>by[b].length-by[a].length);if(!list.length)return'';if(!list.includes(ST.comp))ST.comp=list[0];
  const ids=by[ST.comp],c=CRIT(),avg=k=>ids.reduce((a,i)=>a+T[i][10][k],0)/ids.length,all=k=>T.reduce((a,t)=>a+t[10][k],0)/T.length,lvl=ids.reduce((a,i)=>a+T[i][8],0)/ids.length;
  const ci=new Set(ids);const catCnt={},allCnt={};R.forEach(r=>{const k=catOf(r);if(!k)return;allCnt[k]=(allCnt[k]||0)+1;if(ci.has(r.t))catCnt[k]=(catCnt[k]||0)+1});
  const nC=Object.values(catCnt).reduce((a,b)=>a+b,0)||1,nA=R.length;const typ=Object.keys(catCnt).filter(k=>catCnt[k]>=3&&CATBY[k]).map(k=>[k,(catCnt[k]/nC)/((allCnt[k]||1)/nA)]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<div class="acts">${fixed?`<b>${esc(ST.comp)}</b> <span class="note">${by[ST.comp].length} ${esc(tr('tunesWord'))}</span>`:`<label class="note" for="st-comp">${esc(tr('composer'))}</label><select id="st-comp" style="width:auto">${list.map(k=>`<option value="${esc(k)}"${k==ST.comp?' selected':''}>${esc(k)} (${by[k].length})</option>`).join('')}</select>`}<span class="badge">${esc(tr('avgDiff'))} ${lvl.toFixed(1)}/5</span></div>
   <table class="ctab">${c.map((l,k)=>{const a=avg(k),b=all(k);return `<tr><td>${esc(l)}</td><td><span class="pbar"><i style="width:${(a/9*100).toFixed(0)}%"></i><b style="left:${(b/9*100).toFixed(0)}%"></b></span></td><td class="note">${a>b+1?esc(tr('more')):a<b-1?esc(tr('less')):''}</td></tr>`}).join('')}</table><p class="note">${esc(tr('compNote'))}</p>
   ${typ.length?`<h4>${esc(tr('typCad'))}</h4><div class="chips">${typ.map(([k,x])=>`<button class="chip" data-gocat="${esc(k)}">${esc(humName(CATBY[k]))} <span class="note">${esc(CATBY[k].fam=='p'?'':catName(CATBY[k])+' ')}×${x.toFixed(1)}</span></button>`).join('')}</div>`:''}
   <h4>${esc(tr('pTunes'))}</h4><div class="chips">${ids.sort((a,b)=>T[b][6]-T[a][6]).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])} <span class="note">${T[i][8]}/5</span></button>`).join('')}</div>`}
async function renderStats(){$('s-body').innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;await loadSongs();buildCats();
  const M=buildMods();
  $('s-body').innerHTML=`<p class="hint">${esc(tr('stIntro'))}</p>${T.some((x,i)=>REP(i)=='cls')?`<label class="note stcls"><input type="checkbox" id="st-nocls"${ST.nocls?' checked':''}> ${esc(tr('stNoCls'))}</label>`:''}
   <section class="panel gsec"><h3>${esc(tr('st1T'))}</h3><p>${esc(tr('st1P'))}</p><div class="acts"><label class="note" for="st-top">${esc(tr('st1Top'))}</label><select id="st-top" style="width:auto">${[15,30,60].map(n=>`<option${n==(ST.top||30)?' selected':''}>${n}</option>`).join('')}</select></div><div class="c5wrap" id="st-map">${modMapSVG(ST.top||30)}</div><div id="st-edge" class="info">${esc(tr('st1Click'))}</div>
    <table class="ctab" style="margin-top:10px">${M.edges.slice(0,10).map(e=>`<tr><td>${esc(relName(e.a))} → ${esc(relName(e.b))}</td><td>${fmt(e.tunes.length)} ${esc(nsTW(e.tunes.length))}</td></tr>`).join('')}</table></section>
   <section class="panel gsec"><h3>${esc(tr('st2T'))}</h3><p>${esc(tr('st2P'))}</p><div class="clegend"><span><i class="r"></i>${esc(tr('legRes'))}</span><span><i class="u"></i>${esc(tr('legUnres'))}</span><span class="note">${esc(tr('legLen'))}</span></div><div class="clist">${catChart(CATS.filter(c=>c.tunes>=(T.length>200?20:1)).sort((a,b)=>b.tunes-a.tunes),null,'data-gocat')}</div></section>
   <section class="panel gsec"><h3>${esc(tr('st3T'))}</h3><p>${esc(tr('st3P'))}</p><div id="st-out">${outcomesHtml()}</div></section>
`;
  const showEdge=id=>{ST.edge=id;$('st-map').innerHTML=modMapSVG(ST.top||30);const e=M.edges.find(x=>x.a.pc+x.a.mode+'>'+x.b.pc+x.b.mode==id);if(!e)return;
    $('st-edge').innerHTML=`<b>${esc(relName(e.a))} → ${esc(relName(e.b))}</b> · ${fmt(e.tunes.length)} ${esc(nsTW(e.tunes.length))}<div class="chips" style="margin-top:6px">${e.tunes.slice().sort((a,b)=>T[b][6]-T[a][6]).slice(0,24).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])}</button>`).join('')}</div>`};
  $('s-body').onclick=e=>{const ed=e.target.closest('[data-edge]');if(ed){showEdge(ed.dataset.edge);return}const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open);return}
    const g=e.target.closest('[data-gocat]');if(g){goCat(g.dataset.gocat);return}const oc=e.target.closest('[data-of][data-cat]');if(oc){goCat(oc.dataset.cat,oc.dataset.of)}};
  $('s-body').onchange=e=>{if(e.target.id=='st-nocls'){ST.nocls=e.target.checked;store.set('jc-nocls',ST.nocls?'1':'0');MODS=null;CATS=null;renderStats();return}if(e.target.id=='st-top'){ST.top=+e.target.value;$('st-map').innerHTML=modMapSVG(ST.top)}else if(e.target.id=='st-comp'){ST.comp=e.target.value;store.set('jc-comp',ST.comp);$('st-comp-b').innerHTML=composerHtml()}}}
function goCat(id,of){location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(id,of)},50)}

/* ================= refresh, routing, start ================= */
function refreshAll(){if(!R.length)return;applyStatic();renderPlayer();renderLearn();if(lQuiz)lQuiz.refresh();if(eAnth){eAnth.refresh();update();eQuiz.refresh()}if(!$('v-guide').hidden)renderGuide();if(!$('v-stats').hidden)renderStats();if(!$('v-tunes').hidden){if(TU.i>=0&&SONGS)renderTune();else renderLib()}}
const VIEWS=['home','learn','cad','tunes','compose','guide','stats','brani','lab','tu','scad','labpick'],ALIAS={statistics:'stats',berklee:'guide',beginner:'learn',intermediate:'learn',expert:'cad',quiz:'cad',cadences:'cad',tune:'tunes'};
function renderHome(){let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}let h='';
  if(L&&L.t=='lesson'&&COURSE[L.L]){const ls=lessonsOf(L.L);const id=(ls[L.les]||ls[0]||[])[0];if(id)h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(LV()[L.L])} · ${esc(lessonTxt(id)[0])}</b></span><button class="main" data-cont="learn">${esc(tr('continueB'))}</button></div>`}
  else if(L&&L.t=='tune'&&T[L.i])h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(T[L.i][0])}</b></span><button class="main" data-cont="tune-${L.i}">${esc(tr('continueB'))}</button></div>`;
  if(!h){try{const C=JSON.parse(store.get('jc-comp3','null'));if(C&&C.started&&C.it&&C.it.filter(x=>x.t).length>1)h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(tr('hCompT'))}</b></span><button class="main" data-cont="compose">${esc(tr('continueB'))}</button></div>`}catch(e){}}
  $('h-cont').hidden=true;$('h-cont').innerHTML='';$('h-cont').onclick=e=>{const b=e.target.closest('[data-cont]');if(b)location.hash=b.dataset.cont};homePersonal()}
function route(){if(!R.length)return;let h=location.hash.slice(1);h=ALIAS[h]||h;let v=VIEWS.includes(h)?h:'home';const mcd=h.match(/^cadenza-(.+)$/);if(mcd){v='cad';NS.cad=decodeURIComponent(mcd[1]);NS.cadOpen=NS.cad}const mbc=h.match(/^brani-con-(.+)$/);if(mbc)v='tunes';if(v=='tunes')TL.cad=mbc?decodeURIComponent(mbc[1]):'';const mlp=h.match(/^lab-(segui|trascrivi)$/);if(mlp){v='labpick';NS.pick=mlp[1]}const m=h.match(/^tune-(\d+)(?:-b(\d+)(?:-(\d+))?)?$/);TU.range=m&&m[2]?{t:+m[1],b:+m[2],e:+(m[3]||m[2])}:null;
  const mm=h.match(/^mine-(\w+)$/);TU.my=mm?mm[1]:null;if(mm)v='tunes';if(m){v='tunes';seenTune(+m[1]);if(+m[1]!==TU.i){TU.i=+m[1];TU.sel=-1}}else if(v=='tunes')TU.i=-1;
  useMark('pagina:'+({home:'home',learn:'allena',tunes:m?'brano':mm?'mio giro':'brani',compose:'componi',brani:'brani',lab:'laboratorio',tu:'tu',scad:'scheda cadenza',labpick:'lab scegli brano',cad:'catalogo cadenze',stats:'statistiche',guide:'guida'}[v]||v));document.body.dataset.view=v;document.body.classList.toggle('omniopen',v=='tunes'&&!m&&!mm&&!!TL.q);if(v=='tunes'&&!m&&!mm&&TL.q)$('omni').value=$('t-q').value;stopAll();VIEWS.forEach(x=>{$('v-'+x).hidden=x!=v;if(!['home','guide','stats','diario','brani','lab','tu','scad','labpick'].includes(x))$('nav-'+x).classList.toggle('on',x==v)});setCtx({});
  if(v=='brani')renderBrani();if(v=='lab')renderLab();if(v=='tu')renderTu();if(v=='scad')renderScad();if(v=='labpick')renderLabPick();nsNav(v);if(v=='home')renderHome();if(v=='guide')renderGuide();if(v=='stats')renderStats();if(v=='diario')renderDiario();if(v=='cad'){if(!eAnth)initExpert();else if(!$('e-a').hidden&&!NS.cadOpen)eAnth.show();if(NS.cadOpen){const id=NS.cadOpen;NS.cadOpen=null;if(!$('e-a').hidden)eAnth.open(id);else{$('e-tab-a').click();eAnth.open(id)}}}if(v=='tunes')renderTune();if(v=='learn')renderLearn();if(v=='compose')renderCompose();window.scrollTo({top:0})}
['learn','cad','tunes','compose'].forEach(x=>$('nav-'+x).onclick=()=>{location.hash=x=='cad'?'cadences':x});
$('t-crumb').onclick=e=>{const rp=e.target.closest('[data-rep]');if(rp){TL.rep=rp.dataset.rep;TL.lv=0;location.hash='tunes';return}const b=e.target.closest('[data-cr]');if(!b)return;if(+b.dataset.cr)TL.rep=REP(TU.i)!='jazz'&&!NF(TU.i)?REP(TU.i):TL.rep;TL.lv=+b.dataset.cr;location.hash='tunes'};
function setLast(o){store.set('jc-last',JSON.stringify(o))}
window.addEventListener('hashchange',route);
applyStatic();renderPlayer();
Promise.all([getData('tunes'),getData('cadenze')]).then(async([t,r])=>{T=t;R=r;edvTagR();if(window.JC_DATA){try{const tb=$('t-body'),h=tb.innerHTML;await loadSongs();tb.innerHTML=h}catch(e){console.error(e)}}$('loading').hidden=true;initLearn();initLib();route();if(store.get('jc-tour','0')!='1')tour(0)})
 .catch(e=>{console.error(e);$('loading').textContent='Could not load the catalogue. Reload the page.'});
/* ===== compact UI helpers ===== */
document.addEventListener('click',e=>{const b=e.target.closest('#keysb');if(b)openModal(tr('keysT'),tr('keysB'))});
function addToc(el){if(!el||el.querySelector(':scope > .toc'))return;const hs=[...el.querySelectorAll('h3')].filter(h=>h.textContent.trim()&&!h.closest('.modal'));if(hs.length<4)return;
  const nav=document.createElement('nav');nav.className='toc chips';hs.forEach((h,k)=>{h.id=h.id||el.id+'-s'+k;const b=document.createElement('button');b.className='chip';b.textContent=h.textContent.replace(/\?$/,'').trim();b.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});nav.appendChild(b)});el.prepend(nav)}
function excapIn(root){(root||document).querySelectorAll('p.excap').forEach(p=>{const c=p.nextElementSibling;if(c&&c.classList.contains('card')){const hd=c.querySelector('.hd');const sp=document.createElement('span');sp.className='excapi';sp.textContent=p.textContent;const tt=hd&&hd.querySelector('.tt');if(tt)tt.after(sp);p.remove()}})}
function hintsToQ(){document.querySelectorAll('p.hint').forEach(p=>{if(p.dataset.q||p.hidden||['l-qhint','e-qhint'].includes(p.id)||p.classList.contains('ah')||!p.textContent.trim())return;const l0=p.querySelector('[data-help]');
  if(!l0){p.dataset.q=1;const sec=p.closest('section,.panel,.libg,div');const h=sec&&sec.querySelector('h2,h3');const b=document.createElement('button');b.className='q';b.textContent='?';b.setAttribute('aria-label','?');const ti=h?h.textContent.replace(/\s*\?$/,''):'?';b.onclick=e=>{e.preventDefault();e.stopPropagation();openModal(ti,'<p>'+p.innerHTML+'</p>')};
    if(h&&!h.querySelector('.q')){h.append(' ',b);p.hidden=true}else if(!h){p.replaceWith(b)}return}
  const l=l0;if(p.dataset.q)return;p.dataset.q=1;const sec=p.closest('section,.panel');const h=sec&&sec.querySelector('h2');if(h&&!h.querySelector('.q')){const b=document.createElement('button');b.className='q';b.dataset.help=l.dataset.help;b.textContent='?';b.setAttribute('aria-label','?');h.append(' ',b)}p.hidden=true})}
new MutationObserver(()=>{excapIn();hintsToQ();addToc(document.getElementById('s-body'))}).observe(document.body,{childList:true,subtree:true});

/* ===== global search: tunes, composers, cadences, progressions ===== */
const OM={sel:-1,items:[],tok:0};
const RN={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
function famQ(q){q=(q||'').replace(/\(.*?\)/g,'').replace(/^(Maj|M|Δ|ma)(?=7|9|13|$)/,'maj');
  if(/^(m7b5|ø|h7|m7\(b5\)|-7b5)/.test(q))return'hd';if(/^(o|0|dim)/.test(q))return'dim';if(/^(\+|aug)/.test(q))return'aug';
  if(/^(m|-|min)(?!aj)/.test(q))return'min';if(/^(maj|6|69|add|2$)/.test(q))return'maj';if(q==''||q=='5')return'';return'dom'}
const famOk=(want,have,loose)=>want==have||(loose&&want==''&&(have=='maj'||have=='dom'||have==''))||(want=='maj'&&have=='')||(want==''&&have=='maj');
function parseProg(str){const tk=str.replace(/[–—→|,>]/g,' ').replace(/\s-\s/g,' ').trim().split(/\s+/).filter(Boolean);if(tk.length<2)return null;
  const ch=[],dg=[];for(const t of tk){let m=t.match(/^([A-G])([b#♭♯]?)([^/]*)(\/.*)?$/);if(m){ch.push({r:pcOf(m[1]+(m[2]=='♭'?'b':m[2]=='♯'?'#':m[2])),f:famQ(m[3]),loose:m[3]==''});continue}
    m=t.match(/^([b#♭♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)([^/]*)$/);if(m){const up=m[2]==m[2].toUpperCase();const acc=m[1]=='b'||m[1]=='♭'?-1:m[1]?1:0;let f=famQ(m[3]);if(!m[3]&&!up)f='min';if(!up&&/^7$/.test(m[3]))f='min';
      dg.push({r:(RN[m[2].toUpperCase()]+acc+12)%12,f,loose:up&&!m[3]});continue}return null}
  if(ch.length&&!dg.length)return{type:'ch',q:ch};if(dg.length&&!ch.length)return{type:'dg',q:dg};return null}
let PIDX=null;
function progIndex(){if(PIDX)return PIDX;PIDX=SONGS.map(S=>{if(!S)return[];const out=[];S.s.forEach((c,i)=>{const m=pretty(c[0]).match(/^([A-G][b#]?)([^/]*)/),d=String(c[3]).match(/^([b#]?)(VII|VI|IV|V|III|II|I)/);if(!m)return;
    const r=pcOf(m[1]),f=famQ(m[2]),rel=d?(RN[d[2]]+(d[1]=='b'?-1:d[1]=='#'?1:0)+12)%12:-1;const L=out[out.length-1];if(L&&L.r==r&&L.f==f){L.e=i;return}out.push({i,e:i,r,f,rel})});return out});return PIDX}
function findProg(P){const ix=progIndex(),q=P.q,n=q.length,res=[];let tot=0;
  ix.forEach((E,t)=>{if(!T[t])return;const hits=[];for(let j=0;j+n<=E.length;j++){let ok=true;for(let k=0;k<n&&ok;k++){const e=E[j+k],w=q[k];
      if(P.type=='ch'){if((e.r-E[j].r-(w.r-q[0].r)+24)%12)ok=false}else if(e.rel!=w.r)ok=false;if(ok&&!famOk(w.f,e.f,w.loose))ok=false}
    if(ok){hits.push([E[j].i,E[j+n-1].e]);j+=n-1}}
    if(hits.length){res.push({t,hits});tot+=hits.length}});
  res.sort((a,b)=>T[b.t][6]-T[a.t][6]||b.hits.length-a.hits.length);return{res,tot}}
function snip(t,a,b){const S=SONGS[t],ton=T[t][3],mo=T[t][4];return S.s.slice(a,b+1).filter((c,k,l)=>!k||c[0]!==l[k-1][0]).map(c=>transSym(c[0],ton,mo)).join(' – ')}
function omniClose(){$('omni-r').hidden=true;OM.sel=-1}
async function omniRun(){const raw=$('omni').value.trim(),qn=norm(raw),tok=++OM.tok,box=$('omni-r');if(!qn){box.innerHTML=`<p class="note">${esc(tr('oHint'))}</p>`;box.hidden=false;OM.items=[];return}
  let h='';const items=[];const add=(html,act)=>{items.push(act);return`<div class="oi" data-oi="${items.length-1}" role="option">${html}</div>`};
  const P=parseProg(raw);
  if(P){h+=`<h4>${esc(tr('oProg'))} <span class="note">${esc(P.type=='ch'?tr('oTransp'):tr('oDeg'))}</span></h4><div class="ores"><p class="note">${esc(tr('oLoading'))}</p></div>`}
  const tn=T.map((t,i)=>[i,nsFz(T[i][0],raw)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||T[b[0]][6]-T[a[0]][6]).slice(0,6).map(x=>x[0]);
  if(tn.length)h+=`<h4>${esc(tr('oTunes'))}</h4>`+tn.map(i=>add(`<b>${esc(T[i][0])}</b> <span class="note">${esc(T[i][1])}</span> <span class="dots">${dots(T[i][8])}</span>`,()=>openTune(i))).join('');
  const cm=new Map();T.forEach((t,i)=>{String(t[1]||'').split(/\s*[,&\/]\s*|\s+and\s+|\s+e\s+/).forEach(c=>{c=c.trim();if(c&&nsFz(c,raw)>0)cm.set(c,(cm.get(c)||0)+1)})});
  const cl=[...cm.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  if(cl.length)h+=`<h4>${esc(tr('oComp'))}</h4>`+cl.map(([c,n])=>add(`<b>${esc(c)}</b> <span class="note">${n} ${esc(tr('tunesWord'))}</span>`,()=>{TL.q=norm(c);TL.rep='all';TL.lv=0;$('t-q').value=c;TU.i=-1;if(location.hash=='#tunes')route();else location.hash='tunes'})).join('');
  if(!P&&qn.length>1){buildCats();const cc=CATS.filter(c=>norm(humName(c)+' '+catName(c)+' '+catInC(c)+' '+(c.fam=='p'?(POPC[c.g]||[]).join(' ')+' pop':'')+' '+({V:'dominante dominant secondaria secondary',subV:'tritone tritono sostituto substitution subV',viio7:'diminuito diminished',i:'interscambio interchange prestito borrowed modal',p:''}[c.fam]||'')).includes(qn)).sort((a,b)=>(norm(catName(b))==qn)-(norm(catName(a))==qn)||(norm(catName(b)).startsWith(qn))-(norm(catName(a)).startsWith(qn))||b.tunes-a.tunes).slice(0,5);
    if(cc.length)h+=`<h4>${esc(tr('oCads'))}</h4>`+cc.map(c=>add(`<b>${esc(humName(c))}</b> <span class="note">${esc(catSub(c))} · ${fmt(c.tunes)} ${esc(nsTW(c.tunes))}</span>`,()=>{location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(c.id)},80)})).join('')}
  if(!h)h=`<p class="note">${esc(tr('oNone'))}</p><p class="note">${esc(tr('oHint'))}</p>`;
  box.innerHTML=h;box.hidden=false;OM.items=items;OM.sel=-1;
  if(P){if(!SONGS){const keep=$('t-body').innerHTML;await loadSongs();if($('t-body').innerHTML!=keep&&TU.i<0)$('t-body').innerHTML=keep}if(tok!=OM.tok)return;
    const{res,tot}=findProg(P),el=box.querySelector('.ores');if(!el)return;
    if(!res.length){el.innerHTML=`<p class="note">${esc(tr('oNone'))}</p>`;return}
    const base=items.length;let ph=`<p class="note" style="margin:2px 0 6px">${esc(tr('oProgN',fmt(res.length),fmt(tot)))}</p>`;
    res.slice(0,40).forEach(r=>{const[a,b]=r.hits[0],S=SONGS[r.t],bar=Math.floor(S.s[a][1]/S.bpb+1e-6)+1;items.push(()=>{TU.hl=[r.t,a,b];openTune(r.t)});
      ph+=`<div class="oi op" data-oi="${items.length-1}" role="option"><button class="opl" data-pl="${r.t},${a},${b}" title="${esc(tr('oListen'))}" aria-label="${esc(tr('oListen'))}">▶</button><span><b>${esc(T[r.t][0])}</b> <span class="note">${esc(T[r.t][1])}${r.hits.length>1?' · ×'+r.hits.length:''}</span><br><span class="osn">${esc(snip(r.t,a,b))}</span> <span class="note">· ${esc(tr('bar'))} ${bar}</span></span></div>`});
    if(res.length>40)ph+=`<p class="note">${esc(tr('oMore',fmt(res.length-40)))}</p>`;el.innerHTML=ph;OM.items=items}}
function omniMark(){$('omni-r').querySelectorAll('.oi').forEach(x=>x.classList.toggle('on',+x.dataset.oi==OM.sel));const e=$('omni-r').querySelector('.oi.on');e&&e.scrollIntoView({block:'nearest'})}
let omT=null;
$('omni-kb').title=tr('kbBtn');$('omni-kb').setAttribute('aria-label',tr('kbBtn'));
$('omni').addEventListener('input',()=>{clearTimeout(omT);omT=setTimeout(omniRun,160);if(document.body.dataset.view=='tunes'&&TU.i<0&&!TU.my){TL.q=norm($('omni').value.trim());$('t-q').value=$('omni').value;renderLib()}});
$('omni').addEventListener('focus',()=>{if(T.length)omniRun()});
$('omni').addEventListener('keydown',e=>{const n=$('omni-r').querySelectorAll('.oi').length;
  if(e.key=='ArrowDown'){e.preventDefault();OM.sel=Math.min(n-1,OM.sel+1);omniMark()}else if(e.key=='ArrowUp'){e.preventDefault();OM.sel=Math.max(0,OM.sel-1);omniMark()}
  else if(e.key=='Enter'){const k=OM.sel>=0?OM.sel:(n?+$('omni-r').querySelector('.oi').dataset.oi:-1);if(k>=0&&OM.items[k]){OM.items[k]();omniClose();$('omni').blur()}}
  else if(e.key=='Escape'){omniClose();$('omni').blur()}});
$('omni-r').addEventListener('mousedown',e=>e.preventDefault());
$('omni-r').addEventListener('click',e=>{const p=e.target.closest('[data-pl]');if(p){const[t,a,b]=p.dataset.pl.split(',').map(Number);const S=SONGS[t];play(S.s.slice(a,b+1).map(c=>({notes:c[11],beats:Math.min(c[2],4)})),TU.bass,T[t][0]+' · '+snip(t,a,b));return}
  const o=e.target.closest('[data-oi]');if(o&&OM.items[+o.dataset.oi]){OM.items[+o.dataset.oi]();omniClose();$('omni').blur()}});
$('omni').addEventListener('blur',()=>setTimeout(omniClose,150));
document.addEventListener('keydown',e=>{if(e.key=='/'&&!(e.target.closest&&e.target.closest('input,select,textarea'))){e.preventDefault();document.body.classList.add('omniopen');$('omni').focus()}});

/* ===== personal home: progress, spaced review, map, suggestion ===== */
const jget=(k,d)=>{try{return JSON.parse(store.get(k,''))||d}catch(e){return d}};
let MST=jget('jc-mst',{}),REV=jget('jc-rev',{}),SEEN=jget('jc-seen',[]);
const DAY=864e5,BOX=[0,1,3,7,21];
function progRec(i,ok){actMark(ok?2:1);const r=R[i];if(!r)return;const c=catOf(r);if(c){const m=MST[c]||(MST[c]=[0,0]);m[1]++;if(ok)m[0]++;store.set('jc-mst',JSON.stringify(MST))}
  if(r.k!='c')return;const now=Date.now(),x=REV[i];if(!ok)REV[i]={b:0,d:now};else if(x){x.b++;if(x.b>=BOX.length)delete REV[i];else x.d=now+BOX[x.b]*DAY}store.set('jc-rev',JSON.stringify(REV))}
function seenTune(i){actMark(0);SEEN=SEEN.filter(x=>x!==i);SEEN.unshift(i);SEEN=SEEN.slice(0,300);store.set('jc-seen',JSON.stringify(SEEN))}
const stOf=c=>{const m=MST[c.id];if(!m||!m[1])return 0;const p=m[0]/m[1];return p>=.85&&m[0]>=3?3:p>=.6?2:1};
const mapCats=()=>{buildCats();const th=T.length>200?20:1;return CATS.filter(c=>['V','subV','viio7','i','p'].includes(c.fam)&&c.tunes>=th).sort((a,b)=>a.lv-b.lv||a.d-b.d)};
function userLv(){const cs=mapCats();let L=1;for(let lv=1;lv<=5;lv++){const l=cs.filter(c=>c.lv==lv);if(l.length&&l.filter(c=>stOf(c)>=2).length*2>=l.length)L=Math.min(5,lv+1);else break}return Math.max(L,Math.min(5,CO.L||1))}
const dueIds=()=>{const now=Date.now();return Object.keys(REV).map(Number).filter(i=>R[i]&&REV[i].d<=now)};
function todayPlan(){const due=dueIds(),L=userLv(),any=Object.keys(MST).length>0;
  const cats=mapCats().filter(c=>c.lv<=L&&stOf(c)<3).sort((a,b)=>stOf(a)-stOf(b)||a.lv-b.lv||a.d-b.d).slice(0,3);
  let fill=[];cats.forEach(c=>{const f=c.ids.filter(i=>R[i].k=='c'&&T[R[i].t][6]>=3);fill.push(...(f.length?f:c.ids.filter(i=>R[i].k=='c')))});
  return{due,cats,fill,kind:due.length?'due':any?'new':'first'}}
let HQ=null,HN=0,ALLC=null,RECK=0;const HASK=new Set();let HMAX=+store.get('jc-hn','5')||5;const HL={lvl:0,streak:0,top:0,asked:new Set()};
function homeToday(){const P=todayPlan(),box=$('h-today');
  const sub=P.kind=='due'?tr('hTodayDue',P.due.length):P.kind=='new'?tr('hTodayNew'):tr('hTodayFirst');
  const names=(P.kind=='due'?[...new Set(P.due.map(i=>catOf(R[i])).filter(Boolean))].map(id=>CATBY[id]).filter(Boolean).slice(0,4):P.cats);
  box.innerHTML=`<div class="hero-row"><div class="hero-tx"><span class="hover">${esc(tr('hToday'))}</span><h2>${esc(sub)}</h2></div>
   <div class="acts hero-go"><span class="note">${esc(tr('q2Len'))}</span><span class="seg q2len">${[5,10].map(n=>`<button data-hn="${n}" class="${HMAX==n?'on':''}">${n}</button>`).join('')}</span><button class="main" id="h-go">${esc(tr('hStart'))} →</button></div></div><div id="h-qn" class="note"></div><div id="h-quiz"></div>`;
  box.querySelector('.q2len').onclick=e=>{const b=e.target.closest('[data-hn]');if(!b)return;HMAX=+b.dataset.hn;store.set('jc-hn',HMAX);homeToday()};
  $('h-go').onclick=()=>{$('h-go').closest('.hero-row').querySelector('.hero-go').hidden=true;HN=0;HL.lvl=Math.max(0,Math.min(5,(CO.L||0)));HL.top=HL.lvl;HL.streak=0;HL.asked=new Set();
    HQ=quiz2($('h-quiz'),{n:()=>HMAX,lvl:()=>Math.min(4,HL.lvl),gauge:()=>HL.lvl,next:homeNext,onAnswer:(q,ok)=>{HN++;if(ok){if(++HL.streak>=2){HL.lvl=Math.min(5,HL.lvl+1);HL.streak=0}}else{HL.lvl=Math.max(0,HL.lvl-1);HL.streak=0}HL.top=Math.max(HL.top,HL.lvl);homeMap()},onDone:homeReport});HQ.start()}}
let HREC=null;
const recType=r=>r.k=='i'?1:r.o=='catena II–V'?4:['risolta','turnaround','vamp'].includes(r.o)?2:3;
function homeNext(st){const lv=qLv(HL.lvl);if(!HREC)HREC=R.map((r,i)=>i).filter(i=>R[i].k=='c'&&T[R[i].t][6]>=4&&REP(R[i].t)!='pop'&&isClear(R[i])&&notExcl(i));
  const due=dueIds().filter(i=>!HL.asked.has('r'+i));for(const i of due){HL.asked.add('r'+i);const q=qFromRec(i);if(q)return q}
  const W={1:3,2:3,3:2,4:1,5:1},ts=lv.types.filter(t=>t!=5),tot=ts.reduce((a,t)=>a+W[t],0);let x=Math.random()*tot,ty=ts[0];for(const t of ts){x-=W[t];if(x<=0){ty=t;break}}
  if(ty==1||ty==5){const avoid=new Set([...HL.asked]);const q=qPickSlot(HL.lvl,ty,avoid);if(q){HL.asked.add(q.t+':'+q.k);return q}return null}
  const c=HREC.filter(i=>!HL.asked.has('r'+i)&&recType(R[i])==ty&&d5(DEG.indexOf(R[i].g))<=lv.d5&&tuneLv(R[i])<=HL.lvl+2);
  if(!c.length)return null;const i=c[Math.floor(Math.random()*c.length)];HL.asked.add('r'+i);return qFromRec(i)}
function homeReport(st,root){const box=root.querySelector('.q2rec');if(!box)return;const wrong=st.hist.filter(h=>!h.ok),cats=new Set(wrong.filter(h=>h.q.rec!=null).map(h=>catOf(R[h.q.rec])).filter(Boolean));
  if(!HREC)HREC=[];const asked=new Set(st.hist.map(h=>h.q.t));let pool=HREC.filter(i=>!asked.has(R[i].t)&&(cats.size?cats.has(catOf(R[i])):tuneLv(R[i])==Math.min(5,HL.top+1)));
  pool=shuffle(pool).sort((a,b)=>(SEEN.includes(R[a].t)?1:0)-(SEEN.includes(R[b].t)?1:0));const seenT=new Set(),tunes=[];for(const i of pool){if(seenT.has(R[i].t))continue;seenT.add(R[i].t);tunes.push(i);if(tunes.length>=3)break}
  const les=[];wrong.forEach(h=>{if(les.length>=2)return;let hit=null;for(let L=0;L<COURSE.length&&!hit;L++){const P=CO.pools[L]||{};lessonsOf(L).forEach(([id],k)=>{if(hit)return;const ids=P[id]||[];if(h.q.rec!=null?(ids.includes(h.q.rec)||ids.some(j=>catOf(R[j])==catOf(R[h.q.rec]))):(h.q.type==5&&id=='c5d'))hit=[L,k,id]})}
    if(hit&&!les.some(x=>x[2]==hit[2]))les.push(hit)});
  box.innerHTML=`<p class="hsub">${esc(tr('q2Lv',LV()[HL.top]))}</p>${tunes.length?`<h4>${esc(tr('q2Tunes'))}</h4><ul class="hrl">${tunes.map(i=>{const r=R[i];return`<li data-go="tune-${r.t}-b${r.b}-${Math.max(r.e||r.b,r.b)}" tabindex="0"><span class="ic">♪</span><span class="tx"><b>${esc(T[r.t][0])}</b><small>${esc(tr('bars'))} ${r.b}–${Math.max(r.e||r.b,r.b)} · ${CATBY[catOf(r)]?esc(humName(CATBY[catOf(r)])):''}</small></span><span class="chev">›</span></li>`}).join('')}</ul>`:''}${les.length?`<h4>${esc(tr('q2Less'))}</h4><p class="acts">${les.map(([L,k,id])=>`<button data-gl="${L}:${k}">${esc(LV()[L])} · ${esc(lessonTxt(id)[0])}</button>`).join('')}</p>`:''}`;
  box.onclick=e=>{const g=e.target.closest('[data-go]');if(g){location.hash=g.dataset.go;return}const l=e.target.closest('[data-gl]');if(l){const[L,k]=l.dataset.gl.split(':').map(Number);location.hash='learn';setTimeout(()=>{CO.mode='guided';store.set('jc-lmode','guided');goLevel(L);goLesson(k)},80)}}}
function homeMap(){const cs=mapCats(),ok=cs.filter(c=>stOf(c)==3).length,lg=tr('hMapLeg');let h=`<h3 class="hh">${esc(tr('hMap'))} <button class="q" aria-label="?" onclick="event.stopPropagation();const d=document.getElementById('l-map').dataset;openModal(d.ht,'<p>'+d.hint+'</p>')">?</button></h3><p class="hsub">${esc(tr('hMapSum',ok,cs.length))}</p>`;
  for(let lv=1;lv<=3;lv++){const l=cs.filter(c=>nsCadG(c.lv)==lv);if(!l.length)continue;
    h+=`<div class="hmrow"><button class="nscgr" data-hrow="${lv}" title="${esc(tr('fRow'))}">${esc(nsCadGS(lv*2-1))}</button><div class="hmcells">${l.map(c=>{const st=stOf(c),m=MST[c.id];return`<button class="hmc s${st}${FR.sel.has(c.id)?' sel':''}" data-hc="${esc(c.id)}" aria-pressed="${FR.sel.has(c.id)}" title="${esc(humName(c)+' · '+catInC(c)+' · '+lg[st]+(m?' · '+m[0]+'/'+m[1]:''))}">${esc(catName(c))}${(c.fam=='i'||c.fam=='p')&&humName(c)!=catName(c)?`<small class="nshmd">${esc(humName(c))}</small>`:''}</button>`}).join('')}</div></div>`}
  h+=`<div class="hmleg"><b>${esc(tr('hMapProg'))}</b>${lg.map((x,k)=>k?`<span><i class="hmc s${k}"></i>${esc(x)}</span>`:'').join('')}</div>`;
  $('l-map').innerHTML=h;$('l-map').dataset.hint=tr('hMapHint');$('l-map').dataset.ht=tr('hMap');$('l-map').onclick=e=>{const r=e.target.closest('[data-hrow]');let ids=[];if(r){ids=cs.filter(c=>nsCadG(c.lv)==+r.dataset.hrow).map(c=>c.id);const all=ids.every(id=>FR.sel.has(id));ids.forEach(id=>all?FR.sel.delete(id):FR.sel.add(id))}else{const b=e.target.closest('[data-hc]');if(!b)return;const id=b.dataset.hc;FR.sel.has(id)?FR.sel.delete(id):FR.sel.add(id)}
    store.set('jc-fsel',[...FR.sel].join('~'));FR.page=0;homeMap();renderFree()}}
let TCAT=null;
function homeRec(){const L=userLv();let c=T.map((t,i)=>i).filter(i=>T[i][8]==L&&!SEEN.includes(i)&&!NF(i));if(!c.length)c=T.map((t,i)=>i).filter(i=>T[i][8]==L);
  c.sort((a,b)=>T[b][6]-T[a][6]);c=c.slice(0,12);if(!c.length){$('h-rec').hidden=true;return}const i=c[RECK%c.length];
  if(!TCAT){TCAT={};R.forEach(r=>{const k=catOf(r);if(!k||r.k!='c')return;const m=TCAT[r.t]||(TCAT[r.t]={});m[k]=(m[k]||0)+1})}
  const cats=Object.entries(TCAT[i]||{}).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>CATBY[k]).filter(Boolean);
  $('h-rec').innerHTML=`<h3 class="hh">${esc(tr('hRec'))}</h3><div class="hrt">${esc(T[i][0])}</div><p class="note" style="margin:2px 0 8px">${esc(T[i][1])} · <span class="dots">${dots(T[i][8])}</span></p>
   ${cats.length?`<p class="note" style="margin:0 0 6px">${esc(tr('hRecWhy'))}</p><div class="chips">${cats.map(c=>`<span class="chip static" title="${esc(catName(c))}">${esc(humName(c))}</span>`).join('')}</div>`:''}
   <div class="acts" style="margin-top:12px"><button class="main" data-ho="${i}">${esc(tr('hOpen'))} →</button><button class="ghost" id="h-oth">${esc(tr('hOther'))}</button></div>`;
  $('h-rec').onclick=e=>{const o=e.target.closest('[data-ho]');if(o)openTune(+o.dataset.ho);if(e.target.closest('#h-oth')){RECK++;homeRec()}}}
function homePersonal(){const any=Object.keys(MST).length||SEEN.length||CO.done.size;$('h-title').textContent=any?'':tr('homeTitle');$('h-title').hidden=!!any;HQ=null;homeToday();homeDash()}

/* ===== advanced families, cadences navigation, composer modal ===== */
function advOpen(){try{if(userLv()>=3)return true}catch(e){}const ls=[0,1,2].flatMap(L=>COURSE[L].map(x=>x[0]));return ls.length>0&&ls.every(id=>CO.done.has(id))}
function cadNav(){const n=$('cadnav');if(!n)return;const v=['e-a','e-x','e-q'].find(id=>!$(id).hidden)||'e-a';
  n.innerHTML=v=='e-a'?`<button class="ghost" data-cn="e-tab-x">${esc(tr('advFilt'))}</button>`:v=='e-x'?`<button class="ghost" data-cn="e-tab-a">${esc(tr('backCat'))}</button><span style="flex:1"></span><button class="main" id="ns-trsel" type="button">${esc(LANG=='it'?'Allenati su queste cadenze':'Train on these cadences')}</button>`:`<button class="ghost" data-cn="e-tab-x">${esc(tr('backFilt'))}</button>`}
document.addEventListener('click',e=>{const c=e.target.closest('[data-cn]');if(c){$(c.dataset.cn).click();window.scrollTo({top:0,behavior:'smooth'});return}
  if(!e.target.closest('#help'))return;const o=e.target.closest('[data-open]'),g=e.target.closest('[data-gocat]');if(o){$('help').hidden=true;openTune(+o.dataset.open)}else if(g){$('help').hidden=true;location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(g.dataset.gocat)},80)}});

/* ===== harmonic tags of a tune ===== */
let TAGS=null;
function buildTags(){if(TAGS)return TAGS;buildCats();const per=T.map(()=>({})),df={};
  R.forEach(r=>{const m=per[r.t];if(!m)return;const k=catOf(r);if(k&&CATBY[k])m['c:'+k]=(m['c:'+k]||0)+1;if(r.k=='c'&&['catena II–V','evitata','inganno V→VI','inganno V→bVI','vamp'].includes(r.o))m['o:'+r.o]=(m['o:'+r.o]||0)+1});
  per.forEach(m=>Object.keys(m).forEach(k=>df[k]=(df[k]||0)+1));TAGS={per,df};return TAGS}
const tagName=k=>k[0]=='c'?humName(CATBY[k.slice(2)]):(tr('out')[k.slice(2)]||k.slice(2));
function schedaHtml(i){return tdSumHtml(i)+schedaHtml0(i)}
function schedaHtml0(i){const{per,df}=buildTags(),N=T.length,m=per[i]||{};
  const l=Object.entries(m).filter(([k,n])=>!(k=='c:V|I')).map(([k,n])=>[k,n*Math.log((N+1)/(df[k]||1))]).sort((a,b)=>b[1]-a[1]).slice(0,10);if(!l.length)return`<p class="note">${esc(tr('schedaNone'))}</p>`;
  return `<div class="htags sch">${l.map(([k])=>`<button class="htag" data-tag="${esc(k)}">${esc(tagName(k))}${m[k]>1?` <span class="note">×${m[k]}</span>`:''}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-scheda]');if(!b)return;e.preventDefault();const i=+b.dataset.scheda;openModal(tr('scheda')+' · '+T[i][0],schedaHtml(i))});
function tagsHtml(i){const{per,df}=buildTags(),N=T.length,m=per[i]||{};
  const l=Object.entries(m).filter(([k,n])=>!(k=='c:V|I')).map(([k,n])=>[k,n*Math.log((N+1)/(df[k]||1))]).sort((a,b)=>b[1]-a[1]).slice(0,4);if(!l.length)return'';
  return `<div class="htags" title="${esc(tr('tagsT'))}">${l.map(([k])=>`<button class="htag" data-tag="${esc(k)}">${esc(tagName(k))}${m[k]>1?` <span class="note">×${m[k]}</span>`:''}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(!b)return;const k=b.dataset.tag,{per}=buildTags();
  const ids=T.map((t,i)=>i).filter(i=>per[i][k]).sort((a,b)=>T[b][6]-T[a][6]||per[b][k]-per[a][k]);
  const go=k[0]=='c'?`<p><button class="main" data-gocat="${esc(k.slice(2))}">${esc(tr('tagEx'))}</button></p>`:'';
  const back=b.closest('#help')&&TU.i>=0?`<p><button class="ghost" data-scheda="${TU.i}">${esc(tr('schedaBack'))}</button></p>`:'';openModal(tagName(k),`${back}<p class="note">${esc(tr('tagTunes',fmt(ids.length)))}</p>${go}<div class="chips">${ids.slice(0,80).map(i=>`<button class="chip${i==TU.i?' on':''}" data-open="${i}">${esc(T[i][0])} <span class="note">${esc(T[i][1])}${per[i][k]>1?' · ×'+per[i][k]:''}</span></button>`).join('')}</div>`)});

/* ===== keyboard input for progression search ===== */
const KB={on:new Set(),list:[],midi:false};
const CQ=[['maj7',[0,4,7,11]],['7',[0,4,7,10]],['m7',[0,3,7,10]],['m7b5',[0,3,6,10]],['o7',[0,3,6,9]],['mMaj7',[0,3,7,11]],['6',[0,4,7,9]],['m6',[0,3,7,9]],['7sus',[0,5,7,10]],['',[0,4,7]],['m',[0,3,7]],['o',[0,3,6]],['+',[0,4,8]],['sus',[0,5,7]],['7',[0,4,10]],['m7',[0,3,10]],['maj7',[0,4,11]],['9',[0,2,4,7,10]],['m9',[0,2,3,7,10]],['maj9',[0,2,4,7,11]],['7b9',[0,1,4,7,10]],['13',[0,4,7,9,10]]];
function kbChord(){const ns=[...KB.on].sort((a,b)=>a-b);if(ns.length<3)return null;const pcs=[...new Set(ns.map(n=>n%12))];const bass=ns[0]%12;let best=null;
  for(const r of pcs){const set=pcs.map(p=>(p-r+12)%12).sort((a,b)=>a-b).join(',');for(const[q,iv]of CQ){if(iv.slice().sort((a,b)=>a-b).join(',')==set){const sc=(r==bass?2:0)+iv.length;if(!best||sc>best.sc)best={r,q,sc}}}}
  if(!best)return null;return SP[0][best.r]+best.q+(best.r!=bass?'/'+SP[0][bass]:'')}
function kbHtml(){const keys=[];for(let n=48;n<72;n++){const bl=[1,3,6,8,10].includes(n%12);keys.push(`<button class="pk ${bl?'b':'w'}${KB.on.has(n)?' on':''}" data-pk="${n}" aria-label="${SP[0][n%12]}"></button>`)}
  const c=kbChord();return `<p class="note">${esc(tr('kbHint'))}${KB.midi?' · <b>'+esc(tr('kbMidi'))+'</b>':''}</p><div class="piano">${keys.join('')}</div>
  <div class="kbcur"><span class="kbc">${c?esc(c):`<span class="note">${esc(tr('kbNone'))}</span>`}</span><button class="main" data-kb="add"${c?'':' disabled'}>${esc(tr('kbAdd'))}</button></div>
  <div class="kblist">${KB.list.map(x=>`<b>${esc(x)}</b>`).join(' – ')||'&nbsp;'}</div>
  <div class="acts"><button class="ghost" data-kb="undo"${KB.list.length?'':' disabled'}>${esc(tr('kbUndo'))}</button><button class="ghost" data-kb="clear">${esc(tr('kbClear'))}</button><span style="flex:1"></span><button class="main" data-kb="go"${KB.list.length>=2?'':' disabled'}>${esc(tr('kbSearch'))} →</button></div>`}
function kbOpen(){openModal(tr('kbT'),'<div id="kbbox">'+kbHtml()+'</div>');kbMidi()}
const kbDraw=()=>{const b=$('kbbox');if(b)b.innerHTML=kbHtml()};
function kbNote(n,on){if(on){KB.on.add(n);chord([n],audio().currentTime+.01,1.2,false)}else KB.on.delete(n);kbDraw()}
function kbMidi(){if(KB.mi||!navigator.requestMIDIAccess)return;KB.mi=1;navigator.requestMIDIAccess().then(a=>{const h=m=>{const[st,n,v]=m.data;if((st&0xf0)==0x90&&v>0){KB.on.add(n);KB.held=(KB.held||0)+1;kbDraw()}else if((st&0xf0)==0x80||((st&0xf0)==0x90&&v==0)){KB.held=Math.max(0,(KB.held||1)-1);if(!KB.held){const c=kbChord();if(c){KB.list.push(c)}KB.on.clear()}kbDraw()}};
  a.inputs.forEach(i=>{i.onmidimessage=h;KB.midi=true});kbDraw()}).catch(()=>{})}
document.addEventListener('click',e=>{if(e.target.closest('#omni-kb')){e.preventDefault();kbOpen();return}
  const k=e.target.closest('[data-pk]');if(k){const n=+k.dataset.pk;kbNote(n,!KB.on.has(n));return}
  const a=e.target.closest('[data-kb]');if(!a)return;const w=a.dataset.kb;
  if(w=='add'){const c=kbChord();if(c){KB.list.push(c);KB.on.clear();const S=KB.list.length;kbDraw()}}
  else if(w=='undo'){KB.list.pop();kbDraw()}else if(w=='clear'){KB.list=[];KB.on.clear();kbDraw()}
  else if(w=='go'){$('help').hidden=true;$('omni').value=KB.list.join(' ');$('omni').focus();omniRun()}});

/* simple list of cadences for the catalogue page */
function catList(list,sel){let h='';for(const f of FAMS){const g=list.filter(c=>c.fam==f);if(!g.length)continue;const lk=['subV','viio7','i'].includes(f)&&!advOpen();const op=g.some(c=>c.id==sel)||(!lk&&f=='V');
  h+=`<details class="cfam${lk?' lk':''}"${op?' open':''}><summary><h4>${esc(tr('fam_'+f))} <span class="note">${g.length}</span></h4>${lk?`<span class="lkn">🔒 ${esc(tr('famLock'))}</span>`:''}</summary><div class="clst">`+
  g.map(c=>`<button class="cli${c.id==sel?' on':''}" data-cat="${esc(c.id)}"><span class="cln">${esc(c.fam=='p'||c.fam=='i'?humName(c):catName(c))}</span><span class="cls">${esc(catInC(c))}</span><span class="nscg">${esc(nsCadGS(c.lv))}</span></button>`).join('')+'</div></details>'}return h}

/* ===== surprisal: how unexpected a chord is after the previous ones (degrees in the home key) ===== */
let SPM=null,SPC=null;
function spTok(c){const d=String(c[3]).match(/^([b#]?)(VII|VI|IV|V|III|II|I)/),m=pretty(c[0]).match(/^[A-G][b#]?([^/]*)/);if(!d||!m)return null;
  const r=(RN[d[2]]+(d[1]=='b'?-1:d[1]=='#'?1:0)+12)%12;return r+':'+famQ(m[1])}
function spSeqTok(S){const out=[];S.s.forEach((c,k)=>{const t=spTok(c);if(t==null)return;const L=out[out.length-1];if(L&&L.t==t)return;out.push({t,k})});return out}
function spModel(){if(SPM)return SPM;const D=window.JC_DATA&&window.JC_DATA.spm;if(D){SPM={};for(const k in D)SPM[k]={...D[k],V:new Set(D[k].V)};return SPM}const M={M:{u1:{},b:{},u2:{},tri:{},V:new Set()},m:{u1:{},b:{},u2:{},tri:{},V:new Set()}},inc=(o,k)=>o[k]=(o[k]||0)+1;
  SONGS.forEach((S,i)=>{if(!S||!T[i])return;const md=M[T[i][4]=='m'?'m':'M'],q=spSeqTok(S);q.forEach((x,j)=>{md.V.add(x.t);if(j<1)return;const a=q[j-1].t;inc(md.u1,a);inc(md.b,a+'>'+x.t);
    if(j>=2){const a2=q[j-2].t;inc(md.u2,a2+'|'+a);inc(md.tri,a2+'|'+a+'>'+x.t)}})});SPM=M;return M}
function spBits(md,a2,a,t,o){const g=(d,k)=>Math.max(0,(md[d][k]||0)-((o&&o[d][k])||0)),V=md.V.size||1,al=.1,P2=(g('b',a+'>'+t)+al)/(g('u1',a)+al*V);if(a2==null)return-Math.log2(P2);
  const n2=g('u2',a2+'|'+a);if(!n2)return-Math.log2(P2);const lam=n2/(n2+5),P3=g('tri',a2+'|'+a+'>'+t)/n2;return-Math.log2(lam*P3+(1-lam)*P2)}
function spApply(i,S,bpb,nb,ton,mo,go){if(!SONGS||!T[i])return;const mm=T[i][4]=='m'?'m':'M',md=spModel()[mm],q=spSeqTok(S),g=$('tgrid');const pts=[];const PC=spPosC(S);
  const o={u1:{},b:{},u2:{},tri:{}},inc=(d,k)=>d[k]=(d[k]||0)+1;q.forEach((x,j)=>{if(j<1)return;const a=q[j-1].t;inc(o.u1,a);inc(o.b,a+'>'+x.t);if(j>=2){const a2=q[j-2].t;inc(o.u2,a2+'|'+a);inc(o.tri,a2+'|'+a+'>'+x.t)}});
  q.forEach((x,j)=>{const c=S.s[x.k],cell=g.querySelector(`.tc[data-s="${x.k}"]`);if(!cell)return;let v=null,tip=tr('spFirst');
    if(j>0){const bits=spBitsPos(md,mm,j>1?q[j-2].t:null,q[j-1].t,x.t,o,PC[x.k]);v=Math.min(10,Math.max(0,Math.round(bits)));const p=S.s[q[j-1].k];
      tip=tr('spTip',v,transSym(c[0],ton,mo)+' ('+c[3]+')',transSym(p[0],ton,mo)+' ('+p[3]+')',(N=>N>=1000?0:fmt(N))(Math.max(1,Math.round(Math.pow(2,bits)))))}
    cell.insertAdjacentHTML('afterbegin',`<div class="spb${v!=null&&v>=7?' hi':''}" title="${esc(tip)}"><i style="height:${v==null?0:2+v*2.2}px"></i><em>${v==null?'':v}</em></div>`);
    pts.push({x:c[1]/bpb/nb,v:v==null?0:v,k:x.k,tip})});
  SPC={pts,go};if(TU.sp)spCurveDraw()}
function monoPath(P){const n=P.length;if(n<2)return'';const m=[],t=[];for(let i=0;i<n-1;i++)m.push((P[i+1][1]-P[i][1])/((P[i+1][0]-P[i][0])||1e-6));
  t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
  for(let i=0;i<n-1;i++){if(m[i]==0){t[i]=0;t[i+1]=0;continue}const a=t[i]/m[i],b=t[i+1]/m[i],s2=a*a+b*b;if(s2>9){const r=3/Math.sqrt(s2);t[i]=r*a*m[i];t[i+1]=r*b*m[i]}}
  let d=`M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;for(let i=0;i<n-1;i++){const h=P[i+1][0]-P[i][0];d+=` C${(P[i][0]+h/3).toFixed(1)},${(P[i][1]+t[i]*h/3).toFixed(1)} ${(P[i+1][0]-h/3).toFixed(1)},${(P[i+1][1]-t[i+1]*h/3).toFixed(1)} ${P[i+1][0].toFixed(1)},${P[i+1][1].toFixed(1)}`}return d}
function spCurveDraw(){const el=$('spcurve');if(!el||!SPC)return;const W=Math.max(200,el.clientWidth||700),H=56,B=H-4,y=v=>B-v*(B-6)/10;
  const P=SPC.pts.map(p=>[p.x*W,y(p.v)]);if(P.length<2){el.innerHTML='';return}P[0][0]=0;const L=P[P.length-1];const PP=L[0]<W-.5?[...P,[W,L[1]]]:P;const line=monoPath(PP);
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;display:block" role="img" aria-label="${esc(tr('spCurve'))}"><line x1="0" y1="${B}" x2="${W}" y2="${B}" stroke="var(--line)"/><path d="${line} L${W},${B} L0,${B} Z" fill="#378ADD" fill-opacity=".15"/><path d="${line}" fill="none" stroke="#378ADD" stroke-width="2"/>${SPC.pts.map((p,j)=>p.v>=7?`<circle cx="${P[j][0].toFixed(1)}" cy="${P[j][1].toFixed(1)}" r="5" fill="#0C447C" data-spk="${p.k}" style="cursor:pointer"><title>${esc(p.tip)}</title></circle>`:'').join('')}</svg>`;
  el.onclick=e=>{const c=e.target.closest('[data-spk]');if(c)SPC.go(+c.dataset.spk)}}
addEventListener('resize',()=>{if(TU.sp&&$('spcurve')&&!$('spcurve').hidden)spCurveDraw()});

/* ===== Compose: invent a progression on a form, guided by the repertoire ===== */
const CPN=['I','bII','II','bIII','III','IV','#IV','V','bVI','VI','bVII','VII'],CPQ={maj:'maj7',min:'m7',dom:'7',hd:'m7b5',dim:'o7',aug:'+','':''};
const SHP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const CPF={aaba32:{n:8},aaba16:{n:4},blues:{},free:{}};
const cpDefBlocks=f=>f=='aaba32'||f=='aaba16'?(n=>[{lab:'A',bars:n,deg:0,mode:'M'},{lab:"A'",bars:n,deg:0,mode:'M'},{lab:'B',bars:n,deg:0,mode:'M'},{lab:"A'",bars:n,deg:0,mode:'M'}])(CPF[f].n):f=='blues'?[{lab:'Blues',bars:12,deg:0,mode:'M'}]:[{lab:'A',bars:8,deg:0,mode:'M'},{lab:'B',bars:8,deg:0,mode:'M'}];
let CP=(()=>{const d={dev:false,key:0,mode:'M',form:'aaba32',blocks:null,it:[],hist:[],sl:0,view:'fan',du:4,started:false,an:null,prep:'long'};try{return Object.assign(d,JSON.parse(store.get('jc-comp3','{}')))}catch(e){return d}})();
if(!CP.blocks)CP.blocks=cpDefBlocks(CP.form);
const cpSave=()=>store.set('jc-comp3',JSON.stringify({dev:CP.dev,segv:2,op:CP.op,first:CP.first,key:CP.key,mode:CP.mode,form:CP.form,blocks:CP.blocks,it:CP.it,sl:CP.sl,view:CP.view,du:CP.du,started:CP.started,prep:CP.prep}));
const cpSnap=()=>CP.hist.push(JSON.stringify(CP.it)),cpSorted=()=>CP.it.slice().sort((a,b)=>a.s-b.s||a.off-b.off);
const CPFIRST={M:['0:maj','2:min','4:min','5:maj','7:dom','9:min','9:dom','2:dom','10:dom','6:hd','0:dom','5:min','3:dim'],m:['0:min','2:hd','7:dom','5:min','3:maj','8:maj','10:dom','0:dom']};
const cpFirst=()=>CPFIRST[CP.mode][0];
const isAABA=()=>CP.form=='aaba32'||CP.form=='aaba16';
const bMode=b=>CP.mode;
function cpSegs(){const B=CP.blocks;if(isAABA()){const n=B[0].bars,L=n*4;return[{b:0,from:0,len:L},{b:1,from:0,len:L,mir:{src:0,upto:L-8}},{b:2,from:0,len:L},{b:3,from:0,len:L,mir:{src:1,upto:L}}]}return B.map((x,i)=>({b:i,from:0,len:x.bars*4}))}
const bStart=b=>CP.blocks.slice(0,b).reduce((s,x)=>s+x.bars*4,0),totBeats=()=>CP.blocks.reduce((s,x)=>s+x.bars*4,0);
function cpBlocks(){const S=cpSegs(),L=cpSorted(),per=CP.blocks.map(()=>null);const ov=(a,b,c,d)=>a<d&&c<b;
  const build=si=>{const sg=S[si];if(per[sg.b])return per[sg.b];const own=L.filter(x=>x.s==si);let out=own.filter(x=>x.t!=null).map(x=>({t:x.t,dur:x.dur,at:x.off,ref:x,fx:x.fx,src:'new'}));
    if(sg.mir){const srcSi=S.findIndex(g=>g.b==sg.mir.src);const base=build(srcSi);base.filter(x=>x.at<sg.mir.upto).forEach(x=>{const d=Math.min(x.dur,sg.mir.upto-x.at);if(own.some(o=>ov(x.at,x.at+d,o.off,o.off+o.dur)))return;out.push({t:x.t,dur:d,at:x.at,ref:null,fx:x.fx,src:'copy',si,off:x.at})})}
    out.sort((a,b)=>a.at-b.at);per[sg.b]=out;return out};S.forEach((g,si)=>build(si));return per}
function cpGaps(){const S=cpSegs(),P=cpBlocks(),L=cpSorted(),out=[];S.forEach((sg,si)=>{const its=P[sg.b];let cur=0;for(const x of its){if(x.at>cur)out.push({si,seg:sg,off:cur,end:x.at,next:L.find(y=>y.s==si&&y.off==x.at&&y.t!=null)||(x.src=='copy'?{t:x.t,off:x.at,s:si}:null)});cur=Math.max(cur,x.at+x.dur)}if(cur<sg.len)out.push({si,seg:sg,off:cur,end:sg.len,next:null})});return out}
function cpPos(){const G=cpGaps();if(!G.length)return{done:true};let g=null,off=null;if(CP.cur){g=G.find(x=>x.si==CP.cur.s&&CP.cur.off>=x.off&&CP.cur.off<x.end);if(g)off=CP.cur.off}if(!g){g=G[0];off=g.off}return{si:g.si,seg:g.seg,off,gap:g.end-off,next:g.next,done:false}}
function cpTimeline(){const P=cpBlocks(),out=[];P.forEach((l,b)=>(l||[]).forEach(x=>out.push({...x,b,abs:bStart(b)+x.at})));return out.sort((a,b)=>a.abs-b.abs)}

function cpSymH(t){const s=cpSym(t),m=s.match(/^([A-G][b#]?)(.*)$/);if(!m)return esc(s);const L=m[2].length;return`<span class="cs${L>4?' l2':L>2?' l1':''}">${esc(m[1])}${m[2]?`<sup>${esc(m[2])}</sup>`:''}</span>`}
function cpSym(t){const[r,f]=t.split(':'),deg=CPN[+r],pc=(CP.key+ +r)%12,sharpKey=CP.mode=='m'?[4,11,6,1,8].includes(CP.key):[7,2,9,4,11,6].includes(CP.key);
  const nm=deg[0]=='b'?SP[0][pc]:deg[0]=='#'?SHP[pc]:(sharpKey?SHP[pc]:SP[0][pc]);return nm+CPQ[f]}
const cpDeg=t=>{const[r,f]=t.split(':');return CPN[+r]+CPQ[f]};
const tRel=(t,k)=>{const[r,f]=t.split(':');return((+r-k+12)%12)+':'+f},tAbs=(t,k)=>{const[r,f]=t.split(':');return((+r+k)%12)+':'+f};
const keyLab=(d,m)=>CPN[d]+(m=='m'?'m':'');
function cpRoleT(t,n){const[r,f]=t.split(':');if(!n)return f=='dom'?'vn':'o';const[nr,nf]=n.split(':');
  if(f=='dom'){const d=(+nr-+r+12)%12;if(d==5||d==11)return'v';if(d==2)return'bd';return'vn'}
  if((f=='min'||f=='hd')&&nf=='dom'&&(+nr-+r+12)%12==5)return'ii';return'o'}
function cpOptRole(t){return t.split(':')[1]=='dom'?'v':'o'}
const distinct=l=>l.filter((x,i)=>!i||x!==l[i-1]);
function optsFor(c2,c1,k,m,p){const md=spModel()[m=='m'?'m':'M'],a=tRel(c1,k),a2=c2!=null?tRel(c2,k):null;
  const g=(d,x)=>md[d][x]||0,u1=g('u1',a),n2=a2!=null?g('u2',a2+'|'+a):0,lam=n2/(n2+5);const out=[];
  md.V.forEach(t=>{const c2c=g('b',a+'>'+t),c3=a2!=null?g('tri',a2+'|'+a+'>'+t):0;if(!c2c&&!c3)return;if(t==a)return;
    const P=(n2?lam*(c3/n2):0)+(1-(n2?lam:0))*(u1?c2c/u1:0);if(P>0)out.push({t:tAbs(t,k),P:P*spW(m,t,p),rel:t})});
  const S=out.reduce((x,o)=>x+o.P,0)||1;out.forEach(o=>o.P/=S);return out.sort((x,y)=>y.P-x.P)}
function cpFix(){CP.blocks.forEach(b=>{b.deg=0});if(isAABA()&&!CP.segv){const cut=(CP.blocks[0].bars-2)*4;CP.it.forEach(x=>{if(x.s==1)x.off+=cut});CP.segv=2}}
function cpPosC(pos,extra){if(!pos||pos.done)return null;const at=pos.seg.from+pos.off+(extra||0);const bar=Math.floor(at/4);return(bar%4)*2+(at%4?1:0)}
function cpCtx(){cpFix();const pos=cpPos();if(pos.done)return null;const cur=bStart(pos.seg.b)+pos.seg.from+pos.off;const tl=cpTimeline().filter(x=>x.abs<cur);const d=distinct(tl.map(x=>x.t));
  const blk=CP.blocks[pos.seg.b];return{pos,cur,c1:d[d.length-1],c2:d.length>1?d[d.length-2]:null,k:blk.deg,m:bMode(blk),blk}}
function cpTarget(pos){return{T:0,m:CP.mode,lab:'I'}}
function cpApproach(t,T,m){const[r,f]=t.split(':'),d=(+r-T+12)%12;return(f=='dom'&&(d==7||d==1||(d==10&&m!='m')))||((f=='min'||f=='hd')&&d==2)||(f=='dim'&&d==11)}
function spFirst(){const D=window.JC_DATA&&window.JC_DATA.spm&&window.JC_DATA.spm.first;if(D)return D;if(window.SPF)return window.SPF;const o={M:{},m:{}};SONGS.forEach((S,i)=>{if(!S||!T[i])return;const q=spSeqTok(S);if(!q.length)return;const md=o[T[i][4]=='m'?'m':'M'];md[q[0].t]=(md[q[0].t]||0)+1});window.SPF=o;return o}
function cpFirstOpts(c){const F=spFirst()[CP.mode=='m'?'m':'M']||{},tot=Object.values(F).reduce((a,b)=>a+b,0)||1;return Object.entries(F).map(([t,n])=>({t,P:n/tot})).sort((a,b)=>b.P-a.P)}
function cpOpts(){const c=cpCtx();if(c&&!c.c1&&c.pos.off==0&&c.pos.si==0){const all=cpFirstOpts(c);return cpCut(all,c,true)}if(!c||!c.c1)return{all:[],shown:[],hidden:0,c};const all=optsFor(c.c2,c.c1,c.k,c.m,cpPosC(c.pos));const rem=c.pos.gap,nt=c.pos.next,tg=nt?{T:+nt.t.split(':')[0],m:nt.t.split(':')[1]=='min'||nt.t.split(':')[1]=='hd'?'m':'M',lab:cpSym(nt.t),tk:nt.t}:cpTarget(c.pos);
  const near=rem<=8&&(tg.T!=c.k||true);all.forEach(o=>{o.ap=near&&(cpApproach(o.t,tg.T,tg.m)||(tg.tk&&o.t==tg.tk))?tg:null;o.arr=false});
  if(nt&&c.pos.gap<=CP.du){all.forEach(o=>{const f=optsFor(c.c1,o.t,c.k,c.m,null).find(x=>x.t==nt.t);o.P*=f?f.P:.002});const Z=all.reduce((a,o)=>a+o.P,0)||1;all.forEach(o=>o.P/=Z);all.sort((x,y)=>y.P-x.P)}
  return cpCut(all,c,false)}
const CP_RARE=.005;
function cpPosKey(c){return c&&c.pos?c.pos.si+':'+c.pos.off+':'+(c.c1||'')+':'+CP.du:''}
function cpCut(all,c,first){const shown=all.filter(o=>o.P>=CP_RARE||o.ap||o.arr).slice(0,24),rare=all.filter(o=>!shown.includes(o));
  if(CP.surp&&CP.surp.key==cpPosKey(c)){const o=rare.find(x=>x.t==CP.surp.t);if(o)shown.push({...o,surp:true})}else CP.surp=null;
  return{all,shown,hidden:rare.length,rare,c,first}}
function cpNotes(t){return symVoicing(cpSym(t))}
function cpPlay(items,label){play(items.map(x=>({notes:cpNotes(x.t),beats:x.dur||4,el:x.el||null})),TU.bass,label)}
function cpRec(){const q=distinct(cpTimeline().map(x=>x.t)),out=[];for(let i=0;i+1<q.length;i++){const[r1,f1]=q[i].split(':'),[r2,f2]=q[i+1].split(':'),d=(+r2-+r1+12)%12;
  if((f1=='min'||f1=='hd')&&f2=='dom'&&d==5){const n=q[i+2];if(n&&(+n.split(':')[0]-+r2+12)%12==5){out.push('II–V–I → '+CPN[+n.split(':')[0]]);i++}else out.push('II–V → '+CPN[(+r2+5)%12])}
  else if(f1=='dom'&&d==5)out.push('V7 → '+CPN[+r2]);else if(f1=='dom'&&+r1==10&&+r2==0)out.push('bVII7 → I');else if(f1=='dom'&&d==11)out.push('subV7 → '+CPN[+r2]);else if(+r1==5&&f1=='min'&&+r2==0)out.push('IVm → I')}
  return[...new Set(out)]}
function cpExamples(a2,a,t){if(!SONGS)return[];const res=[];for(let i=0;i<SONGS.length&&res.length<40;i++){const S=SONGS[i];if(!S||!T[i])continue;const q=spSeqTok(S);
  for(let j=1;j<q.length;j++){if(q[j].t==t&&q[j-1].t==a&&(a2==null||(j>1&&q[j-2].t==a2))){res.push({i,a:q[j-1].k,b:q[j].k,bar:Math.floor(S.s[q[j-1].k][1]/S.bpb+1e-6)+1,f:T[i][6]});break}}}
  return res.sort((x,y)=>y.f-x.f).slice(0,3)}
const spCol=P=>{const s=-Math.log2(P);return s<2?'#85B7EB':s<4?'#378ADD':s<6?'#185FA5':'#0C447C'};
function cpMini(o,nx){const box=$('cp-side'),W=Math.max(240,(box.clientWidth||320)-40),H=126,ox=8,oy=H/2,tx=W-112;
  const ys=k=>nx.length==1?oy:16+k*(H-32)/(nx.length-1);let h=`<svg width="${W}" height="${H}" style="display:block;overflow:visible" role="img"><title>${esc(tr('cpIf',cpSym(o.t)))}</title>`;
  nx.forEach((x,k)=>{const y=ys(k),w=Math.max(1.4,Math.sqrt(x.P*100)*1.2);h+=`<g class="cpb mini" data-cpm="${k}"><path d="M${ox+84},${oy} C${ox+140},${oy} ${tx-60},${y} ${tx},${y}" fill="none" stroke="transparent" stroke-width="18"/><path d="M${ox+84},${oy} C${ox+140},${oy} ${tx-60},${y} ${tx},${y}" fill="none" stroke="${spCol(x.P)}" stroke-width="${w}" stroke-linecap="round"/><text x="${tx-8}" y="${y-5}" text-anchor="end" class="cpp">${Math.round(x.P*100)}%</text><g class="tch r-${cpOptRole(x.t)} cpnode"><rect x="${tx}" y="${y-15}" width="108" height="30" rx="6" class="cpnr"/><text x="${tx+8}" y="${y+5}" class="cpns" style="font-size:15px">${esc(cpSym(x.t))}</text></g></g>`});
  return h+`<g class="tch r-${cpOptRole(o.t)} cpnode"><rect x="${ox}" y="${oy-15}" width="84" height="30" rx="6" class="cpnr cur"/><text x="${ox+8}" y="${oy+5}" class="cpns" style="font-size:15px">${esc(cpSym(o.t))}</text></g></svg>`}
let CPSIDE=null,CPS=[],CPR=[],CPC=null,cpHT=null;
function cpSide(o){const box=$('cp-side');if(!box)return;CPSIDE=null;if(!o){box.innerHTML=`<p class="note">${esc(tr('cpHover'))}</p>`;return}
  const c=CPC;if(!c.c1){const nx=optsFor(null,o.t,c.k,c.m,null).slice(0,3);CPSIDE={o,nx};box.innerHTML=`<h4>${esc(tr('cpIf',cpSym(o.t)))}</h4>${nx.length?cpMini(o,nx):''}`;return}const nx=optsFor(c.c1,o.t,c.k,c.m,cpPosC(c.pos,Math.min(CP.du,c.pos.seg.len-c.pos.off))).slice(0,3);CPSIDE={o,nx};const md=spModel()[c.m=='m'?'m':'M'],a=tRel(c.c1,c.k),a2=c.c2?tRel(c.c2,c.k):null,r=tRel(o.t,c.k),c3=a2!=null?(md.tri[a2+'|'+a+'>'+r]||0):0,ex=cpExamples(c3?a2:null,a,r);
  box.innerHTML=`<h4>${esc(tr('cpIf',cpSym(o.t)))}</h4>${nx.length?cpMini(o,nx):''}${ex.length?`<p class="note" style="margin:10px 0 2px">${esc(tr('cpFound'))}</p>${ex.map(e=>`<button class="linkb cpex" data-cpx="${e.i},${e.a},${e.b}">${esc(T[e.i][0])} · ${esc(tr('bar'))} ${e.bar}</button>`).join('<br>')}`:''}`}
function cpFan(sh,hidden,c,first){const W=Math.max(320,($('cp-opts').clientWidth||640)),n=sh.length+(hidden?1:0),Hh=Math.max(200,n*42),ox=70,oy=Hh/2,nx=W-150;
  let h=`<svg width="${W}" height="${Hh}" role="img" style="display:block"><title>${esc(tr('cpFan'))}</title>`;const ys=k=>n==1?oy:20+k*(Hh-40)/(n-1);
  sh.forEach((o,k)=>{const y=ys(k),w=Math.max(1.6,Math.sqrt(o.P*100)*1.6),col=spCol(o.P),pct=o.P*100>=10?Math.round(o.P*100):o.P*100<.1?'<0,1':(o.P*100).toLocaleString(LANG=='it'?'it-IT':'en-US',{maximumFractionDigits:1});
    h+=`<g class="cpb" data-cpo="${k}"><path d="M${ox+46},${oy} C${ox+160},${oy} ${nx-140},${y} ${nx},${y}" fill="none" stroke="transparent" stroke-width="22"/><path d="M${ox+46},${oy} C${ox+160},${oy} ${nx-140},${y} ${nx},${y}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>
      <text x="${nx-12}" y="${y-6}" text-anchor="end" class="cpp">${pct}%</text><g class="tch r-${cpOptRole(o.t)} cpnode" id="cpn${k}"><rect x="${nx}" y="${y-17}" width="140" height="34" rx="7" class="cpnr${o.ap||o.arr?' ap':''}"/><text x="${nx+10}" y="${y+1}" class="cpns">${esc(cpSym(o.t))}</text><text x="${nx+10}" y="${y+13}" class="cpnd">${esc(cpDeg(o.t))}${o.ap?' · → '+esc(o.ap.tk?o.ap.lab:keyLab(o.ap.T,o.ap.m)):''}</text></g></g>`});
  if(hidden){const y=ys(n-1);h+=`<g class="cpb more" data-cpmore="1"><path d="M${ox+46},${oy} C${ox+160},${oy} ${nx-140},${y} ${nx},${y}" fill="none" stroke="#B4B2A9" stroke-width="1.6" stroke-dasharray="4 5"/><text x="${nx+10}" y="${y+5}" class="cpnd" style="font-size:13px">${esc(tr('cpOthers',hidden))}</text></g>`}
  if(!first)h+=`<g class="tch r-o cpnode" id="cpcur"><rect x="${ox-30}" y="${oy-19}" width="76" height="38" rx="7" class="cpnr cur"/><text x="${ox-22}" y="${oy+1}" class="cpns">${esc(cpSym(c.c1))}</text><text x="${ox-22}" y="${oy+14}" class="cpnd">${esc(cpDeg(c.c1))}</text></g></svg>`;return h}
function cpListH(sh,hidden){return sh.map((o,k)=>`<div class="cpr" data-cpo="${k}"><button class="cppl" data-cpp="${k}" aria-label="▶">▶</button><span class="cpl tch r-${cpOptRole(o.t)}${o.ap||o.arr?' ap':''}" id="cpn${k}"><b>${esc(cpSym(o.t))}</b> <small>${esc(cpDeg(o.t))}${o.ap?' · → '+esc(o.ap.tk?o.ap.lab:keyLab(o.ap.T,o.ap.m)):''}</small></span><span class="cpbar"><i style="width:${Math.max(2,o.P*100)}%;background:${spCol(o.P)}"></i></span><span class="cppct">${o.P*100>=10?Math.round(o.P*100):o.P*100<.1?'<0,1':(o.P*100).toFixed(1)}%</span><button class="ghost" data-cpc="${k}">${esc(tr('cpChoose'))}</button></div>`).join('')+(hidden?`<p class="note">${esc(tr('cpOthers',hidden))}</p>`:'')}
function cpPlan(tl,pos){const tb=totBeats(),md=spModel();const cur=pos.done?tb:bStart(pos.seg.b)+pos.seg.from+pos.off;
  const seq=distinct(tl.map(x=>x.t));const sp={};let prev=[];tl.forEach(x=>{const d=distinct(prev);if(d.length&&d[d.length-1]!==x.t){const blk=CP.blocks[x.b];const m=md[bMode(blk)=='m'?'m':'M'];const pc=((Math.floor(x.at/4))%4)*2+(x.at%4?1:0);sp[x.abs]=Math.min(10,Math.max(0,Math.round(spBitsPos(m,bMode(blk),d.length>1?tRel(d[d.length-2],blk.deg):null,tRel(d[d.length-1],blk.deg),tRel(x.t,blk.deg),null,pc))))}prev.push(x.t)});
  return{h:`<div class="cpplan">${CP.blocks.map((b,i)=>`<span style="flex:${b.bars} 1 0;background:${['#dbe9f7','#e4e1fb','#f8e6c7','#d5f0e6'][{A:0,"A'":0,B:2,C:3,D:1,Blues:0}[b.lab]||0]}"><b>${esc(b.lab)}</b> <small>${b.bars}</small></span>`).join('')}<i class="cpcur" style="left:${cur/tb*100}%"></i></div><div id="cp-curve"></div>`,sp,tb}}
function cpCurve(tl,sp,tb){const el=$('cp-curve');if(!el)return;const W=Math.max(200,el.clientWidth||600),H=30,B=H-3;const pts=tl.filter((x,i)=>i==0||sp[x.abs]!=null).map(x=>[x.abs/tb*W,B-(sp[x.abs]||0)*(B-3)/10]);
  if(pts.length<2){el.innerHTML='';return}pts.push([tl.length?(tl[tl.length-1].abs+tl[tl.length-1].dur)/tb*W:W,pts[pts.length-1][1]]);const d=monoPath(pts),xe=pts[pts.length-1][0];
  el.innerHTML=`<svg width="${W}" height="${H}" style="display:block;overflow:visible"><path d="${d} L${xe},${B} L0,${B} Z" fill="#378ADD" fill-opacity=".15"/><path d="${d}" fill="none" stroke="#378ADD" stroke-width="2"/></svg>`}
function cpGP(at,dur,C,Cm){const u=Math.round(at/2),d=Math.max(1,Math.round(dur/2)),f=(c)=>{const r=Math.floor(u/c)+1,col=u%c+1;return[r,col,Math.min(d,c-col+1)]};const[a,b,c]=f(C),[x,y,z]=f(Cm);return`--r:${a};--c:${b};--s:${c};--rm:${x};--cm:${y};--smm:${z}`}
function cpStrip(tl,pos,sp){let h='';const S=cpSegs(),ms=true;CP.blocks.forEach((b,bi)=>{const items=tl.filter(x=>x.b==bi);const isCur=!pos.done&&pos.seg.b==bi;const segs=S.map((g,si)=>({...g,si})).filter(g=>g.b==bi);
  if(!items.length&&!isCur&&!(ms&&segs.length))return;
  const cells=[];segs.forEach(g=>{const cov=items.map(x=>[x.at,x.at+x.dur]).sort((a,c)=>a[0]-c[0]);let cur=g.from;const end=g.from+g.len;const push=(a,e)=>{let x=a;while(x<e){const nb=Math.min(e,(Math.floor(x/4)+1)*4);cells.push({at:x,dur:nb-x,si:g.si,bar:Math.floor(x/4)+1,empty:true});x=nb}};
    cov.forEach(([a,e])=>{if(a>cur)push(cur,Math.min(a,end));cur=Math.max(cur,e)});if(cur<end)push(cur,end)});
  const lastAt=items.length?Math.max(...items.map(x=>x.at+x.dur),-1):-1;const curAt=isCur?pos.seg.from+pos.off:-1;
  const all=[...items,...cells.filter(c=>ms||c.at<lastAt||c.at==curAt)].sort((a,c)=>a.at-c.at);
  const CC=Math.min(b.bars,8)*2,CM=Math.min(b.bars,4)*2;h+=`<div class="cprow"><span class="cplab">${esc(b.lab)}</span><div class="cpstrip" style="--cols:${CC};--colsm:${CM}">`;
  all.forEach(x=>{if(x.empty){const isQ=x.at==curAt;h+=ms?`<button class="cpemp${isQ?' q':''}" data-cpcell="${x.si},${x.at-S[x.si].from}" style="--d:${x.dur};${cpGP(x.at,x.dur,CC,CM)}" title="${esc(tr('cpCellT'))}"><small>${x.bar}</small>${isQ?'?':''}${isQ?`<span class="cptools cpqt"><span role="button" id="cp-ms" title="${esc(tr('cpMsT2'))}">📍 ${esc(tr('cpMsB'))}</span><span class="cpdurs">${[[2,'½'],[4,'1'],[8,'2']].map(([d,l])=>`<span role="button" data-cpdu="${d}" title="${esc(tr('cpDurT'))}" class="${CP.du==d?'on':''}">${l}</span>`).join('')}</span></span>`:''}</button>`:isQ?`<div class="cpq" style="--d:${Math.min(4,x.dur)}">?</div>`:`<div class="cpgap" style="--d:${x.dur}"></div>`;return}
    const nxt=tl[tl.indexOf(x)+1];h+=`<button class="tc cpc${x.dur<4?' nar':''}${x.src=='copy'?' cpcopy':''}${x.src=='copy'&&x.si!=null?' cpcopyed':''}${x.fx?' cpfx':''}${x.ref&&CP.sel===CP.it.indexOf(x.ref)?' cpsel':''}" ${x.ref?`data-cpk="${CP.it.indexOf(x.ref)}"`:''} style="--d:${x.dur};${cpGP(x.at,x.dur,CC,CM)}" data-abs="${x.abs}" title="${esc(cpDeg(x.t))}" data-sp="1"><div class="spb"><i style="height:${sp[x.abs]!=null?2+sp[x.abs]*2:0}px"></i><em>${sp[x.abs]!=null?sp[x.abs]:''}</em></div><div class="tch r-${cpRoleT(x.t,nxt&&nxt.t)}">${x.fx&&x.ref?`<span class="cpdel" data-cpdel="${CP.it.indexOf(x.ref)}" role="button" aria-label="×" title="×">×</span>`:''}<div class="s">${cpSymH(x.t)}</div><div class="n">${esc(cpDeg(x.t))}</div></div>${x.ref?`<span class="cptools"><span role="button" data-cped="${CP.it.indexOf(x.ref)}" title="${esc(tr('cpEdit'))}">✎</span><span role="button" data-cprm="${CP.it.indexOf(x.ref)}" title="${esc(tr('cpRm'))}">⌫</span><span role="button" data-cpp1="${CP.it.indexOf(x.ref)}" title="▶">▶</span><span class="cpdurs">${[[2,'½'],[4,'1'],[8,'2']].map(([d,l])=>`<span role="button" data-cpdur="${CP.it.indexOf(x.ref)},${d}" title="${esc(tr('cpDurT'))}" class="${x.dur==d?'on':''}">${l}</span>`).join('')}</span></span>`:x.si!=null?`<span class="cptools"><span role="button" data-cpced="${x.si},${x.off},${x.dur}" title="${esc(tr('cpEdit'))}">✎</span><span role="button" data-cpcrm="${x.si},${x.off},${x.dur}" title="${esc(tr('cpRm'))}">⌫</span></span>`:''}</button>`});
  h+='</div></div>'});return h}
function cpSetup(){const keys=[0,7,2,9,4,11,6,1,8,3,10,5],kn=k=>SP[0][k],B=CP.blocks;const degSel=(i,b)=>`<select data-bdeg="${i}" style="width:auto">${[0,2,3,4,5,7,8,9,10].map(d=>`<option value="${d}"${d==b.deg?' selected':''}>${CPN[d]}</option>`).join('')}</select><select data-bmode="${i}" style="width:auto"${b.deg==0?' disabled':''}><option value="M"${bMode(b)=='M'?' selected':''}>${esc(tr('cpMaj'))}</option><option value="m"${bMode(b)=='m'?' selected':''}>${esc(tr('cpMin'))}</option></select>`;
  const forms=[['aaba32',"AA'BA' · 32"],['aaba16',"AA'BA' · 16"],['blues','Blues · 12'],['free',tr('cpFree')]];
  let rows='';if(CP.form=='free')rows=B.map((b,i)=>`<div class="cpbl"><b>${esc(b.lab)}</b><select data-bbars="${i}" style="width:auto">${[2,4,6,8,10,12,16].map(n=>`<option value="${n}"${n==b.bars?' selected':''}>${n} ${esc(tr('cpBarsW'))}</option>`).join('')}</select>${B.length>1?`<button class="ghost" data-bdel="${i}" aria-label="×">×</button>`:''}</div>`).join('')+(B.length<4?`<button class="ghost" id="cp-badd">+ ${esc(tr('cpAddBlock'))}</button>`:'');
  return `<div class="panel cpsetup"><div class="cpforms">${forms.map(([k,l])=>`<button class="cpform${CP.form==k?' on':''}" data-cpform="${k}">${esc(l)}</button>`).join('')}</div>
   <div class="acts"><label class="note" for="cp-key">${esc(tr('cpKeyAsk'))}</label><select id="cp-key" style="width:auto">${keys.map(k=>`<option value="${k}"${k==CP.key?' selected':''}>${esc(kn(k))}</option>`).join('')}</select><select id="cp-mode" style="width:auto"><option value="M"${CP.mode=='M'?' selected':''}>${esc(tr('cpMaj'))}</option><option value="m"${CP.mode=='m'?' selected':''}>${esc(tr('cpMin'))}</option></select>
</div>
   ${rows?`<div class="cpblocks">${rows}</div>`:''}<div class="acts">${CP.setupOpen&&CP.started?`<button class="main" id="cp-apply" title="${esc(tr('cpApplyN'))}">${esc(tr('cpApply'))}</button><button class="ghost" id="cp-cancel">${esc(tr('cpCancel'))}</button>`:`<button class="main" id="cp-go">${esc(tr('cpStart'))} →</button>`}</div></div>`}
async function renderCompose(){if(!SONGS)await loadSongs();
  if(!CP.started||CP.setupOpen){$('cp-key-slot').innerHTML='';$('cp-body').innerHTML=cpSetup();cpSave();return}
  if(!CP.it.length)CP.segv=2;
  const pos=cpPos(),tl=cpTimeline(),{all,shown,hidden,rare,c,first}=cpOpts();CPS=shown;CPR=rare||[];CPC=c;if(CP.tf==null||CP.tf>=CPS.length)CP.tf=CP.surp?CPS.length-1:0;const pl=cpPlan(tl,pos);
  $('cp-key-slot').innerHTML=`<button class="ghost cpgear" id="cp-set" title="${esc(tr('cpSet'))}" aria-label="${esc(tr('cpSet'))}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8.3 5.1l1.6 1.3-1.9 3.3-2-.7a7.6 7.6 0 0 1-1.9 1.1l-.3 2.1H12h-3.8l-.3-2.1a7.6 7.6 0 0 1-1.9-1.1l-2 .7-1.9-3.3 1.6-1.3a7.8 7.8 0 0 1 0-2.4L2.1 9.6 4 6.3l2 .7a7.6 7.6 0 0 1 1.9-1.1l.3-2.1h7.6l.3 2.1a7.6 7.6 0 0 1 1.9 1.1l2-.7 1.9 3.3-1.6 1.3a7.8 7.8 0 0 1 0 2.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button><span class="note">${esc(SP[0][CP.key]+' '+(CP.mode=='m'?tr('cpMin'):tr('cpMaj'))+' · '+({aaba32:"AA'BA' 32",aaba16:"AA'BA' 16",blues:'Blues 12'}[CP.form]||tr('cpFree')))}</span>`;
  const rec=cpRec();const seg=pos.done?null:pos.seg;
  $('cp-body').innerHTML=`<div class="panel cpgiro${CP.dev?' cpdev':''}">${pl.h}${cpStrip(tl,pos,pl.sp)}
   <div class="acts cpacts"><button class="main" id="cp-play">${esc(tr('cpListen'))}</button><button id="cp-ton" title="${esc(LANG=='it'?'Ascolta l’accordo di tonica':'Hear the tonic chord')}">${esc(LANG=='it'?'Tonica':'Tonic')}</button><button id="cp-undo"${CP.hist.length?'':' disabled'}>${esc(tr('cpUndo'))}</button><button class="ghost" id="cp-reset">${esc(tr('cpReset'))}</button><button id="cp-dev" class="swb${CP.dev?' on':''}" aria-pressed="${CP.dev}" title="${esc(tr('spT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('spBtn'))}</button><span class="cpvo">${vBtns(k=>`data-cpvo="${k}"`,TU.bass)}</span><button class="ghost" id="cp-ex"${tl.length>=2?'':' disabled'}>${esc(tr('cpExS'))}</button><button class="ghost" id="cp-tomy"${tl.length>=2?'':' disabled'}>${esc(tr('cpToMy'))}</button><details class="cpexp"${tl.length>=1?'':' hidden'}><summary class="ghost">⤓ ${esc(tr('cpExp'))}</summary><div class="cpexpm"><button data-cpexp="mid">MIDI <small>.mid</small></button><button data-cpexp="xml">MusicXML <small>.musicxml</small></button><button data-cpexp="ireal">iReal Pro</button></div></details>${rec.length?`<span class="cprec">${rec.map(x=>`<span class="chip static">${esc(x)}</span>`).join('')}</span>`:''}</div></div>
   ${pos.done&&!CP.an?`<div class="panel cpdone"><b>${esc(tr('cpDone'))}</b> <button class="main" id="cp-play2">${esc(tr('cpListen'))}</button></div>`:`<div class="cpgrid${CP.an?' cpan':''}"><div class="panel"><div class="acts cpctl"${CP.an?' hidden':''}><span class="cppos">${seg?esc(CP.blocks[seg.b].lab)+' · '+esc(tr('bar'))+' '+(Math.floor((seg.from+pos.off)/4)+1)+'/'+CP.blocks[seg.b].bars:''}</span></div><div id="cp-opts"></div></div><div class="panel" id="cp-side"></div></div>`}`;
  if(!pos.done&&!CP.an&&!CP.it.length&&!CP.q1){$('cp-opts').innerHTML=`<p class="note cpq1">${esc(LANG=='it'?'Tocca il «?» nella prima battuta per scegliere il primo accordo.':'Tap the “?” in the first bar to choose the first chord.')}</p>`;$('cp-side').innerHTML=''}
  else if(!pos.done||CP.an){if(CP.an){$('cp-opts').innerHTML=cpAnPanel();$('cp-side').hidden=true}else{$('cp-opts').innerHTML=!all.length?`<p class="note">${esc(tr('cpNone'))}</p>`:cpTape(c,first);cpTapeInit()}}
  cpCurve(tl,pl.sp,pl.tb);setCtx({replay:()=>cpPlayAll(),label:tr('cpTitle')});cpSave()}
function cpPlayAll(){const tl=cpTimeline().slice().sort((a,b)=>a.abs-b.abs),seq=[];let at=0;tl.forEach(x=>{if(x.abs>at+1e-6)seq.push({notes:[],beats:x.abs-at});seq.push({notes:cpNotes(x.t),beats:x.dur||4,el:document.querySelector(`.cpc[data-abs="${x.abs}"] .tch`)});at=Math.max(at,x.abs+(x.dur||4))});play(seq,TU.bass,tr('cpTitle'))}
function cpPush(t){const pos=cpPos();if(pos.done)return null;const x={s:pos.si,off:pos.off,dur:Math.min(CP.du,pos.gap),t};const keep=[];CP.it.forEach(y=>{if(y.t==null&&y.s==x.s&&y.off<x.off+x.dur&&x.off<y.off+y.dur){if(y.off<x.off)keep.push({...y,dur:x.off-y.off});if(y.off+y.dur>x.off+x.dur)keep.push({...y,off:x.off+x.dur,dur:y.off+y.dur-(x.off+x.dur)})}else keep.push(y)});CP.it=keep;CP.it.push(x);return x}
function cpChoose(t){actMark(0);useMark('componi:accordo');stopAll();cpSnap();CP.hist=CP.hist.slice(-60);const nw=cpPush(t);CP.sl=0;CP.tf=0;CP.surp=null;if(nw){const g=cpGaps().find(x=>x.si==nw.s&&x.off==nw.off+nw.dur);CP.cur=g?{s:g.si,off:g.off}:null}renderCompose();
  const tl=cpTimeline(),x=tl.find(y=>y.ref===nw);if(x)cpPlay([{t:x.t,dur:4,el:document.querySelector(`.cpc[data-abs="${x.abs}"] .tch`)}],cpSym(t))}
function cpPrev(k){const x=CPS[k];if(!x||!CPC)return;if(true){cpPlay([{t:x.t,dur:4,el:$('cpn'+k)}],cpSym(x.t));return}cpPlay([{t:CPC.c1,dur:4,el:$('cpt-from')||$('cpcur')||document.querySelector('.cpstrip .cpc:last-of-type .tch')},{t:x.t,dur:4,el:$('cpn'+k)}],cpSym(CPC.c1)+' → '+cpSym(x.t))}
document.addEventListener('change',e=>{const t=e.target;if(t.id&&t.id.startsWith('cpa-')&&CP.an){const k=t.id.slice(4);CP.an[k]=k=='m'?t.value:+t.value;cpAnFix();renderCompose();return}if(t.id=='cp-first'){CP.first=t.value;cpPlay([{t:CP.first,dur:4}],cpSym(CP.first));cpSave();return}if(t.id=='cp-key'){CP.key=+t.value;renderCompose()}else if(t.id=='cp-mode'){CP.mode=t.value;renderCompose()}
  else if(t.dataset.bdeg!=null){const i=+t.dataset.bdeg;CP.blocks[i].deg=+t.value;if(isAABA()&&i==2){}renderCompose()}else if(t.dataset.bmode!=null){CP.blocks[+t.dataset.bmode].mode=t.value;renderCompose()}
  else if(t.dataset.bbars!=null){CP.blocks[+t.dataset.bbars].bars=+t.value;renderCompose()}});
document.addEventListener('input',e=>{if(e.target.id=='cp-sl'){CP.sl=+e.target.value;clearTimeout(cpHT);cpHT=setTimeout(renderCompose,120)}});
document.addEventListener('click',e=>{if(!e.target.closest('#v-compose'))return;const t=e.target;
  if(t.closest('#cp-ms')){const p=cpPos();if(p.done)return;CP.an={s:p.si,start:p.off,bar:Math.floor(p.off/4)+1,d:CP.an?CP.an.d:7,m:CP.an?CP.an.m:'M'};renderCompose();return}
  const ce=t.closest('[data-cpced],[data-cpcrm]');if(ce){const[si,off,dur]=(ce.dataset.cpced||ce.dataset.cpcrm).split(',').map(Number);cpSnap();CP.it.push({s:si,off,dur,t:null});if(ce.dataset.cpced){CP.cur={s:si,off};CP.du=dur}CP.sel=null;CP.an=null;renderCompose();return}
  const ed=t.closest('[data-cped]');if(ed){const x=CP.it[+ed.dataset.cped];if(!x)return;cpSnap();CP.it=CP.it.filter(y=>y!==x);CP.cur={s:x.s,off:x.off};CP.du=x.dur;CP.sel=null;CP.an=null;renderCompose();return}
  const dr=t.closest('[data-cpdur]');if(dr){const[i,d]=dr.dataset.cpdur.split(',').map(Number),x=CP.it[i];if(!x)return;const L=cpSorted().filter(y=>y.s==x.s&&y.off>x.off&&y.t!=null),lim=(L[0]?L[0].off:cpSegs()[x.s].len)-x.off;cpSnap();x.dur=Math.min(d,lim);CP.du=d;CP.sel=i;renderCompose();return}
  const du0=t.closest('.cpqt [data-cpdu]');if(du0){CP.du=+du0.dataset.cpdu;renderCompose();return}
  const rm=t.closest('[data-cprm]');if(rm){const x=CP.it[+rm.dataset.cprm];if(!x)return;cpSnap();CP.it=CP.it.filter(y=>y!==x);CP.sel=null;renderCompose();return}
  const p1=t.closest('[data-cpp1]');if(p1){const x=CP.it[+p1.dataset.cpp1];const tl=cpTimeline(),i=tl.findIndex(y=>y.ref===x);if(i<0)return;const l=tl.slice(Math.max(0,i-1),i+2);cpPlay(l.map(y=>({t:y.t,dur:y.dur,el:document.querySelector(`.cpc[data-abs="${y.abs}"] .tch`)})),cpSym(x.t));return}
  const opb=t.closest('[data-cpop]');if(opb){CP.op=opb.dataset.cpop;renderCompose();return}
  const fm=t.closest('[data-cpform]');if(fm){CP.form=fm.dataset.cpform;CP.blocks=cpDefBlocks(CP.form);renderCompose();return}
  if(t.closest('#cp-badd')){if(CP.blocks.length<4)CP.blocks.push({lab:'ABCD'[CP.blocks.length],bars:8,deg:0,mode:'M'});renderCompose();return}
  const bd=t.closest('[data-bdel]');if(bd){CP.blocks.splice(+bd.dataset.bdel,1);CP.blocks.forEach((b,i)=>b.lab='ABCD'[i]);renderCompose();return}
  if(t.closest('#cp-firstp')){cpPlay([{t:cpFirst(),dur:4}],cpSym(cpFirst()));return}
  if(t.closest('#cp-set')){CP.snap=JSON.stringify({form:CP.form,mode:CP.mode,blocks:CP.blocks,first:cpFirst()});CP.snapKey=CP.key;CP.setupOpen=true;renderCompose();return}
  if(t.closest('#cp-cancel')){const o=JSON.parse(CP.snap);Object.assign(CP,o);CP.key=CP.snapKey;CP.setupOpen=false;renderCompose();return}
  if(t.closest('#cp-apply')){const same=CP.snap==JSON.stringify({form:CP.form,mode:CP.mode,blocks:CP.blocks,first:cpFirst()});CP.setupOpen=false;if(!same){CP.it=[];CP.hist=[]}renderCompose();return}
  if(t.closest('#cp-ton')){const tt=CP.mode=='m'?'0:min':'0:maj';cpPlay([{t:tt,dur:4,el:t.closest('#cp-ton')}],cpSym(tt));return}
  if(t.closest('#cp-go')){CP.started=true;CP.segv=2;CP.it=[];CP.hist=[];CP.q1=false;CP.an=null;renderCompose();return}
  const o=t.closest('[data-cpo]');const c=t.closest('[data-cpc]'),pp=t.closest('[data-cpp]');
  if(pp){cpPrev(+pp.dataset.cpp);cpSide(CPS[+pp.dataset.cpp]);return}
  if(c){cpChoose(CPS[+c.dataset.cpc].t);return}
  if(o&&o.tagName.toLowerCase()=='g'){cpChoose(CPS[+o.dataset.cpo].t);return}
  if(o){cpPrev(+o.dataset.cpo);cpSide(CPS[+o.dataset.cpo]);return}
  const mm=t.closest('[data-cpm]');if(mm&&CPSIDE){const{o:x,nx}=CPSIDE,y=nx[+mm.dataset.cpm];stopAll();cpSnap();cpPush(x.t);cpPush(y.t);CP.sl=0;renderCompose();return}
  if(t.closest('[data-cpmore]')){CP.view='list';renderCompose();return}
  const del=t.closest('[data-cpdel]');if(del){cpSnap();const g=CP.it[+del.dataset.cpdel].fx;CP.it=CP.it.filter(x=>x.fx!==g);renderCompose();return}
  const k=t.closest('[data-cpk]');if(k){const i=+k.dataset.cpk,x=CP.it[i];if(!x)return;if(x.s==0&&x.off==0&&!x.fx){cpSnap();CP.it=CP.it.filter(y=>y!==x);CP.cur={s:0,off:0};CP.du=x.dur;CP.sel=null;CP.an=null;renderCompose();return}CP.sel=CP.sel===i?null:i;renderCompose();const e=document.querySelector(`.cpc[data-cpk="${i}"] .tch`);cpPlay([{t:x.t,dur:x.dur,el:e}],cpSym(x.t));return}
  const v=t.closest('[data-cpv]');if(v){CP.view=v.dataset.cpv;renderCompose();return}
  if(t.closest('#cp-dev')){CP.dev=!CP.dev;renderCompose();return}
  const vo=t.closest('[data-cpvo]');if(vo){TU.bass=nextV(TU.bass,vo.dataset.cpvo);showV(vo.parentElement,TU.bass);return}
  const du=t.closest('[data-cpdu]');if(du){const d=+du.dataset.cpdu;if(CP.sel!=null&&CP.it[CP.sel]){const x=CP.it[CP.sel],L=cpSorted().filter(y=>y.s==x.s&&y.off>x.off),lim=(L[0]?L[0].off:cpSegs()[x.s].len)-x.off;cpSnap();x.dur=Math.min(d,lim)}else CP.du=d;renderCompose();return}
  const x=t.closest('[data-cpx]');if(x){const[i,a,b]=x.dataset.cpx.split(',').map(Number);TU.hl=[i,a,b];openTune(i);return}
  if(t.closest('#cp-play')||t.closest('#cp-play2')){cpPlayAll();return}
  if(t.closest('#cp-undo')){if(CP.hist.length){CP.it=JSON.parse(CP.hist.pop());CP.sel=null;renderCompose()}return}
  if(t.closest('#cp-reset')){cpSnap();CP.it=[];CP.an=null;CP.cur=null;CP.sel=null;renderCompose();return}
  if(t.closest('#cp-anb')){const p=cpPos();CP.an={s:p.done?0:p.si,bar:null,d:4,m:'m'};cpAnFix();renderCompose();return}
  const cel=t.closest('[data-cpcell]');if(cel){const[si,off]=cel.dataset.cpcell.split(',').map(Number);CP.cur={s:si,off};CP.q1=true;CP.sel=null;CP.an=null;stopAll();renderCompose();return}
  const eb=t.closest('[data-cpbar]');if(eb){const[si,bar]=eb.dataset.cpbar.split(',').map(Number);CP.an={s:si,bar,d:CP.an?CP.an.d:7,m:CP.an?CP.an.m:'M'};renderCompose();const o=$('cp-opts');o&&o.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  const tg=t.closest('[data-cptg]');if(tg&&CP.an){const[d,m]=tg.dataset.cptg.split(',');CP.an.d=+d;CP.an.m=m;renderCompose();return}
  
  if(t.closest('#cp-anx')){CP.an=null;renderCompose();return}
  const pv=t.closest('[data-cpvp]');if(pv){const v=cpVariants()[+pv.dataset.cpvp];if(v)cpPlay(v.place.map(y=>({t:y.t,dur:y.dur})),v.name);return}
  const ins=t.closest('[data-cpvi]');if(ins){const v=cpVariants()[+ins.dataset.cpvi];if(!v||!v.ok)return;cpSnap();const g=Date.now()%1e9;const all=v.place.map(y=>({s:CP.an.s,off:y.off,dur:y.dur,t:y.t,fx:g}));
    const lo=all[0].off,hi=all[all.length-1].off+all[all.length-1].dur;CP.it=CP.it.filter(y=>!(y.s==CP.an.s&&y.off<hi&&y.off+y.dur>lo));CP.it.push(...all);CP.an=null;renderCompose();return}
  const pl=t.closest('[data-cpprep]');if(pl){CP.prep=pl.dataset.cpprep;renderCompose();return}
  if(t.closest('#cp-rand')){if(!CPS.length)return;let r=Math.random()*CPS.reduce((s,o)=>s+o.P,0);for(const o of CPS){r-=o.P;if(r<=0){cpChoose(o.t);return}}cpChoose(CPS[0].t);return}
  if(t.closest('#cp-tomy')){myFromCompose();return}
  if(t.closest('#cp-ex')){const l=distinct(cpTimeline().map(x=>x.t)).slice(-6).map(cpSym);$('omni').value=l.join(' ');$('omni').focus();omniRun();return}});
document.addEventListener('mouseover',e=>{const o=e.target.closest&&e.target.closest('#cp-opts [data-cpo]');if(!o||o.dataset.hov)return;
  document.querySelectorAll('#cp-opts [data-hov]').forEach(x=>{delete x.dataset.hov;x.classList.remove('hov')});o.dataset.hov=1;o.classList.add('hov');cpSide(CPS[+o.dataset.cpo]);
  clearTimeout(cpHT)});
document.addEventListener('mouseout',e=>{const o=e.target.closest&&e.target.closest('#cp-opts [data-cpo]');if(o&&!o.contains(e.relatedTarget)){delete o.dataset.hov;o.classList.remove('hov');clearTimeout(cpHT)}});
let cpW=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-cpW)<40)return;cpW=innerWidth;if($('v-compose')&&!$('v-compose').hidden){clearTimeout(cpHT);cpHT=setTimeout(renderCompose,200)}});
/* --- anchors: set a target chord at a bar, choose a cadence variant that leads to it --- */
const ANT=[2,3,4,5,7,8,9,10,0];
function cpAnFix(){if(!CP.an)return;const S=cpSegs(),a=CP.an;if(!S[a.s])a.s=0;const sg=S[a.s],b0=Math.floor(sg.from/4)+1,b1=Math.floor((sg.from+sg.len)/4);if(a.bar==null||a.bar<b0||a.bar>b1)a.bar=Math.min(b1,Math.max(b0,isAABA()&&a.s==0?4:b0+1))}
const VARS=[['V',m=>[[7,'dom']]],['IIV',m=>[[2,m=='m'?'hd':'min'],[7,'dom']]],['subV',m=>[[1,'dom']]],['IIsubV',m=>[[2,m=='m'?'hd':'min'],[1,'dom']]],['VV',m=>[[2,'dom'],[7,'dom']]],['dim',m=>[[11,'dim']]],['bd',m=>m=='m'?null:[[5,'min'],[10,'dom']]],['plag',m=>[[5,m=='m'?'min':'maj']]]];
function cpVarCounts(){const D=window.JC_DATA&&window.JC_DATA.spm&&window.JC_DATA.spm.vc;if(D)return D;if(window.CPVC)return window.CPVC;const out={M:{},m:{}};
  SONGS.forEach((S,i)=>{if(!S||!T[i])return;const md=out[T[i][4]=='m'?'m':'M'],q=distinct(spSeqTok(S).map(x=>x.t)),fm=t=>t.split(':')[1];
    for(let j=1;j<q.length;j++){const[r,f]=q[j].split(':');const tm=f=='min'||f=='hd'?'m':(f=='maj'||f==''||f=='dom')?'M':null;if(!tm)continue;const key=r+':'+tm;
      let best=null;VARS.forEach(([id,fn])=>{const p=fn(tm);if(!p||j<p.length)return;if(p.every(([dr,ff],z)=>{const x=q[j-p.length+z];return x==((+r+dr)%12)+':'+ff})&&(!best||p.length>best[1]))best=[id,p.length]});if(best){const o=md[key]||(md[key]={});o[best[0]]=(o[best[0]]||0)+1}}});
  window.CPVC=out;return out}
function cpVariants(){const a=CP.an,S=cpSegs(),sg=S[a.s],tm=a.m,tt=a.d+':'+(tm=='m'?'min':'maj');const vc=(cpVarCounts()[CP.mode]||{})[a.d+':'+tm]||{};
  const tot=VARS.reduce((s,[id])=>s+(vc[id]||0),0);const nm={V:'V7',IIV:'II–V',subV:'subV7',IIsubV:'II–subV7',VV:'V7/V – V7',dim:'VIIo7',bd:'IVm7 – bVII7',plag:tm=='m'?'IVm':'IV'};
  return VARS.map(([id,fn])=>{const p=fn(tm);if(!p)return null;const n=p.length,ch=CP.du||4,start=a.start!=null?a.start:(a.bar-1)*4-ch*n,tOff=start+ch*n;
    const place=p.map(([dr,ff],z)=>({t:((a.d+dr)%12)+':'+ff,off:start+z*ch,dur:ch}));place.push({t:tt,off:tOff,dur:Math.max(1,Math.min(4,sg.len-tOff))});
    const ok=start>=0&&tOff<sg.len;return{id,name:nm[id]+' → '+keyLab(a.d,tm),place,ok,pct:tot?(vc[id]||0)/tot:null}}).filter(Boolean).sort((x,y)=>(y.pct||0)-(x.pct||0))}
function cpAnPanel(){const a=CP.an,S=cpSegs(),sg=S[a.s],blk=CP.blocks[sg.b];const V=cpVariants();
  const chips=(m,ds)=>ds.map(d=>`<button class="chip${a.d==d&&a.m==m?' on':''}" data-cptg="${d},${m}">${esc(keyLab(d,m))} <span class="note">${esc(cpSym(d+':'+(m=='m'?'min':'maj')))}</span></button>`).join('');
  let h=`<div class="acts cpanf"><b>${esc(blk.lab)} · ${esc(tr('bar'))} ${a.start!=null?Math.floor(a.start/4)+1+(a.start%4?'½':''):a.bar}</b><span class="note">${esc(tr('cpArea'))}</span><span style="flex:1"></span><button class="ghost" id="cp-anx">${esc(tr('cpCancel'))}</button></div>
   <div class="chips cptg">${chips('M',[0,2,3,4,5,7,8,9,10])}</div><div class="chips cptg">${chips('m',[0,2,4,5,7,9])}</div><div class="cpvars">`;
  V.forEach((v,k)=>{h+=`<div class="cpvar${v.ok?'':' off'}"><button class="cppl" data-cpvp="${k}" aria-label="▶">▶</button><span class="cpvn">${v.place.map((y,z)=>`<span class="tch r-${z<v.place.length-1?cpRoleT(y.t,v.place[z+1].t):'o'}">${cpSymH(y.t)}</span>`).join('<i>→</i>')}<small><b>${esc(v.name)}</b><span class="cppm">${v.pct!=null?' · '+Math.round(v.pct*100)+'%':''}</span> — ${esc(tr('cpVD')[v.id])}</small></span><span class="cpbar"><i style="width:${v.pct!=null?Math.max(2,v.pct*100):0}%;background:#378ADD"></i></span><span class="cppct">${v.pct!=null?Math.round(v.pct*100)+'%':'—'}</span><button class="main" data-cpvi="${k}"${v.ok?'':' disabled'}>${esc(tr('cpIns'))}</button></div>`});
  return h+'</div>'}

/* ===== position in the phrase: how likely a chord is at bar 1–4 of a 4-bar cycle, downbeat or mid-bar ===== */
let METPOS=store.get('jc-metpos','1')=='1',SPW=null;
function spMet(){if(SPW)return SPW;const D=window.JC_DATA&&window.JC_DATA.spm&&window.JC_DATA.spm.met;if(D){SPW=D;return SPW}
  const W={M:{n:{},c:{},N:[0,0,0,0,0,0,0,0]},m:{n:{},c:{},N:[0,0,0,0,0,0,0,0]}};
  SONGS.forEach((S,i)=>{if(!S||!T[i])return;const md=W[T[i][4]=='m'?'m':'M'],pc=spPosC(S);S.s.forEach((c,k)=>{const t=spTok(c);if(t==null)return;const p=pc[k];md.N[p]++;md.n[t]=(md.n[t]||0)+1;const r=md.c[t]||(md.c[t]=[0,0,0,0,0,0,0,0]);r[p]++})});
  const out={};for(const m in W){const w=W[m],tot=w.N.reduce((a,b)=>a+b,0),o={};for(const t in w.c){const n=w.n[t],a=2;o[t]=w.c[t].map((x,p)=>{const r=((x+a*w.N[p]/tot*8/8)/(n+a))/(w.N[p]/tot||1);return Math.round(Math.min(4,Math.max(.15,r))*1000)/1000})}out[m]=o}SPW=out;return out}
function spPosC(S){let sec=null,st=0;return S.s.map(c=>{const bar=Math.floor(c[1]/S.bpb+1e-6);if(c[12]!==sec){sec=c[12];st=bar}const mid=Math.abs(c[1]-bar*S.bpb)>1e-6?1:0;return((bar-st)%4+4)%4*2+mid})}
const spW=(m,t,p)=>{if(!METPOS||p==null)return 1;const w=spMet()[m=='m'?'m':'M'][t];return w?w[p]:1};
function spBitsPos(md,m,a2,a,t,o,p){if(!METPOS||p==null)return spBits(md,a2,a,t,o);let Z=0,mine=0;md.V.forEach(x=>{const q=Math.pow(2,-spBits(md,a2,a,x,o))*spW(m,x,p);Z+=q;if(x==t)mine=q});if(!mine){mine=Math.pow(2,-spBits(md,a2,a,t,o))*spW(m,t,p);Z+=mine}return-Math.log2(mine/Z)}

/* ===== activity log, dashboard, save / load progress ===== */
const dKey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function actMark(k){if(k)useMark('quiz:risposta');const A=jget('jc-act',{}),d=dKey(Date.now()),r=A[d]||(A[d]=[0,0,0]);r[k]++;store.set('jc-act',JSON.stringify(A))}
function actStats(){const A=jget('jc-act',{}),now=Date.now();const act=i=>{const r=A[dKey(now-i*DAY)];return r&&(r[0]||r[1]||r[2])};let streak=0,i0=act(0)?0:1;while(i0<500&&act(i0)){streak++;i0++}
  let wk=0,ok=0,n=0;for(let i=0;i<7;i++){const r=A[dKey(now-i*DAY)];if(r)wk+=r[1]+r[2]}for(let i=0;i<30;i++){const r=A[dKey(now-i*DAY)];if(r){ok+=r[2];n+=r[1]+r[2]}}
  const weeks=[];for(let w=7;w>=0;w--){let a=0,b=0;for(let i=0;i<7;i++){const r=A[dKey(now-(w*7+i)*DAY)];if(r){a+=r[2];b+=r[1]+r[2]}}weeks.push([a,b])}return{streak,wk,n30:n,acc:n?Math.round(ok/n*100):null,weeks,any:Object.keys(A).length>0}}
function homeStats(){const S=actStats(),el=$('h-stats');const fresh=!S.any&&!SEEN.length&&!CO.done.size;if(fresh){el.hidden=true;el.innerHTML='';return S}el.hidden=false;
  const cs=mapCats(),ok=cs.filter(c=>stOf(c)==3).length,p=cs.length?ok/cs.length:0,R0=17,C0=2*Math.PI*R0;
  let C=null;try{C=JSON.parse(store.get('jc-comp3','null'))}catch(e){}const cur=C&&C.started&&C.it&&C.it.filter(x=>x.t).length>1,my=myAll(),nC=my.length+(cur?1:0);
  const lastMy=[...my].sort((a,b)=>(b.upd||0)-(a.upd||0))[0];
  const ic=id=>{const b=$(id).querySelector('svg');return b?b.outerHTML:''};
  let cps=[];if(cur){cps=C.it.filter(x=>x.t).sort((a,b)=>a.s-b.s||a.off-b.off).map(x=>x.t);cps=cps.filter((t,k)=>!k||t!=cps[k-1]).slice(0,6)}
  const arrow='<span class="hpgo" aria-hidden="true">→</span>';
  el.innerHTML=`<span class="hover">${esc(tr('hProg'))}</span><div class="hpg">
   <a class="hpc a-tr" href="#learn" data-hpfree="1"><span class="hpt"><i class="hpi">${ic('nav-learn')}</i>${esc(tr('dTrain'))}</span><span class="hpm"><b>${ok}<small> / ${cs.length}</small></b><small>${esc(tr('hCadOk'))}</small><svg class="hpring" viewBox="0 0 44 44" width="52" height="52" aria-hidden="true"><circle cx="22" cy="22" r="${R0}" fill="none" stroke="var(--line)" stroke-width="5"${ok?'':' stroke-dasharray="3 4"'}/>${ok?`<circle cx="22" cy="22" r="${R0}" fill="none" stroke="var(--ac)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(p*C0).toFixed(1)} ${C0.toFixed(1)}" transform="rotate(-90 22 22)"/>`:''}</svg></span><span class="hpx">${S.acc==null?esc(tr('hFirstQ')):esc(tr('hAcc30',S.acc,S.n30))}</span>${arrow}</a>
   <a class="hpc a-an" href="#tunes"><span class="hpt"><i class="hpi">${ic('nav-tunes')}</i>${esc(tr('dAnalyse'))}</span><span class="hpm"><b>${SEEN.length}</b><small>${esc(tr('hTunesN',SEEN.length))}</small></span><span class="hpx">${SEEN.length?SEEN.slice(0,3).filter(i=>T[i]).map(i=>`<span class="hpchip">${esc(T[i][0])}</span>`).join(''):esc(tr('hNoneYet'))}</span>${arrow}</a>
   <a class="hpc a-co" href="#compose"><span class="hpt"><i class="hpi">${ic('nav-compose')}</i>${esc(tr('dCompose'))}</span><span class="hpm"><b>${nC}</b><small>${esc(tr('hCompsN',nC))}</small></span><span class="hpx">${cps.length?cps.map(t=>`<span class="hpchip sym">${esc(cpSym(t))}</span>`).join(''):lastMy?esc(tr('hLast'))+' '+esc(lastMy.title||'—'):esc(tr('hNoneYet'))}</span>${arrow}</a></div>`;
  el.onclick=e=>{const a=e.target.closest('[data-hpfree]');if(a){CO.mode='free';store.set('jc-lmode','free')}};return S}
function homeTrend(S){const el=$('h-trend'),W=S.weeks,has=W.some(w=>w[1]);let h=`<h3 class="hh">${esc(tr('hTrend'))}</h3><p class="hsub">${esc(tr('hTrendN'))}</p>`;
  if(!has){el.innerHTML=h+`<p class="note">${esc(tr('hNoTrend'))}</p>`;return}const w=320,H=120,bw=w/8;
  h+=`<div class="htr"><svg viewBox="0 0 ${w} ${H+18}" role="img" aria-label="${esc(tr('hTrendN'))}">${[25,50,75].map(y=>`<line x1="0" x2="${w}" y1="${H-y/100*H}" y2="${H-y/100*H}" stroke="var(--line)"/>`).join('')}${W.map(([a,b],i)=>{const p=b?a/b:0,x=i*bw+6,hh=Math.max(b?3:0,p*H);return`<rect x="${x}" y="${H-hh}" width="${bw-12}" height="${hh}" rx="3" fill="${i==7?'#185FA5':'#85B7EB'}"><title>${b?Math.round(p*100)+'% · '+b:'—'}</title></rect>${b?`<text x="${x+(bw-12)/2}" y="${H-hh-4}" text-anchor="middle" font-size="10" fill="var(--mute)">${Math.round(p*100)}</text>`:''}`}).join('')}<text x="${w-2}" y="${H+14}" text-anchor="end" font-size="10" fill="var(--mute)">${LANG=='it'?'questa sett.':'this week'}</text><text x="2" y="${H+14}" font-size="10" fill="var(--mute)">${LANG=='it'?'8 sett. fa':'8 weeks ago'}</text></svg></div>`;el.innerHTML=h}
function homeRecent(){const el=$('h-recent'),items=[];let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}
  if(L&&L.t=='lesson'&&COURSE[L.L]){const ls=lessonsOf(L.L);const id=(ls[L.les]||ls[0]||[])[0];if(id)items.push({ic:'①',t:lessonTxt(id)[0],s:tr('hLessT')+' · '+LV()[L.L],go:'learn'})}
  try{const C=JSON.parse(store.get('jc-comp3','null'));if(C&&C.started&&C.it&&C.it.filter(x=>x.t).length>1)items.push({ic:'✎',t:tr('hCompT'),s:tr('hCompN',C.it.filter(x=>x.t).length),go:'compose'})}catch(e){}
  SEEN.slice(0,4).forEach(i=>{if(T[i])items.push({ic:'♪',t:T[i][0],s:tr('hTuneT')+' · '+T[i][1],go:'tune-'+i})});
  let h=`<h3 class="hh">${esc(tr('hRecent'))}</h3>`;h+=items.length?`<ul class="hrl">${items.slice(0,5).map(x=>`<li data-go="${esc(x.go)}" tabindex="0"><span class="ic">${x.ic}</span><span class="tx"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="chev" aria-hidden="true">›</span></li>`).join('')}</ul>`:`<p class="note">${esc(tr('hNoRecent'))}</p>`;
  
  el.innerHTML=h;el.onclick=e=>{const b=e.target.closest('[data-go]');if(b)location.hash=b.dataset.go}}
function homeDash(){const S=homeStats();homeRecent();try{homeRec()}catch(e){}homeTrend(S);const fresh=!S.any&&!SEEN.length&&!CO.done.size;$('h-doors').hidden=!fresh;$('h-trend').hidden=!S.weeks.some(w=>w[1])}
function progExport(){const o={app:'eardegree',v:1,date:new Date().toISOString(),data:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('jc-'))o.data[k]=localStorage.getItem(k)}
  const fn='harmony-atlas-progressi-'+dKey(Date.now())+'.json',txt=JSON.stringify(o);
  if(window.claude&&window.claude.use){window.claude.use('downloads').then(d=>{if(!d)return alertToast('—');return d.save({filename:fn,data:txt})}).catch(()=>{});return}
  const b=new Blob([txt],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function progImport(f){const rd=new FileReader();rd.onload=()=>{try{const o=JSON.parse(rd.result);if(!o||!['earmonia','earmonic','eardegree'].includes(o.app)||!o.data)throw 0;Object.entries(o.data).forEach(([k,v])=>{if(k.startsWith('jc-'))localStorage.setItem(k,v)});alertToast(tr('setLoaded'));setTimeout(()=>location.reload(),700)}catch(e){alertToast(tr('setBad'))}};rd.readAsText(f)}
function alertToast(m){const t=$('toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2500)}
document.addEventListener('click',e=>{if(e.target.closest('#set-save'))progExport();else if(e.target.closest('#set-load'))$('set-file').click()});
document.addEventListener('change',e=>{if(e.target.id=='set-file'&&e.target.files[0])progImport(e.target.files[0])});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}

/* ===== My progressions: write, analyse, listen, send for confirmation ===== */
const MYSECS=['Intro','Verse','Pre-Chorus','Chorus','Bridge','Solo','Interlude','Outro','Tag','A','B','C','D'];
const myAll=()=>jget('jc-my',[]),mySave=l=>store.set('jc-my',JSON.stringify(l)),myGet=id=>myAll().find(x=>x.id==id);
function myPut(x){const l=myAll(),i=l.findIndex(y=>y.id==x.id);x.upd=Date.now();if(i<0)l.unshift(x);else l[i]=x;mySave(l)}
function myNorm(c){return c.replace(/ø7?/g,'m7b5').replace(/°7?/g,'o7').replace(/^([A-G][b#]?)-(?=7|$|6|9)/,'$1m').replace(/min(?!or)/,'m').replace(/(Maj|M|Δ|ma)(?=7|9|13)/,'maj').replace(/^([A-G][b#]?)(Maj|M|Δ)$/,'$1maj7').replace(/dim7/,'o7').replace(/dim/,'o').replace(/aug/,'+').replace(/sus4/,'sus').replace(/[()]/g,'')}
function myOkSym(c){const m=c.match(/^[A-G][b#]?([^/]*)(\/[A-G][b#]?)?$/);if(!m||!/^(?:(?:m|maj|mMaj)?(?:6|69|7|9|11|13)?|o7?|\+7?|m7b5|5)(?:(?:b|#)(?:5|9|11|13))*(?:alt|sus[24]?|add[29])?$/.test(m[1]))return false;try{const v=symVoicing(c);return Array.isArray(v)&&v.length>=2&&v.every(n=>isFinite(n))}catch(e){return false}}
function myParse(text,bpb){const bars=[];let bad=0;String(text||'').replace(/\n/g,'|').split('|').forEach(raw=>{const tk=raw.trim().split(/\s+/).filter(Boolean);if(!tk.length)return;
  if(tk.length==1&&tk[0]=='%'){if(bars.length)bars.push(bars[bars.length-1].map(x=>({...x})));return}const dots=tk.includes('.');const ch=[];
  tk.forEach(t=>{if(t=='.'){if(ch.length)ch[ch.length-1].beats++;return}if(t=='%'){const p=bars[bars.length-1];if(p)p.forEach(x=>ch.push({...x}));return}const sym=myNorm(t),ok=myOkSym(sym);if(!ok)bad++;ch.push({sym,ok,beats:1})});
  if(!ch.length)return;if(!dots){const b=bpb/ch.length;ch.forEach(x=>x.beats=b)}bars.push(ch)});return{bars,bad}}
function myTok(sym,key){const m=pretty(sym).match(/^([A-G][b#]?)([^/]*)/);if(!m)return null;return((pcOf(m[1])-key+12)%12)+':'+famQ(m[2])}
function myAnal(x){const bpb=x.meter||4;const secs=(x.secs||[]).map(s=>({lab:s.lab,...myParse(s.text,bpb)}));const flat=[];secs.forEach(s=>s.bars.forEach(b=>b.forEach(c=>{if(c.ok)flat.push(c)})));flat.forEach((c,i)=>{c.tok=myTok(c.sym,x.key);const n=flat[i+1];c.role=c.tok?cpRoleT(c.tok,n&&n.tok):'o';c.deg=c.tok?CPN[+c.tok.split(':')[0]]+(c.sym.match(/^[A-G][b#]?([^/]*)/)||['',''])[1]:''});return{secs,flat,bad:secs.reduce((a,s)=>a+s.bad,0)}}
const mySymH=c=>{const m=c.match(/^([A-G][b#]?)(.*)$/);return m?`<span class="cs">${esc(m[1])}${m[2]?`<sup>${esc(m[2])}</sup>`:''}</span>`:esc(c)};
function myListHtml(){const L=myAll();let h=`<div class="mylist"><button class="main" id="my-new">＋ ${esc(tr('myNew'))}</button>`;
  if(!L.length)return h+`<p class="note">${esc(tr('myEmpty'))}</p></div>`;
  return h+`<div class="chips" style="margin-top:12px">${L.map(x=>`<button class="chip" data-mine="${esc(x.id)}">${esc(x.title||'—')}${x.artist?` <span class="note">· ${esc(x.artist)}</span>`:''} <span class="mystat ${x.status=='sent'?'sent':''}">${esc(x.status=='sent'?tr('mySent'):tr('myDraft'))}</span></button>`).join('')}</div></div>`}
function myEditor(id){let x=myGet(id);if(!x){x={id,title:'',artist:'',key:0,mode:'M',meter:4,secs:[{lab:'Verse',text:''}],status:'draft'};myPut(x)}
  const A=myAnal(x),keys=[0,7,2,9,4,11,6,1,8,3,10,5];
  const prev=s=>`<div class="mybars">${s.bars.map(b=>`<div class="mybar">${b.map(c=>`<span class="tch r-${c.ok?c.role||'o':'o'}${c.ok?'':' mybad'}" style="flex:${c.beats} 1 0"><span class="s">${mySymH(c.sym)}</span><span class="n">${esc(c.deg||'')}</span></span>`).join('')}</div>`).join('')}</div>`;
  $('t-body').innerHTML=`<div class="panel myed"><div class="acts" style="margin-bottom:10px"><button class="ghost" data-mylist="1">${esc(tr('myBack'))}</button><span class="mystat ${x.status=='sent'?'sent':''}">${esc(x.status=='sent'?tr('mySent'):tr('myDraft'))}</span><span style="flex:1"></span><button class="ghost" id="my-del">${esc(tr('myDel'))}</button></div>
   <div class="myhd"><input id="my-title" placeholder="${esc(tr('myTitle'))}" value="${esc(x.title)}"><input id="my-artist" placeholder="${esc(tr('myArtist'))}" value="${esc(x.artist)}">
   <select id="my-key" style="width:auto" aria-label="${esc(tr('myKey'))}">${keys.map(k=>`<option value="${k}"${k==x.key?' selected':''}>${esc(SP[0][k])}</option>`).join('')}</select><select id="my-mode" style="width:auto"><option value="M"${x.mode!='m'?' selected':''}>${esc(tr('cpMaj'))}</option><option value="m"${x.mode=='m'?' selected':''}>${esc(tr('cpMin'))}</option></select>
   <select id="my-meter" style="width:auto" aria-label="${esc(tr('myMeter'))}">${[4,3].map(m=>`<option value="${m}"${m==x.meter?' selected':''}>${m}/4</option>`).join('')}</select>
   <button class="q" data-myhelp="1" aria-label="?">?</button></div>
   ${A.secs.map((s,i)=>`<div class="mysec"><div class="acts"><select data-mylab="${i}" style="width:auto">${MYSECS.map(l=>`<option${l==s.lab?' selected':''}>${l}</option>`).join('')}</select>${s.bad?`<span class="mybadn">${esc(tr('myBad',s.bad))}</span>`:''}<span style="flex:1"></span><button class="ghost" data-mysecplay="${i}" aria-label="▶">▶</button><button class="ghost" data-mysecdel="${i}" aria-label="×">×</button></div>
     <textarea data-mytext="${i}" rows="2" spellcheck="false" placeholder="${esc(tr('mySecPh'))}">${esc(x.secs[i].text)}</textarea>${prev(s)}</div>`).join('')}
   <div class="acts" style="margin-top:10px"><button class="ghost" id="my-addsec">${esc(tr('myAddSec'))}</button><span style="flex:1"></span><button id="my-play">${esc(tr('myListen'))}</button><button class="main" id="my-send">${esc(tr('mySend'))}</button></div></div>`;
  setCtx({replay:()=>myPlay(id),label:x.title||tr('repMy')})}
function myPlay(id,si){const x=myGet(id);if(!x)return;const A=myAnal(x);const it=[];A.secs.forEach((s,i)=>{if(si!=null&&i!=si)return;s.bars.forEach(b=>b.forEach(c=>{if(c.ok)it.push({notes:symVoicing(c.sym),beats:c.beats})}))});if(it.length)play(it,TU.bass,x.title||tr('repMy'))}
let myT=null;
function myUpd(f){const x=myGet(TU.my);if(!x)return;f(x);myPut(x)}
function mySendForm(){const x=myGet(TU.my);if(!x)return;const ord=(x.secs||[]).map(s=>s.lab).join(' ');
  openModal(tr('myUpT'),`<p class="note">${esc(tr('myUpP'))}</p><form id="my-form" class="myform"><label>${esc(tr('myTitle'))} *<input name="title" value="${esc(x.title)}" required></label><label>${esc(tr('myArtist'))}<input name="artist" value="${esc(x.artist)}"></label>
   <div class="myrow"><label>${esc(tr('myYear'))}<input name="year" inputmode="numeric" maxlength="4"></label><label>${esc(tr('myGenre'))}<select name="genre"><option value="jazz">Jazz</option><option value="pop">${esc(tr('repPop'))}</option><option value="ita">${esc(tr('repIta'))}</option></select></label></div>
   <label>${esc(tr('myOrder'))}<input name="order" value="${esc(ord)}"></label><label>${esc(tr('myYt'))}<input name="yt" type="url" placeholder="https://www.youtube.com/watch?v=…&t=30"></label><label>${esc(tr('mySrc'))}<input name="src" type="url"></label>
   <label>${esc(tr('myHow'))}<select name="how"><option value="ear">${esc(tr('myHow1'))}</option><option value="score">${esc(tr('myHow2'))}</option><option value="web">${esc(tr('myHow3'))}</option></select></label><label>${esc(tr('myName'))}<input name="name" maxlength="60"></label><label>${esc(tr('myNote'))}<textarea name="note" rows="2" maxlength="500"></textarea></label>
   <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><label class="mychk"><input type="checkbox" name="ok"> ${esc(tr('myOk'))} *</label><p class="mybadn" id="my-err" hidden></p><div class="acts"><button class="main" type="submit">${esc(tr('mySendB'))}</button></div></form>`);
  $('my-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),g=k=>String(f.get(k)||'').trim();const A=myAnal(x);
    if(!g('title')||!A.flat.length||!f.get('ok')){const er=$('my-err');er.textContent=tr('myMiss');er.hidden=false;return}if(g('website'))return;
    const day=dKey(Date.now()),cnt=jget('jc-mysent',{});if((cnt[day]||0)>=5){const er=$('my-err');er.textContent=tr('myLimit');er.hidden=false;return}
    const payload={type:'submission',title:g('title').slice(0,120),artist:g('artist').slice(0,120),year:g('year').slice(0,4),genre:g('genre'),key:SP[0][x.key]+(x.mode=='m'?'m':''),meter:x.meter+'/4',order:g('order').slice(0,300),
      sections:(x.secs||[]).map(s=>'['+s.lab+']\n'+s.text).join('\n\n').slice(0,6000),yt:g('yt').slice(0,300),src:g('src').slice(0,300),how:g('how'),name:g('name').slice(0,60),note:g('note').slice(0,500),lang:LANG};
    const url=window.JC_FEEDBACK_URL;let demo=!url||window.JC_DEMO;if(!demo){try{fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).catch(()=>{})}catch(err){}}
    cnt[day]=(cnt[day]||0)+1;store.set('jc-mysent',JSON.stringify(cnt));myUpd(y=>{y.title=payload.title;y.artist=payload.artist;y.status='sent';y.sentAt=Date.now();y.meta={year:payload.year,genre:payload.genre,order:payload.order,yt:payload.yt,src:payload.src,how:payload.how,name:payload.name}});
    $('help').hidden=true;alertToast(demo?tr('myDemoT'):tr('mySentT'));myEditor(TU.my)}}
function myFromCompose(){const tl=cpTimeline(),secs=[];CP.blocks.forEach((b,bi)=>{const its=tl.filter(x=>x.b==bi);if(!its.length)return;const bars=[];for(let k=0;k<b.bars;k++){const inb=its.filter(x=>Math.floor(x.at/4)==k);if(inb.length)bars.push(inb.map(x=>cpSym(x.t)).join(' '));else bars.push(bars.length?'%':'')}
  secs.push({lab:MYSECS.includes(b.lab)?b.lab:(b.lab=="A'"?'A':b.lab=='Blues'?'A':b.lab),text:bars.filter((x,i)=>x||i).join(' | ')})});
  const id='m'+Date.now().toString(36);myPut({id,title:tr('myFromCp'),artist:'',key:CP.key,mode:CP.mode,meter:4,secs,status:'draft'});location.hash='mine-'+id}
document.addEventListener('click',e=>{const t=e.target;
  if(t.closest('#my-new')){const id='m'+Date.now().toString(36);myPut({id,title:'',artist:'',key:0,mode:'M',meter:4,secs:[{lab:'Verse',text:''}],status:'draft'});location.hash='mine-'+id;return}
  const mi=t.closest('[data-mine]');if(mi){location.hash='mine-'+mi.dataset.mine;return}
  if(!TU.my||!t.closest('#t-body'))return;
  if(t.closest('[data-mylist]')){TL.rep='my';location.hash='tunes';return}
  if(t.closest('[data-myhelp]')){openModal(tr('repMy'),'<p>'+esc(tr('myFmt'))+'</p>');return}
  if(t.closest('#my-addsec')){myUpd(x=>x.secs.push({lab:x.secs.length?'Chorus':'Verse',text:''}));myEditor(TU.my);return}
  const sd=t.closest('[data-mysecdel]');if(sd){myUpd(x=>x.secs.splice(+sd.dataset.mysecdel,1));myEditor(TU.my);return}
  const sp=t.closest('[data-mysecplay]');if(sp){myPlay(TU.my,+sp.dataset.mysecplay);return}
  if(t.closest('#my-play')){myPlay(TU.my);return}
  if(t.closest('#my-send')){mySendForm();return}
  if(t.closest('#my-del')){if(confirm(tr('myDelQ'))){mySave(myAll().filter(x=>x.id!=TU.my));TL.rep='my';location.hash='tunes'}return}});
document.addEventListener('input',e=>{const t=e.target;if(!TU.my||!t.closest||!t.closest('#t-body'))return;
  if(t.id=='my-title'||t.id=='my-artist'){myUpd(x=>x[t.id=='my-title'?'title':'artist']=t.value);return}
  if(t.dataset.mytext!=null){const i=+t.dataset.mytext;myUpd(x=>x.secs[i].text=t.value);clearTimeout(myT);myT=setTimeout(()=>{const pos=t.selectionStart,id=t.dataset.mytext;myEditor(TU.my);const n=document.querySelector(`[data-mytext="${id}"]`);if(n){n.focus();n.setSelectionRange(pos,pos)}},450)}});
document.addEventListener('change',e=>{const t=e.target;if(!TU.my||!t.closest||!t.closest('#t-body'))return;
  if(t.id=='my-key'||t.id=='my-mode'||t.id=='my-meter'){myUpd(x=>{if(t.id=='my-key')x.key=+t.value;else if(t.id=='my-mode')x.mode=t.value;else x.meter=+t.value});myEditor(TU.my);return}
  if(t.dataset.mylab!=null){myUpd(x=>x.secs[+t.dataset.mylab].lab=t.value);return}});

function pathHTML(attr,help){const lv=COURSE.map((x,L)=>{const ls=(CO.pools[L]?lessonsOf(L):COURSE[L]);return{L,n:ls.length,d:ls.filter(([id])=>CO.done.has(id)).length}}).filter(x=>x.n);
  const tot=lv.reduce((a,x)=>a+x.n,0),dn=lv.reduce((a,x)=>a+x.d,0);
  return{dn,html:`<h3 class="hh">${esc(tr('hPath'))}${help?' <button class="q" data-help="howLearn" aria-label="?">?</button>':''}</h3><p class="hsub">${esc(tr('hPathN',dn,tot))}</p><div class="hpath">${lv.map(x=>{const st=x.d==x.n?'done':x.d?'part':'';return`<button class="hpn ${st}${x.L==CO.L?' cur':''}" ${attr}="${x.L}" aria-current="${x.L==CO.L}" title="${esc(LV()[x.L])} · ${x.d}/${x.n}" style="--p:${Math.round(100*x.d/x.n)}"><i>${x.d==x.n?'✓':''}</i><small>${esc(LV()[x.L])}</small><em>${x.d}/${x.n}</em></button>`}).join('')}</div>`}}
function homePath(){const el=$('h-path');let L0=null;try{L0=JSON.parse(store.get('jc-last','null'))}catch(e){}
  const P=pathHTML('data-hpl');if(!P.dn&&!(L0&&L0.t=='lesson')){el.hidden=true;return}el.hidden=false;el.innerHTML=P.html;
  el.onclick=e=>{const b=e.target.closest('[data-hpl]');if(!b)return;const L=+b.dataset.hpl;location.hash='learn';setTimeout(()=>{if(L!=CO.L)goLevel(L)},60)}}

/* ===== usage counts for testers (opt-in via ?tester=1) ===== */
const USEK={'cp-ms':'componi:tappa tonale','cp-dev':'componi:deviazione','cp-play':'componi:ascolta','cp-play2':'componi:ascolta','cp-rand':'componi:sorprendimi','cp-undo':'componi:annulla','cp-set':'componi:impostazioni','set-save':'impostazioni:salva progressi','set-load':'impostazioni:carica progressi','h-go':'home:oggi 5 minuti','omni-kb':'ricerca:tastiera','nav-do':'do mobile'};
const useOn=()=>store.get('jc-tester','')=='1';
function useMark(k){if(!useOn())return;const U=jget('jc-use',{});U[k]=(U[k]||0)+1;store.set('jc-use',JSON.stringify(U))}
function useDev(){let d=store.get('jc-dev','');if(!d){d=Math.random().toString(36).slice(2,10);store.set('jc-dev',d)}return d}
function useSend(){if(!useOn())return;const U=jget('jc-use',{});if(!Object.keys(U).length)return;const url=window.JC_FEEDBACK_URL;if(!url)return;
  try{fetch(url,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'usage',dev:useDev(),kind:matchMedia('(max-width:700px)').matches?'mobile':'desktop',lang:LANG,counts:U})}).catch(()=>{});store.set('jc-use','{}')}catch(e){}}
function useSet(on){if(on){store.set('jc-tester','1');useDev();alertToast(tr('useHi'))}else{useSend();store.set('jc-tester','');store.set('jc-use','{}');alertToast(tr('useBye'))}}
function useSetRow(){const on=useOn();const U=jget('jc-use',{}),ks=Object.entries(U).sort((a,b)=>b[1]-a[1]);
  return `<div class="setrow" id="use-row"><b>${esc(tr('useT'))}</b><div class="acts"><button id="use-tg">${esc(tr(on?'useStop':'useStart'))}</button></div><p>${esc(tr(on?'useOn':'useOff'))}</p>${on&&ks.length?`<p class="note">${esc(tr('useNow'))} ${ks.slice(0,12).map(([k,n])=>esc(k)+' ×'+n).join(' · ')}</p>`:''}</div>`}
document.addEventListener('click',e=>{const t=e.target;if(t.closest('#use-tg')){useSet(!useOn());const r=$('use-row');if(r)r.outerHTML=useSetRow();return}
  if(!useOn())return;const el=t.closest('[id]');if(el&&USEK[el.id])useMark(USEK[el.id]);
  const a=t.closest('[data-fb],[data-cpv],[data-cpvi],[data-oi],[data-hpl],[data-cont],[data-go],[data-m],[data-q],[data-cpdu],[data-cpdur],[data-cpp1],[data-cped]');if(!a)return;const d=a.dataset;
  const k=d.fb?'feedback:'+d.fb:d.cpv?'componi:vista '+d.cpv:d.cpvi!=null?'componi:variante tappa':d.oi!=null?'ricerca:risultato':d.hpl!=null?'home:percorso':d.cont?'home:riprendi':d.go?'home:attività recenti':d.m?'allena:modo '+d.m:d.q?'quiz:'+d.q:d.cpdu||d.cpdur?'componi:durata':d.cpp1!=null?'componi:ascolta accordo':d.cped!=null?'componi:modifica accordo':'';if(k)useMark(k)},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')useSend()});
setInterval(useSend,10*60e3);
(()=>{const q=new URLSearchParams(location.search).get('tester');if(q=='1'&&!useOn())setTimeout(()=>useSet(true),800);else if(q=='0'&&useOn())useSet(false)})();

document.addEventListener('click',e=>{if(e.target.closest('#omni-open')){document.body.classList.add('omniopen');setTimeout(()=>$('omni').focus(),30);return}if(document.body.classList.contains('omniopen')&&!e.target.closest('.omni')&&!$('omni').value)document.body.classList.remove('omniopen')});

/* ===== Compose: chord tape (ribbon of candidates, most probable on top) ===== */
const CPT_H=52;
function cpTCol(P){const b=Math.min(10,Math.max(0,-Math.log2(Math.max(P,1e-6)))),f=Math.min(1,Math.max(0,(b-1.5)/6.5));return f<.5?`hsl(212 ${Math.round(72-100*f)}% ${Math.round(48+14*f)}%)`:`hsl(25 ${Math.round(22+100*(f-.5))}% ${Math.round(55-4*(f-.5))}%)`}
function cpPct(P){const p=P*100;return p>=10?Math.round(p):p<.1?'<0,1':p.toLocaleString(LANG=='it'?'it-IT':'en-US',{maximumFractionDigits:1})}
function cpTape(c,first){const f=CP.tf||0;
  const it=CPS.map((o,k)=>`<button class="cpt-it${k==f?' on':''}${o.surp?' surp':''}" data-cpt="${k}" id="cpn${k}" style="--c:${cpTCol(o.P)}"><span class="tch r-${cpOptRole(o.t)}"><b>${esc(cpSym(o.t))}</b></span><small>${esc(cpDeg(o.t))}${o.ap?' · → '+esc(o.ap.tk?o.ap.lab:keyLab(o.ap.T,o.ap.m)):''}${o.surp?' · 🎲':''}</small><span class="cppct">${cpPct(o.P)}%</span></button>`).join('');
  return`<div class="cptape"><div class="cpt-from">${!first&&c&&c.c1?`<span class="tch r-o" id="cpt-from"><b>${esc(cpSym(c.c1))}</b><small>${esc(cpDeg(c.c1))}</small></span>`:''}</div><div class="cpt-arr" aria-hidden="true">${!first&&c&&c.c1?'→':''}</div>
   <div class="cpt-wrap"><div class="cpt-band" aria-hidden="true"></div><div class="cpt-list" id="cpt-list" tabindex="0" role="listbox" aria-label="${esc(tr('cpTape'))}"><div class="cpt-pad"></div>${it}
    <button class="cpt-it cpt-rand" id="cpt-rand"${CPR.length?'':' disabled'}><b>🎲 ${esc(tr('cpRand'))}</b><small>${esc(tr('cpRare',CPR.length))}</small></button><div class="cpt-pad"></div></div></div>
   <div class="cpt-act"><button class="cppl" id="cpt-pl" aria-label="▶">▶</button><button class="main" id="cpt-ins">${esc(tr('cpIns'))}</button></div></div>`}
let cptT=null,cptQuiet=false;
function cpTapeFocus(k,sound){const L=$('cpt-list');if(!L)return;k=Math.max(0,Math.min(CPS.length-1,k));CP.tf=k;L.querySelectorAll('.cpt-it').forEach(b=>b.classList.toggle('on',b.dataset.cpt==k));
  const o=CPS[k];if(!o)return;cpSide(o);if(sound)cpPrev(k)}
function cpTapeInit(){const L=$('cpt-list');if(!L){cpSide(null);return}cptQuiet=true;L.scrollTop=(CP.tf||0)*CPT_H;cpTapeFocus(CP.tf||0,false);setTimeout(()=>cptQuiet=false,150);
  L.onscroll=()=>{clearTimeout(cptT);cptT=setTimeout(()=>{const k=Math.round(L.scrollTop/CPT_H);if(k>=CPS.length){L.querySelectorAll('.cpt-it').forEach(b=>b.classList.toggle('on',b.id=='cpt-rand'));return}if(k!=CP.tf||!L.querySelector('.cpt-it.on[data-cpt]'))cpTapeFocus(k,false)},140)};
  L.onkeydown=e=>{if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();L.scrollBy({top:e.key=='ArrowDown'?CPT_H:-CPT_H,behavior:'smooth'})}else if(e.key=='Enter'){e.preventDefault();const o=CPS[CP.tf];if(o)cpChoose(o.t)}}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#v-compose'))return;const L=$('cpt-list');
  const b=t.closest('[data-cpt]');if(b&&L){const k=+b.dataset.cpt;if(k==CP.tf&&Math.abs(L.scrollTop-k*CPT_H)<4){cpChoose(CPS[k].t);return}L.scrollTo({top:k*CPT_H,behavior:'smooth'});cpPrev(k);return}
  if(t.closest('#cpt-ins')){const o=CPS[CP.tf];if(o)cpChoose(o.t);return}
  if(t.closest('#cpt-pl')){cpPrev(CP.tf||0);return}
  if(t.closest('#cpt-rand')&&CPR.length){const o=CPR[Math.floor(Math.random()*CPR.length)];CP.surp={t:o.t,key:cpPosKey(CPC)};CP.tf=null;renderCompose();setTimeout(()=>cpPrev(CP.tf),60);return}});

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-snd]');if(!b)return;SND=b.dataset.snd;store.set('jc-snd',SND);b.parentElement.querySelectorAll('[data-snd]').forEach(x=>x.classList.toggle('on',x===b));if(SND=='piano'){audio();pianoLoad()}chord([60,64,67,72],audio().currentTime+.05,1.2,false)});

/* ===== help mode: a "?" in the header shows short hints on the current page ===== */
const HINTS={it:[
 ['#nav-learn','Allena l’orecchio: corso a livelli o cadenze a tua scelta.'],['#nav-tunes','Analizza i brani: griglia, funzioni degli accordi, ascolto.'],['#nav-compose','Componi un giro armonico, accordo dopo accordo.'],
 ['#omni-open','Cerca brani, autori, cadenze o giri (anche «Dm7 G7 C» o «II V I»). Tasto /.'],['#menu','Impostazioni (suono, lingua, salvataggio), crediti e tour.'],['#nav-do','Mostra ogni brano come se fosse in Do (o La minore). Tasto D.'],
 ['#p-play','Suona ciò che stai guardando. Barra spaziatrice.'],['#bpmb','Velocità di ascolto.'],
 ['#h-today','Il quiz del giorno: 5 o 10 domande, prima le cadenze da ripassare; la difficoltà si adatta alle risposte.'],['#h-stats .a-tr','Quante cadenze riconosci. Si aggiorna a ogni risposta.'],['#h-stats .a-an','I brani che hai aperto.'],['#h-stats .a-co','I giri che hai composto.'],['#h-recent','Riprendi da dove avevi lasciato.'],['#h-rec','Un brano adatto al tuo livello.'],
 ['#l-mode','Corso guidato a livelli, o quiz a scelta delle cadenze.'],['#l-path','I livelli del corso. Clicca per cambiare livello.'],['#l-steps','Le lezioni del livello: ✓ = fatta, puoi ripassarla.'],['#l-exwrap','① Ascolta gli esempi: prima la tonica, poi la cadenza.'],['#l-qwrap','② Il quiz: 5 domande; con 4 risposte giuste la lezione è completata.'],
 ['#l-map','Clicca le cadenze da allenare, o i puntini di una riga. Il colore dice come stai andando.'],['#lf-count','Cosa stai allenando e quanti esempi ci sono.'],['#lf-hardw','Di solito gli esempi sono scelti tra i più chiari; qui aggiungi tutti gli altri.'],['#lf-quiz','Il quiz sulle cadenze scelte.'],
 ['#lib-rep','Filtra per repertorio.'],['#lib-lv','Filtra per difficoltà o cambia l’ordine.'],['#lib-list','Clicca un brano per aprirlo.'],
 ['#tp-an','Mostra o nasconde i gradi sotto gli accordi.'],['#tp-sp','Quanto è inatteso ogni accordo (0–10).'],['#tnota','Come scrivere i gradi: semplici, Berklee o tonalità di arrivo.'],['#tp-ton','Suona la tonica del brano, come riferimento.'],['#tp-bass','Modi d’ascolto: solo bassi, basso e poi accordo, arpeggio.'],['#tp-fol','La griglia scorre con la musica e illumina l’accordo che senti.'],['#tp-gs','Gioco: la musica si ferma prima della risoluzione e indovini dove va.'],['#tgrid','La griglia: colore = funzione (viola II, corallo V…). Clicca un accordo per suonare da lì.'],['#c5 svg','Il circolo delle quinte segue le tonalità toccate dal brano: frecce = modulazioni, etichetta = cadenza.'],['#c5zoom','Apre il circolo grande, che segue la musica.'],
 ['.cpstrip','Il tuo giro. Clicca il “?” per scegliere durata o una tappa tonale; passa su un accordo per ✎ ⌫ ▶.'],['#cpt-list','Il nastro: scorri dal più probabile (blu) al più raro (arancio).'],['#cpt-ins','Aggiunge l’accordo nella fascia centrale.'],['#cpt-rand','Pesca un accordo a caso tra quelli molto rari.'],['#cp-side','Cosa può venire dopo, e in quali brani si sente il passaggio.'],['#cp-dev','Mostra quanto è insolito ogni accordo del tuo giro.'],['#cp-set','Forma, tonalità e primo accordo.']],
en:[
 ['#nav-learn','Train your ear: a levelled course or cadences of your choice.'],['#nav-tunes','Analyse tunes: chart, chord functions, listening.'],['#nav-compose','Compose a progression, chord after chord.'],
 ['#omni-open','Search tunes, composers, cadences or progressions (also “Dm7 G7 C” or “II V I”). Key /.'],['#menu','Settings (sound, language, saving), credits and tour.'],['#nav-do','Show every tune as if it were in C (or A minor). Key D.'],
 ['#p-play','Plays what you are looking at. Space bar.'],['#bpmb','Listening speed.'],
 ['#h-today','Today’s quiz: 5 or 10 questions, cadences to review first; difficulty adapts to your answers.'],['#h-stats .a-tr','How many cadences you recognise. Updated at every answer.'],['#h-stats .a-an','The tunes you opened.'],['#h-stats .a-co','The progressions you composed.'],['#h-recent','Pick up where you left off.'],['#h-rec','A tune that fits your level.'],
 ['#l-mode','Guided course by levels, or free choice of cadences.'],['#l-path','The course levels. Click to change level.'],['#l-steps','The lessons of the level: ✓ = done, you can review it.'],['#l-exwrap','① Listen to the examples: first the tonic, then the cadence.'],['#l-qwrap','② The quiz: 5 questions; 4 right answers complete the lesson.'],
 ['#l-map','Click the cadences to practise, or the dots of a row. Colour shows how you are doing.'],['#lf-count','What you are practising and how many examples there are.'],['#lf-hardw','Examples are normally the clearest ones; here you add all the others.'],['#lf-quiz','The quiz on the chosen cadences.'],
 ['#lib-rep','Filter by repertoire.'],['#lib-lv','Filter by difficulty or change the order.'],['#lib-list','Click a tune to open it.'],
 ['#tp-an','Shows or hides the degrees under the chords.'],['#tp-sp','How unexpected each chord is (0–10).'],['#tnota','How degrees are written: plain, Berklee or target key.'],['#tp-ton','Plays the tonic of the tune, as a reference.'],['#tp-bass','Listening modes: roots, bass then chord, arpeggio.'],['#tp-fol','The chart scrolls with the music and lights up the chord you hear.'],['#tp-gs','Game: the music stops before the resolution and you guess where it goes.'],['#tgrid','The chart: colour = function (purple II, coral V…). Click a chord to play from there.'],['#c5 svg','The circle of fifths follows the keys the tune visits: arrows = modulations, label = cadence.'],['#c5zoom','Opens the large circle, which follows the music.'],
 ['.cpstrip','Your progression. Click the “?” to choose a length or a tonal milestone; point at a chord for ✎ ⌫ ▶.'],['#cpt-list','The tape: scroll from the most probable (blue) to the rarest (orange).'],['#cpt-ins','Adds the chord in the central band.'],['#cpt-rand','Draws a random chord among the very rare ones.'],['#cp-side','What can come next, and tunes where you hear the passage.'],['#cp-dev','Shows how unusual each chord of your progression is.'],['#cp-set','Form, key and first chord.']]};
let HELPON=false,hintT=null;
function hintsApply(){document.querySelectorAll('.hint-dot').forEach(d=>{if(!HELPON||!d._t||!d._t.isConnected||!d._t.getClientRects().length)d.remove()});if(!HELPON)return;
  (HINTS[LANG]||HINTS.en).forEach(([sel,txt],k)=>{const el=document.querySelector(sel);if(!el||!el.getClientRects().length)return;if([...document.querySelectorAll('.hint-dot')].some(d=>d._t===el))return;
    const r=el.getBoundingClientRect(),d=document.createElement('button');d.className='hint-dot';d.type='button';d.textContent='?';d.setAttribute('aria-label',txt);d.dataset.k=k;d._t=el;document.body.append(d);hintPos(d)})}
function hintPos(d){const r=d._t.getBoundingClientRect(),hdr=d._t.closest('header,#player')||getComputedStyle(d._t).position=='fixed';d.style.position=hdr?'fixed':'absolute';d.style.left=Math.max(4,Math.min(innerWidth-26,(d._t.closest('#c5')?r.left+4:r.right-12)))+'px';d.style.top=Math.max(2,r.top-10+(hdr?0:scrollY))+'px'}
function hintsOn(on){HELPON=on;document.body.classList.toggle('helpon',on);const b=$('help-mode');if(b)b.setAttribute('aria-pressed',on);hintPop(null);clearInterval(hintT);if(on){hintsApply();hintT=setInterval(()=>{hintsApply();document.querySelectorAll('.hint-dot').forEach(hintPos)},700)}else hintsApply()}
function hintPop(d){let p=$('hint-pop');if(!d){if(p)p.hidden=true;return}if(!p){p=document.createElement('div');p.id='hint-pop';p.setAttribute('role','tooltip');document.body.append(p)}
  const txt=(HINTS[LANG]||HINTS.en)[+d.dataset.k][1];p.textContent=txt;p.hidden=false;const r=d.getBoundingClientRect(),w=Math.min(280,innerWidth-16);p.style.width=w+'px';p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left-w/2+10))+'px';p.style.top=(r.bottom+8)+'px';p.style.position='fixed'}
document.addEventListener('click',e=>{const t=e.target;if(t.closest&&t.closest('#help-mode')){hintsOn(!HELPON);return}
  const d=t.closest&&t.closest('.hint-dot');if(d){e.stopPropagation();e.preventDefault();hintPop(d);return}if(HELPON)hintPop(null)},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&HELPON)hintsOn(false)});
addEventListener('hashchange',()=>{hintPop(null);if(HELPON)setTimeout(hintsApply,350)});addEventListener('resize',()=>{document.querySelectorAll('.hint-dot').forEach(hintPos)});

document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#c5zoom')))return;openModal(tr('c5TitleS'),'<div id="c5big" class="c5big">'+$('c5').innerHTML+'</div>',true)});

/* ===== Compose: export (MIDI, MusicXML, iReal Pro) ===== */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
function zipOne(name,bytes){const nm=new TextEncoder().encode(name),crc=CRC(bytes),L=bytes.length,h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46)),e=new DataView(new ArrayBuffer(22));
  [[0,0x04034b50,4],[4,20,2],[6,0,2],[8,0,2],[10,0,2],[12,0x21,2],[14,crc,4],[18,L,4],[22,L,4],[26,nm.length,2],[28,0,2]].forEach(([o,v,n])=>n==4?h.setUint32(o,v,true):h.setUint16(o,v,true));
  [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0,2],[10,0,2],[12,0,2],[14,0x21,2],[16,crc,4],[20,L,4],[24,L,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,0,4]].forEach(([o,v,n])=>n==4?c.setUint32(o,v,true):c.setUint16(o,v,true));
  const off=30+nm.length+L;[[0,0x06054b50,4],[4,0,2],[6,0,2],[8,1,2],[10,1,2],[12,46+nm.length,4],[16,off,4],[20,0,2]].forEach(([o,v,n])=>n==4?e.setUint32(o,v,true):e.setUint16(o,v,true));
  return new Blob([h,nm,bytes,c,nm,e])}
function saveAny(fn,bytes,mime){const ok=/\.(txt|json|md|csv|html|svg|pdf|zip|mp3)$/i.test(fn);
  if(window.claude&&window.claude.use){const f=ok?fn:fn.replace(/\.[^.]+$/,'')+'.zip',data=ok?new Blob([bytes]):zipOne(fn,bytes);window.claude.use('downloads').then(d=>{if(!d)return alertToast('—');return d.save({filename:f,data})}).catch(()=>{});return}
  const b=new Blob([bytes],{type:mime||'application/octet-stream'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function cpExpName(){return 'harmony-atlas-giro-'+dKey(Date.now())}
function cpKeyName(){return(CP.mode=='m'?SP[0][CP.key]+'m':SP[0][CP.key])}
function cpMidi(){const tl=cpTimeline(),P=480,ev=[],bpm=Number(($('bpm')||{}).value)||100;
  const vlq=n=>{const o=[n&127];while(n>>=7)o.unshift((n&127)|128);return o};
  const fifths=[0,-5,2,-3,4,-1,6,1,-4,3,-2,5][CP.mode=='m'?(CP.key+3)%12:CP.key];
  tl.forEach(x=>{const ns=cpNotes(x.t)||[],a=Math.round(x.abs*P),b=Math.round((x.abs+(x.dur||4))*P)-12;ns.forEach((m,j)=>{ev.push([a,1,[0x90,m,j?72:84]]);ev.push([b,0,[0x80,m,0]])})});
  ev.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const name=new TextEncoder().encode(tr('cpGiro')),us=Math.round(6e7/bpm);
  let d=[0,0xFF,0x03,...vlq(name.length),...name,0,0xFF,0x51,3,(us>>16)&255,(us>>8)&255,us&255,0,0xFF,0x58,4,4,2,24,8,0,0xFF,0x59,2,fifths&255,CP.mode=='m'?1:0,0,0xC0,0],t=0;
  ev.forEach(([tt,,m])=>{d.push(...vlq(tt-t),...m);t=tt});d.push(...vlq(Math.max(0,totBeats()*P-t)),0xFF,0x2F,0);
  const hd=[0x4D,0x54,0x68,0x64,0,0,0,6,0,0,0,1,(P>>8)&255,P&255],tk=[0x4D,0x54,0x72,0x6B,(d.length>>>24)&255,(d.length>>>16)&255,(d.length>>>8)&255,d.length&255];
  saveAny(cpExpName()+'.mid',new Uint8Array([...hd,...tk,...d]),'audio/midi')}
function cpXml(){const tl=cpTimeline(),nb=totBeats()/4,KIND={maj:['major-seventh','maj7'],min:['minor-seventh','m7'],dom:['dominant','7'],hd:['half-diminished','m7b5'],dim:['diminished-seventh','o7'],aug:['augmented','+'],'':['major','']};
  const fifths=[0,-5,2,-3,4,-1,6,1,-4,3,-2,5][CP.mode=='m'?(CP.key+3)%12:CP.key],x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const at={};tl.forEach(c=>{at[c.abs]=c});const cover=new Set();tl.forEach(c=>{for(let b=c.abs;b<c.abs+(c.dur||4);b++)cover.add(b)});
  const bst=[];let acc=0;CP.blocks.forEach(b=>{bst.push([acc/4,b.lab]);acc+=b.bars*4});
  let m='';for(let k=0;k<nb;k++){let h=`<measure number="${k+1}">`;if(!k)h+=`<attributes><divisions>1</divisions><key><fifths>${fifths}</fifths><mode>${CP.mode=='m'?'minor':'major'}</mode></key><time><beat-type>4</beat-type><beats>4</beats></time><clef><sign>G</sign><line>2</line></clef></attributes>`.replace('<beat-type>4</beat-type><beats>4</beats>','<beats>4</beats><beat-type>4</beat-type>');
    const bs=bst.find(([b])=>b==k);if(bs)h+=`<direction placement="above"><direction-type><rehearsal>${x(bs[1])}</rehearsal></direction-type></direction>`;
    for(let b=0;b<4;b++){const p=k*4+b,c=at[p];if(c){const sy=cpSym(c.t),mm=sy.match(/^([A-G])([b#]?)/),f=c.t.split(':')[1],kd=KIND[f]||KIND[''];h+=`<harmony><root><root-step>${mm[1]}</root-step>${mm[2]?`<root-alter>${mm[2]=='b'?-1:1}</root-alter>`:''}</root><kind text="${x(kd[1])}">${kd[0]}</kind></harmony>`}
      h+=cover.has(p)?'<note><pitch><step>B</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type><stem>none</stem><notehead>slash</notehead></note>':'<note><rest/><duration>1</duration><type>quarter</type></note>'}
    if(k==nb-1)h+='<barline location="right"><bar-style>light-heavy</bar-style></barline>';m+=h+'</measure>'}
  const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0"><work><work-title>${x(tr('cpGiro'))}</work-title></work><identification><encoding><software>Harmony Atlas</software></encoding></identification><part-list><score-part id="P1"><part-name>Chords</part-name></score-part></part-list><part id="P1">${m}</part></score-partwise>`;
  saveAny(cpExpName()+'.musicxml',new TextEncoder().encode(xml),'application/vnd.recordare.musicxml+xml')}
function cpIreal(){const tl=cpTimeline(),nb=totBeats()/4,Q={maj:'^7',min:'-7',dom:'7',hd:'h7',dim:'o7',aug:'+','':''};
  const sym=t=>{const s=cpSym(t),r=s.match(/^([A-G][b#]?)/)[1];return r+(Q[t.split(':')[1]]??'')};
  const bst={};let acc=0;CP.blocks.forEach(b=>{bst[acc/4]=b.lab;acc+=b.bars*4});const cover=new Set();tl.forEach(c=>{for(let b=c.abs;b<c.abs+(c.dur||4);b++)cover.add(b)});let prog='',last='';
  for(let k=0;k<nb;k++){const lab=bst[k];if(lab!=null){const L=/^B/.test(lab)?'B':/^A/.test(lab)?'A':'i';prog+=(k?']':'')+'[*'+L+(k?'':'T44')}else if(k)prog+='|';
    const cs=tl.filter(c=>c.abs>=k*4&&c.abs<k*4+4).map(c=>sym(c.t));if(cs.length){prog+=cs.join(' ');last=cs[cs.length-1]}else prog+=cover.has(k*4)&&last?last:'n'}
  prog+=' Z';
  const key=SP[0][CP.key]+(CP.mode=='m'?'-':''),url='irealbook://'+encodeURIComponent(tr('cpGiro'))+'=Harmony Atlas=Medium Swing='+key+'=n='+encodeURIComponent(prog);
  openModal(tr('cpIrT'),`<p>${esc(tr('cpIrP'))}</p><p class="acts"><a class="main btnlink" href="${esc(url)}" target="_blank" rel="noopener">${esc(tr('cpIrO'))}</a><button id="cp-ircp">${esc(tr('cpIrC'))}</button></p><p class="note" style="word-break:break-all;font-size:12px">${esc(prog)}</p>`);
  const b=$('cp-ircp');if(b)b.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>alertToast(tr('cpCopied'))).catch(()=>{prompt('',url)})}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cpexp]');if(!b)return;const k=b.dataset.cpexp;b.closest('details').open=false;useMark('componi:esporta '+k);if(k=='mid')cpMidi();else if(k=='xml')cpXml();else cpIreal()});

/* ================= quiz v2: one question, "which chord is at the ?" =================
   Types: 1 next chord · 2 cadence that resolves (also to a secondary degree) · 3 evaded cadence (the expected degree is shown)
   · 4 cascade of dominants · 5 colour of a dominant (expert). Three answers, degree + chord name.
   Context: from the start of the phrase (4 bars from the start of the section), button to replay from the start of the section. */
const QT_LV=[{types:[1,2],d5:0,t1:['cad'],dis:'far'},{types:[1,2],d5:1,t1:['cad'],dis:'far'},{types:[1,2,3],d5:2,t1:['cad','dia'],dis:'top'},
  {types:[1,2,3,4],d5:3,t1:['cad','dia','vn'],dis:'top'},{types:[1,2,3,4],d5:6,t1:['cad','dia','vn','chr'],dis:'top'},{types:[1,2,3,4,5],d5:6,t1:['cad','dia','vn','chr'],dis:'close'}];
const d5=r=>{const x=((+r)*7)%12;return Math.min(x,12-x)};
const qLv=L=>QT_LV[Math.max(0,Math.min(5,L|0))];
const qBar=(S,k)=>Math.floor(S.s[k][1]/S.bpb+1e-6);
function qTokLab(tok,t){const[r,f]=tok.split(':'),mo=T[t][4],dt=transpose?tgtOf(mo):T[t][3];const pc=(dt+ +r)%12;return{deg:CPN[+r]+CPQ[f],name:(CPN[+r][0]=='#'?SHP[pc]:SP[0][pc])+CPQ[f]}}
function qSecStart(S,k){const lab=S.s[k][12];let j=k;while(j>0&&S.s[j-1][12]==lab)j--;const b0=qBar(S,j),b=qBar(S,k);return b0+8*Math.floor((b-b0)/8)}
function qCtx(S,k){const sec=qSecStart(S,k),b=qBar(S,k);let ph=sec+4*Math.floor((b-sec)/4);const before=p=>S.s.filter((c,i)=>i<k&&qBar(S,i)>=p).length;
  if(before(ph)<3)ph=Math.max(0,ph-4);if(b-ph>8)ph=b-8;return{ph,sec:Math.min(sec,ph),b}}
function qSlotClass(S,k){const c=S.s[k],p=k>0?S.s[k-1]:null,tok=spTok(c);if(!tok)return null;const f=tok.split(':')[1];
  if(['ii','v','bd'].includes(c[4])||(p&&['v','bd'].includes(p[4])&&p[10]))return'cad';if(c[4]=='vn')return'vn';
  if(/^[b#]/.test(String(c[3]))||['dim','aug'].includes(f)||c[4]=='bl'||c[5])return'chr';return'dia'}
function qCadSlots(r,S){const bpb=S.bpb,b0=r.b-1,b1=Math.max(r.e||r.b,r.b);const inQ=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=b0*bpb-1e-6&&S.s[i][1]<b1*bpb-1e-6),want=String(r.c||'').split('|'),n=want.length;
  let st=inQ.findIndex((i,k)=>k+n<=inQ.length&&want.every((w,j)=>S.s[inQ[k+j]][0]==w));if(st<0)st=inQ.findIndex((i,k)=>k+n<=inQ.length&&(r.d||[]).every((d,j)=>Math.abs(S.s[inQ[k+j]][2]-d)<1e-6));
  if(st<0)return[];return inQ.slice(st,st+n)}
/* colour of a dominant: canonical set of extensions */
const QX=['9','13','b9','#9','b13','#11','b9 13','alt'],QXI={'9':[14],'13':[21],'b9':[13],'#9':[15],'b13':[20],'#11':[18],'b9 13':[13,21],alt:[13,15,20],'':[7]};
function qExtOf(sym){const m=pretty(sym).match(/^([A-G][b#]?)(.*)$/);if(!m||famQ(m[2])!='dom')return null;const q=m[2].replace(/[()]/g,' ');
  if(/alt/.test(q))return{root:m[1],x:'alt'};const has=v=>new RegExp('(^|[^b#0-9])'+v.replace(/[#]/g,'\\#')+'(?![0-9])').test(q),hb=v=>q.includes(v);
  const b9=hb('b9'),s9=hb('#9'),b13=hb('b13')||hb('#5'),s11=hb('#11'),t13=!b13&&/13/.test(q),n9=!b9&&!s9&&/(^|[^b#1])9/.test(q);
  const x=b9&&t13?'b9 13':b9?'b9':s9?'#9':b13?'b13':s11?'#11':t13?'13':n9?'9':null;return x?{root:m[1],x}:null}
const qXsim=(a,b)=>a==b||[a,b].sort().join('|')=='#9|alt'||[a,b].sort().join('|')=='alt|b13';
function qXVoice(root,x){const pc=pcOf(root),b=40+((pc-40)%12+12)%12,iv=[4,10,...(QXI[x]||[7])];let prev=54;return[b,...iv.sort((a,c)=>a-c).map(v=>{const p=(pc+v)%12;const n=prev+1+((p-prev-1)%12+12)%12;prev=n;return n})]}
function qMake(t,k,type,o){o=o||{};const S=SONGS&&SONGS[t];if(!S||!S.s[k])return null;const tok=spTok(S.s[k]);if(!tok)return null;
  const seq=spSeqTok(S).filter(x=>x.k<k);if(!seq.length||seq[seq.length-1].t==tok)return null;const cx=qCtx(S,k);
  const q={t,k,type,tok,sym:S.s[k][0],deg:S.s[k][3],rec:o.rec,exp:o.exp||null,cx,a:seq[seq.length-1].t,a2:seq.length>1?seq[seq.length-2].t:null};
  if(type==5){const e=qExtOf(q.sym);if(!e)return null;q.ext=e}return q}
function qFromRec(i){const r=R[i];if(!r||!SONGS)return null;const S=SONGS[r.t];if(!S)return null;const idx=qCadSlots(r,S);if(!idx.length)return null;
  if(r.k=='i'){const li=String(r.l||'').split('|').findIndex(x=>x);return qMake(r.t,idx[Math.max(0,li)],1,{rec:i})}
  const last=idx[idx.length-1];if(r.o=='catena II–V')return qMake(r.t,last,4,{rec:i});
  if(['risolta','turnaround','vamp'].includes(r.o))return qMake(r.t,last,2,{rec:i});return qMake(r.t,last,3,{rec:i,exp:r.g})}
const QFAM=()=>T.map((x,i)=>i).filter(i=>SONGS&&SONGS[i]&&T[i][6]>=4&&REP(i)!='pop');
function qPickSlot(L,type,avoid){const lv=qLv(L),ts=QFAM();for(let n=0;n<300;n++){const t=ts[Math.floor(Math.random()*ts.length)],S=SONGS[t];if(!S||T[t][8]>Math.min(5,L+2))continue;
    const k=2+Math.floor(Math.random()*Math.max(1,S.s.length-2));if(avoid&&avoid.has(t+':'+k))continue;
    if(type==5){if(!qExtOf(S.s[k][0]))continue}else{const cl=qSlotClass(S,k),tok=spTok(S.s[k]);if(!cl||!lv.t1.includes(cl)||!tok||d5(tok.split(':')[0])>lv.d5)continue}
    const q=qMake(t,k,type);if(q)return q}return null}
function qOptions(q,L){if(q.type==5){const pool=QX.filter(x=>!qXsim(x,q.ext.x));const o=[q.ext.x];while(o.length<3&&pool.length){const x=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(!o.some(y=>qXsim(x,y)))o.push(x)}
    const dg=CPN[+q.tok.split(':')[0]];return shuffle(o).map(x=>({k:x,deg:dg+'7'+(x?'('+x+')':''),name:q.ext.root+'7'+(x?'('+x+')':''),ok:x==q.ext.x}))}
  const lv=qLv(L),mo=T[q.t][4]=='m'?'m':'M',[r0,f0]=q.tok.split(':');let c=[];try{c=optsFor(q.a2,q.a,0,mo,null).map(o=>o.t).filter(t=>t!=q.tok)}catch(e){}
  const GEN=['0:maj','5:maj','7:dom','9:min','2:min','4:min','10:dom','8:maj','3:maj','2:dom','9:dom','4:dom','6:hd','11:hd','0:min'].filter(t=>t!=q.tok);
  let pick=[];if(lv.dis=='far')pick=c.filter(t=>t.split(':')[0]!=r0&&d5((+t.split(':')[0]-+r0+12)%12)>=2).slice(0,6);
  else if(lv.dis=='close'){const same=c.find(t=>t.split(':')[0]==r0)||(r0+':'+(f0=='min'?'dom':f0=='dom'?'min':f0=='maj'?'dom':'min'));pick=[same,...c.filter(t=>t!=same)]}
  else pick=c.filter(t=>t.split(':')[0]!=r0).slice(0,4);
  const close=lv.dis=='close',roots=new Set([r0]),out=[q.tok],labs=new Set([qTokLab(q.tok,q.t).deg]);[...pick,...c,...GEN].forEach(t=>{if(out.length>=3)return;const l=qTokLab(t,q.t).deg,rt=t.split(':')[0];if(labs.has(l)||(!close&&roots.has(rt)))return;labs.add(l);roots.add(rt);out.push(t)});
  if(lv.dis!='close'){const head=out.slice(1,3);out.splice(1,2,...shuffle(head))}
  return shuffle(out).map(t=>({k:t,...qTokLab(t,q.t),ok:t==q.tok}))}
function shuffle(a){a=a.slice();for(let j=a.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[a[j],a[r]]=[a[r],a[j]]}return a}
/* difficulty gauge (needle from Primi passi to Esperto) */
const qGAng=L=>-75+L*30;
function qGauge(L,prev){const p=prev==null?L:prev,seg=[...Array(6)].map((_,k)=>{const a0=(-180+k*30)*Math.PI/180,a1=(-180+(k+1)*30-2)*Math.PI/180,R0=26,R1=34,P=(r,a)=>`${(40+r*Math.cos(a)).toFixed(1)},${(40+r*Math.sin(a)).toFixed(1)}`;
    return`<path d="M${P(R1,a0)} A${R1},${R1} 0 0 1 ${P(R1,a1)} L${P(R0,a1)} A${R0},${R0} 0 0 0 ${P(R0,a0)}Z" fill="hsl(${212-k*37} ${k<5?62:72}% ${50+(k==2||k==3?6:0)}%)" opacity="${k<=L?1:.28}"/>`}).join('');
  return`<span class="qg" title="${esc(tr('q2Diff'))}: ${esc(LV()[L])}"><svg viewBox="0 0 80 44" width="64" height="36" aria-hidden="true">${seg}<g class="qg-n" style="transform:rotate(${qGAng(p)}deg)"><line x1="40" y1="40" x2="40" y2="14" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="40" cy="40" r="3.4" fill="var(--ink)"/></svg><span class="qg-t"><small>${esc(tr('q2Diff'))}</small><b>${esc(LV()[L])}</b></span></span>`}
function quiz2(root,cfg){const st={i:0,ok:0,by:{},hist:[],q:null,opts:null,done:false,ans:null,bass:'',over:false};
  const N=()=>cfg.n?cfg.n():10;
  const qLabel=()=>tr('q2Title');
  function seq(from){const q=st.q,S=SONGS[q.t],bx=b=>root.querySelector(`.qbar[data-b="${b}"]`);const it=(c,i)=>({notes:c[11],beats:i==q.k?Math.max(Math.min(c[2],8),q.type==2?4:2):Math.min(c[2],8),el:bx(qBar(S,i))});
    return S.s.map((c,i)=>i).filter(i=>i<=q.k&&qBar(S,i)>=from).map(i=>it(S.s[i],i))}
  const ton=()=>{const q=st.q;return tonicSeq(T[q.t][3],T[q.t][4],root.querySelector('.q2tl'))};
  function playQ(w){const q=st.q;if(!q)return;setCtx({label:qLabel(),replay:()=>playQ('all'),tonic:()=>playQ('tonic'),roots:()=>tog('bass'),arp:()=>tog('arp')});
    if(w=='tonic')play(ton(),st.bass,qLabel());else if(w=='sec')play([...ton(),...seq(q.cx.sec)],st.bass,qLabel());else play([...ton(),...seq(q.cx.ph)],st.bass,qLabel())}
  const tog=k=>{st.bass=nextV(st.bass,k);showV(root.querySelector('.q2acts'),st.bass)};
  function prompt(q){return q.type==2?tr('q2P2'):q.type==3?tr('q2P3',q.exp||'I'):q.type==4?tr('q2P4'):q.type==5?tr('q2P5'):tr('q2P1')}
  function render(){const q=st.q;if(st.over){root.innerHTML=summary();cfg.onDone&&cfg.onDone(st,root);return}
    if(!q){root.innerHTML=`<p class="note">${esc(tr('noQ'))}</p>`;return}
    const S=SONGS[q.t],bars=[];for(let b=q.cx.ph;b<=q.cx.b;b++)bars.push(b);const lab=qTokLab(q.tok,q.t),r=q.rec!=null?R[q.rec]:null,secL=S.s[q.k][12]||'A';
    const end=r?Math.max(r.e||r.b,r.b):q.cx.b+1;
    root.innerHTML=`<div class="q2">
      <div class="q2h"><span class="q2n">${esc(tr('q2N',st.i+1,N()))}</span><span class="q2ty">${esc(tr('q2Ty')[q.type])}</span>${cfg.gauge?qGauge(cfg.gauge(),st.gPrev):''}<span class="q2fb">${r?fbBtns(fbRec(r,'quiz')):''}</span></div>
      <div class="q2tl"><div class="qtlh"><span>${esc(tr('qFrom',q.cx.ph+1,T[q.t][0]))}</span></div><div class="qtlr">${bars.map((b,j)=>`<span class="qbar${b==q.cx.b?' qq':''}" data-b="${b}">${j?'':`<small>${esc(tr('bars'))}</small>`}${b==q.cx.b?'?':b+1}</span>`).join('')}</div></div>
      <div class="acts q2acts"><button class="main" data-q2="all">▶ ${esc(tr('q2Replay'))}</button><button data-q2="tonic">${esc(tr('replayTonic'))}</button>${q.cx.sec<q.cx.ph?`<button data-q2="sec">${esc(tr('q2FromSec',secL))}</button>`:''}${vBtns(k=>`data-q2="${k}"`,st.bass)}</div>
      <p class="qprompt">${esc(prompt(q))}</p>
      <div class="q2opts">${st.opts.map(o=>`<button data-q2o="${esc(o.k)}" class="${st.done?(o.ok?'ok':o.k==st.ans?'no':'dim'):''}"${st.done?' disabled':''}><b>${esc(o.deg)}</b><small>${esc(o.name)}</small></button>`).join('')}</div>
      ${st.done?`<div class="verdict ${st.last?'ok':'no'}">${esc(st.last?tr('correct'):tr('notQuite'))}<span>${esc(tr('q2Was',q.type==5?q.ext.root+'7('+q.ext.x+')':transSym(q.sym,T[q.t][3],T[q.t][4]),q.type==5?CPN[+q.tok.split(':')[0]]+'7('+q.ext.x+')':lab.deg))}</span></div>
        <p class="acts">${q.type==5?`<button data-q2="cmp">${esc(tr('q2Cmp'))}</button>`:''}<a class="ghost btnlink2" href="#tune-${q.t}-b${(r?r.b:q.cx.b+1)}-${end}">${esc(tr('q2Open',T[q.t][0]))}</a><button class="main" data-q2="next">${esc(st.i+1>=N()?tr('q2End'):tr('q2Next'))} →</button></p>`:''}
      <p class="note q2sc">${esc(tr('score'))} ${st.ok} / ${st.i+(st.done?1:0)}</p></div>`}
  function summary(){const T2=tr('q2Ty');const rows=Object.keys(st.by).map(k=>`<tr><td>${esc(T2[k])}</td><td>${st.by[k].ok} / ${st.by[k].n}</td></tr>`).join('');
    return`<div class="q2sum"><h3 class="hh">${esc(tr('q2Done',st.ok,st.hist.length))}</h3><table class="stats">${rows}</table><div class="q2rec"></div><p class="acts"><button class="main" data-q2="again">${esc(tr('q2Again'))}</button></p></div>`}
  function next(){if(cfg.gauge&&st.gCur!=null)st.gPrev=st.gCur;stopAll();st.q=null;st.done=false;st.ans=null;for(let n=0;n<8&&!st.q;n++){st.q=cfg.next(st)}if(!st.q){render();return}st.opts=qOptions(st.q,cfg.lvl?cfg.lvl(st):3);if(cfg.gauge)st.gCur=cfg.gauge();render();playQ('all');const nd=root.querySelector('.qg-n');if(nd&&cfg.gauge)requestAnimationFrame(()=>requestAnimationFrame(()=>nd.style.transform=`rotate(${qGAng(cfg.gauge())}deg)`))}
  root.onclick=e=>{const o=e.target.closest('[data-q2o]');if(o&&!st.done){const op=st.opts.find(x=>x.k==o.dataset.q2o);st.ans=op.k;st.done=true;st.last=op.ok;if(op.ok)st.ok++;
      const b=st.by[st.q.type]||(st.by[st.q.type]={ok:0,n:0});b.n++;if(op.ok)b.ok++;st.hist.push({q:st.q,ok:op.ok});
      if(st.q.rec!=null){progRec(st.q.rec,op.ok);HASK.add(st.q.rec)}else actMark(op.ok?2:1);cfg.onAnswer&&cfg.onAnswer(st.q,op.ok,st);render();return}
    const b=e.target.closest('[data-q2]');if(!b)return;const a=b.dataset.q2;
    if(['bass','arp','ba'].includes(a)){tog(a);return}
    if(a=='next'){st.i++;if(st.i>=N()){st.over=true;stopAll();render()}else next();return}
    if(a=='again'){Object.assign(st,{i:0,ok:0,by:{},hist:[],over:false});next();return}
    if(a=='cmp'){const q=st.q;let t=audio().currentTime+.05;stopAll();st.opts.forEach(o=>{chord(qXVoice(q.ext.root,o.k),t,1.4,'');t+=1.7});return}
    playQ(a)};
  return{start:()=>{Object.assign(st,{i:0,ok:0,by:{},hist:[],over:false});const go=()=>next();if(SONGS)go();else{root.innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;loadSongs().then(go).catch(go)}},refresh:()=>{if(st.q||st.over)render()}}}

/* reset progress (settings, language, sound and test mode are kept) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#set-reset');if(!b)return;
  if(!b.dataset.arm){b.dataset.arm='1';b.textContent='↺ '+tr('setReset2');b.classList.add('main');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='↺ '+tr('setReset');b.classList.remove('main')}},5000);return}
  const keep=new Set(['jc-lang','jc-tour','jc-snd','jc-tester','jc-dev','jc-trans','jc-tonref','jc-voic','jc-diary','jc-diary-heard','jc-class','jc-dkey','jc-tnota','jc-nota','jc-deg','jc-excl','jc-hn']);const del=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('jc-')&&!keep.has(k))del.push(k)}
  del.forEach(k=>localStorage.removeItem(k));alertToast(tr('setResetOk'));setTimeout(()=>{location.hash='home';location.reload()},900)});

/* ===== Binari: tonal-area inference (tracks) ===== */
var TK_DIA={M:{'0':['maj'],'2':['min'],'4':['min'],'5':['maj'],'7':['dom'],'9':['min'],'11':['hd']},
  m:{'0':['min'],'2':['hd'],'3':['maj','aug'],'5':['min'],'7':['dom','min'],'8':['maj'],'10':['dom'],'11':['dim']}};
var TK_BOR={'5':['min'],'3':['maj'],'8':['maj','dom'],'10':['dom'],'2':['hd'],'1':['maj']};
const tkFit=(L,q)=>!!L&&(L.includes(q)||(q==''&&(L.includes('maj')||L.includes('dom')))||(q=='maj'&&L.includes('dom')&&false));
/* how well chord token (pc relative to home, quality) sits in key K={p,m}; nx = next non-passing token */
function tkCost(t,K,nx,home){const[r,q]=[t.r,t.q],d=(r-K.p+12)%12,D=TK_DIA[K.m];
  if(tkFit(D[d],q))return 0;
  if(K.m=='M'&&q=='dom'&&(d==0||d==5)&&home.blues&&K.p==home.p)return 0;
  if(K.m=='M'&&tkFit(TK_BOR[d],q))return .8;
  if(K.m=='m'&&d==0&&q=='maj')return .9;
  if(q=='dom'&&(K.m=='M'?[0,2,4,9,11]:[0,2]).includes(d))return .45;
  if(nx){const dn=(nx.r-r+12)%12,tn=(nx.r-K.p+12)%12,tgt=TK_DIA[K.m][tn]||(K.m=='M'&&TK_BOR[tn]);
    if(q=='dom'&&(dn==5||dn==11)&&tgt)return .45;
    if((q=='min'||q=='hd')&&nx.q=='dom'&&dn==5)return .6;
    if(q=='dim'&&dn==1&&tgt)return .5}
  return 2.6}
var TK_KEYS=(()=>{const o=[];for(let p=0;p<12;p++)o.push({p,m:'M'},{p,m:'m'});return o})();
const tkKid=K=>K.p+K.m;
/* fifths distance from home (minor keys measured on their relative major) */
function tkDist(K,H){const maj=k=>k.m=='m'?(k.p+3)%12:k.p,s=((maj(K)-maj(H))*7%12+12)%12;return s>6?s-12:s}
/* S: song slots; mo: home mode. Returns {ev:[...], keys:[...]} */
function tkInfer(S,mo,ton){ton=ton||0;const H={p:0,m:mo=='m'?'m':'M'};
  const ev=[];S.s.forEach((c,k)=>{const d=String(c[3]).match(/^([b#]?)(VII|VI|IV|V|III|II|I)/),m=pretty(c[0]).match(/^[A-G][b#]?([^/]*)/);if(!d||!m)return;
    const r=(RN[d[2]]+(d[1]=='b'?-1:d[1]=='#'?1:0)+12)%12,q=famQ(m[1]),L=ev[ev.length-1];
    if(L&&L.r==r&&L.q==q){L.ks.push(k);L.dur+=c[2];return}
    ev.push({r,q,k,ks:[k],t0:c[1],dur:c[2],l2:c[6]||'',l2d:c[8]||'',l2r:c[10]})});ev.forEach((e,i)=>e.i=i);
  const blues=S.s.filter(c=>famQ((pretty(c[0]).match(/^[A-G][b#]?([^/]*)/)||[])[1])=='dom').length>S.s.length*.45;H.blues=blues;
  /* passing chords: chromatic step between neighbours in the same direction */
  ev.forEach((e,i)=>{const a=ev[i-1],b=ev[i+1];if(!a||!b)return;const s1=(e.r-a.r+12)%12,s2=(b.r-e.r+12)%12;
    if(((s1==1&&s2==1)||(s1==11&&s2==11))&&tkCost(e,H,null,H)>0)e.pass=true});
  const core=ev.filter(e=>!e.pass),n=core.length;if(!n)return{ev,keys:[H],H,tz:[]};
  /* the tune is read as a loop: after the last chord comes the first (turnarounds) */
  const nxt=i=>core[i+1]||(n>2?core[0]:null),nx2=i=>core[i+2]||(n>2?core[(i+2)%n]:null),ix=i=>(i+n)%n;
  const l2p=e=>{if(!e.l2)return null;const[nm,...rs]=e.l2.split(' ');return{p:(pcOf(nm)-0+12)%12,m:/min/i.test(rs.join(' '))?'m':'M'}};
  /* cadence evidence: V→I, iiø→i, ii→V→I of K */
  const bonus=core.map(()=>({}));const add=(i,K,v)=>{const id=tkKid(K);bonus[i][id]=(bonus[i][id]||0)+v};
  core.forEach((e,i)=>{const b=nxt(i),c=nx2(i);
    if(b){const tK={p:b.r,m:b.q=='min'||b.q=='hd'?'m':'M'};
      if(e.q=='dom'&&(b.r-e.r+12)%12==5&&(b.q=='maj'||b.q=='min'||b.q=='')){const w=b.r!=H.p&&tkCost(b,H,null,H)==0?(H.m=='M'&&(b.q=='min'||b.q=='hd')?.3:.8):1.6;add(i,tK,w);add(ix(i+1),tK,w)}
      if(e.q=='hd'&&b.r==(e.r+10)%12&&b.q=='min'){add(i,tK,1.6);add(ix(i+1),tK,1.6)}
      if(e.q=='hd'&&b.q=='dom'&&(b.r-e.r+12)%12==5){const mK={p:(b.r+5)%12,m:'m'};add(i,mK,1.6);add(ix(i+1),mK,1.6)}
      if((e.q=='min'||e.q=='hd')&&b.q=='dom'&&(b.r-e.r+12)%12==5&&c&&(c.r-b.r+12)%12==5&&c.q!='dom'){const K={p:c.r,m:c.q=='min'||c.q=='hd'?'m':'M'},w=c.r!=H.p&&tkCost(c,H,null,H)==0?(H.m=='M'&&(c.q=='min'||c.q=='hd')?.2:.5):1;add(i,K,w);add(ix(i+1),K,w);add(ix(i+2),K,w)}}
    const L=l2p(e);if(L&&e.l2r){const sh={p:(L.p-ton+12)%12,m:L.m};add(i,sh,1.2)}});
  /* adjust absolute l2 key names to home-relative pcs */
  const W=e=>Math.min(2,.6+e.dur/8);
  const cost=(i,K)=>{const e=core[i];let c=tkCost(e,K,nxt(i),H)*W(e)-(bonus[i][tkKid(K)]||0);if(tkKid(K)!=tkKid(H)){c+=H.blues?.8:.35;if(e.r==H.p&&(e.q==(H.m=='m'?'min':'maj')||e.q==''))c+=1}return c};
  /* Viterbi */
  const SW=2.2;let V=TK_KEYS.map(K=>cost(0,K)+(tkKid(K)==tkKid(H)?0:.8)),BP=[];
  for(let i=1;i<n;i++){const bp=[],nv=[];let bi=0;V.forEach((v,j)=>{if(v<V[bi])bi=j});
    TK_KEYS.forEach((K,j)=>{const stay=V[j],sw=V[bi]+SW;if(stay<=sw){nv.push(stay+cost(i,K));bp.push(j)}else{nv.push(sw+cost(i,K));bp.push(bi)}});V=nv;BP.push(bp)}
  let j=0;V.forEach((v,x)=>{if(v<V[j]||(v==V[j]&&tkKid(TK_KEYS[x])==tkKid(H)))j=x});
  const path=[j];for(let i=n-2;i>=0;i--){j=BP[i][j];path.unshift(j)}
  core.forEach((e,i)=>{e.K=TK_KEYS[path[i]]});
  /* an area needs a cadence or two chords: otherwise fold the lone chord back into the surrounding area */
  let i0=0;while(i0<n){let i1=i0;while(i1+1<n&&tkKid(core[i1+1].K)==tkKid(core[i0].K))i1++;
    const K=core[i0].K,has=()=>{for(let i=i0;i<=i1;i++)if((bonus[i][tkKid(K)]||0)>=1)return true;return false};
    if(tkKid(K)!=tkKid(H)&&i1==i0&&!has()){const P=(core[i0-1]||core[i1+1]).K;core[i0].K=P}
    i0=i1+1}
  /* class of each chord in its area */
  core.forEach((e,i)=>{const c=tkCost(e,e.K,nxt(i),H);e.cls=c==0||c==.3?'dia':c<=.6?'sec':c<1?'bor':'chr'});
  /* passing chords take the area of the chord they lead to */
  ev.forEach((e,i)=>{if(!e.pass)return;const b=ev.slice(i+1).find(x=>!x.pass)||ev.slice(0,i).reverse().find(x=>!x.pass);e.K=b?b.K:H;e.cls='pas'});
  /* pivots: at an area change, a chord diatonic in both areas is drawn in both */
  for(let i=1;i<n;i++){const A=core[i-1].K,B=core[i].K;if(tkKid(A)==tkKid(B))continue;
    if(tkCost(core[i],A,core[i+1],H)==0&&core[i].cls=='dia')core[i].piv=A;else if(tkCost(core[i-1],B,core[i],H)==0&&core[i-1].cls=='dia'&&core[i-1].r!=H.p)core[i-1].piv=B}
  const ids=new Map();ids.set(tkKid(H),H);ev.forEach(e=>{ids.set(tkKid(e.K),e.K);if(e.piv)ids.set(tkKid(e.piv),e.piv)});
  const keys=[...ids.values()].sort((a,b)=>{const da=tkDist(a,H),db=tkDist(b,H);if(tkKid(a)==tkKid(H))return-1;if(tkKid(b)==tkKid(H))return 1;return Math.abs(da)-Math.abs(db)||db-da||(a.m=='M'?-1:1)});
  /* every dominant points to a region: if it resolves elsewhere than its own area it is a tonicization,
     if it does not resolve the expectation is disappointed (shown as an arrow, and as a ghost region on request) */
  const tz=[];core.forEach((e,i)=>{if(e.q!='dom')return;const d0=(e.r-H.p+12)%12;if(H.blues&&tkKid(e.K)==tkKid(H)&&(d0==0||d0==5))return;
    const b=nxt(i),pv=i>0?core[i-1]:null,iv=b?(b.r-e.r+12)%12:-1,sub=iv==11,res=iv==5||sub,tp=sub?b.r:(e.r+5)%12,td=(tp-H.p+12)%12,L=l2p(e);
    const minor=res&&(b.q=='min'||b.q=='hd')?true:res&&b.q!='dom'?false:(pv&&pv.q=='hd'&&(pv.r-e.r+12)%12==7)||tkFit(TK_DIA[H.m][td],'min')||!!(L&&L.m=='m');
    const Tk={p:tp,m:minor?'m':'M'};if(tkKid(Tk)==tkKid(e.K))return;
    const mem=[];if(pv&&(pv.q=='min'||pv.q=='hd')&&[5,11].includes((e.r-pv.r+12)%12)&&tkKid(pv.K)==tkKid(e.K))mem.push(pv);mem.push(e);if(res&&b.i>e.i&&tkKid(b.K)!=tkKid(Tk))mem.push(b);
    if(!res)e.exp=Tk;tz.push({T:Tk,mem,res,dom:e})});
  return{ev,keys,H,tz}}
const tkSortK=H=>(a,b)=>{const da=tkDist(a,H),db=tkDist(b,H);if(tkKid(a)==tkKid(H))return-1;if(tkKid(b)==tkKid(H))return 1;return Math.abs(da)-Math.abs(db)||db-da||(a.m=='M'?-1:1)};


/* ===== Binari: view ===== */
var TKV={k:0,mode:'watch',ghost:true,ext:false,all:false,ok:0,n:0,timer:null,busy:false};
var TKQ={maj:'maj7',min:'m7',dom:'7',hd:'m7b5',dim:'o7',aug:'+','':''};
const tkSymT=(r,q,ton,mo)=>spellT((r+ton)%12,ton,mo)+TKQ[q];
const tkDegT=(r,q,K,deg)=>CPN[(r-K.p+12)%12]+(deg!=null?String(deg).replace(/^[b#]?(VII|VI|IV|V|III|II|I)/,''):TKQ[q]);
const tkKName=(K,ton,mo)=>keyNameOf((K.p+ton+shiftFor(ton,mo)+120)%12,K.m)+' '+ML(K.m);
/* which track an alternative chord would land on */
function tkTrackOf(e,cur,R){if(tkCost(e,cur,null,R.H)<1)return tkKid(cur);let best=null,bd=99;
  [...R.keys,...(R.ghostNow||[])].forEach(K=>{if(tkCost(e,K,null,R.H)==0){const d=Math.abs(tkDist(K,cur));if(d<bd){bd=d;best=K}}});
  if(best)return tkKid(best);return e.q=='dom'?tkKid(cur):'x'}
/* the fan of continuations after event j: up to 4 roads, the real one always among them */
function tkFan(R,j,mo){const ev=R.ev,e=ev[j],nx=ev[j+1];if(!nx)return null;const tok=x=>x.r+':'+x.q,p=ev[j-1];
  let all=[];try{all=optsFor(p?tok(p):null,tok(e),0,mo=='m'?'m':'M',null)}catch(er){}
  const real=tok(nx),rk=all.findIndex(o=>o.t==real),Pr=rk>=0?all[rk].P:0;
  let L=all.slice(0,4).map(o=>({t:o.t,P:o.P}));if(!L.some(o=>o.t==real)){L=L.slice(0,3);L.push({t:real,P:Pr})}
  L.forEach(o=>{const[r,q]=o.t.split(':');o.e={r:+r,q};o.real=o.t==real;o.tk=o.real?tkKid(nx.K):tkTrackOf(o.e,e.K,R)});
  L.sort((a,b)=>b.P-a.P);return{L,rank:rk<0?99:rk+1,P:Pr}}

/* function of a chord inside its area: T tonic/other, S subdominant, D dominant */
function tkFn(e,K,blues,nx){const d=(e.r-K.p+12)%12,q=e.q;if(e.cls=='pas')return'T';
  if(q=='dom'){if(blues&&K.p==0&&d==0)return'T';if(blues&&K.p==0&&d==5)return'S';if(d==10&&K.m=='M')return'S';return'D'}
  if(q=='dim')return'D';
  /* related II of a dominant or of a tritone substitute */
  if((q=='min'||q=='hd')&&nx&&nx.q=='dom'&&[5,11].includes((nx.r-e.r+12)%12))return'S';
  /* chain link: a diatonic minor chord falling a fifth onto another diatonic chord prepares it */
  if((q=='min'||q=='hd')&&d!=0&&d!=2&&d!=5&&nx&&(nx.r-e.r+12)%12==5&&tkFit(TK_DIA[K.m][(nx.r-K.p+12)%12],nx.q))return'P';
  if(q=='hd'&&d==11&&K.m=='M')return'D';
  if(d==2||d==5)return'S';if(d==8&&q=='maj')return'S';if(e.cls=='sec'&&(q=='min'||q=='hd'))return'S';return'T'}
function tkShape(x,y,w,h,f,s){s=s==null?7:s;const P=a=>'M'+a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L')+' Z';
  if(f=='S')return P([[x,y+s],[x+w,y],[x+w,y+h-s],[x,y+h]]);
  if(f=='D'){const t=(h-s)/2/Math.tan(Math.PI/3);return P([[x,y],[x+w-t,y+s],[x+w,y+s+(h-s)/2],[x+w-t,y+h],[x,y+h-s]])}
  return P([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}
function tkFnName(e,K,blues,nx,pv){if(e.cls=='pas')return'pas';const f=tkFn(e,K,blues,nx);if(f!='T')return f;const d=(e.r-K.p+12)%12;
  if(pv&&pv.q=='dom'&&(e.r-pv.r+12)%12==2&&e.q=='min')return'Ts';if(d==4||d==9)return'Tw';return'T'}
const tkDc=K=>{const d=Math.abs(tkDist(K,{p:0,m:'M'})-0);return d};
function renderTracksOld(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb;
  if(!TKV.R||TKV.i!==TU.i){TKV.R=tkInfer(S,mo,ton);TKV.i=TU.i;TKV.k=0;TKV.ok=0;TKV.n=0}
  const R=TKV.R,n=R.ev.length;
  $('t-view').innerHTML=`<div class="panel tkp${TKV.v==3?' tkg3':''}"><div class="acts tkbar"><button id="tk-prev" aria-label="${esc(tr('tkPrev'))}" title="${esc(tr('tkPrev'))}">◀</button><button id="tk-play" class="main">${esc(tr('tkPlay'))}</button><button id="tk-next" aria-label="${esc(tr('tkNext'))}" title="${esc(tr('tkNext'))}">▶</button>
    ${tkVSegH()}
    <label class="note tkgh"><input type="checkbox" id="tk-ghost"${TKV.ghost?' checked':''}> ${esc(tr('tkGhost'))}</label><label class="note tkgh"><input type="checkbox" id="tk-ext"${TKV.ext?' checked':''}> ${esc(tr('tkExt'))}</label><span class="note" id="tk-sc"></span></div>
    <div class="tkwrap"><div class="tkleg" id="tk-leg"></div><div class="tkscr" id="tk-scr"><div id="tk-svg"></div></div></div><div class="info" id="tk-info"></div></div>`;
  const CW=116,BW=116,BH=42,TH=72,X0=10,HD=22,SL=13,TIP=BH/2/Math.tan(Math.PI/3),PO=40,PW=70,ry=id=>HD+rows.indexOf(id)*TH+TH/2,W=X0+(n+2)*CW+20;
  /* ghost regions: keys a dominant points to that never become an area of the tune */
  const GH=new Map();(R.tz||[]).forEach(z=>{const id=tkKid(z.T);if(!R.keys.some(K=>tkKid(K)==id))GH.set(id,z.T)});
  let rows=[],Hh=0;const ghVis=(id,k)=>TKV.ext||(!TKV.all&&(R.tz||[]).some(z=>!z.res&&tkKid(z.T)==id&&k>=z.dom.i&&k<=z.dom.i+1));
  const setRows=k=>{const g=[...GH].filter(([id])=>ghVis(id,k)).map(([,T])=>T);R.ghostNow=g;rows=[...[...R.keys,...g].sort(tkSortK(R.H)).map(tkKid),...(TKV.all?[]:['x'])];Hh=HD+rows.length*TH};
  const keyOf=id=>R.keys.find(K=>tkKid(K)==id)||GH.get(id),barOf=e=>Math.floor(S.s[e.k][1]/bpb+1e-6)+1;
  const first={};R.ev.forEach((e,j)=>{[e.K,e.piv].forEach(K=>{if(K&&first[tkKid(K)]==null)first[tkKid(K)]=j})});
  const cx=j=>X0+j*CW,role=e=>{const c=S.s[e.k];return c[5]&&c[4]=='o'?'mi':c[4]};
  const dcl=K=>'tkk'+Math.min(5,Math.abs(tkDist(K,R.H))),nxOf=e=>R.ev.slice(e.i+1).find(x=>!x.pass)||R.ev.find(x=>!x.pass),pvOf=e=>R.ev.slice(0,e.i).reverse().find(x=>!x.pass),fnOf=(e,K)=>tkFn(e,K,R.H.blues,nxOf(e));
  const by0=K=>ry(tkKid(K))-BH/2+SL/2;
  /* shape parameters: L,R lift of the left/right edge, t depth of the dominant's point (always to the right) */
  const parm=(e,j,K,k)=>{const f=e.cls=='pas'?'T':fnOf(e,K),vis=i=>TKV.all||i<=k,nx=R.ev[j+1],nD=nx&&nx.cls!='pas'&&fnOf(nx,nx.K)=='D',done=f=='S'?(nD?vis(j+2):vis(j+1)):vis(j+1);/* the shape appears only once the cadence is complete */
    return!done?{L:0,R:0,t:0}:f=='S'?{L:0,R:-SL,t:0}:f=='D'?{L:-SL,R:0,t:TIP}:{L:0,R:0,t:0}};
  const shp=(x,y,p)=>{let d=`M${x},${(y+p.L).toFixed(1)} L${x+BW},${(y+p.R).toFixed(1)}`;if(p.t>.3)d+=` L${(x+BW+p.t).toFixed(1)},${(y+p.R+BH/2).toFixed(1)}`;return d+` L${x+BW},${(y+p.R+BH).toFixed(1)} L${x},${(y+p.L+BH).toFixed(1)} Z`};
  const band=(x,y,p)=>{const yb=u=>y+BH-5+p.L+(p.R-p.L)*u;return`M${x+6},${yb(6/BW).toFixed(1)} L${x+BW-6},${yb(1-6/BW).toFixed(1)}`};
  const box=(e,j,K,cls,p)=>{if(TKV.v==3)return tkLine(e,j,K,cls,cx(j),ry(tkKid(K))+SL/2,BW,fnOf(e,K),pvOf(e),transSym(S.s[e.k][0],ton,mo),e.cls=='pas'?tr('tkPas'):tkDegT(e.r,e.q,K,cls=='ghc'?null:S.s[e.k][3]));const x=cx(j),y=by0(K),dash=e.cls=='pas',mi=role(e)=='mi',m=y+BH/2+(p.L+p.R)/2;
    return`<g class="tkc ${cls||''}" data-tkj="${j}" data-tkk="${tkKid(K)}"><path class="tkb ${dash?'tkdash':dcl(K)}${e.cls=='chr'?' tkchr':''}" d="${shp(x,y,p)}"/>${mi?`<path class="tkmi" d="${band(x,y,p)}"/>`:''}<text x="${x+BW/2}" y="${(m-7).toFixed(1)}" class="tks">${esc(transSym(S.s[e.k][0],ton,mo))}</text><text x="${x+BW/2}" y="${(m+9).toFixed(1)}" class="tkd">${esc(e.cls=='pas'?tr('tkPas'):tkDegT(e.r,e.q,K,cls=='ghc'?null:S.s[e.k][3]))}</text>${j>0&&e.sur&&K===e.K?`<circle cx="${x+BW-9}" cy="${(y+p.R+8).toFixed(1)}" r="4" class="tksur"><title>${esc(tr('tkSur',e.sur.rank,Math.round(e.sur.P*100)))}</title></circle>`:''}</g>`};
  const link=(a,b)=>{const A=R.ev[a].K,B=R.ev[b].K;if(tkKid(A)==tkKid(B))return'';const x=cx(b),y1=ry(tkKid(A))+SL/2,y2=ry(tkKid(B))+SL/2;return`<path d="M${x},${y1} L${x},${y2}" class="tklink tkswitch"/>`};
  function fanSvg(j,F,ghost){const x1=cx(j)+BW,y1=ry(tkKid(R.ev[j].K))+SL/2,x2a=cx(j+1)+PO;const by={};F.L.forEach(o=>(by[o.tk]=by[o.tk]||[]).push(o));
    let s='';F.L.forEach((o,ix)=>{const g=by[o.tk],gi=g.indexOf(o),two=g.length>2,nr=two?Math.ceil(g.length/2):g.length,row=two?gi>>1:gi,off=(row-(nr-1)/2)*24,y2=ry(o.tk)+SL/2+off,x2=x2a+(two&&gi%2?PW+6:0),m=(x1+x2)/2,w=(1+o.P*9).toFixed(1);
      if(ghost){s+=`<path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}" class="tkghost" style="stroke-width:${Math.min(3,w)}"/>`;return}
      s+=`<g class="tko${o.real?' real':''}" data-tko="${ix}"><path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}" class="tkray" style="stroke-width:${w}"/>${TKV.v==3?tkOpt(x2,y2,PW,o.e.q,tkSymT(o.e.r,o.e.q,ton,mo)):`<path d="${tkShape(x2,y2-10,PW,20,'T',0)}" class="tkpill ${o.tk=='x'?'tkkx':dcl(keyOf(o.tk))}"/><text x="${x2+PW/2}" y="${y2+1}" class="tkpt">${esc(tkSymT(o.e.r,o.e.q,ton,mo))}</text>`}<title>${esc(Math.round(o.P*100)+'%')}</title></g>`});return s}
  function draw(anim){const k=TKV.all?n-1:TKV.k;setRows(k);let s=`<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(tr('tkTitle'))}">`;
    {let pb=-1;R.ev.forEach((e,j)=>{const b=barOf(e);if(b!=pb&&(TKV.all||j<=k+1))s+=`<text x="${cx(j)+4}" y="13" class="tkbn">${b}</text>`;pb=b})}rows.forEach((id,r)=>{s+=`<rect x="0" y="${HD+r*TH}" width="${W}" height="${TH}" class="${r%2?'tkband2':'tkband'}${id=='x'?' tkbx':''}${GH.has(id)?' tkbgh':''}"/>`});s+='<defs><marker id="tkah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#378ADD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
    if(TKV.ghost&&!TKV.all)for(let j=0;j<k;j++){const F=tkFan(R,j,mo);if(F)s+=fanSvg(j,F,true)}
    const items=[],MOR=[];for(let j=0;j<=k;j++){const e=R.ev[j];[[e.K,j==k&&!TKV.all?'cur':''],...(e.piv?[[e.piv,'pivc']]:[])].forEach(([K,cls])=>{let p=parm(e,j,K,k);
        /* the block before the new one changes shape when its successor appears: start from the old shape */
        if(anim&&j>=k-2&&j<k&&!TKV.all&&TKV.v!=3){const p0=parm(e,j,K,k-1);if(p0.L!=p.L||p0.R!=p.R||p0.t!=p.t){MOR.push({j,kid:tkKid(K),p0,p1:p});p=p0}}
        items.push({e,j,K,cls,p,D:fnOf(e,K)=='D'&&e.cls!='pas'})})}
    for(let j=0;j<k;j++)s+=link(j,j+1);
    R.ev.slice(0,k+1).forEach((e,j)=>{if(e.piv){const x=cx(j)+BW/2;s+=`<line x1="${x}" y1="${ry(tkKid(e.K))+SL/2}" x2="${x}" y2="${ry(tkKid(e.piv))+SL/2}" class="tkpiv"/>`}});
    /* extended map: every tonicization also shows its own region (faded copies) */
    if(TKV.ext)(R.tz||[]).forEach(z=>{const id=tkKid(z.T);if(!rows.includes(id))return;z.mem.forEach(m=>{const j=m.i;if(j>k)return;const x=cx(j)+BW/2;s+=`<line x1="${x}" y1="${ry(tkKid(m.K))+SL/2}" x2="${x}" y2="${ry(id)+SL/2}" class="tkghl"/>`;items.push({e:m,j,K:z.T,cls:'ghc',p:{L:0,R:0,t:0},D:false})})});
    /* disappointed expectation: dashed arrow toward the region the dominant pointed to */
    (R.tz||[]).forEach(z=>{if(z.res)return;const j=z.dom.i,id=tkKid(z.T);if(j>k||!rows.includes(id))return;const x1=cx(j)+BW*.72,y1=ry(tkKid(z.dom.K))+SL/2,x2=cx(j+1)+BW*.35,y2=ry(id)+SL/2;s+=`<path d="M${x1},${y1} C${x2},${y1} ${x2-30},${y2} ${x2},${y2}" class="tkexp" marker-end="url(#tkah)"><title>${esc(tr('tkExp',tkKName(z.T,ton,mo)))}</title></path>`});
    items.filter(o=>!o.D).forEach(o=>s+=box(o.e,o.j,o.K,o.cls,o.p));items.filter(o=>o.D).forEach(o=>s+=box(o.e,o.j,o.K,o.cls,o.p));
    if(!TKV.all&&k<n-1){const F=tkFan(R,k,mo);TKV.F=F;s+=`<g class="tkfan${anim?' anim':''}${TKV.mode=='guess'?' guess':''}">${fanSvg(k,F,false)}</g>`}else TKV.F=null;
    TKV.MOR=MOR;
    s+='</svg>';$('tk-svg').innerHTML=s;if(TKV.MOR.length){const t0=performance.now(),Dm=420,run=now=>{const u=Math.min(1,(now-t0)/Dm),q=1-Math.pow(1-u,3);TKV.MOR.forEach(M=>{const g=$('tk-svg').querySelector(`.tkc[data-tkj="${M.j}"][data-tkk="${M.kid}"]`);if(!g)return;const K=keyOf(M.kid)||R.H,p={L:M.p0.L+(M.p1.L-M.p0.L)*q,R:M.p0.R+(M.p1.R-M.p0.R)*q,t:M.p0.t+(M.p1.t-M.p0.t)*q},x=cx(M.j),y=by0(K),m=y+BH/2+(p.L+p.R)/2;g.querySelector('.tkb').setAttribute('d',shp(x,y,p));const bd=g.querySelector('.tkmi');if(bd)bd.setAttribute('d',band(x,y,p));const tx=g.querySelectorAll('text');tx[0].setAttribute('y',(m-7).toFixed(1));tx[1].setAttribute('y',(m+9).toFixed(1))});if(u<1)requestAnimationFrame(run)};requestAnimationFrame(run)}
    $('tk-leg').innerHTML=`<div style="height:${HD}px"></div>`+rows.map((id,r)=>{const K=keyOf(id),gh=GH.has(id),act=TKV.all||id=='x'||gh||(first[id]!=null&&first[id]<=k);
      return`<div class="tkl${act?'':' off'}${id=='x'?' x':' '+dcl(K)+'b'}${gh?' gh':''}" style="height:${TH}px">${id=='x'?`<b>${esc(tr('tkOther'))}</b>`:`<b>${esc(tkKName(K,ton,mo))}</b><span>${gh?esc(tr('tkGhostK')):tkKid(K)==tkKid(R.H)?esc(tr('tkHome')):(d=>d==0?esc(tr('tkRel')):(d>0?'+':'−')+Math.abs(d)+' '+esc(tr('tkFifths')))(tkDist(K,R.H))}${act?'':' · '+esc(tr('tkFrom',barOf(R.ev[first[id]])))}</span>`}</div>`}).join('');
    const e=R.ev[k],c=S.s[e.k];$('tk-info').innerHTML=`<b>${esc(tr('bar'))} ${barOf(e)}</b> · <b>${esc(transSym(c[0],ton,mo))}</b> · ${esc(e.cls=='pas'?tr('tkPas'):tkDegT(e.r,e.q,e.K,c[3]))}${c[5]&&c[4]=='o'?' · '+esc(fromMode(c[5])):''} ${esc(tr('tkIn'))} ${esc(tkKName(e.K,ton,mo))}${e.piv?' · '+esc(tkDegT(e.r,e.q,e.piv,c[3]))+' '+esc(tr('tkIn'))+' '+esc(tkKName(e.piv,ton,mo)):''}${' · '+esc(tr('tkFnN')[tkFnName(e,e.K,R.H.blues,nxOf(e),pvOf(e))])}${e.exp?' · '+esc(tr('tkExp',tkKName(e.exp,ton,mo))):''}${e.sur?' · '+esc(tr('tkSur',e.sur.rank,Math.round(e.sur.P*100))):''}`;
    $('tk-sc').textContent=TKV.n?tr('guessSc',TKV.ok,TKV.n):'';
    const sc=$('tk-scr'),want=TKV.all?0:cx(k)-sc.clientWidth*.35;if(Math.abs(sc.scrollLeft-want)>CW*1.5||anim)sc.scrollTo({left:Math.max(0,want),behavior:'smooth'})}
  const sound=j=>{const c=S.s[R.ev[j].k];stopAll();chord(c[11],audio().currentTime+.02,1.4,TU.bass)};
  /* mark the surprise of the composer's choice once it is known */
  const mark=k=>{const F=tkFan(R,k,mo);if(F&&R.ev[k+1]&&(F.rank>4||F.P<.06))R.ev[k+1].sur={rank:F.rank>4?tr('tkRare'):F.rank,P:F.P}};
  function go(d,quiet){if(TKV.busy)return;const k=TKV.k;if(d>0&&k>=n-1){stopAuto();return}if(d<0&&k<=0)return;
    if(d>0){mark(k);const g=$('tk-svg').querySelector('.tkfan');if(g){TKV.busy=true;g.classList.add('leave');setTimeout(()=>{TKV.busy=false;TKV.k=k+1;draw(true);if(!quiet)sound(TKV.k)},380);return}}
    TKV.k=Math.max(0,Math.min(n-1,k+d));draw(true);if(!quiet)sound(TKV.k)}
  function stopAuto(){clearTimeout(TKV.timer);TKV.timer=null;const b=$('tk-play');if(b)b.textContent=tr('tkPlay')}
  function auto(){if(TKV.k>=n-1){stopAuto();return}go(1);const e=R.ev[TKV.k+1]||R.ev[TKV.k];TKV.timer=setTimeout(auto,Math.max(900,Math.min(8,e.dur)*spb()*1000)+400)}
  $('tk-prev').onclick=()=>{stopAuto();go(-1)};$('tk-next').onclick=()=>{stopAuto();go(1)};
  $('tk-play').onclick=e=>{if(TKV.timer){stopAuto();return}if(TKV.all){TKV.all=false;TKV.k=0;renderTracks();$('tk-play').click();return}if(TKV.k>=n-1)TKV.k=0;e.currentTarget.textContent=tr('tkPause');draw(false);sound(TKV.k);TKV.timer=setTimeout(auto,1400)};
  
  $('tk-ghost').onchange=e=>{TKV.ghost=e.target.checked;draw(false)};$('tk-ext').onchange=e=>{TKV.ext=e.target.checked;draw(false)};
  $('tk-svg').onclick=e=>{const o=e.target.closest('[data-tko]');if(o&&TKV.F){const op=TKV.F.L[+o.dataset.tko];
      if(TKV.mode=='guess'){if(TKV.busy||$('tk-svg').querySelector('.tkfan.done'))return;stopAuto();const g=$('tk-svg').querySelector('.tkfan');g.classList.add('done');TKV.n++;if(op.real)TKV.ok++;
        o.classList.add(op.real?'ok':'no');g.querySelector('.tko.real').classList.add('ok');$('tk-sc').textContent=tr('guessSc',TKV.ok,TKV.n);setTimeout(()=>go(1),1100);return}
      const c=S.s[R.ev[TKV.k].k],cur=$('tk-svg').querySelector('.tkc.cur');play([{notes:c[11],beats:2,el:cur},{notes:symVoicing(tkSymT(op.e.r,op.e.q,0,'M').replace(/^[A-G][b#]?/,m=>SP[0][(op.e.r+ton)%12])),beats:3,el:o}],TU.bass,transSym(c[0],ton,mo)+' → '+tkSymT(op.e.r,op.e.q,ton,mo));return}
    const c=e.target.closest('[data-tkj]');if(c){stopAuto();const j=+c.dataset.tkj;if(TKV.all){sound(j);return}TKV.k=j;draw(false);sound(j)}};
  draw(true)}


/* ===== voicing con condotta delle parti (EDV, 13/12/2026: eardegree_voicing.json) ===== */
/* EarDegree voicing: scelta dei voicing con condotta delle parti.
   Dati: voicing_unificati.xlsx (13/12/2026). Uso: EDV.voice(['Dm7','G7','Cmaj7'],{reg:'grave'}) */
const EDV=(()=>{
const DATA={"m7b5":[["V001","S",[0,6,10],0],["V002","S",[0,10,15,18],0],["V041","A",[3,6,10,12],0],["V042","B",[10,12,15,18],0],["V078","X",[0,6,10,15,20],0],["V284","I",[3,6,10,12,15],0],["V285","I",[0,6,10,15,18],0],["V286","I",[0,10,15,18],0],["V287","I",[3,10,12,15,18],0],["V288","I",[3,10,12,18,22],0],["V289","I",[6,10,12,15,22],0],["V290","I",[6,12,15,18,22],0],["V291","I",[10,15,18,22,24],0],["V292","I",[6,12,15,22,27],0],["V293","I",[0,6,10,15,17],0],["V294","I",[3,6,10,12,17],0],["V295","I",[6,10,12,15,17],0],["V296","I",[0,10,15,18],0],["V297","I",[3,10,12,15,18],0],["V298","I",[3,10,12,18,22],0],["V299","I",[6,12,15,17,22],0],["V300","I",[10,15,17,18,22],0],["V301","I",[10,15,18,22,24],0],["V302","I",[6,12,15,22,27],0]],"o7":[["V003","S",[0,6,9],0],["V004","S",[0,9,15],0],["V047","A",[0,3,6,9],0],["V048","B",[6,9,12,15],0],["V303","I",[0,9,12,15,18],0],["V304","I",[0,9,15,18,21],0],["V305","I",[3,12,15,18,21],0],["V306","I",[3,12,18,21,24],0],["V307","I",[6,15,18,21,24],0],["V308","I",[6,15,21,24,27],0],["V309","I",[9,18,21,24,27],0],["V310","I",[9,18,24,27,30],0],["V311","I",[0,9,12,15,18],0],["V312","I",[0,9,15,18,21],0],["V313","I",[3,12,15,18,21],0],["V314","I",[3,12,18,21,24],0],["V315","I",[6,15,18,21,24],0],["V316","I",[6,15,21,24,27],0],["V317","I",[9,18,21,24,27],0],["V318","I",[9,18,24,27,30],0]],"maj7":[["V005","S",[0,4,11],0],["V006","S",[0,11,16],0],["V039","A",[4,7,11,14],0],["V040","B",[11,14,16,19],0],["V076","B",[11,16,21,26,31],0],["V108","I",[0,7,11,16,19],0],["V109","I",[0,16,19,23],0],["V110","I",[4,12,16,19,23],0],["V111","I",[7,12,16,19,23],0],["V112","I",[7,12,16,23,28],0],["V113","I",[0,9,11,14,16],0],["V114","I",[4,11,14,16,19],0],["V115","I",[0,11,14,16,21],0],["V116","I",[4,11,14,16,21],0],["V117","I",[4,11,14,19,21],0],["V118","I",[4,11,14,21,23],0],["V119","I",[4,11,16,21,26],0],["V120","I",[11,16,21,23,26],0],["V121","I",[11,16,21,26,28],0],["V122","I",[11,16,21,26,31],0],["V321","M",[0,17,23,26,28],1],["V322","M",[0,16,21,23,26],1]],"6":[["V007","S",[0,4,9],0],["V008","S",[0,9,16],0],["V056","A",[4,7,9,14],0],["V057","B",[9,14,16,19],0],["V123","I",[0,7,9,12,16],0],["V124","I",[0,7,12,16,21],0],["V125","I",[4,7,12,16,21],0],["V126","I",[7,12,16,19,21],0],["V127","I",[0,7,9,14,16],0],["V128","I",[0,7,14,16,21],0],["V129","I",[4,7,14,16,21],0],["V130","I",[7,12,14,16,21],0],["V131","I",[4,9,14,19,24],0]],"m7":[["V009","S",[0,3,10],0],["V010","S",[0,10,15],0],["V035","A",[3,7,10,14],0],["V036","B",[10,14,15,19],0],["V070","Ad",[3,9,10,14],1],["V071","Bd",[10,14,15,21],1],["V072","X",[3,10,14,19,24],0],["V073","X",[10,15,19,24,29],0],["V079","X",[0,5,10,15,19],1],["V154","I",[0,3,7,10,15],0],["V155","I",[0,7,10,15,19],0],["V156","I",[3,10,12,15,19],0],["V157","I",[3,10,12,15,22],0],["V158","I",[7,10,12,15,22],0],["V159","I",[10,15,19,22,24],0],["V160","I",[7,12,15,22,27],0],["V161","I",[10,15,19,24,27],0],["V162","I",[0,3,7,10,14],0],["V163","I",[0,3,7,10,15],0],["V164","I",[0,7,10,15,17],0],["V165","I",[3,10,12,15,17],0],["V166","I",[0,7,10,15,19],0],["V167","I",[3,10,14,15,19],0],["V168","I",[3,10,12,15,22],0],["V169","I",[7,10,14,15,22],0],["V170","I",[10,15,17,22,24],0],["V171","I",[10,15,19,24,26],0],["V172","I",[7,12,17,22,27],0],["V173","I",[10,15,19,24,27],0],["V326","M",[0,10,15,19,21],1]],"m6":[["V011","S",[0,3,9],0],["V012","S",[0,9,15],0],["V051","A",[3,7,9,14],0],["V052","B",[9,14,15,19],0],["V174","I",[0,3,7,9,12],0],["V175","I",[0,7,9,12,15],0],["V176","I",[3,7,9,12,15],0],["V177","I",[0,7,12,15,21],0],["V178","I",[3,7,12,15,21],0],["V179","I",[7,12,15,19,21],0],["V180","I",[7,12,15,21,24],0],["V181","I",[0,3,7,9,14],0],["V182","I",[3,7,9,12,14],0],["V183","I",[0,7,9,15,17],0],["V184","I",[3,7,9,12,17],0],["V185","I",[0,7,14,15,21],0],["V186","I",[3,7,12,14,21],0],["V187","I",[7,12,15,17,21],0],["V188","I",[7,12,15,21,26],0]],"mM7":[["V013","S",[0,3,11],0],["V014","S",[0,11,15],0],["V049","A",[3,7,11,14],0],["V050","B",[11,14,15,19],0],["V189","I",[0,3,7,11,15],0],["V190","I",[0,7,11,15,19],0],["V191","I",[3,11,12,15,19],0],["V192","I",[7,11,12,15,23],0],["V193","I",[7,12,15,23,27],0],["V194","I",[0,3,7,11,14],0],["V195","I",[0,7,11,15,17],0],["V196","I",[3,11,14,15,17],0],["V197","I",[3,11,14,15,19],0],["V198","I",[3,11,14,19,23],0],["V199","I",[11,15,17,19,23],0],["V200","I",[11,15,19,23,26],0]],"7":[["V015","S",[0,4,10],0],["V016","S",[0,10,16],0],["V037","A",[4,9,10,14],0],["V038","B",[10,14,16,21],0],["V074","X",[4,10,14,19,24],0],["V075","B",[10,16,21,26,31],0],["V201","I",[0,7,10,12,16],0],["V202","I",[0,10,12,16,19],0],["V203","I",[4,10,12,16,19],0],["V204","I",[4,10,12,16,22],0],["V205","I",[4,10,16,19,24],0],["V206","I",[10,16,19,22,24],0],["V207","I",[10,16,19,24,28],0],["V208","I",[0,7,10,12,16],0],["V209","I",[0,10,12,16,19],0],["V210","I",[4,10,12,16,19],0],["V211","I",[4,10,12,16,22],0],["V212","I",[4,10,16,19,24],0],["V213","I",[10,16,19,22,24],0],["V214","I",[10,16,19,24,28],0],["V215","I",[10,16,22,28,31],0],["V324","M",[0,16,21,22,26],1],["V325","M",[0,17,22,26,28],1]],"7sus":[["V017","S",[0,5,10],0],["V018","S",[0,10,17],0],["V059","A",[5,9,10,14],0],["V060","B",[10,17,21,26,31],0],["V216","I",[0,7,10,12,17],0],["V217","I",[7,12,17,19,22],0],["V218","I",[10,12,17,19,22],0],["V219","I",[10,17,19,22,29],0],["V220","I",[0,5,9,10,14],0],["V221","I",[0,7,10,14,17],0],["V222","I",[5,9,10,14,17],0],["V223","I",[7,12,14,17,22],0],["V224","I",[10,14,17,21,24],0],["V225","I",[10,17,19,22,29],0]],"7b9":[["V019","S",[0,4,10],0],["V020","S",[0,10,16],0],["V043","A",[4,8,10,13],0],["V044","B",[10,13,16,20],0],["V226","I",[0,4,10,13,16],0],["V227","I",[4,10,12,13,16],0],["V228","I",[4,10,12,13,22],0],["V229","I",[10,13,16,22,24],0],["V230","I",[0,4,10,13,16],0],["V231","I",[4,10,12,13,16],0],["V232","I",[4,10,12,13,22],0],["V233","I",[10,13,16,22,24],0],["V332","U",[4,10,13,16,21],0]],"7#9":[["V021","S",[0,4,10],0],["V022","S",[0,10,16],0],["V055","A",[4,10,15],0],["V234","I",[0,4,10,15],0],["V235","I",[4,10,12,15,22],0],["V236","I",[10,15,16,22,24],0],["V237","I",[0,4,10,15],0],["V238","I",[4,10,15,16,19],0],["V239","I",[4,10,15,19,22],0],["V240","I",[10,16,19,22,27],0],["V333","U",[4,10,15,19,22],0],["V335","U",[4,10,12,15,19],0]],"7#11":[["V023","S",[0,4,10],0],["V024","S",[0,10,16],0],["V054","B",[10,14,16,18,21],0],["V067","A",[4,6,10,14],0],["V241","I",[0,4,10,16,18],0],["V242","I",[4,10,12,16,18],0],["V243","I",[10,16,18,22,24],0],["V244","I",[0,4,10,14,18],0],["V245","I",[4,10,14,18,21],0],["V246","I",[10,16,18,21,26],0],["V323","M",[0,7,16,21,22,26,30],1],["V330","U",[4,10,14,18,21],0]],"7#5":[["V025","S",[0,4,10],0],["V026","S",[0,10,16],0],["V065","A",[4,8,10,14],0],["V066","B",[10,14,16,20],0],["V247","I",[0,4,10,16,20],0],["V248","I",[4,10,12,16,20],0],["V249","I",[4,10,12,20,22],0],["V250","I",[10,16,20,22,24],0],["V251","I",[0,4,10,16,20],0],["V252","I",[4,10,12,16,20],0],["V253","I",[4,10,12,20,22],0],["V254","I",[10,16,20,22,24],0],["V255","I",[10,16,20,22,28],0]],"7b13":[["V027","S",[0,4,10],0],["V028","S",[0,10,16],0],["V045","A",[4,8,10,13],0],["V046","B",[10,13,16,20],0],["V256","I",[0,4,10,16,20],0],["V257","I",[4,10,12,16,20],0],["V258","I",[4,10,12,20,22],0],["V259","I",[10,16,20,22,24],0],["V260","I",[0,4,10,16,20],0],["V261","I",[4,10,12,16,20],0],["V262","I",[4,10,12,20,22],0],["V263","I",[10,16,20,22,24],0],["V264","I",[10,16,20,22,28],0]],"7alt":[["V029","S",[0,4,10],0],["V030","S",[0,10,16],0],["V061","A",[4,8,10,13],0],["V062","B",[10,13,16,20],0],["V063","A",[4,10,15,20,25],0],["V064","B",[10,16,20,25,30],0],["V265","I",[4,10,12,13,18],0],["V266","I",[0,10,15,16,20],0],["V267","I",[4,10,12,15,20],0],["V268","I",[4,10,13,18,24],0],["V269","I",[4,10,15,20,24],0],["V270","I",[10,16,18,24,27],0],["V271","I",[10,16,20,24,27],0],["V272","I",[4,10,12,15,20],0],["V273","I",[4,10,13,18,20],0],["V274","I",[4,10,13,15,20],0],["V275","I",[4,10,15,20,22],0],["V276","I",[4,10,13,18,22],0],["V277","I",[4,10,15,20,24],0],["V278","I",[4,10,15,20,25],0],["V279","I",[10,16,18,22,25],0],["V280","I",[10,16,18,20,25],0],["V281","I",[10,16,20,24,27],0],["V282","I",[10,16,20,25,27],0],["V283","I",[10,16,20,25,30],0],["V331","U",[4,10,12,15,20],0],["V336","U",[4,10,13,16,20],0]],"maj7#11":[["V031","S",[0,4,11],0],["V032","S",[0,11,16],0],["V068","A",[4,6,11,14],0],["V069","B",[11,14,16,18],0],["V141","I",[0,7,11,16,18],0],["V142","I",[4,11,12,16,18],0],["V143","I",[0,11,16,18,23],0],["V144","I",[4,11,12,18,23],0],["V145","I",[7,12,16,18,23],0],["V146","I",[0,4,6,11,14],0],["V147","I",[0,11,14,16,18],0],["V148","I",[4,11,14,16,18],0],["V149","I",[4,11,14,18,21],0],["V150","I",[4,11,16,18,23],0],["V151","I",[11,16,18,21,23],0],["V152","I",[11,16,18,21,26],0],["V153","I",[11,16,18,23,28],0],["V320","M",[0,6,16,23],1]],"69":[["V033","S",[0,4,9],0],["V034","S",[0,9,16],0],["V053","A",[4,7,9,14],0],["V077","R",[4,9,14,19,24],0],["V132","I",[0,7,9,14,16],0],["V133","I",[0,7,14,16,21],0],["V134","I",[4,7,12,14,21],0],["V135","I",[7,12,14,16,21],0],["V136","I",[0,7,9,14,16],0],["V137","I",[0,7,14,16,21],0],["V138","I",[4,7,14,16,21],0],["V139","I",[7,12,14,16,21],0],["V140","I",[4,9,14,19,24],0]],"maj":[["V080","T",[0,4,7],0],["V081","T",[4,7,12],0],["V082","T",[7,12,16],0],["V086","I",[0,7,12,16],0],["V087","I",[0,7,12,16,19],0],["V088","I",[4,7,12,16,19],0],["V089","I",[4,12,16,19,24],0],["V090","I",[7,12,16,19,24],0],["V091","I",[0,4,7,9,14],0],["V092","I",[0,7,12,16,19],0],["V093","I",[4,7,14,16,19],0],["V094","I",[0,7,12,16,21],0],["V095","I",[4,12,16,21,24],0],["V096","I",[7,14,16,19,24],0]],"m":[["V083","T",[0,3,7],0],["V084","T",[3,7,12],0],["V085","T",[7,12,15],0],["V097","I",[0,3,7,12,15],0],["V098","I",[0,7,12,15,19],0],["V099","I",[3,7,12,15,19],0],["V100","I",[7,12,15,19,24],0],["V101","I",[0,3,7,12,15],0],["V102","I",[0,3,7,14,17],0],["V103","I",[3,7,12,14,17],0],["V104","I",[7,12,14,15,17],0],["V105","I",[0,7,14,15,19],0],["V106","I",[3,7,12,15,19],0],["V107","I",[7,12,15,19,24],0]],"maj7#5":[["V319","M",[0,11,16,20],1]],"m(b6)":[["V327","M",[0,7,8,12,14],1],["V328","M",[0,7,8,15,20,24,26],1]],"7sus(b9)":[["V329","M",[0,12,13,17,19],1]],"7b9#11":[["V334","U",[4,10,13,18,22],0],["V337","U",[4,10,15,18,22],0],["V338","U",[4,10,13,18,21],0]]};
const PCN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
// sigla -> {r: fondamentale pc, t: tipo della tabella, b: basso pc}
const ALIAS=[
 [/^(maj7|M7|\^7|Δ7?|ma7|j7)$/,'maj7'],[/^(maj9|M9|\^9|maj13|\^13|ma9)$/,'maj7'],
 [/^(maj7#11|\^7#11|maj9#11|\^9#11|M7#11|maj7\(#11\))$/,'maj7#11'],[/^(maj7#5|\^7#5|M7#5)$/,'maj7#5'],
 [/^(6|69|6\/9|M6|add9|2)$/,'6'],[/^(m|-|min|mi)$/,'m'],[/^(|M|maj|\^)$/,'maj'],
 [/^(m7|-7|mi7|min7|m9|-9|m11|-11|m13)$/,'m7'],[/^(m6|-6|m69|-69|m6\/9)$/,'m6'],
 [/^(mM7|mMaj7|mMaj9|mmaj9|m\^7|-\^7|-maj7|mmaj7|m\(maj7\)|m\(Maj7\)|-\^9|mM9)$/,'mM7'],[/^(mb6|-b6|m#5|-#5)$/,'m(b6)'],
 [/^(7|9|13|dom7)$/,'7'],[/^(7sus|7sus4|9sus|9sus4|13sus|sus|sus4|11|7susadd3)$/,'7sus'],
 [/^(7b9sus|7susb9|7b13sus)$/,'7sus(b9)'],
 [/^(7b9|13b9|7b9b13|9b13|7b9b5)$/,'7b9'],[/^(7#9|7b9#9|13#9)$/,'7#9'],[/^(7#11|9#11|13#11|7b5|9b5|7\(#11\))$/,'7#11'],
 [/^(7#5|9#5|aug7|\+7|7\+)$/,'7#5'],[/^(7b13)$/,'7b13'],[/^(7alt|alt|7#9#5|7#5#9|7b9#5|7#9b5|7b9#9|7#9b13)$/,'7alt'],
 [/^(7b9#11|7#9#11|13b9#11)$/,'7b9#11'],
 [/^(m7b5|-7b5|ø|ø7|h|h7|h9|0|m9b5)$/,'m7b5'],[/^(o7|dim7|°7|07|o|dim|°)$/,'o7'],[/^(\+|aug)$/,'7#5'],
];
function parse(sym){
  const m=String(sym).trim().match(/^([A-G])([#b]?)(.*?)(?:\/([A-G][#b]?))?$/); if(!m) return null;
  const r=(PCN[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+12)%12;
  let q=m[3].replace(/[()]/g,'').replace(/^min/,'m'), t=null;
  for(const [re,tt] of ALIAS) if(re.test(q)){t=tt;break}
  if(!t){ // riduzione: cerca il tipo più vicino per prefisso
    t=/^(m|-)/.test(q)&&!/^maj/.test(q)?(/b5/.test(q)?'m7b5':'m7'):/^(maj|\^|M)/.test(q)?'maj7':/alt|#5|\+/.test(q)?'7alt':/sus/.test(q)?'7sus':/7|9|13/.test(q)?'7':'maj';
  }
  let b=r; if(m[4]){const bb=m[4]; b=(PCN[bb[0]]+(bb[1]=='#'?1:bb[1]=='b'?-1:0)+12)%12}
  return {r,t,b,sym};
}
// famiglie ammesse per registro e contesto
function cands(c,o){
  const list=(DATA[c.t]||DATA.maj7).filter(v=>o.modal?true:!v[3]);
  let pref=list.filter(v=>/^[AB]/.test(v[1])&&!/d$/.test(v[1]));
  if(o.modal) pref=pref.concat(list.filter(v=>/d$|^M/.test(v[1])));
  if(!pref.length) pref=list.filter(v=>v[1]=='I'||v[1]=='T'||v[1]=='U'||v[1]=='X');
  const out=[];
  for(const v of pref){
    const iv=v[2].map(x=>x-v[2][0]);
    const base=c.r+v[2][0];
    for(let oct=2;oct<=5;oct++){
      const lo=base%12+12*oct; const n=iv.map(x=>x+lo);
      const p=regPen(n,o.reg); if(p<50) out.push({id:v[0],f:v[1],n,pen:p});
    }
  }
  return out;
}
function regPen(n,reg){
  const lo=n[0],hi=n[n.length-1]; let p=0;
  if(reg=='acuto'){ if(lo<53)p+=(53-lo)*3; if(hi>69)p+=(hi-69)*3; p+=Math.abs(hi-68)*1.0; }
  else { // grave: nota più grave tra Do3 e Si3, preferibilmente Do3–Fa3
    if(lo<48)p+=(48-lo)*2.5; if(lo>59)p+=(lo-59)*2.5; if(lo>53)p+=(lo-53)*1.5;
    if(lo<50&&n[1]-lo<5)p+=4; // terza stretta nel grave: suono impastato
    if(hi>76)p+=(hi-76)*2;
  }
  return p;
}
function move(a,b){ // semitoni percorsi: abbinamento delle voci ordinate
  if(a.length==b.length) return a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0);
  const d=(x,y)=>x.reduce((s,p)=>s+Math.min(...y.map(q=>Math.abs(p-q))),0);
  return (d(a,b)+d(b,a))/2;
}
function trans(P,X,pc,cc,o){
  let c=move(P.n,X.n);
  c+=Math.abs(P.n[P.n.length-1]-X.n[X.n.length-1])*0.6; // soprano pesa di più
  c-=X.n.filter(x=>P.n.includes(x)).length*1.0; // note comuni
  const dn=((cc.r-pc.r)+12)%12;
  if(dn==5){ // movimento di quinta discendente: la 7ª scende alla 3ª
    const sev=P.n.filter(x=>((x-pc.r)%12+12)%12==10||((x-pc.r)%12+12)%12==11);
    for(const s of sev){ if(!X.n.some(x=>s-x==1||s-x==2)) c+=3; }
  }
  if(/^[AB]/.test(P.f)&&/^[AB]/.test(X.f)&&P.f[0]==X.f[0]) c+=1.5; // alternanza A/B
  return c;
}
function voice(syms,opt){
  const o=Object.assign({reg:'grave',modal:false},opt||{});
  const ch=syms.map(parse);
  const C=ch.map(c=>c?cands(c,o):[]);
  // programmazione dinamica (Viterbi) su tutto il giro
  let prev=C[0].map(x=>({c:x.pen,b:-1}));const back=[prev];
  for(let i=1;i<C.length;i++){
    const cur=C[i].map(X=>{let best=1e9,bi=-1;
      C[i-1].forEach((P,j)=>{const v=prev[j].c+trans(P,X,ch[i-1],ch[i],o);if(v<best){best=v;bi=j}});
      return {c:best+X.pen,b:bi}});
    back.push(cur);prev=cur;
  }
  let k=prev.reduce((bi,x,j)=>x.c<prev[bi].c?j:bi,0);const res=[];
  for(let i=C.length-1;i>=0;i--){const x=C[i][k];res[i]={sym:syms[i],id:x.id,fam:x.f,notes:x.n,bass:ch[i].b+36+(ch[i].b<4?12:0)};k=back[i][k].b}
  return res;
}
// riferimento: accordo in posizione stretta dalla fondamentale (Do3–Si3), senza condotta
function naive(syms,opt){
  return syms.map(s=>{const c=parse(s);const v=(DATA[c.t]||DATA.maj7).find(v=>v[1]=='I')||DATA[c.t][0];
    const pcs=[...new Set(v[2].map(x=>x%12))].filter(x=>x!==0).sort((a,b)=>a-b);
    const n=[48+c.r,...pcs.map(x=>48+c.r+x)];return {sym:s,id:v[0],fam:'stretta',notes:n,bass:c.b+36+(c.b<4?12:0)}});
}
return {voice,naive,parse,DATA};
})();

let VOIC=store.get('jc-voic','grave');const EDVC=new Map();
const edvPc=n=>((n%12)+12)%12;
/* the chord arrays of the data carry their symbol (and modal flag) so that play() can revoice them */
function edvTagS(){try{const mod=t=>(T[t]&&T[t][11]&&T[t][11].grp)=='modale';(Array.isArray(SONGS)?SONGS.map((S,t)=>[S,t]):Object.entries(SONGS).map(([t,S])=>[S,+t])).forEach(([S,t])=>{if(!S||!S.s)return;const m=mod(t);S.s.forEach(c=>{if(Array.isArray(c[11])&&c[0]){c[11].sym=c[0];if(m)c[11].mod=1}})})}catch(e){console.warn('edvTagS',e)}}
function edvTagR(){try{R.forEach(r=>{if(!r.c||!r.v)return;const cs=r.c.split('|'),m=(T[r.t]&&T[r.t][11]&&T[r.t][11].grp)=='modale';r.v.forEach((v,j)=>{if(Array.isArray(v)&&cs[j]){v.sym=cs[j];if(m)v.mod=1}})})}catch(e){console.warn('edvTagR',e)}}
/* a symbol is used only if its bass matches the bass of the stored chord (safety: transposed or odd data keep the old voicing) */
function edvOk(n){if(!n||!n.sym||n.vd)return false;const p=EDV.parse(n.sym);return!!p&&(n[0]==null||p.b==edvPc(n[0]))}
function edvRun(syms,modal){const k=VOIC+(modal?'|M|':'|')+syms.join(' ');let r=EDVC.get(k);if(!r){try{r=EDV.voice(syms,{reg:VOIC,modal})}catch(e){console.warn('EDV',e);r=null}if(EDVC.size>300)EDVC.clear();EDVC.set(k,r)}return r}
function edvMake(v,src){let b=v.bass;while(b>=v.notes[0]-2&&b>=36)b-=12;const out=[b,...v.notes];out.vd=1;out.sym=src.sym;return out}
function edvSeq(seq){if(VOIC=='off')return seq;const idx=[];seq.forEach((it,i)=>{if(it&&!it.tonic&&edvOk(it.notes))idx.push(i)});if(!idx.length)return seq;
  const modal=idx.some(i=>seq[i].notes.mod);const res=edvRun(idx.map(i=>seq[i].notes.sym),modal);if(!res)return seq;
  const out=seq.slice();idx.forEach((i,j)=>{const v=res[j];if(v&&v.notes&&v.notes.length)out[i]={...seq[i],notes:edvMake(v,seq[i].notes)}});return out}
function edvOne(n){if(VOIC=='off'||!Array.isArray(n)||!edvOk(n))return n;const r=edvRun([n.sym],!!n.mod);return r&&r[0]&&r[0].notes?edvMake(r[0],n):n}
function edvDemo(){const it=['Dm7','G7','Cmaj7'].map((s,i)=>{const n=symVoicing(s);return{notes:n,beats:i==2?4:2}});play(it,'',tr('setVoic')+' · II – V – I')}

/* ===== Diario delle classi (13/12/2026): classi, spunta "Fatto", ascolti suggeriti, diario, Google Sheet con chiave personale ===== */
const DIT={it:{cls:'Classe',clsNone:'Nessuna classe',clsT:'Classi',clsNew:'Nuova classe, es. Jazz 1 T 26-27',clsAdd:'Aggiungi',clsUse:'Usa',clsOn:'attiva',clsRen:'Rinomina',clsArch:'Archivia',clsRest:'Ripristina',clsArchL:'Classi archiviate',clsDiary:'Diario',clsHint:'Con una classe attiva, accanto a brani, esempi e lezioni compare ✓ Fatto: nel diario entra solo ciò che segni. Quello che fai ascoltare viene proposto nel diario, da confermare.',
  done:'Fatto',doneT:'Segna come fatto oggi con la classe',doneB:d=>'già fatto il '+d,
  dTitle:'Diario della classe',dNone:'Crea o scegli una classe dal pulsante Classe in alto.',dEmpty:'Ancora niente. Con la classe attiva, segna ✓ Fatto accanto a brani, esempi e lezioni.',
  cMeet:'incontri',cTunes:'brani diversi',cEx:'esempi di cadenze',cLes:'lezioni del corso',heard:'Ascoltati ma non segnati',heardB:'✓ Segna',note:'Note della lezione',notePh:'Es. ripassare il tritono; la prossima volta: Blue Bossa',
  csv:'Esporta CSV',print:'Stampa',sync:'Sincronizza',synced:'Diario sincronizzato con il Google Sheet',syncNo:'Sincronizzazione non riuscita: controlla la chiave',
  kBrano:'Brano',kEs:'Esempio',kLes:'Lezione',
  setK:'Diario sul Google Sheet',setKP:'Solo per l’insegnante che gestisce il foglio: inserisci la chiave personale impostata nello script (DIARIO_KEY). Con la chiave, il diario delle classi si salva anche nella scheda Diario del Google Sheet e si ritrova su ogni dispositivo. Senza chiave resta in questo browser (e nel file Salva progressi).',setKPh:'Chiave personale',setKSave:'Salva chiave',setKOn:'Chiave salvata: il diario si sincronizza.',setKOff:'Nessuna chiave: il diario resta in questo browser.',setKNA:'Disponibile solo sul sito pubblicato (non nella demo).'},
 en:{cls:'Class',clsNone:'No class',clsT:'Classes',clsNew:'New class, e.g. Jazz 1 T 26-27',clsAdd:'Add',clsUse:'Use',clsOn:'active',clsRen:'Rename',clsArch:'Archive',clsRest:'Restore',clsArchL:'Archived classes',clsDiary:'Log',clsHint:'With a class active, ✓ Done appears next to tunes, examples and lessons: only what you tick goes into the log. What you play is suggested in the log, to be confirmed.',
  done:'Done',doneT:'Mark as done today with the class',doneB:d=>'already done on '+d,
  dTitle:'Class log',dNone:'Create or choose a class with the Class button at the top.',dEmpty:'Nothing yet. With the class active, tick ✓ Done next to tunes, examples and lessons.',
  cMeet:'meetings',cTunes:'different tunes',cEx:'cadence examples',cLes:'course lessons',heard:'Played but not ticked',heardB:'✓ Tick',note:'Lesson notes',notePh:'E.g. review the tritone; next time: Blue Bossa',
  csv:'Export CSV',print:'Print',sync:'Sync',synced:'Log synced with the Google Sheet',syncNo:'Sync failed: check the key',
  kBrano:'Tune',kEs:'Example',kLes:'Lesson',
  setK:'Class log on the Google Sheet',setKP:'Only for the teacher who manages the sheet: enter the personal key set in the script (DIARIO_KEY). With the key the class log is also saved in the Diario tab of the Google Sheet and is available on every device. Without a key it stays in this browser (and in the Save progress file).',setKPh:'Personal key',setKSave:'Save key',setKOn:'Key saved: the log syncs.',setKOff:'No key: the log stays in this browser.',setKNA:'Available only on the published site (not in the demo).'}};
const dt=(k,...a)=>{const v=(DIT[LANG]||DIT.en)[k];return typeof v=='function'?v(...a):v};
const DI={ev:null,st:null};
const diEv=()=>DI.ev||(DI.ev=jget('jc-diary',[]));
const diSave=()=>{store.set('jc-diary',JSON.stringify(DI.ev));DI.st=null};
const diToday=()=>dKey(Date.now());
const diFmtD=d=>{try{const[y,m,g]=d.split('-').map(Number);return new Date(y,m-1,g).toLocaleDateString(LANG=='it'?'it-IT':'en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}catch(e){return d}};
const diShortD=d=>{try{const[y,m,g]=d.split('-').map(Number);return new Date(y,m-1,g).toLocaleDateString(LANG=='it'?'it-IT':'en-GB',{day:'numeric',month:'short'})}catch(e){return d}};
function diState(){if(DI.st)return DI.st;const C={};diEv().slice().sort((a,b)=>a.ts-b.ts||(a.id<b.id?-1:1)).forEach(e=>{
  if(e.a=='class'){if(!C[e.c])C[e.c]={id:e.c,name:e.n,arch:false,ts:e.ts,done:{},notes:{}};return}const c=C[e.c];if(!c)return;
  if(e.a=='rename')c.name=e.n;else if(e.a=='arch')c.arch=!!e.v;else if(e.a=='done')c.done[e.k+'|'+e.d]={k:e.k,l:e.l,h:e.h,t:e.t,d:e.d,ts:e.ts};else if(e.a=='undone')delete c.done[e.k+'|'+e.d];else if(e.a=='note')c.notes[e.d]=e.n});
  return DI.st=C}
const diCls=()=>{const id=store.get('jc-class','');const c=id&&diState()[id];return c&&!c.arch?c:null};
function diAdd(o){const c=diState()[o.c];const e=Object.assign({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),ts:Date.now(),d:diToday(),cn:o.n||(c&&c.name)||''},o);diEv().push(e);diSave();diPush([e]);return e}
/* items: brano, esempio, lezione */
const diTuneItem=i=>({k:'b:'+T[i][0],l:T[i][0],h:'tune-'+i,t:'b'});
const diRecItem=r=>({k:'e:'+recId(r),l:T[r.t][0]+' · '+tr('bars')+' '+barsTxt(r)+' — '+String(cadSentence(r)).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>'),h:'tune-'+r.t+'-b'+r.b+'-'+(r.e||r.b),t:'e'});
function diLesItem(){try{const ls=lessonsOf(CO.L),id=(ls[CO.les]||[])[0];if(!id)return null;return{k:'l:'+id,l:LV()[CO.L]+' · '+lessonTxt(id)[0],h:'learn',t:'l'}}catch(e){return null}}
const diDates=(c,k)=>Object.values(c.done).filter(x=>x.k==k).map(x=>x.d).sort();
function diBtn(it){const c=diCls();if(!c||!it)return'';const ds=diDates(c,it.k),on=ds.includes(diToday()),prev=ds.filter(d=>d!=diToday());
  return `<button class="dib${on?' on':''}" data-di="${esc(JSON.stringify(it))}" aria-pressed="${on}" title="${esc(dt('doneT')+(prev.length?' · '+dt('doneB',prev.map(diShortD).join(', ')):''))}">✓ ${esc(dt('done'))}${prev.length?`<small>${esc(prev.length)}×</small>`:''}</button>`}
function diToggle(it,d){const c=diCls()||(d&&diState()[store.get('jc-class','')]);if(!c)return;d=d||diToday();const on=!!c.done[it.k+'|'+d];
  diAdd(on?{c:c.id,a:'undone',k:it.k,d}:{c:c.id,a:'done',k:it.k,l:it.l,h:it.h,t:it.t,d});
  document.querySelectorAll('.dib[data-di]').forEach(b=>{try{const x=JSON.parse(b.dataset.di);if(x.k==it.k)b.outerHTML=diBtn(x)}catch(e){}});if(document.body.dataset.view=='diario')renderDiario()}
/* what is played with a class active: kept as suggestions (this browser only) */
function diHeard(it,b){const c=diCls();if(!c||!it)return;const H=jget('jc-diary-heard',{}),d=diToday(),day=((H[c.id]=H[c.id]||{})[d]=H[c.id][d]||{});const x=day[it.k]||(day[it.k]={l:it.l,h:it.h,t:it.t,n:0});x.n++;
  if(b){x.b=x.b?[Math.min(x.b[0],b[0]),Math.max(x.b[1],b[1])]:b;x.l=it.l+' · '+tr('bars')+' '+(x.b[0]==x.b[1]?x.b[0]:x.b[0]+'–'+x.b[1]);x.h='tune-'+it.h.split('-')[1]+'-b'+x.b[0]+'-'+x.b[1]}
  const keep=Object.keys(H[c.id]).sort().slice(-120);Object.keys(H[c.id]).forEach(k=>{if(!keep.includes(k))delete H[c.id][k]});store.set('jc-diary-heard',JSON.stringify(H))}
function diOnPlay(seq){try{if(!diCls()||document.body.dataset.view!='tunes'||TU.i<0||!SONGS||!SONGS[TU.i])return;const S=SONGS[TU.i],bpb=S.bpb||4;let lo=1e9,hi=-1;
  seq.forEach(it=>{if(!it||!it.notes||it.tonic)return;const c=S.s.find(c=>c[11]===it.notes);if(c){const b=Math.floor(c[1]/bpb+1e-6)+1;lo=Math.min(lo,b);hi=Math.max(hi,b)}});
  if(hi>0)diHeard(diTuneItem(TU.i),[lo,hi])}catch(e){}}
function diOnCard(r){try{if(!diCls())return;diHeard(diRecItem(r));if(document.body.dataset.view=='learn'&&$('l-lesson')&&!$('l-lesson').hidden)diHeard(diLesItem())}catch(e){}}
/* header button and class manager */
function diHead(){let b=$('cls-b');if(!b){b=document.createElement('button');b.id='cls-b';b.className='dob clsb';b.type='button';const m=$('menu');m.parentNode.insertBefore(b,m)}
  const c=diCls();b.classList.toggle('on',!!c);b.innerHTML=`<span aria-hidden="true">👥</span><span class="cbl">${esc(c?c.name:dt('cls'))}</span>`;b.title=c?dt('cls')+': '+c.name:dt('clsNone')}
function diManager(){const S=diState(),cur=store.get('jc-class',''),act=Object.values(S).filter(c=>!c.arch).sort((a,b)=>a.name.localeCompare(b.name)),arc=Object.values(S).filter(c=>c.arch);
  const row=c=>`<div class="clsr${c.id==cur?' on':''}" data-cid="${esc(c.id)}"><span class="cn">${esc(c.name)}${c.id==cur?` <small>· ${esc(dt('clsOn'))}</small>`:''}</span><span class="acts">${c.id==cur?'':`<button class="main" data-ca="use">${esc(dt('clsUse'))}</button>`}<button data-ca="log">${esc(dt('clsDiary'))}</button><button class="ghost" data-ca="ren">✎ ${esc(dt('clsRen'))}</button><button class="ghost" data-ca="arch">${esc(dt('clsArch'))}</button></span></div>`;
  openModal(dt('clsT'),`<p class="note">${esc(dt('clsHint'))}</p><div class="clsl">${act.map(row).join('')}<div class="clsr${cur&&S[cur]&&!S[cur].arch?'':' on'}"><span class="cn">${esc(dt('clsNone'))}</span><span class="acts">${cur&&S[cur]&&!S[cur].arch?`<button data-ca="none">${esc(dt('clsUse'))}</button>`:''}</span></div></div>
   <form id="cls-f" class="clsadd"><input id="cls-n" maxlength="60" placeholder="${esc(dt('clsNew'))}" autocomplete="off"><button class="main" type="submit">${esc(dt('clsAdd'))}</button></form>
   ${arc.length?`<details class="clsarc"><summary>${esc(dt('clsArchL'))} (${arc.length})</summary>${arc.map(c=>`<div class="clsr" data-cid="${esc(c.id)}"><span class="cn">${esc(c.name)}</span><span class="acts"><button data-ca="log">${esc(dt('clsDiary'))}</button><button class="ghost" data-ca="rest">${esc(dt('clsRest'))}</button></span></div>`).join('')}</details>`:''}`);
  $('cls-f').onsubmit=e=>{e.preventDefault();const n=$('cls-n').value.trim();if(!n)return;const id='c'+Date.now().toString(36);diAdd({c:id,a:'class',n});store.set('jc-class',id);diAfter();diManager()};
  $('help-b').onclick=e=>{const b=e.target.closest('[data-ca]');if(!b)return;const r=b.closest('[data-cid]'),id=r&&r.dataset.cid,a=b.dataset.ca;
    if(a=='none'){store.set('jc-class','');diAfter();diManager()}else if(a=='use'){store.set('jc-class',id);diAfter();diManager()}
    else if(a=='log'){$('help').hidden=true;DI.view=id;if(location.hash=='#diario')renderDiario();else location.hash='diario'}
    else if(a=='arch'||a=='rest'){diAdd({c:id,a:'arch',v:a=='arch'?1:0});if(a=='arch'&&store.get('jc-class','')==id)store.set('jc-class','');diAfter();diManager()}
    else if(a=='ren'){const sp=r.querySelector('.cn');sp.innerHTML=`<form class="clsadd"><input maxlength="60" value="${esc(S[id].name)}"><button class="main" type="submit">OK</button></form>`;const f=sp.querySelector('form'),inp=f.querySelector('input');inp.focus();inp.select();
      f.onsubmit=ev=>{ev.preventDefault();const n=inp.value.trim();if(n&&n!=S[id].name)diAdd({c:id,a:'rename',n});diAfter();diManager()}}}}
function diAfter(){diHead();try{refreshAll()}catch(e){}if(document.body.dataset.view=='diario')renderDiario()}
/* the log page */
function diSummary(c){const H=(jget('jc-diary-heard',{})[c.id])||{},done=Object.values(c.done),days=new Set([...done.map(x=>x.d),...Object.keys(c.notes).filter(d=>c.notes[d]),...Object.keys(H)]);
  const u=t=>new Set(done.filter(x=>x.t==t).map(x=>x.k)).size;return{H,done,days:[...days].sort().reverse(),meet:new Set(done.map(x=>x.d)).size,tunes:u('b'),ex:u('e'),les:u('l')}}
function renderDiario(){const box=$('v-diario');if(!box)return;const S=diState(),all=Object.values(S).sort((a,b)=>(a.arch-b.arch)||a.name.localeCompare(b.name));
  let id=DI.view&&S[DI.view]?DI.view:store.get('jc-class','');if(!S[id])id=(all[0]||{}).id;const c=S[id];setCtx({});
  if(!c){box.innerHTML=`<h2>${esc(dt('dTitle'))}</h2><p class="note">${esc(dt('dNone'))}</p><button class="main" data-dg="cls">👥 ${esc(dt('cls'))}</button>`;return}
  DI.view=id;const Z=diSummary(c),kl={b:dt('kBrano'),e:dt('kEs'),l:dt('kLes')};
  const link=x=>`<a href="#${esc(x.h||'')}">${esc(x.l)}</a>`;
  const days=Z.days.map(d=>{const dn=Z.done.filter(x=>x.d==d).sort((a,b)=>a.ts-b.ts),hd=Object.entries(Z.H[d]||{}).filter(([k])=>!c.done[k+'|'+d]);
    return `<section class="panel dday" data-d="${esc(d)}"><h3>${esc(diFmtD(d))}</h3>
     ${dn.length?`<ul class="dlist">${dn.map(x=>`<li><button class="dib on" data-dd="${esc(d)}" data-di="${esc(JSON.stringify({k:x.k,l:x.l,h:x.h,t:x.t}))}" aria-pressed="true" title="${esc(dt('done'))}">✓</button><span class="dk">${esc(kl[x.t]||'')}</span>${link(x)}</li>`).join('')}</ul>`:''}
     ${hd.length?`<p class="note dh">${esc(dt('heard'))}</p><ul class="dlist sug">${hd.map(([k,x])=>`<li><button class="dib" data-dd="${esc(d)}" data-di="${esc(JSON.stringify({k,l:x.l,h:x.h,t:x.t}))}">${esc(dt('heardB'))}</button><span class="dk">${esc(kl[x.t]||'')}</span>${link(x)}</li>`).join('')}</ul>`:''}
     <label class="note dnl">${esc(dt('note'))}<textarea data-dn="${esc(d)}" rows="2" maxlength="1000" placeholder="${esc(dt('notePh'))}">${esc(c.notes[d]||'')}</textarea></label></section>`}).join('');
  const today=diToday(),hasToday=Z.days.includes(today)||!!(diCls()&&diCls().id==c.id);
  const todayBox=!Z.days.includes(today)&&diCls()&&diCls().id==c.id?`<section class="panel dday" data-d="${today}"><h3>${esc(diFmtD(today))}</h3><p class="note">${esc(dt('dEmpty'))}</p><label class="note dnl">${esc(dt('note'))}<textarea data-dn="${today}" rows="2" maxlength="1000" placeholder="${esc(dt('notePh'))}"></textarea></label></section>`:'';
  box.innerHTML=`<div class="dhead"><h2>${esc(dt('dTitle'))}</h2><select id="d-sel" aria-label="${esc(dt('cls'))}">${all.map(x=>`<option value="${esc(x.id)}"${x.id==id?' selected':''}>${esc(x.name)}${x.arch?' ('+esc(dt('clsArch').toLowerCase())+')':''}</option>`).join('')}</select></div>
   <div class="dstats">${[[Z.meet,'cMeet'],[Z.tunes,'cTunes'],[Z.ex,'cEx'],[Z.les,'cLes']].map(([n,k])=>`<div><b>${fmt(n)}</b><span>${esc(dt(k))}</span></div>`).join('')}</div>
   <div class="acts dacts"><button data-dg="cls">👥 ${esc(dt('clsT'))}</button><button data-dg="csv">⤓ ${esc(dt('csv'))}</button><button data-dg="print">${esc(dt('print'))}</button>${diKey()?`<button data-dg="sync">↻ ${esc(dt('sync'))}</button>`:''}</div>
   ${todayBox}${days||(todayBox?'':`<p class="note">${esc(dt('dEmpty'))}</p>`)}`}
function diCsv(id){const c=diState()[id];if(!c)return;const Z=diSummary(c),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',kl={b:dt('kBrano'),e:dt('kEs'),l:dt('kLes')};
  const rows=[[LANG=='it'?'Data':'Date',LANG=='it'?'Tipo':'Type',LANG=='it'?'Voce':'Item',LANG=='it'?'Note':'Notes']];
  Z.days.slice().reverse().forEach(d=>{const dn=Z.done.filter(x=>x.d==d).sort((a,b)=>a.ts-b.ts);dn.forEach((x,j)=>rows.push([d,kl[x.t]||'',x.l,j?'':c.notes[d]||'']));if(!dn.length&&c.notes[d])rows.push([d,'','',c.notes[d]])});
  const txt='﻿'+rows.map(r=>r.map(q).join(LANG=='it'?';':',')).join('\r\n'),fn='diario-'+c.name.replace(/[^\w\- ]+/g,'').replace(/\s+/g,'-')+'-'+diToday()+'.csv';
  if(window.claude&&window.claude.use){window.claude.use('downloads').then(d=>{if(!d)return alertToast('—');return d.save({filename:fn,data:txt})}).catch(()=>{});return}
  const b=new Blob([txt],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
/* Google Sheet: only with the teacher's personal key (DIARIO_KEY in the script) */
const diKey=()=>window.JC_DATA?'':store.get('jc-dkey','');
const diUrl=()=>window.JC_FEEDBACK_URL||'';
function diPush(evs){const k=diKey(),u=diUrl();if(!k||!u||!evs.length)return;try{fetch(u,{method:'POST',mode:'no-cors',keepalive:evs.length<40,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'diario',key:k,events:evs})}).catch(()=>{})}catch(e){}}
function diPull(loud){const k=diKey(),u=diUrl();if(!k||!u)return;fetch(u+(u.includes('?')?'&':'?')+'q=diario&key='+encodeURIComponent(k)).then(r=>r.json()).then(d=>{
  if(!d||!d.ok||!Array.isArray(d.events)){if(loud)alertToast(dt('syncNo'));return}const have=new Set(diEv().map(e=>e.id)),srv=new Set(d.events.map(e=>e&&e.id));let n=0;
  d.events.forEach(e=>{if(e&&e.id&&!have.has(e.id)){diEv().push(e);n++}});if(n)diSave();const miss=diEv().filter(e=>!srv.has(e.id));for(let i=0;i<miss.length;i+=200)diPush(miss.slice(i,i+200));
  if(n){diHead();if(document.body.dataset.view=='diario')renderDiario()}if(loud)alertToast(dt('synced'))}).catch(()=>{if(loud)alertToast(dt('syncNo'))})}
function diSetRow(){const na=!diUrl()||window.JC_DATA,k=diKey();return `<div class="setrow" id="dk-row"><b>${esc(dt('setK'))}</b>${na?'':`<form id="dk-f" class="clsadd"><input id="dk-in" type="password" autocomplete="off" placeholder="${esc(dt('setKPh'))}" value="${esc(k)}"><button type="submit">${esc(dt('setKSave'))}</button></form>`}<p>${esc(dt('setKP'))}</p><p class="note">${esc(na?dt('setKNA'):k?dt('setKOn'):dt('setKOff'))}</p></div>`}
document.addEventListener('submit',e=>{if(e.target.id!='dk-f')return;e.preventDefault();const v=$('dk-in').value.trim();store.set('jc-dkey',v);alertToast(v?dt('setKOn'):dt('setKOff'));if(v)diPull(true);openSettings()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-di]');if(b){e.preventDefault();e.stopPropagation();try{diToggle(JSON.parse(b.dataset.di),b.dataset.dd)}catch(x){}return}
  if(e.target.closest&&e.target.closest('#cls-b')){diManager();return}
  const g=e.target.closest&&e.target.closest('[data-dg]');if(g){const a=g.dataset.dg;if(a=='cls')diManager();else if(a=='csv')diCsv(DI.view);else if(a=='print')try{window.print()}catch(x){}else if(a=='sync')diPull(true)}},true);
document.addEventListener('change',e=>{if(e.target.id=='d-sel'){DI.view=e.target.value;renderDiario();return}const t=e.target.closest&&e.target.closest('[data-dn]');if(t){const c=diState()[DI.view];if(!c)return;const v=t.value.trim();if(v!=(c.notes[t.dataset.dn]||''))diAdd({c:c.id,a:'note',d:t.dataset.dn,n:v})}});
{const st=document.createElement('style');st.textContent=`.clsb .cbl{max-width:14ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.clsb.on{border-color:var(--accent,#c0392b);color:var(--accent,#c0392b)}
@media(max-width:700px){.clsb .cbl{max-width:8ch}.clsb{padding:0 8px}}
@media(max-width:430px){.clsb .cbl{display:none}.clsb{min-width:46px;justify-content:center}}
.dib{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:500 13px Inter,sans-serif;cursor:pointer;white-space:nowrap}.dib small{opacity:.7;font-size:11px}
.dib.on{background:#1e8e5a;border-color:#1e8e5a;color:#fff}
.clsl{display:grid;gap:6px;margin:10px 0}.clsr{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border:1px solid var(--line);border-radius:10px}.clsr.on{border-color:#1e8e5a}.clsr .cn{font-weight:600}.clsr .acts{display:flex;flex-wrap:wrap;gap:6px}
.clsadd{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.clsadd input{flex:1 1 180px;font-size:16px;min-height:40px}.clsarc{margin-top:10px}
.dhead{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between}.dhead select{font-size:16px;min-height:40px;width:auto}
.dstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:12px 0}.dstats div{border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--paper)}.dstats b{display:block;font-size:26px;line-height:1.1}.dstats span{font-size:13px;opacity:.8}
.dacts{margin-bottom:12px}.dday{margin:10px 0}.dday h3{margin:0 0 8px;text-transform:capitalize}.dlist{list-style:none;padding:0;margin:0 0 8px;display:grid;gap:6px}.dlist li{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.dlist .dk{font-size:12px;opacity:.7;min-width:5.5em}.dlist.sug li{opacity:.85}.dh{margin:6px 0 4px}
.dnl{display:block;margin-top:6px}.dnl textarea{width:100%;font-size:16px;margin-top:4px}
@media print{header,nav,#player,.dacts,.dhead select,.dlist.sug,.dh,#toast{display:none!important}.dib{border:0;background:none;color:#000}.dnl textarea{border:0;resize:none}}`;document.head.appendChild(st)}
{const ref=$('v-stats');if(ref&&!$('v-diario')){const sec=document.createElement('section');sec.id='v-diario';sec.hidden=true;ref.parentNode.insertBefore(sec,ref.nextSibling)}VIEWS.push('diario');diHead();setTimeout(()=>diPull(false),2500)}

/* ===== Mappa tonale 2 (17/12/2026): tre viste animate Funzioni / Aree tonali / Tonicizzazioni; Indovina = vista a passi ===== */
TKV.v=+store.get('jc-tkv','1');if(!(TKV.v>=0&&TKV.v<=3))TKV.v=1;
const TK2T={it:['Funzioni','Aree tonali','Tonicizzazioni'],en:['Functions','Key areas','Tonicizations']};
const tk2L=()=>TK2T[LANG]||TK2T.en;
function tkVSegH(){const L=[...tk2L(),tr('tkGuess')];return`<span class="seg" id="tk-mode">${L.map((l,k)=>`<button data-tkm="${k==3?'guess':'v'+k}" class="${TKV.v==k?'on':''}" aria-pressed="${TKV.v==k}">${esc(l)}</button>`).join('')}</span>`}
function tkVSegB(){$('tk-mode').onclick=e=>{const b=e.target.closest('[data-tkm]');if(!b)return;clearTimeout(TKV.timer);TKV.timer=null;const m=b.dataset.tkm,v=m=='guess'?3:+m.slice(1),was=TKV.v;
  TKV.v=v;store.set('jc-tkv',String(v));if(v<3&&was<3&&TK2.anim){TK2.anim(v);$('tk-mode').querySelectorAll('button').forEach((x,k)=>{x.classList.toggle('on',k==v);x.setAttribute('aria-pressed',k==v)});return}renderTracks()}}
var TK2={anim:null};
function renderTracks(){if(TKV.v==3){TKV.mode='guess';TKV.all=false;TK2.anim=null;renderTracksOld();tkVSegB();return}renderMap2()}
function renderMap2(host){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb;
  if(!TKV.R||TKV.i!==TU.i){TKV.R=tkInfer(S,mo,ton);TKV.i=TU.i;TKV.k=0;TKV.ok=0;TKV.n=0}
  const R=TKV.R,H=R.H,N=S.s.length;
  if(host){host.innerHTML=`<div class="tm2 tm2g"><div class="tkwrap"><div class="tm2leg"><svg id="tm2-leg"></svg></div><div class="tkscr" id="tk-scr"><svg id="tm2-svg"></svg></div></div></div>`}else{$('t-view').innerHTML=`<div class="panel tkp tm2"><div class="acts tkbar"><button id="tk-play" class="main">${esc(tr('tkPlay'))}</button>${tkVSegH()}</div>
    <div class="tkwrap"><div class="tm2leg"><svg id="tm2-leg"></svg></div><div class="tkscr" id="tk-scr"><svg id="tm2-svg"></svg></div></div><div class="info" id="tk-info">${esc(LANG=='it'?'Clicca un accordo per ascoltarlo. I tasti cambiano vista: gli accordi restano allo stesso punto del tempo e scivolano solo in verticale.':'Click a chord to hear it. The buttons switch view: chords keep their place in time and only slide vertically.')}</div></div>`;
  tkVSegB()}
  /* area of each slot */
  const KofS=new Array(N).fill(H),evOf=new Array(N).fill(null);R.ev.forEach(e=>e.ks.forEach(k=>{KofS[k]=e.K||H;evOf[k]=e}));
  /* pieces: every slot is cut at bar lines, so a chord lasting several bars is repeated in each bar */
  const BW=148,X0=8,HD=30,P0={S:'#ec9a86',D:'#b3261e',T:'#2f7d5b',O:'#8d8a83'},HW=4.5,RR=9,TIP=10;
  const xb=b=>X0+b/bpb*BW,nb=Math.ceil(S.beats/bpb-1e-6),W=xb(nb*bpb)+16;
  const qOf=k=>evOf[k]?evOf[k].q:'',rtOf=k=>evOf[k]?evOf[k].r:null;
  const role=k=>{const c=S.s[k],e=evOf[k];{const D=dimFn(c,k,S);if(D)return D.k=='asc'?'D':'O'}if(e&&e.cls=='pas')return'O';const q=qOf(k);if(c[4]=='v'||q=='dom'&&!(H.blues&&tkKid(KofS[k])==tkKid(H)&&[0,5].includes((e.r-H.p+12)%12)))return'D';
    if(c[4]=='ii')return'S';const n=S.s[k+1]?k+1:-1;if(n>0&&(q=='min'||q=='hd')&&qOf(n)=='dom'&&[5,11].includes((rtOf(n)-rtOf(k)+12)%12))return'S';return'O'};
  const isTon=(k,K)=>{const e=evOf[k];if(!e||e.cls=='pas')return false;return(e.r-K.p+12)%12==0&&(e.q!='dom')};
  const PC=[];S.s.forEach((c,k)=>{let a=c[1];const end=c[1]+c[2];let first=true;while(a<end-1e-6){const bnd=(Math.floor(a/bpb+1e-6)+1)*bpb,b=Math.min(end,bnd);PC.push({k,a,b,first,last:b>=end-1e-6});a=b;first=false}});
  const fnOf=(k,K)=>{const r=role(k);if(r!='O')return r;return isTon(k,K)?'T':'O'};
  const resolved=k=>k>0&&role(k-1)=='D';
  /* rows */
  const sortK=tkSortK(H),dist=K=>tkDist(K,H);
  const rowsAreas=[...new Map(KofS.map(K=>[tkKid(K),K])).values()];
  const TZ=(R.tz||[]).filter(z=>z.mem&&z.mem.length);
  const rowsTz=[...new Map([...rowsAreas,...TZ.map(z=>z.T)].map(K=>[tkKid(K),K])).values()];
  const ord=L=>L.slice().sort((a,b)=>dist(a)-dist(b)||(a.m=='M'?-1:1)-(b.m=='M'?-1:1));
  const RH2=60,TOP=HD+30,nMax=Math.max(1,rowsTz.length),hOf=v=>TOP+((v==0?1:v==1?rowsAreas.length:rowsTz.length)-1)*(v==2?RH2:58)+34,VH=hOf(2);
  const MID=TOP;
  const rowY=v=>{const L=v==0?[H]:ord(v==1?rowsAreas:rowsTz),h=v==2?RH2:58,o={};L.forEach((K,j)=>o[tkKid(K)]=TOP+j*h);return o};
  const ghostIds=new Set(TZ.map(z=>tkKid(z.T)).filter(id=>!rowsAreas.some(K=>tkKid(K)==id)));
  const allK=new Map(rowsTz.map(K=>[tkKid(K),K]));
  /* faded copies for tonicizations */
  const GC=[];TZ.forEach(z=>z.mem.forEach(m=>m.ks.forEach(k=>{if(tkKid(KofS[k])!=tkKid(z.T))GC.push({k,K:z.T})})));
  const target=v=>{const ry=rowY(v),yOf=K=>v==0?MID:ry[tkKid(K)];return{
    y:PC.map(p=>yOf(KofS[p.k])),gy:GC.map(g=>v==2?ry[tkKid(g.K)]:yOf(KofS[g.k])),go:GC.map(()=>v==2?.42:0),
    h:hOf(v),rows:Object.fromEntries([...allK].map(([id,K])=>[id,{y:ry[id]!=null?ry[id]:(v==0?MID:yOf(H)),o:ry[id]!=null&&v>0?1:0}])),kl:v==0?1:0}};
  const lerp=(a,b,u)=>a+(b-a)*u,mix=(A,B,u)=>({h:lerp(A.h,B.h,u),y:A.y.map((y,i)=>lerp(y,B.y[i],u)),gy:A.gy.map((y,i)=>lerp(y,B.gy[i],u)),go:A.go.map((o,i)=>lerp(o,B.go[i],u)),
    rows:Object.fromEntries(Object.keys(A.rows).map(id=>[id,{y:lerp(A.rows[id].y,B.rows[id].y,u),o:lerp(A.rows[id].o,B.rows[id].o,u)}])),kl:lerp(A.kl,B.kl,u)});
  const col=K=>{const u=Math.min(Math.abs(dist(K))/4,1),a=[207,227,245],b=[244,197,138];return'rgb('+a.map((x,i)=>Math.round(lerp(x,b[i],u))).join(',')+')'};
  const kName=K=>tkKName(K,ton,mo),kSub=id=>ghostIds.has(id)?tr('tkGhostK'):id==tkKid(H)?tr('tkHome'):(d=>d==0?tr('tkRel'):(d>0?'+':'−')+Math.abs(d)+' '+tr('tkFifths'))(dist(allK.get(id)));
  const degLoc=(k,K)=>{const e=evOf[k],c=S.s[k];if(!e)return c[3];return e.cls=='pas'?tr('tkPas'):tkDegT(e.r,e.q,K,c[3])};
  const degBk=k=>{try{return bkSlot(S.s[k],k,S)}catch(er){return S.s[k][3]}};
  /* one piece of line */
  function piece(i,y,op,K,ghost,kl,nextY){const p=PC[i],c=S.s[p.k],f=fnOf(p.k,K),x0=xb(p.a)+4,x1=xb(p.b)-4,pas=evOf[p.k]&&evOf[p.k].cls=='pas';
    const nx=PC[i+1],nf=nx&&p.last?fnOf(nx.k,KofS[nx.k]):null,same=nx&&Math.abs((nextY==null?y:nextY)-y)<1;let s='';
    const fill=P0[f];
    if(f=='T'&&p.first&&resolved(p.k)){const xc=x0+RR;s=`<rect x="${xc+RR-1}" y="${y-HW}" width="${Math.max(2,x1-xc-RR+1)}" height="${HW*2}" rx="${HW}" fill="${fill}"/><circle cx="${xc}" cy="${y}" r="${RR}" fill="#fff" stroke="${fill}" stroke-width="3"/><circle cx="${xc}" cy="${y}" r="3" fill="${fill}"/>`}
    else if(f=='D'&&p.last&&!ghost&&!dimFn(c,p.k,S)&&nf!='T'&&(!c[6]||!c[10])){const xr=x1-RR;s=`<rect x="${x0}" y="${y-HW}" width="${Math.max(2,xr-RR-x0-2)}" height="${HW*2}" rx="2" fill="${fill}"/><g class="g2ev"><title>${esc(LANG=='it'?'Cadenza evitata: il bersaglio atteso non arriva':'Avoided cadence: the expected target does not arrive')}</title><circle cx="${xr}" cy="${y}" r="${RR}" fill="#ecebe6" stroke="${fill}" stroke-width="2.2" stroke-dasharray="3.5 3"/><path d="M${xr-3.5},${y-3.5} l7,7 M${xr+3.5},${y-3.5} l-7,7" stroke="${fill}" stroke-width="1.8" stroke-linecap="round"/></g>`}
    else if((f=='S'||f=='D')&&p.last){const tgt=!ghost&&same&&nf=='T'&&f=='D'&&resolved(nx.k),nest=!ghost&&same&&f=='S'&&nf=='D',xe=tgt?xb(p.b)+4-1:nest?xb(p.b)+2:x1+2;
      const notch=!ghost&&p.first&&f=='D'&&p.k>0&&role(p.k-1)=='S'&&PC[i-1]&&PC[i-1].last,st=notch?xb(p.a)+5-TIP:x0;
      s=`<path d="M${st},${y-HW} L${xe-TIP},${y-HW} L${xe},${y} L${xe-TIP},${y+HW} L${st},${y+HW} ${notch?`L${st+TIP},${y} `:''}Z" fill="${fill}"/>`}
    else s=`<rect x="${x0}" y="${y-HW}" width="${Math.max(2,x1-x0)}" height="${HW*2}" rx="${f=='O'?HW:2}" fill="${fill}"${pas?' fill-opacity=".55"':''}/>`;
    const lb=ghost?degLoc(p.k,K):null,dl=degLoc(p.k,K),dk=degBk(p.k),cxm=(xb(p.a)+xb(p.b))/2;
    const deg=ghost?`<text class="tm2d" x="${cxm}" y="${y+24}">${esc(lb)}</text>`:dl==dk?`<text class="tm2d" x="${cxm}" y="${y+24}">${esc(dl)}</text>`:`<text class="tm2d" x="${cxm}" y="${y+24}" opacity="${kl.toFixed(3)}">${esc(dk)}</text><text class="tm2d" x="${cxm}" y="${y+24}" opacity="${(1-kl).toFixed(3)}">${esc(dl)}</text>`;
    return`<g class="tm2c" data-pk="${p.k}"${op<1?` opacity="${op.toFixed(3)}"`:''}><rect class="tm2hit" x="${xb(p.a)}" y="${y-34}" width="${xb(p.b)-xb(p.a)}" height="64"/>${s}<text class="tm2s" x="${cxm}" y="${y-13}">${esc(transSym(c[0],ton,mo))}</text>${deg}</g>`}
  const SECB={};{let pv=null;S.s.forEach(c=>{if(c[12]!=null&&c[12]!==pv){const b=c[1]/bpb;if(Math.abs(b-Math.round(b))<1e-6)SECB[Math.round(b)]=c[12]}if(c[12]!=null)pv=c[12]})}
  let cur=target(host?g2MapV():TKV.v);
  function draw(st){let o=`<defs><linearGradient id="tm2g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${VH}">`;
    const rs=Object.entries(st.rows).filter(([,r])=>r.o>0.01).sort((a,b)=>a[1].y-b[1].y);
    (rs.length?rs:[[tkKid(H),{y:MID}]]).forEach(([id,r])=>o+=`<stop offset="${Math.max(0,Math.min(1,r.y/VH)).toFixed(4)}" stop-color="${col(allK.get(id)||H)}"/>`);
    const bgs=`<rect width="100%" height="${VH}" fill="#ecebe6"/><rect width="100%" height="${VH}" fill="url(#tm2g)" opacity="${(1-st.kl).toFixed(3)}"/>`;
    o+=`</linearGradient></defs>`+bgs;
    /* ruler: bar numbers, a thin line every 4 bars */
    for(let b=0;b<=nb;b++){const x=xb(b*bpb);o+=b%4==0?`<line x1="${x}" x2="${x}" y1="${HD-8}" y2="${VH}" class="tm2r4"/>`:`<line x1="${x}" x2="${x}" y1="${HD-8}" y2="${HD-1}" class="tm2r1"/>`;if(b<nb)o+=`<text x="${x+4}" y="${HD-12}" class="tm2bn">${b+1}</text>`+(SECB[b]?`<text x="${x+24}" y="${HD-12}" class="tm2sec">${esc(SECB[b])}</text>`:'')}
    Object.entries(st.rows).forEach(([id,r])=>{if(r.o>0.01)o+=`<line x1="0" x2="${W}" y1="${r.y}" y2="${r.y}" class="tm2row" opacity="${r.o.toFixed(3)}"/>`});
    if(st.kl>0.01)o+=`<line x1="0" x2="${W}" y1="${MID}" y2="${MID}" class="tm2row" opacity="${st.kl.toFixed(3)}"/>`;
    /* key changes: dashed jump */
    for(let i=0;i<PC.length-1;i++){const y=st.y[i],ny=st.y[i+1];if(Math.abs(ny-y)>1){const x=xb(PC[i].b);o+=`<path d="M${x-6},${y} C${x+8},${y} ${x-6},${ny} ${x+6},${ny}" class="tm2jump"/>`}}
    GC.forEach((g,j)=>{if(st.go[j]>0.01){const i=PC.findIndex(p=>p.k==g.k);PC.forEach((p,ii)=>{if(p.k==g.k)o+=piece(ii,st.gy[j],st.go[j],g.K,true,0,null)})}});
    PC.forEach((p,i)=>o+=piece(i,st.y[i],1,KofS[p.k],false,st.kl,st.y[i+1]));
    const sv=$('tm2-svg');if(!sv)return false;sv.setAttribute('width',W);sv.setAttribute('height',st.h);sv.setAttribute('viewBox',`0 0 ${W} ${st.h}`);sv.innerHTML=o;
    let l=`<defs><linearGradient id="tm2gl" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${VH}">`;(rs.length?rs:[[tkKid(H),{y:MID}]]).forEach(([id,r])=>l+=`<stop offset="${Math.max(0,Math.min(1,r.y/VH)).toFixed(4)}" stop-color="${col(allK.get(id)||H)}"/>`);
    l+=`</linearGradient></defs><rect width="100%" height="${VH}" fill="#ecebe6"/><rect width="100%" height="${VH}" fill="url(#tm2gl)" opacity="${(1-st.kl).toFixed(3)}"/>`;
    Object.entries(st.rows).forEach(([id,r])=>{if(r.o>0.01)l+=`<g opacity="${r.o.toFixed(3)}"><text x="8" y="${r.y-3}" class="tm2kn">${esc(kName(allK.get(id)))}</text><text x="8" y="${r.y+12}" class="tm2ks">${esc(kSub(id))}</text></g>`});
    if(st.kl>0.01)l+=`<g opacity="${st.kl.toFixed(3)}"><text x="8" y="${MID-3}" class="tm2kn">${esc(kName(H))}</text><text x="8" y="${MID+12}" class="tm2ks">${esc(tr('tkHome'))}</text></g>`;
    const lg=$('tm2-leg');lg.setAttribute('height',st.h);lg.setAttribute('width',(lg.parentElement&&lg.parentElement.clientWidth)||112);lg.innerHTML=l;return true}
  draw(cur);
  let raf=0;TK2.anim=v=>{const from=cur,to=target(v);cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion: reduce)').matches){cur=to;draw(cur);return}
    const t0=performance.now(),D=700,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,step=now=>{const u=Math.min(1,(now-t0)/D);cur=mix(from,to,ease(u));if(!draw(cur))return;if(u<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
  const info=k=>{const c=S.s[k],K=KofS[k],bar=Math.floor(c[1]/bpb+1e-6)+1;if(!$('tk-info'))return;$('tk-info').innerHTML=`<b>${esc(tr('bar'))} ${bar}</b> · <b>${esc(transSym(c[0],ton,mo))}</b> · Berklee: <b>${esc(degBk(k))}</b> · ${esc(degLoc(k,K))} ${esc(tr('tkIn'))} ${esc(kName(K))}`};
  const els=k=>[...$('tm2-svg').querySelectorAll(`.tm2c[data-pk="${k}"]`)];
  if(host)return;$('tm2-svg').onclick=e=>{const g=e.target.closest('[data-pk]');if(!g)return;const k=+g.dataset.pk,c=S.s[k];info(k);play([{notes:c[11],beats:Math.min(c[2],4),el:g}],TU.bass,transSym(c[0],ton,mo))};
  $('tk-play').onclick=()=>{if(playing){stopAll();return}const sc=$('tk-scr');play(S.s.map((c,k)=>({notes:c[11],beats:c[2],on:()=>{info(k);els(k).forEach(x=>x.classList.add('now'));setTimeout(()=>els(k).forEach(x=>x.classList.remove('now')),c[2]*spb()*1000);const x=xb(c[1]);if(x<sc.scrollLeft+40||x>sc.scrollLeft+sc.clientWidth*.7)sc.scrollTo({left:Math.max(0,x-sc.clientWidth*.25),behavior:'smooth'})}})),TU.bass,t[0])}}
{const st=document.createElement('style');st.textContent=`.tm2 .tkwrap{background:#ecebe6}.tm2leg{flex:0 0 112px;border-right:1px solid var(--line);overflow:hidden}.tm2leg svg{display:block}.tm2 .tkscr{overflow-x:auto;flex:1}.tm2 .tkscr svg{display:block}
.tm2s{font:700 14px Inter,system-ui,sans-serif;fill:#262626;text-anchor:middle}.tm2d{font:500 12px Inter,system-ui,sans-serif;fill:#4d4d4d;text-anchor:middle}.tm2bn{font:600 11px Inter,system-ui,sans-serif;fill:#6b6b6b}
.tm2r4{stroke:#000;stroke-opacity:.17}.tm2r1{stroke:#000;stroke-opacity:.25}.tm2row{stroke:#000;stroke-opacity:.08}.tm2jump{fill:none;stroke:#3b3b3b;stroke-width:1.3;stroke-dasharray:3 3}
.tm2sec{font:700 12px Inter,system-ui,sans-serif;fill:#6a4b16}.tm2kn{font:700 11.5px Inter,system-ui,sans-serif;fill:#333}.tm2ks{font:500 10.5px Inter,system-ui,sans-serif;fill:#666}.tm2hit{fill:transparent;cursor:pointer}.tm2c.now .tm2hit{fill:#fff;fill-opacity:.55}.tm2c.now .tm2s{fill:#b3261e}
.tm2 .tkwrap{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:stretch}.tm2 .tm2leg{flex:0 0 112px!important;width:112px;display:block!important}.tm2 .tkscr{flex:1 1 auto!important;min-width:0}
.tm2 #tk-mode{margin-left:6px}@media(max-width:600px){.tm2leg{flex-basis:96px}.tm2 #tk-mode{margin-left:0;max-width:100%;overflow-x:auto}.tm2 #tk-mode button{white-space:nowrap}}`;document.head.appendChild(st)}


{const st=document.createElement('style');st.textContent='@media(min-width:1000px){#t-body>.panel.thead{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}#t-body>.panel.thead>*{margin-top:0!important;margin-bottom:0!important}#t-body>.panel.thead>.hd{flex:0 1 auto;flex-wrap:nowrap}#t-body>.panel.thead>.hd .note{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#t-body>.panel.thead>.tabs{display:flex!important;margin:0!important}#t-body>.panel.thead>.fbrow{display:flex!important;border:0;padding:0!important;margin:0 0 0 auto!important}#t-body>.panel.thead>:not(.hd):not(.tabs):not(.fbrow){flex-basis:100%;order:5}}.tback{border:0;background:none;padding:0 6px 0 0;min-height:0;font-size:22px;line-height:1;color:var(--mute);cursor:pointer}.tback:hover{color:var(--ink)}';document.head.appendChild(st)}
{const st=document.createElement('style');st.textContent='.tnotal{display:inline-flex;align-items:center;gap:6px;margin:0}.tnotal select{padding:5px 8px;font-size:14px;height:auto;min-height:0;width:auto}';document.head.appendChild(st)}

/* Trascrivi (17/12): una sigla vale come giusta se è giusto l'accordo di base, anche con tensioni diverse; diminuito con o senza settima */
function txSame(a,b){const n=x=>x=='o'?'o7':x;return n(a)==n(b)}
{const st=document.createElement('style');st.textContent='.txdock{position:fixed;display:none;z-index:60;background:var(--paper,#fff);border:1px solid var(--line);border-radius:10px;padding:5px;box-shadow:0 8px 26px rgba(0,0,0,.18);max-width:min(470px,96vw)}.txdock.open{display:block}.txdock .acts{margin:0 0 4px;gap:4px;flex-wrap:nowrap}.txdock .vl{display:none}.txdock button{padding:3px 7px;min-height:0;font-size:13px;line-height:1.3}.txdock .palette{margin-top:0;gap:3px}.txdock .palette>div{display:flex;flex-wrap:wrap;gap:3px}.txhome{font-size:17px;line-height:1}.tc.okt .txsol{opacity:.75}';document.head.appendChild(st)}

/* Brani consigliati (17/12): in fondo alla pagina del brano, brani dello stesso livello e dello stesso repertorio, prima quelli non ancora aperti */
function tuneRecHtml(i){const t=T[i];if(!t)return'';const seen=new Set(SEEN||[]);
  const L=T.map((x,j)=>j).filter(j=>j!=i&&T[j][8]==t[8]&&REP(j)==REP(i)&&!NF(j)).sort((a,b)=>(seen.has(a)-seen.has(b))||(T[b][6]-T[a][6]));
  let pick=L.slice(0,4);if(pick.length<4)pick=pick.concat(T.map((x,j)=>j).filter(j=>j!=i&&!pick.includes(j)&&Math.abs(T[j][8]-t[8])==1&&REP(j)==REP(i)&&!NF(j)).slice(0,4-pick.length));
  if(!pick.length)return'';const it=LANG=='it';
  return`<div class="panel trec"><h3 style="margin:0 0 4px">${esc(it?'Brani consigliati':'Recommended tunes')}</h3><p class="note" style="margin:0 0 10px">${esc(it?'Hai finito questo brano? Ecco altri brani dello stesso livello':'Done with this tune? Here are more tunes at the same level')} (${dots(t[8])}).</p><div class="trecl">${pick.map(j=>`<button class="trecb" data-go="tune-${j}"><b>${esc(T[j][0])}</b><span class="note">${esc(T[j][1])} · ${dots(T[j][8])}${seen.has(j)?' · '+esc(it?'già aperto':'opened'):''}</span></button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.trecb[data-go]');if(!b)return;stopAll();location.hash=b.dataset.go;window.scrollTo({top:0})});
{const st=document.createElement('style');st.textContent='.trec{margin-top:16px}.trecl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.trecb{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px 12px;border-radius:10px}';document.head.appendChild(st)}

/* Trascrivi: il pannello dei comandi compare come popup sotto la casella attiva e sparisce quando si esce */
function txDockPos(inp){const d=$('tx-dock');if(!d||!inp||!d.classList.contains('open'))return;const r=inp.getBoundingClientRect(),h=d.offsetHeight,w=d.offsetWidth,plh=($('player')||{}).offsetHeight||64;
  let top=r.bottom+6;if(top+h>innerHeight-plh-6)top=Math.max(6,r.top-h-6);let left=Math.min(Math.max(6,r.left),innerWidth-w-6);d.style.top=top+'px';d.style.left=left+'px'}
function txDockShow(inp){const d=$('tx-dock');if(!d)return;d.classList.add('open');TXD=inp;txDockPos(inp);d.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}}
function txDockHide(){const d=$('tx-dock');if(!d)return;const a=document.activeElement;if(a&&(a.classList.contains('tin')||d.contains(a)))return;d.classList.remove('open');TXD=null}
var TXD=null;addEventListener('scroll',()=>{if(TXD)txDockPos(TXD)},{passive:true});addEventListener('resize',()=>{if(TXD)txDockPos(TXD)});

/* Diminuiti (17/12, Berklee "The Diminished Seventh Chord"): si indicano con il grado della fondamentale nella tonalità.
   asc = diminuito ascendente, funzione di dominante secondaria (VII°7 del bersaglio: #I°7 ≈ V7(b9)/II, #II°7 ≈ V7/III, #V°7 ≈ V7/VI;
   #IV°7 di solito va a I/5, #II°7 anche a I/3). desc = discendente di passaggio (bIII°7 → II-7, bVI°7 → V-7). aux = ausiliario (I°7, V°7). */
function dimFn(c,i,S){const sym=pretty(c[0]||'');if(!/^[A-G][b#]?(o7?|°7?|dim7?)(\/|$)/.test(sym))return null;
  const t=TU.i>=0&&T[TU.i]?T[TU.i]:null;if(!t)return null;const ton=t[3],rt=x=>{const m=pretty(x[0]).match(/^([A-G][b#]?)/);return m?pcOf(m[1]):null},
    bs=x=>{const m=pretty(x[0]).match(/\/([A-G][b#]?)$/);return m?pcOf(m[1]):rt(x)},rel=p=>(p-ton+120)%12,
    SH=['I','#I','II','#II','III','IV','#IV','V','#V','VI','#VI','VII'],FL=['I','bII','II','bIII','III','IV','bV','V','bVI','VI','bVII','VII'],
    nx=S&&i!=null?S.s[i+1]:null,pv=S&&i!=null?S.s[i-1]:null,r=rt(c),it=LANG=='it',Q=/^[A-G][b#]?(o|°|dim)7/.test(sym)?'o7':'o',set=(Q=='o7'?[0,3,6,9]:[0,3,6]).map(k=>(r+k)%12);
  if(r==null)return null;
  if(nx){const tb=bs(nx),tr0=rt(nx);if(tb!=null&&set.includes((tb+11)%12)&&tr0!=r){const ad=SH[rel(tb+11)],slash=tb!=tr0,deg=CPN[rel(tr0)],
      tgt=slash?deg+'/'+(rel(tb)-rel(tr0)+12)%12:deg,tlab=slash?(deg+'/'+({4:'3',3:'3',7:'5',10:'7',11:'7'}[(tb-tr0+12)%12]||'?')):deg;
      return{k:'asc',lab:ad+Q,txt:(it?'diminuito ascendente → ':'ascending diminished → ')+tlab+(slash?'':(it?' (funzione di dominante, ≈ V7(b9)':' (dominant function, ≈ V7(b9)')+(deg=='I'?'':'/'+deg)+')')}}
    const nr=rt(nx);if(nr!=null&&(r-nr+12)%12==1)return{k:'desc',lab:FL[rel(r)]+Q,txt:(it?'diminuito discendente, di passaggio → ':'descending (passing) diminished → ')+FL[rel(nr)]}}
  if((nx&&rt(nx)==r)||(pv&&rt(pv)==r))return{k:'aux',lab:FL[rel(r)]+Q,txt:it?'diminuito ausiliario (abbellisce l’accordo con la stessa fondamentale)':'auxiliary diminished (embellishes the chord on the same root)'};
  return{k:'',lab:FL[rel(r)]+Q,txt:''}}

/* Musica classica (18/12): nuovo repertorio 'cls'; nelle statistiche si può escludere */
TX.it.repCls='Musica classica';TX.en.repCls='Classical music';TX.it.stNoCls='Escludi la musica classica dalle statistiche';TX.en.stNoCls='Leave classical music out of the statistics';
ST.nocls=store.get('jc-nocls','1')=='1';
{const st=document.createElement('style');st.textContent='.stcls{display:flex;align-items:center;gap:6px;margin:0 0 12px}';document.head.appendChild(st)}

/* ===== Distanza tonale (19/12/2026): spazio tonale di Lerdahl, distanza di ogni accordo dal I di casa =====
   delta = i (regioni sul circolo delle quinte) + j (fondamentali sul circolo, diatonico se possibile) + k (note non comuni nello spazio di base).
   Regione = area della Mappa tonale (tkInfer) se l'accordo vi è diatonico, altrimenti la regione più vicina che lo contiene (cammino più breve).
   Accordi ridotti alla triade (7, estensioni e alterazioni non contano). */
const TD_SC={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,11]};
const TD_TRI={maj:[0,4,7],dom:[0,4,7],'':[0,4,7],min:[0,3,7],hd:[0,3,6],dim:[0,3,6],aug:[0,4,8]};
const tdScale=K=>TD_SC[K.m].map(x=>(x+K.p)%12);
const tdTri=(r,q)=>(TD_TRI[q]||TD_TRI.maj).map(x=>(x+r)%12);
const tdFits=(r,q,K)=>{const s=tdScale(K);return tdTri(r,q).every(x=>s.includes(x))};
function tdBasic(r,q,K){const t=tdTri(r,q);return[[r],[r,t[2]],t,tdScale(K)]}
function tdK(x,y){let k=0;y.forEach((L,l)=>{L.forEach(p=>{if(!x[l].includes(p))k++})});return k}
function tdJ(rx,ry,K){const s=tdScale(K),ix=s.indexOf(rx),iy=s.indexOf(ry);
  if(ix>=0&&iy>=0){const n=((iy-ix)*2%7+7)%7;return Math.min(n,7-n)}
  const n=((ry-rx)*7%12+12)%12;return Math.min(n,12-n)}
function tdDelta(x,y){/* x,y = {r,q,K} */return Math.abs(tkDist(y.K,x.K)-tkDist(x.K,x.K))+tdJ(x.r,y.r,y.K)+tdK(tdBasic(x.r,x.q,x.K),tdBasic(y.r,y.q,y.K))}
function tdHomeOf(H){return{r:H.p,q:H.m=='m'?'min':'maj',K:H}}
/* distance of chord event e from the home tonic; Kc = context region */
function tdChord(e,H,Kc){const x=tdHomeOf(H);let best=null;
  const cands=Kc&&tdFits(e.r,e.q,Kc)?[Kc]:TK_KEYS.filter(K=>tdFits(e.r,e.q,K));
  cands.forEach(K=>{const d=tdDelta(x,{r:e.r,q:e.q,K});if(!best||d<best.d||(d==best.d&&Math.abs(tkDist(K,H))<Math.abs(tkDist(best.K,H))))best={d,K}});
  return best||{d:0,K:H}}
/* per-slot distances and per-tune summary */
var TDC={};
function tdTune(i){if(TDC[i])return TDC[i];const t=T[i],S=SONGS[i];if(!S)return null;let R;try{R=tkInfer(S,t[4],t[3])}catch(er){return null}
  const H=R.H,sl=new Array(S.s.length).fill(null);
  R.ev.forEach(e=>{const b=tdChord(e,H,e.pass?null:e.K);e.ks.forEach(k=>sl[k]={d:b.d,K:b.K,A:e.K})});
  let tot=0,sum=0,out=0,mx=0,mk=-1;S.s.forEach((c,k)=>{const v=sl[k];if(!v)return;const w=c[2]||0;tot+=w;sum+=v.d*w;if(tkKid(v.A)!=tkKid(H))out+=w;if(v.d>mx){mx=v.d;mk=k}});
  const nA=new Set(sl.filter(Boolean).map(v=>tkKid(v.A))).size;
  return TDC[i]={sl,H,mean:tot?sum/tot:0,max:mx,maxK:mk,out:tot?out/tot:0,areas:nA}}
TX.it.tdBtn='Distanza';TX.en.tdBtn='Distance';
TX.it.tdT='Distanza tonale di ogni accordo dal I della tonalità d’impianto (spazio tonale di Lerdahl)';TX.en.tdT='Tonal distance of each chord from the home I (Lerdahl’s tonal pitch space)';
TX.it.tdCurve='Curva della distanza tonale: clicca un picco per andare all’accordo';TX.en.tdCurve='Tonal distance curve: click a peak to go to the chord';
TX.it.tdTip=(a,b,c)=>'Distanza '+a+' · '+b+' · regione '+c;TX.en.tdTip=(a,b,c)=>'Distance '+a+' · '+b+' · region '+c;
TX.it.tdInfo='Distanza dal I';TX.en.tdInfo='Distance from I';TX.it.degOf='di';TX.en.degOf='of';TX.it.anLab='Analisi';TX.en.anLab='Analysis';
TX.it.tdSum='Distanza tonale';TX.en.tdSum='Tonal distance';
TX.it.tdMax='massima';TX.en.tdMax='max';TX.it.tdMean='media';TX.en.tdMean='mean';TX.it.tdOut='fuori casa';TX.en.tdOut='away from home';TX.it.tdAreas='aree';TX.en.tdAreas='areas';
HELP.it.tdist=['Distanza tonale','<p>Il numero misura quanto ogni accordo è lontano dall’accordo di tonica della tonalità d’impianto, secondo lo <b>spazio tonale di Lerdahl</b> (Tonal Pitch Space, 2001; Lerdahl e Krumhansl 2007).</p><p>È la somma di tre parti: <b>i</b> = passi sul circolo delle quinte tra la tonalità d’impianto e la regione dell’accordo; <b>j</b> = passi sul circolo delle quinte tra le due fondamentali; <b>k</b> = note nuove rispetto all’accordo di tonica, contate a quattro livelli (fondamentale, quinta, triade, scala).</p><p>Esempi in Do: Do = 0, Sol o Fa = 5, Lam o Mim = 7, Rem = 8, Db7 (sostituto di tritono) = 16. Conta solo la triade: settime ed estensioni non cambiano il valore.</p><p>La regione è l’area della Mappa tonale quando l’accordo vi appartiene; altrimenti la regione più vicina che lo contiene.</p><p>Nella Scheda armonica: distanza massima, media (pesata sulla durata), percentuale di tempo fuori dall’area di casa, numero di aree.</p>'];
HELP.en.tdist=['Tonal distance','<p>The number measures how far each chord is from the tonic chord of the home key, in <b>Lerdahl’s tonal pitch space</b> (Tonal Pitch Space, 2001; Lerdahl & Krumhansl 2007).</p><p>It adds three parts: <b>i</b> = steps on the circle of fifths between the home key and the chord’s region; <b>j</b> = steps on the circle of fifths between the two roots; <b>k</b> = new notes compared with the tonic chord, counted on four levels (root, fifth, triad, scale).</p><p>Examples in C: C = 0, G or F = 5, Am or Em = 7, Dm = 8, Db7 (tritone substitute) = 16. Only the triad counts: sevenths and extensions do not change the value.</p><p>The region is the Key map area when the chord belongs to it; otherwise the nearest region that contains it.</p><p>In the Harmonic profile: maximum, mean (weighted by duration), share of time away from the home area, number of areas.</p>'];
TU.td=store.get('jc-tdist','0')=='1';
var TDV=null;
function tdApply(i,S,bpb,nb,ton,mo,go){const D=tdTune(i);if(!D){TDV=null;return}const pts=[];
  S.s.forEach((c,k)=>{const v=D.sl[k];if(!v)return;const tip=tr('tdTip',v.d,transSym(c[0],ton,mo)+' ('+c[3]+')',tkKName(v.K,ton,mo));pts.push({x:c[1]/bpb/nb,v:v.d,k,tip})});
  TDV={pts,go,D};if(TU.td)tdCurveDraw()}
function tdCurveDraw(){const el=$('tdcurve');if(!el||!TDV)return;const W=Math.max(200,el.clientWidth||700),H=56,B=H-4,top=20,y=v=>B-Math.min(v,top)*(B-6)/top;
  const pts=TDV.pts;if(pts.length<2){el.innerHTML='';return}
  /* steps: a chord keeps its value for its whole duration */
  let d='';pts.forEach((p,j)=>{const x0=j?p.x*W:0,x1=pts[j+1]?pts[j+1].x*W:W;d+=(j?' L':'M')+x0.toFixed(1)+','+y(p.v).toFixed(1)+' L'+x1.toFixed(1)+','+y(p.v).toFixed(1)});
  const hi=Math.max(12,Math.max(...pts.map(p=>p.v))-2);
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;display:block" role="img" aria-label="${esc(tr('tdCurve'))}"><line x1="0" y1="${B}" x2="${W}" y2="${B}" stroke="var(--line)"/>${[5,10,15].map(v=>`<line x1="0" y1="${y(v)}" x2="${W}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="2 4"/><text x="${W-2}" y="${y(v)-2}" text-anchor="end" font-size="9" fill="var(--mute)">${v}</text>`).join('')}<path d="${d} L${W},${B} L0,${B} Z" fill="#7A5BC7" fill-opacity=".13"/><path d="${d}" fill="none" stroke="#7A5BC7" stroke-width="2" stroke-linejoin="round"/>${pts.map((p,j)=>{const x0=j?p.x*W:0,x1=pts[j+1]?pts[j+1].x*W:W;return`<rect x="${x0.toFixed(1)}" y="0" width="${Math.max(1,x1-x0).toFixed(1)}" height="${H}" fill="transparent" data-tdk="${p.k}" style="cursor:pointer"><title>${esc(p.tip)}</title></rect>`+(p.v>=hi&&(!pts[j-1]||pts[j-1].v!=p.v)?`<circle cx="${((x0+x1)/2).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4" fill="#4B3591" pointer-events="none"/>`:'')}).join('')}</svg>`;
  el.onclick=e=>{const c=e.target.closest('[data-tdk]');if(c)TDV.go(+c.dataset.tdk)}}
addEventListener('resize',()=>{if(TU.td&&$('tdcurve')&&!$('tdcurve').hidden)tdCurveDraw()});
function tdSumHtml(i){const D=tdTune(i);if(!D)return'';return`<p class="note tdsum"><b>${esc(tr('tdSum'))}</b> <button class="q" data-help="tdist" aria-label="?">?</button><br>${esc(tr('tdMax'))} <b>${D.max}</b> · ${esc(tr('tdMean'))} <b>${D.mean.toFixed(1).replace('.',LANG=='it'?',':'.')}</b> · ${esc(tr('tdOut'))} <b>${Math.round(D.out*100)}%</b> · ${esc(tr('tdAreas'))} <b>${D.areas}</b></p>`}
{const st=document.createElement('style');st.textContent='#tdcurve{height:56px;margin:-6px 0 14px;width:100%}.tdsum{margin:0 0 12px}';document.head.appendChild(st)}
/* Indovina (20/12): stessa grafica della Mappa tonale (linee T3: II rosa, V rosso con punta, I verde con bersaglio) */
const TKP={S:'#ec9a86',P:'#ec9a86',D:'#b3261e',T:'#2f7d5b',O:'#8d8a83'};
function tkLine(e,j,K,cls,x,y,BW,f,pv,sym,deg){const x0=x+4,x1=x+BW-4,HW=4.5,TIP=10,R=8,d=(e.r-K.p+12)%12,ton=f=='T'&&(d==0)&&e.q!='dom',
  c=e.cls=='pas'?TKP.O:ton?TKP.T:f=='T'?TKP.O:TKP[f]||TKP.O,tgt=ton&&pv&&tkFn(pv,K,false,e)=='D',gh=cls=='ghc';let g;
  if(tgt){g=`<rect x="${x0+2*R-1}" y="${y-HW}" width="${x1-x0-2*R+1}" height="${HW*2}" rx="${HW}" fill="${c}"/><circle cx="${x0+R}" cy="${y}" r="${R}" fill="#fff" stroke="${c}" stroke-width="3"/><circle cx="${x0+R}" cy="${y}" r="2.6" fill="${c}"/>`}
  else if(f=='S'||f=='P'||f=='D')g=`<path d="M${x0},${y-HW} L${x1-TIP},${y-HW} L${x1+2},${y} L${x1-TIP},${y+HW} L${x0},${y+HW} Z" fill="${c}"/>`;
  else g=`<rect x="${x0}" y="${y-HW}" width="${x1-x0}" height="${HW*2}" rx="${HW}" fill="${c}"/>`;
  return`<g class="tkc tkl3 ${cls||''}" data-tkj="${j}" data-tkk="${tkKid(K)}"${gh?' opacity=".42"':''}><rect class="tkhit" x="${x}" y="${y-30}" width="${BW}" height="58"/>${g}<text x="${x+BW/2}" y="${y-15}" class="tks">${esc(sym)}</text><text x="${x+BW/2}" y="${y+18}" class="tkd">${esc(deg)}</text></g>`}
function tkOpt(x,y,w,q,sym){const c=q=='dom'?TKP.D:q=='min'||q=='hd'?TKP.S:q=='maj'?TKP.T:TKP.O;
  return`<rect class="tkhit" x="${x}" y="${y-12}" width="${w}" height="22"/><rect x="${x}" y="${y+1}" width="${w}" height="6" rx="3" fill="${c}"/><text x="${x+w/2}" y="${y-6}" class="tkpt">${esc(sym)}</text>`}
{const st=document.createElement('style');st.textContent='.tkg3 .tkscr{background:#ecebe6}.tkg3 .tkband,.tkg3 .tkband2{fill:transparent}.tkg3 .tkband2{fill:#000;fill-opacity:.025}.tkhit{fill:transparent;cursor:pointer}.tkl3.cur .tkhit{fill:#fff;fill-opacity:.7;stroke:#E24B4A;stroke-width:1.6;rx:8}.tkl3.now .tkhit{fill:#fff;fill-opacity:.6}.tkg3 .tko.ok .tkhit{fill:#d7f0e1}.tkg3 .tko.no .tkhit{fill:#f8d8d4}.tkg3 .tks{font-weight:700}';document.head.appendChild(st)}

/* ===== Griglia nuova (20/12, prototipo): stessa grafica della Mappa tonale (linee T3, gradi Berklee), a righe di 8 battute o per sezione ===== */
var G2=true,G2L=store.get('jc-grid2v','h'),G2M=store.get('jc-g2map','0')=='1';
if(document.body)document.body.classList.toggle('g2on',G2);else document.addEventListener('DOMContentLoaded',()=>document.body.classList.toggle('g2on',G2));
function g2MapV(){return G2M?(TKV.v==2?2:1):0}
function g2Fn(S,k){const c=S.s[k];if(!c)return'O';const D=dimFn(c,k,S);if(D)return D.k=='asc'?'D':'O';if(c[4]=='v'||c[4]=='vn'||c[4]=='bd'||c[4]=='bl')return'D';if(c[4]=='ii')return'S';
  if(/^I(?![IV])/.test(c[3])||(c[6]&&c[8]=='I'))return'T';return'O'}
function g2Prev(b){const S=SONGS[TU.i],bp=S.bpb;let r=null;S.s.forEach(c=>{if(c[1]<b*bp-1e-6)r=c[12]});return r}
function g2Html(S,ton,mo,bpb,nb,NB){const HZ=NB=='h';NB=HZ?nb:NB||4;const P={S:'#ec9a86',D:'#b3261e',T:'#2f7d5b',O:'#8d8a83'},HW=6,TIP=12,RR=10,L=HZ?8:34,W=HZ?L+nb*150+8:NB==8?1000:740,BW=HZ?150:(W-L-6)/NB,RH=HZ?104:96;
  const PC=[];S.s.forEach((c,k)=>{let a=c[1];const end=c[1]+c[2];let first=true;while(a<end-1e-6){const b=Math.min(end,(Math.floor(a/bpb+1e-6)+1)*bpb);PC.push({k,a,b,first,last:b>=end-1e-6,bar:Math.floor(a/bpb+1e-6)});a=b;first=false}});
  /* rows: a new row every 8 bars or when a section starts */
  const secAt=b=>{const c=S.s.find(c=>Math.abs(c[1]-b*bpb)<1e-6);return c?c[12]:null};const rows=[];let cur=null,prevSec=null;
  for(let b=0;b<nb;b++){const sc=secAt(b),newSec=sc!=null&&sc!==prevSec;if(!cur||cur.bars.length>=NB||(newSec&&!HZ)){cur={bars:[],sec:newSec?sc:''};rows.push(cur)}cur.bars.push(b);if(sc!=null)prevSec=sc}
  const res=k=>{const c=S.s[k-1];return c&&g2Fn(S,k-1)=='D'&&g2Fn(S,k)=='T'};
  let h='';rows.forEach(r=>{const b0=r.bars[0],xb=t=>L+(t/bpb-b0)*BW,y=RH/2+6,ps=PC.map((p,i)=>[p,i]).filter(([p])=>r.bars.includes(p.bar));
    let s=`<svg class="g2row${HZ?' g2h':''}" viewBox="0 0 ${W} ${RH}"${HZ?` style="width:${W}px;height:${RH}px"`:''} role="img"><rect width="${W}" height="${RH}" fill="#ecebe6"/>`+(r.sec&&!HZ?`<text x="8" y="${y+5}" class="g2sec">${esc(r.sec)}</text>`:'');
    r.bars.forEach((b,j)=>{const x=L+j*BW;if(HZ){const sc=secAt(b);if(sc&&(b==0||S.s.some(c=>Math.abs(c[1]-b*bpb)<1e-6&&c[12]==sc)&&secAt(b)!==g2Prev(b)))s+=`<text x="${x+22}" y="17" class="g2sec" style="font-size:14px">${esc(sc)}</text>`}s+=`<line x1="${x}" x2="${x}" y1="6" y2="${RH-6}" class="g2bl${b%4==0?' g2b4':''}"/><text x="${x+4}" y="17" class="g2bn">${b+1}</text>`});
    s+=`<line x1="${L+r.bars.length*BW}" x2="${L+r.bars.length*BW}" y1="6" y2="${RH-6}" class="g2bl"/>`;
    ps.forEach(([p,i])=>{const k=p.k,c=S.s[k],f=g2Fn(S,k),x0=xb(p.a)+4,x1=xb(p.b)-4,nx=PC[i+1],sameRow=nx&&r.bars.includes(nx.bar),nf=nx&&p.last?g2Fn(S,nx.k):null,cl=P[f];let g='';
      if(f=='T'&&p.first&&res(k)){const xc=x0+RR;g=`<rect x="${xc+RR-1}" y="${y-HW}" width="${Math.max(2,x1-xc-RR+1)}" height="${HW*2}" rx="${HW}" fill="${cl}"/><circle cx="${xc}" cy="${y}" r="${RR}" fill="#fff" stroke="${cl}" stroke-width="3"/><circle cx="${xc}" cy="${y}" r="2.6" fill="${cl}"/>`}
      else if((f=='S'||f=='D')&&p.last&&f=='D'&&(c[6]?!c[10]:nf!='T')&&!dimFn(c,k,S)){const xr=x1-RR;g=`<rect x="${x0}" y="${y-HW}" width="${Math.max(2,xr-RR-x0-2)}" height="${HW*2}" rx="2" fill="${cl}"/><g class="g2ev"><title>${esc(LANG=='it'?'Cadenza evitata: il bersaglio atteso non arriva':'Avoided cadence: the expected target does not arrive')}</title><circle cx="${xr}" cy="${y}" r="${RR}" fill="#ecebe6" stroke="${cl}" stroke-width="2.4" stroke-dasharray="3.5 3"/><path d="M${xr-4},${y-4} l8,8 M${xr+4},${y-4} l-8,8" stroke="${cl}" stroke-width="2" stroke-linecap="round"/></g>`}
      else if((f=='S'||f=='D')&&p.last){const ev=false;const tgt=sameRow&&f=='D'&&nf=='T',nest=sameRow&&f=='S'&&nf=='D',xe=tgt?xb(p.b)+3:nest?xb(p.b)+2:x1+2,notch=p.first&&f=='D'&&k>0&&g2Fn(S,k-1)=='S'&&PC[i-1]&&PC[i-1].last&&r.bars.includes(PC[i-1].bar),st=notch?xb(p.a)+5-TIP:x0;
        g=`<path d="M${st},${y-HW} L${xe-TIP},${y-HW} L${xe},${y} L${xe-TIP},${y+HW} L${st},${y+HW} ${notch?`L${st+TIP},${y} `:''}Z" fill="${cl}"/>`+(ev?`<g class="g2ev"><title>${esc(LANG=='it'?'Cadenza evitata: il bersaglio atteso non arriva':'Avoided cadence: the expected target does not arrive')}</title><circle cx="${xe+RR+2}" cy="${y}" r="${RR-1}" fill="none" stroke="${cl}" stroke-width="2" stroke-dasharray="3 3"/><path d="M${xe+RR-2},${y-4} l8,8 M${xe+RR+6},${y-4} l-8,8" stroke="${cl}" stroke-width="2" stroke-linecap="round"/></g>`:'')}
      else g=`<rect x="${x0}" y="${y-HW}" width="${Math.max(2,x1-x0)}" height="${HW*2}" rx="${f=='O'?HW:2}" fill="${cl}"/>`;
      const cxm=(xb(p.a)+xb(p.b))/2,nar=!HZ&&xb(p.b)-xb(p.a)<70;
      s+=`<g class="g2c" data-s="${k}"><rect class="g2hit" x="${xb(p.a)+1}" y="22" width="${xb(p.b)-xb(p.a)-2}" height="${RH-26}" rx="6"/>${g}<text x="${cxm}" y="${y-16}" class="g2s${nar?' nar':''}">${esc(transSym(c[0],ton,mo))}</text><text x="${cxm}" y="${y+26}" class="g2d${nar?' nar':''}">${esc(TU.nota=='degrees'?c[3]:bkSlot(c,k,S))}</text></g>`});
    h+=s+'</svg>'});return h}
function g2Mount(){const tg=$('tgrid');if(!tg||TU.i<0)return;let box=$('tgrid2');const t=T[TU.i],S=SONGS[TU.i];
  const sw=$('tp-g2');if(!sw){const an=$('tp-an');if(an){an.insertAdjacentHTML('beforebegin',`<button id="tp-g2" class="swb${G2?' on':''}" aria-pressed="${G2}" title="Nuova grafica della Griglia (prototipo)"><span class="sw" aria-hidden="true"></span>${esc(LANG=='it'?'Nuova grafica':'New look')}</button>`);$('tp-g2').insertAdjacentHTML('afterend',`<details class="cmenu" id="tp-g2l"${G2?'':' hidden'}><summary class="cmsum" id="g2-lays" title="${esc(LANG=='it'?'Vista: pagina o striscia':'View: page or strip')}">${esc(LANG=='it'?'Vista':'View')} ▾</summary><div class="cmp">${[['4',LANG=='it'?'Vista pagina':'Page view'],['h',LANG=='it'?'Vista striscia':'Strip view']].map(([k,l])=>`<button data-g2l="${k}" class="${G2L==k?'on':''}" aria-pressed="${G2L==k}">${G2IC[k]} ${esc(l)}</button>`).join('')}</div></details>`);$('tp-g2l').insertAdjacentHTML('afterend',`<details class="cmenu" id="g2-mapd"${G2&&G2L=='h'?'':' hidden'}><summary class="cmsum" id="tp-g2m">${esc(tr('viewTracks'))}<span id="g2-mapl"></span> ▾</summary><div class="cmp">${[LANG=='it'?'Spenta (solo funzioni)':'Off (functions only)'].concat(tk2L().slice(1),[tr('tkGuess')]).map((l,j)=>`<button data-mv="${j}">${esc(l)}</button>`).join('')}</div></details>`);
    $('g2-mapd').querySelector('.cmp').onclick=e=>{const b=e.target.closest('[data-mv]');if(!b)return;const v=+b.dataset.mv;$('g2-mapd').open=false;if(v==3){TKV.v=3;store.set('jc-tkv','3');stopAll();TU.view='tracks';TU.sel=-1;renderTune();return}G2M=v>0;store.set('jc-g2map',G2M?'1':'0');if(v>0){TKV.v=v;store.set('jc-tkv',String(v))}g2MvSync();if(TK2.anim)TK2.anim(g2MapV())};g2MvSync();

    $('tp-g2l').onclick=e=>{const b=e.target.closest('[data-g2l]');if(!b)return;G2L=b.dataset.g2l;store.set('jc-grid2v',G2L);$('tp-g2l').open=false;$('tp-g2l').querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});g2Vis();g2Mount()};$('tp-g2').onclick=()=>{G2=!G2;store.set('jc-grid2',G2?'1':'0');g2Mount();const b=$('tp-g2');b.classList.toggle('on',G2);b.setAttribute('aria-pressed',G2);$('tp-g2l').hidden=!G2;g2Vis()}}}
  document.body.classList.toggle('g2on',G2);cmpLay();emMount();
  if(!G2){tg.hidden=false;if(box)box.remove();return}
  if(!box){box=document.createElement('div');box.id='tgrid2';tg.parentNode.insertBefore(box,tg)}tg.hidden=true;
  G2NB=G2L=='h'?'h':4;box.className=G2L=='h'?'g2hz':'g2v';box.classList.toggle('noan',!TU.an);if(G2L=='h'){TK2.anim=null;renderMap2(box)}else{TK2.anim=null;box.innerHTML=g2Html(S,t[3],t[4],S.bpb,Math.ceil(S.beats/S.bpb-0.01),G2NB)}const an=$('tp-an');if(an&&!an.dataset.g2){an.dataset.g2=1;an.addEventListener('click',()=>{const b=$('tgrid2');if(b)b.classList.toggle('noan',!TU.an)})}
  box.onclick=e=>{const g=e.target.closest('[data-s],[data-pk]');if(!g)return;const c=tg.querySelector(`.tc[data-s="${g.dataset.s!=null?g.dataset.s:g.dataset.pk}"]`);if(c)c.click()};
  const sync=()=>{let nk=-1;const tcs={};tg.querySelectorAll('.tc[data-s]').forEach(x=>tcs[x.dataset.s]=x);tg.querySelectorAll('.tch.now').forEach(x=>{const c=x.closest('.tc');if(c&&+c.dataset.s>nk)nk=+c.dataset.s});if(G2TI!==TU.i){G2TI=TU.i;G2NOW=0}const sc=tg.querySelector('.tch.sel');const sk=sc&&sc.closest('.tc')?+sc.closest('.tc').dataset.s:0;G2NOW=Math.max(G2NOW,nk,sk);if(EMO){if(nk>=0&&playing){emShow(nk,'arr');emSched(nk)}else{EMSK=-9;clearTimeout(EMTO);emShow(nk>=0?nk:sk)}}
    box.querySelectorAll('.g2c,.tm2c').forEach(g=>{const s=g.dataset.s!=null?g.dataset.s:g.dataset.pk,tc=tcs[s],ch=tc&&tc.querySelector('.tch');['sel','now','ask','gok','gno'].forEach(c=>g.classList.toggle(c,!!ch&&ch.classList.contains(c)));g.classList.toggle('fut',!!tc&&tc.classList.contains('fut'));g.classList.toggle('pend',G2NOW>=0&&+s>G2NOW)})};
  if(G2MO)G2MO.disconnect();G2MO=new MutationObserver(()=>{sync();clearTimeout(G2T);G2T=setTimeout(sync,500);const n=box.querySelector('.g2c.now,.tm2c.now')||box.querySelector('.g2c.sel,.tm2c.sel');if(n&&(FOLLOW||!box.querySelector('.g2c.now,.tm2c.now')))g2Show(n,box)});G2MO.observe(tg,{attributes:true,subtree:true,attributeFilter:['class']});sync();const n0=box.querySelector('.g2c.sel,.tm2c.sel');if(n0)setTimeout(()=>g2Show(n0,box),50)}
var G2IC={'4':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M8 6.5h6l3 3v8H8z"/><path d="M14 6.5v3h3"/><path d="M12.5 1.5l2 2.5h-4zM12.5 22.5l2-2.5h-4z" fill="currentColor" stroke="none"/></svg>','h':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="6" width="15" height="12" rx="1"/><path d="M5.5 10h9M5.5 14h9"/><path d="M19.5 9l3.5 3-3.5 3z" fill="currentColor" stroke="none"/></svg>'},G2MO=null,G2NB=4,G2NOW=0,G2T=0,G2TI=-1;
{const mk=()=>{if(!document.getElementById('gq')){const d=document.createElement('div');d.id='gq';d.hidden=true;d.setAttribute('aria-live','polite');document.body.appendChild(d)}};if(document.body)mk();else document.addEventListener('DOMContentLoaded',mk)}
function g2Vis(){const m=$('g2-mapd'),on=G2&&G2L=='h';if(m)m.hidden=!on}
function g2MvSync(){const d=$('g2-mapd');if(!d)return;const v=g2MapV();d.querySelectorAll('[data-mv]').forEach(x=>x.classList.toggle('on',+x.dataset.mv==v));$('tp-g2m').classList.toggle('on',v>0);$('g2-mapl').textContent=v>0?': '+tk2L()[v]:''}
function g2Show(n,box){if(box.classList.contains('g2hz')){const sc=box.querySelector('#tk-scr')||box,x=+n.querySelector('.g2hit,.tm2hit').getAttribute('x');const w=sc.clientWidth;if(x<sc.scrollLeft+40||x>sc.scrollLeft+w*.7)sc.scrollTo({left:Math.max(0,x-w*.3),behavior:'smooth'})}else{const row=n.ownerSVGElement,top=row.offsetTop-box.offsetTop;if(top<box.scrollTop||top+row.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTo({top:Math.max(0,top-row.offsetHeight),behavior:'smooth'})}}
{const st=document.createElement('style');st.textContent='#tgrid2{display:flex;flex-direction:column;gap:6px;margin:4px 0 10px;position:relative}#tgrid2.g2v{max-height:min(560px,62vh);overflow-y:auto;scroll-snap-type:y proximity;padding-right:2px}#tgrid2.g2v .g2row{scroll-snap-align:start}#tgrid2.g2hz{overflow-x:auto}#tgrid2.g2hz .g2row{width:auto;height:auto;max-width:none}#tgrid2.noan .g2d,#tgrid2.noan .tm2d{display:none}#tgrid2 .tkwrap{margin:0}#tgrid2 .tm2c.sel .tm2hit{fill:#fff;fill-opacity:.8;stroke:#E24B4A;stroke-width:2}#tgrid2 .tm2c:hover .tm2hit{fill:#fff;fill-opacity:.45}.g2on .tabs [data-v=tracks]{display:none}#g2-mv.g2off{visibility:hidden}#tp-g2l{margin-left:2px}.g2row{width:100%;height:auto;display:block;border-radius:8px;flex:0 0 auto}.g2sec{font:700 17px Inter,system-ui,sans-serif;fill:#6a4b16}.g2bn{font:600 12px Inter,system-ui,sans-serif;fill:#888}.g2bl{stroke:#000;stroke-opacity:.12}.g2b4{stroke-opacity:.25}.g2s{font:700 19px Inter,system-ui,sans-serif;fill:#262626;text-anchor:middle}.g2s.nar{font-size:15px}.g2d{font:500 15px Inter,system-ui,sans-serif;fill:#4d4d4d;text-anchor:middle}.g2d.nar{font-size:12px}.g2hit{fill:transparent;cursor:pointer}.g2c:hover .g2hit{fill:#fff;fill-opacity:.45}.g2c.sel .g2hit{fill:#fff;fill-opacity:.8;stroke:#E24B4A;stroke-width:2}.g2c.now .g2hit{fill:#fff;fill-opacity:.9}.g2c.now .g2s{fill:#b3261e}';document.head.appendChild(st)}
/* Layout compatto (20/12, Laura): una sola barra di comandi sopra la griglia; opzioni in un menù a comparsa */
function cmpLay(){const an=$('tp-an'),ton=$('tp-ton');if(!an||!ton||$('cmpbar'))return;const a1=an.parentNode,a2=ton.parentNode;a2.id='cmpbar';
  const it=LANG=='it',opt=document.createElement('details');opt.className='cmenu cmopt';opt.innerHTML=`<summary class="cmsum" title="${esc(it?'Opzioni di visualizzazione':'View options')}" aria-label="${esc(it?'Opzioni':'Options')}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>${esc(it?'Opzioni':'Options')} ▾</summary><div class="cmp"></div>`;
  const cp=opt.querySelector('.cmp');{const g=$('tp-g2');if(g)g.hidden=true;const f=$('tp-fol');if(f)f.hidden=true}['tnota'].forEach(id=>{const e=$(id);if(e)cp.appendChild(e)});cp.insertAdjacentHTML('beforeend',`<div class="cmh">${esc(it?'Analisi avanzata':'Advanced analysis')}</div>`);
  const stb=document.querySelector('#t-body .tabs [data-v=structure]');if(stb){const b=document.createElement('button');b.className='swb';b.textContent=stb.textContent;b.title=stb.title;b.onclick=()=>stb.click();cp.appendChild(b)}
  ['tp-sp','tp-td'].forEach(id=>{const e=$(id);if(e)cp.appendChild(e)});const q=a1.querySelector('.q');if(q)cp.appendChild(q);
  const r=document.createElement('span');r.className='cmright';['tp-an','tp-g2l','g2-mapd'].forEach(id=>{const e=$(id);if(e)r.appendChild(e)});r.appendChild(opt);a2.appendChild(r);a1.remove();{const km=document.querySelector('.anmain .keymap');if(km&&!km.parentNode.classList.contains('kmrow')){const w=document.createElement('div');w.className='kmrow';km.parentNode.insertBefore(w,km);w.innerHTML=`<span class="kmlab">${esc(it?'Aree tonali':'Key areas')}</span>`;w.appendChild(km)}}{const ad=document.createElement('span');ad.className='aid';ad.title=it?'Ausili d’ascolto':'Listening aids';ad.innerHTML=`<svg class="aidi" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 2.4-1.3 3.4-2.4 4.4-1 .9-1.6 1.6-1.6 3.1a3 3 0 0 1-5.6 1.5"/><path d="M9.3 9.2a2.7 2.7 0 0 1 5.4 0c0 1.2-.8 1.7-1.5 2.2"/></svg>`;a2.insertBefore(ad,a2.firstChild);['tp-ton','tp-bass','tp-ba','tp-arp'].forEach(id=>{const e=$(id);if(e)ad.appendChild(e)});{const tb=$('tp-ton');if(tb){const l=tb.textContent;tb.title=l;tb.setAttribute('aria-label',l);tb.classList.add('ico','tonb');tb.innerHTML='<svg viewBox="0 0 20 24" width="16" height="20" aria-hidden="true"><path d="M6 6.5 10 2.5l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="10" y="22" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="currentColor">1</text></svg>'}}const sp=a2.querySelector(':scope>.sep');if(sp)sp.remove()}{const g=$('tp-gs');if(g&&it){g.title=g.textContent;g.textContent='Trova gli accordi'}const an=$('tp-an');if(an&&it){const t=[...an.childNodes].find(n=>n.nodeType==3);if(t)t.textContent='Analisi'}const sm=opt.querySelector('summary');sm.innerHTML=sm.innerHTML.replace(/(<\/svg>)[^<]*$/,'$1 ▾')}
  document.addEventListener('click',e=>{document.querySelectorAll('details.cmenu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})})}
{const st=document.createElement('style');st.textContent=`#cmpbar{flex-wrap:wrap;gap:5px;margin:0 0 8px!important;align-items:center}#cmpbar button,#cmpbar .cmsum{min-height:32px;padding:4px 9px;font-size:13px}#cmpbar .vbtn .vl{display:none}#cmpbar .vbtn{padding:4px 8px}#cmpbar .sep{margin:0 2px}@media(max-width:600px){#g2-mapl{display:none}#cmpbar>*{flex-shrink:0}}
.cmright{display:flex;gap:5px;align-items:center;margin-left:auto}#tp-g2l .cmp button{display:flex;align-items:center;gap:8px;white-space:nowrap}#tp-g2l .cmp button.on{background:#f1efe9}
details.cmenu{position:relative}details.cmenu>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:10px;background:var(--paper,#fff);white-space:nowrap;user-select:none}details.cmenu>summary::-webkit-details-marker{display:none}details.cmenu>summary.on{background:#fbeceb;border-color:#e3a19c;color:#b3261e}details.cmenu[open]>summary{border-color:#999}
.cmp{position:absolute;right:0;top:calc(100% + 4px);z-index:40;background:var(--paper,#fff);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.16);padding:8px;display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:220px}.cmp>button,.cmp>label{justify-content:flex-start;text-align:left;margin:0!important}.cmp [data-mv].on{background:#fbeceb;color:#b3261e;border-color:#e3a19c}.cmp .q{align-self:flex-start}
.kmrow{display:flex;align-items:center;gap:8px;margin:0 0 8px}.kmrow .keymap{flex:1;min-width:0;margin:0!important}.kmlab{font:600 11px Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);white-space:nowrap}.anmain .keymap button{min-height:24px;font-size:12px}.anmain{padding-top:12px!important}
#t-body>.panel .tabs{margin:8px 0 0!important}#t-body>.panel .fbrow{margin-top:6px;padding-top:6px}#t-body>.panel{padding-top:12px;padding-bottom:10px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.cmh{font:600 11px Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);margin:6px 2px 0;padding-top:6px;border-top:1px solid var(--line)}.g2on #t-body .tabs .tadv{display:none}
#tgrid2 .fut>:not(.tm2hit):not(.g2hit),#tgrid2 .pend>:not(.tm2hit):not(.g2hit):not(.tm2s):not(.g2s){visibility:hidden}#tgrid2 .ask .tm2hit,#tgrid2 .ask .g2hit{fill:#fff;fill-opacity:.7;stroke:#b3261e;stroke-width:2;stroke-dasharray:5 4}#tgrid2 .gok .tm2s,#tgrid2 .gok .g2s{fill:#1f6fd1}#tgrid2 .gno .tm2s,#tgrid2 .gno .g2s{fill:#b3261e}
@media(min-width:760px){#t-body>.panel .tabs{display:inline-flex;vertical-align:middle;margin-right:10px!important}#t-body>.panel .fbrow{display:inline-flex;vertical-align:middle;border-top:0;margin-top:8px;padding-top:0}}`;document.head.appendChild(st)}
/* Intestazione del brano (20/12, Laura): icone al posto delle parole, info del brano dietro il tasto "i" */
var TABIC={analysis:'<svg viewBox="0 0 34 24" width="30" height="21" aria-hidden="true"><rect x="1" y="3" width="32" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="17" y="16.5" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="10" fill="currentColor">Cmaj7</text></svg>',
 voices:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 6h20M2 10h20M2 14h20M2 18h20" stroke-opacity=".45"/><ellipse cx="5.5" cy="12" rx="2.3" ry="1.7" fill="currentColor" stroke="none"/><ellipse cx="12" cy="10" rx="2.3" ry="1.7" fill="currentColor" stroke="none"/><ellipse cx="18.5" cy="10" rx="2.3" ry="1.7" fill="currentColor" stroke="none"/><path d="M5.5 12 12 10 18.5 10" stroke-width="1.8" stroke-dasharray="2 2"/></svg>',
 transcribe:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h9" stroke-opacity=".5"/><path d="M15.5 3.5l4 4L9 18l-5 1 1-5z"/><path d="M13.5 5.5l4 4"/></svg>',
 structure:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 4v5M12 9 5 15M12 9l7 6M5 15v4M19 15v4M12 9v10"/></svg>'};
function tuneHead(h2){const P=h2.closest('.panel'),t=T[TU.i],it=LANG=='it';if(!P||!t)return;
  /* tabs: icons only, label on hover */
  P.querySelectorAll('.tabs [data-v]').forEach(b=>{const v=b.dataset.v;if(!TABIC[v]||b.dataset.ic)return;const l=b.textContent.replace('✎','').trim();b.dataset.ic=1;b.title=l;b.setAttribute('aria-label',l);b.innerHTML=TABIC[v]+`<span class="sr">${esc(l)}</span>`;b.classList.add('tabic')});
  /* key only in the header: composer and style move into the info card */
  const nt=P.querySelector('.hd>.note');if(nt&&!nt.dataset.cut){nt.dataset.cut=1;const parts=nt.textContent.split(' · ');nt.textContent=parts.slice(0,Math.max(1,parts.length-2)).join(' · ')}
  /* "i" replaces the harmonic-profile button */
  const sb=P.querySelector('.schb');if(sb&&!P.querySelector('.tinfo-b')){sb.insertAdjacentHTML('beforebegin',`<button class="fbb tinfo-b" title="${esc(it?'Informazioni sul brano':'About this tune')}" aria-label="${esc(it?'Informazioni sul brano':'About this tune')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg></button>`);sb.hidden=true;P.querySelector('.tinfo-b').onclick=()=>tuneInfo(TU.i)}}
function tuneInfo(i){const t=T[i],it=LANG=='it',I=(window.JC_INFO||{})[t[0]]||null,row=(k,v)=>v?`<tr><th>${esc(k)}</th><td>${v}</td></tr>`:'';
  const comp=compOk(t[1])?`<button class="linkb" id="ti-comp">${esc(t[1])}</button>`:esc(t[1]);
  let h=`<table class="tinfo-t">${row(it?'Autore':'Composer',comp)}${row(it?'Genere':'Style',esc(t[2]))}${row(it?'Tonalità':'Key',esc(realKey(t[3],t[4])))}${row(it?'Difficoltà':'Difficulty',dots(t[8]))}`;
  if(I)h+=row(it?'Anno':'Year',esc(I.anno||''))+row(it?'Provenienza':'From',esc(I.da||''))+row(it?'Prima incisione':'First recording',esc(I.prima||''))+row(it?'Interpretazioni famose':'Famous versions',(I.ver||[]).map(esc).join('<br>'));
  h+=`</table>`+(I?'':`<p class="note">${esc(it?'Notizie storiche (anno, musical o film di provenienza, prima incisione, tre interpretazioni famose): da completare.':'Historical notes: to be added.')}</p>`);
  h+=`<h3 class="tinfo-h">${esc(tr('scheda'))}</h3>`+schedaHtml(i);openModal(t[0],h);const c=$('ti-comp');if(c)c.onclick=()=>{ST.comp=t[1];openModal(tr('compProf')+' · '+ST.comp,composerHtml(true),true)}}
var NAVIC={'nav-learn':'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17.5" rx="2"/><path d="M9.5 4V2.6h5V4"/><path d="M8.6 12.8l2.4 2.4 4.6-4.8"/></svg>',
 'nav-tunes':'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="6.4" cy="21" rx="1.9" ry="1.35" transform="rotate(-20 6.4 21)" fill="currentColor" stroke="none"/><ellipse cx="6.4" cy="17.7" rx="1.9" ry="1.35" transform="rotate(-20 6.4 17.7)" fill="currentColor" stroke="none"/><path d="M8.2 20.6v-4.4" stroke-width="1.4"/><circle cx="9" cy="8.2" r="5.8"/><ellipse cx="8" cy="9.6" rx="2.6" ry="1.9" transform="rotate(-20 8 9.6)" fill="currentColor" stroke="none"/><path d="M10.5 9V3.3" stroke-width="1.6"/><path d="M13.3 12.5l6.7 6.7" stroke-width="2.4"/></svg>',
 'nav-compose':'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><mask id="nvpm"><rect width="24" height="24" fill="#fff"/><path d="M10.2 19.6 10.56 16.23 19.28 3.31 21.92 5.09 13.2 18.01Z" fill="#000" stroke="#000" stroke-width="3.2"/></mask></defs><g mask="url(#nvpm)"><path d="M3.5 7.5h17M3.5 10.5h17M3.5 13.5h17M3.5 16.5h17M3.5 19.5h17" stroke-width="1.1" stroke-linecap="butt"/><ellipse cx="7.1" cy="7.5" rx="2.2" ry="1.6" transform="rotate(-20 7.1 7.5)" fill="currentColor" stroke="none"/><ellipse cx="7.1" cy="13.5" rx="2.2" ry="1.6" transform="rotate(-20 7.1 13.5)" fill="currentColor" stroke="none"/><ellipse cx="7.1" cy="19.5" rx="2.2" ry="1.6" transform="rotate(-20 7.1 19.5)" fill="currentColor" stroke="none"/><path d="M9.15 19.1V4.2" stroke-width="1.3" stroke-linecap="butt"/></g><path d="M10.2 19.6 10.56 16.23 19.28 3.31 21.92 5.09 13.2 18.01Z" stroke-width="1.5"/><path d="M10.56 16.23 13.2 18.01M18.1 5.05l2.64 1.78" stroke-width="1.3"/></svg>'};
{const fix=()=>{[['nav-learn','dTrain'],['nav-tunes','dAnalyse'],['nav-compose','dCompose']].forEach(([id,k])=>{const b=$(id);if(b){b.title=tr(k);b.setAttribute('aria-label',tr(k));const n=b.querySelector('.nvi');if(n&&!n.dataset.v2){n.dataset.v2=1;n.innerHTML=NAVIC[id]}}})};if(document.readyState!='loading')setTimeout(fix,0);else document.addEventListener('DOMContentLoaded',fix);setTimeout(fix,1500)}
{const st=document.createElement('style');st.textContent=`header nav.levels .lvl>span[data-t]{display:none}header nav.levels .lvl{padding:6px 12px}header nav.levels .lvl .nvi{margin:0;color:inherit!important}header nav.levels .lvl .nvi svg{display:block}header nav.levels .lvl{width:48px;height:42px;padding:0;display:inline-flex;align-items:center;justify-content:center}
.tabs .tabic{padding:6px 12px;display:inline-flex;align-items:center}.tinfo-t{border-collapse:collapse;margin:0 0 10px}.tinfo-t th{text-align:left;font-weight:600;color:var(--mute);padding:4px 14px 4px 0;vertical-align:top}.tinfo-t td{padding:4px 0}.tinfo-h{margin:14px 0 6px}
.anside .c5h,.anside .c5side,.anside #c5t{display:none!important}.anside{padding-top:10px!important}
.aid{display:inline-flex;align-items:center;gap:4px;padding:3px 4px 3px 8px;border-radius:12px;background:#e9f1f8;border:1px solid #c9dbea}.aid .aidi{color:#3b6d96;margin-right:2px}.aid>button{background:#fff;border-color:#c9dbea}.aid>button.on{background:#3b6d96;color:#fff;border-color:#3b6d96}`;document.head.appendChild(st)}
/* Guide ai punti di domanda riscritte per la nuova pagina del brano (20/12) */
{const P=(c,t,l)=>`<span style="background:${c};color:${l||'#fff'};padding:0 7px;border-radius:5px">${t}</span>`,EV='<svg viewBox="0 0 20 20" width="16" height="16" style="vertical-align:-3px" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="#b3261e" stroke-width="1.8" stroke-dasharray="3 2.5"/><path d="M7 7l6 6M13 7l-6 6" stroke="#b3261e" stroke-width="1.6" stroke-linecap="round"/></svg>';
HELP.it.colors=['Leggere il brano intero',`<p>La striscia mostra gli accordi nell'ordine in cui suonano, una battuta dopo l'altra. Colore e forma della linea sotto ogni sigla indicano la <b>funzione</b>:</p><ul>
<li>${P('#ec9a86','rosa','#5a1d12')} <b>preparazione</b> (il II di un II–V): la linea finisce a punta e si incastra nella dominante.</li>
<li>${P('#b3261e','rosso')} <b>dominante</b> (V7, sostituto di tritono, diminuito con funzione di V): la punta indica dove va.</li>
<li>${P('#2f7d5b','verde')} <b>tonica d'arrivo</b>: il cerchietto ◎ è il bersaglio raggiunto.</li>
<li>${P('#8d8a83','grigio')} altri accordi.</li>
<li>${EV} <b>cadenza evitata</b>: la dominante si ferma prima, il bersaglio atteso non arriva.</li></ul>
<p><b>Frecce progressive.</b> All'apertura si vede solo la freccia del primo accordo; le altre compaiono man mano che il brano suona o che tocchi un accordo. Così puoi prima ascoltare, poi leggere.</p>
<p><b>Barra dei comandi</b></p><ul>
<li>La pillola azzurra con l'orecchio raccoglie gli <b>ausili d'ascolto</b>: 1̂&nbsp; tonica, bassi, basso + accordo, arpeggio.</li>
<li><b>Segui</b>: la striscia scorre con la musica. <b>Trova gli accordi</b>: gli accordi successivi sono nascosti; la musica suona fino a un accordo misterioso (?) e tu lo riconosci fra tre. Con ⏱ Sfida il brano non si ferma.</li>
<li><b>Analisi</b>: mostra i gradi sotto le sigle. La notazione (gradi, Berklee, tonalità d'arrivo) si sceglie nel menu Opzioni.</li>
<li><b>Vista</b>: pagina (4 battute per riga) o striscia.</li>
<li><b>Mappa tonale</b>, solo in vista striscia: gli accordi scivolano sulle righe delle aree tonali o delle tonicizzazioni (vedi la guida <button class="linkb" data-help="tracks">Mappa tonale</button>).</li>
<li><b>Opzioni</b>: nuova grafica, notazione e <b>Analisi avanzata</b> (Struttura, Deviazione, Distanza tonale).</li></ul>
<p><b>La scheda sotto la striscia</b> segue l'accordo che suona o che hai selezionato: sigla e funzione, grado nella tonalità, analisi Berklee, cadenza secondaria, distanza tonale. Il bordo colorato è quello della funzione.</p>
<p><b>Intorno.</b> La fascia colorata sopra la striscia riassume le tonalità visitate: clicca un tratto per andarci. A destra il <b>circolo delle quinte</b> segue la musica; la lente apre il circolo grande. Il tasto <b>i</b> accanto alla stella apre la scheda del brano (autore, genere, Scheda armonica). Clicca un accordo: il ▶ del lettore in basso suona da lì.</p>
<p><b>Deviazione</b> (Analisi avanzata): quanto è inatteso ogni accordo dopo i due precedenti, rispetto a tutto il repertorio, da 0 (normalissimo) a 10 (circa 1 volta su 1.000); ogni punto in più vuol dire metà delle volte. È il <i>surprisal</i> degli studi sull'aspettativa (D. Huron, <i>Sweet Anticipation</i>, 2006).</p>`];
HELP.en.colors=['Reading the whole tune',`<p>The strip shows the chords in the order they sound, bar after bar. The colour and shape of the line under each symbol show its <b>function</b>:</p><ul>
<li>${P('#ec9a86','pink','#5a1d12')} <b>preparation</b> (the II of a II–V): the line ends in a point that fits into the dominant.</li>
<li>${P('#b3261e','red')} <b>dominant</b> (V7, tritone substitute, diminished acting as V): the point shows where it goes.</li>
<li>${P('#2f7d5b','green')} <b>arrival tonic</b>: the small ◎ is the target reached.</li>
<li>${P('#8d8a83','grey')} other chords.</li>
<li>${EV} <b>avoided cadence</b>: the dominant stops short, the expected target does not arrive.</li></ul>
<p><b>Progressive arrows.</b> When the page opens only the first arrow is shown; the others appear as the tune plays or as you touch a chord: listen first, then read.</p>
<p><b>Toolbar</b></p><ul>
<li>The blue pill with the ear holds the <b>listening aids</b>: 1̂&nbsp; tonic, roots, bass + chord, arpeggio.</li>
<li><b>Follow</b>: the strip scrolls with the music. <b>Guess</b>: the chords ahead are hidden; after each resolving dominant you choose among three chords.</li>
<li><b>Analysis</b>: shows degrees under the symbols; pick the notation in Options.</li>
<li><b>View</b>: page (4 bars per row) or strip.</li>
<li><b>Tonal map</b>, strip view only: chords slide onto the rows of key areas or tonicizations (see the <button class="linkb" data-help="tracks">Tonal map</button> guide).</li>
<li><b>Options</b>: new look, notation and <b>Advanced analysis</b> (Structure, Deviation, Tonal distance).</li></ul>
<p><b>The card under the strip</b> follows the chord playing or selected: symbol and function, degree, Berklee analysis, secondary cadence, tonal distance; its coloured edge is the function colour.</p>
<p><b>Around it.</b> The coloured band above the strip sums up the keys visited (click to jump). On the right the <b>circle of fifths</b> follows the music; the magnifier opens a large circle. The <b>i</b> button next to the star opens the tune card. Click a chord: the ▶ of the player plays from there.</p>
<p><b>Deviation</b> (Advanced analysis): how unexpected each chord is after the two before it, compared with the whole repertoire, from 0 to 10; each point means half as often (<i>surprisal</i>, D. Huron, <i>Sweet Anticipation</i>, 2006).</p>`];
HELP.it.tracks=['Mappa tonale',`<p>Si apre dal menu <b>Mappa tonale</b> nella vista striscia degli Accordi. Gli accordi restano allo stesso punto del tempo e scivolano solo in verticale.</p><ul>
<li><b>Spenta</b>: tutti gli accordi su una riga, con le frecce delle funzioni.</li>
<li><b>Aree tonali</b>: una riga per tonalità, ordinate per distanza dalla tonalità d'impianto sul circolo delle quinte; lo sfondo va dal blu (casa) all'arancio (lontana).</li>
<li><b>Tonicizzazioni</b>: compaiono anche le tonicizzazioni brevi; gli accordi si ripetono, sbiaditi, nella regione a cui puntano.</li>
<li><b>Indovina</b>: a ogni accordo si apre un ventaglio con le continuazioni più frequenti nel repertorio; scegli la strada prima di avanzare. Un punto ambra segnala una scelta sorprendente.</li></ul>
<p>Una freccia tratteggiata parte da una dominante che non risolve e punta alla tonalità attesa: se quella tonalità non compare nel brano, appare per un momento come <b>regione fantasma</b>.</p>`];
HELP.en.tracks=['Tonal map',`<p>Open it from the <b>Tonal map</b> menu in the strip view of Chords. Chords keep their place in time and only slide vertically.</p><ul>
<li><b>Off</b>: all chords on one row, with the function arrows.</li>
<li><b>Key areas</b>: one row per key, ordered by distance from the home key on the circle of fifths; background from blue (home) to orange (far).</li>
<li><b>Tonicizations</b>: short tonicizations appear too; chords are repeated, faded, in the region they point to.</li>
<li><b>Guess</b>: at each chord a fan of the most frequent continuations in the repertoire; choose the road before moving on. An amber dot marks a surprising choice.</li></ul>
<p>A dashed arrow leaves a dominant that does not resolve and points to the expected key: if that key never appears, it shows for a moment as a <b>ghost region</b>.</p>`];
HELP.it.voices=['Guide tones (note guida)',HELP.it.voices[1]];HELP.en.voices=['Guide tones',HELP.en.voices[1]];
HELP.it.howTunes=['Come funziona la pagina Analizza',`<p>I brani sono divisi in cinque livelli di difficoltà (●○○○○ … ●●●●●), calcolati da nove criteri: nella pagina del brano clicca il <b>?</b> accanto ai pallini. Nella barra dei filtri, un clic su un numero mostra solo quel livello; «Più noti / A–Z» cambia l'ordine; ★ mostra i preferiti.</p>
<p><b>Dentro un brano</b>, tre schede a icona (il nome compare passandoci sopra):</p><ul><li><b>Accordi</b> (riquadro Cmaj7): la striscia con le funzioni, la scheda dell'accordo e il circolo delle quinte;</li><li><b>Guide tones</b> (pentagramma): la linea 3ª–7ª;</li><li><b>Trascrivi</b> (matita): scrivi le sigle a orecchio.</li></ul>
<p>Il ▶ del lettore in basso suona sempre ciò che stai guardando. Il tasto <b>i</b> apre la scheda del brano.</p>
<p><b>Ricerca</b> (la 🔍 in alto, oppure <kbd>/</kbd>): un titolo, un autore, una cadenza (V7/II, tritono…) o un giro. Gli accordi (Dm7 G7 Cmaj7) si trovano in qualsiasi tonalità; i gradi (ii V I, IVm I, bVII7 I) nella tonalità di ogni brano.</p>`];
HELP.en.howTunes=['How the Analyse page works',`<p>Tunes are grouped in five difficulty levels (●○○○○ … ●●●●●), computed from nine criteria: on a tune page click the <b>?</b> next to the dots. In the filter bar click a number to show that level; “Best known / A–Z” changes the order; ★ shows favourites.</p>
<p><b>Inside a tune</b>, three icon tabs (the name appears on hover):</p><ul><li><b>Chords</b> (Cmaj7 box): the strip with functions, the chord card and the circle of fifths;</li><li><b>Guide tones</b> (staff): the 3rd–7th line;</li><li><b>Transcribe</b> (pencil): write the chords by ear.</li></ul>
<p>The ▶ of the player always plays what you are looking at. The <b>i</b> button opens the tune card.</p>
<p><b>Search</b> (🔍 at the top, or <kbd>/</kbd>): a title, a composer, a cadence or a progression. Chords are found in any key; degrees in the key of each tune.</p>`];}
/* Mappa emotiva β (20/12, Laura): ruota di Russell al posto del circolo delle quinte, emozioni dalle coppie del dataset "Movimenti armonici" */
var EMP=[["1-01","M",0,"M","",5,"M","",["Serenità","Gioia","Distensione"],"Transizione","Piena","I → IV"],["1-02","M",0,"M","",7,"M","",["Sollievo","Energia"],"Sospensione","Piena","I → V"],["1-03","M",5,"M","",0,"M","",["Appagamento","Calma","Serenità"],"Arrivo","Attenuata","IV → I"],["1-04","M",7,"M","",0,"M","",["Appagamento","Sollievo","Calma"],"Arrivo","Piena","V → I"],["1-05","M",5,"M","",7,"M","",["Tensione","Attesa","Energia"],"Spinta","Piena","IV → V"],["1-06","M",7,"M","",5,"M","",["Sorpresa","Distensione","Incertezza"],"Sospensione","Accentuata","V → IV"],["1-07","m",0,"m","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","Im → IVm"],["1-08","m",0,"m","",7,"M","",["Dolore","Attrito","Tensione"],"Sospensione","Piena","Im → V"],["1-09","m",5,"m","",0,"m","",["Rassegnazione","Malinconia","Tristezza"],"Arrivo","Attenuata","IVm → Im"],["1-10","m",7,"M","",0,"m","",["Tristezza","Rassegnazione","Dolore"],"Arrivo","Piena","V → Im"],["1-11","m",5,"m","",7,"M","",["Tensione","Attrito","Attesa"],"Spinta","Piena","IVm → V"],["1-12","m",7,"m","",0,"m","",["Coraggio","Tensione","Attrito"],"Arrivo","Attenuata","Vm → Im"],["2-01","M",0,"M","",9,"m","",["Nostalgia","Malinconia","Calma"],"Transizione","Piena","I → VIm"],["2-02","M",9,"m","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","VIm → IV"],["2-03","M",2,"m","",7,"M","",["Tensione","Attesa","Energia"],"Spinta","Piena","IIm → V"],["2-04","M",7,"M","",9,"m","",["Sorpresa","Rassegnazione","Rimpianto"],"Deviazione","Piena","V → VIm"],["2-05","M",4,"m","",9,"m","",["Solitudine","Malinconia","Calma"],"Spinta","Attenuata","IIIm → VIm"],["2-06","M",9,"m","",2,"m","",["Malinconia","Solitudine","Calma"],"Spinta","Attenuata","VIm → IIm"],["2-07","M",0,"M","",4,"m","",["Nostalgia","Malinconia","Calma"],"Oscuramento","Attenuata","I → IIIm"],["2-08","M",4,"m","",5,"M","",["Speranza","Serenità","Sollievo"],"Transizione","Piena","IIIm → IV"],["2-09","M",0,"M","",2,"m","",["Incertezza","Malinconia","Solitudine"],"Transizione","Piena","I → IIm"],["2-10","M",5,"M","",4,"m","",["Nostalgia","Calma","Malinconia"],"Transizione","Piena","IV → IIIm"],["2-11","M",11,"dim","",0,"M","",["Appagamento","Calma"],"Arrivo","Attenuata","VIIdim → I"],["2-12","M",9,"m","",7,"M","",["Attesa","Energia","Incertezza"],"Transizione","Piena","VIm → V"],["2-13","m",0,"m","",8,"M","",["Calore","Reverenza","Nostalgia"],"Sospensione","Attenuata","Im → bVI"],["2-14","m",8,"M","",10,"M","",["Coraggio","Eroismo","Reverenza"],"Spinta","Piena","bVI → bVII"],["2-15","m",10,"M","",3,"M","",["Trionfo","Sollievo","Appagamento"],"Arrivo","Attenuata","bVII → bIII"],["2-16","m",3,"M","",8,"M","",["Serenità","Calore","Nostalgia"],"Transizione","Piena","bIII → bVI"],["2-17","m",0,"m","",10,"M","",["Trionfo","Coraggio","Solitudine"],"Transizione","Piena","Im → bVII"],["2-18","m",7,"M","",8,"M","",["Sorpresa","Rassegnazione","Rimpianto"],"Deviazione","Piena","V → bVI"],["2-19","m",8,"M","",7,"M","",["Ansia","Tensione","Attrito"],"Spinta","Accentuata","bVI → V"],["2-20","m",2,"dim","",7,"M","",["Tensione","Inquietudine","Attrito"],"Spinta","Piena","IIdim → V"],["2-21","m",0,"m","",3,"M","",["Speranza","Sollievo","Distensione"],"Schiarita","Attenuata","Im → bIII"],["2-22","m",10,"M","",0,"m","",["Trionfo","Coraggio","Attrito"],"Arrivo","Attenuata","bVII → Im"],["3-01","M",0,"M","",5,"M","",["Serenità","Nostalgia","Calore"],"Transizione","Piena","Imaj7 → IVmaj7"],["3-02","M",2,"m","",7,"7","",["Tensione","Attesa","Tenerezza"],"Spinta","Piena","IIm7 → V7"],["3-03","M",7,"7","",0,"M","",["Appagamento","Tenerezza","Sollievo"],"Arrivo","Piena","V7 → Imaj7"],["3-03a","M",7,"sus","sus4",0,"M","",["Appagamento","Serenità","Sollievo"],"Arrivo","Attenuata","V7sus4 → Imaj7"],["3-03b","M",7,"7","9",0,"M","",["Appagamento","Tenerezza","Calore"],"Arrivo","Piena","V9 → Imaj7"],["3-03c","M",7,"7","13",0,"M","",["Appagamento","Tenerezza","Calore"],"Arrivo","Piena","V13 → Imaj7"],["3-03d","M",7,"7","b9",0,"M","",["Sollievo","Appagamento","Tensione"],"Arrivo","Accentuata","V7(b9) → Imaj7"],["3-03e","M",7,"7","#9",0,"M","",["Sollievo","Appagamento","Inquietudine"],"Arrivo","Accentuata","V7(#9) → Imaj7"],["3-03f","M",7,"7","b13",0,"M","",["Sollievo","Serenità","Nostalgia"],"Arrivo","Accentuata","V7(b13) → Imaj7"],["3-03g","M",7,"7","#11",0,"M","",["Appagamento","Serenità","Incanto"],"Arrivo","Attenuata","V7(#11) → Imaj7"],["3-03h","M",7,"7","",0,"M","",["Sollievo","Appagamento","Stupore"],"Arrivo","Accentuata","V7(#5) → Imaj7"],["3-03i","M",7,"7","b13b9",0,"M","",["Sollievo","Appagamento","Tensione"],"Arrivo","Accentuata","V7(b9 b13) → Imaj7"],["3-03j","M",7,"7","",0,"M","",["Sollievo","Appagamento","Tensione"],"Arrivo","Accentuata","V7alt → Imaj7"],["3-03k","M",7,"7","",0,"M","",["Appagamento","Serenità"],"Arrivo","Piena","V7 → I6"],["3-03l","M",7,"7","",0,"M","9",["Tenerezza","Calore","Distensione"],"Arrivo","Piena","V7 → Imaj9"],["3-03m","M",7,"7","",0,"M","#11",["Luminosità","Stupore","Incanto"],"Arrivo","Attenuata","V7 → Imaj7(#11)"],["3-04","M",7,"7","",9,"m","",["Sorpresa","Rassegnazione","Nostalgia"],"Deviazione","Piena","V7 → VIm7"],["3-05","M",4,"m","",9,"m","",["Solitudine","Intimità","Calma"],"Spinta","Attenuata","IIIm7 → VIm7"],["3-06","M",9,"m","",2,"m","",["Malinconia","Intimità","Calma"],"Spinta","Attenuata","VIm7 → IIm7"],["3-07","M",5,"M","",4,"m","",["Rimpianto","Nostalgia","Malinconia"],"Transizione","Piena","IVmaj7 → IIIm7"],["3-08","M",0,"M","",9,"m","",["Nostalgia","Malinconia","Intimità"],"Transizione","Piena","Imaj7 → VIm7"],["3-09","M",2,"7","",7,"7","",["Tensione","Commozione","Attesa"],"Spinta","Piena","V7/V → V7"],["3-09a","M",2,"7","b9",7,"7","",["Tensione","Inquietudine","Commozione"],"Spinta","Accentuata","V7(b9)/V → V7"],["3-09b","M",2,"7","#11",7,"7","",["Tensione","Attesa","Stupore"],"Spinta","Attenuata","V7(#11)/V → V7"],["3-09c","M",2,"7","9",7,"7","",["Tensione","Attesa","Tenerezza"],"Spinta","Piena","V9/V → V7"],["3-09d","M",2,"7","b13",7,"7","",["Tensione","Attesa","Nostalgia"],"Spinta","Accentuata","V7(b13)/V → V7"],["3-10","M",9,"7","",2,"m","",["Commozione","Malinconia","Intimità"],"Arrivo","Piena","V7/II → IIm7"],["3-10a","M",9,"7","",2,"m","",["Commozione","Tensione","Malinconia"],"Arrivo","Accentuata","V7/II (basso: 3a) → IIm7"],["3-11","M",4,"7","",9,"m","",["Commozione","Malinconia","Solitudine"],"Arrivo","Piena","V7/VI → VIm7"],["3-11a","M",4,"7","b9",9,"m","",["Commozione","Malinconia","Tensione"],"Arrivo","Accentuata","V7(b9)/VI → VIm7"],["3-11b","M",4,"7","#9",9,"m","",["Commozione","Malinconia","Inquietudine"],"Arrivo","Accentuata","V7(#9)/VI → VIm7"],["3-11c","M",4,"7","b13",9,"m","",["Commozione","Malinconia","Nostalgia"],"Arrivo","Piena","V7(b13)/VI → VIm7"],["3-11d","M",4,"7","",9,"m","",["Commozione","Tensione","Malinconia"],"Arrivo","Accentuata","V7/VI (basso: 3a) → VIm7"],["3-12","M",0,"7","",5,"M","",["Serenità","Commozione","Calore"],"Arrivo","Piena","V7/IV → IVmaj7"],["3-12a","M",0,"7","",5,"M","",["Commozione","Calore","Malinconia"],"Arrivo","Accentuata","V7/IV (basso: 7a) → IVmaj7 (basso: 3a)"],["3-13","M",11,"7","",4,"m","",["Commozione","Nostalgia","Malinconia"],"Arrivo","Piena","V7/III → IIIm7"],["3-14","M",9,"m","",2,"7","",["Attesa","Malinconia","Energia"],"Spinta","Piena","IIm7/V → V7/V"],["3-15","M",11,"hd","",4,"7","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IIm7b5/VI → V7/VI"],["3-16","M",5,"M","",7,"7","",["Rimpianto","Tensione","Attesa"],"Spinta","Piena","IVmaj7 → V7"],["3-17","m",2,"hd","",7,"7","",["Tensione","Attesa","Sofferenza"],"Spinta","Piena","IIm7b5 → V7"],["3-17a","m",2,"hd","",7,"7","b9",["Tensione","Inquietudine","Paura"],"Spinta","Accentuata","IIm7b5 → V7(b9)"],["3-17b","m",2,"hd","",7,"7","",["Sorpresa","Tensione","Inquietudine"],"Spinta","Accentuata","IIm7b5 → V7alt"],["3-18","m",7,"7","",0,"m","",["Dolore","Rassegnazione","Tristezza"],"Arrivo","Piena","V7 → Im7"],["3-18a","m",7,"7","b9",0,"m","",["Tristezza","Solitudine","Rassegnazione"],"Arrivo","Accentuata","V7(b9) → Im7"],["3-18b","m",7,"7","b13",0,"m","",["Tristezza","Rassegnazione","Nostalgia"],"Arrivo","Piena","V7(b13) → Im7"],["3-18c","m",7,"7","#9",0,"m","",["Tristezza","Solitudine","Dolore"],"Arrivo","Accentuata","V7(#9) → Im7"],["3-18d","m",7,"7","",0,"m","",["Tristezza","Solitudine","Dolore"],"Arrivo","Accentuata","V7alt → Im7"],["3-18e","m",7,"7","",0,"m","",["Dolore","Rassegnazione","Tristezza"],"Arrivo","Piena","V7 → Im6"],["3-18f","m",7,"7","",0,"mM","",["Sofferenza","Rassegnazione","Straniamento"],"Arrivo","Instabile","V7 → Im(maj7)"],["3-18g","m",7,"7","",0,"m","",["Dolore","Tensione","Rassegnazione"],"Arrivo","Accentuata","V7 (basso: 3a) → Im7"],["3-19","m",0,"m","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","Im7 → IVm7"],["3-20","m",8,"M","",2,"hd","",["Inquietudine","Attesa","Malinconia"],"Transizione","Piena","bVImaj7 → IIm7b5"],["3-21","m",7,"7","",8,"M","",["Sorpresa","Rimpianto","Malinconia"],"Deviazione","Piena","V7 → bVImaj7"],["3-22","m",11,"dim","",0,"m","",["Dolore","Rassegnazione","Tristezza"],"Arrivo","Piena","VIIdim7 → Im"],["3-23","m",5,"m","",7,"7","",["Tensione","Attesa","Attrito"],"Spinta","Piena","IVm7 → V7"],["3-24","m",3,"M","",8,"M","",["Serenità","Calore","Nostalgia"],"Transizione","Piena","bIIImaj7 → bVImaj7"],["3-25","M",7,"7","",5,"M","",["Sorpresa","Rimpianto","Distensione"],"Deviazione","Piena","V7 → IVmaj7"],["3-26","M",2,"7","",2,"m","",["Malinconia","Commozione","Incertezza"],"Deviazione","Piena","V7/V → IIm7"],["3-27","M",4,"7","",5,"M","",["Sorpresa","Rimpianto","Distensione"],"Deviazione","Piena","V7/VI → IVmaj7"],["3-28","M",9,"7","",2,"7","",["Commozione","Tensione","Attesa"],"Spinta","Piena","V7/II → V7/V"],["4-01","M",5,"m","",0,"M","",["Trascendenza","Spiritualità","Speranza"],"Arrivo","Attenuata","IVm → I"],["4-01a","M",5,"m","",0,"M","",["Trascendenza","Spiritualità"],"Arrivo","Attenuata","IVm7 → I"],["4-02","M",5,"m","",0,"M","",["Rimpianto","Spiritualità","Sollievo"],"Arrivo","Attenuata","IVm6 → Imaj7"],["4-03","M",5,"M","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","IV → IVm"],["4-04","M",8,"M","",0,"M","",["Trascendenza","Sollievo","Appagamento"],"Arrivo","Attenuata","bVI → I"],["4-05","M",10,"M","",0,"M","",["Trionfo","Eroismo"],"Arrivo","Attenuata","bVII → I"],["4-05a","M",10,"M","",0,"M","",["Trionfo","Nostalgia","Eroismo"],"Arrivo","Attenuata","bVIImaj7 → Imaj7"],["4-06","M",3,"M","",5,"M","",["Energia","Coraggio","Gioia"],"Transizione","Piena","bIII → IV"],["4-07","M",8,"M","",10,"M","",["Eroismo","Trionfo","Coraggio"],"Spinta","Piena","bVI → bVII"],["4-08","M",0,"M","",0,"m","",["Malinconia","Rassegnazione","Solitudine"],"Oscuramento","Accentuata","I → Im"],["4-09","M",2,"hd","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","IIm7b5 → V7"],["4-10","M",8,"M","",7,"7","",["Rimpianto","Tensione","Attesa"],"Spinta","Accentuata","bVImaj7 → V7"],["4-11","M",3,"M","",2,"m","",["Nostalgia","Malinconia","Rimpianto"],"Transizione","Piena","bIIImaj7 → IIm7"],["4-12","M",10,"M","",5,"M","",["Trionfo","Serenità","Calore"],"Transizione","Piena","bVII → IV"],["4-13","M",0,"M","",10,"M","",["Trionfo","Eroismo","Gioia"],"Transizione","Piena","I → bVII"],["4-14","M",0,"M","",7,"m","",["Coraggio","Attrito","Solitudine"],"Oscuramento","Attenuata","I → Vm"],["4-15","M",0,"M","",8,"M","",["Incertezza","Nostalgia","Incanto"],"Slittamento","Piena","I → bVI"],["4-16","m",7,"M","",0,"M","",["Meraviglia","Speranza","Sollievo"],"Schiarita","Piena","V → I"],["4-17","m",0,"m","",5,"M","",["Eroismo","Coraggio","Sollievo"],"Schiarita","Piena","Im → IV"],["4-18","m",5,"M","",0,"m","",["Serenità","Rassegnazione","Calma"],"Arrivo","Attenuata","IV → Im"],["4-19","m",2,"m","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","IIm7 → V7"],["4-20","M",0,"M","",2,"M","",["Luminosità","Trionfo","Coraggio"],"Schiarita","Instabile","I → II"],["4-21","M",7,"7","",8,"M","",["Incanto","Meraviglia","Sorpresa"],"Deviazione","Accentuata","V7 → bVImaj7"],["5-01","M",1,"7","",0,"M","",["Appagamento","Sollievo","Sorpresa"],"Arrivo","Piena","subV7 → Imaj7"],["5-01a","M",1,"7","#11",0,"M","",["Appagamento","Sollievo","Stupore"],"Arrivo","Piena","subV7(#11) → Imaj7"],["5-01b","M",1,"7","9",0,"M","",["Appagamento","Sollievo","Tenerezza"],"Arrivo","Piena","subV9 → Imaj7"],["5-01c","M",1,"7","13",0,"M","",["Appagamento","Calore","Sollievo"],"Arrivo","Piena","subV13 → Imaj7"],["5-02","M",2,"m","",1,"7","",["Attesa","Sorpresa"],"Spinta","Piena","IIm7 → subV7"],["5-03","M",8,"7","",7,"7","",["Tensione","Commozione","Inquietudine"],"Spinta","Piena","subV7/V → V7"],["5-04","M",10,"7","",0,"M","",["Trionfo","Eroismo","Tenerezza"],"Arrivo","Attenuata","bVII7 → Imaj7"],["5-04a","M",10,"7","#11",0,"M","",["Trionfo","Stupore"],"Arrivo","Attenuata","bVII7(#11) → Imaj7"],["5-04b","M",10,"7","9",0,"M","",["Trionfo","Tenerezza","Calore"],"Arrivo","Attenuata","bVII9 → Imaj7"],["5-04c","M",10,"7","13",0,"M","",["Trionfo","Calore","Eroismo"],"Arrivo","Attenuata","bVII13 → Imaj7"],["5-05","M",5,"m","",10,"7","",["Energia","Tensione"],"Spinta","Attenuata","IVm7 → bVII7"],["5-06","M",11,"dim","",0,"M","",["Giocosità","Dolcezza","Tenerezza"],"Arrivo","Piena","VIIdim7 → Imaj7"],["5-07","M",1,"dim","",2,"m","",["Tensione","Inquietudine","Intimità"],"Transizione","Piena","#Idim7 → IIm7"],["5-08","M",3,"dim","",4,"m","",["Tensione","Nostalgia","Inquietudine"],"Transizione","Piena","#IIdim7 → IIIm7"],["5-09","M",3,"dim","",2,"m","",["Inquietudine","Tensione","Malinconia"],"Transizione","Piena","bIIIdim7 → IIm7"],["5-10","M",6,"dim","",0,"M","",["Tensione","Attesa","Inquietudine"],"Transizione","Piena","#IVdim7 → I/5"],["5-11","M",0,"dim","",0,"M","",["Giocosità","Paura","Sollievo"],"Picco e rientro","Piena","Idim7 → Imaj7"],["5-12","M",3,"7","",2,"m","",["Malinconia","Incertezza","Intimità"],"Arrivo","Piena","subV7/II → IIm7"],["5-13","M",10,"7","",9,"m","",["Nostalgia","Malinconia","Solitudine"],"Arrivo","Piena","subV7/VI → VIm7"],["5-14","M",0,"7","",5,"7","",["Gioia","Vivacità","Calore"],"Transizione","Piena","I7 → IV7"],["5-15","M",5,"7","",0,"7","",["Appagamento","Distensione","Calore"],"Arrivo","Attenuata","IV7 → I7"],["5-16","m",1,"7","",0,"m","",["Tristezza","Solitudine","Rassegnazione"],"Arrivo","Piena","subV7 → Im7"],["5-17","m",1,"M","",7,"M","",["Lutto","Tensione","Dolore"],"Spinta","Accentuata","bII → V"],["5-18","m",1,"M","",0,"m","",["Lutto","Rimpianto","Dolore"],"Arrivo","Attenuata","bIImaj7 → Im7"],["5-19","m",5,"7","",0,"m","",["Sollievo","Speranza","Solitudine"],"Arrivo","Attenuata","IV7 → Im"],["5-20","m",8,"7","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Accentuata","bVI7 → V7"],["6-01","M",0,"M","",3,"M","",["Eroismo","Coraggio","Commozione"],"Slittamento","Piena","I → bIII"],["6-02","M",0,"M","",4,"M","",["Incanto","Meraviglia","Stupore"],"Slittamento","Piena","I → III"],["6-03","M",0,"M","",9,"M","",["Eroismo","Coraggio","Commozione"],"Slittamento","Piena","I → VI"],["6-04","M",0,"M","",8,"m","",["Straniamento","Minaccia oscura"],"Frattura","Accentuata","I → bVIm"],["6-05","M",0,"M","",3,"m","",["Straniamento","Tensione"],"Frattura","Piena","I → bIIIm"],["6-06","M",0,"M","",1,"M","",["Sorpresa","Paura","Meraviglia"],"Frattura","Piena","I → bII"],["6-07","M",0,"M","",6,"M","",["Straniamento","Reverenza","Commozione"],"Frattura","Accentuata","I → #IV"],["6-08","M",6,"M","",0,"M","",["Commozione","Reverenza","Sollievo"],"Frattura","Accentuata","#IV → I"],["6-09","M",0,"M","",11,"M","",["Straniamento","Tensione","Attesa"],"Frattura","Piena","I → VII"],["6-10","M",0,"M","",6,"m","",["Straniamento","Paura"],"Frattura","Accentuata","I → #IVm"],["6-11","M",4,"M","",0,"M","",["Incanto","Appagamento","Sollievo"],"Arrivo","Attenuata","III → I"],["6-12","M",3,"M","",0,"M","",["Trionfo","Appagamento","Coraggio"],"Arrivo","Attenuata","bIII → I"],["6-13","M",9,"M","",0,"M","",["Eroismo","Trionfo","Sollievo"],"Arrivo","Attenuata","VI → I"],["6-14","M",8,"m","",0,"M","",["Straniamento","Meraviglia","Speranza"],"Arrivo","Attenuata","bVIm → I"],["6-15","M",1,"M","",0,"M","",["Sollievo","Appagamento","Calma"],"Arrivo","Piena","bII → I"],["6-16","M",4,"M","",8,"M","",["Incanto","Meraviglia","Stupore"],"Slittamento","Piena","III → bVI"]],EMV={"Meraviglia":[0.7,0.5],"Stupore":[0.3,0.7],"Incanto":[0.7,0.3],"Commozione":[0.3,0.5],"Trascendenza":[0.6,-0.1],"Reverenza":[0.3,-0.2],"Spiritualità":[0.5,-0.3],"Tenerezza":[0.7,-0.4],"Calore":[0.7,-0.2],"Intimità":[0.6,-0.5],"Dolcezza":[0.7,-0.5],"Nostalgia":[-0.1,-0.4],"Malinconia":[-0.4,-0.5],"Rimpianto":[-0.5,-0.3],"Serenità":[0.7,-0.6],"Calma":[0.5,-0.8],"Appagamento":[0.8,-0.4],"Sollievo":[0.7,-0.3],"Distensione":[0.6,-0.7],"Eroismo":[0.6,0.7],"Trionfo":[0.9,0.8],"Coraggio":[0.5,0.6],"Energia":[0.5,0.8],"Gioia":[0.9,0.6],"Vivacità":[0.7,0.7],"Giocosità":[0.7,0.6],"Speranza":[0.6,0.2],"Tensione":[-0.4,0.7],"Attesa":[0,0.4],"Inquietudine":[-0.5,0.5],"Attrito":[-0.5,0.5],"Ansia":[-0.7,0.7],"Paura":[-0.8,0.8],"Tristezza":[-0.7,-0.4],"Dolore":[-0.8,0.2],"Rassegnazione":[-0.5,-0.7],"Solitudine":[-0.6,-0.5],"Sofferenza":[-0.8,0.3],"Sorpresa":[0.1,0.8],"Incertezza":[-0.3,0.2],"Straniamento":[-0.3,0.3],"Minaccia oscura":[-0.8,0.6],"Lutto":[-0.9,-0.3],"Luminosità":[0.7,0.3]},EMO=store.get('jc-emo','0')=='1',EMC=[null,null,null],EMA=0,EMK=-2;
function emQ(sym){const s=pretty(String(sym||'')).replace('♭','b').replace('♯','#');const m=s.match(/^([A-G][b#]?)([^/]*)/);if(!m)return null;const r=pcOf(m[1]),t=m[2].replace(/[()\s]/g,'');let c;
  if(/^(m7b5|ø)/.test(t))c='hd';else if(/^(o|dim)/.test(t))c='dim';else if(/^(mmaj|mM|m\(maj)/.test(t))c='mM';else if(/^(m|min|-)(?!aj)/.test(t))c='m';else if(/^(maj|M7|Δ|6|add|$)/.test(t))c='M';else if(/sus/.test(t))c='sus';else if(/^(7|9|11|13|alt)/.test(t))c='7';else if(/^(\+|aug)/.test(t))c='aug';else c='?';
  const ext=(t.match(/b9|#9|b13|#11|sus4|(?<![b#])13|(?<![b#])9/g)||[]).sort().join('');return{r,c,ext}}
var EMX=[["ST-001","m",0,"m","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","Im → V7"],["ST-002","M",4,"m","",2,"m","",["Dolcezza","Intimità","Malinconia"],"Transizione","Piena","IIIm → IIm"],["ST-003","m",0,"m","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","Im → IIm7b5"],["ST-004","M",0,"M","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","I → V7"],["ST-005","M",4,"m","",3,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IIIm → bIIIo7"],["ST-006","M",10,"M","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","bVII → V7"],["ST-007","M",2,"m","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","IIm → IVm"],["ST-008","M",4,"m","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","IIIm → V7"],["ST-009","M",5,"m","",4,"m","",["Nostalgia","Rimpianto","Malinconia"],"Transizione","Piena","IVm → IIIm"],["ST-010","m",5,"7","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","IV7 → IIm7b5"],["ST-011","m",8,"M","",1,"7","",["Tensione","Inquietudine"],"Spinta","Piena","bVI → bII7"],["ST-012","M",4,"M","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","III → V7"],["ST-013","m",5,"m","",7,"sus","sus4",["Attesa"],"Spinta","Piena","IVm → V7sus"],["ST-014","M",0,"M","",1,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","I → bIIo7"],["ST-015","M",1,"7","",0,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","bII7 → Io7"],["ST-016","M",2,"m","",1,"aug","",["Stupore","Incertezza"],"Transizione","Piena","IIm → bII+"],["ST-017","M",2,"m","",4,"m","",["Nostalgia","Malinconia","Calma"],"Transizione","Piena","IIm → IIIm"],["ST-018","M",3,"M","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","bIII → V7"],["ST-019","M",4,"sus","",7,"sus","9",["Attesa"],"Spinta","Piena","III7sus → V7sus"],["ST-020","M",5,"M","",10,"7","",["Energia","Intimità","Tensione"],"Spinta","Piena","IV → bVII7"],["ST-021","M",5,"m","",1,"7","",["Tensione","Straniamento","Attesa"],"Spinta","Piena","IVm → bII7"],["ST-022","M",5,"m","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","IVm → IIm7b5"],["ST-023","M",6,"dim","",9,"m","",["Malinconia","Nostalgia","Sorpresa"],"Transizione","Piena","#IVo7 → VIm"],["ST-024","M",6,"hd","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","#IVm7b5 → IVm"],["ST-025","M",7,"7","",3,"M","",["Eroismo","Coraggio","Commozione"],"Slittamento","Piena","V7 → bIII"],["ST-026","M",9,"7","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","VI7 → IV"],["ST-027","M",9,"M","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","VI → V7"],["ST-028","M",9,"m","",7,"m","",["Coraggio","Attrito","Solitudine"],"Oscuramento","Piena","VIm → Vm"],["ST-029","M",10,"7","",1,"7","",["Tensione","Straniamento","Attesa"],"Spinta","Piena","bVII7 → bII7"],["ST-030","M",10,"M","",7,"sus","",["Attesa"],"Spinta","Piena","bVII → V7sus"],["ST-031","m",5,"7","",2,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","IV7 → IIm"],["ST-032","m",5,"m","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","IVm → IIm7b5"],["ST-033","m",7,"7","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","V7 → IVm"],["ST-034","m",10,"7","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","bVII7 → V7"],["ST-035","m",10,"M","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","bVII → IIm7b5"],["ST-036","M",0,"M","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","I → IIm7b5"],["ST-037","M",0,"m","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","Im → IIm7b5"],["ST-038","M",0,"m","",11,"M","",["Straniamento","Tensione","Attesa"],"Frattura","Piena","Im → VII"],["ST-039","M",1,"M","",2,"m","",["Intimità","Dolcezza","Tensione"],"Transizione","Piena","bII → IIm"],["ST-040","M",1,"aug","",0,"M","",["Appagamento","Serenità","Calma"],"Arrivo","Piena","bII+ → I"],["ST-041","M",2,"7","",3,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","II7 → bIIIo7"],["ST-042","M",2,"7","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","II7 → IV"],["ST-043","M",2,"7","",7,"sus","",["Attesa"],"Spinta","Piena","II7 → V7sus"],["ST-044","M",2,"hd","",0,"M","",["Serenità","Calma","Appagamento"],"Arrivo","Piena","IIm7b5 → I"],["ST-045","M",3,"M","",1,"7","",["Tensione","Straniamento","Attesa"],"Spinta","Piena","bIII → bII7"],["ST-046","M",3,"dim","",0,"M","",["Appagamento","Serenità","Trionfo"],"Arrivo","Piena","bIIIo7 → I"],["ST-047","M",4,"M","",5,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","III → IVo7"],["ST-048","M",4,"m","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","IIIm → IVm"],["ST-049","M",4,"m","",7,"m","",["Coraggio","Attrito","Solitudine"],"Oscuramento","Piena","IIIm → Vm"],["ST-050","M",5,"M","",8,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IV → bVIo7"],["ST-051","M",7,"7","",5,"mM","",["Straniamento","Sofferenza"],"Transizione","Piena","V7 → IVm(maj7)"],["ST-052","M",8,"M","",1,"7","",["Tensione","Straniamento","Attesa"],"Spinta","Piena","bVI → bII7"],["ST-053","M",9,"m","",6,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","VIm → #IVo7"],["ST-054","M",9,"m","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","VIm → V7"],["ST-055","M",9,"m","",8,"M","",["Incanto","Meraviglia","Incertezza"],"Slittamento","Piena","VIm → bVI"],["ST-056","m",0,"m","",7,"sus","",["Attesa"],"Spinta","Piena","Im → V7sus"],["ST-057","m",0,"m","",9,"dim","",["Paura","Inquietudine"],"Spinta","Piena","Im → VIo7"],["ST-058","m",2,"hd","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","IIm7b5 → IVm"],["ST-059","m",3,"7","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","bIII7 → IIm7b5"],["ST-060","m",3,"M","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","bIII → V7"],["ST-061","m",3,"m","",2,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","bIIIm → IIm"],["ST-062","m",5,"7","",0,"sus","",["Attesa"],"Spinta","Piena","IV7 → I7sus"],["ST-063","m",7,"sus","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","V7sus → IVm"],["ST-064","m",9,"7","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","VI7 → IIm7b5"],["ST-065","m",9,"hd","",7,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","VIm7b5 → Vm"],["ST-066","m",10,"7","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","bVII7 → IIm7b5"],["ST-067","m",10,"dim","",0,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","bVIIo7 → I7"],["ST-068","m",10,"sus","",5,"M","",["Eroismo","Coraggio","Sollievo"],"Schiarita","Piena","bVII7sus → IV"],["ST-069","M",0,"M","",3,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","I → bIIIo7"],["ST-070","M",0,"M","",7,"sus","",["Attesa"],"Spinta","Piena","I → V7sus"],["ST-071","M",0,"m","",7,"sus","",["Attesa"],"Spinta","Piena","Im → V7sus"],["ST-072","M",1,"M","",7,"7","b9",["Tensione","Sorpresa","Inquietudine"],"Spinta","Accentuata","bII → V7"],["ST-073","M",1,"aug","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","bII+ → IV"],["ST-074","M",1,"sus","",11,"m","9",["Malinconia","Intimità","Calma"],"Transizione","Piena","bII7sus → VIIm"],["ST-075","M",2,"dim","",0,"M","",["Serenità","Calma","Appagamento"],"Arrivo","Piena","IIo7 → I"],["ST-076","M",2,"m","",1,"M","",["Sorpresa","Paura","Meraviglia"],"Frattura","Piena","IIm → bII"],["ST-077","M",2,"m","",3,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IIm → bIIIo7"],["ST-078","M",2,"m","",4,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IIm → IIIo7"],["ST-079","M",2,"m","",5,"mM","",["Straniamento","Sofferenza"],"Transizione","Piena","IIm → IVm(maj7)"],["ST-080","M",2,"m","",7,"sus","",["Attesa"],"Spinta","Piena","IIm → V7sus"],["ST-081","M",2,"m","",10,"7","#11",["Stupore","Energia","Tensione"],"Spinta","Piena","IIm → bVII7"],["ST-082","M",2,"m","",10,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","IIm → bVIIm"],["ST-083","M",3,"7","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","bIII7 → V7"],["ST-084","M",3,"M","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","bIII → IIm7b5"],["ST-085","M",3,"M","",7,"sus","",["Attesa"],"Spinta","Piena","bIII → V7sus"],["ST-086","M",3,"aug","",0,"m","",["Malinconia","Rassegnazione","Solitudine"],"Oscuramento","Piena","bIII+ → Im"],["ST-087","M",3,"m","",2,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","bIIIm → IIo7"],["ST-088","M",3,"m","",2,"m","",["Malinconia","Dolcezza","Intimità"],"Transizione","Piena","bIIIm → IIm"],["ST-089","M",3,"m","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","bIIIm → V7"],["ST-090","M",4,"M","",2,"m","",["Dolcezza","Intimità","Malinconia"],"Transizione","Piena","III → IIm"],["ST-091","M",4,"dim","",0,"7","",["Appagamento","Distensione","Calore"],"Spinta","Piena","IIIo7 → I7"],["ST-092","M",4,"dim","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","IIIo7 → V7"],["ST-093","M",4,"m","",0,"m","",["Malinconia","Rassegnazione","Solitudine"],"Oscuramento","Piena","IIIm → Im"],["ST-094","M",4,"m","",3,"m","",["Straniamento","Tensione"],"Frattura","Piena","IIIm → bIIIm"],["ST-095","M",5,"7","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","IV7 → V7"],["ST-096","M",5,"M","",2,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IV → IIo7"],["ST-097","M",5,"M","",6,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IV → #IVo7"],["ST-098","M",5,"M","",11,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","IV → VIIo7"],["ST-099","M",5,"mM","",0,"M","9",["Serenità","Calma","Appagamento"],"Arrivo","Piena","IVm(maj7) → I"],["ST-100","M",5,"mM","",4,"m","",["Nostalgia","Rimpianto","Malinconia"],"Transizione","Piena","IVm(maj7) → IIIm"],["ST-101","M",5,"mM","",10,"7","",["Energia","Intimità","Tensione"],"Spinta","Piena","IVm(maj7) → bVII7"],["ST-102","M",5,"sus","",0,"M","",["Serenità","Calma","Appagamento"],"Arrivo","Piena","IV7sus → I"],["ST-103","M",6,"7","",3,"m","",["Straniamento","Tensione"],"Frattura","Piena","#IV7 → bIIIm"],["ST-104","M",6,"hd","",5,"M","#11",["Distensione","Serenità","Gioia"],"Transizione","Piena","#IVm7b5 → IV"],["ST-105","M",6,"m","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","#IVm → IV"],["ST-106","M",6,"m","",7,"sus","9",["Attesa"],"Spinta","Piena","#IVm → V7sus"],["ST-107","M",7,"7","",1,"7","#119",["Stupore","Attesa","Sorpresa"],"Spinta","Piena","V7 → bII7"],["ST-108","M",7,"7","",4,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","V7 → IIIo7"],["ST-109","M",7,"7","",4,"m","",["Nostalgia","Malinconia","Calma"],"Transizione","Piena","V7 → IIIm"],["ST-110","M",7,"M","",6,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","V → #IVm7b5"],["ST-111","M",7,"M","",8,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","V → bVIo7"],["ST-112","M",7,"m","",1,"7","",["Tensione","Straniamento","Attesa"],"Spinta","Piena","Vm → bII7"],["ST-113","M",7,"m","",1,"dim","",["Tensione","Inquietudine","Attesa"],"Spinta","Piena","Vm → bIIo7"],["ST-114","M",8,"7","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","bVI7 → IIm7b5"],["ST-115","M",8,"7","",5,"M","",["Distensione","Serenità","Gioia"],"Transizione","Piena","bVI7 → IV"],["ST-116","M",8,"M","",9,"m","",["Malinconia","Nostalgia","Sorpresa"],"Transizione","Piena","bVI → VIm"],["ST-117","M",8,"aug","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","bVI+ → IVm"],["ST-118","M",8,"dim","",0,"M","",["Serenità","Calma","Appagamento"],"Arrivo","Piena","bVIo7 → I"],["ST-119","M",9,"7","",2,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","VI7 → IIm7b5"],["ST-120","M",9,"7","",6,"m","",["Straniamento","Paura"],"Frattura","Piena","VI7 → #IVm"],["ST-121","M",9,"7","",7,"m","",["Coraggio","Attrito","Solitudine"],"Oscuramento","Piena","VI7 → Vm"],["ST-122","M",9,"sus","",7,"sus","9",["Attesa"],"Spinta","Piena","VI7sus → V7sus"],["ST-123","M",10,"m","",2,"m","",["Dolcezza","Intimità","Malinconia"],"Transizione","Piena","bVIIm → IIm"],["ST-124","M",10,"sus","",7,"sus","9",["Attesa"],"Spinta","Piena","bVII7sus → V7sus"],["ST-125","M",11,"7","",2,"m","",["Dolcezza","Intimità","Malinconia"],"Transizione","Piena","VII7 → IIm"],["ST-126","M",11,"7","",5,"m","",["Rimpianto","Malinconia","Solitudine"],"Oscuramento","Piena","VII7 → IVm"],["ST-127","M",11,"7","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","VII7 → V7"],["ST-128","M",11,"7","",7,"M","",["Tensione","Energia","Attesa"],"Spinta","Piena","VII7 → V"],["ST-129","M",11,"m","",7,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","VIIm → V7"],["ST-130","m",0,"M","",10,"sus","",["Attesa"],"Spinta","Piena","I → bVII7sus"],["ST-131","m",0,"m","",1,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","Im → bIIm"],["ST-132","m",0,"m","",8,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","Im → bVI7"],["ST-133","m",1,"7","",10,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","bII7 → bVIIm"],["ST-134","m",1,"M","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","bII → IIm7b5"],["ST-135","m",1,"M","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","bII → V7"],["ST-136","m",1,"m","",0,"m","",["Tristezza","Lutto","Rassegnazione"],"Arrivo","Piena","bIIm → Im"],["ST-137","m",1,"m","",10,"dim","",["Paura","Inquietudine"],"Spinta","Piena","bIIm → bVIIo7"],["ST-138","m",2,"hd","",1,"7","",["Tensione","Inquietudine"],"Spinta","Piena","IIm7b5 → bII7"],["ST-139","m",3,"M","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","bIII → IIm7b5"],["ST-140","m",4,"dim","",2,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","IIIo7 → IIm"],["ST-141","m",5,"7","",7,"sus","",["Attesa"],"Spinta","Piena","IV7 → V7sus"],["ST-142","m",7,"7","",1,"7","",["Tensione","Inquietudine"],"Spinta","Piena","V7 → bII7"],["ST-143","m",7,"7","",10,"7","",["Tensione","Attesa","Energia"],"Spinta","Piena","V7 → bVII7"],["ST-144","m",7,"M","",0,"sus","",["Attesa"],"Spinta","Piena","V → I7sus"],["ST-145","m",7,"M","",2,"hd","",["Inquietudine","Incertezza","Attesa"],"Transizione","Piena","V → IIm7b5"],["ST-146","m",7,"m","",9,"hd","",["Inquietudine","Incertezza"],"Transizione","Piena","Vm → VIm7b5"],["ST-147","m",7,"sus","",0,"m","",["Rassegnazione","Tristezza","Dolore"],"Arrivo","Piena","V7sus → Im"],["ST-148","m",7,"sus","",10,"sus","",["Attesa"],"Spinta","Piena","V7sus → bVII7sus"],["ST-149","m",8,"7","",2,"hd","",["Inquietudine","Attesa","Incertezza"],"Transizione","Piena","bVI7 → IIm7b5"],["ST-150","m",8,"7","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","bVI7 → IVm"],["ST-151","m",8,"7","",7,"sus","sus4",["Attesa"],"Spinta","Piena","bVI7 → V7sus"],["ST-152","m",8,"mM","",2,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","bVIm(maj7) → IIm"],["ST-153","m",9,"7","",5,"M","",["Eroismo","Coraggio","Sollievo"],"Schiarita","Piena","VI7 → IV"],["ST-154","m",9,"7","",7,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","VI7 → Vm"],["ST-155","m",9,"dim","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","VIo7 → IVm"],["ST-156","m",9,"dim","",8,"M","",["Calore","Serenità","Sorpresa"],"Transizione","Piena","VIo7 → bVI"],["ST-157","m",9,"hd","",0,"m","",["Rassegnazione","Tristezza","Coraggio"],"Arrivo","Piena","VIm7b5 → Im"],["ST-158","m",9,"hd","",5,"m","",["Tristezza","Rassegnazione","Solitudine"],"Transizione","Piena","VIm7b5 → IVm"],["ST-159","m",10,"7","",2,"m","",["Malinconia","Intimità","Calma"],"Transizione","Piena","bVII7 → IIm"],["ST-160","m",10,"7","",7,"sus","sus4",["Attesa"],"Spinta","Piena","bVII7 → V7sus"],["ST-161","m",10,"M","",7,"7","",["Tensione","Attesa","Inquietudine"],"Spinta","Piena","bVII → V7"],["ST-162","m",11,"M","",7,"7","b13",["Inquietudine","Ansia","Nostalgia"],"Spinta","Piena","VII → V7"]];
function emPair(S,k,ton,mo){const r=emPair1(S,k,ton,mo,EMP);if(r)return r;const x=emPair1(S,k,ton,mo,EMX);if(x)x.est=1;return x}
function emPair1(S,k,ton,mo,EMP){const a=S.s[k-1],b=S.s[k];if(!a||!b)return null;const A=emQ(a[0]),B=emQ(b[0]);if(!A||!B)return null;const M=mo=='m'?'m':'M',ra=(A.r-ton+12)%12,rb=(B.r-ton+12)%12;
  const pick=L=>{if(!L.length)return null;return L.slice().sort((x,y)=>((y[7]==B.ext)-(x[7]==B.ext))||((y[4]==A.ext)-(x[4]==A.ext))||(/[a-z]$/.test(x[0])-/[a-z]$/.test(y[0])))[0]};
  let r=pick(EMP.filter(p=>p[1]==M&&p[2]==ra&&p[3]==A.c&&p[5]==rb&&p[6]==B.c));if(r)return{p:r,how:'grado'};
  const iv=(rb-ra+12)%12;r=pick(EMP.filter(p=>(p[5]-p[2]+12)%12==iv&&p[3]==A.c&&p[6]==B.c&&(b[6]?p[5]==0||p[5]==9&&p[1]=='m':true)));if(r)return{p:r,how:'movimento'};
  r=pick(EMP.filter(p=>(p[5]-p[2]+12)%12==iv&&p[3]==A.c&&p[6]==B.c));return r?{p:r,how:'movimento'}:null}
function emSame(x,y){const A=emQ(x),B=emQ(y);return !!(A&&B&&A.r===B.r)}
function emAt(k){const t=T[TU.i],S=SONGS[TU.i];if(!S)return null;for(let j=k;j>0;j--){const a=S.s[j-1],b=S.s[j];if(a&&b&&(a[0]===b[0]||emSame(a[0],b[0])))continue;return emPair(S,j,t[3],t[4])}return null}
function emCol(q,f){if(!q)return[154,161,169];const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),YE=hx('#f2b705'),RE=hx('#d93a2b'),BL=hx('#2f6fd0'),GR=hx('#2e9e4f'),[v,a]=q,u=(v+1)/2,w=(a+1)/2,k=Math.min(1,Math.hypot(v,a));
  return[0,1,2].map(i=>(1-u)*(1-w)*BL[i]+u*(1-w)*GR[i]+(1-u)*w*RE[i]+u*w*YE[i]).map(x=>255+(x-255)*(f+(1-f)*k))}
const emRgb=c=>'rgb('+c.map(Math.round).join(',')+')';
function emWheel(box){const cx=125,cy=100,R=72,it=LANG=='it';let s=`<svg id="emw" viewBox="-22 -47 294 294" role="img" aria-label="${esc(it?'Ruota delle emozioni':'Emotion wheel')}"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="var(--line)"/><line x1="${cx-R}" x2="${cx+R}" y1="${cy}" y2="${cy}" stroke="var(--line)"/><line x1="${cx}" x2="${cx}" y1="${cy-R}" y2="${cy+R}" stroke="var(--line)"/>`;
  const N=72;for(let k=0;k<N;k++){const a0=k/N*2*Math.PI,a1=(k+1.15)/N*2*Math.PI,am=(k+.5)/N*2*Math.PI,RO=R+4,p=a=>[cx+RO*Math.cos(a),cy-RO*Math.sin(a)],[x0,y0]=p(a0),[x1,y1]=p(a1);s+=`<path d="M${x0} ${y0}A${RO} ${RO} 0 0 0 ${x1} ${y1}" fill="none" stroke="${emRgb(emCol([Math.cos(am),Math.sin(am)],.45))}" stroke-width="6"/>`}
  s+=`<text class="emax" x="${cx}" y="${cy-R-12}" text-anchor="middle">${esc(it?'attivazione alta':'high arousal')}</text><text class="emax" x="${cx}" y="${cy+R+20}" text-anchor="middle">${esc(it?'bassa':'low')}</text><text class="emax" x="${cx+R+9}" y="${cy+3}">${esc(it?'piacevole':'pleasant')}</text><text class="emax" x="${cx-R-9}" y="${cy+3}" text-anchor="end">${esc(it?'spiacevole':'unpleasant')}</text>`;
  Object.values(EMV).forEach(q=>{const[x,y]=emPt(q);s+=`<circle cx="${x}" cy="${y}" r="1.9" fill="${emRgb(emCol(q,.25))}" opacity=".55"/>`});
  s+=[2,1,0].map(i=>`<circle id="emd${i}" cx="${cx}" cy="${cy}" r="0" stroke="#fff" stroke-width="1.5"/>`).join('')+`<g id="emlab"></g></svg><div id="emtx" class="emtx"></div>`;box.innerHTML=s;EMC=[null,null,null]}
function emPt([v,a]){const cx=125,cy=100,R=72,h=Math.max(1,Math.hypot(v,a)/.95);return[cx+v/h*R,cy-a/h*R]}
var EMAR=null,EMTH=+store.get('jc-emth','1.4')||1.4;
function emTN(sym){const s=pretty(String(sym||'')).replace(/♭/g,'b').replace(/♯/g,'#').split('/')[0];const m=s.match(/^[A-G][b#]?(.*)$/);if(!m)return 0;const q=m[1];let t=0;
  if(/b9/.test(q))t+=1;if(/#9/.test(q))t+=.9;if(/b13/.test(q))t+=.9;if(/#11/.test(q))t+=.8;if(/sus/.test(q))t+=.7;if(/(^|[^b#\d])9/.test(q)&&!/maj9|add9|m9|6\/9/.test(q))t+=.4;if(/(^|[^b#\d])13/.test(q))t+=.4;if(/alt/.test(q))t+=1.8;return t}
function emARcalc(i){const S=SONGS&&SONGS[i],t=T[i];if(!S||!t)return null;const mm=t[4]=='m'?'m':'M',md=spModel()[mm],q=spSeqTok(S),ton=t[3];
  const o={u1:{},b:{},u2:{},tri:{}},inc=(d,k)=>d[k]=(d[k]||0)+1;q.forEach((x,j)=>{if(j<1)return;const a=q[j-1].t;inc(o.u1,a);inc(o.b,a+'>'+x.t);if(j>=2){const a2=q[j-2].t;inc(o.u2,a2+'|'+a);inc(o.tri,a2+'|'+a+'>'+x.t)}});
  const su={},sb={},out=[];let prev=1,E=0,st='mobile',low=0;
  q.forEach((x,j)=>{const c=S.s[x.k],C=emQ(c[0]);if(!j||!C){out.push({k:x.k,a:null,st});return}
    const p=S.s[q[j-1].k],P=emQ(p[0]),ctx=(j>1?q[j-2].t:'')+'|'+q[j-1].t;
    let Pr=Math.pow(2,-spBits(md,j>1?q[j-2].t:null,q[j-1].t,x.t,o));const n=su[ctx]||0;if(n){const w=n/(n+1.5);Pr=(1-w)*Pr+w*(sb[ctx+'>'+x.t]||0)/n}
    const bits=-Math.log2(Math.max(Pr,1e-6));su[ctx]=n+1;sb[ctx+'>'+x.t]=(sb[ctx+'>'+x.t]||0)+1;
    const tn=emTN(c[0]),same=P&&P.r===C.r,rt=same?Math.max(0,tn-emTN(p[0])):0,dom=C.c=='7'||C.c=='sus'?1:0;
    const home=(C.r-ton+12)%12==0&&(mm=='m'?C.c=='m'||C.c=='mM':C.c=='M');
    E=home?0:Math.max(bits-2,.8*E);
    let a=.93+.87*tn+.68*dom+.37*E+1.5*rt;if(home&&rt==0)a=1+.55*(prev-1);a=Math.min(7,Math.max(1,a));prev=a;
    if(st=='mobile'){low=a<EMTH?low+1:0;if(low>=2)st='statico'}else if(a>EMTH+.5){st='mobile';low=0}
    out.push({k:x.k,a,st})});return out}
function emState(k){if(!EMAR||EMAR.i!==TU.i)EMAR={i:TU.i,r:emARcalc(TU.i)};const r=EMAR.r;if(!r)return null;let f=null;for(const x of r){if(x.k<=k)f=x;else break}return f}
function emLabels(tg){const L=$('emlab');if(!L)return;const svg=L.ownerSVGElement,cx=125,cy=100;
  const boxes=[[cx-30,cy-76-9,60,11],[cx-30,cy+76+1,60,11],[cx-72-58,cy-6,52,11],[cx+72+6,cy-6,52,11]];
  tg.forEach(g=>{if(g)boxes.push([g.x-g.r,g.y-g.r,2*g.r,2*g.r])});
  const hit=b=>boxes.some(c=>b[0]<c[0]+c[2]&&b[0]+b[2]>c[0]&&b[1]<c[1]+c[3]&&b[1]+b[3]>c[1]);
  const out=[];tg.forEach((g,i)=>{if(!g)return;const fs=i?9:11,w=g.e.length*fs*.56,h=fs+1,d=g.r+3;
    const right=g.x<=cx+(i?0:30);const C=[[right?1:-1,0],[right?-1:1,0],[0,-1],[0,1],[right?1:-1,-1],[right?1:-1,1],[right?-1:1,-1],[right?-1:1,1],[0,-2],[0,2]];
    let best=null;for(const [sx,sy] of C){const x=sx>0?g.x+d:sx<0?g.x-d-w:g.x-w/2,y=sy==0?g.y-h/2:sy<0?g.y-d-h*(Math.abs(sy)):g.y+d+h*(Math.abs(sy)-1),b=[x,y,w,h];if(x<-20||x+w>270)continue;if(!hit(b)){best=b;break}if(!best)best=b}
    if(!best)return;boxes.push(best);out.push(`<text class="${i?'emsm':'emon'}" x="${best[0].toFixed(1)}" y="${(best[1]+h-2).toFixed(1)}">${esc(g.e)}</text>`)});
  const H=out.join('');if(L.innerHTML===H)return;
  const prev=svg.querySelector('#emlabold');if(prev)prev.remove();
  if(L.childNodes.length){const o=L.cloneNode(true);o.id='emlabold';o.removeAttribute('opacity');o.style.transition='none';o.style.opacity='1';L.parentNode.insertBefore(o,L);requestAnimationFrame(()=>{o.style.transition='opacity .5s';o.style.opacity='0'});setTimeout(()=>o.remove(),600)}
  L.style.transition='none';L.style.opacity='0';L.innerHTML=H;requestAnimationFrame(()=>{L.style.transition='opacity .5s';L.style.opacity='1'})}
var EMPRE=-9,EMPD=1200,EMTO=0,EMSK=-9;
function emSched(k){if(k===EMSK)return;EMSK=k;clearTimeout(EMTO);const S=SONGS&&SONGS[TU.i];if(!S||!S.s[k]||!S.s[k+1])return;const dt=(S.s[k+1][1]-S.s[k][1])*spb()*1000;if(!(dt>0))return;const D=Math.min(1200,dt*.9);EMTO=setTimeout(()=>{if(playing&&EMO){EMPD=D;emShow(k+1,'pre')}},dt-D)}
function emShow(k,ph){const box=$('emo');if(!box||!$('emw'))return;if(ph=='pre'){if(k===EMPRE)return;EMPRE=k}else{if(k===EMK)return;EMK=k;if(ph!='arr')EMPRE=-9}const ES=k>0?emState(k):null;{const v=$('emav');if(v)v.textContent=ES&&ES.a!=null?ES.a.toFixed(1).replace('.',LANG=='it'?',':'.'):'–'}const m=ES&&ES.st=='statico'?{ep:1,p:['','','','','','','','',(LANG=='it'?['Calma','Distensione','Serenità']:['Calma','Distensione','Serenità']),'','','']}:(k>0?emAt(k):null),it=LANG=='it',cx=125,cy=100,RR=[8,5.5,4.5];
  const E=m?m.p[8]:[],tg=[0,1,2].map(i=>{const q=E[i]&&EMV[E[i]];if(!q)return null;const[x,y]=emPt(q);return{x,y,r:RR[i],c:emCol(q,.25),e:E[i]}});
  const from=EMC.map((f,i)=>f||(tg[i]?{x:cx,y:cy,r:0,c:tg[i].c}:{x:cx,y:cy,r:0,c:[200,200,200]})),to=tg.map((t,i)=>t||{...from[i],r:0});
  const t0=performance.now(),D=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ph=='pre'?EMPD:ph=='arr'?(EMPRE===k?0:250):1200;if(ph=='arr'&&EMPRE===k&&EMA){EMA=requestAnimationFrame(()=>{});}cancelAnimationFrame(EMA);
  const step=t=>{const u=D?Math.min(1,(t-t0)/D):1,e=u<.5?4*u**3:1-(-2*u+2)**3/2;[0,1,2].forEach(i=>{const f=from[i],g=to[i],el=$('emd'+i);if(!el)return;const x=f.x+(g.x-f.x)*e,y=f.y+(g.y-f.y)*e,r=f.r+(g.r-f.r)*e,c=f.c.map((v,j)=>v+(g.c[j]-v)*e);el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',Math.max(0,r));el.setAttribute('fill',emRgb(c));EMC[i]={x,y,r,c}});
    if(u<1)EMA=requestAnimationFrame(step);else{EMC=EMC.map((w,i)=>tg[i]?w:null);if(!ph)emLabels(tg)}};
  if(!(ph=='arr'&&EMPRE===k))EMA=requestAnimationFrame(step);if(ph=='arr')emLabels(tg);if(ph=='pre')return;
  const tx=$('emtx');if(!tx)return;if(!m){tx.innerHTML=`<span class="emnone">${esc(k<=0?(it?'Le emozioni compaiono dal secondo accordo: ogni cambio d’accordo ha la sua.':'Emotions start at the second chord: each chord change has its own.'):(it?'Nessuna coppia del dataset per questo cambio d’accordo.':'No dataset pair for this chord change.'))}</span>`;return}
  const p=m.p;if(m.est){tx.innerHTML=`<div class="eme1" style="color:${emRgb(emCol(EMV[E[0]],.1))}">${esc(E[0]||'')}</div><div class="eme2">${E.slice(1).map(esc).join(' · ')}</div><div class="emmeta">${esc(p[9])} · ${esc(p[10])} <span class="emsrc" title="${esc((it?'Coppia stimata, non ancora verificata all’ascolto: ':'Estimated pair, not yet verified: ')+p[0]+' · '+p[11])}">${esc(p[11])}</span> <span class="emdv">${esc(it?'da verificare':'to verify')}</span></div>`;return}if(m.ep){tx.innerHTML=`<div class="eme1" style="color:${emRgb(emCol(EMV[E[0]],.1))}">${esc(E[0])}</div><div class="eme2">${E.slice(1).map(esc).join(' · ')}</div><div class="emmeta" title="${esc(it?'Attivazione sotto la soglia per più cambi: l’emozione resta ferma finché un cambio non la supera (soglie 1,4 / 1,9).':'Arousal below threshold for several changes: the emotion holds until a change exceeds it.')}">${esc(it?'Episodio statico · giro cullante':'Static episode · lulling loop')}</div>`;return}tx.innerHTML=`<div class="eme1" style="color:${emRgb(emCol(EMV[E[0]],.1))}">${esc(E[0]||'')}</div><div class="eme2">${E.slice(1).map(esc).join(' · ')}</div><div class="emmeta">${esc(p[9])}${p[9]&&p[10]?' · ':''}${esc(p[10])} <span class="emsrc" title="${esc((it?'Coppia del dataset: ':'Dataset pair: ')+p[0]+' · '+p[11]+(m.how=='movimento'?(it?' (stesso movimento, in un\'altra tonalità)':' (same motion, other key)'):''))}">${esc(p[11])}</span></div>`}
function emMount(){const sd=document.querySelector('.anside');if(!sd||$('emseg'))return;const it=LANG=='it';
  sd.insertAdjacentHTML('afterbegin',`<div class="seg emseg" id="emseg"><button data-em="0" class="${EMO?'':'on'}">${esc(it?'Circolo delle quinte':'Circle of fifths')}</button><button data-em="1" class="${EMO?'on':''}">${esc(it?'Mappa emotiva':'Emotion map')} <sup>β</sup></button></div><div id="emo" class="emo"${EMO?'':' hidden'}></div>`);
  emWheel($('emo'));{const f=x=>x.toFixed(1).replace('.',it?',':'.');$('emo').insertAdjacentHTML('beforeend',`<div class="emth"><label>${esc(it?'Soglia di attivazione':'Arousal threshold')} <input id="emthr" type="range" min="1" max="3" step="0.1" value="${EMTH}"> <b id="emthv">${f(EMTH)}</b></label><div class="emthn">${esc(it?'si ferma sotto':'holds below')} <span id="emthi">${f(EMTH)}</span> ${esc(it?'per 2 cambi, riparte sopra':'for 2 changes, moves again above')} <span id="emtho">${f(EMTH+.5)}</span> · ${esc(it?'attivazione di questo accordo':'this chord’s arousal')}: <b id="emav">–</b> · <a href="#" id="emth0">${esc(it?'valore tarato (1,4)':'calibrated (1.4)')}</a></div></div>`);
  const set=v=>{EMTH=Math.round(v*10)/10;store.set('jc-emth',String(EMTH));$('emthr').value=EMTH;$('emthv').textContent=f(EMTH);$('emthi').textContent=f(EMTH);$('emtho').textContent=f(EMTH+.5);EMAR=null;EMK=-2;emShow(emCur())};
  $('emthr').oninput=e=>set(+e.target.value);$('emth0').onclick=e=>{e.preventDefault();set(1.4)}}sd.classList.toggle('emon',EMO);EMK=-2;
  $('emseg').onclick=e=>{const b=e.target.closest('[data-em]');if(!b)return;EMO=b.dataset.em=='1';store.set('jc-emo',EMO?'1':'0');$('emseg').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('emo').hidden=!EMO;sd.classList.toggle('emon',EMO);EMK=-2;emShow(emCur())}}
function emCur(){const tg=$('tgrid');if(!tg)return 0;const n=tg.querySelector('.tch.now')||tg.querySelector('.tch.sel'),c=n&&n.closest('.tc');return c?+c.dataset.s:0}
{const st=document.createElement('style');st.textContent=`.emseg{display:flex;margin:0 0 8px}.emseg button{flex:1;font-size:13px;padding:5px 8px}.emseg sup{font-size:10px;color:#b3261e}.anside.emon .c5grid,.anside.emon .c5box{display:none!important}.emo svg{width:100%;height:auto;display:block}.emax{font:500 9px Inter,system-ui,sans-serif;fill:#8a8f96}.emon text.emon,#emlab .emon{font:700 11px Inter,system-ui,sans-serif;fill:#222}#emlab .emsm{font:500 9px Inter,system-ui,sans-serif;fill:#555}#emlab .emon{font:700 11px Inter,system-ui,sans-serif;fill:#222}
.emth{margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px;color:var(--mute);text-align:center}.emth label{display:flex;align-items:center;justify-content:center;gap:8px;color:var(--ink,#222)}.emth input{width:140px;accent-color:#b3261e}.emthn{margin-top:3px;font-size:11px}.emthn a{color:inherit}.emdv{display:inline-block;margin-left:6px;padding:0 6px;border:1px dashed #b3261e;border-radius:8px;color:#b3261e;font-size:10.5px}.emtx{text-align:center;margin-top:4px;min-height:64px}.eme1{font:700 22px var(--serif)}.eme2{font-size:14px;color:#555;margin-top:2px}.emmeta{font-size:12px;color:var(--mute);margin-top:6px}.emsrc{border-bottom:1px dotted var(--mute);cursor:help;margin-left:4px}.emnone{font-size:13px;color:var(--mute)}`;document.head.appendChild(st)}

/* Analizza: filtri sotto l'imbuto (20/12) */
function libFunnel(){const bar=document.querySelector('#lib .libbar');if(!bar)return;const it=LANG=='it';
  if(!$('libfbtn')){bar.insertAdjacentHTML('afterbegin',`<button class="chip" id="libfav" aria-pressed="false"></button><div class="libfw"><button class="chip" id="libfbtn" aria-expanded="false" aria-haspopup="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5h17l-6.5 7.6V19l-4 2v-8.4z"/></svg><span id="libflab"></span><b id="libfn"></b></button><div class="libfp" id="libfp" hidden><div class="libfh" id="libfh1"></div></div></div>`);
    const fp=$('libfp');fp.appendChild($('lib-rep'));fp.insertAdjacentHTML('beforeend','<div class="libfh" id="libfh2"></div>');fp.appendChild($('lib-lv'));bar.querySelectorAll(':scope > .sep').forEach(x=>x.remove());
    $('libfav').onclick=()=>{TL.fav=TL.fav==1?0:1;renderLib()};
    $('libfbtn').onclick=e=>{e.stopPropagation();const o=fp.hidden;fp.hidden=!o;$('libfbtn').setAttribute('aria-expanded',String(o))};
    document.addEventListener('click',e=>{if(!e.target.isConnected)return;if(!fp.hidden&&!e.target.closest('.libfw')){fp.hidden=true;$('libfbtn').setAttribute('aria-expanded','false')}});
    document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!fp.hidden){fp.hidden=true;$('libfbtn').setAttribute('aria-expanded','false')}})}
  $('libfav').textContent='★ '+tr('favs');$('libfav').classList.toggle('on',TL.fav==1);$('libfav').setAttribute('aria-pressed',String(TL.fav==1));
  $('libflab').textContent=it?'Filtri':'Filters';$('libfh1').textContent=it?'Genere':'Genre';$('libfh2').textContent=it?'Difficoltà e ordine':'Difficulty and order';
  const n=(TL.rep!='all'?1:0)+(TL.lv?1:0);$('libfn').textContent=n?String(n):'';$('libfbtn').classList.toggle('on',n>0);$('libfbtn').title=it?'Genere, difficoltà, ordine':'Genre, difficulty, order'}
if(typeof renderLib=='function'){const _rl=renderLib;renderLib=function(){const r=_rl.apply(this,arguments);try{libFunnel()}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`#lib-rep .chip .note,#lib-lv .chip .note{display:none}#lib-lv [data-fav]{display:none}#lib-lv [data-fav]+.sep{display:none}#lib .libbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.libfw{position:relative}#libfbtn{display:inline-flex;align-items:center;gap:6px}#libfn:empty{display:none}#libfn{background:#b3261e;color:#fff;border-radius:9px;min-width:18px;height:18px;font-size:11px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px}.libfp{position:absolute;z-index:40;top:calc(100% + 6px);left:0;width:min(620px,86vw);background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.12);padding:12px 14px}.libfp .chips{flex-wrap:wrap;margin:0 0 6px}.libfh{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:4px 0 6px;font-weight:600}`;document.head.appendChild(st)}


/* ===== Nuova struttura (22/12): barra Brani · Laboratorio · Tu, pagina Brani "Cerca e parti" ===== */
const NS={so:-1,F:null};
const nsIt=()=>LANG=='it';
const NSAX=()=>nsIt()?['Dominanti secondarie','Regioni lontane','Cadenze evitate','Tensioni alterate','Diminuiti','Sostituti di tritono']:['Secondary dominants','Remote regions','Evaded cadences','Altered tensions','Diminished','Tritone subs'];
const NSAXD=()=>nsIt()?['II–V verso altri gradi','bII, #IV, bVI, bIII…','la dominante non risolve','b9, b13, #5, #11','accordi o7','subV7']:['II–V to other degrees','bII, #IV, bVI, bIII…','the dominant does not resolve','b9, b13, #5, #11','o7 chords','subV7'];
const NSLV=()=>nsIt()?['Primi passi','Base','Intermedio','Avanzato','Esperto']:['First steps','Basic','Intermediate','Advanced','Expert'];
/* impronta armonica: 6 valori 0–1 per brano, calcolati dalle cadenze analizzate (R) */
function nsPrints(){if(NS.F&&NS.F.length==T.length)return NS.F;const REM=new Set(['bII','#IV','VII','bVI','bIII','III']),ALT=new Set(['b9','b13','#5','#11','b5','#9']);
  const C=T.map(()=>[0,0,0,0,0,0]);R.forEach(r=>{const f=C[r.t];if(!f)return;if(r.k=='c'&&r.g&&r.g!='I')f[0]++;if(REM.has(r.g))f[1]++;if(r.o=='evitata'||/^inganno/.test(r.o||''))f[2]++;if((r.x||[]).some(a=>ALT.has(a)))f[3]++;if(r.sh=='viio7-I')f[4]++;if(r.sh&&r.sh.includes('subV'))f[5]++});
  const mx=[0,1,2,3,4,5].map(j=>{const v=C.map(f=>f[j]).sort((a,b)=>b-a);return Math.max(v[Math.min(2,v.length-1)]||0,1)});
  return NS.F=C.map(f=>f.map((v,j)=>Math.min(1,v/mx[j])))}
function nsImp(f,sz){const c=sz/2,R0=c-3;return`<svg class="nsimp" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true">${[0,1,2,3,4,5].map(i=>{const a=-Math.PI/2+i*Math.PI/3;return`<line x1="${c}" y1="${c}" x2="${(c+R0*Math.cos(a)).toFixed(1)}" y2="${(c+R0*Math.sin(a)).toFixed(1)}"/>`}).join('')}<polygon points="${f.map((v,i)=>{const a=-Math.PI/2+i*Math.PI/3,r=2+(R0-2)*v;return(c+r*Math.cos(a)).toFixed(1)+','+(c+r*Math.sin(a)).toFixed(1)}).join(' ')}"/></svg>`}
function nsCard(i){const F=nsPrints();return`<button class="nstc" data-nstune="${i}">${nsImp(F[i],44)}<span><b>${esc(T[i][0])}</b><small>${esc(T[i][1]||'')}</small></span></button>`}
function nsCount(){const c={};T.forEach((t,i)=>{const r=REP(i);c[r]=(c[r]||0)+1});const L={jazz:'jazz',pop:tr('repPop'),ita:tr('repIta'),cls:tr('repCls')};
  return`<b>${fmt(T.length)} ${nsIt()?'brani analizzati':'tunes analysed'}</b>: ${['jazz','pop','ita','cls'].concat(Object.keys(c).filter(k=>!L[k])).filter(k=>c[k]).map(k=>fmt(c[k])+' '+esc(String(L[k]||k).toLowerCase())).join(' · ')}`}
function renderBrani(){const it=nsIt(),F=nsPrints(),AX=NSAX(),LV=NSLV();let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}
  const last=L&&L.t=='tune'&&T[L.i]?`<button class="nsres" data-nstune="${L.i}">↺ ${it?'Ultimo brano aperto su questo dispositivo:':'Last tune opened on this device:'} <b>${esc(T[L.i][0])}</b></button>`:'';
  const MAX=40;
  const rows=[1,2,3,4,5].map(l=>{let ids=T.map((t,i)=>i).filter(i=>T[i][8]==l&&nsBOk(i));if(!ids.length)return'';
    ids.sort((a,b)=>NS.bcad?(nsCadCount(NS.bcad).n[b]-nsCadCount(NS.bcad).n[a]||T[b][6]-T[a][6]):NS.so>=0?(F[b][NS.so]-F[a][NS.so])||(T[b][6]-T[a][6]):(T[b][6]-T[a][6]));
    const more=ids.length>MAX?`<button class="nstc nsmore" data-nslv="${l}"><span><b>${it?'Vedi tutti':'See all'}</b><small>${fmt(ids.length)} ${it?(ids.length==1?'brano':'brani'):(ids.length==1?'tune':'tunes')} →</small></span></button>`:'';
    return`<div class="nslv"><h3><i>${dots(l)}</i>${esc(LV[l-1])} <span class="note">${fmt(ids.length)} ${it?(ids.length==1?'brano':'brani'):(ids.length==1?'tune':'tunes')}</span></h3><div class="nsrow">${ids.slice(0,MAX).map(nsCard).join('')}${more}</div></div>`}).join('');
  $('v-brani').innerHTML=`<h2 class="nsh">${it?'Ogni brano, il suo giro armonico.':'Every tune, its chord progression.'}</h2>
  <p class="nscnt">${nsCount()} · <a href="#stats">${it?'Statistiche del repertorio →':'Repertoire statistics →'}</a></p>
  <button class="nssrch" id="ns-srch" type="button">⌕ ${it?'Titolo, autore o cadenza':'Title, composer or cadence'}</button>${last}
  <p class="nssol">${it?'Metti prima i brani con più…':'Put first the tunes with more…'}</p>
  <div class="nssort"><button class="chip${NS.so<0?' on':''}" data-nsso="-1">${it?'Più noti':'Best known'}</button>${AX.map((a,k)=>`<button class="chip${NS.so==k?' on':''}" data-nsso="${k}">${esc(a)}</button>`).join('')}</div>
  ${nsBFilt()}${rows||nsBNone()}
  <div class="nsfoot"><button class="nscard" id="ns-leg" type="button"><b>${it?'Come si legge la forma':'How to read the shape'}</b><span>${it?'Legenda dell’impronta armonica':'Key to the harmonic fingerprint'}</span></button></div>`}
function nsLegend(){const it=nsIt(),AX=NSAX(),D=NSAXD(),cx=200,cy=150,Rr=82,ex=[.55,.8,.3,.95,.2,.6];let g='';
  AX.forEach((a,i)=>{const t=-Math.PI/2+i*Math.PI/3,x=cx+Rr*Math.cos(t),y=cy+Rr*Math.sin(t),lx=cx+(Rr+14)*Math.cos(t),ly=cy+(Rr+14)*Math.sin(t)+(i==0?-14:i==3?10:0),an=Math.abs(Math.cos(t))<.2?'middle':Math.cos(t)>0?'start':'end';
    g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${an}" style="font:600 12px Inter;fill:currentColor">${esc(a)}</text><text x="${lx.toFixed(1)}" y="${(ly+14).toFixed(1)}" text-anchor="${an}" style="font:11px Inter;fill:var(--mute)">${esc(D[i])}</text>`});
  g+=`<polygon points="${ex.map((v,i)=>{const t=-Math.PI/2+i*Math.PI/3;return(cx+Rr*v*Math.cos(t)).toFixed(1)+','+(cy+Rr*v*Math.sin(t)).toFixed(1)}).join(' ')}" fill="var(--teal)" fill-opacity=".22" stroke="var(--teal)" stroke-width="2"/>`;
  const F=nsPrints(),exs=T.map((t,i)=>i).filter(i=>REP(i)=='jazz').sort((a,b)=>F[a].reduce((x,y)=>x+y,0)-F[b].reduce((x,y)=>x+y,0));const pick=exs.length>3?[exs[0],exs[Math.floor(exs.length*.4)],exs[Math.floor(exs.length*.75)],exs[exs.length-1]]:exs;
  openModal(it?'Come si legge la forma':'How to read the shape',`<p>${it?'Ogni raggio è un aspetto dell’armonia del brano: più è lungo, più quell’aspetto è presente. Una forma piccola indica un’armonia semplice; una forma grande o allungata, un brano ricco di quell’elemento. I valori vengono dalle cadenze analizzate di ciascun brano e sono provvisori.':'Each spoke is one aspect of the tune’s harmony: the longer it is, the more of it there is. The values come from each tune’s analysed cadences and are provisional.'}</p>
   <svg viewBox="-40 0 480 300" style="width:100%;height:auto;color:var(--ink)" role="img" aria-label="${it?'Legenda dei sei raggi':'Key to the six spokes'}">${g}</svg>
   <h4>${it?'Esempi':'Examples'}</h4><div class="nsrow nswrap">${pick.map(nsCard).join('')}</div>`)}
function renderLab(){const it=nsIt();$('v-lab').innerHTML=`<h2 class="nsh">${it?'Laboratorio':'Lab'}</h2><p class="hint" style="display:block">${it?'Quattro modi di esercitarsi, dal frammento al brano intero.':'Four ways to practise, from a fragment to a whole tune.'}</p>
  <div class="nslab"><a class="nscard big" href="#learn"><b>${it?'Allena':'Train'}</b><span>${it?'Allenati sulle cadenze con il percorso a livelli':'Recognise cadences: levelled course or free choice'}</span></a>
  <a class="nscard big" href="#brani"><b>${it?'Trova gli accordi':'Find the chords'}</b><span>${it?'Prevedi il prossimo accordo, fra 3. Per ora: apri un brano e premi «Indovina».':'Predict the next chord, out of 3. For now: open a tune and press «Guess».'}</span></a>
  <a class="nscard big" href="#brani"><b>${it?'Trascrivi':'Transcribe'}</b><span>${it?'Un brano intero a orecchio. Per ora: apri un brano e scegli la scheda Trascrivi.':'A whole tune by ear. For now: open a tune and choose the Transcribe tab.'}</span></a>
  <a class="nscard big dash" href="#compose"><b>${it?'Componi':'Compose'}</b><span>${it?'Il repertorio ti suggerisce il prossimo accordo':'The repertoire suggests the next chord'}</span></a></div>
  <p class="note" style="margin-top:14px">${it?'Ancora qui finché non arriva la scheda della cadenza:':'Still here until the cadence card arrives:'} <a href="#cadences">${esc(tr('pCad')||'Tutte le cadenze')}</a></p>`}
function renderTu(){const it=nsIt();const card=(id,t,s,href)=>href?`<a class="nscard" href="${href}"><b>${t}</b><span>${s}</span></a>`:`<button class="nscard" type="button" id="${id}"><b>${t}</b><span>${s}</span></button>`;
  $('v-tu').innerHTML=`<h2 class="nsh">${it?'Tu':'You'}</h2>
  <div class="nsdev"><b>${it?'I tuoi dati restano su questo dispositivo.':'Your data stays on this device.'}</b> ${it?'Harmony Atlas non usa account: progressi, preferiti e giri sono salvati solo in questo browser. Su un altro telefono o computer ripartono da zero, a meno che tu non li porti con te.':'Harmony Atlas has no accounts: progress, favourites and progressions are saved only in this browser. On another phone or computer they start from zero, unless you bring them with you.'}</div>
  <div class="nslab">${card('ns-save',it?'⤓ Salva i tuoi dati in un file':'⤓ Save your data to a file',it?'Per portarli su un altro dispositivo':'To bring them to another device')}
  ${card('ns-load',it?'⤒ Carica i dati da un file':'⤒ Load data from a file',it?'Sostituisce i dati di questo dispositivo':'Replaces the data on this device')}
  ${card('ns-fav','★ '+esc(tr('favs')),it?'I brani che hai segnato':'Tunes you marked')}
  ${card('ns-my',esc(tr('repMy')),it?'Le progressioni salvate da Componi':'Progressions saved from Compose')}
  ${card('ns-cls',it?'Classe':'Class',it?'Codice classe (per insegnanti e studenti)':'Class code (teachers and students)')}
  ${card('',it?'Diario della classe':'Class log',it?'Per l’insegnante':'For the teacher','#diario')}
  ${card('',esc(tr('pGuide')||'Guida alla notazione Berklee'),it?'Gradi, qualità, dominanti secondarie…':'Degrees, qualities, secondary dominants…','#guide')}
  ${card('ns-set',it?'Impostazioni':'Settings',it?'Suono, notazione, lingua':'Sound, notation, language')}
  ${card('ns-tour',it?'Rivedi il tour guidato':'Show the guided tour again','')}</div>
  <input type="file" id="ns-file" accept=".json,application/json" hidden>`}
function nsNav(v){if(v=='home'){['brani','lab','tu'].forEach(k=>{const b=$('nav-'+k);if(b){b.classList.remove('on');b.setAttribute('aria-current','false')}});return}const h=location.hash.slice(1),tab=['learn','compose','lab','cad'].includes(v)?'lab':['tu','guide','diario'].includes(v)?'tu':'brani';['brani','lab','tu'].forEach(k=>{const b=$('nav-'+k);if(b){b.classList.toggle('on',k==tab);b.setAttribute('aria-current',k==tab?'page':'false')}})}
(function nsInit(){const it=nsIt(),main=document.querySelector('main');
  ['brani','lab','tu'].forEach(k=>{if(!$('v-'+k)){const s=document.createElement('section');s.id='v-'+k;s.hidden=true;main.insertBefore(s,$('v-home'))}});
  const nav=document.querySelector('nav.levels');const ic={brani:'♫',lab:'✎',tu:'●'},lb={brani:it?'Brani':'Tunes',lab:it?'Laboratorio':'Lab',tu:it?'Tu':'You'};
  ['brani','lab','tu'].forEach(k=>{if($('nav-'+k))return;const b=document.createElement('button');b.className='lvl nsnav';b.id='nav-'+k;b.innerHTML=`<span class="nvi" aria-hidden="true">${ic[k]}</span><span>${lb[k]}</span>`;b.onclick=()=>{location.hash=k};nav.appendChild(b)});
  document.querySelector('.brand').setAttribute('href','#brani');
  document.addEventListener('click',e=>{const t=e.target.closest('[data-nstune]');if(t){openTune(+t.dataset.nstune);return}
    const so=e.target.closest('[data-nsso]');if(so){NS.so=+so.dataset.nsso;const y=scrollY;renderBrani();scrollTo(0,y);return}
    const lv=e.target.closest('[data-nslv]');if(lv){TL.lv=+lv.dataset.nslv;TL.rep='all';TL.fav=0;location.hash='tunes';return}
    const id=(e.target.closest('button[id^="ns-"]')||{}).id;if(!id)return;
    if(id=='ns-srch'){const o=$('omni-open');if(o)o.click();setTimeout(()=>{const i=$('omni');if(i)i.focus()},50)}
    else if(id=='ns-leg')nsLegend();else if(id=='ns-save')progExport();else if(id=='ns-load')$('ns-file').click();
    else if(id=='ns-fav'){TL.rep='all';TL.lv=0;TL.fav=1;location.hash='tunes'}else if(id=='ns-my'){TL.rep='my';TL.fav=0;location.hash='tunes'}
    else if(id=='ns-cls'){const c=$('cls-b');if(c)c.click()}else if(id=='ns-set')openSettings();else if(id=='ns-tour')tour(0)});
  document.addEventListener('change',e=>{if(e.target.id=='ns-file'&&e.target.files[0])progImport(e.target.files[0])});
  const st=document.createElement('style');st.id='ns-css';st.textContent=`
#nav-learn,#nav-tunes,#nav-compose{display:none!important}
header nav.levels .lvl.nsnav{width:auto;height:42px;padding:0 14px;gap:7px;font:600 15px Inter;display:inline-flex;align-items:center}header nav.levels .lvl.nsnav .nvi{font-size:15px}
.nsnav.on{background:var(--redbg);border-color:var(--red);color:var(--red)}
.nsh{font:700 clamp(26px,3.4vw,36px)/1.1 var(--serif);margin:4px 0 6px}
.nscnt{color:var(--mute);margin:0 0 14px;font-size:15px}.nscnt b{color:var(--ink);font-weight:600}.nscnt a{color:var(--red)}
.nssrch{display:block;width:100%;max-width:620px;text-align:left;min-height:50px;border-radius:999px;padding:0 20px;font-size:16px;color:var(--mute);background:var(--paper)}
.nsres{display:block;border:0;background:none;padding:8px 2px 0;min-height:0;font-size:14px;color:var(--mute);text-align:left}.nsres b{color:var(--ink);font-weight:600}
.nssol{font:600 13px Inter;color:var(--mute);margin:18px 0 6px}
.nssort{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.nssort .chip{flex:none}
.nslv{margin:18px 0 4px}.nslv h3{font:600 15px Inter;margin:0 0 8px;display:flex;gap:10px;align-items:baseline}.nslv h3 i{font-style:normal;color:var(--red);letter-spacing:1px;font-size:13px}
.nsrow{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}.nsrow.nswrap{flex-wrap:wrap;overflow:visible}
.nstc{flex:0 0 190px;scroll-snap-align:start;display:flex;gap:10px;align-items:center;text-align:left;background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:8px 10px;min-height:64px}
.nstc:hover{border-color:var(--ink)}.nstc b{display:block;font-size:14px;font-weight:600;line-height:1.25}.nstc small{display:block;font-size:12px;color:var(--mute)}
.nsmore{flex-basis:130px;justify-content:center}.nsmore b{color:var(--red)}
.nsimp{flex:none}.nsimp line{stroke:var(--line)}.nsimp polygon{fill:var(--teal);fill-opacity:.25;stroke:var(--teal);stroke-width:1.2}
.nsfoot,.nslab{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px;margin-top:22px}
.nscard{display:block;text-align:left;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;color:var(--ink);text-decoration:none;min-height:0}
.nscard:hover{border-color:var(--ink)}.nscard b{display:block;font-weight:600;font-size:16px}.nscard span{display:block;font-size:13px;color:var(--mute);margin-top:2px}
.nscard.big b{font:700 21px var(--serif)}.nscard.dash{border-style:dashed}
.nsdev{background:var(--chip);border-radius:12px;padding:12px 16px;font-size:14px;color:var(--mute);max-width:80ch}.nsdev b{color:var(--ink)}
body[data-view=brani] #nav-do{display:none}`;document.head.appendChild(st)})();

/* ===== Tappa 2 (22/12): pagina del brano — Esercitati, cadenze del brano, brani vicini ===== */
function nsTuneCats(i){buildCats();const seen=new Map();R.forEach(r=>{if(r.t!==i)return;const c=catOf(r);if(c&&CATBY[c])seen.set(c,(seen.get(c)||0)+1)});
  return[...seen.keys()].map(id=>CATBY[id]).sort((a,b)=>FAMS.indexOf(a.fam)-FAMS.indexOf(b.fam)||b.tunes-a.tunes)}
function nsNear(i,n){const F=nsPrints(),d=j=>F[j].reduce((a,v,k)=>a+(v-F[i][k])**2,0)+0.08*(T[j][8]-T[i][8])**2;
  return T.map((t,j)=>j).filter(j=>j!==i).sort((a,b)=>d(a)-d(b)||T[b][6]-T[a][6]).slice(0,n)}
function nsTune(){const i=TU.i;if(i<0||TU.my||!T[i])return;const it=nsIt(),F=nsPrints(),cats=nsTuneCats(i);
  const old=$('ns-tp');if(old)old.remove();const head=document.querySelector('#t-body > .panel');if(!head)return;
  const el=document.createElement('div');el.id='ns-tp';el.className='panel nstp';
  el.innerHTML=`<button class="nstpimp" id="ns-tpleg" type="button" title="${it?'Impronta armonica: come si legge':'Harmonic fingerprint: how to read it'}">${nsImp(F[i],64)}</button>
   <div class="nstpx"><h3>${it?'Studia questo brano':'Study this tune'}</h3>
   <div class="nstpa nsact">
   <button type="button" data-nsact="an"><b>${it?'Analizza':'Analyse'}</b><small>${it?'i gradi sotto gli accordi':'degrees under the chords'}</small></button>
   <button type="button" data-nsact="seg"><b>${it?'Trova gli accordi':'Find the chords'}</b><small>${it?'individua gli accordi nascosti':'find the hidden chords'}</small></button>
   <button type="button" id="ns-trasc"><b>${it?'Trascrivi':'Transcribe'}</b><small>${it?'tutto il brano, a orecchio':'the whole tune, by ear'}</small></button>
   <button type="button" data-nsact="gt"><b>${it?'Canta le guide tones':'Sing the guide tones'}</b><small>${it?'3ª e 7ª di ogni accordo':'3rd and 7th of each chord'}</small></button>
   ${cats.some(c=>['V','subV','viio7'].includes(c.fam))?`<button type="button" id="ns-allena"><b>${it?'Allenati su queste cadenze':'Train these cadences'}</b><small>${it?'frammenti da questo e altri brani':'fragments from this and other tunes'}</small></button>`:''}</div>
   ${cats.length?`<h3>${it?'Cadenze in questo brano':'Cadences in this tune'}</h3><div class="chips nstpc">${cats.map(c=>`<button class="chip" data-nscat="${esc(c.id)}" title="${esc(humName(c))}">${esc(catName(c))}</button>`).join('')}</div>`:''}</div>`;
  head.after(el);
  const rec=$('t-rec');if(rec){const o=$('ns-near');if(o)o.remove();const nb=nsNear(i,5);const p=document.createElement('div');p.id='ns-near';p.className='panel';
    p.innerHTML=`<h3 style="margin:0 0 4px">${it?'Brani vicini':'Similar tunes'}</h3><p class="note" style="margin:0 0 10px">${it?'Hanno un’impronta armonica simile a questo brano.':'Their harmonic fingerprint is similar to this tune.'}</p><div class="nsrow">${nb.map(nsCard).join('')}</div>`;rec.prepend(p)}}
{const _rt=renderTune;renderTune=async function(){try{if(TU.i!==NS.lt){NS.lt=TU.i;EMO=false;store.set('jc-emo','0')}}catch(e){}const r=await _rt.apply(this,arguments);try{nsTune()}catch(e){console.error(e)}return r}}
function nsGoView(v,then){const b=document.querySelector(`#t-body .tabs [data-v="${v}"]`);if(b&&!b.classList.contains('on'))b.click();let n=0;const w=()=>{const ok=then();if(!ok&&n++<20)setTimeout(w,100)};setTimeout(w,60)}
document.addEventListener('click',e=>{const b=e.target.closest('#ns-segui,#ns-trasc,#ns-allena,#ns-tpleg,[data-nscat]');if(!b)return;
  if(b.id=='ns-tpleg')nsLegend();
  else if(b.id=='ns-trasc'){nsGoView('transcribe',()=>true);setTimeout(()=>{const v=$('t-view');if(v)v.scrollIntoView({behavior:'smooth',block:'start'})},250)}
  else if(b.id=='ns-segui'){nsGoView('analysis',()=>{const g=$('tp-gs');if(!g)return false;if(!g.classList.contains('on'))g.click();g.scrollIntoView({behavior:'smooth',block:'center'});return true})}
  else if(b.id=='ns-allena'){const ok=new Set(mapCats().map(c=>c.id));const ids=nsTuneCats(TU.i).map(c=>c.id).filter(id=>ok.has(id));if(ids.length){FR.sel=new Set(ids);store.set('jc-fsel',ids.join('~'));FR.page=0}CO.mode='free';store.set('jc-lmode','free');location.hash='learn'}
  else if(b.dataset.nscat){location.hash='cadences'}});
{const st=document.createElement('style');st.textContent=`
.nstp{display:flex;gap:16px;align-items:flex-start}
.nstpimp{flex:none;border:0;background:none;padding:0;min-height:0;cursor:help}
.nstpx{flex:1}.nstpx h3{font:600 13px Inter;color:var(--mute);margin:0 0 8px}.nstpx h3+.nstpc{margin-bottom:0}
.nstpa{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.nstpa button{flex:1 1 170px;text-align:left;min-height:56px;border-radius:12px;border:1px solid var(--ink);background:var(--paper);padding:8px 12px}
.nstpa button b{display:block;font-weight:600;font-size:14px}.nstpa button small{display:block;font-size:12px;color:var(--mute)}
.nstpa button:hover{background:var(--chip)}
@media(max-width:700px){.nstp{gap:10px;padding:12px}.nstpimp svg{width:44px;height:44px}.nstpa{flex-wrap:nowrap;gap:6px;margin-bottom:8px}.nstpa button{flex:1 1 0;min-height:52px;padding:6px 8px}.nstpa button b{font-size:12.5px;line-height:1.2}.nstpa button small{display:none}.nstpc .chip{min-height:30px;font-size:12px;padding:0 9px}}`;document.head.appendChild(st)}
/* === Tappa 3: scheda della cadenza (#cadenza-<id>) === */
function nsOrd(n){return n+'ª'}
function nsExBuild(r){const S=SONGS&&SONGS[r.t];if(!S||!S.s)return null;const bpb=S.bpb||4,secs=sections(S,bpb),b0=r.b-1,b1=Math.max(r.e||r.b,r.b)-1;
  let k=secs.findIndex(x=>b0>=x.b0&&b0<=x.b1);const sc=k>=0?secs[k]:{name:'',b0:Math.max(0,b0-4),b1:b1};const rep=k>=0?secs.slice(0,k).filter(x=>x.name==sc.name).length:0;
  let st=sc.b0;if(b0-st>=8)st=sc.b0+Math.floor((b0-sc.b0)/8)*8;if(b0-st<2&&b0>=2)st=Math.max(0,b0-4);
  const inQ=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=b0*bpb-1e-6&&S.s[i][1]<(b1+1)*bpb-1e-6),want=r.c.split('|'),n=want.length;
  let q=inQ.findIndex((i,j)=>j+n<=inQ.length&&want.every((w,m)=>S.s[inQ[j+m]][0]==w));if(q<0)q=Math.max(0,inQ.length-n);const cad=inQ.slice(q,q+n);if(!cad.length)return null;
  const bar=i=>Math.floor(S.s[i][1]/bpb+1e-6);const lastB=Math.max(bar(cad[cad.length-1]),b1);const end=Math.max(sc.b1,lastB);
  const syms={};cad.forEach((i,j)=>{const b=bar(i);(syms[b]=syms[b]||[]).push(transSym(S.s[i][0],T[r.t][3],T[r.t][4]))});
  return{r,S,bpb,sc,rep,st,from:Math.min(st,sc.b0),b0,cad,syms,end,pos:b0-sc.b0+1}}
function nsExLabel(x,it){const nm=x.sc.name;if(!nm)return(it?'battuta ':'bar ')+(x.b0+1);return it?`${nsOrd(x.pos)} battuta di ${nm}${x.rep?` (${x.rep+1}ª volta)`:''}`:`bar ${x.pos} of ${nm}${x.rep?` (time ${x.rep+1})`:''}`}
function nsExFill(){const it=nsIt(),box=$('ns-exl'),c=CATBY[NS.cad];if(!box||!c)return;
  const first={};c.ids.forEach(i=>{const t=R[i].t;if(first[t]==null)first[t]=i});
  let order=(NS.exT||[]).filter(t=>first[t]!=null);if(NS.from!=null&&first[NS.from]!=null)order=[NS.from,...order.filter(t=>t!=NS.from)];
  const pages=Math.max(1,Math.ceil(order.length/3)),p=(NS.exP||0)%pages;NS.ex=[];
  const list=order.slice(p*3,p*3+3).map(t=>nsExBuild(R[first[t]])).filter(Boolean);
  box.innerHTML=list.map((x,k)=>{NS.ex[k]=x;const bars=[];for(let b=x.from;b<=x.end;b++)bars.push(b);
    return `<div class="nsex"><div class="nsexh"><button class="main nsexp" data-nsex="${k}" aria-label="${it?'Ascolta':'Play'}">▶</button><div><button class="linkb nsext" data-nstune="${x.r.t}">${esc(T[x.r.t][0])}</button><div class="note">${esc(nsExLabel(x,it))} · ${esc(tr('out')[x.r.o]||x.r.o||'')}</div></div></div>
     <div class="nsbars">${bars.map(b=>`${b==x.sc.b0&&x.sc.name?`<span class="nssec">${esc(x.sc.name)}</span>`:''}<span class="nsbar${x.syms[b]?' cad':''}${b<x.st?' pre':''}" data-b="${b}">${x.syms[b]?esc(x.syms[b].join(' ')):''}</span>`).join('')}</div></div>`}).join('')||`<p class="note">${it?'Nessun esempio disponibile.':'No examples.'}</p>`;
  box.insertAdjacentHTML('beforeend',`<p class="acts">${pages>1?`<button id="ns-exm">${it?'Altri esempi':'More examples'} (${p+1}/${pages})</button>`:''}<button class="ghost" id="ns-excat">${it?'Tutti gli esempi nel catalogo':'All examples in the catalogue'}</button></p>`)}
function nsExPlay(k){const x=NS.ex&&NS.ex[k];if(!x)return;const S=x.S,bpb=x.bpb,last=x.cad[x.cad.length-1],root=$('ns-exl').querySelectorAll('.nsex')[k];
  const el=b=>root.querySelector(`.nsbar[data-b="${b}"]`);
  const seq=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=x.st*bpb-1e-6&&i<=last).map(i=>({notes:S.s[i][11],beats:Math.min(S.s[i][2],8),el:el(Math.floor(S.s[i][1]/bpb+1e-6))}));
  if(seq.length&&x.r.o=='risolta'){const L=seq[seq.length-1];L.beats=Math.max(L.beats,4)}
  const lab=T[x.r.t][0]+' · '+nsExLabel(x,nsIt());setCtx({label:lab,replay:()=>nsExPlay(k)});play(seq,TU.bass,lab)}

const NSREP={jazz:['jazz','jazz'],pop:['pop internazionale','international pop'],ita:['italiani','Italian'],cls:['classica','classical']};
let _nsGoCat=goCat;
goCat=function(id,of){if(of){_nsGoCat(id,of);return}location.hash='cadenza-'+encodeURIComponent(id)};
function renderScad(){const it=nsIt(),el=$('v-scad');buildCats();const id=NS.cad,c=CATBY[id];
  if(!c){el.innerHTML=`<div class="panel"><p>${it?'Cadenza non trovata.':'Cadence not found.'}</p><p><a href="#cadences">${it?'Tutte le cadenze':'All cadences'}</a></p></div>`;return}
  const n=c.ids.length,per={},cnt={};c.ids.forEach(i=>{const r=R[i];per[r.t]=(per[r.t]||0)+1;cnt[r.o]=(cnt[r.o]||0)+1});
  const tunes=Object.keys(per).map(Number).sort((a,b)=>T[b][6]-T[a][6]||per[b]-per[a]);
  const reps={};tunes.forEach(i=>{const k=REP(i);reps[k]=(reps[k]||0)+1});
  const resP=Math.round((cnt.risolta||0)/n*100);const keys=Object.keys(OUTCOL).filter(k=>cnt[k]);const outN=tr('out')||{};
  const withII=c.fam=='V'?c.ids.filter(i=>R[i].l.split('|').includes('II')).length:-1;
  const canTrain=mapCats().some(x=>x.id==id);const from=NS.from;const all=NS.allT;const shown=all?tunes:tunes.slice(0,40);
  el.innerHTML=`<p class="nsback"><button class="linkb" id="ns-back">← ${it?'indietro':'back'}</button></p>
  <div class="panel nscad"><div class="nscadh"><div><h2>${esc(c.fam=='p'?humName(c):catName(c))}</h2><p class="nscads">${c.minor&&c.g=='I'&&c.fam!='p'&&c.fam!='i'?(it?'in La minore:':'in A minor:'):(it?'in Do:':'in C:')} <b>${esc(catInC(c))}</b> <button class="q" data-help="notations" aria-label="?">?</button></p></div><span class="badge">${esc(nsCadGT(c.lv))}</span></div>
   <p class="nsline">${it?`Compare in <b>${fmt(c.tunes)}</b> ${c.tunes==1?'brano':'brani'}`:`Found in <b>${fmt(c.tunes)}</b> tunes`}${c.fam=='p'||c.fam=='i'?'':it?` e risolve <b>${resP}%</b> delle volte`:`, resolves <b>${resP}%</b> of the time`}.</p>
   <details class="nsmore"><summary>${it?'Altri dati':'More data'}</summary><p class="note">${c.fam=='p'?'':`${it?'Nome':'Name'}: ${esc(humName(c))} · `}${it?'volte in tutto':'occurrences'}: ${fmt(n)}${withII>=0?` · ${it?'preceduta dal II':'with its II'}: ${Math.round(withII/n*100)}%${withII?` (${['m','h'].map(q=>`${q=='m'?'IIm7':'IIm7(b5)'} ${Math.round(c.ids.filter(i=>iiQ(R[i])==q).length/n*100)}%`).join(', ')})`:''}`:''}</p>
   ${keys.length>1?`<p class="note" style="margin:10px 0 0">${it?'Come prosegue':'What happens next'}</p><div class="nsob">${keys.map(k=>`<i style="width:${(cnt[k]/n*100).toFixed(2)}%;background:${OUTCOL[k]}" title="${esc((outN[k]||k)+': '+Math.round(cnt[k]/n*100)+'%')}"></i>`).join('')}</div><div class="olegend">${keys.map(k=>`<span><i style="background:${OUTCOL[k]}"></i>${esc(outN[k]||k)} ${Math.round(cnt[k]/n*100)}%</span>`).join('')}</div>`:''}
   </details><div class="nsacts">${canTrain?`<button id="ns-tr">${it?'Allenati su questa cadenza':'Train on this cadence'}</button>`:''}</div></div>
  <div class="panel nscad"><h3>${it?'Ascolta dove compare':'Hear it in context'}</h3><p class="note">${it?'Ogni esempio parte dall’inizio della sezione (o della frase di 8 battute; se la cadenza apre la sezione, dalle 4 battute prima) e si ferma all’arrivo della cadenza. Le caselle sono le battute della sezione: sono scritti solo gli accordi della cadenza.':'Each example starts at the beginning of the section (or of its 8-bar phrase) and stops on the arrival. Boxes are the bars of the section; only the cadence chords are written.'}</p><div id="ns-exl"><p class="note">${it?'Carico gli esempi…':'Loading examples…'}</p></div></div>
  <div class="panel nscad"><h3>${it?'Dove la trovi':'Where you find it'}</h3><p class="note">${Object.keys(reps).map(k=>`${fmt(reps[k])} ${esc((NSREP[k]||[k,k])[it?0:1])}`).join(' · ')} — ${it?'prima i brani più noti; il numero dice quante volte compare.':'best-known tunes first; the number says how many times it appears.'}</p>
   <div class="chips">${shown.map(i=>`<button class="chip${i==from?' on':''}" data-nstune="${i}">${esc(T[i][0])} <span class="note">${per[i]>1?'×'+per[i]+' · ':''}${dots(T[i][8])}</span></button>`).join('')}${!all&&tunes.length>40?`<button class="chip" id="ns-allt">${it?'Mostra tutti':'Show all'} (${fmt(tunes.length)})</button>`:''}</div></div>
  <div class="nsfoot"><a href="#cadences">${it?'Tutte le cadenze (catalogo)':'All cadences (catalogue)'}</a> · <a href="#stats">${it?'Statistiche del repertorio':'Repertoire statistics'}</a></div>`;
  NS.exP=0;NS.exT=tunes;loadSongs().then(()=>{if(NS.cad==id)nsExFill()}).catch(e=>console.error(e));
  el.onclick=e=>{const t=e.target;if(t.closest('#ns-back')){if(history.length>1)history.back();else location.hash='brani';return}
    if(t.closest('#ns-allt')){NS.allT=1;renderScad();return}
    const px=t.closest('[data-nsex]');if(px){nsExPlay(+px.dataset.nsex);return}if(t.closest('#ns-exm')){NS.exP=(NS.exP||0)+1;nsExFill();return}if(t.closest('#ns-excat')){_nsGoCat(id);return}
    if(t.closest('#ns-tr')){FR.sel=new Set([id]);store.set('jc-fsel',id);FR.page=0;CO.mode='free';store.set('jc-lmode','free');location.hash='learn'}}}
(function(){const main=document.querySelector('main');if(!$('v-scad')){const s=document.createElement('section');s.id='v-scad';s.hidden=true;main.insertBefore(s,$('v-home'))}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-nscat]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();NS.from=TU.i;NS.allT=0;location.hash='cadenza-'+encodeURIComponent(b.dataset.nscat)},true);
  const st=document.createElement('style');st.textContent=`.nsback{margin:0 0 8px}.nscad{margin-bottom:14px}.nscadh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.nscadh h2{margin:0 0 4px}.nscads{margin:0}
.nsnum{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}.nsnum div{flex:1 1 110px;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.nsnum b{display:block;font-size:24px}.nsnum span{font-size:12.5px;color:var(--mute,#777)}
.nsob{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:6px 0 8px}.nsob i{display:block;height:100%}
.nsacts{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.nsex{border-top:1px solid var(--line);padding:12px 0}.nsexh{display:flex;gap:10px;align-items:center;margin-bottom:8px}.nsexp{min-width:40px;min-height:40px;padding:0;border-radius:50%}.nsext{font-weight:600;font-size:15px}.nsbars{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.nssec{font:700 14px var(--serif);color:var(--red);margin-right:4px}.nsbar{min-width:34px;height:30px;padding:0 6px;display:grid;place-items:center;border:1px solid var(--line);border-radius:6px;background:var(--paper);font:600 13px var(--serif);color:var(--ink)}.nsbar.pre{opacity:.45}.nsbar.cad{border:2px solid #D85A30;min-width:52px}.nsbar.now{background:var(--ink);color:var(--bg);border-color:var(--ink);opacity:1}
.nsline{font-size:16px;margin:12px 0 4px}.nsmore summary{cursor:pointer;color:var(--mute,#777);font-size:13.5px;margin:4px 0}
.nsfoot{display:block;font-size:14px;margin:4px 0 30px}.nscad h3{margin-top:0}`;document.head.appendChild(st)})();
/* === Lettore: Play/Pausa + Stop/torna all'inizio === */
{const _p=play,_sa=stopAll,_rp=renderPlayer;
play=function(seq,bass,label){NS.pz=null;NS.full={bass,label:label!==undefined?label:NOW.label};NS.cur=seq;NS.t0=performance.now();NS.spb=spb();return _p(seq,bass,label)};
stopAll=function(){_sa();if(!NS.pausing&&NS.pz){NS.pz=null;renderPlayer()}};
renderPlayer=function(){_rp();const it=nsIt(),pb=$('p-play'),rb=$('p-replay');if(!pb||!rb)return;
  if(playing)pb.innerHTML=`<span aria-hidden="true">❚❚</span><span class="pl"> ${it?'Pausa':'Pause'}</span>`;
  else if(NS.pz){pb.innerHTML=`<span aria-hidden="true">▶</span><span class="pl"> ${it?'Riprendi':'Resume'}</span>`;pb.disabled=false}
  rb.innerHTML='<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2.5" width="2.2" height="11" rx=".5"/><path d="M13.5 2.8v10.4L5.6 8z"/></svg>';
  rb.setAttribute('aria-label',it?'Stop, torna all’inizio':'Stop, back to start');rb.title=rb.getAttribute('aria-label');rb.disabled=!playing&&!NS.pz};
function nsPause(){const el=(performance.now()-NS.t0)/1000-.08,s=NS.spb;let acc=0,idx=0;const q=NS.cur||[];for(;idx<q.length;idx++){const d=q[idx].beats*s+(q[idx].gap?s*.6:0);if(acc+d>el)break;acc+=d}
  NS.pausing=1;_sa();NS.pausing=0;NS.pz={idx:Math.min(idx,Math.max(0,q.length-1))};renderPlayer()}
function nsResume(){const z=NS.pz,f=NS.full||{};if(!z||!NS.cur)return;const sl=NS.cur.slice(z.idx);const full=NS.cur;NS.pz=null;_p(sl,f.bass,f.label);NS.cur=sl;NS.t0=performance.now();NS.spb=spb();NS.full=f;NS.whole=full}
$('p-play').onclick=()=>{if(playing){nsPause();return}if(NS.pz){nsResume();return}if(CTX.replay)CTX.replay();else if(NOW.seq)play(NOW.seq,NOW.bass)};
$('p-play').setAttribute('aria-label','Play / Pausa');
$('p-replay').onclick=()=>{NS.pz=null;_sa();renderPlayer()};
renderPlayer()}
/* Indovina: "?" nell'accordo misterioso anche in Mappa tonale e Griglia 2 */
function nsQMark(){setTimeout(()=>{document.querySelectorAll('.g2c,.tm2c').forEach(g=>{const h=g.querySelector('.tm2hit,.g2hit');if(!h||g.querySelector('.nsq')||!h.getBBox)return;try{const b=h.getBBox();const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','nsq');t.setAttribute('x',b.x+b.width/2);t.setAttribute('y',b.y+b.height/2);t.setAttribute('text-anchor','middle');t.setAttribute('dominant-baseline','central');t.textContent='?';g.appendChild(t)}catch(e){}})},80)}
{const st=document.createElement('style');st.textContent='.g2c .nsq,.tm2c .nsq{display:none;fill:var(--red);font:700 26px var(--serif);pointer-events:none}.g2c.ask .nsq,.tm2c.ask .nsq{display:inline;visibility:visible!important}.g2c.ask>:not(.tm2hit):not(.g2hit):not(.nsq),.tm2c.ask>:not(.tm2hit):not(.g2hit):not(.nsq){visibility:hidden!important}';document.head.appendChild(st)}
/* Riconosci: nome, metà del tempo, sfida */
NS.ch=store.get('jc-gch','0')=='1';
TX.it.guessBtn='Trova gli accordi';TX.en.guessBtn='Find the chords';TX.it.guessT='Il brano suona fino a un accordo misterioso: ascoltalo e riconoscilo fra tre';TX.en.guessT='The tune plays up to a mystery chord: listen and recognise it among three';
try{$('bpm').min=40}catch(e){}
/* 22/12 Laura: Riconosci mantiene il bpm; solo la Sfida fa scegliere il tempo prima di partire (guessChal) */
function nsGsTempo(on){if(!on&&NS.chBpm0){const b=$('bpm');if(b){b.value=NS.chBpm0;b.dispatchEvent(new Event('input'))}NS.chBpm0=0}}
{const st=document.createElement('style');st.textContent='.nschm{margin-top:10px;max-height:220px;overflow:auto}.nschmi{display:flex;align-items:center;gap:8px;padding:3px 0;border-top:1px solid var(--line)}.nschmi button{min-height:28px;padding:2px 10px}.nschno{color:var(--red)}.nschto{color:var(--mute,#888)}.nschr{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}.nschr input{flex:1;min-width:140px}.nschr #nsch-v{font-variant-numeric:tabular-nums;min-width:62px}.nschp button.on{border-color:var(--ink);font-weight:600}.nschbar{height:5px;background:var(--line);border-radius:3px;overflow:hidden;margin-top:8px}.nschbar i{display:block;height:100%;width:100%;background:var(--red);transform-origin:left;animation:nsch linear forwards}@keyframes nsch{from{transform:scaleX(1)}to{transform:scaleX(0)}}#tp-ch.on{background:var(--redbg,#fde8e6);border-color:var(--red);color:var(--red)}';document.head.appendChild(st)}
/* Un solo esercizio: "Riconosci" (Laura 22/12). Tolto "Indovina" (strade frequenti) dal menu Mappa tonale */
try{if(TKV.v==3){TKV.v=1;store.set('jc-tkv','1')}}catch(e){}
{const st=document.createElement('style');st.textContent='#tk-mode [data-tkm="guess"],#g2-mapd [data-mv="3"]{display:none!important}';document.head.appendChild(st)}

/* 22/12 Laura: Trova gli accordi, Riconosci e Sfida sono la stessa azione. Un solo pulsante "Trova gli accordi"; acceso, mostra due modalità: Con pause | Sfida */
function nsModeSync(){const ch=$('tp-ch');if(!ch)return;let pa=$('tp-pa');const it=nsIt();
  if(!pa){pa=document.createElement('button');pa.id='tp-pa';pa.type='button';pa.title=it?'Il brano si ferma a ogni accordo misterioso (?) e aspetta la tua risposta':'The tune stops at each mystery chord (?) and waits for your answer';pa.textContent='⏸ '+(it?'Con pause':'With pauses');ch.insertAdjacentElement('beforebegin',pa);
    const seg=document.createElement('span');seg.className='nsmode';pa.insertAdjacentElement('beforebegin',seg);seg.append(pa,ch);
    pa.onclick=()=>{if(NS.ch)ch.click();nsModeSync()};ch.addEventListener('click',()=>setTimeout(nsModeSync,0))}
  const on=$('tp-gs')&&$('tp-gs').classList.contains('on');pa.parentElement.hidden=!on;ch.hidden=false;pa.classList.toggle('on',!NS.ch);pa.setAttribute('aria-pressed',!NS.ch);ch.classList.toggle('on',!!NS.ch);ch.setAttribute('aria-pressed',!!NS.ch)}
{const _rtm=renderTune;renderTune=async function(){const r=await _rtm.apply(this,arguments);try{nsModeSync();const g=$('tp-gs');if(g&&!g.dataset.nsm){g.dataset.nsm=1;g.addEventListener('click',()=>setTimeout(nsModeSync,0))}}catch(e){console.error(e)}return r}}
{const st=document.createElement('style');st.textContent='.nsmode{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}.nsmode button{border:0!important;border-radius:0!important;margin:0!important}.nsmode button+button{border-left:1px solid var(--line)!important}.nsmode button.on{background:var(--ink);color:var(--paper)}';document.head.appendChild(st)}
/* === Tappa 4: Laboratorio === */
const NSLAB=[['learn','Allena','Train'],['lab-segui','Trova gli accordi','Find the chords'],['lab-trascrivi','Trascrivi','Transcribe'],['compose','Componi','Compose']];
function nsLabRow(cur){const it=nsIt();return `<nav class="nslabrow" aria-label="${it?'Attività del Laboratorio':'Lab activities'}">${NSLAB.map(([h,a,b])=>`<a href="#${h}" class="${h==cur?'on':''}${h=='compose'?' cp':''}">${it?a:b}</a>`).join('')}</nav>`}
renderLab=function(){const it=nsIt();$('v-lab').innerHTML=`<h2 class="nsh">${it?'Laboratorio':'Lab'}</h2><p class="hint" style="display:block">${it?'Quattro modi di esercitarsi, dal frammento al brano intero.':'Four ways to practise, from a fragment to a whole tune.'}</p>
  <div class="nslab"><a class="nscard big" href="#learn"><b>${it?'Allena':'Train'}</b><span>${it?'Allenati sulle cadenze, o trova il brano dal suo giro.':'Train on cadences, or name the tune from its chords.'}</span></a>
  <a class="nscard big" href="#lab-segui"><b>${it?'Trova gli accordi':'Find the chords'}</b><span>${it?'Individua gli accordi nascosti fra 3 scelte, con pause o in sfida a tempo. Scegli un brano e parti.':'Predict the next chord, out of 3. Pick a tune and go.'}</span></a>
  <a class="nscard big" href="#lab-trascrivi"><b>${it?'Trascrivi':'Transcribe'}</b><span>${it?'Un brano intero a orecchio. Scegli un brano e parti.':'A whole tune by ear. Pick a tune and go.'}</span></a></div>
  <div class="nslab nslab2"><a class="nscard big dash" href="#compose"><b>${it?'Componi':'Compose'}</b><span>${it?'Uno strumento a parte: scrivi un giro e il repertorio ti suggerisce il prossimo accordo.':'A separate tool: write a progression and the repertoire suggests the next chord.'}</span></a></div>
  <p class="note" style="margin-top:14px"><a href="#cadences">${it?'Tutte le cadenze':'All cadences'}</a></p>`};
function renderLabPick(){const it=nsIt(),m=NS.pick||'segui',el=$('v-labpick');const tr2=m=='segui';
  const q=(NS.pq||'').toLowerCase(),lv=NS.plv||0;
  let ids=T.map((t,i)=>i).filter(i=>(!lv||T[i][8]==lv)&&(!q||nsFz(T[i][0]+' '+T[i][1],q)>0));
  ids.sort((a,b)=>T[a][8]-T[b][8]||T[b][6]-T[a][6]);const tot=ids.length;ids=ids.slice(0,NS.pall?9999:60);
  el.innerHTML=nsLabRow(tr2?'lab-segui':'lab-trascrivi')+`<h2 class="nsh">${tr2?(it?'Trova gli accordi':'Find the chords'):(it?'Trascrivi':'Transcribe')}</h2>
  <p class="hint" style="display:block">${tr2?(it?'Il brano suona fino a un accordo misterioso (?): ascoltalo e riconoscilo fra 3. Scegli un brano.':'The tune plays and stops before a chord: you choose which one comes, out of 3. Pick a tune.'):(it?'Ascolti il brano intero e scrivi gli accordi, battuta per battuta. Scegli un brano: conviene partire dal livello 1.':'Listen to the whole tune and write the chords, bar by bar. Pick a tune: level 1 is a good start.')}</p>
  <div class="nspickf"><input type="search" id="ns-pq" placeholder="${it?'Cerca un brano o un autore':'Search a tune or composer'}" value="${esc(NS.pq||'')}"><span class="chips">${[0,1,2,3,4,5].map(l=>`<button class="chip${lv==l?' on':''}" data-nsplv="${l}">${l?dots(l):(it?'Tutti i livelli':'All levels')}</button>`).join('')}</span></div>
  <div class="nspick">${ids.map(i=>`<button class="nstc" data-nspick="${i}">${nsImp(nsPrints()[i],40)}<span><b>${esc(T[i][0])}</b><small>${esc(T[i][1]||'')} · ${dots(T[i][8])}</small></span></button>`).join('')||`<p class="note">${it?'Nessun brano trovato.':'No tunes found.'}</p>`}</div>
  ${!NS.pall&&tot>60?`<p><button id="ns-pall">${it?'Mostra tutti':'Show all'} (${fmt(tot)})</button></p>`:''}`;
  const inp=$('ns-pq');inp.oninput=()=>{NS.pq=inp.value;const p=inp.selectionStart;renderLabPick();const n=$('ns-pq');n.focus();try{n.setSelectionRange(p,p)}catch(e){}};
  el.onclick=e=>{const t=e.target;const l=t.closest('[data-nsplv]');if(l){NS.plv=+l.dataset.nsplv;renderLabPick();return}if(t.closest('#ns-pall')){NS.pall=1;renderLabPick();return}
    const p=t.closest('[data-nspick]');if(p){NS.after={t:+p.dataset.nspick,m};openTune(+p.dataset.nspick)}}}
{const _rt2=renderTune;renderTune=async function(){const r=await _rt2.apply(this,arguments);const a=NS.after;if(a&&a.t==TU.i){NS.after=null;setTimeout(()=>{const b=$(a.m=='segui'?'ns-segui':'ns-trasc');if(b)b.click()},120)}return r}}
(function(){const main=document.querySelector('main');if(!$('v-labpick')){const s=document.createElement('section');s.id='v-labpick';s.hidden=true;main.insertBefore(s,$('v-home'))}
  const add=(sec,cur)=>{const s=$(sec);if(s&&!s.querySelector('.nslabrow'))s.insertAdjacentHTML('afterbegin',nsLabRow(cur))};add('v-learn','learn');add('v-compose','compose');
  const st=document.createElement('style');st.textContent=`.nslabrow{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid var(--line)}.nslabrow a{padding:7px 14px;border-radius:999px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:14px;background:var(--paper)}.nslabrow a.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}.nslabrow a.cp{border-style:dashed;margin-left:auto}
.nslab2{margin-top:10px}.nspickf{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0 14px}.nspickf input{flex:1 1 240px;max-width:360px}.nspick{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
@media(max-width:700px){.nslabrow a{padding:6px 10px;font-size:13px}.nslabrow a.cp{margin-left:0}}`;document.head.appendChild(st)})();
{const _nn=nsNav;nsNav=function(v){_nn(v=='labpick'?'lab':v)}}
/* === Tappa 5: Tu === */
renderTu=function(){const it=nsIt();const card=(id,t,s,href)=>href?`<a class="nscard" href="${href}"><b>${t}</b><span>${s}</span></a>`:`<button class="nscard" type="button" id="${id}"><b>${t}</b><span>${s}</span></button>`;
  const grp=(t,h)=>`<h3 class="nsgh">${t}</h3><div class="nslab">${h}</div>`;
  $('v-tu').innerHTML=`<h2 class="nsh">${it?'Tu':'You'}</h2>
  <div class="nsdev"><b>${it?'I tuoi dati restano su questo dispositivo.':'Your data stays on this device.'}</b> ${it?'Harmony Atlas non usa account: percorso, preferiti e giri sono salvati solo in questo browser. Su un altro telefono o computer ripartono da zero, a meno che tu non li porti con te con «Salva» e «Carica».':'Harmony Atlas has no accounts: course, favourites and progressions are saved only in this browser. On another phone or computer they start from zero, unless you bring them along with «Save» and «Load».'}</div>
  ${grp(it?'Le tue cose':'Your things',
    card('ns-fav','★ '+esc(tr('favs')),it?'I brani che hai segnato':'Tunes you marked')+
    card('ns-my',esc(tr('repMy')),it?'Le progressioni salvate da Componi':'Progressions saved from Compose')+
    card('',it?'Il tuo percorso':'Your course',it?'A che punto sei nel Corso guidato':'Where you are in the guided course','#learn'))}
  ${grp(it?'Porta i tuoi dati su un altro dispositivo':'Bring your data to another device',
    card('ns-save',it?'⤓ Salva in un file':'⤓ Save to a file',it?'Scarica un file con tutti i tuoi dati':'Download a file with all your data')+
    card('ns-load',it?'⤒ Carica da un file':'⤒ Load from a file',it?'Sostituisce i dati di questo dispositivo':'Replaces the data on this device'))}
  ${grp(it?'Classe':'Class',
    card('ns-cls',it?'Codice classe':'Class code',it?'Per insegnanti e studenti':'For teachers and students')+
    card('',it?'Diario della classe':'Class log',it?'Per l’insegnante':'For the teacher','#diario'))}
  ${grp(it?'Aiuto e impostazioni':'Help and settings',
    card('',esc(tr('pGuide')||'Guida alla notazione Berklee'),it?'Gradi, qualità, dominanti secondarie…':'Degrees, qualities, secondary dominants…','#guide')+
    card('ns-set',it?'Impostazioni':'Settings',it?'Suono, notazione, lingua':'Sound, notation, language')+
    card('ns-tour',it?'Rivedi il tour guidato':'Show the guided tour again',it?'I punti principali dell’app':'The main parts of the app')+
    card('ns-about',esc(tr('about')),it?'Che cos’è Harmony Atlas, fonti, contatti':'What Harmony Atlas is, sources, contacts'))}`};
function nsAbout(){openModal(ABOUT[LANG][0],`<p><b>${esc(tr('subtitle'))}</b></p>`+ABOUT[LANG][1]+`<p class="note">${tr('footer')}</p>`,true)}
openMenu=function(){const it=nsIt();openModal('Harmony Atlas',`<div class="menul"><button data-mi="tu">● ${it?'Tu: preferiti, dati, classe':'You: favourites, data, class'}</button><button data-mi="set">⚙ ${esc(tr('settings'))}</button><button data-mi="guide">✎ ${esc(tr('guideTitle'))}</button><button data-mi="stats">📊 ${esc(tr('statsTitle'))}</button><button data-mi="about">ⓘ ${esc(tr('about'))}</button><button data-mi="tour">↺ ${esc(tr('setTour'))}</button></div>`);
  $('help-b').onclick=e=>{const b=e.target.closest('[data-mi]');if(!b)return;const k=b.dataset.mi;const go=h=>{$('help').hidden=true;location.hash=h};if(k=='tu')go('tu');else if(k=='guide')go('berklee');else if(k=='stats')go('stats');else if(k=='set')openSettings();else if(k=='about')nsAbout();else{$('help').hidden=true;tour(0)}}};
$('menu').onclick=openMenu;
document.addEventListener('click',e=>{if(e.target.closest('#ns-about'))nsAbout()});
{const st=document.createElement('style');st.textContent='.nsgh{font:600 15px Inter;margin:22px 0 8px;color:var(--ink)}';document.head.appendChild(st)}
/* Correzione sezioni JazzStandards (22/12): se la prima sezione (dopo intro/verse) è B, le lettere sono scalate di un posto */
function nsFixSecs(){if(!SONGS||NS.secFixed)return;NS.secFixed=1;const fixed=[];
  SONGS.forEach((S,ti)=>{if(!S||!S.s||!S.s.length)return;const runs=[];S.s.forEach((c,i)=>{const l=c[12];if(!runs.length||runs[runs.length-1].l!==l)runs.push({l,ix:[]});runs[runs.length-1].ix.push(i)});
    const z=runs.findIndex(r=>!/^(i|v|intro|verse)$/i.test(r.l||''));if(z<0)return;
    if(runs[z].l==='B'){for(let j=runs.length-1;j>z;j--)runs[j].nl=runs[j-1].l;runs[z].nl='A'}
    else if(runs[z].l===''&&runs[z+1]&&runs[z+1].l==='B')runs[z].nl='A';else return;
    runs.forEach(r=>{if(r.nl!==undefined)r.ix.forEach(i=>{S.s[i][12]=r.nl})});fixed.push(ti)});
  if(fixed.length){const fs=new Set(fixed);R.forEach(r=>{if(!fs.has(r.t)||!r.s)return;const S=SONGS[r.t],bpb=S.bpb||4,c=S.s.find(c=>Math.floor(c[1]/bpb+1e-6)>=r.b-1);if(c)r.s=c[12]})}
  NS.secList=fixed}
{const _ls=loadSongs;loadSongs=async function(){const r=await _ls.apply(this,arguments);try{nsFixSecs()}catch(e){console.error(e)}return r}}
/* === Curve di ascolto (22/12): Tensione, Attivazione, Distanza, Sorpresa, basso cromatico, archi di attesa, sfondo quiete–tensione.
   Porta in JS calcolo-2026-12-22.py e il prototipo "Emozione senza etichette" (parte2-emozioni/senza-etichette/). Sostituisce la Mappa emotiva β. === */
const NSTR={on:store.get('jc-trk','1')=='1',ar:store.get('jc-trk-ar','0')=='1',cl:store.get('jc-trk-cl','1')=='1',ba:store.get('jc-trk-ba','0')=='1',ov:true,hid:new Set((store.get('jc-trk-hid','0,1,2,3')||'').split(',').filter(Boolean).map(Number)),cache:{}};
const TRSC={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,11]},TRTRI={maj:[0,4,7],min:[0,3,7],hd:[0,3,6],dim:[0,3,6]};
const trKEYS=[];for(let p=0;p<12;p++)for(const m of['M','m'])trKEYS.push([p,m]);
const trScale=K=>TRSC[K[1]].map(x=>(x+K[0])%12),trTri=(r,q)=>TRTRI[q].map(x=>(x+r)%12);
const trFits=(r,q,K)=>{const s=trScale(K);return trTri(r,q).every(x=>s.includes(x))};
function trKd(K,H){const mj=k=>k[1]=='m'?(k[0]+3)%12:k[0];let s=((mj(K)-mj(H))*7%12+12)%12;return s>6?s-12:s}
const trBasic=(r,q,K)=>{const t=trTri(r,q);return[[r],[r,t[2]],t,trScale(K)]};
const trKk=(x,y)=>{let n=0;y.forEach((L,l)=>L.forEach(p=>{if(!x[l].includes(p))n++}));return n};
function trJj(rx,ry,K){const s=trScale(K);if(s.includes(rx)&&s.includes(ry)){const n=(((s.indexOf(ry)-s.indexOf(rx))*2)%7+7)%7;return Math.min(n,7-n)}const n=(((ry-rx)*7)%12+12)%12;return Math.min(n,12-n)}
const trDelta=(x,y)=>Math.abs(trKd(y.K,x.K))+trJj(x.r,y.r,y.K)+trKk(trBasic(x.r,x.q,x.K),trBasic(y.r,y.q,y.K));
function trParse(sym,ton){const m=String(sym).split('/')[0].replace(/[()\s]/g,'').match(/^([A-G][b#]?)(.*)$/);if(!m)return null;const r=(pcOf(m[1])-ton+120)%12,q=m[2];let tn=0;
  [['b9',1],['#9',.9],['b13',.9],['#11',.8]].forEach(([p,w])=>{if(q.includes(p))tn+=w});if(/sus/.test(q))tn+=.7;
  if(/(?<![b#])9/.test(q)&&!/^maj9/.test(q))tn+=.4;if(/(?<![b#])13/.test(q))tn+=.4;
  const fam=famQ(q),tri=fam=='hd'?'hd':fam=='dim'?'dim':fam=='min'?'min':'maj';return{r,fam,tri,tn:/^m(Maj|maj)7/.test(q)?0:tn}}
function trCalc(ti){if(NSTR.cache[ti+(transpose?'t':'r')])return NSTR.cache[ti+(transpose?'t':'r')];const S=SONGS&&SONGS[ti];if(!S||!S.s)return null;const ton=T[ti][3],mode=T[ti][4]=='m'?'m':'M',bpb=S.bpb||4;
  const SM=(spModel()||{})[mode],V=SM?(SM.V.size||SM.V.length||1):1;
  const pL=(a2,a,t)=>{if(!SM)return 1;const al=.1,P2=((SM.b[a+'>'+t]||0)+al)/((SM.u1[a]||0)+al*V);if(a2==null)return P2;const n2=SM.u2[a2+'|'+a]||0;if(!n2)return P2;const lam=n2/(n2+5);return lam*(SM.tri[a2+'|'+a+'>'+t]||0)/n2+(1-lam)*P2};
  const stm={u:{},b:{}};const sur=(seq,j)=>{const a2=j>=2?seq[j-2]:null,a=seq[j-1],t=seq[j];let P=pL(a2,a,t);const ck=a2+'|'+a,n=stm.u[ck]||0;if(n){const w=n/(n+1.5);P=(1-w)*P+w*(stm.b[ck+'>'+t]||0)/n}return-Math.log2(Math.max(P,1e-6))};
  const cs=S.s.map(c=>trParse(c[0],ton)||{r:0,fam:'',tri:'maj',tn:0});const H=[0,mode],hc={r:0,q:mode=='M'?'maj':'min',K:H};
  cs.forEach(c=>{c.ton=c.r==0&&(mode=='M'?(c.fam=='maj'||c.fam==''):c.fam=='min')});const seq=cs.map(c=>c.r+':'+c.fam);
  let U=0,E=0,prev=1;const out=[];
  cs.forEach((c,j)=>{const p=j?cs[j-1]:null,n=cs[j+1];const mj=['maj',''];let same=!!p&&p.r==c.r&&(p.fam==c.fam||(mj.includes(p.fam)&&mj.includes(c.fam)));let Sv=0;
    if(j){if(!same){Sv=sur(seq,j);if(mj.includes(c.fam)){const s0=seq[j];seq[j]=c.r+':'+(c.fam==''?'maj':'');Sv=Math.min(Sv,sur(seq,j));seq[j]=s0}}
      const ck=(j>=2?seq[j-2]:null)+'|'+seq[j-1];stm.u[ck]=(stm.u[ck]||0)+1;stm.b[ck+'>'+seq[j]]=(stm.b[ck+'>'+seq[j]]||0)+1}
    const dom=c.fam=='dom'||c.fam=='dim'?1:0,dim=c.tri=='hd'||c.tri=='dim'?1:0,RT=j&&p.r==c.r&&!c.ton?Math.max(0,c.tn-p.tn):0,A=n&&((c.r-n.r+12)%12)==7?1:.5;
    U=c.ton?0:.8*U+A+2*RT;const t=Math.min(7,Math.max(1,1.85+.74*c.tn+.92*dom+.32*dim+.105*U-(c.ton?.84:0)));
    let a;if(!j)a=1;else{E=c.ton?0:Math.max(Sv-2,.8*E,0);a=.93+.87*c.tn+.68*(c.fam=='dom'?1:0)+.37*E+1.5*RT;if(c.ton&&!same)a=1+.55*(prev-1);a=Math.min(7,Math.max(1,a))}prev=a;
    let best=null;trKEYS.forEach(K=>{if(!trFits(c.r,c.tri,K))return;const d=trDelta(hc,{r:c.r,q:c.tri,K}),k=Math.abs(trKd(K,H));if(!best||d<best[0]||(d==best[0]&&k<best[1]))best=[d,k]});
    const sc=S.s[j];out.push({i:j,x:sc[1]/bpb,b:Math.min(sc[2],8)/bpb,sym:transSym(sc[0],ton,mode),r:c.r,fam:c.fam,dom:c.fam=='dom'?1:0,ton:c.ton?1:0,tn:c.tn,T:t,A:a,D:best?best[0]:0,S:Sv,bs:(sc[11]||[0])[0]})});
  /* basso cromatico: B = 0,7·B + 0,5 a ogni passo, dimezzato altrimenti (pesi provvisori del prototipo) */
  const scale=(mode=='m'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(x=>(x+ton)%12),st=i=>out[i]&&out[i-1]?out[i].bs-out[i-1].bs:0,off=c=>!scale.includes(((c.bs%12)+12)%12);let B=0;
  out.forEach((c,i)=>{const d=st(i);c.off=off(c);c.cr=Math.abs(d)==1&&(off(c)||off(out[i-1])||st(i-1)==d||st(i+1)==d)?d:0;B=c.cr?.7*B+.5:.5*B;if(B<.1)B=0;c.bo=B;c.At=Math.min(7,c.A+B)});
  out.forEach(c=>{const v=[(c.T-1)/6,(c.At-1)/6,c.D/16,c.S/12].map(x=>Math.max(0,Math.min(1,x))),w=[2,2,1,1];c.M=v.reduce((a,b,i)=>a+b*w[i],0)/6;c.K=Math.min(1,c.M/.6)});
  /* archi di attesa: dalla dominante alla fondamentale una quinta sotto; bVII7 e bII7 anche verso la tonica */
  const ARC=[];for(let i=0;i<out.length;i++){const c=out[i];if(!c.dom)continue;if(i&&out[i-1].r==c.r&&out[i-1].dom)continue;let e=i;while(out[e+1]&&out[e+1].r==c.r)e++;const n=out[e+1];if(!n)continue;
    const tg=[(c.r+5)%12];if([10,1].includes(c.r))tg.push(0);let j=e+1,ev=null;if(!tg.includes(n.r)){ev=j;while(out[j]&&!tg.includes(out[j].r)&&j-i<24)j++;if(!out[j]||!tg.includes(out[j].r))j=null}
    const end=j!=null?j:ev;let acc=0;for(let k=i;k<end;k++)acc=.8*acc+(out[k].T-1);const F=Math.min(7,2.13+.42*out[end-1].tn+.18*acc-.2*out[end].tn);ARC.push({a:i,b:end,ev,F,open:j==null})}
  const R0={C:out,ARC,len:Math.max(...out.map(c=>c.x+c.b)),ton,mode};NSTR.cache[ti+(transpose?'t':'r')]=R0;return R0}
function trMono(p){const n=p.length;if(n<2)return[];const d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/((p[i+1][0]-p[i][0])||1);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return p.slice(1).map((q,i)=>{const a=p[i],h=(q[0]-a[0])/3;return`C${(a[0]+h).toFixed(1)} ${(a[1]+m[i]*h).toFixed(1)} ${(q[0]-h).toFixed(1)} ${(q[1]-m[i+1]*h).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`})}
const TRFL=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function trBassSp(c){const y=String(c.sym||''),m=y.match(/\/([A-G][#b♯♭]?)/)||y.match(/^([A-G][#b♯♭]?)/);return m?m[1].replace('#','♯').replace(/(?<=[A-G])b/,'♭'):null}
function trBassName(c,R0){const sp=trBassSp(c);if(sp)return sp;const sh=transpose?((R0.mode=='m'?9:0)-R0.ton+12)%12:0,pc=((c.bs+sh)%12+12)%12;return(R0.mode=='m'&&transpose?['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B']:TRFL)[pc]}
function trDraw(){const box=$('ns-trk');if(!box||!NSTR.on||!box.querySelector('.trsv'))return;const R0=trCalc(TU.i);const it=nsIt();if(!R0){box.querySelector('.trsv').innerHTML='';return}
  const C=R0.C,BW=148,X=b=>b*BW+8,W=X(R0.len)+40,cur=Math.max(0,Math.min(C.length-1,NSTR.cur||0)),now=C[cur];let y=0,s='',lab='';const Y={};
  const fmt1=(v,d)=>v.toFixed(d).replace('.',',');const OV=!!NSTR.ov,_cl=NSTR.cl;if(OV)NSTR.cl=true;const FG=OV?'#2b2f36':'#fff',LC=['#d0342c','#e07b00','#2a6fdb','#12977f'];
  const hA=NSTR.ar?54:6;Y.ar=y;y+=hA;Y.ch=y;y+=8;if(NSTR.ba){Y.ba=y;y+=58}
  const LN=[[it?'Tensione':'Tension',c=>c.T,1,7,1],[it?'Attivazione':'Activation',c=>c.At,1,7,1,1],[it?'Distanza':'Distance',c=>c.D,0,16,0],[it?'Sorpresa':'Surprise',c=>c.S,0,12,1]],LH=34;let LY,OVY;if(OV){OVY=y;const LHo=NSTR.cl?140:128;y+=LHo;LY=LN.map((_,i)=>OVY+4+i*20);if(NSTR.cl)LY.push(OVY+4+4*20)}else LY=LN.map(()=>{const v=y;y+=LH;return v});const H=y+6;
  if(NSTR.cl){const tinta=k=>k<.5?`color-mix(in oklab,#4527a0 ${(k*200).toFixed(1)}%,#0070d8)`:k<.75?`color-mix(in oklab,#b81450 ${(k*400-200).toFixed(1)}%,#4527a0)`:`color-mix(in oklab,#e04400 ${(k*400-300).toFixed(1)}%,#b81450)`;
    const sp=C.flatMap((c,i)=>{const n=C[i+1]||c,N=4;return Array.from({length:N},(_,q)=>{const u=q/N,e=u*u*(3-2*u);return`<stop offset="${((X(c.x+(n.x-c.x)*u)+10)/W).toFixed(4)}" style="stop-color:${tinta(c.K+(n.K-c.K)*e)}"/>`})}).join('');
    s+=`<defs><linearGradient id="trgc" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">${sp}</linearGradient></defs>`}
  s+=OV?`<rect width="${W}" height="${H}" fill="#fbfaf7"/>`:`<rect width="${W}" height="${H}" fill="${NSTR.cl?'url(#trgc)':'#4a5058'}"/>`;
  C.forEach(c=>{s+=`<line x1="${X(c.x)}" x2="${X(c.x)}" y1="${Y.ch}" y2="${H}" stroke="${FG}" opacity="${Math.abs(c.x-Math.round(c.x))<1e-6?(OV?.18:.25):(OV?.08:.12)}"/>`});
  /* 22/12 22:50 Laura: niente nomi degli accordi nelle Curve di ascolto (stanno già nella striscia sopra) */

  if(NSTR.ar){const base=Y.ch;[...R0.ARC].sort((a,b)=>(b.b-b.a)-(a.b-a.a)).forEach(a=>{const x0=X(C[a.a].x)+10,x1=X(C[a.b].x)+10,h=8+Math.max(0,a.F-2)/5*42,act=cur>=a.a&&cur<=a.b,k=.5523,xm=(x0+x1)/2,r=(x1-x0)/2;
      s+=`<path d="M${x0} ${base}C${x0} ${base-h*k} ${xm-r*k} ${base-h} ${xm} ${base-h}S${x1} ${base-h*k} ${x1} ${base}" fill="none" stroke="${FG}" stroke-width="${act?3:1.8}" ${a.ev!=null?'stroke-dasharray="7 6"':''} opacity="${act?1:.7}"/><circle cx="${x0}" cy="${base}" r="3" fill="${FG}"/>`;
      if(!a.open)s+=`<circle cx="${x1}" cy="${base}" r="5" fill="${FG}"/>`;if(a.ev!=null){const xe=X(C[a.ev].x)+10;s+=`<path d="M${xe-5} ${base-12}l10 10m0 -10l-10 10" stroke="${FG}" stroke-width="2.4"/>`}});
    const live=R0.ARC.filter(a=>cur>=a.a&&cur<a.b).length;lab+=`<div class="trl" style="top:${Y.ar+16}px">${matchMedia('(max-width:700px)').matches?(it?'Attese':'Open'):(it?'Attese aperte':'Open expectations')}<strong>${live}</strong></div>`}
  if(NSTR.ba){const lo=Math.min(...C.map(c=>c.bs)),hi=Math.max(...C.map(c=>c.bs)),by=v=>Y.ba+48-(v-lo)/((hi-lo)||1)*34;
    C.forEach((c,i)=>{const n=C[i+1],yy=by(c.bs),k=c.cr||(n&&n.cr);if(n)s+=`<line x1="${X(c.x+c.b)-8}" y1="${yy.toFixed(1)}" x2="${X(n.x)+6}" y2="${by(n.bs).toFixed(1)}" stroke="${FG}" stroke-width="${n.cr?5:1.4}" stroke-linecap="round" opacity="${n.cr?1:.55}"/>`;
      s+=`<line x1="${X(c.x)+6}" x2="${X(c.x+c.b)-8}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="${FG}" stroke-width="${k?5:1.8}" stroke-linecap="round"/>`;if(c.b>=.5)s+=`<text x="${X(c.x)+8}" y="${(yy-6).toFixed(1)}" font-size="11" fill="${FG}" opacity=".9">${trBassName(c,R0)}</text>`});
    lab+=`<div style="top:${Y.ba+18}px">${it?'Basso':'Bass'}<strong>${trBassName(now,R0)}</strong></div>`}
  if(OV){const t=OVY+8,b=OVY+(NSTR.cl?132:120);s+=`<line x1="0" x2="${W}" y1="${b}" y2="${b}" stroke="${FG}" opacity=".2"/>`;
    LN.forEach(([nm,f,lo,hi,d,bo],li)=>{const col=LC[li],off=NSTR.hid.has(li),yv=v=>b-(Math.min(Math.max(v,lo),hi)-lo)/(hi-lo)*(b-t);
      const p=C.map(c=>[X(c.x)+10,yv(f(c))]);p.push([W-4,p[p.length-1][1]]);const g=trMono(p);
      if(!off)s+=`<path data-li="${li}" d="M${p[0][0]} ${p[0][1]}${g.join('')}" fill="none" stroke="${col}" stroke-width="${li<2?2.8:2.2}" stroke-linecap="round" opacity=".95"/>`;
      if(!off)s+=`<circle class="trdt" data-li="${li}" cx="${X(now.x)+10}" cy="${yv(f(now)).toFixed(1)}" r="4.5" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
      lab+=`<div class="trl${off?' troff':''}" style="top:${LY[li]}px"><button class="trdot" data-trh="${li}" aria-pressed="${!off}" title="${it?'Mostra o nascondi la linea':'Show or hide the line'}" style="--c:${col}"></button>${nm}<strong>${fmt1(f(now),d)}</strong></div>`});
    if(NSTR.cl){const off=NSTR.hid.has(4),yv=v=>b-v*(b-t),p=C.map(c=>[X(c.x)+10,yv(c.K)]);p.push([W-4,p[p.length-1][1]]);const g=trMono(p);
      if(!off)s+=`<path data-li="4" d="M${p[0][0]} ${p[0][1]}${g.join('')}" fill="none" stroke="url(#trgc)" stroke-width="6" stroke-linecap="round" opacity=".9"/><circle class="trdt" data-li="4" cx="${X(now.x)+10}" cy="${yv(now.K).toFixed(1)}" r="5.5" fill="#2b2f36" stroke="#fff" stroke-width="1.5"/>`;
      lab+=`<div class="trl${off?' troff':''}" style="top:${LY[4]}px"><button class="trdot trgr" data-trh="4" aria-pressed="${!off}" title="${it?'Mostra o nascondi la linea':'Show or hide the line'}"></button>${it?'Sintesi':'Summary'}<strong>${fmt1(1+6*now.K,1)}</strong></div>`}}
  else LN.forEach(([nm,f,lo,hi,d,bo],li)=>{const ly=LY[li],b=ly+LH-4,t=ly+5,yv=v=>b-(Math.min(Math.max(v,lo),hi)-lo)/(hi-lo)*(b-t);
    s+=`<line x1="0" x2="${W}" y1="${b}" y2="${b}" stroke="#fff" opacity=".2"/>`;
    const p=C.map(c=>[X(c.x)+10,yv(f(c))]);p.push([W-4,p[p.length-1][1]]);const g=trMono(p);
    s+=`<path d="M${p[0][0]} ${p[0][1]}${g.join('')}L${W-4} ${b}L${p[0][0]} ${b}Z" fill="#fff" opacity=".2"/><path data-li="${li}" d="M${p[0][0]} ${p[0][1]}${g.join('')}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
    if(bo)C.forEach(c=>{if(c.cr)s+=`<text x="${X(c.x)+14}" y="${(yv(c.At)-4).toFixed(1)}" font-size="14" font-weight="700" fill="#fff">${c.cr>0?'♯':'♭'}</text>`});
    s+=`<circle class="trdt" data-li="${li}" cx="${X(now.x)+10}" cy="${yv(f(now)).toFixed(1)}" r="4" fill="#fff"/>`;lab+=`<div class="trl" style="top:${ly+7}px">${nm}<strong>${fmt1(f(now),d)}</strong></div>`});
  if(OV){const t=OVY+8,b=OVY+(NSTR.cl?132:120);C.forEach((c,ci)=>{if(!c.cr)return;const pv=C[ci-1];if(!c.off&&pv&&pv.off)return;let m=Math.min(b-4,...LN.filter((_,li)=>!NSTR.hid.has(li)).map(([,f,lo,hi])=>b-(Math.min(Math.max(f(c),lo),hi)-lo)/(hi-lo)*(b-t)));if(NSTR.cl&&!NSTR.hid.has(4))m=Math.min(m,b-c.K*(b-t));
    s+=`<text x="${X(c.x)+10}" y="${(m-7).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="${LC[1]}" stroke="#fbfaf7" stroke-width="3" paint-order="stroke">${(n=>/♯/.test(n)?'♯':/♭/.test(n)?'♭':'♮')(trBassSp(c)||trBassName(c,R0))}</text>`})}
  C.forEach((c,i)=>s+=`<rect data-trc="${i}" x="${X(c.x)}" y="${Y.ch}" width="${c.b*BW}" height="${H-Y.ch}" fill="transparent" style="cursor:pointer"/>`);
  const sv=box.querySelector('.trsv');sv.setAttribute('width',W);sv.setAttribute('height',H);sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML=s;const lb=box.querySelector('.trlab');lb.innerHTML=lab;lb.style.height=H+'px';{const nx=X(now.x)+10,ox=(NSTR.dti===TU.i&&NSTR.ax!=null)?NSTR.ax:nx;NSTR.dti=TU.i;trAnim(sv,ox,nx)}
  NSTR.cl=_cl;const sc=box.querySelector('.trscr');trAlign(sc);const tx=X(now.x)+10-sc.clientWidth/2;if(Math.abs(sc.scrollLeft-tx)>4)sc.scrollTo({left:Math.max(0,tx),behavior:NSTR.smooth?'smooth':'auto'});NSTR.smooth=1}
/* 22/12 Laura: la striscia degli accordi e le tracce hanno la stessa scala (148 px per battuta), la stessa colonna a sinistra e scorrono insieme; in Vista striscia senza mappa tonale la scritta della tonalità (es. "C maggiore casa") sparisce */
function trAlign(sc){const ts=$('tk-scr');trLeg();if(!ts||!sc)return;
  if(ts.dataset.trs!='1'){ts.dataset.trs='1';ts.addEventListener('scroll',()=>{const s2=document.querySelector('#ns-trk .trscr');if(!s2||performance.now()<(NSTR.lkT||0))return;NSTR.lkM=performance.now()+200;s2.scrollLeft=ts.scrollLeft},{passive:true})}
  if(sc.dataset.trs!='1'){sc.dataset.trs='1';sc.addEventListener('scroll',()=>{const t2=$('tk-scr');if(!t2||performance.now()<(NSTR.lkM||0))return;NSTR.lkT=performance.now()+200;t2.scrollLeft=sc.scrollLeft},{passive:true})}}
function trAnim(sv,ox,nx){cancelAnimationFrame(NSTR.raf);const P={};sv.querySelectorAll('path[data-li]').forEach(p=>P[p.dataset.li]={p,L:p.getTotalLength()});const D=[...sv.querySelectorAll('.trdt')];
  const yAt=(o,x)=>{let lo=0,hi=o.L;for(let k=0;k<20;k++){const m=(lo+hi)/2;if(o.p.getPointAtLength(m).x<x)lo=m;else hi=m}return o.p.getPointAtLength(hi).y};
  const put=x=>{NSTR.ax=x;D.forEach(d=>{const o=P[d.dataset.li];if(!o)return;d.setAttribute('cx',x.toFixed(1));d.setAttribute('cy',yAt(o,x).toFixed(1))})};
  if(Math.abs(nx-ox)<1||matchMedia('(prefers-reduced-motion: reduce)').matches){put(nx);return}const t0=performance.now(),dur=Math.min(900,Math.max(380,Math.abs(nx-ox)*3));
  const st=t=>{const u=Math.min(1,(t-t0)/dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;put(ox+(nx-ox)*e);if(u<1)NSTR.raf=requestAnimationFrame(st)};put(ox);NSTR.raf=requestAnimationFrame(st)}
function trCurFromGrid(){const g=$('tgrid');if(!g)return;const n=g.querySelector('.tch.now')||g.querySelector('.tch.sel');const tc=n&&n.closest('.tc');if(tc){const k=+tc.dataset.s;if(k!==NSTR.cur){NSTR.cur=k;trDraw()}}}
function nsTracks(){const it=nsIt();const tg=$('tgrid');if(!tg||TU.view!='analysis'){return}
  let box=$('ns-trk');const info=$('tinfo');if(!box){box=document.createElement('div');box.id='ns-trk';box.className='trk';(info||tg).insertAdjacentElement(info?'beforebegin':'afterend',box)}
  const gs=$('tp-gs'),guess=gs&&gs.classList.contains('on');
  box.innerHTML=`<div class="trh"><button class="trtog" id="tr-on" aria-expanded="${NSTR.on}">${NSTR.on?'▾':'▸'} <b>${it?'Curve di ascolto':'Listening curves'}</b></button>${NSTR.on?`<span class="trv">${[['ar',it?'Archi di attesa':'Expectation arcs'],['cl',it?'Sfondo quiete–tensione':'Calm–tension background'],['ba',it?'Basso':'Bass']].filter(([k])=>!(NSTR.ov&&k=='cl')).map(([k,l])=>`<button data-trv="${k}" aria-pressed="${!!NSTR[k]}"><i></i>${l}</button>`).join('')}</span>`:''}</div>
   ${guess?`<p class="note trg">${it?'Spente mentre segui il brano: potrebbero suggerire la risposta.':'Hidden during Recognise: they could give away the answer.'}</p>`:NSTR.on?`<div class="trst"><div class="trlab"></div><div class="trscr"><svg class="trsv" role="img" aria-label="${it?'Curve di tensione, attivazione, distanza e sorpresa lungo il brano':'Tension, activation, distance and surprise along the tune'}"></svg></div></div>`:''}`;
  box.onclick=e=>{const t=e.target;if(t.closest('#tr-on')){NSTR.on=!NSTR.on;store.set('jc-trk',NSTR.on?'1':'0');nsTracks();return}
    const v=t.closest('[data-trv]');if(v){const k=v.dataset.trv;NSTR[k]=!NSTR[k];store.set('jc-trk-'+k,NSTR[k]?'1':'0');nsTracks();return}
    const hb=t.closest('[data-trh]');if(hb){const k=+hb.dataset.trh;NSTR.hid.has(k)?NSTR.hid.delete(k):NSTR.hid.add(k);store.set('jc-trk-hid',[...NSTR.hid].join(','));trDraw();return}
    const r=t.closest('[data-trc]');if(r){const tc=$('tgrid').querySelector(`.tc[data-s="${r.dataset.trc}"]`);if(tc)tc.click()}};
  if(NSTR.on&&!guess){NSTR.smooth=0;NSTR.cur=0;trCurFromGrid();trDraw()}
  if(NSTR.mo)NSTR.mo.disconnect();NSTR.mo=new MutationObserver(()=>{clearTimeout(NSTR.mt);NSTR.mt=setTimeout(()=>{const g2=$('tp-gs'),gg=g2&&g2.classList.contains('on');if(gg!==!!NSTR.guess){NSTR.guess=gg;nsTracks();return}trCurFromGrid()},30)});
  NSTR.guess=guess;NSTR.mo.observe(tg,{subtree:true,attributes:true,attributeFilter:['class']});if(gs)NSTR.mo.observe(gs,{attributes:true,attributeFilter:['class']})}
{const _rt3=renderTune;renderTune=async function(){const r=await _rt3.apply(this,arguments);try{nsTracks()}catch(e){console.error(e)}return r}}
/* la Mappa emotiva β esce dall'app: il riquadro a destra resta il Circolo delle quinte */
{const st=document.createElement('style');st.textContent=`#emseg,#emo{display:none!important}
.trk{margin:12px 0 4px}.trh{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}.trtog{border:0;background:none;padding:4px 0;font-size:14px;color:var(--ink)}
.trv{display:flex;flex-wrap:wrap;gap:6px}.trv button{border:1px solid var(--line);background:var(--paper);border-radius:999px;padding:4px 10px;font-size:12.5px;min-height:30px}.trv button i{display:inline-block;width:8px;height:8px;border-radius:50%;border:1.5px solid currentColor;margin-right:6px}.trv button[aria-pressed=true]{border-color:var(--ink)}.trv button[aria-pressed=true] i{background:currentColor}
.trst{display:grid;grid-template-columns:var(--trlw) minmax(0,1fr);border:1px solid var(--line);border-radius:10px;overflow:hidden}.trlab{position:relative;border-right:1px solid var(--line);background:var(--paper)}.trlab div{position:absolute;left:10px;right:6px;font-size:12.5px;line-height:1.2}.trlab strong{display:block;font-size:16px;font-variant-numeric:tabular-nums}.trlab .trl{display:flex;align-items:center;line-height:20px;white-space:nowrap}.trlab .trl strong{font-size:12.5px;margin-left:auto}.trdot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;flex:none;padding:0;border:2px solid var(--c,#888);background:var(--c,#888);cursor:pointer;min-height:0}.trdot[aria-pressed=false]{background:transparent!important}.trgr[aria-pressed=false]{opacity:.45}.troff{opacity:.5}.trlab .trl{pointer-events:auto}.trlab .trsm{font-size:10.5px;opacity:.7}.trgr{background:linear-gradient(90deg,#0070d8,#4527a0,#b81450,#e04400)!important;width:14px!important;border-radius:4px!important;border:0!important;height:10px!important}
:root{--trlw:152px}@media(max-width:700px){:root{--trlw:108px}}#tgrid2 .tm2leg{flex:0 0 var(--trlw)!important;width:var(--trlw)!important}#tgrid2 .tm2leg.trleg0 svg{visibility:hidden}.trscr{overflow-x:auto;scrollbar-width:thin}.trsv{display:block}.trg{margin:0}
@media(max-width:700px){.trlab div{font-size:11px;left:7px;right:5px}.trlab .trl strong{font-size:11px;padding-left:3px}.trdot{width:7px;height:7px;margin-right:4px}}`;document.head.appendChild(st)}
try{EMO=false}catch(e){}
/* 22/12 Laura: di default la pagina del brano è in Vista striscia, senza mappa tonale (applicato una volta anche a chi aveva altre scelte salvate) */
try{if(store.get('jc-def-strip','')!='1'){G2L='h';G2M=false;store.set('jc-grid2v','h');store.set('jc-g2map','0');store.set('jc-def-strip','1')}}catch(e){console.error(e)}

function trLeg(){const leg=document.querySelector('#tgrid2 .tm2leg');if(!leg)return;let off=!G2M;try{off=g2MapV()==0}catch(e){}leg.classList.toggle('trleg0',off)}
{const _g=g2MvSync;g2MvSync=function(){const r=_g.apply(this,arguments);try{trLeg()}catch(e){}return r}}
{const _m=renderMap2;renderMap2=function(){const r=_m.apply(this,arguments);try{trLeg()}catch(e){}return r}}

/* 22/12 16:12 Laura: solo linee sovrapposte (tolta la vista a corsie con sfondo colorato); Archi di attesa e Basso spenti all'apertura (applicato una volta anche a chi li aveva accesi) */
try{if(store.get('jc-trk-def2','')!='1'){NSTR.ar=false;NSTR.ba=false;store.set('jc-trk-ar','0');store.set('jc-trk-ba','0');store.set('jc-trk-def2','1')}}catch(e){}

/* 22/12 22:24 Laura: all'apertura nessun arco, nessun basso, linee spente tranne Stato (applicato una volta a tutti) */
try{if(store.get('jc-trk-def3','')!='1'){NSTR.ar=false;NSTR.ba=false;NSTR.hid=new Set([0,1,2,3]);store.set('jc-trk-ar','0');store.set('jc-trk-ba','0');store.set('jc-trk-hid','0,1,2,3');store.set('jc-trk-def3','1')}}catch(e){}
/* === Tappa 8 (22/12): guida e spiegazioni riallineate alla nuova app (Brani · Laboratorio · Tu, Trova gli accordi con due modalità, Curve di ascolto, notazione delle mete) === */
{const rp=(o,k,a,b)=>{try{const v=o[k];if(Array.isArray(v)){if(v[1].includes(a))v[1]=v[1].replace(a,b);else console.warn('guida: testo non trovato',k,a.slice(0,40))}}catch(e){console.warn(e)}};
/* --- Leggere il brano intero (il ? della pagina Accordi) --- */
rp(HELP.it,'colors','<li><b>Segui</b>: la striscia scorre con la musica. <b>Trova gli accordi</b>: gli accordi successivi sono nascosti; la musica suona fino a un accordo misterioso (?) e tu lo riconosci fra tre. Con ⏱ Sfida il brano non si ferma.</li>',
 '<li><b>Trova gli accordi</b>: un solo esercizio, in due modalità. Gli accordi che non hai ancora sentito sono nascosti e l’accordo misterioso ha un <b>?</b>. <b>⏸ Con pause</b>: la musica si ferma sul ?, ascolti (anche con ▶ Riascolta) e scegli fra tre. <b>⏱ Sfida</b>: prima scegli la difficoltà con il cursore (da Molto facile a Esperto: più si sale, più il tempo si avvicina a quello del brano e più accordi sono da riconoscere, fino a tutti), poi il brano non si ferma e rispondi prima che l’accordo finisca; alla fine compare l’elenco degli accordi sbagliati o mancati, da riascoltare.</li>');
rp(HELP.it,'colors','<li><b>Vista</b>: pagina (4 battute per riga) o striscia.</li>','<li><b>Vista</b>: striscia (all’apertura) o pagina, 4 battute per riga.</li>');
rp(HELP.it,'colors','<li><b>Mappa tonale</b>, solo in vista striscia: gli accordi scivolano sulle righe delle aree tonali o delle tonicizzazioni (vedi la guida <button class="linkb" data-help="tracks">Mappa tonale</button>).</li>',
 '<li><b>Mappa tonale</b>, solo in vista striscia, spenta all’apertura: gli accordi scivolano sulle righe delle aree tonali o delle tonicizzazioni (vedi la guida <button class="linkb" data-help="tracks">Mappa tonale</button>).</li><li><b>Curve di ascolto</b>, sotto la striscia: Tensione, Attivazione, Distanza, Sorpresa e Sintesi lungo il brano, allineate agli accordi (vedi <button class="linkb" data-help="listen">Curve di ascolto</button>).</li>');
rp(HELP.it,'colors','A destra il <b>circolo delle quinte</b> segue la musica','A destra il <b>circolo delle quinte</b> segue la musica');
rp(HELP.en,'colors','<b>Find the chords</b>','<b>Find the chords</b>');
/* --- Mappa tonale: via Indovina, che non esiste più --- */
rp(HELP.it,'tracks','<li><b>Indovina</b>: a ogni accordo si apre un ventaglio con le continuazioni più frequenti nel repertorio; scegli la strada prima di avanzare. Un punto ambra segnala una scelta sorprendente.</li>','');
rp(HELP.it,'tracks','<li><b>Spenta</b>: tutti gli accordi su una riga, con le frecce delle funzioni.</li>','<li><b>Spenta</b> (all’apertura): tutti gli accordi su una riga, con le frecce delle funzioni. La colonna a sinistra resta vuota, così la striscia è allineata alle Curve di ascolto.</li>');
try{if(HELP.en.tracks)HELP.en.tracks[1]=HELP.en.tracks[1].replace(/<li><b>Guess<\/b>[\s\S]*?<\/li>/,'')}catch(e){}
/* --- Pagina Brani (era Analizza) --- */
HELP.it.howTunes=['Come funziona la pagina Brani',`<p>L’app parte dai brani: si impara l’armonia ascoltando il repertorio. Nella pagina <b>Brani</b> cerchi un titolo, un autore, una cadenza (V7/II, tritono…) o un giro, oppure scegli per repertorio e per livello di difficoltà (●○○○○ … ●●●●●, calcolato da nove criteri: nella pagina del brano clicca il <b>?</b> accanto ai pallini). Gli accordi (Dm7 G7 Cmaj7) si trovano in qualsiasi tonalità; i gradi (ii V I, IVm I, bVII7 I) nella tonalità di ogni brano. La figura accanto a ogni titolo è l’<b>impronta armonica</b>: dominanti secondarie, regioni lontane, cadenze evitate, tensioni alterate, diminuiti, sostituti di tritono.</p>
<p><b>Dentro un brano</b>, tre schede a icona (il nome compare passandoci sopra):</p><ul><li><b>Accordi</b> (riquadro Cmaj7): la striscia con le funzioni, le Curve di ascolto, la scheda dell’accordo e il circolo delle quinte. Qui c’è anche <b>Trova gli accordi</b>.</li><li><b>Guide tones</b> (pentagramma): la linea 3ª–7ª;</li><li><b>Trascrivi</b> (matita): scrivi le sigle a orecchio.</li></ul>
<p>Sopra le schede, <b>Esercitati su questo brano</b> porta a Trascrivi e ad <b>Allenati su queste cadenze</b> (frammenti di questo e di altri brani); i chip delle cadenze aprono la scheda della cadenza, con gli esempi nel loro contesto.</p>
<p>Il lettore in basso ha ▶/❚❚ e ⏮ (torna all’inizio) e suona sempre ciò che stai guardando; la barra spaziatrice fa lo stesso. Il tasto <b>i</b> apre la scheda del brano; <b>Brani vicini</b>, in fondo, propone brani con un’impronta simile.</p>`];
HELP.en.howTunes=['How the Tunes page works',`<p>The app starts from the tunes: you learn harmony by listening to the repertoire. On the <b>Tunes</b> page search for a title, a composer, a cadence (V7/II, tritone…) or a progression, or browse by repertoire and difficulty level (●○○○○ … ●●●●●, from nine criteria: click the <b>?</b> next to the dots on the tune page). Chords (Dm7 G7 Cmaj7) are found in any key; degrees (ii V I, IVm I, bVII7 I) in the key of each tune. The shape next to each title is its <b>harmonic fingerprint</b>: secondary dominants, remote regions, evaded cadences, altered tensions, diminished chords, tritone subs.</p>
<p><b>Inside a tune</b>, three icon tabs: <b>Chords</b> (the strip with functions, the Listening curves, the chord card and the circle of fifths; <b>Find the chords</b> is here too), <b>Guide tones</b>, <b>Transcribe</b>.</p>
<p>Above the tabs, <b>Practise on this tune</b> leads to Transcribe and <b>Train these cadences</b>; the cadence chips open the cadence card with examples in context. The player at the bottom has ▶/❚❚ and ⏮ (back to start) and always plays what you are looking at.</p>`];
/* --- Nuova pagina: Curve di ascolto --- */
HELP.it.listen=['Curve di ascolto',`<p>Sotto la striscia degli accordi, alcune linee descrivono come può essere vissuto l’ascolto, accordo per accordo, senza dare nomi alle emozioni. Sono calcolate dall’app su ogni brano; i valori a sinistra sono quelli dell’accordo che suona o che hai selezionato, e i pallini scorrono lungo le curve.</p><ul>
<li><b>Tensione</b> (1–7): quanto l’accordo chiede di andare avanti. Cresce con le note aggiunte, le dominanti, i semidiminuiti e i diminuiti e con la spinta accumulata dalle dominanti che non hanno ancora risolto; scende sulla tonica. Tarata su test d’ascolto.</li>
<li><b>Attivazione</b> (1–7): quanta energia porta il cambio. Cresce con le note aggiunte, le dominanti e le sorprese forti; sulla tonica d’arrivo conserva parte dell’energia di prima. Un <b>basso cromatico</b> (passi di semitono: il segno ♯, ♭ o ♮ sta sull’accordo cromatico e segue come è scritta la nota, es. D/F♯ → ♯) le dà una spinta momentanea.</li>
<li><b>Distanza</b> (0–16): quanto l’accordo è lontano dalla tonica di casa, nello spazio delle tonalità di Lerdahl.</li>
<li><b>Sorpresa</b> (bit): quanto era improbabile quell’accordo, dati i due accordi prima, secondo le statistiche del repertorio; la seconda volta che un passaggio torna nel brano sorprende meno. È la stessa misura della Deviazione.</li>
<li><b>Stato</b>: la sintesi, dalla quiete (azzurro) alla tensione (rosso-arancio); Tensione e Attivazione contano il doppio.</li></ul>
<p><b>Archi di attesa</b>: un arco parte da una dominante o da un II–V e arriva dove si risolve; più è alto, più l’attesa è forte. Tratteggiato con una × se la risoluzione viene evitata. <b>Basso</b>: la linea del basso con il nome delle note.</p>
<p>All’apertura si vede solo la linea <b>Sintesi</b>: tocca il pallino accanto a un nome per mostrare o nascondere le altre linee; i pulsanti in alto accendono Archi di attesa e Basso. Mentre segui il brano le curve si spengono, perché potrebbero suggerire la risposta.</p>
<p class="note">β, in taratura: i pesi del basso cromatico sono provvisori e la Sorpresa misura la rarità nello stile, non sempre quanto un passaggio suona sorprendente. Riferimenti: Lerdahl, <i>Tonal Pitch Space</i>; Huron, <i>Sweet Anticipation</i>.</p>`];
HELP.en.listen=['Listening curves',`<p>Under the chord strip, a few lines describe how the music may be experienced, chord by chord, without naming emotions. The app computes them for every tune; the values on the left belong to the chord that is playing or selected.</p><ul>
<li><b>Tension</b> (1–7): how much the chord asks to move on (added notes, dominants, half-diminished and diminished chords, pull of unresolved dominants; lower on the tonic).</li>
<li><b>Activation</b> (1–7): how much energy the change brings; a <b>chromatic bass</b> (semitone steps: the ♯, ♭ or ♮ sits on the chromatic chord and follows how the note is spelled, e.g. D/F♯ → ♯) gives it a short boost.</li>
<li><b>Distance</b> (0–16): how far the chord is from the home tonic in Lerdahl’s tonal pitch space.</li>
<li><b>Surprise</b> (bits): how unlikely the chord was after the two before it, according to the repertoire; less when a passage comes back.</li>
<li><b>State</b>: the summary, from calm (blue) to tension (red-orange).</li></ul>
<p><b>Expectation arcs</b> go from a dominant or II–V to where it resolves (dashed with × when evaded). At opening only the <b>Summary</b> line is shown: tap the dot next to a name to show or hide the others. The curves are hidden while you follow the tune.</p><p class="note">β: still being calibrated.</p>`];
/* --- Segni rapidi (modalità ?) --- */
try{const fix=(L,arr)=>{const H=HINTS[L];if(!H)return;for(let i=H.length-1;i>=0;i--)if(['#nav-learn','#nav-tunes','#nav-compose','#tp-gs','#tp-fol','#tgrid'].includes(H[i][0]))H.splice(i,1);H.unshift(...arr)};
 fix('it',[['#nav-brani','Brani: cerca un brano o sceglilo per livello, poi analizzalo e ascoltalo.'],['#nav-allena','Cadenze: percorso a livelli con i quiz, e tutte le cadenze da ascoltare nei brani. Trova gli accordi e Trascrivi stanno nella pagina di ogni brano.'],['#nav-tu','Tu: preferiti, progressi, dati salvati e classe.'],['#tp-gs','Trova gli accordi: individua gli accordi nascosti (?) fra tre scelte.'],['.nsmode','Con pause: la musica aspetta la risposta. Sfida: scegli la difficoltà e rispondi prima che l’accordo finisca.'],['#tgrid2','La striscia degli accordi: colore = funzione. Clicca un accordo per suonare da lì.'],['#ns-trk .trh','Curve di ascolto: tensione, attivazione, distanza, sorpresa e stato lungo il brano.']]);
 fix('en',[['#nav-brani','Tunes: search or pick by level, then analyse and listen.'],['#nav-allena','Cadences: levelled course with quizzes, and the cadences to listen to in real tunes.'],['#nav-tu','You: favourites, progress, saved data and class.'],['#tp-gs','Find the chords: recognise the hidden chords (?) out of three.'],['.nsmode','With pauses: the music waits. Challenge: pick a difficulty and answer before the chord ends.'],['#tgrid2','The chord strip: colour = function. Click a chord to play from there.'],['#ns-trk .trh','Listening curves: tension, activation, distance, surprise and state along the tune.']])}catch(e){console.warn(e)}
/* --- Informazioni --- */
try{const it=ABOUT.it[1],en=ABOUT.en[1];
 const reps=L=>{const n={jazz:['standard jazz','jazz standards'],pop:['pop internazionale','international pop'],ita:['canzoni italiane','Italian songs'],cls:['Chopin','Chopin']},have=new Set(T.map((t,i)=>{try{return REP(i)}catch(e){return'jazz'}}));return Object.keys(n).filter(k=>have.has(k)).map(k=>n[k][L]).join(', ')};
 const itN=()=>`Harmony Atlas è uno strumento di ear training e armonia che parte dai brani del repertorio: ${fmt(T.length||0)} brani (${reps(0)}), analizzati accordo per accordo. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.`;
 const enN=()=>`Harmony Atlas is an ear-training and harmony tool that starts from the repertoire: ${fmt(T.length||0)} tunes (${reps(1)}), analysed chord by chord. It finds the cadences in every tune, shows their function and lets you hear them in context.`;
 const A='Harmony Atlas è uno strumento di ear training e armonia costruito sulle sigle di 1.382 standard jazz. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.';
 const addIt='<li><b>Curve di ascolto.</b> Tensione (modello tarato sugli ascolti dell’autrice), Attivazione con il contributo del basso cromatico, Distanza dalla tonica nello spazio tonale di Lerdahl, Sorpresa in bit dal modello statistico del repertorio, archi di attesa dalle dominanti alle loro risoluzioni. Sono in taratura (β).</li><li><b>Esercizi.</b> Trova gli accordi (con pause o in sfida a tempo), Trascrivi, Allenati sulle cadenze (corso a livelli o quiz a scelta), Componi.</li>';
 const addEn='<li><b>Listening curves.</b> Tension (model calibrated on listening tests), Activation with a chromatic-bass contribution, Distance from the tonic in Lerdahl’s tonal pitch space, Surprise in bits from the repertoire model, expectation arcs from dominants to their resolutions. Still being calibrated (β).</li><li><b>Exercises.</b> Find the chords (with pauses or as a timed challenge), Transcribe, Train cadences, Compose.</li>';
 const itT=it.includes(A)?it.split(A):null;
 Object.defineProperty(ABOUT.it,1,{configurable:true,get(){let s=itT?itT.join(itN()):it;return s.replace('</ol>',addIt+'</ol>').replace('le melodie non sono incluse.','le melodie non sono incluse; le Curve di ascolto sono una stima, ancora da verificare con gli ascolti.')}});
 const EA=en.match(/Harmony Atlas is an ear[^<]*?context\./);
 Object.defineProperty(ABOUT.en,1,{configurable:true,get(){let s=EA?en.replace(EA[0],enN()):en;return s.replace('</ol>',addEn+'</ol>')}});
 if(!itT)console.warn('guida: frase iniziale delle Informazioni non trovata')}catch(e){console.warn(e)}
/* --- Guida alla notazione Berklee: meta maggiore o minore delle dominanti secondarie (decisione di Laura, 22/12) --- */
try{const s=BG.find(x=>x.t&&/^Dominanti secondarie/.test(x.t[1]));if(s){
 s.p[1]+=' Senza altre indicazioni la meta è l’accordo della scala maggiore (V7/III va a IIIm7). Se la meta ha un’altra qualità lo scriviamo dopo il grado: V7/IIImaj se arriva su un accordo maggiore, V7/IVm se arriva su un IV minore. È una scrittura nostra, non Berklee standard; se la meta non arriva (cadenza evitata o catena di dominanti) non si aggiunge nulla.';
 s.p[0]+=' Without further marks the target is the chord of the major scale (V7/III goes to IIIm7). If the target has another quality we write it after the degree: V7/IIImaj when it lands on a major chord, V7/IVm when it lands on a minor IV. This is our own spelling, not standard Berklee; nothing is added when the target does not arrive.';
 s.ex.push(['V7/IIImaj → IIImaj7','B7 Emaj7',['The same B7, but the target is major.','Lo stesso B7, ma la meta è maggiore.']],['V7/IVm → IVm7','C7 Fm7',['The I7 that leads to a minor IV.','Il I7 che porta a un IV minore.']])}}catch(e){console.warn(e)}
/* testi rimasti con il vecchio conteggio fisso */
try{['tuneHint','homeTunes'].forEach(k=>{if(TX.it[k])TX.it[k]=TX.it[k].replace('Tutti i 1.382 brani','Tutti i brani').replace('1.382 brani','I brani');if(TX.en[k])TX.en[k]=TX.en[k].replace('All 1,382 tunes','All tunes').replace('1,382 tunes','The tunes')})}catch(e){}
}
/* un "?" accanto al titolo delle Tracce apre la loro guida */
{const _nt=nsTracks;nsTracks=function(){const r=_nt.apply(this,arguments);try{const h=document.querySelector('#ns-trk .trh');if(h&&!h.querySelector('[data-help="listen"]')){const b=document.createElement('button');b.className='ico trhelp';b.dataset.help='listen';b.title=nsIt()?'Come si leggono le curve':'How to read the curves';b.setAttribute('aria-label',b.title);b.textContent='?';h.querySelector('#tr-on').insertAdjacentElement('afterend',b)}}catch(e){}return r}}
{const st=document.createElement('style');st.textContent='.trhelp{width:26px;height:26px;min-height:0!important;min-width:0!important;border-radius:50%;font-size:13px;padding:0}';document.head.appendChild(st)}
/* === Tappa 9 (22/12 sera, Laura) ===
   1) Pagina del brano: le schede vista restano (Accordi, Guide tones) ma con il nome scritto, così non sembrano esercizi;
      la matita Trascrivi esce dall'intestazione (resta la scheda "Trascrivi tutto il brano" in "Esercitati su questo brano").
   2) Esempi di cadenza nel catalogo e nelle lezioni di Allena: come nei quiz e nella scheda della cadenza, prima suonano
      le battute dall'inizio della sezione (o della frase di 8 battute; 4 battute prima se la cadenza apre la sezione),
      con caselle di battuta vuote tranne quelle della cadenza. */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#t-body .tabs [data-v="voices"]');if(!b)return;if(TU.view=='voices'){e.preventDefault();e.stopPropagation();const a=document.querySelector('#t-body .tabs [data-v="analysis"]');if(a)a.click()}},true);
function nsTabLabels(){const vb=document.querySelector('#t-body .tabs [data-v="voices"]');if(vb){const on=TU.view=='voices';vb.setAttribute('aria-pressed',on);vb.title=nsIt()?(on?'Guide tones accese: tocca per tornare agli accordi':'Mostra le guide tones (3ª e 7ª)'):(on?'Guide tones on: tap to go back to chords':'Show guide tones (3rd and 7th)')}
document.querySelectorAll('#t-body .tabs button.tabic').forEach(b=>{const v=b.dataset.v;if(v=='voices'){if(!b.querySelector('.nstabl')){const s=document.createElement('span');s.className='nstabl';s.innerHTML='<i class="nssw"></i>Guide tones';b.appendChild(s)}}})}
{const _rt9=renderTune;renderTune=async function(){const r=await _rt9.apply(this,arguments);try{nsTabLabels()}catch(e){}return r}}
function nsCardStrip(c,x){let st=c.querySelector('.nscst');const it=nsIt();
  if(!st){st=document.createElement('div');st.className='nscst';const bars=[];for(let b=x.from;b<=x.end;b++)bars.push(b);
    st.innerHTML=`<div class="note">${esc(nsExLabel(x,it))}</div><div class="nsbars">${bars.map(b=>`${b==x.sc.b0&&x.sc.name?`<span class="nssec">${esc(x.sc.name)}</span>`:''}<span class="nsbar${x.syms[b]?' cad':''}${b<x.st?' pre':''}" data-b="${b}">${x.syms[b]?esc(x.syms[b].join(' ')):''}</span>`).join('')}</div>`;c.appendChild(st)}
  return b=>st.querySelector(`.nsbar[data-b="${b}"]`)}
{const _ca=cardAct;cardAct=function(c,r,a){try{if(a=='both'&&r&&r.k=='c'&&SONGS&&SONGS[r.t]){const x=nsExBuild(r);if(x&&x.sc&&x.sc.name){const b0=x.b0;x.st=b0-x.sc.b0>=2?x.sc.b0:Math.max(0,b0-4);x.from=Math.min(x.st,x.sc.b0)}/* Laura 22/12 22:22: dall'inizio della sezione intera */if(x&&x.st<Math.floor(x.S.s[x.cad[0]][1]/x.bpb+1e-6)){
      if(a=='both')diOnCard(r);const el=nsCardStrip(c,x),S=x.S,bpb=x.bpb,last=x.cad[x.cad.length-1],first=x.cad[0],ms=c.querySelectorAll('.ms');
      const seq=S.s.map((q,i)=>i).filter(i=>S.s[i][1]>=x.st*bpb-1e-6&&i<=last).map(i=>{const j=x.cad.indexOf(i);const bx=el(Math.floor(S.s[i][1]/bpb+1e-6));return{notes:S.s[i][11],beats:Math.min(S.s[i][2],8),el:j>=0&&ms[j]?ms[j]:bx,on:j>=0&&bx?()=>{bx.classList.add('now');setTimeout(()=>bx.classList.remove('now'),Math.min(S.s[i][2],8)*spb()*1000)}:null}});
      if(seq.length&&r.o=='risolta'){const L=seq[seq.length-1];L.beats=Math.max(L.beats,4)}
      const bass=c.dataset.v||'';const tn=a=='both'?tonicSeq(tonicOf(r),modeOf(r),c):[];play([...tn,...seq],bass,recLabel(r));return}}}catch(e){console.warn(e)}
  return _ca.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`#t-body .tabs [data-v="transcribe"],#t-body .tabs [data-v="analysis"]{display:none!important}#t-body .tabs [data-v="voices"] svg{display:none}#t-body .tabs [data-v="voices"].on{background:var(--paper)!important;color:var(--ink)!important}.nssw{display:inline-block;width:28px;height:16px;border-radius:9px;background:var(--line);position:relative;margin-right:7px;vertical-align:-3px;transition:background .2s}.nssw::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:left .2s}[data-v="voices"][aria-pressed=true] .nssw{background:var(--ink)}[data-v="voices"][aria-pressed=true] .nssw::after{left:14px}
#t-body .tabs button.tabic .nstabl{margin-left:0;font:600 13px Inter,sans-serif}#t-body .tabs button.tabic{width:auto!important;padding:0 12px!important;gap:0}
.nscst{margin-top:10px}.nscst .note{margin-bottom:4px}.nscst .nsbar.now{background:var(--ink);color:var(--paper)}`;document.head.appendChild(st)}

/* 22/12 22:27 Laura: frecce ← → per passare all'accordo precedente/successivo anche nella pagina Brano */
document.addEventListener('keydown',e=>{if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  const a=document.activeElement;if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;if(CTX.next||CTX.prev)return;
  const tg=$('tgrid');const tv=$('t-view');if(!tg||!tv||!tv.offsetParent||typeof TU=='undefined'||TU.i<0||TU.view!='analysis')return;
  const cs=[...tg.querySelectorAll('.tc[data-s]')].filter(x=>!x.classList.contains('fut'));if(!cs.length)return;
  const cur=TU.sel>=0?TU.sel:-1,d=e.key=='ArrowRight'?1:-1;let t=null;
  if(d>0)t=cs.find(x=>+x.dataset.s>cur);else{for(const x of cs)if(+x.dataset.s<cur)t=x}
  if(!t)return;e.preventDefault();t.click();if(tg.offsetParent){const el=t.querySelector('.tch')||t;el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}});

/* 22/12 22:35 Laura: nel Corso guidato mancavano 19 dei 49 tipi della Quiz a scelta -> nuovo livello "Colori modali" + dominanti rare nelle lezioni esistenti */
try{const cIn=ids=>r=>ids.includes(catOf(r));
  COURSE.push([['c6a',cIn(['p|plag','p|plagm','p|dplag'])],['c6b',cIn(['i|bVImaj7','i|bVIImaj7','i|bIIImaj7','i|bII','p|eol','p|mix'])],['c6c',cIn(['p|cmed','i|Im','i|IIm7(b5)'])]]);
  const add=(L,id,g)=>{const x=COURSE[L].find(([k])=>k==id);if(x){const f=x[1];x[1]=r=>f(r)||g(r)}};
  add(1,'c1b',cIn(['V|VImaj']));add(4,'c4c',cIn(['V|#IV']));
  TX.it.levels.push('Colori modali');TX.en.levels.push('Modal colours');
  Object.assign(TX.it.les,{c6a:['Cadenze plagali','IV → I, IVm → I e la doppia plagale bVII → IV → I: niente dominante, l’arrivo è morbido, come un “amen”. Ascolta la 6ª maggiore che scende sulla 5ª, o la 6ª minore (IVm) che dà un colore scuro e nostalgico.'],
    c6b:['Prestiti dal modo minore e dai modi','bVImaj7, bVIImaj7, bIIImaj7, il bII napoletano e le cadenze eolia (bVI → bVII → I) e misolidia (bVII → I): accordi presi da un altro modo sulla stessa tonica. Ascolta la nota abbassata che scurisce la tonalità senza cambiarla.'],
    c6c:['Cromatismi rari','La mediante cromatica (accordo a una terza di distanza con note estranee), Im e IIm7(b5) in maggiore: colori improvvisi che non preparano una cadenza.']});
  Object.assign(TX.en.les,{c6a:['Plagal cadences','IV → I, IVm → I and the double plagal bVII → IV → I: no dominant, a soft “amen” arrival. Listen to the major 6th falling to the 5th, or the minor 6th (IVm) that gives a dark, wistful colour.'],
    c6b:['Borrowed chords and modal cadences','bVImaj7, bVIImaj7, bIIImaj7, the Neapolitan bII and the Aeolian (bVI → bVII → I) and Mixolydian (bVII → I) cadences: chords taken from another mode on the same tonic. Listen to the lowered note that darkens the key without changing it.'],
    c6c:['Rare chromatic colours','The chromatic mediant (a chord a third away with foreign notes), Im and IIm7(b5) in major: sudden colours that do not prepare a cadence.']});
}catch(e){console.warn('c6',e)}

/* 22/12 22:33 Laura: scrivere in che tonalita' siamo (C maggiore / A minore) e che cambia togliendo il do mobile */
{const kl=()=>{const nt=document.querySelector('#t-body .thead .hd>.note, #t-body .hd>.note');if(!nt||nt.dataset.kl==String(transpose)+TU.i)return;nt.dataset.kl=String(transpose)+TU.i;const it=nsIt(),base=nt.textContent.replace(/ · do mobile| · movable do/,'').trim();nt.dataset.key=base;nt.innerHTML=(transpose?nsDia():'')+esc(base);nt.title=transpose?(it?'Accordi scritti come se il brano fosse in C maggiore o A minore. Togli il do mobile per la tonalità originale.':'Chords written as if the tune were in C major or A minor. Turn off movable do for the original key.'):(it?'Tonalità originale del brano':'Original key of the tune');nt.style.fontWeight='600'};
 new MutationObserver(()=>{if(document.querySelector('#t-body .hd>.note'))kl()}).observe(document.body,{childList:true,subtree:true})}

/* 22/12 22:39 Laura: in Trova gli accordi un clic sul "?" faceva vedere l'accordo nella scheda sotto: ora riascolta soltanto (come "▶ Riascolta") */
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;const a=t.closest('.g2c.ask,.tm2c.ask')||(()=>{const tc=t.closest('#tgrid .tc');return tc&&tc.querySelector('.tch.ask')?tc:null})();if(!a)return;
  e.stopPropagation();e.preventDefault();const re=document.querySelector('.gqre');if(re&&re.offsetParent)re.click()},true);
{const st=document.createElement('style');st.textContent='.nschlv input{flex:1;max-width:280px}#nsch-d{margin-top:6px}';document.head.appendChild(st)}
/* 22/12 22:47 Laura: al posto della scritta "Aree tonali" (accanto alla fascia delle aree) la tonalità del brano */
new MutationObserver(()=>{const k=document.querySelector('.kmrow .kmlab'),nt=document.querySelector('#t-body .hd>.note');if(!k||!nt)return;const v=(transpose?'1':'0')+(nt.dataset.key||nt.textContent);if(k.dataset.v!==v){k.dataset.v=v;k.innerHTML=(transpose?nsDia():'')+esc(nt.dataset.key||nt.textContent);k.title=nsIt()?'Tonalità del brano; sotto, le aree tonali':'Key of the tune; next to it, the key areas'}}).observe(document.body,{childList:true,subtree:true,characterData:true});

function nsDia(){const sv=document.querySelector('#nav-do-l svg, #nav-do svg');if(!sv)return '';const c=sv.cloneNode(true);c.setAttribute('width','13');c.setAttribute('height','13');c.setAttribute('class','nsdia');c.setAttribute('aria-hidden','true');return c.outerHTML}
{const st=document.createElement('style');st.textContent='.nsdia{vertical-align:-2px;margin-right:4px;color:var(--accent,#1d6b55)}';document.head.appendChild(st)}

/* ===== 23/12 Laura: la landing non deve ripetere Brani: mostra un esempio delle funzioni principali (analisi) e guida ai percorsi ===== */
const NSH={ti:-1};
function nsHomeTune(){const i=T.findIndex(t=>/^All The Things You Are/i.test(t[0]));if(i>=0)return i;let b=0;T.forEach((t,k)=>{if((t[6]||0)>(T[b][6]||0))b=k});return b}
renderHome=function(){const it=nsIt(),box=$('v-home');let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}
  const ti=nsHomeTune();NSH.ti=ti;
  const last=L&&L.t=='tune'&&T[L.i]?`<a class="nshres" href="#tune-${L.i}">↺ ${it?'Riprendi':'Resume'} <b>${esc(T[L.i][0])}</b></a>`:'';
  const P=[['brani','#brani','♫',it?'Scopri un brano':'Explore a tune',it?`Cerca fra ${fmt(T.length)} brani e leggine l’armonia: funzioni, aree tonali, curve di ascolto.`:`Search ${fmt(T.length)} tunes and read their harmony: functions, key areas, listening curves.`],
    ['learn','#learn','◎',it?'Allena l’orecchio':'Train your ear',it?'Corso guidato a livelli: ascolta le cadenze nel contesto del brano, poi mettiti alla prova.':'A guided course in levels: hear cadences in context, then test yourself.'],
    ['segui','#lab-segui','?',it?'Trova gli accordi':'Find the chords',it?'Il brano suona e tu riconosci gli accordi: con pause o in sfida, dal facile all’esperto.':'The tune plays and you recognise the chords: with pauses or as a challenge, easy to expert.'],
    ['trascrivi','#lab-trascrivi','✎',it?'Trascrivi':'Transcribe',it?'Scrivi a orecchio gli accordi di un brano intero e confrontali con l’analisi.':'Write down the chords of a whole tune by ear and compare them with the analysis.']];
  box.innerHTML=`<div class="nsh-hero"><h1>${it?'Ascolta l’armonia dei brani che ami, accordo per accordo.':'Hear the harmony of the tunes you love, chord by chord.'}</h1>
    <p>${it?'Harmony Atlas analizza standard jazz, pop e canzoni italiane e ti fa sentire dove va ogni accordo: perché tende, dove risolve, quando sorprende.':'Harmony Atlas analyses jazz standards, pop and Italian songs and lets you hear where each chord goes: why it pulls, where it resolves, when it surprises.'}</p>
    <p class="note">${nsCount()}</p>${last}</div>
  <section class="nsh-demo" aria-label="${it?'Esempio di analisi':'Analysis example'}"><div class="nsh-dh"><div><span class="nsh-eye">${it?'Un esempio':'An example'}</span><h2>${esc(T[ti][0])} <span class="note">${it?'Mappa tonale':'Tonal map'}</span></h2></div>
    <div class="nsh-acts"><label class="nsh-zm" title="${it?'Zoom':'Zoom'}"><span aria-hidden="true">${it?'Tutto il brano':'Whole tune'}</span><input type="range" id="nsh-zr" min="0" max="100" step="1" value="${NSH.zv||0}" aria-label="Zoom"><span aria-hidden="true">${it?'Dettaglio':'Detail'}</span><output id="nsh-zp" class="nsh-zp"></output></label><button class="main" id="nsh-play">▶ ${it?'Ascolta':'Listen'}</button><a class="ghost nsh-open" href="#tune-${ti}">${it?'Apri l’analisi completa →':'Open the full analysis →'}</a></div></div>
    <div id="nsh-ex"><p class="note">${esc(tr('loading'))}</p></div></section>
  <h2 class="nsh-ph">${it?'I principi del metodo':'Key ideas'}</h2>
  <div class="nsh-pr">${(it?[['Do mobile','Ogni brano è riscritto in C maggiore o A minore (icona del diapason): impari a riconoscere i gradi, che si ripetono in tutti i brani, invece delle tonalità. Il suono resta quello originale.',''],
    ['Ear training','Prima si ascolta, poi si dà il nome. Gli esercizi partono dai brani veri: senti la cadenza nella sua sezione, la riconosci mentre il brano suona, la trascrivi.','#learn'],
    ['Cadenze','Ogni accordo prepara, spinge o arriva: tre funzioni, tre colori. Le cadenze sono il modo in cui l’armonia si muove; la pagina Tutte le cadenze le raccoglie, dalle più comuni alle più rare.','#cad'],
    ['Statistiche','Niente regole calate dall’alto: quali cadenze sono frequenti, dove vanno, quanto sorprendono viene contato su tutto il repertorio analizzato.','#stats'],
    ['Sentieri','A ogni accordo il brano potrebbe andare in molte direzioni: i sentieri mostrano le strade più probabili e quella che il brano sceglie davvero, e quali altri brani la percorrono.','https://claude.ai/artifact/V8o9oMrvC5XVAWV79nKSAF']]
   :[['Movable do','Every tune is rewritten in C major or A minor (tuning-fork icon): you learn to recognise degrees, which recur in every tune, instead of keys. The sound stays in the original key.',''],
    ['Ear training','Listen first, name it later. Exercises start from real tunes: hear the cadence in its section, recognise it while the tune plays, transcribe it.','#learn'],
    ['Cadences','Each chord prepares, pushes or arrives: three functions, three colours. Cadences are how harmony moves; the All cadences page collects them, from common to rare.','#cad'],
    ['Statistics','No rules from above: which cadences are common, where they go and how much they surprise is counted over the whole analysed repertoire.','#stats'],
    ['Paths','At every chord a tune could go many ways: paths show the most likely roads, the one the tune actually takes, and which other tunes walk it.','https://claude.ai/artifact/V8o9oMrvC5XVAWV79nKSAF']]).map(([t,d,h],n)=>`<div class="nsh-pi"><span class="nsh-n">${n+1}</span><b>${esc(t)}</b>${n==0?`<span class="dob nsh-dob" aria-pressed="true" role="img" aria-label="${it?'Do mobile attivo':'Movable do on'}"><span class="sw" aria-hidden="true"></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8.5 2.5v8a3.5 3.5 0 0 0 7 0v-8M12 14v8"/></svg></span>`:''}<p>${esc(d)}</p>${h?`<a href="${h}"${/^http/.test(h)?' target="_blank" rel="noopener"':''}>${/^http/.test(h)?(it?'Prova il prototipo ↗':'Try the prototype ↗'):(it?'Vai →':'Go →')}</a>`:''}</div>`).join('')}</div>
  <h2 class="nsh-ph">${it?'Da dove vuoi partire?':'Where do you want to start?'}</h2>
  <div class="nsh-paths">${P.map(([k,h,ic,t,d])=>`<a class="nsh-p" href="${h}" data-nshp="${k}"><span class="nsh-ic" aria-hidden="true">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span><i>${it?'Inizia →':'Start →'}</i></a>`).join('')}</div>
  <p class="nsh-more">${it?'Anche:':'Also:'} <a href="#stats">${it?'Statistiche del repertorio':'Repertoire statistics'}</a> · <a href="#compose">${it?'Componi':'Compose'}</a> · <a href="#guide">${it?'Guida':'Guide'}</a></p>`;
  $('nsh-play').onclick=()=>nsHomePlay();$('nsh-zr').oninput=e=>{NSH.zv=+e.target.value;const h=document.querySelector('#nsh-ex .nsh-map');if(h)nsHomeZoom(h,NSH.zv)};
  (async()=>{try{if(!SONGS){await loadSongs()}}catch(e){}if(document.body.dataset.view=='home'&&NSH.ti==ti)nsHomeEx(ti)})()};
function nsHomeSpan(ti){const S=SONGS&&SONGS[ti];if(!S||!S.s)return null;const bpb=S.bpb||4;let k0=S.s.findIndex(c=>c[12]=='A');if(k0<0)k0=0;const b0=Math.floor(S.s[k0][1]/bpb+1e-6),end=(b0+8)*bpb;
  const ids=[];for(let k=k0;k<S.s.length&&S.s[k][1]<end-1e-6;k++)ids.push(k);return{S,bpb,b0,ids}}
function nsHomeEx(ti){const it=nsIt(),el=$('nsh-ex');if(!el)return;const S=SONGS&&SONGS[ti];if(!S||!S.s){el.innerHTML='';return}
  /* la Mappa tonale vera (renderMap2) del brano intero, vista Aree tonali */
  document.querySelectorAll('#v-tunes #tm2-svg,#v-tunes #tm2-leg,#v-tunes #tk-scr').forEach(e=>e.removeAttribute('id'));
  el.innerHTML=`<div class="nsh-map"></div><div class="nsh-leg">${nsHomeLeg(it)}</div><ol class="nsh-key"><li><b>${it?'Righe':'Rows'}</b> ${it?'= le tonalità che il brano attraversa, ordinate sul circolo delle quinte; “casa” è la tonalità d’impianto. Quando il brano cambia tonalità, la linea scende o sale di riga.':'= the keys the tune passes through, ordered on the circle of fifths; “home” is the main key. When the tune changes key, the line moves to another row.'}</li>

   <li><b>${it?'Gradi':'Degrees'}</b> ${it?'= sotto ogni accordo, il grado nella tonalità del momento: lo stesso giro si riconosce in ogni tonalità. Aumenta lo zoom per visualizzare i gradi.':'= under each chord, its degree in the current key: the same progression is recognisable in every key. Zoom in to see the degrees.'}</li></ol>`;
  const host=el.querySelector('.nsh-map'),ti0=TU.i,g0=G2M,v0=TKV.v,tr0=transpose;try{TU.i=ti;G2M=true;TKV.v=1;transpose=true;TKV.i=-1;renderMap2(host)}catch(e){console.warn('nsh map',e)}finally{TU.i=ti0;G2M=g0;TKV.v=v0;transpose=tr0;TKV.i=-1}host.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));TK2.anim=null;if(NSH.zv==null){const sv=host.querySelector('.tkscr svg'),sc=host.querySelector('.tkscr');if(sv&&sc){const w0=+sv.getAttribute('width'),fit=Math.max(200,sc.clientWidth),t=.25*w0;NSH.zv=t>fit&&w0>fit?Math.round(100*Math.sqrt((t-fit)/(w0-fit))):0;const r=$('nsh-zr');if(r)r.value=NSH.zv}}nsHomeZoom(host,NSH.zv||0);
  host.onclick=e=>{const g=e.target.closest('[data-pk]');if(g)nsHomePlay(+g.dataset.pk)}}
function nsHomePlay(from){const ti=NSH.ti,S=SONGS&&SONGS[ti];if(!S)return;if(playing&&from==null){stopAll();return}const host=document.querySelector('#nsh-ex .nsh-map'),sc=host&&host.querySelector('.tkscr'),bpb=S.bpb||4,BW=148;
  const els=k=>host?[...host.querySelectorAll(`.tm2c[data-pk="${k}"]`)]:[];
  play(S.s.slice(from||0).map((c,j)=>{const k=(from||0)+j;return{notes:c[11],beats:Math.min(c[2],8),on:()=>{els(k).forEach(x=>x.classList.add('now'));setTimeout(()=>els(k).forEach(x=>x.classList.remove('now')),Math.min(c[2],8)*spb()*1000);if(sc){const x=8+c[1]/bpb*BW;if(x<sc.scrollLeft+40||x>sc.scrollLeft+sc.clientWidth*.7)sc.scrollTo({left:Math.max(0,x-sc.clientWidth*.25),behavior:'smooth'})}}}}),'',T[ti][0])}
{const st=document.createElement('style');st.textContent=`
#v-home{max-width:1080px;margin:0 auto}
.nsh-hero{padding:28px 4px 8px}.nsh-hero h1{font:600 clamp(28px,4vw,42px)/1.15 var(--serif);margin:0 0 12px;max-width:820px}
.nsh-hero p{max-width:720px;font-size:17px;line-height:1.5;margin:0 0 8px}.nshres{display:inline-block;margin-top:6px;font-size:14px}
.nsh-demo{background:var(--card,#fff);border:1px solid var(--line,#e3e0d8);border-radius:14px;padding:18px 20px 16px;margin:18px 0 26px}
.nsh-dh{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px}.nsh-dh h2{margin:2px 0 0;font-size:22px}
.nsh-eye{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#6b6b6b)}.nsh-acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.nsh-open{text-decoration:none;padding:8px 12px;border-radius:9px}
.nsh-sc{overflow-x:auto}.nsh-strip{position:relative;padding-top:18px;min-width:640px}.nsh-bars{position:absolute;top:0;left:0;right:0;height:16px;font-size:11px;color:var(--muted,#777)}.nsh-bars span{position:absolute;padding-left:3px;border-left:1px solid var(--line,#ddd);height:100%}
.nsh-row{position:relative;height:56px}.nsh-c{position:absolute!important;top:0;height:52px;margin:0!important;cursor:pointer;box-sizing:border-box;overflow:hidden}
.nsh-c.now{outline:3px solid var(--ink,#1b1e22);outline-offset:-1px}
.nsh-g2 svg.g2row{width:100%!important;height:auto!important;display:block}.nsh-cv{display:block;width:100%;height:76px;margin-top:4px}
.nsh-map .tkwrap{border-radius:10px;overflow:hidden}.nsh-map .tkscr{max-height:none}
.nsh-key{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 18px;margin:12px 0 0;padding-left:18px;font-size:14px;line-height:1.45}
.nsh-ph{font-size:22px;margin:0 0 12px}
.nsh-paths{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.nsh-p{display:flex;flex-direction:column;gap:6px;padding:18px;border:1px solid var(--line,#e3e0d8);border-radius:14px;background:var(--card,#fff);text-decoration:none;color:inherit;transition:transform .15s,box-shadow .15s}
.nsh-p:hover,.nsh-p:focus-visible{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.08)}
.nsh-p b{font-size:18px}.nsh-p span{font-size:14px;line-height:1.45;color:var(--muted,#555)}.nsh-p i{font-style:normal;font-weight:600;margin-top:auto;padding-top:6px;color:var(--accent,#1d6b55)}
.nsh-ic{font:700 22px var(--serif);width:40px;height:40px;border-radius:10px;display:grid;place-items:center;background:var(--bg2,#f1efe9);color:var(--ink,#222)!important}
.nsh-pr{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px 20px;margin:0 0 28px}.nsh-pi b{display:block;font-size:16px;margin:6px 0 4px}.nsh-dob{display:inline-flex!important;align-items:center;gap:6px;border:1.5px solid var(--teal);border-radius:10px;min-height:0!important;padding:3px 8px!important;margin:0 0 6px!important;order:0}.nsh-pi a{display:inline-block;margin-top:6px;font-size:14px;font-weight:600}.nsh-pi p{margin:0;font-size:14px;line-height:1.5;color:var(--muted,#555)}.nsh-n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ink,#1b1e22);color:#fff;font:700 13px Inter,sans-serif}
.nsh-more{margin:18px 0 30px;font-size:14px}
@media (max-width:640px){.nsh-c .s{font-size:12px}.nsh-c .n{font-size:10px}.nsh-row{height:48px}.nsh-c{height:44px}}`;document.head.appendChild(st)}

/* 23/12 Laura: zoom largo per vedere a colpo d'occhio gli spostamenti di area tonale */
function nsHomeZoom(host,v,zpId){const sv=host.querySelector('.tkscr svg'),sc=host.querySelector('.tkscr');if(!sv||!sc)return;const land=!!host.closest('#nsh-ex');sv.dataset.w0=sv.getAttribute('width');sv.dataset.h0=sv.getAttribute('height');
  const w0=+sv.dataset.w0,fit=Math.max(200,sc.clientWidth),u=v/100,w=fit+(w0-fit)*u*u,mid=(sc.scrollLeft+sc.clientWidth/2)/(sv.getBoundingClientRect().width||1);
  sv.setAttribute('preserveAspectRatio','none');sv.style.width=Math.round(w)+'px';const pano=w/w0<.8,f=pano&&land?.58:1;sv.style.height=land?Math.round(sv.dataset.h0*f)+'px':'';host.classList.toggle('nsh-pano',pano);if(land)nsHomeLegY(host,f);host.classList.toggle('nsh-fit',u==0);sc.scrollLeft=Math.max(0,mid*w-sc.clientWidth/2);nsHomeLabels(host,w/w0);host.dataset.zk=(w/w0).toFixed(5);const zp=$(zpId||'nsh-zp');if(zp)zp.textContent=Math.round(w/w0*100)+'%'}
/* 23/12 Laura: sigle degli accordi leggibili anche a zoom largo: etichette HTML sopra la mappa, a grandezza normale, saltando quelle che si sovrappongono */
function nsHomeLabels(host,k){const sc=host.querySelector('.tkscr'),sv=sc&&sc.querySelector('svg');if(!sv)return;let ov=sc.querySelector('.nsh-ov');if(!ov){ov=document.createElement('div');ov.className='nsh-ov';sc.style.position='relative';sc.appendChild(ov)}
  ov.style.width=sv.style.width;ov.style.height=sv.style.height||(sv.getAttribute('height')+'px');if(k>=.8){ov.innerHTML='';return}
  const fy=(parseFloat(sv.style.height)||+sv.dataset.h0)/(+sv.dataset.h0||1),L=[...sv.querySelectorAll('.tm2c text.tm2s')].map(t=>({x:+t.getAttribute('x')*k,y:+t.getAttribute('y')*fy+(1-fy)*14,s:t.textContent})).filter(o=>o.s).sort((a,b)=>a.x-b.x);
  const last={};let h='';L.forEach(o=>{const wd=o.s.length*6.6+6,row=Math.round(o.y);if(last[row]!=null&&o.x-wd/2<last[row])return;last[row]=o.x+wd/2;h+=`<span style="left:${o.x.toFixed(1)}px;top:${(o.y-15).toFixed(1)}px">${esc(o.s)}</span>`});ov.innerHTML=h}

{const st=document.createElement('style');st.textContent='.nsh-fit .tkscr{overflow:hidden!important}.nsh-pano .tkscr svg text,.nsh-pano .tkscr svg circle,.nsh-pano .tkscr svg .g2ev{display:none}.nsh-pano .tkscr svg .tm2jump{stroke-width:2}.nsh-ov{position:absolute;left:0;top:0;pointer-events:none}.nsh-ov span{position:absolute;transform:translateX(-50%);font:700 11px Inter,system-ui,sans-serif;color:#262626;white-space:nowrap;background:rgba(236,235,230,.85);padding:0 2px;border-radius:3px}.nsh-zm{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--muted,#666);margin-right:6px}.nsh-zm input{width:150px}.nsh-zp{min-width:3.2em;text-align:right;font-variant-numeric:tabular-nums;color:var(--ink,#222);font-weight:600}';document.head.appendChild(st)}

/* 23/12 Laura: legenda grafica delle frecce invece del testo */
function nsHomeLeg(it){const P={S:'#ec9a86',D:'#b3261e',T:'#2f7d5b',O:'#8d8a83'},sv=(w,b)=>`<svg width="${w}" height="20" viewBox="0 0 ${w} 20" aria-hidden="true">${b}</svg>`,
  arr=(c,n)=>sv(46,`<path d="M2 6.5 H38 L43 10 L38 13.5 H2 ${n?'L6 10 ':''}Z" fill="${c}"/>`);
  const I=[[arr(P.S),it?'Preparazione':'Preparation'],[arr(P.D,1),it?'Dominante':'Dominant'],
    [sv(46,`<rect x="18" y="6" width="26" height="8" rx="4" fill="${P.T}"/><circle cx="11" cy="10" r="8" fill="#fff" stroke="${P.T}" stroke-width="3"/><circle cx="11" cy="10" r="2.6" fill="${P.T}"/>`),it?'Arrivo (risoluzione)':'Arrival (resolution)'],
    [sv(46,`<rect x="2" y="6" width="42" height="8" rx="4" fill="${P.O}"/>`),it?'Altro accordo':'Other chord'],
    [sv(46,`<rect x="2" y="6" width="22" height="8" rx="2" fill="${P.D}"/><circle cx="35" cy="10" r="8" fill="#ecebe6" stroke="${P.D}" stroke-width="2.4" stroke-dasharray="3.5 3"/><path d="M31 6 l8 8 M39 6 l-8 8" stroke="${P.D}" stroke-width="2" stroke-linecap="round"/>`),it?'Cadenza evitata':'Avoided cadence'],
    [sv(46,`<path d="M4 4 C24 4 20 16 42 16" fill="none" stroke="#3b3b3b" stroke-width="1.5" stroke-dasharray="3 3"/>`),it?'Cambio di tonalità':'Key change']];
  return I.map(([g,l])=>`<span>${g}${esc(l)}</span>`).join('')}
{const st=document.createElement('style');st.textContent='.nsh-leg{display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0 2px;font-size:13.5px}.nsh-leg span{display:inline-flex;align-items:center;gap:7px}';document.head.appendChild(st)}

/* 23/12 Laura: mappa compattata in verticale nella vista larga: righe piu' vicine anche nella colonna delle tonalita' */
function nsHomeLegY(host,f){const lg=host.querySelector('.tm2leg svg'),sv=host.querySelector('.tkscr svg');if(!lg||!sv)return;if(!lg.dataset.h0){lg.dataset.h0=lg.getAttribute('height');lg.querySelectorAll('text').forEach(t=>t.dataset.y0=t.getAttribute('y'));lg.querySelectorAll('rect').forEach(r=>r.dataset.h0=r.getAttribute('height'))}
  lg.setAttribute('height',Math.round(lg.dataset.h0*f));lg.setAttribute('viewBox',`0 0 ${lg.getAttribute('width')} ${Math.round(lg.dataset.h0*f)}`);lg.querySelectorAll('rect').forEach(r=>r.setAttribute('height',Math.round(r.dataset.h0*f)));
  lg.querySelectorAll('g').forEach(g=>{const ts=g.querySelectorAll('text');if(ts.length!=2)return;const c=(+ts[0].dataset.y0+3)*f;ts[0].setAttribute('y',(c-3).toFixed(1));ts[1].setAttribute('y',(c+12).toFixed(1))})}

/* 23/12 Laura: lo stesso zoom anche nella pagina del brano (Vista striscia), con le Curve di ascolto che seguono la stessa scala */
const NSZ={v:Math.max(0,Math.min(100,+store.get('jc-zoom','100')||0))};
function nsTuneZoom(){const box=$('tgrid2');let lb=$('ns-tz');const strip=!!box&&box.classList.contains('g2hz');
  if(!lb){const md=$('g2-mapd');if(!md)return;const it=nsIt();md.insertAdjacentHTML('afterend',`<label class="nsh-zm" id="ns-tz"><span aria-hidden="true">${it?'Tutto':'All'}</span><input type="range" min="0" max="100" step="1" value="${NSZ.v}" aria-label="Zoom"><span aria-hidden="true">${it?'Dettaglio':'Detail'}</span><output id="ns-tzp" class="nsh-zp"></output></label>`);lb=$('ns-tz');
    lb.querySelector('input').oninput=e=>{NSZ.v=+e.target.value;store.set('jc-zoom',String(NSZ.v));nsTuneZoom()}}
  lb.hidden=!strip;if(!strip)return;const v=lb.querySelector('input');if(+v.value!==NSZ.v)v.value=NSZ.v;
  nsHomeZoom(box,NSZ.v,'ns-tzp');nsTrkZoom();const sv=box.querySelector('.tkscr svg');if(sv&&!sv.__nsmo){sv.__nsmo=new MutationObserver(()=>{clearTimeout(sv.__nst);sv.__nst=setTimeout(()=>{const k=+(box.dataset.zk||1);nsHomeLabels(box,k)},120)});sv.__nsmo.observe(sv,{childList:true})}}
function nsTrkZoom(){const sv=document.querySelector('#ns-trk .trsv'),box=$('tgrid2');if(!sv)return;const k=box&&box.classList.contains('g2hz')&&box.dataset.zk?+box.dataset.zk:1,w0=+sv.getAttribute('width');
  if(k>=.999){sv.style.width='';sv.removeAttribute('preserveAspectRatio');return}sv.setAttribute('preserveAspectRatio','none');sv.style.width=Math.round(w0*k)+'px';sv.style.height=sv.getAttribute('height')+'px';
  const a=box.querySelector('.tkscr'),b=document.querySelector('#ns-trk .trscr');if(a&&b)b.scrollLeft=a.scrollLeft}
{const g0=g2Mount;g2Mount=function(){const r=g0.apply(this,arguments);try{nsTuneZoom()}catch(e){console.warn('nstz',e)}return r}}
{const t0=trDraw;trDraw=function(){const r=t0.apply(this,arguments);try{nsTrkZoom()}catch(e){}return r}}
g2Show=function(n,box){if(box.classList.contains('g2hz')){const sc=box.querySelector('.tkscr')||box,k=+(box.dataset.zk||1),x=+n.querySelector('.g2hit,.tm2hit').getAttribute('x')*k;const w=sc.clientWidth;if(x<sc.scrollLeft+40||x>sc.scrollLeft+w*.7)sc.scrollTo({left:Math.max(0,x-w*.3),behavior:'smooth'})}else{const row=n.ownerSVGElement,top=row.offsetTop-box.offsetTop;if(top<box.scrollTop||top+row.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTo({top:Math.max(0,top-row.offsetHeight),behavior:'smooth'})}};
/* === Tappa 12 (23/12, Laura) ===
   1) Tutte le cadenze: la cadenza selezionata resta sempre in vista. Su schermo largo elenco a sinistra (fisso mentre
      si scorre) ed esempi a destra; su schermo stretto una barra in alto con la cadenza scelta, ‹ › e "Elenco".
   2) Esempi (catalogo, Allena): la cadenza è sempre preceduta dalle battute dall'inizio della sezione, come nel quiz,
      già visibili prima di premere Ascolta. */
function nsCardX(r){try{if(!r||r.k!='c'||!SONGS||!SONGS[r.t])return null;const x=nsExBuild(r);if(!x)return null;
  if(x.sc&&x.sc.name){const b0=x.b0;x.st=b0-x.sc.b0>=2?x.sc.b0:Math.max(0,b0-4);x.from=Math.min(x.st,x.sc.b0)}
  return x.st<Math.floor(x.S.s[x.cad[0]][1]/x.bpb+1e-6)?x:null}catch(e){return null}}
function nsStripHtml(x){const it=nsIt(),bars=[];for(let b=x.from;b<=x.end;b++)bars.push(b);
  return `<div class="nscst nscst0"><div class="note">${esc(it?'Dall’inizio della sezione: ':'From the start of the section: ')}${esc(nsExLabel(x,it))}</div><div class="nsbars">${bars.map(b=>`${b==x.sc.b0&&x.sc.name?`<span class="nssec">${esc(x.sc.name)}</span>`:''}<span class="nsbar${x.syms[b]?' cad':''}${b<x.st?' pre':''}" data-b="${b}">${x.syms[b]?esc(x.syms[b].join(' ')):''}</span>`).join('')}</div></div>`}
let NSSL=null;function nsSongsThen(f){if(SONGS){f();return}if(!NSSL){const tb=$('t-body'),h=tb?tb.innerHTML:'';NSSL=loadSongs().then(()=>{if(tb&&tb.innerHTML.indexOf(esc(tr('loading')))>=0&&h)tb.innerHTML=h}).catch(()=>{})}NSSL.then(f)}
function nsFillStrips(){document.querySelectorAll('.nscst0w[data-nsi]').forEach(w=>{const r=R[+w.dataset.nsi],x=nsCardX(r);if(x)w.outerHTML=nsStripHtml(x);else w.remove()})}
{const _cd=card;card=function(r,idx,where){let h=_cd.apply(this,arguments);try{if(r&&r.k=='c'){const it=nsIt(),lv=T[r.t]&&T[r.t][8];
  if(lv){const k0=h.indexOf('</div>',h.indexOf('<div class="hd">'));const q=h.indexOf('<p class="sent">');if(q>0)h=h.slice(0,q)+`<span class="nsexlv" title="${it?'Difficoltà del brano (livello '+lv+' su 5)':'Tune difficulty (level '+lv+' of 5)'}">${it?'brano':'tune'} <b>${dots(Math.max(1,Math.min(5,lv)))}</b></span>`+h.slice(q)}
  let st='';if(SONGS){const x=nsCardX(r);if(x)st=nsStripHtml(x)}else{st=`<div class="nscst0w" data-nsi="${R.indexOf(r)}"></div>`;setTimeout(()=>nsSongsThen(nsFillStrips),0)}
  const k=h.indexOf('<div class="staff">');if(k>0&&st)h=h.slice(0,k)+st+h.slice(k)}}catch(e){console.warn(e)}return h}}
function nsCatSel(){const ea=$('e-a');if(!ea)return;const fh=ea.querySelector('.fhead');if(!fh)return;let bar=ea.querySelector('.nscsel');const it=nsIt();
  if(!bar){bar=document.createElement('div');bar.className='nscsel';const ex=ea.querySelector('.exl');ea.insertBefore(bar,ex);
    bar.onclick=e=>{const b=e.target.closest('[data-nsd]');if(!b)return;const d=b.dataset.nsd;if(d=='l'){ea.querySelector('.cchart').scrollIntoView({block:'start',behavior:'smooth'});return}
      const L=[...ea.querySelectorAll('.cli[data-cat]')],i=L.findIndex(x=>x.classList.contains('on')),n=L[i+(d=='n'?1:-1)];if(n){const dt=n.closest('details');if(dt)dt.open=true;n.click()}};
    new MutationObserver(nsCatSel).observe(fh,{childList:true})}
  const f=fh.querySelector('.formula'),inc=fh.querySelector('.inc');
  bar.innerHTML=f?`<button class="ghost" data-nsd="p" aria-label="${it?'Cadenza precedente':'Previous cadence'}">‹</button><span class="nscsn">${esc(f.firstChild?f.firstChild.textContent.trim():'')}</span><span class="note">${esc(inc?inc.textContent.trim():'')}</span><button class="ghost" data-nsd="n" aria-label="${it?'Cadenza successiva':'Next cadence'}">›</button><button class="ghost" data-nsd="l">↑ ${it?'Elenco':'List'}</button>`:'';
  const on=ea.querySelector('.cli.on');if(on&&matchMedia('(min-width:1100px)').matches){const cc=ea.querySelector('.cchart'),r=on.getBoundingClientRect(),q=cc.getBoundingClientRect();if(r.top<q.top||r.bottom>q.bottom)cc.scrollTop+=r.top-q.top-q.height/3}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#e-a .cli'))setTimeout(nsCatSel,50)},true);
{const go=()=>{if($('e-a')&&$('e-a').querySelector('.fhead'))nsCatSel();else setTimeout(go,400)};go()}
{const st=document.createElement('style');st.textContent=`
.nscst0{margin:2px 0 10px}.nscst0 .note{font-size:12px}.nsexlv{display:inline-flex;gap:5px;align-items:center;font-size:12px;color:var(--mute,#777);margin:0 0 2px}.nsexlv b{letter-spacing:1px;color:var(--ink);font-weight:400}
.nscsel{display:none}
@media (min-width:1100px){
 #e-a{display:grid;grid-template-columns:minmax(280px,30%) minmax(0,1fr);column-gap:26px;align-items:start}
 #e-a>.panel{display:contents}
 #e-a .cchart{grid-column:1;grid-row:1/span 4;position:sticky;top:10px;max-height:calc(100vh - 100px);overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:4px 12px 12px;align-self:start}
 #e-a .cchart .clst{display:grid!important;grid-template-columns:1fr!important;gap:6px}
 #e-a .fhead{grid-column:2;grid-row:1;margin-top:0!important}
 #e-a .exl{grid-column:2;grid-row:2}#e-a>p.acts{grid-column:2;grid-row:3}
}
@media (max-width:1099px){
 #e-a .nscsel:not(:empty){display:flex;align-items:center;gap:8px;flex-wrap:wrap;position:sticky;top:0;z-index:20;background:var(--paper);border-bottom:1px solid var(--line);padding:8px 4px;margin:10px 0 0}
 .nscsel .nscsn{font:600 17px var(--serif,Georgia),serif}.nscsel button{padding:4px 10px;min-height:0}
}`;document.head.appendChild(st)}
/* 3) (Laura 23/12) Tonica d'anticipo: segno grafico "Tonica · solo riferimento" mentre suona, poi conto alla rovescia
      silenzioso (3-2-1 o 2-1 secondo il tempo) prima che parta il giro. */
{const _ch=chord;chord=function(n){if(n&&n.nsRest)return;return _ch.apply(this,arguments)}}
function nsTonEl(tn){const box=tn&&tn.box&&tn.box.isConnected?tn.box:null;if(!box)return null;let d=box.querySelector('.nston');
  if(!d){d=document.createElement('div');d.className='nston';const at=box.querySelector('.nscst,.staff,.qbars,.nsbars');if(at)at.parentNode.insertBefore(d,at);else box.prepend(d)}return d}
function nsTonClear(){document.querySelectorAll('.nston').forEach(e=>e.remove());const p=$('p-now');if(p&&p.dataset.nston){delete p.dataset.nston;renderPlayer()}}
function nsTonShow(tn,txt,cls){const it=nsIt(),d=nsTonEl(tn);if(d){d.className='nston '+cls;d.innerHTML=txt}
  else{const p=$('p-now');if(p){p.dataset.nston=1;p.innerHTML=txt}}}
{const _sa2=stopAll;stopAll=function(){nsTonClear();return _sa2.apply(this,arguments)}}
{const _p12=play;play=function(seq,bass,label){try{if(Array.isArray(seq)&&!seq.some(x=>x&&x.nsRest)){const k=seq.map(x=>!!(x&&x.tonic)).lastIndexOf(true);
  if(k>=0&&k<seq.length-1&&seq.slice(0,k+1).every(x=>x&&x.tonic)){const tn=seq[k].tonic,it=nsIt(),s=spb(),n=s<.7?3:2;
    const inQ=tn.box&&tn.box.closest&&tn.box.closest('.quiz,[id$="quiz"],[id$="qwrap"]');const ra=inQ?'':(readAs(tn.tonic,tn.mode)||realKey(tn.tonic,tn.mode));
    const lab=`<span class="nstoni">${it?'Tonica':'Tonic'}</span>${ra?`<b>${esc(ra)}</b>`:''}<span class="nstonn">${it?'solo come riferimento: non fa parte del giro':'reference only: not part of the progression'}</span>`;
    seq=seq.map((x,i)=>i<=k?{...x,gap:false,on:()=>nsTonShow(tn,lab,'ton')}:x);
    const cd=Object.assign([],{nsRest:1});const rest={notes:cd,beats:n,tonic:tn,nsRest:1,on:()=>{let c=n;const f=()=>nsTonShow(tn,`<span class="nstoni">${it?'Pronti':'Ready'}</span><span class="nstonn">${it?'il giro parte fra':'the progression starts in'}</span><b class="nscd">${c}</b>`,'cd');f();
      for(let j=1;j<n;j++)timers.push(setTimeout(()=>{c=n-j;f()},j*s*1000))}};
    const f0=seq[k+1],o0=f0.on;seq.splice(k+1,1,{...f0,on:()=>{nsTonClear();if(o0)o0()}});seq.splice(k+1,0,rest)}}}catch(e){console.warn(e)}
  return _p12.call(this,seq,bass,label)}}
{const _rp12=renderPlayer;renderPlayer=function(){const p=$('p-now');if(p&&p.dataset.nston&&playing)return;return _rp12.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`.nston{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 10px;padding:7px 12px;border-radius:10px;border:1.5px dashed var(--teal,#0b7a63);color:var(--teal,#0b7a63);background:color-mix(in srgb,var(--teal,#0b7a63) 7%,transparent);font-size:14px;animation:nstonin .2s ease}
.nston .nstoni{font:700 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;background:var(--teal,#0b7a63);color:#fff;border-radius:6px;padding:2px 8px}.nston .nstonn{color:var(--ink);opacity:.75}
.nston.cd{border-style:solid;border-color:var(--line);color:var(--ink);background:var(--paper)}.nston.cd .nstoni{background:var(--ink)}.nston .nscd{font:700 22px var(--serif,Georgia),serif;min-width:20px;text-align:center;animation:nstonin .25s ease}
@keyframes nstonin{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}`;document.head.appendChild(st)}

/* ===== Tappa 11 (23/12, Laura): scheda cadenza con una sola sezione di 5 brani scelti + elenco dei brani filtrato per cadenza, stile e metro ===== */
const NSFAM={'Slow Swing':'swing','Medium Slow':'swing','Medium Swing':'swing','Medium Up Swing':'swing','Up Tempo Swing':'swing','Ballad':'ballad','Waltz':'valzer','Bossa Nova':'latin','Samba':'latin','Latin':'latin','Latin-Swing':'latin','Afro':'latin','Calypso':'latin','Even 8ths':'even','Even 16ths':'even','Funk':'rock','Rock Pop':'rock','Slow Rock':'rock'};
const NSFAMN=()=>nsIt()?{swing:'Swing',ballad:'Ballad',valzer:'Valzer',latin:'Bossa e latin',even:'Even 8ths',rock:'Funk e rock'}:{swing:'Swing',ballad:'Ballad',valzer:'Waltz',latin:'Bossa & Latin',even:'Even 8ths',rock:'Funk & rock'};
const NSMET={2:'2/4',3:'3/4',4:'4/4',5:'5/4',6:'6/4',12:'12/8'};
async function nsSongs(){if(SONGS)return;const b=$('t-body'),keep=b.innerHTML;await loadSongs();if(TU.i<0&&!TU.my)b.innerHTML=keep}
/* quante volte la cadenza compare in ogni brano, e il primo esempio (meglio se risolve) */
function nsCadCount(id){buildCats();const c=CATBY[id];if(!c)return null;if(c.__n)return c.__n;const n={},ex={},md=c.fam=='V'&&c.g=='I'?(c.minor?'m':'M'):'';c.ids.forEach(i=>{const r=R[i];n[r.t]=(n[r.t]||0)+1;const o=ex[r.t];if(o==null||exPen(r,md)<exPen(R[o],md))ex[r.t]=i});return c.__n={n,ex}}
/* 5 brani: uno per livello, noti, dove la cadenza torna spesso; niente doppioni con la stessa armonia */
function nsPick5(id){const Q=nsCadCount(id),all=Object.keys(Q.n).map(Number),sig=t=>SONGS[t].s.map(c=>c[3]).join('|');
  const sc=t=>{const S=SONGS[t];if(!S||!S.s)return-1;const b=S.beats/S.bpb;return T[t][6]*1.5+Math.min(6,Q.n[t]/Math.max(b,16)*32)*.5+(exClear(Q.ex[t])?5:0)+(R[Q.ex[t]].o=='risolta'?20:0)};
  const C=all.map(t=>({t,l:T[t][8],p:sc(t)})).filter(x=>x.p>=0).sort((a,b)=>b.p-a.p||a.t-b.t),out=[],seen=new Set(),au=new Set();
  const add=x=>{if(out.length>4||out.some(y=>y.t==x.t))return false;const s=sig(x.t);if(seen.has(s))return false;const e=nsExBuild(R[Q.ex[x.t]]);if(!e)return false;seen.add(s);au.add(T[x.t][1]);out.push({t:x.t,l:x.l,x:e});return true};
  const from=NS.from!=null&&Q.n[NS.from]?C.find(x=>x.t==NS.from):null;if(from)add(from);
  for(const l of[1,2,3,4,5]){if(out.some(y=>y.l==l))continue;const g=C.filter(x=>x.l==l);if(!(g.filter(x=>!au.has(T[x.t][1])).some(add)))g.some(add)}
  for(const x of C){if(out.length>4)break;add(x)}
  const cl=y=>y.t==NS.from?3:R[Q.ex[y.t]].o=='risolta'?1+(exClear(Q.ex[y.t])?1:0):0;return out.sort((a,b)=>cl(b)-cl(a)||a.l-b.l)}
nsExFill=function(){const it=nsIt(),box=$('ns-exl'),c=CATBY[NS.cad];if(!box||!c)return;const Q=nsCadCount(NS.cad),L=nsPick5(NS.cad);NS.ex=[];
  const h=box.closest('.nscad').querySelector('.nsd5');if(h)h.textContent=L.length==1?(it?'Ascoltala in un brano':'Hear it in a tune'):it?`Ascoltala in ${L.length} brani`:`Hear it in ${L.length} tunes`;
  box.innerHTML=L.map((y,k)=>{const x=y.x;NS.ex[k]=x;const bars=[];for(let b=x.from;b<=x.end;b++)bars.push(b);const n=Q.n[y.t],o=x.r.o&&x.r.o!='risolta'?' · '+(tr('out')[x.r.o]||x.r.o):'';
    return`<div class="nsex ns5"><div class="nsexh"><button class="main nsexp" data-nsex="${k}" aria-label="${it?'Ascolta':'Play'} ${esc(T[y.t][0])}">▶</button><div class="ns5t"><button class="linkb nsext" data-nstune="${y.t}">${esc(T[y.t][0])}</button><div class="note">${y.t==NS.from?(it?'il brano da cui vieni · ':'the tune you came from · '):''}${n} ${it?(n==1?'volta':'volte'):(n==1?'time':'times')} · ${esc(nsExLabel(x,it))}${esc(o)}${esc(nsIIStepTxt(x.r))}</div></div><span class="dots" title="${esc(tr('diffN',y.l))}" aria-label="${esc(tr('diffN',y.l))}">${dots(y.l)}</span></div>
     <div class="nsbars" hidden>${bars.map(b=>`${b==x.sc.b0&&x.sc.name?`<span class="nssec">${esc(x.sc.name)}</span>`:''}<span class="nsbar${x.syms[b]?' cad':''}${b<x.st?' pre':''}" data-b="${b}">${x.syms[b]?esc(x.syms[b].join(' ')):''}</span>`).join('')}</div></div>`}).join('')||`<p class="note">${it?'Nessun esempio disponibile.':'No examples.'}</p>`;
  const N=Object.keys(Q.n).length;if(N>L.length)box.insertAdjacentHTML('beforeend',`<a class="nsall5" href="#brani-con-${encodeURIComponent(NS.cad)}"><span>${it?`Tutti i brani con questa cadenza (${fmt(N)})`:`All tunes with this cadence (${fmt(N)})`}</span><span aria-hidden="true">→</span></a>`)};
{const _p=nsExPlay;nsExPlay=function(k){$('ns-exl').querySelectorAll('.nsex').forEach((e,j)=>{const b=e.querySelector('.nsbars');if(b)b.hidden=j!=k});return _p(k)}}
{const _s=renderScad;renderScad=function(){_s.apply(this,arguments);const box=$('ns-exl');if(!box)return;const it=nsIt(),p=box.closest('.nscad'),h=p.querySelector('h3'),old=p.nextElementSibling;if(old&&old.classList.contains('nscad'))old.remove();
  h.innerHTML=`<span class="nsd5">${it?'Ascoltala nei brani':'Hear it in tunes'}</span> <button class="q" type="button" id="ns5q" aria-label="?">?</button>`;const n=p.querySelector('p.note');if(n&&!box.contains(n))n.remove();
  $('ns5q').onclick=()=>openModal(it?'Come sono scelti i brani':'How the tunes are chosen',it?'<p>Un brano per ogni livello di difficoltà, dal più facile al più difficile: sono brani noti dove questa cadenza torna spesso. Due brani con la stessa armonia non compaiono insieme.</p><p>▶ parte dall’inizio della sezione (o della frase di 8 battute; se la cadenza apre la sezione, dalle 4 battute prima) e si ferma all’arrivo. Le caselle sono le battute della sezione: sono scritti solo gli accordi della cadenza.</p>':'<p>One tune per difficulty level, from easiest to hardest: well-known tunes where this cadence comes back often. Two tunes with the same harmony never appear together.</p><p>▶ starts at the beginning of the section (or of its 8-bar phrase; if the cadence opens the section, 4 bars earlier) and stops on the arrival. Boxes are the bars of the section; only the cadence chords are written.</p>');
  const f=$('v-scad').querySelector('.nsfoot a');if(f)f.insertAdjacentHTML('beforebegin',`<button class="linkb" id="ns-excat" type="button">${it?'Tutti gli esempi nel catalogo':'All examples in the catalogue'}</button> · `)}}
/* elenco dei brani: cadenza, stile, metro */
function nsLibOk(i){if(TL.cad){const Q=nsCadCount(TL.cad);if(Q&&!Q.n[i])return false}if(TL.sty&&NSFAM[T[i][2]]!=TL.sty)return false;if(TL.met&&SONGS&&!(SONGS[i]&&SONGS[i].bpb==TL.met))return false;return true}
function nsLibCmp(a,b){const Q=nsCadCount(TL.cad);return Q?Q.n[b]-Q.n[a]||T[b][6]-T[a][6]||T[a][0].localeCompare(T[b][0]):0}
function nsLibN(i){const Q=TL.cad&&nsCadCount(TL.cad);return Q&&Q.n[i]?` <span class="note">×${Q.n[i]}</span>`:''}
function nsLibExtra(){const it=nsIt(),lib=$('lib'),fp=$('libfp');if(!lib||!fp)return;let b=$('ns-libcad');if(!b){b=document.createElement('div');b.id='ns-libcad';lib.querySelector('.libbar').insertAdjacentElement('beforebegin',b)}
  const c=TL.cad&&(buildCats(),CATBY[TL.cad]);b.hidden=!c;if(c)b.innerHTML=`<span>${it?'Brani con':'Tunes with'} <a href="#cadenza-${encodeURIComponent(TL.cad)}"><b>${esc(c.fam=='p'?humName(c):catName(c))}</b></a> <span class="note">${esc(catInC(c))} · ${it?'prima quelli dove compare più spesso':'most frequent first'}</span></span><a class="nsx" href="#tunes" aria-label="${it?'Togli il filtro':'Remove the filter'}">✕</a>`;
  let x=$('ns-libx');if(!x){x=document.createElement('div');x.id='ns-libx';fp.appendChild(x);x.onclick=e=>{const s=e.target.closest('[data-nssty]'),m=e.target.closest('[data-nsmet]');if(s){TL.sty=TL.sty==s.dataset.nssty?'':s.dataset.nssty;renderLib()}else if(m){const v=+m.dataset.nsmet;TL.met=TL.met==v?0:v;renderLib()}else if(e.target.closest('#ns-fz')){TL.sty='';TL.met=0;TL.lv=0;TL.rep='all';renderLib()}}}
  const F=NSFAMN(),mets=SONGS?[...new Set(SONGS.filter(Boolean).map(s=>s.bpb))].sort((a,b)=>a-b):[],n=(TL.rep!='all'?1:0)+(TL.lv?1:0)+(TL.sty?1:0)+(TL.met?1:0);
  const ch=(on,at,l)=>`<button class="chip${on?' on':''}" ${at} aria-pressed="${!!on}">${esc(l)}</button>`,sts=new Set(T.map(t=>NSFAM[t[2]]));
  x.innerHTML=`<div class="libfh">${it?'Stile':'Style'}</div><div class="chips">${Object.keys(F).filter(k=>sts.has(k)).map(k=>ch(TL.sty==k,`data-nssty="${k}"`,F[k])).join('')}</div>${mets.length>1?`<div class="libfh">${it?'Metro':'Metre'}</div><div class="chips">${mets.map(k=>ch(TL.met==k,`data-nsmet="${k}"`,NSMET[k]||k+'/4')).join('')}</div>`:''}${n?`<button class="linkb" id="ns-fz" type="button">${it?'Azzera i filtri':'Clear filters'}</button>`:''}`;
  $('libfn').textContent=n?String(n):'';$('libfbtn').classList.toggle('on',n>0);$('libfbtn').title=it?'Genere, difficoltà, stile, metro, ordine':'Genre, difficulty, style, metre, order';
  const so=c&&document.querySelector('#lib-lv [data-sort="fame"]');if(so)so.textContent=it?'Più presente':'Most frequent';
  if(!SONGS&&!NS.lsg){NS.lsg=1;nsSongs().then(()=>{if(!$('lib').hidden)renderLib()}).catch(e=>console.error(e))}
  if(!$('lib-list').querySelector('[data-open]')&&TL.rep!='my'&&(n||c)&&!TL.fav)$('lib-list').innerHTML=`<div class="empty">${it?'Nessun brano con questi filtri.':'No tunes match these filters.'}</div>`}
{const _r=renderLib;renderLib=function(){const r=_r.apply(this,arguments);try{nsLibExtra()}catch(e){console.error(e)}return r}}
{const st=document.createElement('style');st.textContent=`.ns5 .nsexh{margin-bottom:0}.ns5 .nsbars{margin-top:10px}.ns5 .nsbars[hidden],#ns-libcad[hidden]{display:none}.ns5t{flex:1;min-width:0}.ns5t .nsext{text-align:left}.ns5 .dots{flex:none;font-size:12px}
.nsall5{display:flex;justify-content:space-between;gap:12px;align-items:center;min-height:44px;padding:8px 14px;margin-top:4px;border:1px solid var(--line);border-radius:10px;font-weight:600;color:var(--ink);text-decoration:none}.nsall5:hover{background:var(--chip)}
#ns-libcad{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 8px 8px 14px;margin:0 0 10px;border-radius:10px;background:var(--chip)}#ns-libcad a{color:var(--ink)}@media(max-width:700px){.libfw{position:static}#lib .libbar{position:relative}.libfp{width:auto;right:0;max-height:55vh;overflow:auto}}#ns-libcad .nsx{display:grid;place-items:center;min-width:36px;min-height:36px;color:var(--ink);text-decoration:none}`;document.head.appendChild(st)}

/* ===== Tappa 13 (23/12, Laura): negli esempi il tasto Ascolta diventa Pausa mentre suona, poi Riprendi ===== */
function nsBtnSync(){const b=NS.btn;if(!b)return;const it=nsIt(),st=playing?'p':NS.pz?'r':'',round=b.classList.contains('nsexp');
  if(!b.isConnected){NS.btn=null;return}
  if(!st){if(b.dataset.ns0!=null){b.innerHTML=b.dataset.ns0;const l=b.dataset.nsl;if(l)b.setAttribute('aria-label',l);else b.removeAttribute('aria-label');delete b.dataset.ns0;delete b.dataset.nsl;b.style.minWidth=''}return}
  if(b.dataset.ns0==null){b.dataset.ns0=b.innerHTML;b.dataset.nsl=b.getAttribute('aria-label')||'';b.style.minWidth=b.offsetWidth+'px'}
  const w=st=='p'?(it?'Pausa':'Pause'):(it?'Riprendi':'Resume'),i=st=='p'?'❚❚':'▶';b.innerHTML=`<span aria-hidden="true">${i}</span>${round?'':' '+w}`;b.setAttribute('aria-label',w)}
{const _rp13=renderPlayer;renderPlayer=function(){const r=_rp13.apply(this,arguments);nsBtnSync();return r}}
{const _p13=play;play=function(){const n=NS.btnNext;NS.btnNext=null;stopAll();NS.btn=n||null;return _p13.apply(this,arguments)}}
{const _ca13=cardAct;cardAct=function(c,r,a){NS.btnNext=(a=='both'||a=='cad')&&c?c.querySelector(`[data-a="${a}"]`):null;return _ca13.apply(this,arguments)}}
{const _np13=nsExPlay;nsExPlay=function(k){NS.btnNext=document.querySelector(`#ns-exl [data-nsex="${k}"]`);return _np13.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;NS.btnNext=null;
  if(b===NS.btn&&(playing||NS.pz)){e.preventDefault();e.stopPropagation();$('p-play').onclick()}},true);
/* 23/12 Laura: negli esempi delle cadenze la stessa grafica a frecce della striscia di Brano › Accordi (colori e forme di g2Html) */
const NSARW={S:'#ec9a86',D:'#b3261e',T:'#2f7d5b',O:'#8d8a83'};
function nsArwFns(r){const l=(r.l||'').split('|'),n=r.c.split('|').length;let x=null;try{if(SONGS&&SONGS[r.t])x=nsExBuild(r)}catch(e){}
  const f=[];for(let j=0;j<n;j++){const k=x&&x.cad.length==n?x.cad[j]:-1;f.push(r.k=='c'&&l[j]=='II'?'S':r.k=='c'&&['V','subV','viio7'].includes(l[j])?'D':r.k=='c'&&r.o=='risolta'&&j==n-1?'T':k>=0?g2Fn(x.S,k):l[j]=='I'?'T':'O')}return f}
function nsArwBar(r,F,j){const f=F[j],p=F[j-1],q=F[j+1],cl=NSARW[f],ev=f=='D'&&r.k=='c'&&r.o!='risolta'&&q!='D';
  if(f=='T'&&p=='D'&&(r.k!='c'||r.o=='risolta'))return`<i class="nsaw t" style="--c:${cl}"></i>`;
  if(ev)return`<i class="nsaw e" style="--c:${cl}" title="${esc(nsIt()?'Cadenza non risolta: il bersaglio atteso non arriva':'Unresolved cadence: the expected target does not arrive')}"><b>✕</b></i>`;
  if(f=='S'||f=='D')return`<i class="nsaw a${f=='D'&&p=='S'?' n':''}${q=='D'||q=='T'?' x':''}" style="--c:${cl}"></i>`;
  return`<i class="nsaw o" style="--c:${cl}"></i>`}
{const _cd13=card;card=function(r){const h=_cd13.apply(this,arguments);try{const t=document.createElement('template');t.innerHTML=h;const st=t.content.querySelector('.staff');if(!st)return h;
  const F=nsArwFns(r);st.classList.add('nsarw');st.querySelectorAll('.ms').forEach((m,j)=>{m.style.flexGrow=Math.max(2,Math.min(8,(r.d||[])[j]||4));m.querySelector('.sym').insertAdjacentHTML('afterend',nsArwBar(r,F,j))});return t.innerHTML}catch(e){console.warn(e);return h}}}
{const st=document.createElement('style');st.textContent=`
.staff.nsarw{border-left:0;background:#ecebe6;border-radius:8px;color:#262626}
.nsarw .ms{border-right:1px solid #cfcdc5;padding:10px 0 8px;text-align:center;min-width:0}.nsarw .ms:last-child{border-right:0}
.nsarw .ms.ctx{background:none}.nsarw .ms.ctx .sym{color:#6d6a63}.nsarw .ms.now{background:#fff;box-shadow:inset 0 0 0 2px #E24B4A;border-radius:6px}
.nsarw .loc{font:500 14px/1.3 Inter,system-ui,sans-serif;color:#4a4842}
.nsaw{display:block;position:relative;height:20px;margin:5px 5px}
.nsaw::before{content:'';position:absolute;left:0;right:0;top:4px;height:12px;background:var(--c)}
.nsaw.a{z-index:1}.nsaw.a::before{clip-path:polygon(0 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,0 100%)}
.nsaw.a.n::before{left:-12px;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,0 100%,12px 50%)}
.nsaw.a.x::before{right:-8px}
.nsaw.o::before{border-radius:6px}
.nsaw.t::before{left:19px;border-radius:6px}.nsaw.t::after{content:'';position:absolute;left:0;top:0;width:20px;height:20px;box-sizing:border-box;border-radius:50%;border:3px solid var(--c);background:radial-gradient(circle,var(--c) 2.6px,#fff 3.2px)}
.nsaw.e::before{right:24px;border-radius:2px}.nsaw.e b{position:absolute;right:0;top:0;width:20px;height:20px;box-sizing:border-box;border:2px dashed var(--c);border-radius:50%;color:var(--c);font:700 11px/16px Inter,sans-serif;text-align:center}`;document.head.appendChild(st)}
/* 23/12 Laura: in tutti gli ascolti un accordo che dura più di una battuta si ripete all'inizio di ogni battuta.
   Le note arrivano per riferimento dai brani: NSPOS ne ricava posizione e metro; altrimenti si parte da inizio battuta in 4/4. */
let NSPOS=null,NSPOSS=null;
function nsPosOf(n){if(SONGS&&NSPOSS!==SONGS){NSPOSS=SONGS;NSPOS=new WeakMap();Object.values(SONGS).forEach(S=>{if(S&&S.s)S.s.forEach(c=>{if(c[11]&&typeof c[11]=='object')NSPOS.set(c[11],[c[1],S.bpb||4])})})}return NSPOS&&NSPOS.get(n)}
function nsRestrike(seq){const out=[];seq.forEach(x=>{if(!x||x.tonic||x.nsRest||x.nsSp||!x.notes||!x.notes.length){out.push(x);return}
  const q=nsPosOf(x.notes),bpb=q?q[1]:x.bpb||4;let left=x.beats,room=q?bpb-q[0]%bpb:bpb;if(room<1e-6)room=bpb;if(left<=room+1e-6){out.push(x);return}
  let first=true;while(left>1e-6){const d=Math.min(left,room);left-=d;room=bpb;const y={...x,beats:d,nsSp:1};if(!first)delete y.on;if(left>1e-6)delete y.gap;out.push(y);first=false}});return out}
{const _pr=play;play=function(seq,bass,label){if(Array.isArray(seq))try{seq=nsRestrike(seq)}catch(e){console.warn(e)}return _pr.call(this,seq,bass,label)}}
{const _cs13=cadSeq;cadSeq=function(r){const s=_cs13.apply(this,arguments),b=(SONGS&&SONGS[r.t]&&SONGS[r.t].bpb)||(T[r.t][2]=='Waltz'?3:4);s.forEach(x=>{x.bpb=b});return s}}


/* === Tappa 14 (23/12, Laura): quiz "Riconosci il brano" dentro Allena. L'utente spunta i brani che conosce, ascolta solo il giro armonico e dice il titolo.
   Dati: quiz-brani.json accanto alla pagina (parte1-eardegree/quiz-brano/prepara.py). Chiavi: jc-qb-lista, jc-qb-esiti, jc-qb-opz, jc-qb-giro */
{
const L=(a,b)=>LANG=='it'?a:b,qg=(k,d)=>{try{return JSON.parse(store.get(k,''))??d}catch(e){return d}},qs=(k,v)=>store.set(k,JSON.stringify(v));
const N=10,norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const GEN=[['std','Standard swing','Swing standards'],['bal','Ballad','Ballads'],['bos','Bossa e latin','Bossa and Latin'],['bop','Bebop e jazz moderno','Bebop and modern jazz'],['blu','Blues','Blues'],['val','Valzer','Waltzes'],['mod','Modale','Modal'],['pop','Pop internazionale','International pop'],['ita','Canzone italiana','Italian songs']];
let D=null,by={},ld=null,known=[],st={},opt={modo:'quattro',tempo:1,gen:['std']},Q=null,view='home',q='',pg=0,P=null,bpm0=null,open=false;
known=qg('jc-qb-lista',[]);st=qg('jc-qb-esiti',{});opt={...opt,...qg('jc-qb-opz',{})};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},so=()=>qs('jc-qb-opz',opt),save=()=>qs('jc-qb-giro',Q);
/* confronto dei giri: prime 8 battute, movimento per movimento, fondamentale e tipo di accordo */
const at=(x,k)=>x.s.find(c=>c[0]<=k&&k<c[0]+c[1]),same=(p,r)=>p&&r&&p[4]==r[4]&&p[5]==r[5];
function sim(a,b){if(a.b!=b.b||a.m!=b.m)return 0;let r=0;for(let k=0;k<8*a.b;k++){const p=at(a,k),z=at(b,k);if(p&&z&&p[4]==z[4])r+=same(p,z)?1:.5}return r/8/a.b}
const twin=(a,b)=>sim(a,b)>=.93;
function diverge(a,b){for(let k=0;k<8*a.b;k++)if(!same(at(a,k),at(b,k)))return k/a.b|0;return 8}
/* la spia: l'accordo delle prime 8 battute che meno brani del repertorio hanno */
function spia(x){let best=null;const pool=D.filter(y=>y.m==x.m),ks=new Set();
 for(const c of x.s){if(c[0]>=8*x.b)break;const k=c[4]+c[5];if(ks.has(k))continue;ks.add(k);const n=pool.filter(y=>y.s.some(z=>z[0]<8*y.b&&same(z,c))).length;if(!best||n<best.n)best={c,n,bar:c[0]/x.b|0}}
 best.tot=pool.length;best.ok=best.n<best.tot*.2;return best}
/* suono: quello dell'app; Ascolta > Pausa > Riprendi */
function setBpm(v){const b=$('bpm');if(b&&+b.value!=v){b.value=v;b.dispatchEvent(new Event('input'))}}
function tempoOn(x){if(bpm0==null)bpm0=+$('bpm').value;setBpm(Math.max(40,Math.round(x.v*opt.tempo/5)*5))}
function tempoOff(){if(bpm0!=null){setBpm(bpm0);bpm0=null}}
function ascolta(x,n,id,from){tempoOn(x);const ev=[];
 for(const c of x.s){let k=c[0];const e=Math.min(c[0]+c[1],n*x.b);while(k<e-1e-6){const z=Math.min(e,((k/x.b+1e-6|0)+1)*x.b);if(k>=(from||0)-1e-6){const h=k;ev.push({notes:c[6],beats:z-k,nsSp:1,on:()=>{if(P){P.k=h;paint()}}})}k=z}}
 play(ev,false,L('Brano misterioso','Mystery tune'));P={x,n,id,k:from||0,on:true};paint()}
function pausa(){const p=P;stopAll();if(p){p.on=false;P=p}paint()}
setInterval(()=>{if(P&&P.on&&!playing){P.on=false;if(P.k>=(P.n-1)*P.x.b)P=null;paint()}},250);
function paint(){const n=P?P.k/P.x.b+1e-6|0:-1;document.querySelectorAll('#qb .qbh').forEach(e=>e.classList.toggle('qnow',!!P&&P.id=='q'&&+e.dataset.b==n));
 document.querySelectorAll('#qb [data-play]').forEach(e=>{const m=P&&P.id==e.dataset.play;e.textContent=m?(P.on?'❚❚ '+L('Pausa','Pause'):'▶ '+L('Riprendi','Resume')):e.dataset.l})}
const pb=(id,l,c='')=>`<button class="${c}" data-play="${id}" data-l="▶ ${esc(l)}">▶ ${esc(l)}</button>`;
/* 1. quali brani conosci */
function proposti(){const gs=opt.gen.length?opt.gen:['std'],col=gs.map(g=>D.filter(x=>g in x.g).sort((a,b)=>a.g[g]-b.g[g]||b.n-a.n||a.t.localeCompare(b.t))),out=[],s=new Set();
 for(let i=0;col.some(c=>i<c.length);i++)for(const c of col)if(c[i]&&!s.has(c[i].i)){s.add(c[i].i);out.push(c[i])}return out}
const riga=x=>`<label class="qck"><input type="checkbox" data-ck="${x.i}"${known.includes(x.i)?' checked':''}><span><b>${esc(x.t)}</b><small>${esc(x.a)}</small></span></label>`;
function trova(){const w=norm(q).split(' ').filter(Boolean);return w.length?D.filter(x=>w.every(z=>x.c.includes(z))).sort((a,b)=>b.n-a.n||a.t.localeCompare(b.t)):[]}
function fill(){const all=proposti(),a=all.slice(pg*20,pg*20+20);
 $('qb-20').innerHTML=a.map(riga).join('');$('qb-20h').textContent=a.length==1?L('1 brano','1 tune'):pg?L(`Altri ${a.length} brani`,`${a.length} more tunes`):L(`I ${a.length} brani più famosi`,`The ${a.length} best-known tunes`);$('qb-altri').hidden=all.length<=20;$('qb-altri').textContent=(pg+1)*20<all.length?L('Mostra altri 20','Show 20 more'):L('Torna ai più famosi','Back to the best known');
 const r=trova();$('qb-res').innerHTML=r.slice(0,8).map(riga).join('');$('qb-nr').textContent=!norm(q)?'':!r.length?L('Nessun brano trovato: prova con una sola parola del titolo.','No tune found: try a single word of the title.'):r.length>8?L(`Primi 8 di ${r.length}: aggiungi una parola per restringere.`,`First 8 of ${r.length}: add a word to narrow down.`):'';lista()}
function lista(){const k=known.map(i=>by[i]).filter(Boolean).sort((x,y)=>x.t.localeCompare(y.t));
 $('qb-nk').textContent=L(`La tua lista: ${k.length} ${k.length==1?'brano':'brani'}`,`Your list: ${k.length} ${k.length==1?'tune':'tunes'}`);
 $('qb-mine').innerHTML=k.map(x=>{const s=st[x.i];return `<button data-via1="${x.i}" title="${esc(L('Togli dalla lista','Remove from the list'))}" aria-label="${esc(L('Togli ','Remove ')+x.t)}">${esc(x.t)}${s?` <small>${s[0]}/${s[1]}</small>`:''} ✕</button>`}).join('')||`<span class="note">${L('Spunta i brani che conosci: il quiz userà solo questi.','Tick the tunes you know: the quiz will use only these.')}</span>`;
 $('qb-via').disabled=k.length<4;$('qb-why').textContent=k.length<4?L(`Servono almeno 4 brani: ${4-k.length==1?'ne manca 1':'ne mancano '+(4-k.length)}.`,`You need at least 4 tunes: ${4-k.length} to go.`):L(`${Math.min(N,k.length)} domande, prima i brani che riconosci meno.`,`${Math.min(N,k.length)} questions, starting with the tunes you recognise least.`)}
function home(){view='home';P=null;tempoOff();NOW.seq=null;NOW.label='';setCtx({});
 $('qb').innerHTML=`<div class="panel"><h2>${L('Quali brani conosci?','Which tunes do you know?')}</h2><p class="note">${L('Scegli uno o più generi e spunta i titoli che conosci. Nel quiz ascolti solo il giro armonico, senza melodia, e dici quale brano è.','Pick one or more genres and tick the titles you know. The quiz plays only the chords, without the melody, and you name the tune.')}</p>
 <div class="chips" id="qb-gen">${GEN.map(([k,a,b])=>`<button data-gen="${k}" class="${opt.gen.includes(k)?'on':''}" aria-pressed="${opt.gen.includes(k)}">${L(a,b)}</button>`).join('')}</div>
 <h3 id="qb-20h"></h3><div class="qgrid" id="qb-20"></div><div class="acts"><button data-tutti>${L('Spunta tutti','Tick all')}</button><button id="qb-altri" data-altri></button></div>
 <h3><label for="qb-q">${L('Aggiungi un altro brano','Add another tune')}</label></h3><input type="search" id="qb-q" autocomplete="off" placeholder="${L('Titolo o autore','Title or composer')}" value="${esc(q)}"><p class="note" id="qb-nr" role="status"></p><div class="qgrid" id="qb-res"></div></div>
 <div class="panel"><h3 id="qb-nk" role="status" style="margin-top:0"></h3><div class="chips" id="qb-mine"></div>
 <div class="acts qgo"><select id="qb-modo" aria-label="${L('Come rispondi','How you answer')}"><option value="quattro">${L('Scelgo fra 4 titoli','Choose from 4 titles')}</option><option value="lista">${L('Scelgo da tutta la mia lista','Choose from my whole list')}</option></select><select id="qb-tempo" aria-label="${L('Tempo','Tempo')}"><option value="1">${L('Tempo normale','Normal tempo')}</option><option value="0.7">${L('Più lento','Slower')}</option></select><button class="main" id="qb-via" data-via>${L('Inizia il quiz','Start the quiz')}</button><span class="note" id="qb-why"></span></div></div>`;
 $('qb-modo').value=opt.modo;$('qb-tempo').value=opt.tempo;fill()}
/* 2. il quiz */
function begin(only){const k=(only||known).map(i=>by[i]).filter(Boolean),w=x=>{const s=st[x.i];return (s?s[0]/s[1]:.4)+Math.random()*.5};
 Q={ids:mix(k.map(x=>[w(x),x.i]).sort((a,b)=>a[0]-b[0]).slice(0,N).map(x=>x[1])),n:0,log:[],modo:opt.modo};ask()}
function ask(){stopAll();P=null;const x=by[Q.ids[Q.n]],o=known.map(i=>by[i]).filter(y=>y&&y.i!=x.i&&!twin(x,y)).map(y=>[sim(x,y)+Math.random()*.35,y.i]).sort((a,b)=>b[0]-a[0]);
 Q.ch=mix([x.i,...o.slice(0,3).map(z=>z[1])]);Q.help=0;Q.ans=null;save();quiz()}
/* accordi disegnati con la stessa funzione dell'analisi (g2Html: frecce, bersagli, cadenze evitate); 23/12 Laura */
function comeBrano(x,f){const i=TU.i,tr0=transpose,S={bpb:x.b,s:x.s.map(c=>[c[2],c[0],c[1],c[7],c[3],c[8]||'',c[9]||'',c[10]||'',c[11]||'',c[12]||0,c[13]||0,c[6],''])};
 T.push([x.t,x.a,x.st,x.k,x.m]);SONGS=SONGS||null;TU.i=T.length-1;transpose=true;try{return f(S)}finally{T.pop();TU.i=i;transpose=tr0}}
const sigla=(x,c)=>comeBrano(x,()=>transSym(c[2],x.k,x.m));
function bars(x,n,show,spy,deg){const nb=Math.ceil(n/4)*4,h=comeBrano(x,S=>g2Html(show?{...S,s:S.s.filter(c=>c[1]<n*x.b-1e-6)}:{...S,s:[]},x.k,x.m,x.b,nb,4)),d=document.createElement('div');d.innerHTML=h;const BW=175;
 d.querySelectorAll('svg').forEach((v,ro)=>{for(let j=0;j<4;j++){const b=ro*4+j;v.querySelector('rect').insertAdjacentHTML('afterend',`<rect class="qbh${b==spy?' spy':''}" data-b="${b}" x="${35.5+j*BW}" y="20" width="${BW-3}" height="72" rx="6"/>`)}
  const m=v.cloneNode(true);v.setAttribute('viewBox','28 0 712 96');v.classList.add('qlg');
  for(const x0 of [30,205+175]){const c=m.cloneNode(true);c.setAttribute('viewBox',`${x0==30?30:380} 0 360 96`);c.classList.add('qsm');v.parentNode.insertBefore(c,v)}});
 return `<div class="qstrip${deg?'':' noan'}">${d.innerHTML}</div>`}
const esiti=()=>`<div class="qpip" aria-label="${L('Risposte date','Answers so far')}">${Q.ids.map((_,i)=>{const l=Q.log[i];return `<span class="${l?(l[1]?'ok':'no'):i==Q.n?'cur':''}">${l?(l[1]?'✓':'✕'):i+1}</span>`}).join('')}</div>`;
function quiz(){view='quiz';const x=by[Q.ids[Q.n]],a=Q.ans,tot=Math.min(a||Q.help&2?16:8,Math.ceil((x.s.at(-1)[0]+x.s.at(-1)[1])/x.b-1e-6)),sp=a?spia(x):null,w=a&&a!=x.i&&a!=-1?by[a]:null,ok=a&&(a==x.i||!!w&&twin(x,w)),mi=x.m=='m';let e='',bn='';
 if(a){const ti=T.findIndex(t=>t[0]==x.t),t1=esc(x.t);
  const mem=sp.ok?L(`${esc(sigla(x,sp.c))} alla battuta ${sp.bar+1}. ${sp.n==1?`Nessun altro dei ${sp.tot} brani in ${mi?'minore':'maggiore'} del repertorio ha un accordo così nelle prime 8 battute.`:`Un accordo così compare nelle prime 8 battute di ${sp.n} brani in ${mi?'minore':'maggiore'} su ${sp.tot}.`}`,`${esc(sigla(x,sp.c))} in bar ${sp.bar+1}. ${sp.n} of the ${sp.tot} ${mi?'minor':'major'} tunes in the repertoire ${sp.n==1?'has':'have'} such a chord in the first 8 bars.`):L('gli accordi delle prime 8 battute sono tutti comuni. Conta l’ordine in cui arrivano.','the chords in the first 8 bars are all common. What matters is their order.');
  let cf='';if(w&&!ok){const d=x.m==w.m&&x.b==w.b?diverge(x,w):0;cf=x.m!=w.m?L(`${esc(w.t)} è in ${w.m=='m'?'minore':'maggiore'}, ${t1} in ${mi?'minore':'maggiore'}.`,`${esc(w.t)} is in ${w.m=='m'?'minor':'major'}, ${t1} in ${mi?'minor':'major'}.`):x.b!=w.b?L('i due brani hanno un metro diverso.','the two tunes have a different metre.'):d?L(`i due giri sono uguali per ${d==1?'la prima battuta':`le prime ${d} battute`}, poi si separano.`,`the two progressions are the same for ${d==1?'the first bar':`the first ${d} bars`}, then they part.`):L('i due giri si separano già nella prima battuta.','the two progressions part in the first bar.')}
  bn=`<div class="qban ${ok?'ok':a==-1?'':'no'}" role="status"><span class="qic" aria-hidden="true">${ok?'✓':a==-1?'?':'✕'}</span><div><b>${ok?L('Giusto!','Right!'):a==-1?L('Non lo sapevi','You didn’t know'):L('Sbagliato','Wrong')}</b><p>${ok&&a!=x.i?L(`${esc(w.t)} ha lo stesso giro di ${t1}: vale come giusto.`,`${esc(w.t)} has the same progression as ${t1}: it counts as right.`):`${w?L(`Hai risposto ${esc(w.t)}. `,`You answered ${esc(w.t)}. `):''}${ok?L('È ','It is '):L('Era ','It was ')}<strong>${t1}</strong>${x.a?L(' di ',' by ')+esc(x.a):''}.`}</p></div><button class="main" data-next id="qb-next">${Q.n+1<Q.ids.length?L('Brano seguente','Next tune'):L('Vedi il risultato','See the result')}</button></div>`;
  e=`<div class="qesito"><p><b>${L('Da ricordare:','To remember:')}</b> ${mem}</p>${cf?`<p><b>${L('Confronto:','Comparison:')}</b> ${cf}</p>`:''}
  <div class="acts">${pb('q',L('Riascolta il brano','Listen again'))}${w&&!ok?pb('w',L('Ascolta ','Listen to ')+w.t):''}${ti>=0?`<a class="qlk" href="#tune-${ti}">${L('Apri l’analisi del brano','Open the tune’s analysis')}</a>`:''}</div></div>`}
 const leg=`<div class="nsh-leg">${nsHomeLeg(LANG=='it').replace(/<span>(?:(?!<span>)[\s\S])*<\/span>$/,'')}</div>`,lst=Q.modo=='lista';
 $('qb').innerHTML=`<div class="panel"><div class="acts" style="justify-content:space-between"><h2 style="margin:0">${L('Qual è il brano?','Which tune is it?')}</h2><span><span class="note">${L(`Domanda ${Q.n+1} di ${Q.ids.length}`,`Question ${Q.n+1} of ${Q.ids.length}`)}</span> <button class="ghost" data-home>${L('Torna alla lista','Back to the list')}</button></span></div>${esiti()}${bn}
 <p class="note">${L(`Giro in ${mi?'La minore':'Do maggiore'}, dall’inizio del tema.`,`Progression in ${mi?'A minor':'C major'}, from the start of the theme.`)}</p>${bars(x,tot,a||Q.help&1,sp&&sp.ok?sp.bar:-1,a)}${a||Q.help&1?leg:''}
 ${a?e:`<div class="acts">${pb('q',L('Ascolta il giro','Listen to the progression'),'main')}<button data-help2="2" ${Q.help&2?'disabled':''}>${L('Altre 8 battute','8 more bars')}</button><button data-help2="1" ${Q.help&1?'disabled':''}>${L('Mostra gli accordi','Show the chords')}</button></div>`}
 ${lst?(a?'':`<div class="acts qgo"><select id="qb-sc" aria-label="${L('Titolo','Title')}"><option value="">${L('Scegli il titolo…','Choose the title…')}</option>${known.map(i=>by[i]).filter(Boolean).sort((p,z)=>p.t.localeCompare(z.t)).map(y=>`<option value="${y.i}">${esc(y.t)}</option>`).join('')}</select><button class="main" data-ok>${L('Rispondi','Answer')}</button></div>`):a?'':`<div class="qans">${Q.ch.map(i=>`<button data-a="${i}" ${a?'disabled':''} class="${a?(i==x.i?'ok':i==a?(ok?'ok':'no'):''):''}"><b>${esc(by[i].t)}</b>${a&&i==x.i?`<small>${L('risposta giusta','right answer')}</small>`:a&&i==a?`<small>${L('la tua risposta','your answer')}</small>`:''}</button>`).join('')}</div>`}
 <div class="acts">${a?'':`<button data-a="-1">${L('Non lo so','I don’t know')}</button>`}</div></div>`;setCtx({label:L('Brano misterioso','Mystery tune'),replay:()=>{const c=P&&!P.on?P:null;c?ascolta(c.x,c.n,c.id,c.k):ascolta(x,Q.help&2||Q.ans?16:8,'q')}});paint()}
function answer(i){if(Q.ans)return;const x=by[Q.ids[Q.n]],w=by[i],ok=i==x.i||!!(w&&twin(x,w)),s=st[x.i]||[0,0];stopAll();P=null;Q.ans=i;st[x.i]=[s[0]+(ok?1:0),s[1]+1];qs('jc-qb-esiti',st);Q.log.push([x.i,ok,Q.help]);save();quiz();$('qb-next').focus({preventScroll:true});document.querySelector('#qb .qban').scrollIntoView({block:'center'})}
function end(){view='end';stopAll();P=null;tempoOff();setCtx({});qs('jc-qb-giro',null);const g=Q.log.filter(l=>l[1]),solo=g.filter(l=>!l[2]).length,bad=Q.log.length-g.length;
 $('qb').innerHTML=`<div class="panel"><h2>${L(`${g.length} ${g.length==1?'brano riconosciuto':'brani riconosciuti'} su ${Q.log.length}`,`${g.length} of ${Q.log.length} tunes recognised`)}</h2><p>${L(`${solo} senza aiuti.`,`${solo} without help.`)}${bad?L(' I brani mancati torneranno più spesso.',' The ones you missed will come back more often.'):''}</p><div class="qlist">${Q.log.map(l=>`<div><span class="qmk ${l[1]?'ok':'no'}" aria-hidden="true">${l[1]?'✓':'✕'}</span><span style="flex:1"><b>${esc(by[l[0]].t)}</b><small>${l[1]?(l[2]?L('riconosciuto con aiuto','recognised with help'):L('riconosciuto','recognised')):L('da riascoltare','listen again')}</small></span>${pb('e'+l[0],L('Ascolta','Listen'))}</div>`).join('')}</div>
 <div class="acts"><button class="main" data-via ${known.length<4?'disabled':''}>${L('Un altro quiz','Another quiz')}</button>${bad?`<button data-bad>${L('Ripeti i mancati','Repeat the missed ones')}</button>`:''}<button data-home>${L('La mia lista','My list')}</button></div></div>`}
function show(){if(!D){$('qb').innerHTML=`<p class="note" role="status">${L('Carico il repertorio…','Loading the repertoire…')}</p>`;
  if(!ld)ld=fetch('quiz-brani.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{D=j;j.forEach(x=>{by[x.i]=x;x.c=norm(x.c+' '+x.t)});known=known.filter(i=>by[i]);const g=qg('jc-qb-giro',null);if(g&&g.ids&&g.ch&&[...g.ids,...g.ch].every(i=>by[i])&&g.n<g.ids.length){Q=g;view='quiz'}if(CO.mode=='brano')show()}).catch(()=>{ld=null;$('qb').innerHTML=`<p class="note" role="status">${L('Il repertorio del quiz non si è caricato. Ricarica la pagina.','The quiz repertoire did not load. Reload the page.')}</p>`});return}
 if(view=='quiz'&&Q)quiz();else if(view=='end'&&Q)end();else home()}
/* in Allena, ma a parte (Laura 23/12: si basa sulla memoria, unico di questo tipo): due gruppi, Cadenze e Memoria */
{const d=document.createElement('div');d.id='qb';d.hidden=true;$('v-learn').appendChild(d);
 {const m=$('l-mode'),w=document.createElement('div');w.className='qgrp';m.parentNode.insertBefore(w,m);w.innerHTML='<div><small id="qb-g1"></small></div><div class="qmem"><small id="qb-g2"></small><span class="seg"><button id="qb-m"></button></span></div>';w.firstChild.appendChild(m);
  $('qb-m').onclick=()=>{CO.mode='brano';store.set('jc-lmode','brano');stopAll();renderLearn()}}
 const _rl=renderLearn;renderLearn=function(){const b=CO.mode=='brano';if(b)CO.mode='free';try{_rl.apply(this,arguments)}finally{if(b)CO.mode='brano'}
  if(!R.length)return;const m=$('l-mode');if(b)m.querySelectorAll('button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});
  $('qb-g1').textContent=L('Cadenze','Cadences');$('qb-g2').textContent=L('Memoria','Memory');const mb=$('qb-m');mb.textContent=L('Qual è il brano?','Name the tune');mb.classList.toggle('on',b);mb.setAttribute('aria-pressed',b);$('qb').hidden=!b;
  if(b){$('l-guided').hidden=$('l-free').hidden=true;$('l-hint').textContent=L('Ascolti solo il giro armonico, senza melodia, e dici quale brano è.','You hear only the chord progression, without the melody, and recognise the tune.');show()}else{P=null;tempoOff()}};
 addEventListener('hashchange',()=>{if(location.hash!='#learn'){P=null;tempoOff()}})}
$('qb').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const z=b.dataset,top=()=>window.scrollTo({top:0});
 if(z.gen){opt.gen=opt.gen.includes(z.gen)?opt.gen.filter(g=>g!=z.gen):[...opt.gen,z.gen];if(!opt.gen.length)opt.gen=[z.gen];pg=0;so();document.querySelectorAll('#qb-gen button').forEach(e=>{const o=opt.gen.includes(e.dataset.gen);e.classList.toggle('on',o);e.setAttribute('aria-pressed',o)});fill()}
 else if('tutti' in z){document.querySelectorAll('#qb-20 [data-ck]').forEach(e=>{const i=+e.dataset.ck;if(!known.includes(i))known.push(i)});qs('jc-qb-lista',known);fill()}
 else if('altri' in z){pg=(pg+1)*20<proposti().length?pg+1:0;fill()}
 else if(z.via1){known=known.filter(k=>k!=+z.via1);qs('jc-qb-lista',known);fill()}
 else if('via' in z){begin();top()}
 else if('bad' in z){begin(Q.log.filter(l=>!l[1]).map(l=>l[0]));top()}
 else if('home' in z){stopAll();qs('jc-qb-giro',null);Q=null;home();top()}
 else if('next' in z){Q.n++;if(Q.n<Q.ids.length)ask();else end();top()}
 else if(z.help2){stopAll();P=null;Q.help|=+z.help2;save();quiz();if(z.help2=='2')ascolta(by[Q.ids[Q.n]],16,'q')}
 else if('ok' in z){const v=$('qb-sc').value;if(v)answer(+v);else $('qb-sc').focus()}
 else if(z.a)answer(+z.a);
 else if(z.play){const id=z.play;if(P&&P.id==id){if(P.on)pausa();else ascolta(P.x,P.n,id,P.k);return}
  if(id[0]=='e')ascolta(by[+id.slice(1)],8,id);else if(id=='w')ascolta(by[Q.ans],8,'w');else ascolta(by[Q.ids[Q.n]],Q.help&2||Q.ans?16:8,'q')}});
$('qb').addEventListener('input',e=>{if(e.target.id=='qb-q'){q=e.target.value;fill()}});
$('qb').addEventListener('change',e=>{const t=e.target;if(t.dataset.ck){const i=+t.dataset.ck;known=t.checked?[...known.filter(k=>k!=i),i]:known.filter(k=>k!=i);qs('jc-qb-lista',known);document.querySelectorAll(`#qb [data-ck="${i}"]`).forEach(c=>{c.checked=t.checked});lista()}
 if(t.id=='qb-modo'){opt.modo=t.value;so()}if(t.id=='qb-tempo'){opt.tempo=+t.value;so()}});
const css=document.createElement('style');css.textContent=`#qb{--qi:light-dark(#f3b9aa,#8a4a3e);--qv:light-dark(#b3261e,#c0443a);--qo:#2f7d5b}#qb h3{margin:20px 0 8px}#qb .chips button{min-height:40px}#qb-q{width:100%;max-width:460px;min-height:44px;font-size:16px}#qb .acts{margin-top:12px;align-items:center}#qb .acts button,#qb select{min-height:44px}#qb select{width:auto;max-width:100%;font-size:16px}
.qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:2px 16px}.qck{display:flex;gap:10px;align-items:center;min-height:48px;padding:4px 0;cursor:pointer;border-bottom:1px solid var(--line)}.qck input{width:20px;height:20px;flex:none;accent-color:var(--qo)}.qck b,.qck small,.qlist b,.qlist small,.qans small{display:block;line-height:1.25}.qck small,.qlist small{color:var(--mute);font-size:13px}#qb-mine small{color:var(--mute)}
.qstrip{display:flex;flex-direction:column;gap:6px;margin:12px 0}.qstrip.noan .g2d{display:none}.qstrip .g2c,.qstrip .g2hit{pointer-events:none}.qstrip .qsm{display:none}.qbh{fill:transparent}.qbh.qnow{fill:#fff;fill-opacity:.8;stroke:#E24B4A;stroke-width:2}.qbh.spy:not(.qnow){fill:#fff;fill-opacity:.55;stroke:#262626;stroke-width:1.6;stroke-dasharray:5 4}
.qban{display:flex;gap:18px;align-items:center;border-radius:14px;padding:18px 22px;margin:14px 0;background:#55524b;color:#fff;animation:qin .25s ease-out}.qban.ok{background:#1f7a4d}.qban.no{background:#b3261e}.qban b{display:block;font:700 clamp(28px,5vw,38px)/1.1 var(--serif)}.qban p{margin:6px 0 0;font-size:17px;line-height:1.4}.qban strong{font-weight:700}.qic{flex:none;width:58px;height:58px;border-radius:50%;background:#fff;color:#55524b;display:grid;place-items:center;font:700 34px/1 Inter,system-ui,sans-serif}.qban.ok .qic{color:#1f7a4d}.qban.no .qic{color:#b3261e}@keyframes qin{from{transform:scale(.97);opacity:.3}}@media(prefers-reduced-motion:reduce){.qban{animation:none}}
.qban .main{margin-left:auto;flex:none;min-height:48px;background:#fff;color:#262420;border-color:#fff}.qgrp{display:flex;flex-wrap:wrap;gap:12px 28px}.qgrp small{display:block;font-size:13px;color:var(--mute);margin-bottom:5px}.qgrp .qmem{padding-left:28px;border-left:1px solid var(--line)}
.qpip{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.qpip span,.qmk{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;background:var(--chip);color:var(--mute);flex:none}.qpip .cur{box-shadow:0 0 0 2px var(--ink);color:var(--ink)}.qpip .ok,.qmk.ok{background:#1f7a4d;color:#fff}.qpip .no,.qmk.no{background:#b3261e;color:#fff}
.qans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}.qans button{min-height:60px;text-align:left;padding:8px 14px;opacity:1}.qans .ok{background:var(--qo);border-color:var(--qo);color:#fff}.qans .no{border:2px solid var(--red)}.qesito{background:var(--chip);border-radius:12px;padding:16px;margin:14px 0}.qesito h2{margin:2px 0}.qesito p{margin:6px 0;max-width:68ch}#qb-m{border-radius:8px}.qlk{color:inherit;display:inline-flex;align-items:center;min-height:44px}.qlist>div{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0}.qlist button{min-height:44px;flex:none}
@media(max-width:600px){.qans{grid-template-columns:minmax(0,1fr)}.qans button{min-height:50px}.qstrip .qlg{display:none}.qstrip .qsm{display:block}.qban{padding:14px;gap:12px;flex-wrap:wrap}.qban>div{flex:1}.qban .main{width:100%}.qgrp .qmem{padding-left:0;border-left:0}.qic{width:46px;height:46px;font-size:27px}}`;document.head.appendChild(css);
if(CO.mode=='brano'&&!$('v-learn').hidden)renderLearn();
}/* === Tappa 15 (23/12, Laura): un'illustrazione per ogni principio del metodo nella landing === */
function nsPrinIc(n){const S='#ec9a86',D='#b3261e',G='#2f7d5b',O='#8d8a83',B='#cfe0f0',A='#f3c98f',K='var(--ink,#1b1e22)',L='var(--line,#e3e0d8)';
  const bar=(x,y,w,c,tip,notch)=>`<path d="M${x} ${y-3.5}h${w-(tip?6:0)}${tip?`l6 3.5l-6 3.5`:'v7'}h-${w-(tip?6:0)}${notch?'l4 -3.5z':'z'}" fill="${c}"/>`;
  const ic=[
  /* Do mobile: tre tonalità diverse, stessa forma, confluiscono nella riga di casa (C) */
  `<rect x="0" y="4" width="160" height="22" rx="4" fill="${A}" opacity=".55"/><rect x="0" y="30" width="160" height="22" rx="4" fill="${B}"/><rect x="0" y="56" width="160" height="22" rx="4" fill="${A}" opacity=".55"/>
   <text x="6" y="19" font-size="9" font-weight="700" fill="${K}" opacity=".6">E♭</text><text x="6" y="71" font-size="9" font-weight="700" fill="${K}" opacity=".6">A</text>
   ${bar(20,15,18,S,1)}${bar(39,15,18,D,1,1)}${bar(20,67,18,S,1)}${bar(39,67,18,D,1,1)}
   <path d="M60 15 C78 15 80 41 96 41 M60 67 C78 67 80 41 96 41" fill="none" stroke="${O}" stroke-width="1.4" stroke-dasharray="3 3"/>
   ${bar(98,41,18,S,1)}${bar(117,41,18,D,1,1)}<circle cx="143" cy="41" r="6" fill="#fff" stroke="${G}" stroke-width="2.4"/><circle cx="143" cy="41" r="2" fill="${G}"/>
   <text x="6" y="45" font-size="10" font-weight="800" fill="${K}">C</text>`,
  /* Ear training: onde sonore, accordo misterioso, tre risposte */
  `<path d="M14 30 q6 11 0 22 M22 25 q10 16 0 32 M30 20 q14 21 0 42" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
   <rect x="46" y="22" width="40" height="38" rx="8" fill="#fff" stroke="${D}" stroke-width="2"/><text x="66" y="50" text-anchor="middle" font-size="22" font-weight="700" fill="${D}">?</text>
   <rect x="100" y="14" width="50" height="16" rx="8" fill="#fff" stroke="${L}" stroke-width="1.5"/><rect x="100" y="34" width="50" height="16" rx="8" fill="${G}"/><rect x="100" y="54" width="50" height="16" rx="8" fill="#fff" stroke="${L}" stroke-width="1.5"/>
   <path d="M118 42l4 4l8 -8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  /* Cadenze: preparazione → dominante → arrivo, con l'arco di attesa */
  `<path d="M30 44 C55 6 105 6 130 40" fill="none" stroke="${O}" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M126 34l4 6l-7 1" fill="none" stroke="${O}" stroke-width="1.4"/>
   ${bar(8,52,48,S,1)}${bar(58,52,52,D,1,1)}<circle cx="124" cy="52" r="9" fill="#fff" stroke="${G}" stroke-width="3"/><circle cx="124" cy="52" r="3" fill="${G}"/>
   <text x="30" y="72" text-anchor="middle" font-size="9" font-weight="700" fill="${K}" opacity=".7">II</text><text x="84" y="72" text-anchor="middle" font-size="9" font-weight="700" fill="${K}" opacity=".7">V7</text><text x="124" y="74" text-anchor="middle" font-size="9" font-weight="700" fill="${K}" opacity=".7">I</text>`,
  /* Statistiche: barre del repertorio, una evidenziata */
  `<path d="M10 70h140" stroke="${L}" stroke-width="1.5"/>${[[16,40,O],[36,54,O],[56,30,D],[76,46,O],[96,22,O],[116,34,O],[136,14,O]].map(([x,h,c],i)=>`<rect x="${x}" y="${68-h}" width="12" height="${h}" rx="2" fill="${c}" opacity="${c==D?1:.45}"/>`).join('')}
   <rect x="44" y="6" width="38" height="16" rx="5" fill="${K}"/><text x="63" y="17.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">38%</text><path d="M60 22l3 4l3 -4" fill="${K}"/>`,
  /* Sentieri: da un accordo partono più strade, il brano ne prende una */
  `<circle cx="12" cy="41" r="5" fill="${K}"/>${[[ -26,.35,1],[-12,.5,1.4],[12,.4,1.2],[26,.3,1]].map(([d,o,w])=>`<path d="M17 41 C50 41 52 ${41+d} 80 ${41+d} S120 ${41+d*1.4} 150 ${41+d*1.4}" fill="none" stroke="${O}" stroke-width="${w}" opacity="${o}"/>`).join('')}
   <path d="M17 41 C50 41 52 41 80 41 S118 22 150 26" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="41" r="3.5" fill="${D}"/><circle cx="150" cy="26" r="4" fill="${D}"/>`];
  return `<svg class="nsh-pic" viewBox="0 0 160 82" width="160" height="82" role="img" aria-hidden="true" font-family="Inter,system-ui,sans-serif">${ic[n]||''}</svg>`}

/* Laura 23/12: sui quattro percorsi le icone che l'app aveva già (barra di navigazione, vecchia home, schede del brano) */
const NSPIC={brani:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><ellipse cx="9" cy="19.8" rx="4" ry="2.7" transform="rotate(-22 9 19.8)" stroke="none"/><ellipse cx="9" cy="13.9" rx="4" ry="2.7" transform="rotate(-22 9 13.9)" stroke="none"/><ellipse cx="9" cy="8" rx="4" ry="2.7" transform="rotate(-22 9 8)" stroke="none"/><path d="M12.7 19V1.5" fill="none"/></svg>',
 learn:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 2.4-1.3 3.4-2.4 4.4-1 .9-1.6 1.6-1.6 3.1a3 3 0 0 1-5.6 1.5"/><path d="M9.3 9.2a2.7 2.7 0 0 1 5.4 0c0 1.2-.8 1.7-1.5 2.2"/></svg>',
 segui:'<svg viewBox="0 0 34 24" width="30" height="21"><rect x="1" y="3" width="32" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="17" y="17" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="13" fill="currentColor">?</text></svg>',
 trascrivi:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h9" stroke-opacity=".5"/><path d="M15.5 3.5l4 4L9 18l-5 1 1-5z"/><path d="M13.5 5.5l4 4"/></svg>'};
function nsPathIcons(){document.querySelectorAll('.nsh-paths .nsh-p[data-nshp]').forEach(a=>{const k=a.dataset.nshp,s=a.querySelector('.nsh-ic');if(s&&NSPIC[k]&&!s.dataset.svg){s.dataset.svg=1;s.innerHTML=NSPIC[k]}})}
{const _rh15=renderHome;renderHome=function(){const r=_rh15.apply(this,arguments);try{document.querySelectorAll('.nsh-pr .nsh-pi').forEach((p,n)=>{if(p.querySelector('.nsh-pic'))return;p.insertAdjacentHTML('afterbegin',nsPrinIc(n))});nsPathIcons()}catch(e){console.warn(e)}return r}}
{const st=document.createElement('style');st.textContent='.nsh-pi .nsh-pic{display:block;width:100%;max-width:180px;height:auto;margin:0 0 10px;padding:10px;box-sizing:content-box;background:var(--paper,#fff);border:1px solid var(--line,#e3e0d8);border-radius:12px}';document.head.appendChild(st)}
/* === Tappa 16 (23/12, Laura): piccolo circolo delle quinte accanto al titolo della cadenza nel Catalogo,
   con scritte solo le tonalità toccate (casa e meta) e una freccia dalla casa alla meta === */
function nsCadC5(inc){const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const pc=n=>{const m=n.match(/^([A-G])([#b]?)/);return m?(PC[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+12)%12:null};
  const minorHome=/La minore|A minor/.test(inc),parts=inc.split('→'),last=(parts[parts.length-1]||'').trim(),tm=last.match(/^([A-G][#b]?)(.*)$/);if(!tm)return '';
  const tq=tm[2],tmin=/^(m(?!aj)|ø|o|-)/.test(tq),tp=pc(tm[1]);const home={p:minorHome?9:0,m:minorHome,n:minorHome?'Am':'C'},tg={p:tp,m:tmin,n:tm[1]+(tmin?'m':'')};
  const pos=k=>{const i=((k.m?(k.p+3):k.p)*7)%12,a=-Math.PI/2+i*Math.PI/6,r=k.m?30:46;return[60+r*Math.cos(a),60+r*Math.sin(a)]};
  let g='<circle cx="60" cy="60" r="46" fill="none" stroke="var(--line,#e3e0d8)" stroke-width="1"/><circle cx="60" cy="60" r="30" fill="none" stroke="var(--line,#e3e0d8)" stroke-width="1"/>';
  for(let i=0;i<12;i++){const a=-Math.PI/2+i*Math.PI/6;[46,30].forEach(r=>g+=`<circle cx="${(60+r*Math.cos(a)).toFixed(1)}" cy="${(60+r*Math.sin(a)).toFixed(1)}" r="1.6" fill="#c9c5bb"/>`)}
  const same=tg.p==home.p&&tg.m==home.m,[hx,hy]=pos(home),[tx,ty]=pos(tg);
  if(!same){const dx=tx-hx,dy=ty-hy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,mx=(hx+tx)/2,my=(hy+ty)/2,cx=mx+(60-mx)*.35,cy=my+(60-my)*.35,ex=tx-ux*9,ey=ty-uy*9;
    g+=`<path d="M${(hx+ux*9).toFixed(1)} ${(hy+uy*9).toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#b3261e" stroke-width="1.8" marker-end="url(#nsc5a)"/>`}
  const lab=(k,col,fill)=>{const[x,y]=pos(k),w=k.n.length*6.4+8;return `<rect x="${(x-w/2).toFixed(1)}" y="${(y-8).toFixed(1)}" width="${w.toFixed(1)}" height="16" rx="8" fill="${fill}" stroke="${col}" stroke-width="1.6"/><text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${fill=='#fff'?col:'#fff'}">${esc(k.n)}</text>`};
  g+=lab(home,'var(--ink,#1b1e22)','#fff');if(!same)g+=lab(tg,'#2f7d5b','#2f7d5b');
  return `<svg class="nsc5" viewBox="-8 -8 136 136" width="136" height="136" role="img" aria-label="${esc(home.n+(same?'':' → '+tg.n))}" font-family="Inter,system-ui,sans-serif"><defs><marker id="nsc5a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#b3261e"/></marker></defs>${g}</svg>`}
function nsCadC5Put(){const fh=document.querySelector('#e-a .fhead');if(!fh)return;const inc=fh.querySelector('.inc');let w=fh.querySelector('.nsc5w');
  if(!inc){if(w)w.remove();return}const h=nsCadC5(inc.textContent);if(!w){w=document.createElement('div');w.className='nsc5w';fh.prepend(w)}if(w.dataset.k!=inc.textContent){w.dataset.k=inc.textContent;w.innerHTML=h}}
{const _cs=nsCatSel;nsCatSel=function(){const r=_cs.apply(this,arguments);try{nsCadC5Put()}catch(e){console.warn(e)}return r}}
{const st=document.createElement('style');st.textContent='#e-a .fhead .nsc5w{float:right;margin:-6px 0 6px 12px}#e-a .fhead::after{content:"";display:block;clear:both}@media(max-width:600px){#e-a .fhead .nsc5w svg{width:96px;height:96px}}';document.head.appendChild(st)}
/* Laura 23/12: in Brani, accanto alla stella, un circolo delle quinte minuscolo (solo grafica, senza nomi):
   puntino pieno = tonalità toccata dal brano (tonalità locali delle sue cadenze), cerchio scuro = casa, sempre in alto (do mobile) */
const NSKEYS={};function nsTuneKeys(i){if(NSKEYS[i])return NSKEYS[i];if(!SONGS||!SONGS[i])return null;const t=T[i];let ks=[];
  try{const X=tkInfer(SONGS[i],t[4],t[3]),seen={};X.ev.forEach(e=>{const K=e.K;if(!K)return;const id=K.p+K.m;if(!seen[id]){seen[id]=1;ks.push(K)}})}catch(e){}
  return NSKEYS[i]=ks}
function nsC5Mini(i,sz){const t=T[i];if(!t)return '';const hm=t[4]=='m',rm=hm?3:0,c=sz/2,Ro=c-4.5,Ri=Ro*.6;
  const pos=K=>{const m=K.m=='m',k=(((m?K.p+3:K.p)-rm)*7%12+12)%12,a=-Math.PI/2+k*Math.PI/6,r=m?Ri:Ro;return[c+r*Math.cos(a),c+r*Math.sin(a)]};
  let g=`<circle cx="${c}" cy="${c}" r="${Ro}" fill="none" stroke="currentColor" stroke-opacity=".18"/><circle cx="${c}" cy="${c}" r="${Ri.toFixed(2)}" fill="none" stroke="currentColor" stroke-opacity=".18"/>`;
  const ks=nsTuneKeys(i);if(ks)ks.filter(K=>!(K.p==0&&(K.m=='m')==hm)).forEach(K=>{const[x,y]=pos(K);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#b3261e"/>`});
  const[hx,hy]=pos({p:0,m:hm?'m':'M'});g+=`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4" fill="var(--ink,#1b1e22)"/>`;
  return `<svg class="nsc5m" data-nsc5="${i}" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true">${g}</svg>`}
function nsC5Fill(){document.querySelectorAll('svg.nsc5m[data-nsc5]').forEach(e=>{const i=+e.dataset.nsc5;if(e.dataset.ok)return;e.outerHTML=nsC5Mini(i,+e.getAttribute('width')).replace('<svg ','<svg data-ok="1" ')})}
{const _nc=nsCard;nsCard=function(i){let h=_nc.apply(this,arguments);try{const k=h.indexOf('</svg>');if(k>0)h=h.slice(0,k+6)+nsC5Mini(i,44)+h.slice(k+6);if(!SONGS)setTimeout(()=>nsSongsThen(nsC5Fill),0)}catch(e){}return h}}
{const st=document.createElement('style');st.textContent='.nstc .nsc5m{flex:none;color:var(--ink,#1b1e22);margin-left:-2px}';document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent='.chip.nsv0{opacity:.45;cursor:default;background:transparent;border-style:dashed}';document.head.appendChild(st)}
/* === Tappa 17 (23/12 sera, Laura): correzioni dopo l'analisi delle incongruenze === */
function nsTW(n){n=+String(n).replace(/\D/g,'');return n==1?(LANG=='it'?'brano':'tune'):tr('tunesWord')}
/* cadenze in 3 gradi di difficoltà (1–2 → 1°, 3 → 2°, 4–5 → 3°); i pallini restano solo ai brani */
function nsCadG(lv){return lv<=2?1:lv==3?2:3}
function nsCadGS(lv){const g=nsCadG(lv);return LANG=='it'?g+'° grado':'grade '+g}
function nsCadGT(lv){const g=nsCadG(lv);return LANG=='it'?g+'° grado di difficoltà':'Difficulty grade '+g}
{const st=document.createElement('style');st.textContent='.nscg{font-size:11.5px;color:var(--mute,#777);white-space:nowrap}.nscgr{font:600 12.5px Inter,sans-serif;min-width:64px;background:none;border:0;color:var(--mute,#666);text-align:left;padding:0 6px 0 0}.hmc .nshmd{display:block;font-size:10.5px;font-weight:400;opacity:.75;margin-top:1px;line-height:1.2}';document.head.appendChild(st)}
function nsFamPI(r){const c=CATBY[catOf(r)];return !!(c&&(c.fam=='i'||c.fam=='p'))}
/* --- A2: la scheda della cadenza dentro il Catalogo (una pagina sola) --- */
function nsCatRes(c){if(c.fam=='p'||c.fam=='i')return'';const n=c.ids.length,r=c.ids.filter(i=>R[i].o=='risolta').length;return LANG=='it'?` Risolve il ${Math.round(r/n*100)}% delle volte.`:` Resolves ${Math.round(r/n*100)}% of the time.`}
function nsCatMore(c){const it=LANG=='it',n=c.ids.length,cnt={};c.ids.forEach(i=>{const o=R[i].o;cnt[o]=(cnt[o]||0)+1});const keys=Object.keys(OUTCOL).filter(k=>cnt[k]),outN=tr('out')||{};
  const withII=c.fam=='V'?c.ids.filter(i=>R[i].l.split('|').includes('II')).length:-1,canTrain=mapCats().some(x=>x.id==c.id);
  return `<div class="nscatm"><details class="nsmore"><summary>${it?'Altri dati':'More data'}</summary><p class="note">${c.fam=='p'?'':`${it?'Nome':'Name'}: ${esc(humName(c))} · `}${it?'volte in tutto':'occurrences'}: ${fmt(n)}${withII>=0?` · ${it?'preceduta dal II':'with its II'}: ${Math.round(withII/n*100)}%${withII?` (${['m','h'].map(q=>`${q=='m'?'IIm7':'IIm7(b5)'} ${Math.round(c.ids.filter(i=>iiQ(R[i])==q).length/n*100)}%`).join(', ')})`:''}`:''}</p>
   ${keys.length>1?`<p class="note" style="margin:10px 0 0">${it?'Come prosegue':'What happens next'}</p><div class="nsob">${keys.map(k=>`<i style="width:${(cnt[k]/n*100).toFixed(2)}%;background:${OUTCOL[k]}" title="${esc((outN[k]||k)+': '+Math.round(cnt[k]/n*100)+'%')}"></i>`).join('')}</div><div class="olegend">${keys.map(k=>`<span><i style="background:${OUTCOL[k]}"></i>${esc(outN[k]||k)} ${Math.round(cnt[k]/n*100)}%</span>`).join('')}</div>`:''}
   <p class="note" style="margin:8px 0 0"><a href="#stats">${it?'Statistiche del repertorio':'Repertoire statistics'}</a></p></details>
   ${canTrain?`<button type="button" class="nstr1" data-nstr1="${esc(c.id)}">${it?'Allenati su questa cadenza':'Train on this cadence'}</button>`:''}</div>`}
function nsTrainSel(ids){FR.sel=new Set(ids);store.set('jc-fsel',[...FR.sel].join(','));FR.page=0;CO.mode='free';store.set('jc-lmode','free');location.hash='learn'}
function nsCat5(c,root){const box=root.querySelector('.nsx5');if(!box)return;
  if(root.offsetParent&&location.hash!='#cadenza-'+encodeURIComponent(c.id)&&/^#(cadences|cadenza-)/.test(location.hash||'#cadences'))history.replaceState(null,'','#cadenza-'+encodeURIComponent(c.id));
  if(box.dataset.cat==c.id)return;box.dataset.cat=c.id;const it=LANG=='it';NS.cad=c.id;if(NS.from!=null&&NS.fromCat!=c.id&&NS.fromCat)NS.from=null;NS.fromCat=c.id;
  box.innerHTML=`<div class="panel nscad"><h3><span class="nsd5">${it?'Ascoltala nei brani':'Hear it in tunes'}</span> <button class="q" type="button" data-ns5q="1" aria-label="?">?</button></h3><p class="note" style="margin:-4px 0 6px">${it?'Un brano per livello di difficoltà, prima gli esempi in cui la cadenza risolve.':'One tune per difficulty level, resolved examples first.'}</p><div id="ns-exl"><p class="note">${it?'Carico gli esempi…':'Loading examples…'}</p></div></div>`;
  loadSongs().then(()=>{if(NS.cad==c.id&&box.dataset.cat==c.id)nsExFill()}).catch(e=>console.error(e));
  if(!box.dataset.h){box.dataset.h=1;box.addEventListener('click',e=>{const px=e.target.closest('[data-nsex]');if(px){nsExPlay(+px.dataset.nsex);return}
    if(e.target.closest('[data-ns5q]'))openModal(it?'Come sono scelti i brani':'How the tunes are chosen',it?'<p>Un brano per ogni livello di difficoltà: brani noti dove questa cadenza torna spesso. Prima quelli in cui la cadenza è completa e risolve; due brani con la stessa armonia non compaiono insieme. Se arrivi da un brano, quello viene per primo.</p><p>▶ parte dall’inizio della sezione e si ferma all’arrivo. Le caselle sono le battute della sezione: sono scritti solo gli accordi della cadenza.</p>':'<p>One tune per difficulty level: well-known tunes where this cadence comes back often. Complete, resolved examples come first; two tunes with the same harmony never appear together. If you came from a tune, it comes first.</p><p>▶ starts at the beginning of the section and stops on the arrival.</p>')})}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nstr1],#ns-trsel');if(!b)return;e.preventDefault();
  if(b.dataset.nstr1){nsTrainSel([b.dataset.nstr1]);return}
  const ok=new Set(mapCats().map(c=>c.id)),ids=[...new Set(view.filter(i=>R[i].k=='c'||nsFamPI(R[i])).map(i=>catOf(R[i])))].filter(id=>ok.has(id));nsTrainSel(ids)});
/* --- D3: il Catalogo è dentro Allena (gruppo Cadenze: Corso guidato | Scelta libera | Catalogo) --- */
function nsCadGroup(on){const it=LANG=='it',b=(k,l)=>`<button type="button" data-nsgo="${k}" class="${k==on?'on':''}" aria-pressed="${k==on}">${l}</button>`;
  return `<div class="qgrp nsqg"><div><small>${it?'Cadenze':'Cadences'}</small><span class="seg">${b('guided',esc(tr('mGuided')))}${b('cat',it?'Tutte le cadenze':'All cadences')}</span></div><div class="qmem"><small>${it?'Memoria':'Memory'}</small><span class="seg">${b('brano',it?'Qual è il brano?':'Name the tune')}</span></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nsgo]');if(!b)return;const k=b.dataset.nsgo;if(k=='cat'){location.hash='cadences';return}
  CO.mode=k;store.set('jc-lmode',k);if(location.hash=='#learn')renderLearn();else location.hash='learn'});
(function(){const v=$('v-cad');if(v&&!v.querySelector('.nslabrow'))v.insertAdjacentHTML('afterbegin',nsLabRow('learn')+nsCadGroup('cat'));
  const m=$('l-mode');if(m&&!$('nsl-cat')){const x=document.createElement('button');x.type='button';x.id='nsl-cat';x.dataset.nsgo='cat';x.textContent=LANG=='it'?'Tutte le cadenze':'All cadences';m.after(x);x.className='nslcat'}})();
/* --- A3: un solo elenco di brani; i filtri stanno in Brani --- */
NS.bf=NS.bf||{rep:'all',fav:0,sty:'',met:0,open:0};
function nsBOk(i){const f=NS.bf;if(NS.bcad){const Q=nsCadCount(NS.bcad);if(Q&&!Q.n[i])return false}
  if(f.rep!='all'&&(f.rep=='nf'?!NF(i):REP(i)!=f.rep))return false;if(f.fav&&rateOf(i)!=f.fav)return false;if(f.sty&&NSFAM[T[i][2]]!=f.sty)return false;if(f.met&&SONGS&&!(SONGS[i]&&SONGS[i].bpb==f.met))return false;return true}
function nsBNone(){return `<div class="empty">${LANG=='it'?'Nessun brano con questi filtri.':'No tunes match these filters.'} <button class="linkb" type="button" data-nsbz="1">${LANG=='it'?'Togli i filtri':'Clear filters'}</button></div>`}
function nsBFilt(){const it=LANG=='it',f=NS.bf,ch=(on,at,l,dis)=>`<button type="button" class="chip${on?' on':''}" ${at} aria-pressed="${!!on}"${dis?' disabled':''}>${l}</button>`;
  const nR=k=>T.filter((t,i)=>k=='all'||(k=='nf'?NF(i):REP(i)==k)).length,nUp=T.filter((t,i)=>rateOf(i)>0).length;
  const reps=[['all',tr('repAll')],['jazz','Jazz'],['pop',tr('repPop')],['ita',tr('repIta')],['cls',tr('repCls')],['nf',tr('repNF')]].filter(([k])=>k=='all'||nR(k));
  const F=NSFAMN(),sts=new Set(T.map(t=>NSFAM[t[2]])),mets=SONGS?[...new Set(SONGS.filter(Boolean).map(s=>s.bpb))].sort((a,b)=>a-b):[];
  const nAct=(f.rep!='all')+(!!f.sty)+(!!f.met);let cb='';
  if(NS.bcad){const c=CATBY[NS.bcad];if(c)cb=`<div class="nsbcad">${it?'Brani con':'Tunes with'} <a href="#cadenza-${encodeURIComponent(NS.bcad)}"><b>${esc(c.fam=='p'?humName(c):catName(c))}</b></a> <span class="note">${esc(catInC(c))} · ${it?'prima quelli dove compare più spesso':'most frequent first'}</span> <button type="button" class="nsx" data-nsbx="1" aria-label="${it?'Togli il filtro':'Remove the filter'}">✕</button></div>`}
  return `${cb}<div class="nsbf">${ch(f.fav==1,'data-nsbfav="1"','★ '+esc(tr('favs'))+` <span class="note">${nUp}</span>`)}<button type="button" class="chip${f.open||nAct?' on':''}" data-nsbopen="1" aria-expanded="${!!f.open}">${it?'Filtri':'Filters'}${nAct?' · '+nAct:''} ▾</button><a class="chip" href="#tunes" data-nsbmy="1">${esc(tr('repMy'))}</a></div>
  ${f.open?`<div class="nsbfx"><div class="libfh">${it?'Genere':'Genre'}</div><div class="chips">${reps.map(([k,l])=>ch(f.rep==k,`data-nsbrep="${k}"`,esc(l)+` <span class="note">${fmt(nR(k))}</span>`)).join('')}</div>
   <div class="libfh">${it?'Stile':'Style'}</div><div class="chips">${Object.keys(F).filter(k=>sts.has(k)).map(k=>ch(f.sty==k,`data-nsbsty="${k}"`,esc(F[k]))).join('')}</div>
   ${mets.length>1?`<div class="libfh">${it?'Metro':'Metre'}</div><div class="chips">${mets.map(m=>ch(f.met==m,`data-nsbmet="${m}"`,m+'/4')).join('')}</div>`:SONGS?'':`<p class="note">${it?'Carico il metro dei brani…':'Loading metres…'}</p>`}
   ${nAct?`<p><button class="linkb" type="button" data-nsbz="1">${it?'Togli i filtri':'Clear filters'}</button></p>`:''}</div>`:''}`}
{const _rb=renderBrani;renderBrani=function(){const r=_rb.apply(this,arguments);const v=$('v-brani');
  if(NS.bcad){const Q=nsCadCount(NS.bcad);if(Q)v.querySelectorAll('.nstc[data-nstune]').forEach(b=>{const n=Q.n[+b.dataset.nstune];const s=b.querySelector('span');if(n&&s&&!s.querySelector('.nsxn'))s.insertAdjacentHTML('beforeend',`<em class="nsxn">×${n}</em>`)})}
  if(NS.bf.open&&!SONGS)nsSongsThen(()=>{if(!$('v-brani').hidden)renderBrani()});return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#v-brani [data-nsbfav],#v-brani [data-nsbopen],#v-brani [data-nsbrep],#v-brani [data-nsbsty],#v-brani [data-nsbmet],#v-brani [data-nsbz],#v-brani [data-nsbx],#v-brani [data-nsbmy]');if(!t)return;const f=NS.bf,d=t.dataset;
  if(d.nsbmy){TL.rep='my';TL.q='';TL.lv=0;return}e.preventDefault();
  if(d.nsbfav)f.fav=f.fav?0:1;else if(d.nsbopen)f.open=f.open?0:1;else if(d.nsbrep)f.rep=d.nsbrep;else if(d.nsbsty)f.sty=f.sty==d.nsbsty?'':d.nsbsty;else if(d.nsbmet){const m=+d.nsbmet;f.met=f.met==m?0:m}else if(d.nsbz){f.rep='all';f.fav=0;f.sty='';f.met=0}else if(d.nsbx)NS.bcad='';
  const y=scrollY;renderBrani();scrollTo(0,y)},true);
/* #tunes senza brano, ricerca o "I miei giri" → Brani; #brani-con-X → Brani filtrato per la cadenza */
{const _r=route;window.removeEventListener('hashchange',_r);
 route=function(){const h=location.hash.slice(1),m=h.match(/^brani-con-(.+)$/);
  if(m){NS.bcad=decodeURIComponent(m[1]);NS.bf.rep='all';NS.bf.fav=0;NS.bf.sty='';NS.bf.met=0;history.replaceState(null,'','#brani')}
  else if(h=='tunes'&&!TL.q&&!TL.lv&&TL.rep!='my'){NS.bcad='';history.replaceState(null,'','#brani')}
  else if(h!='brani')NS.bcad='';
  const r=_r.apply(this,arguments);try{nsCrumbs()}catch(e){console.error(e)}return r};
 window.addEventListener('hashchange',route)}
/* --- D2: percorso cliccabile (breadcrumb) in cima alle pagine interne --- */
function nsCrumbs(){const it=LANG=='it',v=document.body.dataset.view||'',h=location.hash.slice(1);let el=$('nscrumb');
  if(!el){el=document.createElement('nav');el.id='nscrumb';el.setAttribute('aria-label',it?'Dove sei':'You are here');const main=document.querySelector('main');main.insertBefore(el,main.firstChild)}
  const H=['#home','Home'],B=['#brani',it?'Brani':'Tunes'],LB=['#lab',it?'Laboratorio':'Lab'],TU_=['#tu',it?'Tu':'You'],AL=['#learn',it?'Allena':'Train'];let P=null;
  if(v=='learn')P=CO.mode=='brano'?[H,B,[null,it?'Qual è il brano?':'Name the tune']]:[H,[null,it?'Cadenze':'Cadences']];
  else if(v=='cad')P=[H,['#learn',it?'Cadenze':'Cadences'],[null,it?'Tutte le cadenze':'All cadences']];
  else if(v=='compose')P=[H,[null,it?'Componi':'Compose']];
  else if(v=='labpick')P=[H,B,[null,NS.pick=='trascrivi'?(it?'Trascrivi':'Transcribe'):(it?'Trova gli accordi':'Find the chords')]];
  else if(v=='stats')P=[H,[null,it?'Statistiche del repertorio':'Repertoire statistics']];
  else if(v=='guide')P=[H,TU_,[null,it?'Guida':'Guide']];
  else if(v=='diario')P=[H,TU_,[null,it?'Classe e diario':'Class and journal']];
  else if(v=='tunes'){const CP=['#compose',it?'Componi':'Compose'];if(TU.my)P=[H,CP,[null,tr('repMy')]];else if(TL.rep=='my'&&!(TU.i>=0&&T[TU.i]))P=[H,CP,[null,tr('repMy')]];else if(TU.i>=0&&T[TU.i])P=[H,B,[null,T[TU.i][0]]];else P=[H,B,[null,TL.q?(it?'Risultati della ricerca':'Search results'):TL.rep=='my'?tr('repMy'):(it?'Elenco':'List')]]}
  el.hidden=!P;if(!P){el.innerHTML='';return}
  el.innerHTML=P.map(([u,l],k)=>u?`<a href="${u}"${k==P.length-2?' class="up"':''}>${esc(l)}</a>`:`<span aria-current="page">${esc(l)}</span>`).join('<i aria-hidden="true">›</i>')}
{const st=document.createElement('style');st.textContent=`#nscrumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13px;color:var(--mute,#777);margin:0 0 12px}#nscrumb a{color:var(--ink,#222);text-decoration:none;border-bottom:1px solid var(--line,#ddd)}#nscrumb a:hover{border-color:currentColor}#nscrumb i{font-style:normal;opacity:.6}#nscrumb span{color:var(--mute,#777)}
@media(max-width:600px){#nscrumb>*{display:none}#nscrumb a.up{display:inline}#nscrumb a.up::before{content:'‹ '}}
.nscatm{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 14px;margin:2px 0 10px}.nscatm details{flex:1 1 260px}.nscatm .nstr1{flex:none}
.nsx5{margin-top:14px}.nsx5 h3{display:flex;align-items:center;gap:8px}
.nsqg{margin-bottom:14px}#nsl-cat{margin-left:6px;border:1px solid var(--line);background:var(--paper);border-radius:8px;padding:8px 14px;font:inherit;cursor:pointer}
.nsbf{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.nsbfx{border:1px solid var(--line);border-radius:10px;padding:8px 12px 10px;margin:6px 0 10px;background:var(--paper)}.nsbcad{margin:12px 0 4px;font-size:14px}.nsbcad .nsx{border:0;background:none;cursor:pointer;font-size:14px;margin-left:4px}
.nstc .nsxn{display:block;font-style:normal;font-size:11px;color:var(--red,#c33);font-weight:600}`;document.head.appendChild(st)}
/* Laura 23/12 20:06: in "Qual è il brano?" la griglia degli accordi alla stessa scala della striscia del brano (148 px per battuta) */
{const st=document.createElement('style');st.textContent='.qstrip .qlg{width:min(100%,610px);height:auto}#nsl-cat{font-size:14px;padding:8px 14px}';document.head.appendChild(st)}
/* --- Lista unica (Laura 23/12 20:10): si sceglie il brano, poi come studiarlo --- */
function nsActSync(){const a=document.querySelector('[data-nsact="an"]'),g=document.querySelector('[data-nsact="gt"]'),an=$('tp-an'),v=document.querySelector('#t-body .tabs [data-v="voices"]');
  if(a&&an)a.classList.toggle('on',an.classList.contains('on'));if(g&&v)g.classList.toggle('on',v.getAttribute('aria-pressed')=='true'||v.classList.contains('on'))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nsact]');if(!b)return;const k=b.dataset.nsact;
  if(k=='an'){const x=$('tp-an');if(x)x.click()}else if(k=='gt'){const x=document.querySelector('#t-body .tabs [data-v="voices"]');if(x)x.click()}
  else if(k=='seg'){const x=$('tp-gs');if(x){if(!x.classList.contains('on'))x.click();setTimeout(()=>{const y=$('tp-gs');if(y)y.scrollIntoView({block:'center',behavior:'smooth'})},120)}}
  setTimeout(nsActSync,80);setTimeout(nsActSync,400)});
{const _rt=renderTune;renderTune=async function(){const r=await _rt.apply(this,arguments);setTimeout(nsActSync,60);const a=NS.aft;if(a&&a.t==TU.i){NS.aft=null;setTimeout(()=>{const b=a.m=='segui'?document.querySelector('[data-nsact="seg"]'):$('ns-trasc');if(b)b.click()},200)}return r}}
{const st=document.createElement('style');st.textContent='.nstpa.nsact button.on{background:var(--ink);color:var(--paper,#fff)}.nstpa.nsact button.on small{color:inherit;opacity:.8}.nsbpick{display:flex;align-items:center;gap:10px;margin:10px 0 6px;padding:10px 14px;border-radius:10px;background:#fdf3e7;border:1px solid #f0d2a8;font-size:14px}.nsbpick button{margin-left:auto;border:0;background:none;cursor:pointer;font-size:15px}';document.head.appendChild(st)}
/* Laboratorio › Segui il brano / Trascrivi: niente lista propria, si apre Brani con l'azione pronta */
{const _r2=route;window.removeEventListener('hashchange',_r2);
 route=function(){const h=location.hash.slice(1),m=h.match(/^lab-(segui|trascrivi)$/);if(m){NS.bpick=m[1];history.replaceState(null,'','#brani')}else if(h!='brani')NS.bpick=NS.bpick&&/^tune-/.test(h)?NS.bpick:'';
  const r=_r2.apply(this,arguments);if(NS.bpick&&!/^tune-/.test(location.hash.slice(1))){const tl=nsTabFix();}return r};
 window.addEventListener('hashchange',route)}
function nsTabFix(){const it=LANG=='it';
  const c=$('nscrumb');if(c){c.hidden=false;c.innerHTML=`<a href="#home">Home</a><i aria-hidden="true">›</i><a href="#brani" class="up">${it?'Brani':'Tunes'}</a><i aria-hidden="true">›</i><span aria-current="page">${NS.bpick=='trascrivi'?(it?'Trascrivi':'Transcribe'):(it?'Trova gli accordi':'Find the chords')}</span>`}}
{const _rb2=renderBrani;renderBrani=function(){const r=_rb2.apply(this,arguments);if(!NS.bpick)return r;const it=LANG=='it',v=$('v-brani'),h=v.querySelector('.nsh');
  if(h)h.insertAdjacentHTML('afterend',`<div class="nsbpick"><span>${NS.bpick=='trascrivi'?(it?'<b>Trascrivi</b>: scegli il brano da trascrivere a orecchio.':'<b>Transcribe</b>: choose the tune to transcribe by ear.'):(it?'<b>Trova gli accordi</b>: scegli il brano. Si apre con le pause pronte.':'<b>Find the chords</b>: choose the tune.')}</span><button type="button" data-nsbpx="1" aria-label="${it?'Annulla':'Cancel'}">✕</button></div>`);return r}}
document.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('[data-nsbpx]')){NS.bpick='';renderBrani();nsCrumbs();nsNav('brani');return}
  const t=e.target.closest('#v-brani [data-nstune]');if(t&&NS.bpick){NS.aft={t:+t.dataset.nstune,m:NS.bpick};NS.bpick=''}},true);
{const st=document.createElement('style');st.textContent='.nsbf a.chip{text-decoration:none;color:inherit}';document.head.appendChild(st)}

/* --- Nuova barra (Laura 23/12 20:29): Brani · Allena · Statistiche · Componi (+ Tu); Laboratorio tolto --- */
(function(){const it=LANG=='it',nav=document.querySelector('nav.levels'),tu=$('nav-tu');if(!nav)return;const lab=$('nav-lab');if(lab)lab.hidden=true;
  [['allena','learn','◎',it?'Cadenze':'Cadences'],['stat2','stats','▥',it?'Statistiche':'Statistics'],['comp2','compose','✎',it?'Componi':'Compose']].forEach(([k,h,ic,l])=>{if($('nav-'+k))return;
    const b=document.createElement('button');b.className='lvl nsnav';b.id='nav-'+k;b.innerHTML=`<span class="nvi" aria-hidden="true">${ic}</span><span>${l}</span>`;b.onclick=()=>{location.hash=h};nav.insertBefore(b,tu||null)});
  const st=document.createElement('style');st.textContent='#nav-lab,.nslabrow{display:none!important}';document.head.appendChild(st)})();
nsNav=function(v){const ks=['brani','allena','stat2','comp2','tu'];let tab=v=='home'?'':v=='learn'&&CO.mode=='brano'?'brani':['learn','cad'].includes(v)?'allena':v=='stats'?'stat2':v=='compose'||(v=='tunes'&&(TU.my||(TL.rep=='my'&&!(TU.i>=0))))?'comp2':['tu','guide','diario'].includes(v)?'tu':'brani';
  ks.forEach(k=>{const b=$('nav-'+k);if(b){b.classList.toggle('on',k==tab);b.setAttribute('aria-current',k==tab?'page':'false')}})};
{const _r3=route;window.removeEventListener('hashchange',_r3);
 route=function(){if(location.hash=='#lab')history.replaceState(null,'','#learn');return _r3.apply(this,arguments)};
 window.addEventListener('hashchange',route)}
{const st=document.createElement('style');st.textContent='@media(max-width:1440px){#cls-b .cbl{display:none}.top h1{flex-direction:column;align-items:flex-start;gap:0}.top h1 small{margin:0!important}}@media(max-width:560px){nav.levels .nsnav{padding:6px 9px;font-size:13px}nav.levels .nsnav .nvi{display:none}}@media(max-width:1340px){nav.levels .nsnav{padding-left:10px;padding-right:10px}}';document.head.appendChild(st)}
/* Laura 23/12 20:47: il titolo porta alla landing */
{const b=document.querySelector('.brand');if(b)b.setAttribute('href','#home')}

/* Laura 23/12 23:05: ordine Corso guidato · Tutte le cadenze · Quiz a scelta (il pulsante sta dentro la stessa fila) */
function nsPlaceCat(){const m=$('l-mode');if(!m||!m.firstElementChild)return;let x=$('nsl-cat');if(!x){x=document.createElement('button');x.type='button';x.id='nsl-cat';x.dataset.nsgo='cat';x.textContent=LANG=='it'?'Tutte le cadenze':'All cadences'}
  x.className='';if(x.previousElementSibling!==m.firstElementChild||x.parentNode!==m)m.firstElementChild.after(x)}
{const _rl17=renderLearn;renderLearn=function(){const r=_rl17.apply(this,arguments);try{nsPlaceCat()}catch(e){}return r}}
{const st=document.createElement('style');st.textContent='#l-mode #nsl-cat{margin:0;border-radius:0;font-family:Inter,sans-serif;font-size:14px;padding:0 14px}';document.head.appendChild(st)}
nsPlaceCat();

/* === Laura 24/12 06:48: i quiz solo nel percorso. Niente Quiz a scelta: da una cadenza si va alla sua lezione;
   nel Corso guidato "Cerca una cadenza" e "Ripassa le cadenze sbagliate" === */
const NSLES={};
function nsLessonOf(id){if(NSLES[id])return NSLES[id];let best=null;
  COURSE.forEach((lev,L)=>{const pools=CO.pools[L]||(CO.pools[L]=lessonPools(L));const ls=COURSE[L].filter(([lid])=>pools[lid]&&pools[lid].length);
    ls.forEach(([lid,f],k)=>{let n=0;for(let i=0;i<R.length;i++){const r=R[i];if((r.k=='c'||nsFamPI(r))&&catOf(r)==id){try{if(f(r))n++}catch(e){}}}if(n&&(!best||n>best.n))best={L,k,lid,n}})});
  return NSLES[id]=best}
function nsGoLesson(x,label){if(!x)return false;CO.mode='guided';store.set('jc-lmode','guided');
  const go=()=>{goLevel(x.L);goLesson(x.k);renderLearn();if(label){const t=$('toast');if(t){t.innerHTML=`<b>${esc(lessonTxt(x.lid)[0])}</b><span>${esc((LANG=='it'?'Qui trovi ':'Here you find ')+label)}</span>`;t.hidden=false;clearTimeout(window.__nsT);window.__nsT=setTimeout(()=>{t.hidden=true},2600)}}
    const h=$('l-head');if(h)h.scrollIntoView({block:'start',behavior:'smooth'})};
  if(location.hash!='#learn'){location.hash='learn';setTimeout(go,80)}else go();return true}
function nsGoCad(id){const c=CATBY[id];return nsGoLesson(nsLessonOf(id),c?catName(c):'')}
/* sostituisce l'invio al Quiz a scelta */
nsTrainSel=function(ids){if(!ids.length)return;if(ids.length==1){nsGoCad(ids[0]);return}
  const cnt={};ids.forEach(id=>{const x=nsLessonOf(id);if(x){const k=x.L+':'+x.k;(cnt[k]=cnt[k]||{x,n:0}).n++}});const b=Object.values(cnt).sort((a,b)=>b.n-a.n||a.x.L-b.x.L)[0];if(b)nsGoLesson(b.x,'')};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-allena');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
  const cnt={};(R||[]).forEach(r=>{if(r.t==TU.i&&(r.k=='c'||nsFamPI(r))){const id=catOf(r);cnt[id]=(cnt[id]||0)+1}});
  nsTrainSel(Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,4))},true);
/* nel Corso guidato: cerca una cadenza + ripasso */
function nsGuidedTools(){const g=$('l-guided');if(!g)return;let w=$('ns-gtools');const it=LANG=='it';
  if(!w){w=document.createElement('div');w.id='ns-gtools';g.insertBefore(w,g.firstChild);
    w.addEventListener('change',e=>{if(e.target.id!='ns-gq')return;const v=e.target.value.trim();const o=[...$('ns-gql').options].find(o=>o.value==v);if(o){e.target.value='';nsGoCad(o.dataset.id)}});
    w.addEventListener('click',e=>{if(e.target.closest('#ns-rip'))nsRipasso()})}
  const cs=mapCats();w.innerHTML=`<label class="note" for="ns-gq">${it?'Cerca una cadenza':'Find a cadence'}</label> <input id="ns-gq" list="ns-gql" placeholder="${it?'es. V7/II, plagale, napoletano…':'e.g. V7/II, plagal, Neapolitan…'}" autocomplete="off"><datalist id="ns-gql">${cs.map(c=>`<option data-id="${esc(c.id)}" value="${esc(catName(c)+(humName(c)!=catName(c)?' · '+humName(c):'')+' · '+catInC(c))}"></option>`).join('')}</datalist>
   <button type="button" id="ns-rip" class="ghost">${it?'Ripassa le cadenze sbagliate':'Review the cadences you missed'}</button>`}
function nsRipasso(){const it=LANG=='it',ids=mapCats().filter(c=>{const m=MST[c.id];return m&&m[1]>0&&stOf(c)<3}).map(c=>c.id);
  if(!ids.length){const t=$('toast');if(t){t.innerHTML=`<b>${it?'Niente da ripassare':'Nothing to review'}</b><span>${it?'Fai prima qualche quiz del percorso: qui torneranno le cadenze sbagliate.':'Do some course quizzes first: missed cadences will come back here.'}</span>`;t.hidden=false;clearTimeout(window.__nsT);window.__nsT=setTimeout(()=>{t.hidden=true},3000)}return}
  FR.sel=new Set(ids);store.set('jc-fsel',ids.join('~'));FR.page=0;NS.rip=1;CO.mode='free';stopAll();renderLearn()}
{const _rl18=renderLearn;renderLearn=function(){if(CO.mode=='free'&&!NS.rip){CO.mode='guided';store.set('jc-lmode','guided')}const r=_rl18.apply(this,arguments);
  try{nsGuidedTools();document.body.classList.toggle('nsrip',CO.mode=='free');const f=$('l-free');let bn=$('ns-ripb');
    if(CO.mode=='free'){if(!bn){bn=document.createElement('div');bn.id='ns-ripb';bn.className='nsbpick';f.insertBefore(bn,f.firstChild)}bn.innerHTML=`<span>${LANG=='it'?`<b>Ripasso</b>: ${FR.sel.size} ${FR.sel.size==1?'cadenza sbagliata':'cadenze sbagliate'} nei quiz del percorso.`:`<b>Review</b>: ${FR.sel.size} missed cadences.`}</span><button type="button" data-nsgo="guided" aria-label="${LANG=='it'?'Torna al percorso':'Back to the course'}">✕</button>`}
    else if(bn)bn.remove()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nsgo="guided"],[data-m="guided"]');if(b)NS.rip=0},true);
{const st=document.createElement('style');st.textContent='#l-mode [data-m="free"],#ns-trsel{display:none!important}body.nsrip #l-map{display:none!important}#ns-gtools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px}#ns-gtools input{flex:1 1 260px;max-width:420px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:14px}#ns-gtools .ghost{margin-left:auto}';document.head.appendChild(st)}

/* === Laura 24/12 06:50: "Qual è il brano?" sta in Brani; Allena diventa "Cadenze" === */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nav-allena');if(b&&CO.mode=='brano'){CO.mode='guided';store.set('jc-lmode','guided');if(location.hash=='#learn'){e.stopImmediatePropagation();renderLearn();nsCrumbs();nsNav('learn')}}},true);
{const _r4=route;window.removeEventListener('hashchange',_r4);
 route=function(){if(location.hash=='#quiz-brano'){CO.mode='brano';store.set('jc-lmode','brano');history.replaceState(null,'','#learn')}else if(location.hash=='#learn'&&CO.mode=='brano'&&!NS.qbKeep){}return _r4.apply(this,arguments)};
 window.addEventListener('hashchange',route)}
{const _rl19=renderLearn;renderLearn=function(){const r=_rl19.apply(this,arguments);document.body.classList.toggle('nsqb',CO.mode=='brano');try{nsCrumbs();nsNav('learn')}catch(e){}return r}}
{const _rb3=renderBrani;renderBrani=function(){const r=_rb3.apply(this,arguments);const it=LANG=='it',s=$('ns-srch');
  if(s&&!$('ns-qbc'))s.insertAdjacentHTML('afterend',`<a class="nscard nsqbc" id="ns-qbc" href="#quiz-brano"><b>${it?'Qual è il brano?':'Name the tune'}</b><span>${it?'Mettiti alla prova: ascolta e riconosci.':'Test yourself: listen and recognise.'}</span></a>`);return r}}
{const st=document.createElement('style');st.textContent='body.nsqb #v-learn .qgrp,.qgrp>div:first-child>small,body:not(.nsqb) .qgrp .qmem,body.nsqb #ns-gtools{display:none!important}.qgrp .qmem{border:0}.nsqbc{display:block;margin:12px 0 4px;max-width:672px}';document.head.appendChild(st)}
/* === Laura 24/12 07:00: anteprima leggera dei Sentieri armonici nella landing, sotto la mappa di All The Things You Are.
   Dati calcolati una volta da sentieri/brani.json (1.382 standard, in Do/La minore, accordi ripetuti uniti, 5 tipi):
   dopo G7 Cmaj7 Fmaj7 (166 casi nei brani maggiori, All The Things escluso): Em7 28%, Cmaj7 24%, F#o7 11%, Bm7b5 8% (Fly Me To The Moon…),
   F#m7 0 casi. Dopo Am7: Dm7 34%, D7 34%. Am7 Dm7 G7 Cmaj7 Fmaj7 di fila anche in Fly Me To The Moon e Autumn Leaves (21 brani in tutto). === */
const NSSENT='https://claude.ai/artifact/V8o9oMrvC5XVAWV79nKSAF';
function nsSentPreview(){const it=LANG=='it',Y=128,box=(x,y,t,cl)=>`<g class="${cl}"><rect x="${x-34}" y="${y-15}" width="68" height="30" rx="8"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text></g>`;
  const cur=(x1,y1,x2,y2,w,cl)=>`<path class="${cl}" d="M${x1} ${y1} C${(x1+x2)/2} ${y1}, ${(x1+x2)/2} ${y2}, ${x2} ${y2}" stroke-width="${w}"/>`;
  const X=[60,190,320,450,580],main=['Am7','Dm7','G7','Cmaj7','Fmaj7'];
  let g='';
  g+=cur(X[0]+34,Y,X[1]-34,44,3.2,'alt')+box(X[1],44,'D7','altb')+`<text class="pct" x="${X[1]+42}" y="49">34%</text>`;
  for(let k=0;k<4;k++)g+=`<path class="road" d="M${X[k]+34} ${Y} H${X[k+1]-34}"/>`;
  g+=cur(X[4]+34,Y,746,40,4.2,'alt')+box(780,40,'Em7','altb')+`<text class="pct" x="822" y="45">28%</text>`;
  g+=cur(X[4]+34,Y,746,84,3.8,'alt')+box(780,84,'Cmaj7','altb')+`<text class="pct" x="822" y="89">24%</text>`;
  g+=cur(X[4]+34,Y,746,226,2,'alt fly')+box(780,226,'Bm7b5','altb fly')+`<text class="pct" x="822" y="231">8%</text><text class="who" x="746" y="262">Fly Me To The Moon, Autumn Leaves…</text>`;
  g+=`<path class="road rare" d="M${X[4]+34} ${Y} H746"/>`+box(780,Y,'F#m7','rareb')+`<path class="road rare" d="M814 ${Y} H866"/>`+box(900,Y,'B7','rareb')+`<path class="road rare" d="M934 ${Y} H966"/><text class="who rarew" x="746" y="${Y+34}">${it?'qui nessun altro brano':'no other tune goes here'}</text>`;
  main.forEach((c,k)=>g+=box(X[k],Y,c,'mainb'));
  g+=`<path class="share" d="M${X[0]-40} ${Y+44} H${X[4]+40}"/><text class="who" x="${X[0]-40}" y="${Y+62}">${it?'stessa strada anche in Fly Me To The Moon, Autumn Leaves e altri 19 brani':'same road in Fly Me To The Moon, Autumn Leaves and 19 more tunes'}</text>`;
  return `<section class="nsh-sent"><div class="nsh-senth"><div><p class="nsh-k">${it?'Sentieri armonici':'Harmonic paths'}</p><h3>${it?'Ogni accordo poteva andare altrove':'Every chord could have gone elsewhere'}</h3></div><a class="nsh-sentgo" href="${NSSENT}" target="_blank" rel="noopener">${it?'Esplora i sentieri →':'Explore the paths →'}</a></div>
   <p class="note">${it?'Per cinque accordi All The Things You Are percorre la stessa strada di Fly Me To The Moon e Autumn Leaves. Dopo Fmaj7 i brani del repertorio vanno quasi sempre su Em7 o tornano a Cmaj7; All The Things You Are prende una via che nessun altro sceglie: F♯m7 B7, verso Mi maggiore. Lo spessore delle linee è la frequenza nel repertorio.':'For five chords All The Things You Are walks the same road as Fly Me To The Moon and Autumn Leaves. After Fmaj7 most tunes go to Em7 or back to Cmaj7; All The Things You Are takes a road no other tune takes: F♯m7 B7, towards E major. Line thickness is frequency in the repertoire.'}</p>
   <svg class="nsh-sentsvg" viewBox="0 0 1000 280" role="img" aria-label="${it?'Anteprima dei sentieri armonici di All The Things You Are':'Preview of the harmonic paths of All The Things You Are'}">${g}</svg></section>`}
{const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const d=document.querySelector('#v-home .nsh-demo');if(d&&!document.querySelector('#v-home .nsh-sent'))d.insertAdjacentHTML('afterend',nsSentPreview())}catch(e){console.error(e)}return r}}
{const st=document.createElement('style');st.textContent=`.nsh-sent{margin:18px 0 8px;padding:18px 20px 10px;border:1px solid var(--line);border-radius:16px;background:var(--paper,#fff)}
.nsh-senth{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}.nsh-sent .nsh-k{margin:0;font:600 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}.nsh-sent h3{margin:2px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:20px}
.nsh-sentgo{font-size:15px}.nsh-sent .note{max-width:820px;margin:8px 0 4px}.nsh-sentsvg{width:100%;height:auto;display:block;font-family:Inter,sans-serif}
.nsh-sentsvg rect{fill:#fff;stroke:#cfccc3;stroke-width:1.2}.nsh-sentsvg text{font-size:14px;font-weight:600;fill:#1b1e22}
.nsh-sentsvg .mainb rect{fill:#1b1e22;stroke:#1b1e22}.nsh-sentsvg .mainb text{fill:#fff}
.nsh-sentsvg .rareb rect{fill:#fff;stroke:#c8291f;stroke-width:2.4}.nsh-sentsvg .rareb text{fill:#c8291f}
.nsh-sentsvg .road{stroke:#1b1e22;stroke-width:6;fill:none;stroke-linecap:round}.nsh-sentsvg .road.rare{stroke:#c8291f;stroke-dasharray:2 7;stroke-width:5}
.nsh-sentsvg .alt{stroke:#9b978c;fill:none;stroke-linecap:round}.nsh-sentsvg .alt.fly{stroke:#2f7a5b}.nsh-sentsvg .altb text{font-weight:500;fill:#555}.nsh-sentsvg .altb.fly rect{stroke:#2f7a5b}
.nsh-sentsvg .pct{font-size:13px;font-weight:600;fill:#77736a}.nsh-sentsvg .who{font-size:12px;font-weight:500;fill:#77736a}.nsh-sentsvg .rarew{fill:#c8291f}
.nsh-sentsvg .share{stroke:#2f7a5b;stroke-width:2;fill:none;stroke-dasharray:1 5;stroke-linecap:round}`;document.head.appendChild(st)}
/* Laura 24/12 07:04: niente 'Allenati su queste cadenze' nella pagina del brano: si passa dai chip delle cadenze */
{const st=document.createElement('style');st.textContent='#ns-allena{display:none!important}';document.head.appendChild(st)}
/* === Laura 24/12 07:10: circolo piccolo nel brano (pochi nomi, 3 colori), grande nella lente === */
const NSOR='#E07A1F',NSBL='#2F6FCF';
function nsC5Small(S,ton,mo,pos){const cx=100,cy=100,R1=80,R2=50,NR=12,home={pc:ton,mode:mo},sh=shiftFor(ton,mo);
  const dk=k=>({pc:(k.pc+sh+12)%12,mode:k.mode}),name=k=>{const d=dk(k);return k.mode=='m'?KMIN[d.pc]+'m':KMAJ[d.pc]},P=k=>circlePos(dk(k),R1,R2,cx,cy);
  const all=keyEvents(S,ton,mo),keys=new Map([[home.pc+home.mode,home]]);all.forEach(e=>{if(e.res)keys.set(e.key.pc+e.key.mode,e.key)});
  let cur=home,prev=null;all.filter(e=>e.t<=pos+1e-6&&e.res).forEach(e=>{if(!sameKey(cur,e.key)){prev=cur;cur=e.key}});
  let h=`<svg viewBox="0 0 200 200" class="nsc5s" role="img" aria-label="${esc(tr('c5TitleS'))}"><defs><marker id="nsc5a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9z" fill="#555"/></marker></defs><circle cx="${cx}" cy="${cy}" r="${R1}" fill="none" stroke="#000" stroke-opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${R2}" fill="none" stroke="#000" stroke-opacity=".12"/>`;
  for(let i=0;i<12;i++)for(const mode of['M','m']){const pcD=mode=='M'?(i*7)%12:((i*7)%12+9)%12,k={pc:(pcD-sh+12)%12,mode};if(keys.has(k.pc+k.mode))continue;const[x,y]=P(k);h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#000" fill-opacity=".18"/>`}
  if(prev){const[x1,y1]=P(prev),[x2,y2]=P(cur),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;h+=`<path d="M${(x1+ux*(NR+2)).toFixed(1)} ${(y1+uy*(NR+2)).toFixed(1)}L${(x2-ux*(NR+5)).toFixed(1)} ${(y2-uy*(NR+5)).toFixed(1)}" stroke="#555" stroke-width="1.6" marker-end="url(#nsc5a)"/>`}
  keys.forEach(k=>{const[x,y]=P(k),col=k.mode=='m'?NSBL:NSOR,isH=sameKey(k,home),isC=sameKey(k,cur);
    h+=(isC?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+4}" fill="none" stroke="var(--ink,#1b1e22)" stroke-width="2"/>`:'')+
       `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR}" fill="${isH?'#fff':col}" stroke="${col}" stroke-width="${isH?2.4:1}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dominant-baseline="central" text-anchor="middle" style="font:700 ${name(k).length>2?8.5:10}px Inter,sans-serif" fill="${isH?col:'#fff'}">${esc(name(k))}</text>`});
  h+=`<text x="${cx}" y="${cy+5}" text-anchor="middle" style="font:700 17px 'Source Serif 4',Georgia,serif" fill="var(--ink,#1b1e22)">${esc(name(cur))}</text></svg>`;return h}
{const _cs=circleSVG;circleSVG=function(S,ton,mo,pos){const r=_cs.apply(this,arguments);try{r.svg=r.svg.replace(/<g class="c5k([^"]*)">([\s\S]*?)<\/g>/g,(a,c,b)=>{const t=(b.match(/>([^<]*)<\/text>$/)||[])[1]||'';return `<g class="c5k${c} ${/m$/.test(t)?'nsmin':'nsmaj'}${b.includes('class="home"')?' nshome':''}">${b}</g>`})}catch(x){}NS.c5full=r.svg;try{queueMicrotask(()=>{const e=document.getElementById('c5');if(e&&e.closest('.anside'))e.innerHTML=nsC5Small(S,ton,mo,pos)})}catch(x){}return r}}
{const st=document.createElement('style');st.textContent=`
.anlay{grid-template-columns:minmax(0,1fr) 250px}
@media(max-width:1100px){.anlay{grid-template-columns:1fr}}
.anside .c5wrap{max-width:240px;margin:0 auto}.anside .nsc5s{width:100%;height:auto;display:block}
.anside .c5sym{font-size:20px}.anside .c5key{font-size:12.5px}
.c5big .c5k circle{r:25px}.c5big .c5k circle.home{r:31px}.c5big .c5k circle.evr{r:32px}.c5big .c5k text{font-size:19px}.c5big .c5lab{font-size:14px}.c5big .c5c{font-size:30px}.c5big .c5c2{font-size:16px}`;document.head.appendChild(st)}
/* miniature dei brani: stessi colori (tonica = anello, maggiore arancio, minore blu) */
nsC5Mini=function(i,sz){const t=T[i];if(!t)return '';const hm=t[4]=='m',rm=hm?3:0,c=sz/2,Ro=c-4.5,Ri=Ro*.6;
  const pos=K=>{const m=K.m=='m',k=(((m?K.p+3:K.p)-rm)*7%12+12)%12,a=-Math.PI/2+k*Math.PI/6,r=m?Ri:Ro;return[c+r*Math.cos(a),c+r*Math.sin(a)]};
  let g=`<circle cx="${c}" cy="${c}" r="${Ro}" fill="none" stroke="currentColor" stroke-opacity=".18"/><circle cx="${c}" cy="${c}" r="${Ri.toFixed(2)}" fill="none" stroke="currentColor" stroke-opacity=".18"/>`;
  const ks=nsTuneKeys(i);if(ks)ks.filter(K=>!(K.p==0&&(K.m=='m')==hm)).forEach(K=>{const[x,y]=pos(K);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${K.m=='m'?NSBL:NSOR}"/>`});
  const[hx,hy]=pos({p:0,m:hm?'m':'M'});g+=`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.6" fill="#fff" stroke="${hm?NSBL:NSOR}" stroke-width="1.8"/>`;
  return `<svg class="nsc5m" data-nsc5="${i}" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true">${g}</svg>`};
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#c5zoom')))return;const b=document.getElementById('c5big');if(b&&NS.c5full)b.innerHTML=NS.c5full});
{const st=document.createElement('style');st.textContent=`
.c5big .c5k.vis.nsmaj circle:first-child,.c5big .c5k.cur.nsmaj circle:first-child{fill:${NSOR};stroke:${NSOR}}
.c5big .c5k.vis.nsmin circle:first-child,.c5big .c5k.cur.nsmin circle:first-child{fill:${NSBL};stroke:${NSBL}}
.c5big .c5k.vis text,.c5big .c5k.cur text{fill:#fff}
.c5big .c5k.nshome circle:first-child{fill:#fff!important;stroke-width:3.5}.c5big .c5k.nshome.nsmaj text{fill:${NSOR}}.c5big .c5k.nshome.nsmin text{fill:${NSBL}}
.c5big .c5k circle.home{display:none}
.c5big .c5k.cur circle:first-child{stroke:var(--ink,#1b1e22)!important;stroke-width:5}
.c5big .c5arr{stroke:#555}.c5big marker path{fill:#555}.c5big .c5lab{fill:#444}`;document.head.appendChild(st)}
/* Laura 24/12 07:15: "maggiore/minore" sotto le miniature */
{const _nc=nsCard;nsCard=function(i){let h=_nc.apply(this,arguments);try{const t=T[i],m=t&&t[4]=='m',w=LANG=='it'?(m?'minore':'maggiore'):(m?'minor':'major');
  h=h.replace(/<svg class="nsc5m"[\s\S]*?<\/svg>/,x=>`<span class="nsc5w">${x}<small style="color:${m?NSBL:NSOR}">${w}</small></span>`)}catch(e){}return h}}
{const st=document.createElement('style');st.textContent='.nsc5w{display:flex;flex-direction:column;align-items:center;flex:none;gap:1px}.nsc5w small{font:600 10px Inter,sans-serif;line-height:1}';document.head.appendChild(st)}
/* === Laura 24/12 07:22: Sentieri armonici nella pagina del brano, pulsante a parte e visibile === */
function nsSentOk(i){const t=T[i];return !!(t&&t[11]&&t[11].rep=='jazz')}
function nsSentCard(){const it=LANG=='it';return `<div class="nssc" id="ns-sentc" role="button" tabindex="0" data-nssent="1"><svg viewBox="0 0 120 56" width="96" height="45" aria-hidden="true"><path d="M6 28H40L62 28H114" stroke="#1b1e22" stroke-width="3" fill="none"/><path d="M40 28C52 28 52 10 66 10H108M62 28C74 28 74 46 88 46H110" stroke="#2e7d5b" stroke-width="2" fill="none" opacity=".75"/><path d="M62 28C70 28 72 40 80 52" stroke="#b3261e" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/><circle cx="40" cy="28" r="4.5" fill="#1b1e22"/><circle cx="62" cy="28" r="4.5" fill="#1b1e22"/></svg>
 <div class="nssc-t"><b>${it?'Sentieri armonici':'Harmonic paths'}</b><span>${it?'Il giro di questo brano tra tutte le strade possibili negli standard: dove segue gli altri brani e dove va per conto suo.':'This tune\'s changes among all the roads the standards take: where it follows other tunes and where it goes its own way.'}</span></div>
 <span class="nssc-go" aria-hidden="true">→</span></div>`}
function nsSentOpen(){const t=T[TU.i];if(!t)return;nsSentClose();const d=document.createElement('div');d.id='ns-sentov';d.innerHTML=`<div class="nsso-h"><b>${LANG=='it'?'Sentieri armonici':'Harmonic paths'}</b><span>${esc(t[0])}</span><button type="button" id="ns-sentx" aria-label="${LANG=='it'?'Chiudi':'Close'}">×</button></div><iframe src="sentieri.html#t=${encodeURIComponent(t[0])}" title="Sentieri armonici"></iframe>`;document.body.appendChild(d);document.body.style.overflow='hidden';NS.sentKey=e=>{if(e.key=='Escape')nsSentClose()};addEventListener('keydown',NS.sentKey)}
function nsSentClose(){const d=document.getElementById('ns-sentov');if(d){d.remove();document.body.style.overflow=''}if(NS.sentKey)removeEventListener('keydown',NS.sentKey)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#ns-sento,[data-nssent]'))nsSentOpen();else if(e.target.closest&&e.target.closest('#ns-sentx'))nsSentClose()});
addEventListener('hashchange',nsSentClose);
{const _rt=renderTune;renderTune=async function(){const r=await _rt.apply(this,arguments);try{const a=document.querySelector('.nstpa');if(a&&!document.getElementById('ns-sentc')&&nsSentOk(TU.i))a.insertAdjacentHTML('afterend',nsSentCard())}catch(x){}return r}}
{const st=document.createElement('style');st.textContent=`
.nssc{display:flex;align-items:center;gap:16px;margin:12px 0;padding:12px 18px;border-radius:14px;background:#eef6f1;border:1px solid #bfdccb}
.nssc-t{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.nssc-t b{font:700 17px 'Source Serif 4',Georgia,serif}.nssc-t span{font-size:13.5px;color:var(--mute,#555)}
.nssc-b{flex:none;font:600 14px Inter,sans-serif;padding:10px 16px;border-radius:10px;border:0;background:#1b1e22;color:#fff;cursor:pointer}.nssc-b:hover{background:#2e7d5b}
#ns-sentov{position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column}
.nsso-h{display:flex;align-items:center;gap:12px;padding:10px 18px;border-bottom:1px solid #e3e3e3}.nsso-h b{font:700 18px 'Source Serif 4',Georgia,serif}.nsso-h span{color:var(--mute,#666);font-size:14px}
#ns-sentx{margin-left:auto;font-size:22px;width:38px;height:38px;border-radius:10px;border:1px solid #ddd;background:#fff;cursor:pointer}
#ns-sentov iframe{flex:1;border:0;width:100%}
@media(max-width:700px){.nssc{flex-wrap:wrap}.nssc svg{display:none}}`;document.head.appendChild(st)}
/* === Laura 24/12 07:23: icona comune per ogni esercizio di ascolto/quiz (accordo → onde → orecchio) === */
const NSICO=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 24" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><g fill="#000" stroke="none"><ellipse cx="6" cy="18.5" rx="3.3" ry="2.4" transform="rotate(-20 6 18.5)"/><ellipse cx="6" cy="12.5" rx="3.3" ry="2.4" transform="rotate(-20 6 12.5)"/><ellipse cx="6" cy="6.5" rx="3.3" ry="2.4" transform="rotate(-20 6 6.5)"/></g><path d="M9.1 18V1.2"/><path d="M14 9.5q1.6 2.5 0 5"/><path d="M17.5 7q3 5 0 10"/><path d="M21 4.5q4.4 7.5 0 15"/><path d="M29 9.5C29 4.5 32.5 2 36 2s7 2.6 7 7.2c0 3.6-2.4 4.8-3.6 6.6-1 1.5-.6 3.4-1.8 4.9-1.3 1.6-3.8 1.6-5 .1"/><path d="M33 10c0-2 1.4-3.4 3.1-3.4s3 1.3 3 3c0 1.6-1.3 2.2-2.2 3"/></svg>`;
{const u='url("data:image/svg+xml,'+encodeURIComponent(NSICO)+'")',st=document.createElement('style');
 const sel='#l-mode [data-m="guided"],.nstr1,#ns-rip,[data-nsact="seg"] b,[data-nsact="seg"]>span:first-child,#ns-trasc b,#ns-trasc>span:first-child';
 st.textContent=`${sel.split(',').map(s=>s+'::before').join(',')}{content:"";display:inline-block;width:27px;height:14px;margin-right:7px;vertical-align:-2px;background:currentColor;-webkit-mask:${u} center/contain no-repeat;mask:${u} center/contain no-repeat}
#ns-qbc{display:grid!important;grid-template-columns:auto 1fr;column-gap:16px;align-items:center;padding:14px 18px!important;border-radius:14px!important;background:#fdf3e7!important;border:1px solid #f0d2a8!important}
#ns-qbc::before{content:"";grid-row:1/3;width:64px;height:34px;background:#b0560f;-webkit-mask:${u} center/contain no-repeat;mask:${u} center/contain no-repeat}
#ns-qbc b{font:700 17px 'Source Serif 4',Georgia,serif}#ns-qbc span{font-size:13.5px}
#ns-qbc::after{content:"${LANG=='it'?'Inizia il quiz →':'Start the quiz →'}";grid-column:3;grid-row:1/3;font:600 14px Inter,sans-serif;padding:10px 16px;border-radius:10px;background:#1b1e22;color:#fff}
#ns-qbc{grid-template-columns:auto 1fr auto}`;document.head.appendChild(st)}
/* Laura 24/12 07:26: dai Sentieri, un brano in comune presente in Harmony Atlas apre la sua pagina */
addEventListener('message',e=>{const d=e.data,f=document.querySelector('#ns-sentov iframe');if(!d||!f||e.source!==f.contentWindow)return;
  if(d.nsReady){const L=[];T.forEach((t,i)=>{if(nsSentOk(i))L.push(t[0])});f.contentWindow.postMessage({nsTitles:L},'*')}
  if(d.nsOpen){const i=T.findIndex(t=>t[0]==d.nsOpen);if(i>=0){nsSentClose();location.hash='#tune-'+i}}});
/* Laura 24/12 07:28: "I miei giri" sta in Componi, non tra i filtri di Brani */
function nsCpMy(){const h=document.querySelector('#v-compose .cphd');if(!h)return;let b=document.getElementById('ns-cpmy');const n=(typeof myAll=='function'?myAll().length:0);
  const html=`<a class="nscpmy" id="ns-cpmy" href="#tunes" data-nscpmy="1"><b>${esc(tr('repMy'))}</b> <span class="note">${n}</span><small>${LANG=='it'?'i giri che hai scritto o salvato':'progressions you wrote or saved'}</small></a>`;
  if(b)b.outerHTML=html;else h.querySelector('h2').insertAdjacentHTML('afterend',html)}
{const _rc=renderCompose;renderCompose=function(){const r=_rc.apply(this,arguments);try{nsCpMy()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nscpmy]');if(b){TL.rep='my';TL.q='';TL.lv=0;TU.i=-1}},true);
{const st=document.createElement('style');st.textContent=`#v-brani [data-nsbmy]{display:none!important}
.nscpmy{display:inline-flex;align-items:baseline;gap:6px;margin-left:auto;margin-right:10px;padding:8px 14px;border:1px dashed var(--line,#ccc);border-radius:10px;text-decoration:none;color:var(--ink,#1b1e22);font-size:14px}.nscpmy small{color:var(--mute,#777);font-size:12px}.nscpmy:hover{border-style:solid}`;document.head.appendChild(st)}
{const _rl=renderLib;renderLib=function(){const r=_rl.apply(this,arguments);try{const my=TL.rep=='my',lib=$('lib'),h=lib.querySelector('h2'),hi=lib.querySelector(':scope>.hint'),bar=lib.querySelector('.libbar');
  if(my){h.textContent=tr('repMy');h.dataset.nsmy='1';if(hi)hi.hidden=true;if(bar)bar.style.display='none';lib.querySelectorAll(':scope>:not(h2):not(#lib-list):not(.hint):not(.libbar)').forEach(x=>{if(!x.id||x.id!='lib-list'){x.dataset.nsmyh='1';x.style.display='none'}});const l=$('lib-list');if(l&&LANG=='it')l.innerHTML=l.innerHTML.replace('da Compose','da Componi')}
  else if(h.dataset.nsmy){delete h.dataset.nsmy;h.textContent=tr('tuneTitle');if(hi)hi.hidden=false;if(bar)bar.style.display='';lib.querySelectorAll('[data-nsmyh]').forEach(x=>{delete x.dataset.nsmyh;x.style.display=''})}}catch(e){}return r}}
/* Laura 24/12 07:30: icona d'ascolto anche su Quiz, Passa al quiz, Quiz della lezione */
{const u='url("data:image/svg+xml,'+encodeURIComponent(NSICO)+'")',st=document.createElement('style');
 st.textContent=`[data-st="quiz"]::before,#l-toquiz::before,#l-qwrap h2::before{content:"";display:inline-block;width:27px;height:14px;margin-right:7px;vertical-align:-2px;background:currentColor;-webkit-mask:${u} center/contain no-repeat;mask:${u} center/contain no-repeat}#l-qwrap h2::before{width:38px;height:20px;vertical-align:-3px}`;document.head.appendChild(st)}
/* Laura 24/12 07:33: icone anche per Analizza (lente su un accordo) e Canta (microfono con onde) */
const NSICA=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 24" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="8.6"/><path d="M16.8 16.8L23.5 23"/><g fill="#000" stroke="none"><ellipse cx="9.3" cy="14.4" rx="2.3" ry="1.65" transform="rotate(-20 9.3 14.4)"/><ellipse cx="9.3" cy="10.6" rx="2.3" ry="1.65" transform="rotate(-20 9.3 10.6)"/><ellipse cx="9.3" cy="6.8" rx="2.3" ry="1.65" transform="rotate(-20 9.3 6.8)"/></g><path d="M11.4 14V3.6" stroke-width="1.3"/></svg>`;
const NSICC=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 24" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="1.5" width="7" height="12" rx="3.5"/><path d="M2.3 10a6.2 6.2 0 0 0 12.4 0"/><path d="M8.5 16.4v5M5.5 22.4h6"/><path d="M18 9q1.6 2.5 0 5"/><path d="M21.5 6.5q3 5 0 10"/><path d="M25 4q4.4 7.5 0 15"/></svg>`;
{const m=s=>{const u='url("data:image/svg+xml,'+encodeURIComponent(s)+'")';return `-webkit-mask:${u} center/contain no-repeat;mask:${u} center/contain no-repeat`},st=document.createElement('style');
 const B='content:"";display:inline-block;width:21px;height:18px;margin-right:7px;vertical-align:-2px;background:currentColor;';
 st.textContent=`[data-nsact="an"] b::before,[data-nsact="an"]>span:first-child::before{${B}${m(NSICA)}}[data-nsact="gt"] b::before,[data-nsact="gt"]>span:first-child::before{${B}width:24px;${m(NSICC)}}`;document.head.appendChild(st)}
/* Laura 24/12 07:56: nuovo riassunto della landing (ear training, giri, statistiche, percorsi tonali, sentieri; jazz e popular music); niente riga dei conteggi */
{const _rh=renderHome;renderHome=function(){const r=_rh.apply(this,arguments);try{const it=LANG=='it',h=document.querySelector('#v-home .nsh-hero');if(h){const t=h.querySelector('h1'),p=h.querySelector('h1+p'),n=h.querySelector('p.note');
  if(t)t.textContent=it?'Ear training e analisi armonica sui brani veri.':'Ear training and harmonic analysis on real tunes.';
  if(p)p.textContent=it?'Harmony Atlas è un metodo per comprendere e riconoscere i giri armonici di standard jazz e popular music. Con Harmony Atlas analizzi i brani, ne segui i percorsi tonali, confronti i sentieri armonici di brani diversi ed esplori le statistiche di tutto il repertorio.':'Harmony Atlas is a method for understanding and recognising the chord progressions of jazz standards and popular music. With Harmony Atlas you analyse the tunes, follow their tonal paths, compare the harmonic paths of different tunes and explore the statistics of the whole repertoire.';
  if(n)n.remove()}}catch(e){}return r}}
/* Laura 24/12 07:58: niente pulsanti dentro i riquadri con un'unica scelta: tutto il riquadro è cliccabile */
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('[data-nssent]')){e.preventDefault();nsSentOpen()}});
{const st=document.createElement('style');st.textContent=`#ns-qbc::after{content:"→"!important;background:none!important;color:var(--mute,#888)!important;padding:0!important;font:400 22px Inter,sans-serif!important}
.nssc{cursor:pointer;transition:border-color .15s,box-shadow .15s}.nssc:hover,.nssc:focus-visible{border-color:#2e7d5b;box-shadow:0 2px 10px rgba(46,125,91,.15);outline:none}
.nssc-go{flex:none;font-size:22px;color:var(--mute,#888)}.nssc:hover .nssc-go,#ns-qbc:hover::after{color:var(--ink,#1b1e22)!important}
#ns-qbc{transition:border-color .15s,box-shadow .15s}#ns-qbc:hover{border-color:#b0560f!important;box-shadow:0 2px 10px rgba(176,86,15,.15)}`;document.head.appendChild(st)}

/* ===== tappa 18 (24/12): selettore a rulli delle cadenze (Cadenze › Corso guidato) =====
   spinta + arrivo, tasti tondi (power-up) che aprono rulli figli, circolo delle quinte, striscia del risultato */
const NSR={sp:'V',arr:{},mode:{},ii:{},ivm:0,bdii:0,ev:0,evx:0,search:0};
const NSR_C5=["I","V","II","VI","III","VII","bV","bII","bVI","bIII","bVII","IV"];
function nsrL(a,b){return LANG=='it'?a:b}
function nsrSpinte(){const cs=mapCats(),by=f=>cs.filter(c=>c.fam==f),out=[];
  const grp=f=>{const m={};by(f).forEach(c=>{(m[c.g]=m[c.g]||[]).push(c)});return Object.keys(m).sort((a,b)=>DEG.indexOf(a)-DEG.indexOf(b)).map(g=>({g,cs:m[g].sort((a,b)=>b.tunes-a.tunes)}))};
  [['viio7','VIIo7'],['V','V7'],['subV','subV7']].forEach(([f,l])=>{const a=grp(f);if(a.length)out.push({k:f,lab:l,arr:a})});
  const one=(k,lab,id,id2)=>{const c=CATBY[id];if(c&&cs.includes(c))out.push({k,lab,arr:[{g:'I',cs:[c]}],alt:id2&&CATBY[id2]&&cs.includes(CATBY[id2])?CATBY[id2]:null})};
  one('IV','IV','p|plag','p|plagm');one('bVII','bVII','p|mix');one('bVII7','bVII7','i|bVII7');return out}
function nsrState(){const S=nsrSpinte();let s=S.find(x=>x.k==NSR.sp)||S.find(x=>x.k=='V')||S[0];NSR.sp=s.k;
  let ai=NSR.arr[s.k];if(ai==null||ai>=s.arr.length){ai=Math.max(0,s.arr.findIndex(a=>a.g=='I'));NSR.arr[s.k]=ai}
  const a=s.arr[ai];const both=a.cs.length>1;let mi=NSR.mode[s.k+a.g]||0;if(mi>=a.cs.length)mi=0;let c=a.cs[mi];
  if(s.alt&&NSR.ivm)c=s.alt;
  return{S,s,ai,a,both,mi,c}}
function nsrPc(c){return DEG.indexOf(c.g)}
function nsrTgLab(c){return c.g=='I'?'I'+(c.minor&&c.fam!='p'?'m':''):c.g+(c.sx||'')}
function nsrChord(pc,q){return SP[0][((pc%12)+12)%12]+q}
/* sequenza di accordi del risultato: [{n,d,k}] k = s spinta, a arrivo, x arrivo mancato, p preparazione */
function nsrSeq(st){const{s,c}=st;const t=nsrPc(c),tm=c.minor,tl=nsrTgLab(c),sl=c.g=='I'?'':'/'+tl;const seq=[];
  if(s.k=='IV'){seq.push(NSR.ivm&&s.alt?{n:'Fm6',d:'IVm6',k:'s'}:{n:'F',d:'IV',k:'s'});seq.push({n:'C',d:'I',k:'a'});return seq}
  if(s.k=='bVII'){seq.push({n:'Bb',d:'bVII',k:'s'},{n:'C',d:'I',k:'a'});return seq}
  if(s.k=='bVII7'){if(NSR.bdii)seq.push({n:'Fm7',d:'IVm7',k:'p'});seq.push({n:'Bb7',d:'bVII7',k:'s'},{n:'C',d:'I',k:'a'});return seq}
  const iiv=NSR.ii[s.k];if((s.k=='V'||s.k=='subV')&&iiv){const hd=iiv==2;
    seq.push({n:nsrChord(t+2,hd?'m7b5':'m7'),d:(hd?'IIm7(b5)':'IIm7')+sl,k:'p'})}
  if(s.k=='V')seq.push({n:nsrChord(t+7,'7'),d:'V7'+sl,k:'s'});
  if(s.k=='subV')seq.push({n:nsrChord(t+1,'7'),d:'subV7'+sl,k:'s'});
  if(s.k=='viio7')seq.push({n:nsrChord(t+11,'o7'),d:'VIIo7'+sl,k:'s'});
  const arr={n:nsrChord(t,tm?'m':''),d:tl,k:'a'};
  if(NSR.ev&&(s.k=='V'||s.k=='subV')){const o=nsrEvOpts(c)[NSR.evx]||nsrEvOpts(c)[0];seq.push({n:arr.n,d:tl+' '+nsrL('atteso','expected'),k:'x'},{n:nsrChord(t+o.i,o.q),d:o.dg,k:'a'})}
  else seq.push(arr);return seq}
function nsrAbs(pc,q){const dg=DEG[((pc%12)+12)%12];return dg+(q=='m'?'m':q=='7'?'7':'')}
function nsrEvOpts(c){const t=nsrPc(c);const L=c.minor?[[8,'','VI'],[5,'m','IVm'],[2,'7',nsrL('cascata','chain')]]:[[9,'m','VIm'],[8,'','bVI'],[5,'m','IVm'],[2,'m','IIm'],[2,'7',nsrL('cascata','chain')]];
  return L.map(([i,q,l])=>({i,q,l:l==nsrL('cascata','chain')?nsrChord(t+2,'7')+' ('+l+')':l,dg:q=='7'?'V7/'+DEG[(t+2)%12]:nsrAbs(t+i,q)}))}
function nsrDrum(id,items,sel,col,lab,badge,child){const n=items.length,row=dy=>items[((sel+dy)%n+n)%n];
  return `<div class="nsr-col"><div class="nsr-lab" style="color:${col}">${lab}</div><div class="nsr-drum${child?' nsr-ch':''}" data-nsrd="${id}" tabindex="0" role="listbox" aria-label="${esc(lab)}" style="--c:${col}">
    ${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:-1">${esc(row(-1))}</button>`:'<span class="nsr-r nsr-o"></span>'}<div class="nsr-r nsr-s" role="option" aria-selected="true">${esc(row(0))}</div>${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:1">${esc(row(1))}</button>`:'<span class="nsr-r nsr-o"></span>'}${badge||''}</div></div>`}
function nsrBadge(t,on,side,act,tip){return `<button type="button" class="nsr-b nsr-b${side}${on?' on':''}" data-nsr="${act}" title="${esc(tip)}" aria-pressed="${on?'true':'false'}">${esc(t)}</button>`}
function nsrCircle(st,seq){const cx=110,cy=110,R=82,NR=13;const P=pc=>{const i=(((pc*7)%12)+12)%12,a=(-90+i*30)*Math.PI/180;return[cx+R*Math.cos(a),cy+R*Math.sin(a)]};
  const inw=(p,d)=>{const vx=cx-p[0],vy=cy-p[1],l=Math.hypot(vx,vy);return[p[0]+vx/l*d,p[1]+vy/l*d]};const f=v=>v.toFixed(1);
  const arrow=(a,b,dash,head)=>{const A=P(a),B=P(b),S=inw(A,NR+2),E=inw(B,head?NR+1.5:19),C1=inw(A,62),C2=inw(B,62);return `<path d="M${f(S[0])} ${f(S[1])}C${f(C1[0])} ${f(C1[1])} ${f(C2[0])} ${f(C2[1])} ${f(E[0])} ${f(E[1])}" class="nsr-ar"${dash?' stroke-dasharray="5 4"':''}${head?' marker-end="url(#nsrah)"':''}/>`};
  const pcs=seq.map(x=>({pc:nsrPcOf(x.n),k:x.k}));const role={};pcs.forEach(x=>{if(x.pc!=null)role[x.pc]=role[x.pc]&&role[x.pc]!='x'?role[x.pc]:x.k});
  let h=`<svg viewBox="0 0 220 220" class="nsr-c5" role="img" aria-label="${nsrL('Circolo delle quinte','Circle of fifths')}"><defs><marker id="nsrah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="#E07A1F"/></marker></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d9d6cf"/>`;
  for(let pc=0;pc<12;pc++){const[x,y]=P(pc),r=role[pc],i=(pc*7)%12;const fill=r=='a'?'#2F6FCF':r=='s'||r=='p'?'#fde9d6':'#fff',stc=r=='a'?'#2F6FCF':r=='s'||r=='p'?'#E07A1F':'#d9d6cf',tc=r=='a'?'#fff':r=='s'||r=='p'?'#E07A1F':'#5f646b';
    h+=`<circle cx="${f(x)}" cy="${f(y)}" r="${NR}" fill="${fill}" stroke="${stc}" stroke-width="1.5"/><text x="${f(x)}" y="${f(y+3.5)}" text-anchor="middle" font-size="9.5" font-weight="${r&&r!='x'?700:500}" fill="${tc}">${NSR_C5[i]}</text>`;
    if(r=='x')h+=`<circle cx="${f(x)}" cy="${f(y)}" r="17" fill="none" stroke="#E07A1F" stroke-width="1.3" stroke-dasharray="3 3"/>`}
  const ch=pcs.filter(x=>x.pc!=null);
  for(let k=0;k<ch.length-1;k++){const a=ch[k],b=ch[k+1];if(a.pc==b.pc)continue;
    if(b.k=='x'){const c2=ch[k+2];h+=arrow(a.pc,b.pc,true,false);if(c2&&c2.pc!=a.pc)h+=arrow(a.pc,c2.pc,false,true);k++;continue}
    h+=arrow(a.pc,b.pc,false,true)}
  return h+'</svg>'}
function nsrPcOf(n){const m=String(n).match(/^([A-G])(b|#)?/);if(!m)return null;return(PC[m[1]]+(m[2]=='b'?-1:m[2]=='#'?1:0)+12)%12}
function nsrStrip(st,seq){const c=nsrTarget(st),isSub=!!c.vk,miss=!isSub&&(NSR.ev||NSR.ii[st.s.k])&&(st.s.k=='V'||st.s.k=='subV');
  return `<div class="nsr-res" role="button" tabindex="0" data-nsrgo="${esc(c.id)}"${isSub?' data-nsrcat="1"':''}><div class="nsr-rt">${esc(nsrTitle(st))}<span class="note"> · ${fmt(c.tunes)} ${nsrL('brani','tunes')}</span></div>
  <div class="nsr-seq">${seq.map((x,i)=>`${i?`<span class="nsr-to${x.k=='x'?' x':''}">${x.k=='x'?'⇢':'→'}</span>`:''}<div class="nsr-cb nsr-k${x.k}"><b>${esc(x.n)}</b><span>${esc(x.d)}</span></div>`).join('')}</div>
  ${miss?`<p class="note" style="margin:8px 0 0">${nsrL('Questa variante ha meno di '+nsvTh()+' brani: si apre la cadenza base.','This variant has fewer than '+nsvTh()+' tunes: the base cadence opens.')}</p>`:''}<div class="nsr-go">${isSub?nsrL('Ascolta gli esempi di questa variante nel catalogo','Hear examples of this variant in the catalogue'):nsrL('Ascolta gli esempi e fai il quiz','Listen to the examples and take the quiz')} <span aria-hidden="true">→</span></div></div>`}
function nsrTitle(st){const{s,c}=st,ev=NSR.ev&&(s.k=='V'||s.k=='subV'),ii=NSR.ii[s.k]&&(s.k=='V'||s.k=='subV');
  let t=catName(c);if(ii)t=(NSR.ii[s.k]==2?'IIm7(b5)':'IIm7')+' – '+t;if(s.k=='bVII7'&&NSR.bdii)t='IVm7 – '+t;
  return t+' · '+(ev?nsrL('evitata','avoided'):nsrL('risolve','resolves'))}
function nsrRender(){const g=$('l-guided');if(!g)return;let w=$('ns-rulli');if(!w){w=document.createElement('div');w.id='ns-rulli';const t=$('ns-gtools');g.insertBefore(w,t?t.nextSibling:g.firstChild)}
  let st;try{st=nsrState()}catch(e){console.error(e);return}const{S,s,ai,a,both,mi}=st,O='#E07A1F',B='#2F6FCF';
  const canII=s.k=='V'||s.k=='subV',canEv=canII,iiv=NSR.ii[s.k]||0;if(!canEv)NSR.ev=0;
  const spB=canII?nsrBadge('II',iiv>0,'l','ii',nsrL('Aggiungi il II prima','Add the II before')):s.k=='IV'&&s.alt?nsrBadge('m',!!NSR.ivm,'l','ivm',nsrL('IV minore (interscambio)','Minor IV (interchange)')):s.k=='bVII7'?nsrBadge('IVm7',!!NSR.bdii,'l','bdii',nsrL('IVm7 prima (backdoor)','IVm7 before (backdoor)')):'';
  const arB=both?nsrBadge(a.cs[mi].minor?'m':'M',true,'r','mode',nsrL('Cambia maggiore/minore','Switch major/minor')):'';
  const seq=nsrSeq(st);
  const iiItems=['—','IIm7','IIm7(b5)'];
  const left=canII&&iiv?`<div class="nsr-kid nsr-kidl">${nsrDrum('iix',iiItems,iiv,O,nsrL('prima del V7','before the V7'),'',true)}<i class="nsr-cn"></i></div>`:'';
  const ev=nsrEvOpts(st.c);
  const evKid=NSR.ev?`<div class="nsr-kid nsr-kidr"><i class="nsr-cn"></i>${nsrDrum('evx',ev.map(o=>o.l),NSR.evx%ev.length,B,nsrL('arriva invece su','lands instead on'),'',true)}</div>`:'';
  w.innerHTML=`<div class="nsr-hd"><h3>${nsrL('Scegli la cadenza','Choose the cadence')}</h3><span class="note">${nsrL('Gira i rulli: spinta e arrivo. Il tasto tondo aggiunge una variante quando la teoria lo permette.','Turn the drums: push and arrival. The round button adds a variant when theory allows it.')}</span><button type="button" class="ghost nsr-sbtn" data-nsr="search">${NSR.search?nsrL('Chiudi la ricerca','Close search'):nsrL('Cerca per nome','Search by name')}</button></div>
  <div class="nsr-body"><div class="nsr-pick">${left}${nsrDrum('sp',S.map(x=>x.lab),S.indexOf(s),O,nsrL('SPINTA','PUSH'),spB)}
   <div class="nsr-col2">${nsrDrum('ar',a?s.arr.map(x=>x.g):[],ai,B,NSR.ev?nsrL('ARRIVO ATTESO','EXPECTED ARRIVAL'):nsrL('ARRIVO','ARRIVAL'),arB)}
    <div class="nsr-pills">${canEv?`<button type="button" class="nsr-p${NSR.ev?'':' on'}" data-nsr="ev0">${nsrL('risolve','resolves')}</button><button type="button" class="nsr-p${NSR.ev?' on':''}" data-nsr="ev1">${nsrL('evitata','avoided')}</button>`:`<span class="nsr-p on" aria-disabled="true">${nsrL('risolve','resolves')}</span>`}</div></div>${evKid}</div>
   ${nsrCircle(st,seq)}</div>${nsrStrip(st,seq)}`;
  document.body.classList.toggle('nsgq-on',!!NSR.search)}
function nsrStep(id,d){const st=nsrState(),{S,s,a}=st;
  if(id=='sp'){const i=S.indexOf(s);NSR.sp=S[((i+d)%S.length+S.length)%S.length].k;NSR.ev=0}
  else if(id=='ar'){const n=s.arr.length;NSR.arr[s.k]=((st.ai+d)%n+n)%n}
  else if(id=='iix'){NSR.ii[s.k]=((NSR.ii[s.k]||0)+d+3)%3}
  else if(id=='evx'){const n=nsrEvOpts(st.c).length;NSR.evx=((NSR.evx+d)%n+n)%n}
  nsrRender()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-rulli [data-nsr],#ns-rulli [data-nsrgo]');if(!b)return;
  if(b.dataset.nsrgo){b.dataset.nsrcat?goCat(b.dataset.nsrgo):nsGoCad(b.dataset.nsrgo);return}const v=b.dataset.nsr,st=nsrState(),s=st.s;
  if(v.includes(':')){const[id,d]=v.split(':');nsrStep(id,+d);return}
  if(v=='ii'){NSR.ii[s.k]=NSR.ii[s.k]?0:(st.c.minor?2:1)}else if(v=='ivm')NSR.ivm=NSR.ivm?0:1;else if(v=='bdii')NSR.bdii=NSR.bdii?0:1;
  else if(v=='mode'){const k=s.k+st.a.g;NSR.mode[k]=((NSR.mode[k]||0)+1)%st.a.cs.length;NSR.ii[s.k]&&(NSR.ii[s.k]=st.a.cs[NSR.mode[k]].minor?2:1)}
  else if(v=='ev0')NSR.ev=0;else if(v=='ev1'){NSR.ev=1;NSR.evx=0}else if(v=='search'){NSR.search=NSR.search?0:1;nsrRender();if(NSR.search){const q=$('ns-gq');q&&q.focus()}return}
  nsrRender()});
document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('#ns-rulli .nsr-res');if(r&&(e.key=='Enter'||e.key==' ')){e.preventDefault();r.dataset.nsrcat?goCat(r.dataset.nsrgo):nsGoCad(r.dataset.nsrgo);return}
  const d=e.target.closest&&e.target.closest('#ns-rulli [data-nsrd]');if(!d)return;if(e.key=='ArrowUp'||e.key=='ArrowDown'){e.preventDefault();const id=d.dataset.nsrd;nsrStep(id,e.key=='ArrowUp'?-1:1);const n=document.querySelector(`#ns-rulli [data-nsrd="${id}"]`);n&&n.focus()}});
{let acc=0,last=0;document.addEventListener('wheel',e=>{const d=e.target.closest&&e.target.closest('#ns-rulli [data-nsrd]');if(!d)return;e.preventDefault();const now=Date.now();if(now-last<140)return;acc+=e.deltaY;if(Math.abs(acc)<20)return;last=now;const s=acc>0?1:-1;acc=0;nsrStep(d.dataset.nsrd,s)},{passive:false})}
{let y0=null;document.addEventListener('touchstart',e=>{const d=e.target.closest&&e.target.closest('#ns-rulli [data-nsrd]');y0=d?[e.touches[0].clientY,d.dataset.nsrd]:null},{passive:true});
 document.addEventListener('touchend',e=>{if(!y0)return;const dy=e.changedTouches[0].clientY-y0[0];if(Math.abs(dy)>24)nsrStep(y0[1],dy<0?1:-1);y0=null},{passive:true})}
{const _ngt=nsGuidedTools;nsGuidedTools=function(){const r=_ngt.apply(this,arguments);try{nsrRender()}catch(e){console.error(e)}return r}}
{const st=document.createElement('style');st.textContent=`
#ns-gtools label,#ns-gtools #ns-gq{display:none}body.nsgq-on #ns-gtools label,body.nsgq-on #ns-gtools #ns-gq{display:inline-block}
#ns-rulli{background:#faf8f3;border:1px solid var(--line,#e3e0d8);border-radius:14px;padding:14px 16px 16px;margin:0 0 14px}
.nsr-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin-bottom:10px}.nsr-hd h3{margin:0;font-size:17px}.nsr-hd .note{flex:1 1 260px}.nsr-sbtn{font-size:13px}
.nsr-body{display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px 28px}.nsr-pick{display:flex;align-items:flex-start;gap:0 12px;padding-left:14px}
.nsr-col{display:flex;flex-direction:column;align-items:center}.nsr-lab{font:700 10.5px Inter,sans-serif;letter-spacing:.05em;height:16px;text-transform:uppercase}
.nsr-drum{position:relative;width:86px;height:132px;background:#fff;border:1px solid #d9d6cf;border-radius:10px;display:flex;flex-direction:column;outline:none;touch-action:none;user-select:none}
.nsr-drum:focus-visible{box-shadow:0 0 0 3px rgba(47,111,207,.3)}
.nsr-r{flex:0 0 44px;display:flex;align-items:center;justify-content:center;border:0;background:none;font:500 12px Inter,sans-serif;color:var(--ink,#1b1e22);opacity:.45;padding:0;cursor:pointer;width:100%}
.nsr-r.nsr-s{flex-basis:44px;opacity:1;font-weight:800;font-size:15px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,#fff);cursor:default}
button.nsr-r:hover{opacity:.8}
.nsr-drum.nsr-ch{width:84px;height:78px;background:color-mix(in srgb,var(--c) 8%,#fff);border-color:color-mix(in srgb,var(--c) 45%,#fff)}
.nsr-ch .nsr-r{flex-basis:26px;font-size:10px}.nsr-ch .nsr-r.nsr-s{flex-basis:26px;font-size:12px;background:#fff;border-top:1px solid color-mix(in srgb,var(--c) 45%,#fff);border-bottom:1px solid color-mix(in srgb,var(--c) 45%,#fff)}
.nsr-kid .nsr-lab{order:2;height:auto;margin-top:4px;font-size:9.5px;text-transform:none;letter-spacing:0;opacity:.85}.nsr-kid .nsr-col{flex-direction:column-reverse}
.nsr-kid{display:flex;align-items:flex-start;margin-top:21px}.nsr-kidl{margin-right:-12px}.nsr-kidr{margin-left:-12px;margin-top:167px}
.nsr-kid .nsr-col{flex-direction:column}.nsr-kid .nsr-lab{order:9}
.nsr-cn{display:block;width:16px;height:2px;margin-top:38px;background:#f1b98a}.nsr-kidr .nsr-cn{background:#9dbbe8;margin-top:38px}
.nsr-b{position:absolute;top:44px;width:24px;height:24px;margin-top:-12px;border-radius:50%;border:1.6px solid var(--c);background:#fff;color:var(--c);font:800 11px Inter,sans-serif;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;white-space:nowrap}
.nsr-b.on{background:var(--c);color:#fff}.nsr-bl{left:-10px}.nsr-br{right:-10px}.nsr-b[title*="IVm7"],.nsr-b[title*="backdoor"]{width:auto;padding:0 6px;border-radius:12px;font-size:9.5px;left:-20px}
.nsr-col2{display:flex;flex-direction:column;align-items:center}.nsr-pills{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.nsr-p{min-width:86px;height:28px;border-radius:14px;border:1px solid #d9d6cf;background:#fff;color:#5f646b;font:500 12px Inter,sans-serif;cursor:pointer}.nsr-p.on{background:var(--ink,#1b1e22);border-color:var(--ink,#1b1e22);color:#fff;font-weight:700}
span.nsr-p{display:flex;align-items:center;justify-content:center;cursor:default}
.nsr-c5{width:220px;height:220px;flex:0 0 220px;margin-top:-28px}.nsr-c5 text{font-family:Inter,sans-serif}.nsr-ar{stroke:#E07A1F;stroke-width:2;fill:none;stroke-linecap:round}
.nsr-res{margin-top:12px;background:#fff;border:1px solid #d9d6cf;border-radius:12px;padding:12px 14px;cursor:pointer;transition:border-color .15s,box-shadow .15s}.nsr-res:hover,.nsr-res:focus-visible{border-color:#b0560f;box-shadow:0 2px 10px rgba(176,86,15,.15);outline:none}
.nsr-rt{font:700 15px Inter,sans-serif;margin-bottom:8px}.nsr-seq{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px}
.nsr-to{align-self:center;font-size:18px;color:var(--ink,#1b1e22)}.nsr-to.x{color:#9aa0a6}
.nsr-seq .nsr-cb{min-width:86px;border:2px solid;border-radius:10px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;gap:2px}
.nsr-seq .nsr-cb b{font:700 19px 'Source Serif 4',Georgia,serif;color:var(--ink,#1b1e22)}.nsr-seq .nsr-cb span{font:600 12px Inter,sans-serif}
.nsr-seq .nsr-ks,.nsr-seq .nsr-kp{border-color:#E07A1F;background:#fdf1e6}.nsr-seq .nsr-ks span,.nsr-seq .nsr-kp span{color:#E07A1F}.nsr-seq .nsr-kp{border-style:solid;opacity:.92}
.nsr-seq .nsr-ka{border-color:#2F6FCF;background:#eaf1fb}.nsr-seq .nsr-ka span{color:#2F6FCF}
.nsr-seq .nsr-kx{border:2px dashed #9aa0a6;background:#fff;opacity:.75}.nsr-seq .nsr-kx span{color:#9aa0a6}
.nsr-go{margin-top:10px;font:600 13px Inter,sans-serif;color:var(--mute,#5f646b);display:flex;justify-content:flex-end;gap:6px}.nsr-res:hover .nsr-go{color:var(--ink,#1b1e22)}
@media(max-width:640px){.nsr-c5{margin-top:0;width:200px;height:200px;flex-basis:200px}.nsr-pick{flex-wrap:wrap}}
#ns-rulli .nsr-r,#ns-rulli .nsr-b,#ns-rulli .nsr-p{min-height:0!important;min-width:0;line-height:1;box-sizing:border-box;box-shadow:none}#ns-rulli .nsr-b{height:24px!important;padding:0}#ns-rulli .nsr-p{min-width:86px;height:28px!important;padding:0 10px}#ns-rulli .nsr-r{padding:0!important;border-radius:0;margin:0}.nsr-drum{overflow:visible}.nsr-drum>.nsr-r:first-child{border-radius:9px 9px 0 0}.nsr-drum>.nsr-r:nth-child(3){border-radius:0 0 9px 9px}
`;document.head.appendChild(st)}

/* ===== sotto-voci del catalogo (Laura 24/12): "con il II" ed "evitata" per V7 e subV7 ===== */
const NSV_EV=new Set(['evitata','inganno V→VI','inganno V→bVI']);
function nsvTh(){return T.length>200?20:3}
{const _bc=buildCats;buildCats=function(){const r=_bc.apply(this,arguments);if(r&&!r.__nsv){r.__nsv=1;
  r.forEach(c=>{if(c.fam!='V'&&c.fam!='subV')return;c.subs=[];
    [['ii',i=>R[i].l.split('|').includes('II')],['ev',i=>NSV_EV.has(R[i].o)]].forEach(([vk,f])=>{const ids=c.ids.filter(f);const tunes=new Set(ids.map(i=>R[i].t)).size;
      if(tunes<nsvTh()||ids.length==c.ids.length)return;const s=Object.assign({},c,{id:c.id+'~'+vk,ids,tunes,res:ids.filter(i=>R[i].o=='risolta').length,par:c,vk,subs:null});CATBY[s.id]=s;c.subs.push(s)})})}
  return r}}
{const _cn=catName;catName=function(c){const b=_cn.apply(this,arguments);return c&&c.vk?b+' · '+(c.vk=='ii'?nsrL('con il II','with its II'):nsrL('evitata','avoided')):b}}
{const _hn=humName;humName=function(c){const b=_hn.apply(this,arguments);return c&&c.vk?b+' · '+(c.vk=='ii'?nsrL('con il II','with its II'):nsrL('evitata','avoided')):b}}
{const _ci=catInC;catInC=function(c){const b=_ci.apply(this,arguments);if(!c||!c.vk)return b;const t=DEG.indexOf(c.g);
  if(c.vk=='ii'){const pc=(t+2)%12;return SP[0][pc]+(c.minor?'m7b5':'m7')+' '+b}return b.replace(' → ',' ⇢ ')+' ('+nsrL('non arriva','not reached')+')'}}
{const _cl=catList;catList=function(list,sel){let h=_cl.apply(this,arguments);
  list.forEach(c=>{if(!c.subs||!c.subs.length)return;const k='data-cat="'+esc(c.id)+'"',a=h.indexOf(k);if(a<0)return;const e=h.indexOf('</button>',a)+9;
    const sub=c.subs.map(s=>`<button class="cli nssub${s.id==sel?' on':''}" data-cat="${esc(s.id)}"><span class="cln">↳ ${esc(s.vk=='ii'?nsrL('con il II','with its II'):nsrL('evitata','avoided'))}</span><span class="cls">${esc(catInC(s))}</span><span class="nscg">${fmt(s.tunes)} ${nsrL('brani','tunes')}</span></button>`).join('');
    h=h.slice(0,e)+sub+h.slice(e)});return h}}
{const st=document.createElement('style');st.textContent='.cli.nssub{margin-left:18px;width:calc(100% - 18px);padding-top:4px;padding-bottom:4px;opacity:.92}.cli.nssub .cln{font-size:.92em;font-weight:600}.cli.nssub .cls{font-size:.85em}';document.head.appendChild(st)}
/* i rulli puntano alla sotto-voce quando c'è */
function nsrTarget(st){const{s,c}=st;const ev=NSR.ev&&(s.k=='V'||s.k=='subV'),ii=NSR.ii[s.k]&&(s.k=='V'||s.k=='subV');const vk=ev?'ev':ii?'ii':'';
  const sub=vk&&c.subs&&c.subs.find(x=>x.vk==vk);return sub||c}

/* ===== Statistiche del repertorio completo (prototipo 21/12) in cima alla pagina Statistiche ===== */
function nsStatFrame(){const sb=$('s-body');if(!sb)return;let w=$('ns-statp');
  if(!w){w=document.createElement('div');w.id='ns-statp';w.innerHTML=`<iframe src="statistiche.html" title="${nsrL('Statistiche del repertorio completo','Statistics of the whole repertoire')}" loading="lazy" scrolling="no"></iframe>`;sb.parentNode.insertBefore(w,sb)}
  let h=$('ns-stath');if(!h){h=document.createElement('div');h.id='ns-stath';sb.parentNode.insertBefore(h,sb)}
  h.innerHTML=`<h2>${nsrL('Modulazioni e cadenze, brano per brano','Modulations and cadences, tune by tune')}</h2><p class="note">${nsrL('Questi grafici si calcolano sui brani caricati e si aggiornano da soli; cliccando si ascoltano gli esempi.','These charts are computed on the loaded tunes and update by themselves; click to hear the examples.')}</p>`}
{const _rs=renderStats;renderStats=function(){const r=_rs.apply(this,arguments);Promise.resolve(r).then(()=>{try{nsStatFrame();nsModSlider()}catch(e){console.error(e)}});return r}}
/* Mappa delle modulazioni: cursore dalle più frequenti alle più rare, le frecce si infittiscono */
function nsModSlider(){const sel=$('st-top');if(!sel||sel.tagName!='SELECT')return;const M=buildMods(),max=Math.max(1,Math.min(120,M.edges.length)),v=Math.min(max,ST.top||Math.min(30,max));
  const w=document.createElement('span');w.className='nsmods';w.innerHTML=`<span class="note">${nsrL('più frequenti','most frequent')}</span><input type="range" id="st-top" min="1" max="${max}" step="1" value="${v}" aria-label="${nsrL('Quante modulazioni mostrare','How many modulations to show')}"><span class="note">${nsrL('anche le più rare','rarer ones too')}</span><b id="ns-modn"></b>`;
  sel.replaceWith(w);const lab=document.querySelector('label[for="st-top"]');if(lab)lab.textContent=nsrL('Frecce mostrate:','Arrows shown:');
  const upd=n=>{ST.top=n;$('st-map').innerHTML=modMapSVG(n);const e=M.edges[n-1];$('ns-modn').textContent=`${n} · ${nsrL('fino a','down to')} ${e?fmt(e.tunes.length)+' '+nsTW(e.tunes.length):''}`};
  const r=$('st-top');r.addEventListener('input',e=>{e.stopPropagation();upd(+r.value)});r.addEventListener('change',e=>e.stopPropagation());upd(v)}
window.addEventListener('message',e=>{const d=e.data;if(!d||!d.nsStatH)return;const f=document.querySelector('#ns-statp iframe');if(f&&e.source===f.contentWindow)f.style.height=d.nsStatH+'px'});
{const st=document.createElement('style');st.textContent='#ns-statp{margin:0 0 28px;border-radius:14px;overflow:hidden;border:1px solid var(--line,#e3e0d8)}#ns-statp iframe{display:block;width:100%;height:2400px;border:0}#ns-stath{margin:0 0 12px}#ns-stath h2{margin:0 0 4px}';document.head.appendChild(st)}

/* ===== scala di difficoltà dentro i II–V, gradini 1–5 (prova del 23/12, ora applicata: ordina gli esempi e si legge sotto ogni esempio) ===== */
function nsQual(sy){const s=pretty(String(sy||'')).replace(/^[A-G][b#♭♯]?/,'').split('/')[0];
  if(/^(m7b5|m7♭5|ø|h)/.test(s))return'ø';if(/^(0|o|°|dim)/.test(s))return'o';if(/^(m(?!aj)|-)/.test(s))return'm';if(/^(7|9|11|13|alt|aug7|\+7)/.test(s))return'7';return'M'}
const NS_ESITO={risolta:0,vamp:1,turnaround:1.5,'inganno V→VI':1.5,evitata:3,'inganno V→bVI':2.5,'catena II–V':3};
function nsIIStep(r){if(!r||r.k!='c'||!['II-V-I','II-V'].includes(r.sh))return 0;const l=r.l.split('|'),c=r.c.split('|'),ii=l.indexOf('II'),v=l.indexOf('V');if(ii<0||v<0||v+1>=c.length)return 0;
  if(r.__st)return r.__st;const qa=nsQual(c[ii]),qz=nsQual(c[v+1]),d=r.d||[];let p=0;
  if(qa=='ø')p+=1.5;p+=NS_ESITO[r.o]||0;if(r.o=='risolta'&&qa=='ø'&&qz=='M')p+=1;if(r.o=='risolta'&&qa=='m'&&qz=='m')p+=.5;
  if((qz=='ø'||qz=='o')&&r.o!='vamp')p+=1;if(qz=='7'&&(r.o=='risolta'||r.o=='evitata'))p+=.5;if(r.x&&r.x.length&&!(r.x.length==1&&r.x[0]=='nessuna'))p+=.5;
  if(d[ii]!=null&&d[v]!=null&&d[ii]<=2&&d[v]<=2)p+=.5;
  return r.__st=1+[.5,1.5,2.5,3.5].filter(x=>p>x).length}
function nsIIStepTxt(r){const s=nsIIStep(r);return s?' · '+(LANG=='it'?`gradino ${s} di 5`:`step ${s} of 5`):''}

/* ===== ricerca tollerante: parole in qualsiasi ordine, errori di battitura, apostrofi, accenti ===== */
function nsFzN(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function nsFzTok(x,keepJoin){const n=nsFzN(x),a=n.replace(/['’`´ʼ]/g,'').split(/[^a-z0-9]+/).filter(Boolean);if(!keepJoin)return a;
  const b=n.split(/[^a-z0-9]+/).filter(Boolean);return[...new Set(a.concat(b))]}
function nsLev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){const v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1),i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1]?p[j-2]+1:99);c.push(v);if(v<mn)mn=v}if(mn>max)return max+1;p=c}return p[b.length]}
const NSFZC=new Map();
function nsFz(text,q){const qs=nsFzTok(q,false);if(!qs.length)return 0;let tt=NSFZC.get(text);if(!tt){tt=nsFzTok(text,true);NSFZC.set(text,tt)}
  const full=nsFzN(text).replace(/['’`´ʼ]/g,''),qf=nsFzN(q).replace(/['’`´ʼ]/g,'').trim();let sc=0;
  for(const w of qs){let best=0;const k=w.length>=8?2:w.length>=4?1:0;
    for(const t of tt){if(t==w){best=4;break}if(t.startsWith(w)){best=Math.max(best,3);continue}if(w.length>=3&&t.includes(w)){best=Math.max(best,2);continue}
      if(k&&(nsLev(w,t,k)<=k||(t.length>w.length&&nsLev(w,t.slice(0,w.length),k)<=k)))best=Math.max(best,1)}
    if(!best)return 0;sc+=best}
  if(qf&&full.includes(qf))sc+=10;if(qf&&full.startsWith(qf))sc+=5;return sc}

/* ===== musica classica: colore diverso nell'elenco dei brani ===== */
{const _nc=nsCard;nsCard=function(i){const h=_nc.apply(this,arguments);return REP(i)=='cls'?h.replace('class="nstc"','class="nstc nscls" title="'+esc(nsrL('Musica classica: appendice sperimentale, fuori dalle statistiche','Classical music: experimental appendix, left out of the statistics'))+'"'):h}}
{const st=document.createElement('style');st.textContent='.nstc.nscls{background:#f3eefb!important;border-color:#b9a3e3!important}.nstc.nscls b{color:#5b3d9a}.nstc.nscls small::after{content:" · '+(typeof LANG!='undefined'&&LANG=='en'?'classical':'classica')+'";color:#7a5cc0}';document.head.appendChild(st)}
/* Statistiche › Mappa delle modulazioni: i 10 percorsi più frequenti in più colonne */
{const st=document.createElement('style');st.textContent='#s-body section.gsec:first-of-type .ctab{display:block;border:0}#s-body section.gsec:first-of-type .ctab tbody{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}#s-body section.gsec:first-of-type .ctab tr{display:flex;flex-direction:column;gap:2px;background:var(--card,#faf8f3);border:1px solid var(--line,#e3e0d8);border-radius:10px;padding:8px 12px}#s-body section.gsec:first-of-type .ctab td{border:0;padding:0}#s-body section.gsec:first-of-type .ctab td:first-child{font-weight:700;font-size:15px}#s-body section.gsec:first-of-type .ctab td:last-child{font-size:13px;color:var(--mute,#5f646b)}';document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent='.nsmods{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px}.nsmods input{width:min(360px,60vw);accent-color:#c0392b}#ns-modn{font-size:13px;min-width:12em}';document.head.appendChild(st)}
/* Mappa delle modulazioni: colore delle frecce a gradiente, dalla più diffusa (rosso scuro) alla più rara (giallo) */
const NSMG=['#7a1020','#9e1b2a','#c0392b','#d85a30','#e5793a','#ee9a45','#f3b955','#f5d06a'];
{const _mm=modMapSVG;modMapSVG=function(top){let h=_mm.apply(this,arguments);try{const M=buildMods(),n=Math.max(1,Math.min(top,M.edges.length)),idx={};M.edges.slice(0,n).forEach((e,i)=>{idx[e.a.pc+e.a.mode+'>'+e.b.pc+e.b.mode]=i});
  const bk=i=>n<=1?0:Math.round(i/(n-1)*(NSMG.length-1));
  h=h.replace(/style="stroke-width:([\d.]+)" marker-end="url\(#mma\)" data-edge="([^"]+)"/g,(m,w,id)=>{const b=bk(idx[id]||0);return `style="stroke-width:${w};stroke:${NSMG[b]}" marker-end="url(#mma${b})" data-edge="${id}"`});
  h=h.replace('</defs>',NSMG.map((c,b)=>`<marker id="mma${b}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="${c}"/></marker>`).join('')+'</defs>');
  h+=`<div class="nsmgl"><span class="note">${nsrL('più diffuse','most common')}</span><i style="background:linear-gradient(90deg,${NSMG.join(',')})"></i><span class="note">${nsrL('meno comuni','least common')}</span></div>`}catch(e){console.error(e)}return h}}
{const st=document.createElement('style');st.textContent='.nsmgl{display:flex;align-items:center;justify-content:center;gap:8px;margin:4px 0 0}.nsmgl i{display:block;width:180px;height:10px;border-radius:5px}.mmarr{opacity:.9}';document.head.appendChild(st)}
/* tappa19 (24/12): "?" mancanti in modalità aiuto + rulli animati e circolo in dissolvenza incrociata */
try{const A=[
['#nscrumb','Il percorso fino a qui: clic su un pezzo per tornare indietro.','Where you are: click a step to go back.'],
['#nsh-zr','Zoom: da tutto il brano (a sinistra) al dettaglio di poche battute.','Zoom: from the whole tune (left) to a few bars in detail.'],
['#nsh-play','Ascolta l\'esempio: la mappa segue la musica.','Listen to the example: the map follows the music.'],
['.nsh-sent','Un assaggio dei Sentieri armonici: da ogni accordo, le strade che i brani prendono più spesso.','A taste of Harmonic paths: from each chord, the roads tunes take most often.'],
['#v-home h2.nsh-ph','Le idee su cui si basa il metodo.','The ideas behind the method.'],
['#v-home h2.nsh-ph:last-of-type','Scegli da dove cominciare: ogni riquadro porta alla schermata giusta.','Choose where to start: each box opens the right screen.'],
['#ns-srch','Cerca per titolo, autore o cadenza. Funziona anche con le parole in un altro ordine e con piccoli errori di battitura.','Search by title, composer or cadence. Word order and small typos don\'t matter.'],
['.nssort','Metti prima i brani con più di un certo ingrediente armonico: dominanti secondarie, regioni lontane, cadenze evitate…','Put first the tunes with more of one harmonic ingredient: secondary dominants, far keys, avoided cadences…'],
['.nsbf','Preferiti e filtri: genere, stile, metro.','Favourites and filters: genre, style, metre.'],
['#ns-qbc','Qual è il brano? Ascolti il giro armonico di un brano che conosci e provi a riconoscerlo.','Name that tune: hear the chords of a tune you know and try to recognise it.'],
['.nslv h3','I brani sono divisi in 5 livelli di difficoltà.','Tunes are split into 5 difficulty levels.'],
['svg.nsc5m','Piccolo circolo delle quinte: la casa è in alto, in rosso le tonalità toccate o la meta della cadenza.','Small circle of fifths: home at the top, keys visited or the cadence target in red.'],
['#ns-rip','Un quiz solo sulle cadenze che hai sbagliato di più.','A quiz on the cadences you missed most.'],
['#ns-rulli [data-nsrd="sp"]','Rullo della spinta: l\'accordo che crea l\'attesa. Giralo con un clic sopra o sotto, la rotella, le frecce o trascinando.','Push drum: the chord that builds the expectation. Turn it by clicking above or below, with the wheel, the arrow keys or by dragging.'],
['#ns-rulli [data-nsrd="ar"]','Rullo dell\'arrivo: dove va la spinta.','Arrival drum: where the push goes.'],
['#ns-rulli .nsr-b','Tasto tondo: aggiunge una variante quando la teoria lo permette (il II prima del V7, il IV minore, maggiore/minore all\'arrivo).','Round button: adds a variant when theory allows it (the II before the V7, minor IV, major/minor arrival).'],
['#ns-rulli .nsr-pills','Risolve o evitata. Con "evitata" compare un rullo per scegliere dove arriva invece.','Resolves or avoided. With "avoided" a drum appears to choose where it lands instead.'],
['#ns-rulli .nsr-c5','Il percorso della cadenza sul circolo delle quinte.','The cadence\'s path on the circle of fifths.'],
['#ns-rulli .nsr-res','La cadenza scelta, con accordi e gradi. Clic per aprire la sua lezione o la voce del catalogo.','The chosen cadence, with chords and degrees. Click to open its lesson or catalogue entry.'],
['#ns-rulli .nsr-sbtn','Se conosci già il nome della cadenza, cercala qui.','If you already know the cadence\'s name, search for it here.'],
['.qgrp.nsqg','Corso guidato (lezioni in ordine) o Tutte le cadenze (il catalogo completo).','Guided course (lessons in order) or All cadences (the full catalogue).'],
['#cadnav','Filtri avanzati: mostra solo alcune famiglie di cadenze.','Advanced filters: show only some cadence families.'],
['.nstr1','Apre la Scelta libera con questa cadenza, per allenarti.','Opens Free choice with this cadence, to practise.'],
['.fhead .chips','Varianti della cadenza (con il II, senza, evitata…): ogni scelta mostra i suoi esempi.','Variants of the cadence (with the II, without, avoided…): each choice shows its own examples.'],
['details.exf','Restringi gli esempi da ascoltare.','Narrow down the examples to listen to.'],
['.exl .acts','Come ascoltare l\'esempio: tutto, solo la cadenza, la tonica, i bassi, basso + accordo o arpeggio.','How to listen: everything, cadence only, tonic, bass, bass + chord or arpeggio.'],
['.nsx5','Cinque brani, uno per livello, dove questa cadenza torna spesso.','Five tunes, one per level, where this cadence comes back often.'],
['.thead .hd button.q','Perché questo brano è a questo livello.','Why this tune has this level.'],
['.tinfo-b','Informazioni sul brano: autore, fonti, link per ascoltarlo.','About the tune: composer, sources, links to listen.'],
['.fbstar','Aggiungi ai preferiti.','Add to favourites.'],
['details.fbmore','Il tuo parere: segnala un errore o di\' quanto ti è sembrato difficile.','Your opinion: report a mistake or say how hard it felt.'],
['#ns-bartr','Studia il brano da questa barra: Analisi, Trova gli accordi, Trascrivi, Canta le guide tones.','Study the tune from this bar: Analysis, Find the chords, Transcribe, Sing the guide tones.'],
['.nstpx','Le cadenze di questo brano: clic per la loro voce nel catalogo.','This tune\'s cadences: click for their catalogue entry.'],
['#tp-g2l','Vista: striscia o griglia.','View: strip or grid.'],
['#ns-tz','Zoom della mappa tonale: da tutto il brano al dettaglio.','Key map zoom: from the whole tune to the detail.'],
['.cmopt','Opzioni di visualizzazione.','Display options.'],
['#ns-trk','Curve di ascolto: come sale e scende la tensione. Clic sui pallini della legenda per mostrare o nascondere una linea.','Listening curves: how tension rises and falls. Click the legend dots to show or hide a line.'],
['#t-rec','Brani vicini: brani con un\'armonia simile.','Nearby tunes: tunes with similar harmony.'],
['#v-tu .nsgh','Le tue cose restano solo su questo dispositivo: per portarle altrove usa "Salva in un file".','Your things stay on this device only: use "Save to a file" to move them.'],
['#ns-cls','Codice classe: l\'insegnante condivide esercizi con gli studenti.','Class code: the teacher shares exercises with students.'],
['#ns-stath','Statistiche su tutto il repertorio. Jazz | Pop cambia genere; passa sopra le barre per i numeri.','Statistics on the whole repertoire. Jazz | Pop switches genre; hover the bars for numbers.'],
['.stcls','Escludi la musica classica dai conteggi (attivo all\'inizio).','Leave classical music out of the counts (on by default).'],
['#st-top','Sposta il cursore: dalle modulazioni più frequenti alle più rare, le frecce si infittiscono.','Move the slider: from the most frequent modulations to the rarest; arrows get denser.']];
 const it=HINTS.it,en=HINTS.en||HINTS.it;A.forEach(([s,i,e])=>{it.push([s,i]);if(en!==it)en.push([s,e])})}catch(e){console.error(e)}

/* Laura 24/12: arrivo con tasto "M.I." sotto il rullo (cambia l'accordo nel rullo); "evitata" a destra dell'arrivo, rullo figlio allineato a destra */
function nsrNames(S){const L=[];S.forEach(s=>s.arr.forEach((a,ai)=>a.cs.forEach((c,mi)=>L.push({s:s.k,ai,mi,g:a.g,c,iv:0,n:humName(c)}))));
  S.forEach(s=>{if(s.alt){const i=L.findIndex(x=>x.s==s.k);L.splice(i+1,0,{s:s.k,ai:0,mi:0,g:'I',c:s.alt,iv:1,n:humName(s.alt)})}});return L}
function nsrNameIdx(L,st){const iv=st.s.alt&&NSR.ivm?1:0;let k=L.findIndex(x=>x.s==st.s.k&&x.ai==st.ai&&x.mi==st.mi&&x.iv==iv);return k<0?Math.max(0,L.findIndex(x=>x.s==st.s.k)):k}
function nsrMI(c){return c.g=='I'&&!!c.minor}
nsrRender=function(){const g=$('v-cad');if(!g)return;let w=$('ns-rulli');const q=g.querySelector('.qgrp.nsqg');if(!w||!g.contains(w)){w&&w.remove();w=document.createElement('div');w.id='ns-rulli';if(q)q.insertAdjacentElement('afterend',w);else g.insertBefore(w,g.firstChild)}
  let st;try{st=nsrState()}catch(e){console.error(e);return}const{S,s,ai,a,both,mi}=st,O='#E07A1F',B='#2F6FCF';
  const canII=s.k=='V'||s.k=='subV',canEv=canII,iiv=NSR.ii[s.k]||0;if(!canEv)NSR.ev=0;
  const spB=canII?nsrBadge('II',iiv>0,'l','ii',nsrL('Aggiungi il II prima','Add the II before')):s.k=='IV'&&s.alt?nsrBadge('M.I.',!!NSR.ivm,'l nsr-bpur','ivm',nsrL('Interscambio modale: IV minore, preso dalla tonalità parallela','Modal interchange: minor IV, borrowed from the parallel key')):s.k=='bVII7'?nsrBadge('IVm7',!!NSR.bdii,'l','bdii',nsrL('IVm7 prima (backdoor)','IVm7 before (backdoor)')):'';
  const arB=(both?(st.a.g=='I'?`<button type="button" class="nsr-b nsr-bmi${nsrMI(st.c)?' on':''}" data-nsr="mode" title="${esc(nsrL('Interscambio modale: arrivo su I minore, preso dalla tonalità parallela','Modal interchange: arrival on minor I, borrowed from the parallel key'))}" aria-pressed="${nsrMI(st.c)}">M.I.</button>`:`<button type="button" class="nsr-b nsr-bmi nsr-bmm" data-nsr="mode" title="${esc(nsrL('Arrivo maggiore o minore','Major or minor arrival'))}">${st.c.minor?'m':'M'}</button>`):'')+(canEv?`<button type="button" class="nsr-b nsr-bev${NSR.ev?' on':''}" data-nsr="evt" title="${esc(nsrL('Cadenza evitata: non arriva dove ci si aspetta','Avoided cadence: it does not land where expected'))}" aria-pressed="${!!NSR.ev}">E</button>`:'');
  const seq=nsrSeq(st);
  const iiItems=['—','IIm7','IIm7(b5)'];
  const left=canII&&iiv?`<div class="nsr-kid nsr-kidl">${nsrDrum('iix',iiItems,iiv,O,nsrL('prima del V7','before the V7'),'',true)}<i class="nsr-cn"></i></div>`:'';
  const ev=nsrEvOpts(st.c);
  const evKid=NSR.ev?`<div class="nsr-kid nsr-kidr nsr-kidr2"><i class="nsr-cn"></i>${nsrDrum('evx',ev.map(o=>o.l),NSR.evx%ev.length,B,nsrL('arriva invece su','lands instead on'),'',true)}</div>`:'';
  const arItems=s.arr.map((x,i)=>i==ai?nsrTgLab(st.c):(x.cs[NSR.mode[s.k+x.g]||0]?nsrTgLab(x.cs[NSR.mode[s.k+x.g]||0]):x.g));
  w.innerHTML=`<div class="nsr-hd"><h3>${nsrL('Scegli la cadenza','Choose the cadence')}</h3><span class="note">${nsrL('Gira i rulli: spinta e arrivo. I tasti sui rulli aggiungono una variante quando la teoria lo permette.','Turn the drums: push and arrival. The buttons on the drums add a variant when theory allows it.')}</span></div>
  <div class="nsr-body"><div class="nsr-pick">${left}${nsrDrum('sp',S.map(x=>x.lab),S.indexOf(s),O,nsrL('SPINTA','PUSH'),spB)}
   <div class="nsr-col2${canEv?' nsr-hasev':''}">${nsrDrum('ar',arItems,ai,B,NSR.ev?nsrL('ARRIVO ATTESO','EXPECTED ARRIVAL'):nsrL('ARRIVO','ARRIVAL'),arB)}</div>${evKid}<i class="nsr-sep"></i>${(()=>{const L=nsrNames(S),k=nsrNameIdx(L,st),sfx=(iiv?' · '+nsrL('con il II','with the II'):'')+(NSR.ev?' · '+nsrL('evitata','avoided'):'');return nsrDrum('nm',L.map((x,i)=>x.n+(i==k?sfx:'')),k,'#5f646b',nsrL('NOME','NAME'),'',false).replace('class="nsr-drum','class="nsr-drum nsr-nm')})()}</div>
   ${nsrCircle(st,seq)}</div>${nsrStrip(st,seq)}`;
  try{const P='#7B4FC9',mi=both&&nsrMI(st.c),hdM=canII&&iiv==2&&!st.c.minor&&st.c.g=='I';const ivm=s.k=='IV'&&s.alt&&NSR.ivm;if(ivm){const d=w.querySelector('[data-nsrd="sp"]');d&&d.classList.add('nsr-mi');w.querySelectorAll('.nsr-ks').forEach(x=>x.classList.add('nsr-kmi'))}
   if(mi){const d=w.querySelector('[data-nsrd="ar"]');d&&d.classList.add('nsr-mi');w.querySelectorAll('.nsr-ka').forEach(x=>x.classList.add('nsr-kmi'))}
   if(hdM){const d=w.querySelector('[data-nsrd="iix"]');d&&d.classList.add('nsr-mi');w.querySelectorAll('.nsr-kp').forEach(x=>{if(/m7\(b5\)|ø/.test(x.textContent))x.classList.add('nsr-kmi')})}
   const rt=w.querySelector('.nsr-rt');if(rt&&(mi||hdM||ivm))rt.insertAdjacentHTML('beforeend',` <span class="nsr-mitag">${nsrL('interscambio modale','modal interchange')}</span>`)}catch(e){console.error(e)}
  w.querySelectorAll('[data-nsrgo]').forEach(x=>x.dataset.nsrcat='1');const go=w.querySelector('.nsr-go');if(go)go.innerHTML=`${nsrL('Apri la scheda nel catalogo: esempi da ascoltare e lezione','Open its catalogue entry: examples and lesson')} <span aria-hidden="true">→</span>`;
  document.body.classList.toggle('nsgq-on',!!NSR.search)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-rulli [data-nsr="evt"]');if(!b)return;e.stopPropagation();NSR.ev=NSR.ev?0:1;NSR.evx=0;nsrRender()},true);
{const st=document.createElement('style');st.textContent=`#ns-rulli .nsr-bmi{top:auto;bottom:-13px;left:50%;margin:0 0 0 -19px;width:38px;border-radius:12px;font-size:10px}
#ns-rulli .nsr-bev{right:-12px;left:auto}#ns-rulli .nsr-drum:not(.nsr-ch)>.nsr-bl,#ns-rulli .nsr-bev{top:50%}
.nsr-hasev{margin-right:4px}
#ns-rulli .nsr-bmi,#ns-rulli .nsr-bpur{--c:#7B4FC9}#ns-rulli .nsr-bpur{width:34px;left:-17px;border-radius:12px;font-size:9.5px}#ns-rulli .nsr-bmi.nsr-bmm{--c:#2F6FCF;width:26px;margin-left:-13px}#ns-rulli .nsr-drum.nsr-mi .nsr-r.nsr-s{color:#7B4FC9;background:#f1ebfb}#ns-rulli .nsr-ch.nsr-mi .nsr-r.nsr-s{background:#f6f1fd;border-color:#c9b5ec}
.nsr-seq .nsr-cb.nsr-kmi{border-color:#7B4FC9;background:#f3eefb}.nsr-seq .nsr-cb.nsr-kmi span{color:#7B4FC9}
.nsr-mitag{font:600 11px Inter,sans-serif;color:#7B4FC9;background:#f3eefb;border-radius:10px;padding:2px 8px;margin-left:6px;vertical-align:2px}#ns-rulli .nsr-kid{margin-top:27px}#ns-rulli .nsr-kidr.nsr-kidr2{margin-top:27px;margin-left:-2px}#ns-rulli .nsr-kid .nsr-lab{order:0;margin:0 0 4px}#ns-rulli .nsr-kid .nsr-cn{margin-top:54px}.nsr-col2 .nsr-drum{margin-bottom:14px}`;document.head.appendChild(st)}
/* rulli animati */
function nsrDrum(id,items,sel,col,lab,badge,child){const n=items.length,row=dy=>items[((sel+dy)%n+n)%n];
  return `<div class="nsr-col"><div class="nsr-lab" style="color:${col}">${lab}</div><div class="nsr-drum${child?' nsr-ch':''}" data-nsrd="${id}" tabindex="0" role="listbox" aria-label="${esc(lab)}" style="--c:${col}"><div class="nsr-clip"><div class="nsr-win">
    ${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:-1">${esc(row(-2))}</button>`:'<span class="nsr-r nsr-o"></span>'}${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:-1">${esc(row(-1))}</button>`:'<span class="nsr-r nsr-o"></span>'}<div class="nsr-r nsr-s" role="option" aria-selected="true">${esc(row(0))}</div>${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:1">${esc(row(1))}</button>`:'<span class="nsr-r nsr-o"></span>'}${n>1?`<button type="button" class="nsr-r nsr-o" data-nsr="${id}:1">${esc(row(2))}</button>`:'<span class="nsr-r nsr-o"></span>'}</div></div>${badge||''}</div></div>`}
{const _st=nsrStep;nsrStep=function(id,d){NSR._an=[id,d];try{_st.apply(this,arguments)}finally{NSR._an=null}}}
{const _r=nsrRender;nsrRender=function(){const w=$('ns-rulli'),old=w&&w.querySelector('.nsr-c5'),oh=old&&old.outerHTML,an=NSR._an,red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r=_r.apply(this,arguments);if(red)return r;
  try{const w2=$('ns-rulli');if(!w2)return r;
   if(an){const dr=w2.querySelector(`[data-nsrd="${an[0]}"] .nsr-win`);if(dr){const h=dr.querySelector('.nsr-s').offsetHeight;dr.style.transition='none';dr.style.transform=`translateY(${an[1]*h}px)`;dr.offsetHeight;dr.style.transition='transform .26s cubic-bezier(.2,.8,.3,1)';dr.style.transform=''}
    const lab=w2.querySelector(`[data-nsrd="${an[0]}"] .nsr-s`);}
   const nw=w2.querySelector('.nsr-c5');if(old&&nw&&oh!==nw.outerHTML){const body=nw.parentElement,br=body.getBoundingClientRect(),nr=nw.getBoundingClientRect();
    const tmp=document.createElement('div');tmp.innerHTML=oh.replace(/id="nsrah"/,'id="nsrah-o"').replace(/url\(#nsrah\)/g,'url(#nsrah-o)');const ov=tmp.firstChild;
    body.style.position='relative';Object.assign(ov.style,{position:'absolute',left:(nr.left-br.left)+'px',top:(nr.top-br.top)+'px',margin:0,pointerEvents:'none',transition:'opacity .45s ease',opacity:1});ov.removeAttribute('role');ov.setAttribute('aria-hidden','true');
    body.appendChild(ov);nw.style.transition='none';nw.style.opacity=0;nw.offsetHeight;nw.style.transition='opacity .45s ease';nw.style.opacity=1;requestAnimationFrame(()=>{ov.style.opacity=0});setTimeout(()=>ov.remove(),500)}
   const s1=w2.querySelector('.nsr-res');if(s1&&an){s1.animate([{opacity:.35},{opacity:1}],{duration:300,easing:'ease-out'})}
  }catch(e){console.error(e)}return r}}
{const st=document.createElement('style');st.textContent=`.nsr-clip{position:absolute;inset:0;overflow:hidden;border-radius:10px}.nsr-win{position:absolute;left:0;right:0;top:-44px;height:220px;display:flex;flex-direction:column;will-change:transform}
.nsr-clip::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#fff,rgba(255,255,255,0) 28%,rgba(255,255,255,0) 72%,#fff);opacity:.6}
.nsr-ch .nsr-win{top:-26px;height:130px}.nsr-ch .nsr-clip::after{background:none}`;document.head.appendChild(st)}
/* Laura 24/12: in Brano niente interruttore "Guide tones" nell'intestazione: si accendono solo da "Canta le guide tones" */
{const st=document.createElement('style');st.textContent='#t-body .tabs [data-v="voices"]{display:none!important}';document.head.appendChild(st)}
/* Laura 24/12: in Componi la stessa grafica a frecce di Brano › Accordi (Analisi) */
function nsCpS(){const tl=cpTimeline().filter(x=>x.t!=null).sort((a,b)=>a.abs-b.abs),s=[];let lastB=-1;
  tl.forEach((x,i)=>{const nx=tl[i+1],pv=tl[i-1],role=cpRoleT(x.t,nx&&nx.t),deg=cpDeg(x.t),c=[cpSym(x.t),x.abs,x.dur||4,deg,role,'','','','',0,0,[],''];
   c[12]=CP.blocks[x.b]?CP.blocks[x.b].lab:'';
   if((role=='v'||role=='bd')&&nx){c[6]='t';c[10]=1}
   if(pv){const pr=cpRoleT(pv.t,x.t);if((pr=='v'||pr=='bd')&&!/^I(?![IV])/.test(deg)&&role!='ii'){c[6]=c[6]||'t';c[8]='I'}}
   s.push(c)});
  const tot=CP.blocks.reduce((a,b)=>a+b.bars,0),le=s.length?Math.max(...s.map(c=>c[1]+c[2])):0,nb=Math.min(tot,Math.max(4,Math.ceil(le/16)*4));return{S:{bpb:4,beats:nb*4,s},nb}}
function nsCpG2(){const g=document.querySelector('#cp-body .cpgiro');if(!g)return;let box=$('ns-cpg2');
  const on=store.get('jc-cpg2','1')!=='0';
  const acts=g.querySelector('.cpacts');if(acts&&!$('ns-cpg2b'))acts.insertAdjacentHTML('beforeend',`<button id="ns-cpg2b" class="swb${on?' on':''}" aria-pressed="${on}" title="${esc(nsIt()?'Mostra il giro con la grafica a frecce di Analisi':'Show the progression with the arrow graphics of Analysis')}"><span class="sw" aria-hidden="true"></span>${esc(nsIt()?'Frecce':'Arrows')}</button>`);
  if(!on){box&&box.remove();return}
  const{S,nb}=nsCpS();if(!S.s.length){box&&box.remove();return}
  if(!box){box=document.createElement('div');box.id='ns-cpg2';box.className='g2v';const st=g.querySelector('.cprow');(st?st.parentNode:g).insertBefore(box,st||g.firstChild)}
  const tr0=transpose,i0=TU.i;transpose=false;try{box.innerHTML=g2Html(S,CP.key,CP.mode=='m'?'m':'M',4,nb,4)}catch(e){console.error(e);box.remove()}finally{transpose=tr0;TU.i=i0}}
{const _rc=renderCompose;renderCompose=async function(){const r=await _rc.apply(this,arguments);try{nsCpG2()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-cpg2b');if(!b)return;const on=store.get('jc-cpg2','1')!=='0';store.set('jc-cpg2',on?'0':'1');b.classList.toggle('on',!on);b.setAttribute('aria-pressed',!on);nsCpG2()});
{const st=document.createElement('style');st.textContent='#ns-cpg2{margin:4px 0 12px;max-width:760px}#ns-cpg2 svg{width:100%;height:auto;display:block;margin-bottom:4px}';document.head.appendChild(st)}

/* Laura 24/12: il circolo mostra le TONALITÀ, non le fondamentali degli accordi. II–V–I in Do = solo Do; V7/II = casa Do + freccia verso Re minore; evitata = meta attesa tratteggiata */
nsrCircle=function(st,seq){const cx=110,cy=110,R=82,NR=13,f=v=>v.toFixed(1);const P=pc=>{const i=(((pc*7)%12)+12)%12,a=(-90+i*30)*Math.PI/180;return[cx+R*Math.cos(a),cy+R*Math.sin(a)]};
  const inw=(p,d)=>{const vx=cx-p[0],vy=cy-p[1],l=Math.hypot(vx,vy);return[p[0]+vx/l*d,p[1]+vy/l*d]};
  const arrow=(a,b,dash,col)=>{const A=P(a),B=P(b),S=inw(A,NR+2),E=inw(B,NR+3),C1=inw(A,58),C2=inw(B,58);return `<path d="M${f(S[0])} ${f(S[1])}C${f(C1[0])} ${f(C1[1])} ${f(C2[0])} ${f(C2[1])} ${f(E[0])} ${f(E[1])}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"${dash?' stroke-dasharray="5 4"':' marker-end="url(#nsrah2)"'}/>`};
  const tg=((nsrPc(st.c)%12)+12)%12,ev=!!NSR.ev&&(st.s.k=='V'||st.s.k=='subV'),B='#2F6FCF';
  let h=`<svg viewBox="-12 -14 244 248" class="nsr-c5" role="img" aria-label="${nsrL('Circolo delle quinte: tonalità toccate','Circle of fifths: keys touched')}"><defs><marker id="nsrah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="${B}"/></marker></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d9d6cf"/>`;
  for(let pc=0;pc<12;pc++){const[x,y]=P(pc),i=(pc*7)%12,isT=pc==tg,isH=pc==0&&tg!=0;
    const fill=isT&&!ev?B:'#fff',stc=isT?B:isH?'#1b1e22':'#d9d6cf',tc=isT&&!ev?'#fff':isT?B:isH?'#1b1e22':'#5f646b';
    h+=`<circle cx="${f(x)}" cy="${f(y)}" r="${NR}" fill="${fill}" stroke="${stc}" stroke-width="${isT||isH?2:1.5}"${isT?' class="nsr-tg"':''}${isT&&ev?' stroke-dasharray="3 2.5"':''}/><text x="${f(x)}" y="${f(y+3.5)}" text-anchor="middle" font-size="9.5" font-weight="${isT||isH?700:500}" fill="${tc}">${NSR_C5[i]}${isT&&st.c.minor&&tg!=0?'m':''}</text>`}
  if(tg!=0)h+=arrow(0,tg,ev,B);
  const[hx,hy]=P(0);if(tg!=0)h+=`<text x="${f(hx)}" y="${f(hy-18)}" text-anchor="middle" font-size="8.5" fill="#5f646b">${nsrL('casa','home')}</text>`;
  if(ev){const[x,y]=P(tg);h+=`<text x="${f(x)}" y="${f(y+(y>cy?26:-18))}" text-anchor="middle" font-size="8.5" fill="${B}">${nsrL('attesa','expected')}</text>`}
  return h+'</svg>'};

{const _s2=nsrStep;nsrStep=function(id,d){if(id!='nm')return _s2.apply(this,arguments);const st=nsrState(),L=nsrNames(st.S),k=nsrNameIdx(L,st),x=L[((k+d)%L.length+L.length)%L.length];
  NSR.sp=x.s;NSR.arr[x.s]=x.ai;NSR.mode[x.s+x.g]=x.mi;NSR.ivm=x.iv;NSR.ev=0;NSR._an=[id,d];try{nsrRender()}finally{NSR._an=null}}}
{const st=document.createElement('style');st.textContent=`#ns-rulli .nsr-nm{width:170px}#ns-rulli .nsr-nm .nsr-r{font-size:11px;line-height:1.2;padding:0 8px;white-space:normal;text-align:center}#ns-rulli .nsr-nm .nsr-r.nsr-s{font-size:12.5px;color:#1b1e22;background:#f0eee9}
.nsr-sep{align-self:stretch;width:1px;background:#e3e0d8;margin:22px 6px 0 10px}`;document.head.appendChild(st)}

/* Laura 24/12: i rulli stanno in Cadenze › Tutte le cadenze, non nel Corso guidato (lì torna "Cerca una cadenza") */
{const mount=()=>{if(/^#(cad|cadences|expert|quiz|cadenza-)/.test(location.hash)||($('v-cad')&&!$('v-cad').hidden&&$('v-cad').getClientRects().length)){try{nsrRender()}catch(e){console.error(e)}}};
 addEventListener('hashchange',()=>setTimeout(mount,120));setTimeout(mount,400);
 const st=document.createElement('style');st.textContent='#ns-gtools label,#ns-gtools #ns-gq{display:inline-block!important}#l-guided #ns-rulli{display:none}#v-cad #ns-rulli{margin:6px 0 16px}';document.head.appendChild(st)}
/* Laura 24/12 12:01: correzioni dei percorsi 1-4 */
{const _r19=route;window.removeEventListener('hashchange',_r19);
 route=function(){let h=location.hash;
  const RD={'#labpick':(typeof NS!='undefined'&&NS.pick=='trascrivi')?'#lab-trascrivi':'#lab-segui','#scad':'#cad','#lab':'#learn'};if(RD[h]){history.replaceState(null,'',RD[h]);h=RD[h]}
  if(h=='#miei-giri'){TL.rep='my';TL.q='';TL.lv=0;TU.i=-1;history.replaceState(null,'','#tunes');const r=_r19.apply(this,arguments);history.replaceState(null,'','#miei-giri');return r}
  if(h=='#quiz-brano'){const r=_r19.apply(this,arguments);history.replaceState(null,'','#quiz-brano');try{nsNav('brani')}catch(e){}return r}
  if(h=='#learn'&&typeof CO!='undefined'&&CO.mode=='brano'){CO.mode='guided';store.set('jc-lmode','guided')}
  const m=h.match(/^#brani-con-(.+)$/);if(m){const r=_r19.apply(this,arguments);history.replaceState(null,'',h);return r}
  return _r19.apply(this,arguments)};
 window.addEventListener('hashchange',route)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-my,[data-nscpmy]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();location.hash='miei-giri'},true);
{const _rl=renderLearn;renderLearn=function(){const r=_rl.apply(this,arguments);try{if(CO.mode=='brano'){nsNav('brani');if(location.hash=='#learn')history.replaceState(null,'','#quiz-brano')}}catch(e){}return r}}
{const _rb=renderBrani;renderBrani=function(){const r=_rb.apply(this,arguments);try{const h=location.hash;if(NS.bcad&&(h=='#brani'||h==''))history.replaceState(null,'','#brani-con-'+encodeURIComponent(NS.bcad));else if(!NS.bcad&&/^#brani-con-/.test(h))history.replaceState(null,'','#brani')}catch(e){}return r}}
{const st=document.createElement('style');st.textContent='#t-body .tback{display:none!important}';document.head.appendChild(st)}
/* Laura 24/12 12:07: "Studia questo brano" solo nella barra degli accordi (Analisi, Trova gli accordi, Trascrivi, Canta le guide tones) */
function nsStudyBar(){const bar=$('cmpbar'),gs=$('tp-gs'),it=nsIt();
  if((!bar||!gs)&&typeof TU!='undefined'&&TU.view=='voices'){const ac=document.querySelector('#t-view .acts');if(ac&&!$('ns-bargt'))ac.insertAdjacentHTML('afterbegin',`<button type="button" id="ns-bargt" class="on" data-nsact="gt" title="${esc(it?'Spegni le guide tones e torna agli accordi':'Turn guide tones off and go back to the chords')}">${esc(it?'Canta le guide tones':'Sing the guide tones')} ✕</button>`);return}
  if(!bar||!gs)return;
  if(!$('ns-bartr')){gs.insertAdjacentHTML('afterend',`<button type="button" id="ns-bartr" title="${esc(it?'Trascrivi tutto il brano, a orecchio':'Transcribe the whole tune by ear')}">${esc(it?'Trascrivi':'Transcribe')}</button><button type="button" id="ns-bargt" data-nsact="gt" title="${esc(it?'Canta la 3ª e la 7ª di ogni accordo':'Sing the 3rd and 7th of each chord')}">${esc(it?'Canta le guide tones':'Sing the guide tones')}</button>`)}
  try{nsActSync()}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ns-bartr');if(!b)return;const t=$('ns-trasc');if(t)t.click()});
{const _rt=renderTune;renderTune=async function(){const r=await _rt.apply(this,arguments);try{nsStudyBar()}catch(e){console.error(e)}setTimeout(()=>{try{nsStudyBar()}catch(e){}},150);return r}}
{const st=document.createElement('style');st.textContent='#ns-tp .nstpa.nsact,#ns-tp .nstpx>h3:first-child{display:none!important}#ns-bargt.on{background:var(--ink,#1b1e22);color:#fff}';document.head.appendChild(st)}
/* Laura 24/12 12:13: Mappa delle modulazioni, animazione da 0 frecce al valore del cursore */
{const _ms=nsModSlider;nsModSlider=function(){const was=$('st-top')&&$('st-top').tagName=='SELECT';const r0=_ms.apply(this,arguments);
  try{const r=$('st-top');if(!was||!r||r.tagName!='INPUT'||matchMedia('(prefers-reduced-motion: reduce)').matches)return r0;const goal=+r.value;if(goal<2)return r0;
   const map=$('st-map');let stop=false;r.addEventListener('pointerdown',()=>stop=true,{once:true});r.addEventListener('keydown',()=>stop=true,{once:true});
   const run=()=>{const t0=performance.now(),D=Math.min(2600,700+goal*55);let last=0;const step=t=>{if(stop||!r.isConnected)return;const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,2.2),n=Math.max(1,Math.round(e*goal));if(n!==last){last=n;r.value=n;r.dispatchEvent(new Event('input'))}if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
   r.value=1;r.dispatchEvent(new Event('input'));if(map)map.innerHTML=modMapSVG(0)||'';
   const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();run()}},{threshold:.35});io.observe(map||r)}catch(e){console.error(e)}return r0}}
/* Laura 24/12 12:12: impaginazione più compatta (righe con pochi elementi a sinistra) */
function nsCompact(){try{
  const sb=document.querySelector('#v-brani .nssort'),bf=document.querySelector('#v-brani .nsbf');if(sb&&bf&&bf.previousElementSibling===sb&&!sb.parentElement.classList.contains('nsrow1')){const w=document.createElement('div');w.className='nsrow1';sb.before(w);w.append(sb,bf)}
  const sr=$('ns-srch'),qc=$('ns-qbc');if(sr&&qc&&!sr.parentElement.classList.contains('nsrow3')&&qc.previousElementSibling===sr){const w=document.createElement('div');w.className='nsrow3';sr.before(w);w.append(sr,qc)}
  const lh=document.querySelector('#v-learn .lhead'),gt=$('ns-gtools');if(lh&&gt&&gt.parentElement!==lh){lh.appendChild(gt)}
  const cad=$('v-cad');if(cad){const h2=[...cad.children].find(x=>x.tagName=='H2'),cn=$('cadnav');if(h2&&cn&&!h2.parentElement.classList.contains('nsrow2')){const w=document.createElement('div');w.className='nsrow2';h2.before(w);w.append(h2,cn)}}
  const tu=$('v-tu');if(tu&&!tu.querySelector('.nsgrid2')){const hs=[...tu.querySelectorAll(':scope>h3.nsgh')];if(hs.length>=3){const g=document.createElement('div');g.className='nsgrid2';hs[1].before(g);[hs[1],hs[2]].forEach(h=>{const box=document.createElement('div');box.className='nsgcol';const nx=h.nextElementSibling;box.append(h);if(nx&&nx.classList.contains('nslab'))box.append(nx);g.appendChild(box)})}}
 }catch(e){console.error(e)}}
addEventListener('hashchange',()=>{setTimeout(nsCompact,150);setTimeout(nsCompact,700)});setTimeout(nsCompact,600);
{const _rb=renderBrani;renderBrani=function(){const r=_rb.apply(this,arguments);setTimeout(nsCompact,0);return r}}
{const _rl=renderLearn;renderLearn=function(){const r=_rl.apply(this,arguments);setTimeout(nsCompact,0);return r}}
{const _rtu=renderTu;renderTu=function(){const r=_rtu.apply(this,arguments);setTimeout(nsCompact,0);return r}}
{const st=document.createElement('style');st.textContent=`
.nsrow3{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:0 0 12px}.nsrow3>#ns-srch{flex:1 1 380px;margin:0!important}.nsrow3>#ns-qbc{flex:0 1 440px;margin:0!important}
.nsrow1{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin:0 0 6px}.nsrow1>.nssort,.nsrow1>.nsbf{margin:0}
#v-learn .lhead{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px}#v-learn .lhead #ns-gtools{flex:1 1 420px;margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;justify-content:flex-end}#v-learn .lhead #ns-gtools #ns-gq{max-width:300px}
.nsrow2{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin:0 0 10px}.nsrow2>h2{margin:0}.nsrow2>#cadnav{margin:0}
#ns-rulli .nsr-res{display:grid;grid-template-columns:1fr auto;column-gap:16px}#ns-rulli .nsr-res>*{grid-column:1/-1}#ns-rulli .nsr-res>.nsr-seq{grid-column:1}#ns-rulli .nsr-res>.nsr-go{grid-column:2;grid-row:2;align-self:end;margin:0}
#v-compose .cpsetup{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px}#v-compose .cpsetup>*{margin:0}#v-compose .cpsetup>.cpblocks{flex-basis:100%}
.gex{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px 12px}.gex>.gr{margin:0!important}
.nsgrid2{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}.nsgcol>.nslab{grid-template-columns:repeat(2,minmax(0,1fr))!important}@media(max-width:760px){.nsgrid2{grid-template-columns:1fr}}`;document.head.appendChild(st)}
/* 24/12 12:20 Laura: TUTTI i tasti ▶ delle cadenze diventano Pausa/Riprendi (prima solo Catalogo, Corso guidato e "Ascoltala nei brani") */
{const _bs19=nsBtnSync;nsBtnSync=function(){const b=NS.btn;if(b&&b.dataset.nsico&&!b.classList.contains('nsexp')){b.classList.add('nsexp');try{return _bs19.apply(this,arguments)}finally{b.classList.remove('nsexp')}}return _bs19.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');NS.btnCand=null;if(!b||b===NS.btn)return;
  if(b.closest('#cmpbar,#player,.player,#p-play,#p-stop'))return;const t=(b.dataset.ns0!=null?b.dataset.ns0.replace(/<[^>]*>/g,''):b.textContent).trim();
  if(!/^▶/.test(t)&&!b.matches('[data-a="cad"],[data-a="both"]'))return;if(t=='▶')b.dataset.nsico='1';NS.btnCand=b;setTimeout(()=>{if(NS.btnCand===b)NS.btnCand=null},0)},true);
{const _p19=play;play=function(){if(!NS.btnNext&&NS.btnCand){NS.btnNext=NS.btnCand}NS.btnCand=null;return _p19.apply(this,arguments)}}

/*TAPPA20>*/
/* ===== tappa 20 (24/12, Laura: "crea percorso Primi passi") =====
   Percorso per chi conosce gli accordi ma non i gradi e le cadenze. Pagina #primi-passi, in Cadenze prima del Corso guidato.
   Dieci lezioni in italiano, nove in inglese (13:58 Laura: aggiunte Colori = pop/jazz/7ª/estensioni/alterazioni, e Interscambio nei due sensi): ① ascolta ② prova (4 risposte giuste su 5). Solo brani già nel repertorio, letti da SONGS per titolo e accordi.
   I colori arrivano uno alla volta: verde (casa) lez. 1, rosso (tensione) lez. 2, rosa (preparazione) lez. 4. */
{
const X=(a,b)=>LANG=='it'?a:b;
/* brano, battuta, accordi (sigle originali): se la battuta non corrisponde si cerca la stessa successione nel brano */
const E=(t,b,c,cap,raw)=>({t,b,c:c.split(' '),cap,raw}); /* raw: note del dato, senza il voicing jazz dell'app (che aggiunge la 9 alle triadi) */
/* esempi costruiti (non da un brano): voci scritte a mano, uguali in tutto tranne il colore da sentire. min = casa in A minore */
const B=(cs,min)=>({built:1,min,cs});
const G={
  evPop:E('Every Breath You Take',1,'Ab Fm Db Eb Ab',4,1),arJazz:E('Arrivederci',3,'Abmaj7 Fm7 Bbm7 Eb7 Ab',4),
  chAlt:E('Cherokee',15,'Cm7 F7#5 Bb6'),
  wtMix:E('What Is This Thing Called Love',5,'Dm7b5 G7#5 Cmaj7'),hhMix:E('How High The Moon',12,'Am7b5 D7b9 Gmaj7'),agMix:E("After You've Gone",30,'Am7 D7 Gm7'),
  ioNomi:E('Io che amo solo te',1,'G Em Am7 D7 G'),amNomi:E('All Of Me',29,'Dm7 G7 C6'),
  /* note guida: basso + 3ª e 7ª */
  gSol:{...B([['G7',[43,59,65]]]),F:['O']},gDG:{...B([['Dm7',[50,60,65]],['G7',[43,59,65]]]),F:['S','D']},gGC:{...B([['G7',[43,59,65]],['Cmaj7',[48,59,64]]]),F:['D','T']},gCC:{...B([['Cm7',[48,58,63]],['C7',[48,58,64]]]),F:['O','O']},
  gMaj:B([['Dm7',[50,60,65]],['G7',[43,59,65]],['Cmaj7',[48,59,64]]]),gMin:B([['Bm7b5',[47,57,62]],['E7',[40,56,62]],['Am7',[45,55,60]]],1),
  alG:E('Autumn Leaves',1,'Cm7 F7 Bbmaj7 Ebmaj7',4),
  bTri:B([['Dm',[50,57,62,65],'IIm'],['G',[43,59,62,67],'V'],['C',[48,60,64,67],'I']]),
  b7:B([['Dm7',[50,60,65,69],'IIm7'],['G7',[43,59,65,67],'V7'],['Cmaj7',[48,59,64,67],'Imaj7']]),
  b13:B([['Dm9',[50,60,64,65,69],'IIm9'],['G13',[43,59,64,65,69],'V13'],['Cmaj9',[48,59,62,64,67],'Imaj9']]),
  bAlt:B([['Dm9',[50,60,64,65,69],'IIm9'],['G7(b9b13)',[43,59,63,65,68],'V7(b9b13)'],['Cmaj9',[48,59,62,64,67],'Imaj9']]),
  mMaj:B([['Dm7',[50,60,65,69],'IIm7'],['G9',[43,59,65,69],'V9'],['Cmaj7',[48,59,64,67],'Imaj7']]),
  mMix:B([['Dm7b5',[50,60,65,68],'IIm7b5'],['G7b9',[43,59,65,68],'V7b9'],['Cmaj7',[48,59,64,67],'Imaj7']]),
  nMin:B([['Bm7b5',[47,57,62,65],'IIm7b5'],['E7b9',[40,56,62,65],'V7b9'],['Am7',[45,55,60,64],'Im7']],1),
  nMix:B([['Bm7',[47,57,62,66],'IIm7'],['E9',[40,56,62,66],'V9'],['Am7',[45,55,60,64],'Im7']],1),
  atHome:E('Take The A Train',7,'C6 Dm7 G7 C6'),atStop:E('Take The A Train',1,'C6 D7#11 Dm7 G7'),atCad:E('Take The A Train',5,'Dm7 G7 C6'),atLong:E('Take The A Train',6,'G7 C6 Dm7'),
  ndHome:E('Night And Day',3,'Cmaj7 Abmaj7 G7 Cmaj7'),ndStop:E('Night And Day',3,'Cmaj7 Abmaj7 G7'),ndGo:E('Night And Day',2,'G7 Cmaj7 Abmaj7'),ndCad:E('Night And Day',11,'Em7 Eb07 Dm7 G7 Cmaj7'),
  amHome:E('All Of Me',29,'Dm7 G7 C6'),amHalf:E('All Of Me',29,'Dm7 G7'),
  pmHome:E('Piano Man',5,'C G/B F/A C/G F G9 C'),pmStop:E('Piano Man',1,'C G/B F/A C/G Fmaj7 C/E D7 G'),pmEnd:E('Piano Man',6,'F/A C/G F G9 C'),
  bbHome:E('Bye Bye Blackbird',1,'Fmaj7 Gm7 C7 Fmaj7'),bbCad:E('Bye Bye Blackbird',13,'Gm7 C7 F6'),
  raCad:E("I'll Remember April",25,'Am7 D7 Gmaj7'),ioCad:E('Io che amo solo te',2,'Em Am7 D7 G'),ioLong:E('Io che amo solo te',15,'Am7 D7 G Em7'),io3:E('Io che amo solo te',3,'Am7 D7 G'),
  quCad:E('Quando',1,'Em Am7 D7 Gmaj9'),arCad:E('Arrivederci',4,'Bbm7 Eb7 Ab'),
  alAll:E('Autumn Leaves',1,'Cm7 F7 Bbmaj7 Ebmaj7 Am7b5 D7b13 Gm6'),alM:E('Autumn Leaves',1,'Cm7 F7 Bbmaj7'),alm:E('Autumn Leaves',5,'Am7b5 D7b13 Gm6'),
  suCad:E('Summertime',2,'Bm7b5 E7b13 Am7'),
  atA:E('Take The A Train',1,'C6 D7#11 Dm7 G7 C6 Dm7 G7 C6 D7#11 Dm7 G7 C6'),alA:E('Autumn Leaves',1,'Cm7 F7 Bbmaj7 Ebmaj7 Am7b5 D7b13 Gm6 Cm7 F7 Bbmaj7 Ebmaj7 Am7b5 D7b13 Gm6')};
function get(k){const g=G[k];if(!g)return null;if(g.r!==undefined)return g.r;
  if(g.built)return g.r={k,built:1,t:X('Esempio costruito','Built example'),ton:g.min?9:0,mo:g.min?'m':'M',F:g.F||['S','D','T'],cs:g.cs.map(([n,v,d])=>({c:[n],notes:v,beats:4,deg:d}))};const ti=T.findIndex(t=>t[0]==g.t),S=SONGS&&SONGS[ti];if(!S||!S.s)return g.r=null;
  const nm=c=>String(c[0]),ok=j=>g.c.every((x,n)=>S.s[j+n]&&nm(S.s[j+n])==x),bpb=S.bpb||4;let j0=-1;
  for(let j=0;j<S.s.length;j++)if(ok(j)){const b=Math.floor(S.s[j][1]/bpb+1e-6)+1;if(b==g.b){j0=j;break}if(j0<0)j0=j}
  if(j0<0){console.warn('primi passi: esempio non trovato',g.t,g.c.join(' '));return g.r=null}
  const n=g.c.length,F=g.c.map((_,m)=>g2Fn(S,j0+m)),cs=S.s.slice(j0,j0+n).map((c,m)=>({c,notes:g.raw?c[11].slice():c[11],beats:g.cap?Math.min(c[2],g.cap):m==n-1?Math.min(c[2],bpb):Math.min(c[2],8),deg:String(c[3])}));
  return g.r={k,ti,t:g.t,ton:T[ti][3],mo:T[ti][4],bar:Math.floor(S.s[j0][1]/bpb+1e-6)+1,F,cs}}
const nameOf=(x,m,real)=>{if(x.nomi)return x.nomi[m];const o=transpose;transpose=!real;try{return transSym(x.cs[m].c[0],x.ton,x.mo)}finally{transpose=o}};
/* striscia a frecce (stessa grafica delle schede di cadenza). o: lv = colori già introdotti (1 casa, 2 +tensione, 3 +preparazione), lab = 'w' parole | 'd' gradi | array, hide, real, pick */
function strip(x,o){o=o||{};const lv=o.lv||3,W={T:X('casa','home'),D:X('tensione','tension'),S:X('preparazione','preparation'),O:''};
  /* prima della lez. 5 la casa è solo il I del brano (Piano Man: G dopo D7 non è casa) */
  const F=x.F.map((f,m)=>o.hide||o.grey||(lv<3&&f=='T'&&!/^I(?![IV])/.test(x.cs[m].deg))?'O':f=='T'||(f=='D'&&lv>1)||(f=='S'&&lv>2)?f:'O'),r={k:'x',o:'',l:'',c:''};
  return `<div class="ppst${x.cs.length>7?' lg':x.cs.length>5?' md':''}" data-ex="${x.k}">${x.cs.map((c,m)=>{const lab=o.hide||o.grey?'':Array.isArray(o.lab)?o.lab[m]||'':o.lab=='d'?c.deg:W[F[m]],cl=o.mark&&o.mark[m]||'';
    const inn=`<b>${o.hide?'?':esc(nameOf(x,m,o.real))}</b>${nsArwBar(r,F,m)}<small${o.mi&&m<2?' class="mi"':''}>${esc(lab)||'&nbsp;'}</small>`,st=`style="flex-grow:${Math.max(2,Math.min(8,c.beats))}"`;
    return o.pick?`<button type="button" class="ppc ${cl}" data-pick="${m}" ${st} aria-label="${o.hide?X(`Accordo ${m+1}`,`Chord ${m+1}`):esc(nameOf(x,m,o.real))}" ${o.press?`aria-pressed="${o.press.has(m)}"`:''}>${inn}</button>`:`<div class="ppc ${cl}" ${st}>${inn}</div>`}).join('')}</div>`}
const seqOf=(x,box)=>{const e=box?box.querySelectorAll('.ppc'):[];return x.cs.map((c,m)=>({notes:c.notes,beats:c.beats,el:e[m]}))};
const src=(x,real)=>x.built?esc(x.t):`${esc(x.t)} · ${X('batt.','bar')} ${x.bar}${real?` · ${esc(realKey(x.ton,x.mo))}`:''}`;

/* ---------- le lezioni ---------- */
/* 17:42 Laura: prima lezione per il pubblico italiano, dai nomi italiani alla notazione anglosassone (solo con l'app in italiano) */
const NOTE_IT={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},QUAL_IT={'':' maggiore',m:' minore','7':' settima',maj7:' settima maggiore',m7:' minore settima',m7b5:' semidiminuito','6':' sesta'};
const itName=(n,short)=>{const m=n.match(/^([A-G])([b#]?)(.*)$/);if(!m||QUAL_IT[m[3]]===undefined)return n;return NOTE_IT[m[1]]+(m[2]=='b'?' bemolle':m[2]=='#'?' diesis':'')+(short&&!m[3]?'':QUAL_IT[m[3]])};
const SCALA=[['C',60],['D',62],['E',64],['F',65],['G',67],['A',69],['B',71]];
const SIGLE={C:[48,60,64,67],Dm:[50,57,62,65],G7:[43,59,65,67],Cmaj7:[48,59,64,67],Am7:[45,55,60,64],Bm7b5:[47,57,62,65],Bb:[46,58,62,65],'F#m':[42,57,61,66],A7:[45,55,61,64],Em:[40,59,64,67]};
Object.keys(SIGLE).forEach(n=>{G['n:'+n]={...B([[n,SIGLE[n],itName(n)]]),F:['O']}});
const LEZ_NOMI={id:'p0',s:'Nomi',h:'Dai nomi italiani alle sigle',nomi:1,o:{lv:1,lab:'d'},
  p:'L’app scrive gli accordi con la notazione <b>anglosassone</b>, quella di spartiti jazz e pop: le note sono lettere, da A a G. Si parte da La, non da Do: <b>A è La</b>, <b>B è Si</b>, <b>C è Do</b>. Dopo la lettera, una sigla dice che tipo di accordo è. Se le conosci già, passa alla lezione 2.',
  q:[['Dm',1,['D','Dm','Em'],'D è Re, la m vuol dire minore.'],['A7',0,['La settima','Sol settima','Si settima'],'A è La, 7 vuol dire settima.'],['Bb',1,['B','Bb','Ab'],'B è Si, la b vuol dire bemolle.'],['Cmaj7',1,['C7','Cmaj7','Cm7'],'maj7 vuol dire settima maggiore. C7, da solo, è Do settima.'],['Em',1,['Fa minore','Mi minore','Mi maggiore'],'E è Mi, la m vuol dire minore.'],['F#m',2,['Gbm','F#','F#m'],'F è Fa, # vuol dire diesis, m minore.'],['G7',0,['Sol settima','La settima','Sol settima maggiore'],'G è Sol, 7 vuol dire settima.']]
   .map(([n,a,op,w])=>({k:'n:'+n,kind:'opt',ask:1,a,op,q:/^[A-G]([b#m7]|$)/.test(op[a])&&op[a]==n?`Come si scrive ${itName(n)}?`:`Che accordo è ${n}?`,why:()=>`${itName(n)} si scrive ${n}. ${w}`}))};
/* 17:46 Laura: cosa sono le note guida e a cosa servono. Dopo "Colori", perché serve sapere cos'è la 7ª */
const TRE=[['Cmaj7',[48,55,59,64],[59,64],'E','B'],['C7',[48,55,58,64],[58,64],'E','Bb'],['Cm7',[48,55,58,63],[58,63],'Eb','Bb']];
const O3=()=>X('3ª','3rd'),O7=()=>X('7ª','7th');
const lezGuida=()=>{const L=(a,b)=>`${O3()} ${a} · ${O7()} ${b}`;return{id:'p9',guida:1,s:X('Note guida','Guide tones'),h:X('Le note guida (guide tones)','Guide tones'),o:{lv:3,lab:'d'},
  p:X('Le <b>note guida</b>, in inglese <i>guide tones</i>, sono la <b>3ª</b> e la <b>7ª</b> di ogni accordo. La 3ª dice se è maggiore o minore, la 7ª completa il carattere. Con il basso bastano queste due note per riconoscere quasi ogni accordo. Se al posto della 7ª c’è la 6ª, come in C6, la nota guida è la 6ª.','<b>Guide tones</b> are the <b>3rd</b> and the <b>7th</b> of each chord. The 3rd says whether it is major or minor, the 7th completes its character. With the bass, these two notes are enough to recognise almost any chord. If the chord has a 6th instead of a 7th, as in C6, the guide tone is the 6th.'),
  q:[{k:'gSol',kind:'opt',ask:1,a:0,op:[X('B e F','B and F'),X('G e D','G and D'),X('D e F','D and F')],lab:[L('B','F')],q:X('Quali sono le note guida di G7?','Which are the guide tones of G7?'),why:()=>X('B è la 3ª di G7, F è la 7ª. G e D sono la fondamentale e la 5ª.','B is the 3rd of G7, F is the 7th. G and D are the root and the 5th.')},
     {k:'gDG',kind:'opt',ask:1,a:0,op:[X('Scende a B','It falls to B'),X('Resta C','It stays on C'),X('Sale a D','It rises to D')],lab:[O7()+' C',O3()+' B'],q:X('Da Dm7 a G7: dove va C, la 7ª di Dm7?','From Dm7 to G7: where does C, the 7th of Dm7, go?'),why:()=>X('C scende di un semitono a B, la 3ª di G7.','C falls a half step to B, the 3rd of G7.')},
     {k:'gGC',kind:'opt',ask:1,a:0,op:[X('Scende a E','It falls to E'),X('Resta F','It stays on F'),X('Sale a G','It rises to G')],lab:[O7()+' F',O3()+' E'],q:X('Da G7 a Cmaj7: dove va F, la 7ª di G7?','From G7 to Cmaj7: where does F, the 7th of G7, go?'),why:()=>X('F scende di un semitono a E, la 3ª di Cmaj7.','F falls a half step to E, the 3rd of Cmaj7.')},
     {k:'gCC',kind:'opt',ask:1,a:0,op:[X('La 3ª','The 3rd'),X('La 7ª','The 7th'),X('Tutte e due','Both')],lab:[O3()+' Eb',O3()+' E'],q:X('Da Cm7 a C7: quale nota guida cambia?','From Cm7 to C7: which guide tone changes?'),why:()=>X('Cambia la 3ª: Eb diventa E. La 7ª, Bb, è la stessa.','The 3rd changes: Eb becomes E. The 7th, Bb, is the same.')},
     ...[['gMaj',0,[L('F','C'),L('B','F'),L('E','B')],X('L’ultima 3ª è E: Cmaj7, casa maggiore.','The last 3rd is E: Cmaj7, a major home.')],['gMin',1,[L('D','A'),L('G#','D'),L('C','G')],X('L’ultima 3ª è C: Am7, casa minore.','The last 3rd is C: Am7, a minor home.')]].map(([k,a,lab,w])=>({k,a,lab,kind:'opt',fix:1,op:[X('Maggiore','Major'),X('Minore','Minor')],q:X('Senti solo il basso e le note guida. In quale casa arriva la cadenza?','You hear only the bass and the guide tones. Which home does the cadence reach?'),why:()=>w}))]}};
/* linee delle note guida con le funzioni della vista "Canta le guide tones"; nomi in do mobile come nella striscia */
function gtOf(x){if(x.gt)return x.gt;const ls=guideLines({s:x.cs.map(c=>c.c)},'7',0);
  return x.gt=ls.map((l,m)=>{const nm=parseSym(nameOf(x,m)),d=nm.pc-l.p.pc;return['A','B'].map(v=>{const n=l[v],z=spellNote(n.m+d+12,nm.root,n.tone[1]),q=n.tone[2].replace(/[^\d]/g,'');return{m:n.m-12,nome:LET[z.li]+(z.acc>0?'#'.repeat(z.acc):'b'.repeat(-z.acc)),g:q}})})}
function gtSeq(x,box,mode){const g=gtOf(x),e=box.querySelectorAll('.ppc');return x.cs.map((c,m)=>({notes:mode=='all'?c.notes:[...(mode=='bg'?[c.notes[0]]:[]),...g[m].map(n=>n.m).sort((a,b)=>a-b)],beats:c.beats,el:e[m]}))}
/* disegno: altezza = altezza della nota, colonne larghe come gli accordi della striscia */
function gtDraw(x){const g=gtOf(x),al=g.flat().map(n=>n.m),hi=Math.max(...al),lo=Math.min(...al),H=128,y=m=>18+(hi-m)/(hi-lo||1)*(H-36),w=x.cs.map(c=>Math.max(2,Math.min(8,c.beats))),tot=w.reduce((a,b)=>a+b,0);let k=0;const cx=w.map(v=>{const c=(k+v/2)/tot*100;k+=v;return c});
  const lin=[0,1].map(v=>`<polyline points="${g.map((n,m)=>cx[m]+','+y(n[v].m)).join(' ')}"/>`).join('');
  const oth=n=>n.g=='3'?O3():n.g=='7'?O7():n.g+X('ª','th');
  return`<div class="ppgt" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${lin}</svg>${g.map((n,m)=>n.map(z=>`<span class="${z.g=='3'?'t':''}" style="left:${cx[m]}%;top:${y(z.m)}px"><b>${z.nome}</b> ${oth(z)}</span>`).join('')).join('')}</div>`}
function drawGuida(l){const A=(k,m,t)=>btn(`g:${k}:${m}`,t),a=get('b7'),t=get('alG'),li=(b,c)=>`<li><b>${b}</b> ${c}</li>`;
  $('pp-body').innerHTML=`<div class="card ppex"><div class="ppcap"><b>${X('Cosa sono','What they are')}</b> <span class="note">${X('clicca un accordo: lo senti intero, poi solo le due note guida','click a chord: you hear it whole, then only its two guide tones')}</span></div>
    <div class="ppst">${TRE.map(([n,,,a3,a7],m)=>`<button type="button" class="ppc pptre" data-pptre="${m}"><b>${n}</b><small>${O3()} ${a3} · ${O7()} ${a7}</small></button>`).join('')}</div>
    <p class="note" style="margin:0">${X('Da Cmaj7 a C7 cambia la 7ª, da C7 a Cm7 cambia la 3ª. Fondamentale e 5ª restano uguali.','From Cmaj7 to C7 the 7th changes, from C7 to Cm7 the 3rd changes. Root and 5th stay the same.')}</p></div>
   <div class="card ppex"><div class="ppcap"><b>${X('Come si muovono: II–V–I','How they move: II–V–I')}</b> <span class="note">${X('Esempio costruito','Built example')}</span></div>${strip(a,l.o)}${gtDraw(a)}
    <p class="note">${X('La 7ª di un accordo scende di un semitono e diventa la 3ª del successivo. L’altra nota resta ferma e da 3ª diventa 7ª.','The 7th of one chord falls a half step and becomes the 3rd of the next. The other note stays where it is and turns from 3rd to 7th.')}</p>
    <div class="acts">${A('b7','all',X('Accordi interi','Whole chords'))}${A('b7','bg',X('Basso e note guida','Bass and guide tones'))}${A('b7','gt',X('Solo note guida','Guide tones only'))}</div></div>
   <div class="card ppex"><div class="ppcap"><b>${X('A cosa servono','What they are for')}</b></div><ul class="ppul">${li(X('Riconoscere gli accordi.','Recognising chords.'),X('Se senti la 3ª e la 7ª sai quasi sempre che tipo di accordo è.','If you hear the 3rd and the 7th, you nearly always know the type of chord.'))}${li(X('Collegarli.','Linking them.'),X('Formano linee che si muovono pochissimo, facili da seguire e da cantare.','They form lines that hardly move, easy to follow and to sing.'))}${li(X('Accompagnare.','Comping.'),X('Al piano o alla chitarra bastano due note, il bassista suona la fondamentale.','On piano or guitar two notes are enough, the bass player has the root.'))}${li(X('Improvvisare.','Improvising.'),X('Un assolo che si appoggia su queste note fa sentire l’armonia anche senza accompagnamento.','A solo that lands on these notes lets the harmony be heard even without accompaniment.'))}</ul></div>
   ${t?`<div class="card ppex"><div class="ppcap"><b>${esc(t.t)}</b> <span class="note">${X('batt.','bar')} ${t.bar} · ${X('le due linee scendono piano, accordo dopo accordo','the two lines slowly descend, chord after chord')}</span></div>${strip(t,{lv:3,lab:['IIm7','V7','Imaj7','']})}${gtDraw(t)}<div class="acts">${A('alG','all',X('Accordi interi','Whole chords'))}${A('alG','bg',X('Basso e note guida','Bass and guide tones'))}<button type="button" data-ppgt="${t.ti}">${X('Canta le guide tones di tutto il brano','Sing the guide tones of the whole tune')} →</button></div></div>`:''}
   <p class="acts ppnext"><button type="button" class="main ppear" data-ppstep="q">${X('Passa alla prova','Go to the test')} →</button></p>`}
const LES=()=>[...(LANG=='it'?[LEZ_NOMI]:[]),
 {id:'p1',s:X('Casa','Home'),h:X('L’accordo di casa','The home chord'),
  p:X('In quasi ogni brano c’è un accordo su cui la musica può fermarsi. È la <b>casa</b>. Ascolta i primi due giri: partono da casa e ci tornano. Il terzo si interrompe prima, e si sente che manca qualcosa.','In almost every tune there is one chord where the music can stop. It is <b>home</b>. Listen to the first two progressions: they leave home and come back. The third stops earlier, and you can hear that something is missing.'),
  ex:[['atHome',X('Parte da casa e ci torna','Leaves home and returns')],['ndHome',X('Un’altra strada, stessa casa','Another road, same home')],['atStop',X('Si ferma prima di arrivare','Stops before arriving')]],o:{lv:1,lab:'w'},
  q:[['atHome',1],['ndStop',0],['amHome',1],['pmStop',0],['pmHome',1]].map(([k,a])=>({k,kind:'opt',q:X('Il giro si è fermato a casa?','Did the progression stop at home?'),op:[X('Sì, è arrivato','Yes, it arrived'),X('No, è rimasto in sospeso','No, it was left hanging')],a:a?0:1,
    why:x=>a?X(`L’ultimo accordo è ${nameOf(x,x.cs.length-1)}: la casa.`,`The last chord is ${nameOf(x,x.cs.length-1)}: home.`):X(`L’ultimo accordo è ${nameOf(x,x.cs.length-1)}: la casa, C, non è ancora tornata.`,`The last chord is ${nameOf(x,x.cs.length-1)}: home, C, has not come back yet.`)}))},
 {id:'p2',s:X('Tensione','Tension'),h:X('L’accordo che vuole tornare a casa','The chord that wants to go home'),
  p:X('Prima della casa c’è spesso un accordo che crea <b>tensione</b>. Qui è G7. Contiene le note B e F: B tende a salire a C, F a scendere a E, e C ed E sono proprio dentro l’accordo di casa. Ascolta prima il giro interrotto su G7, poi quello completo.','Just before home there is often a chord that creates <b>tension</b>. Here it is G7. It contains the notes B and F: B wants to rise to C, F to fall to E, and C and E are both in the home chord. Listen first to the progression cut off on G7, then to the complete one.'),
  ex:[['amHalf',X('Interrotto sulla tensione','Cut off on the tension')],['amHome',X('La tensione torna a casa','The tension goes home')],['ndHome',X('La stessa tensione in un altro brano','The same tension in another tune')]],o:{lv:2,lab:'w'},
  q:['amHome','ndHome','atLong','pmEnd','ndGo'].map(k=>({k,kind:'pick',f:'D',q:X('Quale accordo crea la tensione verso casa? Cliccalo.','Which chord creates the tension towards home? Click it.'),
    why:x=>{const m=x.F.indexOf('D');return X(`${nameOf(x,m)} tende verso ${nameOf(x,m+1)}, che è casa.`,`${nameOf(x,m)} pulls towards ${nameOf(x,m+1)}, which is home.`)}}))},
 {id:'p3',s:X('I gradi','Degrees'),h:X('Stesso giro, altre tonalità','Same progression, other keys'),
  p:X('Questi tre brani fanno lo stesso percorso in tre tonalità diverse. Le sigle cambiano, l’effetto no. Per questo si contano gli accordi a partire da casa: casa è il <b>I</b>, l’accordo di tensione è il <b>V</b>, quello che lo precede qui è il <b>II</b>. Sono i <b>gradi</b>. Passa a “Do mobile”: i tre giri diventano uguali anche da leggere. È così che l’app scrive tutti i brani.','These three tunes take the same path in three different keys. The chord names change, the effect does not. That is why chords are counted from home: home is <b>I</b>, the tension chord is <b>V</b>, the one before it here is <b>II</b>. These are the <b>degrees</b>. Switch to “Movable do”: the three progressions now look the same too. This is how the app writes every tune.'),
  ex:[['atCad',''],['bbCad',''],['raCad','']],o:{lv:2,lab:'d'},sw:1,
  q:[{k:'bbCad',kind:'opt',q:X('Un brano è in F: F è il I. Qual è il V7?','A tune is in F: F is I. Which chord is V7?'),op:['C7','G7','Bb7'],a:0,why:()=>X('Da F conta cinque note della scala: F, G, A, Bb, C. Il V7 è C7.','Count five scale notes from F: F, G, A, Bb, C. V7 is C7.')},
     {k:'io3',kind:'opt',q:X('Un brano è in G: G è il I. Qual è il IIm7?','A tune is in G: G is I. Which chord is IIm7?'),op:['Am7','Bm7','Em7'],a:0,why:()=>X('Il secondo grado di G è A: il IIm7 è Am7.','The second degree of G is A: IIm7 is Am7.')},
     {k:'atHome',k2:'bbHome',kind:'two',q:X('I due brani fanno lo stesso giro?','Do the two tunes play the same progression?'),op:[X('Sì, in un’altra tonalità','Yes, in another key'),X('No, il giro è diverso','No, the progression is different')],a:0,why:()=>X('Sì: I, IIm7, V7, I in tutti e due. Il primo è in C, il secondo in F.','Yes: I, IIm7, V7, I in both. The first is in C, the second in F.')},
     {k:'atHome',k2:'ndHome',kind:'two',q:X('I due brani fanno lo stesso giro?','Do the two tunes play the same progression?'),op:[X('Sì, è lo stesso','Yes, it is the same'),X('No, il giro è diverso','No, the progression is different')],a:1,why:()=>X('No: la casa è la stessa, ma prima del V7 il primo brano ha Dm7 (IIm7) e il secondo Abmaj7 (bVImaj7).','No: home is the same, but before V7 the first tune has Dm7 (IIm7) and the second Abmaj7 (bVImaj7).')},
     {k:'arCad',kind:'opt',q:X('Un brano è in Ab: Ab è il I. Qual è il V7?','A tune is in Ab: Ab is I. Which chord is V7?'),op:['Eb7','Bb7','Db7'],a:0,why:()=>X('Da Ab conta cinque note della scala: Ab, Bb, C, Db, Eb. Il V7 è Eb7.','Count five scale notes from Ab: Ab, Bb, C, Db, Eb. V7 is Eb7.')}]},
 {id:'p4',s:X('Preparazione','Preparation'),h:X('La prima cadenza: II–V–I','The first cadence: II–V–I'),
  p:X('Prima della tensione arriva spesso un accordo che la <b>prepara</b>: il II. In C è Dm7. Preparazione, tensione, casa: Dm7, G7, C. Questo movimento si chiama <b>cadenza</b>, e II–V–I è la più comune nel jazz. Da qui in poi l’app chiama la tensione <b>dominante</b> e il ritorno a casa <b>arrivo</b>.','Before the tension there is often a chord that <b>prepares</b> it: II. In C it is Dm7. Preparation, tension, home: Dm7, G7, C. This movement is called a <b>cadence</b>, and II–V–I is the most common one in jazz. From here on the app calls the tension <b>dominant</b> and the return home <b>arrival</b>.'),
  ex:[['atCad',''],['bbCad',''],['quCad',X('Prima del II c’è un altro accordo','Another chord comes before the II')]],o:{lv:3,lab:'d'},leg:1,
  q:['bbHome','ioCad','ndCad','ioLong','quCad'].map(k=>({k,kind:'pick',f:'S',q:X('Quale accordo prepara la tensione? Cliccalo.','Which chord prepares the tension? Click it.'),
    why:x=>{const m=x.F.indexOf('S');return X(`${nameOf(x,m)} è il II: prepara ${nameOf(x,m+1)}, che torna a ${nameOf(x,m+2)}.`,`${nameOf(x,m)} is II: it prepares ${nameOf(x,m+1)}, which returns to ${nameOf(x,m+2)}.`)}}))},
 {id:'p5',s:X('Due case','Two homes'),h:X('Casa maggiore, casa minore','Major home, minor home'),
  p:X('Una casa può essere anche <b>minore</b>. Autumn Leaves le visita tutte e due con lo stesso movimento, II–V–I: prima verso C maggiore, poi verso A minore. In minore il II è di solito semidiminuito (m7b5). L’app scrive i brani maggiori in C e quelli minori in A minore.','A home can also be <b>minor</b>. Autumn Leaves visits both with the same movement, II–V–I: first to C major, then to A minor. In minor the II is usually half-diminished (m7b5). The app writes major tunes in C and minor tunes in A minor.'),
  ex:[['alAll',X('Le due case, una dopo l’altra','The two homes, one after the other'),['IIm7','V7','I','','IIm7b5','V7','Im']],['alM',X('Solo la casa maggiore','The major home only'),['IIm7','V7','I']],['suCad',X('Una casa minore in un altro brano','A minor home in another tune'),['IIm7b5','V7','Im']]],o:{lv:3},
  q:[['alM',0],['suCad',1],['bbCad',0],['alm',1],['arCad',0]].map(([k,a])=>({k,kind:'opt',lab:a?['IIm7b5','V7','Im']:['IIm7','V7','I'],q:X('In quale casa arriva la cadenza?','Which home does the cadence reach?'),op:[X('Maggiore','Major'),X('Minore','Minor')],a,
    why:x=>X(`Arriva su ${nameOf(x,2)}: casa ${a?'minore':'maggiore'}.`,`It arrives on ${nameOf(x,2)}: a ${a?'minor':'major'} home.`)}))},
 {id:'p7',s:X('Colori','Colours'),h:X('Stesso giro, altri colori','Same progression, other colours'),
  p:X('Il pop usa spesso <b>triadi</b>, accordi di tre note. Il jazz aggiunge quasi sempre la <b>7ª</b>, e poi le <b>estensioni</b> (9, 11, 13). Sul V7 le può anche <b>alterare</b>: b9, #9, b13. Il percorso resta lo stesso: preparazione, tensione, casa. Cambia il colore, e con le alterazioni la tensione si fa più forte.','Pop often uses <b>triads</b>, chords of three notes. Jazz nearly always adds the <b>7th</b>, then the <b>extensions</b> (9, 11, 13). On the V7 it can also <b>alter</b> them: b9, #9, b13. The path stays the same: preparation, tension, home. The colour changes, and alterations make the tension stronger.'),
  ex:[['evPop',X('Giro pop: solo triadi','Pop progression: triads')],['arJazz',X('Un giro quasi uguale, con le settime. Il IV è diventato IIm7','Almost the same progression, with sevenths. IV has become IIm7')],
   {lad:[['bTri',X('Triadi','Triads')],['b7',X('Con la 7ª','With the 7th')],['b13',X('Con 9 e 13','With 9 and 13')],['bAlt',X('V7 alterato: b9 e b13','Altered V7: b9 and b13')]],h:X('Lo stesso II–V–I in quattro colori','The same II–V–I in four colours'),n:X('Esempi costruiti in C, per sentire solo la differenza di colore.','Built examples in C, so that only the colour changes.')},
   ['chAlt',X('Un V7 alterato in un brano','An altered V7 in a tune'),['IIm7','V7#5','I6']]],o:{lv:3,lab:'d'},
  q:[{k:'evPop',kind:'opt',a:0},{k:'arJazz',kind:'opt',a:1}].map(z=>({...z,q:X('Che accordi senti?','Which chords do you hear?'),op:[X('Triadi: colore pop','Triads: pop colour'),X('Settime: colore jazz','Sevenths: jazz colour')],why:()=>z.a?X('Quasi tutti gli accordi hanno la 7ª.','Nearly all the chords have a 7th.'):X('Sono tutte triadi: tre note per accordo.','They are all triads: three notes per chord.')})).concat(
   [['bTri','b7',1,X('Quale dei due giri ha le settime?','Which of the two has the sevenths?'),X('Il secondo: Dm7, G7, Cmaj7. Il primo ha solo triadi.','The second: Dm7, G7, Cmaj7. The first has triads only.')],
    ['bAlt','b13',0,X('In quale dei due la tensione è alterata?','In which of the two is the tension altered?'),X('Nel primo: G7 ha b9 (Ab) e b13 (Eb). Nel secondo 9 e 13 sono naturali.','In the first: G7 has b9 (Ab) and b13 (Eb). In the second 9 and 13 are natural.')],
    ['b7','bAlt',1,X('In quale dei due la tensione è alterata?','In which of the two is the tension altered?'),X('Nel secondo: G7 ha b9 (Ab) e b13 (Eb). Nel primo è un G7 semplice.','In the second: G7 has b9 (Ab) and b13 (Eb). In the first it is a plain G7.')]].map(([k,k2,a,q,w])=>({k,k2,a,q,kind:'two',fix:1,op:[X('Il primo','The first'),X('Il secondo','The second')],why:()=>w})))},
 lezGuida(),
 {id:'p8',s:X('Interscambio','Interchange'),h:X('Quando maggiore e minore si scambiano gli accordi','When major and minor swap chords'),
  p:X('IIm7b5 e V7b9 annunciano una casa minore, IIm7 e V7 una casa maggiore. Ma il brano può cambiare idea: è l’<b>interscambio modale</b>. Verso C la differenza sta in una nota: A viene dal maggiore, <b>Ab</b> dal minore. Verso A minore è F, che diventa <b>F#</b>. In viola gli accordi presi dall’altro modo.','IIm7b5 and V7b9 announce a minor home, IIm7 and V7 a major one. But the tune can change its mind: this is <b>modal interchange</b>. Towards C the difference is one note: A comes from major, <b>Ab</b> from minor. Towards A minor it is F, which becomes <b>F#</b>. Chords taken from the other mode are in purple.'),
  ex:[{lad:[['mMaj',X('Tutto in maggiore','All major')],['mMix',X('Dal minore al maggiore: annuncia minore, arriva maggiore','From minor to major: announces minor, arrives in major'),1]],h:X('Verso la casa maggiore','Towards the major home'),n:X('Esempi costruiti.','Built examples.')},
   {lad:[['nMin',X('Tutto in minore: IIm7b5, V7b9, Im','All minor: IIm7b5, V7b9, Im')],['nMix',X('Dal maggiore al minore: annuncia maggiore, arriva minore','From major to minor: announces major, arrives in minor'),1]],h:X('Verso la casa minore','Towards the minor home'),n:X('Esempi costruiti.','Built examples.')},
   ['wtMix',X('Dal minore al maggiore','From minor to major'),['IIm7b5','V7#5','Imaj7'],1],['agMix',X('Dal maggiore al minore','From major to minor'),['IIm7','V7','Im7'],1]],o:{lv:3,lab:'d'},
  q:[['wtMix',1,X('Annunciava minore, arriva su Cmaj7: maggiore.','It announced minor and arrives on Cmaj7: major.'),['IIm7b5','V7#5','Imaj7']],['suCad',0,X('Annunciava minore e arriva su Am7: minore.','It announced minor and arrives on Am7: minor.'),['IIm7b5','V7b13','Im7']],['agMix',1,X('Annunciava maggiore, arriva su Am7: minore.','It announced major and arrives on Am7: minor.'),['IIm7','V7','Im7']],['raCad',0,X('Annunciava maggiore e arriva su Cmaj7: maggiore.','It announced major and arrives on Cmaj7: major.'),['IIm7','V7','Imaj7']],['hhMix',1,X('Annunciava minore, arriva su Cmaj7: maggiore.','It announced minor and arrives on Cmaj7: major.'),['IIm7b5','V7b9','Imaj7']]].map(([k,a,w,lab])=>({k,a,lab,mi:a,kind:'opt',fix:1,q:X('La cadenza arriva nella casa che annunciava?','Does the cadence reach the home it announced?'),op:[X('Sì, stesso colore','Yes, same colour'),X('No, il colore cambia','No, the colour changes')],why:()=>w}))},
 {id:'p6',s:X('Nei brani','In the tunes'),h:X('Trova gli arrivi in un brano vero','Find the arrivals in a real tune'),
  p:X('Ecco le prime 16 battute di due standard. Ascolta e clicca <b>ogni accordo in cui una cadenza torna a casa</b>. L’accordo di partenza non conta, perché nessuna tensione lo precede. Poi verifica.','Here are the first 16 bars of two standards. Listen and click <b>every chord where a cadence comes home</b>. The opening chord does not count, because no tension leads to it. Then check.'),
  find:[['atA',X('Suggerimento: gli arrivi sono 3.','Hint: there are 3 arrivals.'),X('D7#11 è un’altra tensione, che qui non arriva subito a destinazione. Queste cadenze si studiano nel Corso guidato.','D7#11 is another tension, which here does not reach its target straight away. You will study these cadences in the Guided course.')],
        ['alA',X('Suggerimento: gli arrivi sono 4, in due case diverse.','Hint: there are 4 arrivals, in two different homes.'),X('Due arrivi in maggiore (Cmaj7) e due in minore (Am6): le due case che già conosci.','Two major arrivals (Cmaj7) and two minor ones (Am6): the two homes you already know.')]]}
];
const PP={i:0,ita:true,step:'ex',real:true,Q:null,F:null,done:new Set(store.get('jc-pp','').split(',').filter(Boolean))};
const setDone=id=>{if(PP.done.has(id))return;PP.done.add(id);store.set('jc-pp',[...PP.done].join(','))};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const btn=(k,l)=>`<button type="button" class="main" data-ppplay="${k}">▶ ${l}</button>`;

/* ---------- pagina ---------- */
{const s=document.createElement('section');s.id='v-passi';s.hidden=true;document.querySelector('main').appendChild(s);VIEWS.push('passi');ALIAS['primi-passi']='passi';
 const n=document.createElement('button');n.id='nav-passi';n.hidden=true;n.style.display='none';document.body.appendChild(n)}
const seg=on=>`<span class="seg ppseg">${[['passi','#primi-passi',X('Primi passi','First steps')],['corso','#learn',tr('mGuided')],['cat','#cadences',X('Tutte le cadenze','All cadences')]].map(([k,h,l])=>`<button type="button" data-ppgo="${h}" class="${k==on?'on':''}" aria-pressed="${k==on}">${esc(l)}</button>`).join('')}</span>`;
function render(){const v=$('v-passi'),A=LES();if(PP.i>=A.length)PP.i=0;
  if(!SONGS){v.innerHTML=seg('passi')+`<p class="note">${esc(tr('loading'))}</p>`;nsSongs().then(()=>{if(document.body.dataset.view=='passi')render()}).catch(e=>{console.error(e);v.innerHTML=seg('passi')+`<p class="note" role="alert">${X('Non riesco a caricare i brani. Ricarica la pagina.','The tunes could not be loaded. Reload the page.')}</p>`});return}
  const l=A[PP.i],dn=A.filter(x=>PP.done.has(x.id)).length;
  v.innerHTML=`${seg('passi')}<div class="panel pphead"><h2>${X('Primi passi','First steps')}</h2><p class="hsub">${X(`Per chi conosce gli accordi ma non i gradi e le cadenze. ${dn==1?'Una lezione completata':dn+' lezioni completate'} su ${A.length}.`,`For those who know chords but not degrees and cadences. ${dn} of ${A.length} lessons completed.`)}</p>
   <div class="hpath">${A.map((x,n)=>{const d=PP.done.has(x.id);return`<button type="button" class="hpn${d?' done':''}${n==PP.i?' cur':''}" data-pples="${n}" aria-current="${n==PP.i}" style="--p:${d?100:0}"><i>${d?'✓':n+1}</i><small>${esc(x.s)}</small></button>`}).join('')}</div></div>
   <div class="panel" id="pp-les"><p class="note" style="margin:0">${X('Lezione','Lesson')} ${PP.i+1} / ${A.length}</p><h2>${esc(l.h)}</h2>${PP.step=='q'&&!l.find?'':`<p class="lesson-intro">${l.p}</p>`}
   ${l.find?'':`<div class="stepsw"><button type="button" data-ppstep="ex" class="${PP.step=='ex'?'on':''}" aria-pressed="${PP.step=='ex'}">① ${X('Ascolta','Listen')}</button><button type="button" data-ppstep="q" class="ppear ${PP.step=='q'?'on':''}" aria-pressed="${PP.step=='q'}">② ${X('Prova','Try')}</button></div>`}</div><div id="pp-body"></div>`;
  l.find?drawFind(l):PP.step=='q'?drawQ():drawEx(l)}
function drawNomi(){const cella=(at,su,giu)=>`<button type="button" class="ppc ppn1" ${at}><small>${esc(su)}</small><b>${esc(giu)}</b></button>`,b=$('pp-body');
  b.innerHTML=`<div class="card ppex"><div class="ppcap"><b>Le note</b> <span class="note">clicca una nota per sentirla</span></div><div class="ppst ppnote">${SCALA.map(([n],k)=>cella(`data-ppnota="${k}"`,NOTE_IT[n],n)).join('')}</div>
    <p class="note" style="margin:0 0 10px"># vuol dire diesis, b vuol dire bemolle: Fa diesis è F#, Si bemolle è Bb.</p><div class="acts">${btn('scala','Ascoltale di fila')}</div></div>
   <div class="card ppex"><div class="ppcap"><b>Gli accordi</b> <span class="note">la lettera dà la nota, la sigla dà il tipo; clicca per sentirli</span></div><div class="ppst ppacc">${['C','Dm','G7','Cmaj7','Am7','Bm7b5'].map(n=>cella(`data-ppacc="${n}"`,itName(n),n)).join('')}</div>
    <p class="note" style="margin:0">La lettera da sola vuol dire maggiore. In altri spartiti puoi trovare – al posto di m, Δ al posto di maj7, ø al posto di m7b5.</p></div>
   <p class="ppsw"><span class="note">Mostra</span> <span class="seg"><button type="button" data-ppita="1" class="${PP.ita?'on':''}" aria-pressed="${PP.ita}">Nomi italiani</button><button type="button" data-ppita="0" class="${PP.ita?'':'on'}" aria-pressed="${!PP.ita}">Notazione anglosassone</button></span></p>
   ${['ioNomi','amNomi'].map(k=>{const x=get(k);if(!x)return'';const y=PP.ita?{...x,nomi:x.cs.map(c=>itName(c.c[0],1))}:x;return`<div class="card ppex${PP.ita?" ppnm":""}"><div class="ppcap"><b>${esc(x.t)}</b> <span class="note">batt. ${x.bar}</span></div>${strip(y,{lv:3,grey:1,real:1})}<div class="acts">${btn(k,'Ascolta')}</div></div>`}).join('')}
   <p class="acts ppnext"><button type="button" class="main ppear" data-ppstep="q">Passa alla prova →</button></p>`}
const legend=()=>`<div class="nsh-leg">${nsHomeLeg(LANG=='it').split('</span>').slice(0,4).join('</span>')}</div>`;
function drawEx(l){if(l.nomi){drawNomi();return}if(l.guida){drawGuida(l);return}const b=$('pp-body');
  b.innerHTML=(l.sw?`<p class="ppsw"><span class="note">${X('Mostra','Show')}</span> <span class="seg"><button type="button" data-ppreal="1" class="${PP.real?'on':''}" aria-pressed="${PP.real}">${X('Accordi del brano','The tune’s chords')}</button><button type="button" data-ppreal="0" class="${PP.real?'':'on'}" aria-pressed="${!PP.real}">${X('Do mobile','Movable do')}</button></span></p>`:'')+
   l.ex.map(z=>{if(z.lad)return`<div class="card ppex pplad"><div class="ppcap"><b>${esc(z.h)}</b> <span class="note">${esc(z.n)}</span></div>${z.lad.map(([k,cap,mi])=>`<div class="pprow"><div class="pprh">${btn(k,'').replace('class="main"',`class="ppmini" aria-label="${esc(X('Ascolta','Listen')+': '+cap)}"`)}<span>${esc(cap)}</span></div>${strip(get(k),{...l.o,mi})}</div>`).join('')}<div class="acts">${btn('*'+z.lad.map(q=>q[0]).join(','),X('Ascoltali di fila','Hear them in a row'))}</div></div>`;
    const[k,cap,lab,mi]=z,x=get(k);return x?`<div class="card ppex"><div class="ppcap"><b>${esc(x.t)}</b> <span class="note">${X('batt.','bar')} ${x.bar}${l.sw?` · ${esc(realKey(x.ton,x.mo))}`:''}${cap?' · '+esc(cap):''}</span></div>${strip(x,{...l.o,lab:lab||l.o.lab,mi,real:l.sw&&PP.real})}<div class="acts">${btn(k,X('Ascolta','Listen'))}</div></div>`:''}).join('')+(l.leg?legend():'')+
   `<p class="acts ppnext"><button type="button" class="main ppear" data-ppstep="q">${X('Passa alla prova','Go to the test')} →</button></p>`}
function startQ(){const l=LES()[PP.i];PP.Q={l:PP.i,o:shuf(l.q.map((_,n)=>n).filter(n=>get(l.q[n].k)&&(!l.q[n].k2||get(l.q[n].k2)))).slice(0,5),n:0,ok:0,ans:null}}
const curQ=()=>{const l=LES()[PP.i],q=l.q[PP.Q.o[PP.Q.n]];if(!PP.Q.op)PP.Q.op=q.op?(q.fix?q.op.map((_,n)=>n):shuf(q.op.map((_,n)=>n))):null;return{l,q,x:get(q.k),y:q.k2?get(q.k2):null}};
function drawQ(sound){if(!PP.Q||PP.Q.l!=PP.i)startQ();const b=$('pp-body'),Z=PP.Q,A=LES();
  if(Z.n>=Z.o.length){const pass=Z.ok>=Math.min(4,Z.o.length),last=PP.i==A.length-1;
    b.innerHTML=`<div class="panel"><h2>${X(`${Z.ok} risposte giuste su ${Z.o.length}`,`${Z.ok} right answers out of ${Z.o.length}`)}</h2><p>${pass?X('Lezione completata.','Lesson completed.'):X('Per completare la lezione servono 4 risposte giuste. Riascolta gli esempi e riprova.','You need 4 right answers to complete the lesson. Listen to the examples again and retry.')}</p><p class="acts">${pass&&!last?`<button type="button" class="main" data-pples="${PP.i+1}">${X('Lezione seguente','Next lesson')}: ${esc(A[PP.i+1].s)} →</button>`:''}<button type="button" class="${pass?'':'main'}" data-ppretry="1">${X('Rifai la prova','Take the test again')}</button></p></div>`;return}
  const{l,q,x,y}=curQ(),a=Z.ans,done=a!=null,ok=done&&Z.good,lab=q.lab||(l.o.lab||'d'),real=!!l.sw,ask=q.kind=='opt'&&(l.id=='p3'||q.ask);
  const mk=x=>{const m={};if(done&&q.kind=='pick'){x.F.forEach((f,n)=>{if(f==q.f)m[n]='gd'});if(!ok)m[a]='bd'}return m};
  const st=(z,n)=>`${y?`<p class="note ppn">${n?X('Secondo','Second'):X('Primo','First')}${done?` · ${src(z,real)}`:''}</p>`:''}${strip(z,{lv:l.o.lv,lab,mi:done&&q.mi,hide:!done,real,pick:q.kind=='pick'&&!done,mark:mk(z)})}`;
  b.innerHTML=`<div class="panel ppq"><p class="note" style="margin:0">${X('Domanda','Question')} ${Z.n+1} / ${Z.o.length}${done&&!y?` · ${src(x,real)}`:''}</p><h3>${esc(q.q)}</h3>
   ${ask&&!done?'':st(x,0)+(y?st(y,1):'')}
   <div class="acts">${ask&&!done?'':y?btn('q1',X('Primo','First'))+btn('q2',X('Secondo','Second')):btn('q1',done?X('Riascolta','Listen again'):X('Ascolta','Listen'))}</div>
   ${q.op?`<div class="ppop">${Z.op.map(n=>`<button type="button" data-ppans="${n}" ${done?'disabled':''} class="${done?(n==q.a?'gd':n==a?'bd':''):''}">${done&&n==q.a?'✓ ':done&&n==a?'✕ ':''}${esc(q.op[n])}</button>`).join('')}</div>`:''}
   <div role="status">${done?`<div class="ppres ${ok?'ok':'no'}"><p><b>${ok?X('Giusto.','Right.'):X('No.','No.')}</b> ${esc(q.why(x))}</p><button type="button" class="main" data-ppnextq="1">${Z.n+1<Z.o.length?X('Domanda seguente','Next question'):X('Vedi il risultato','See the result')} →</button></div>`:''}</div></div>`;
  if(sound&&!(ask&&!done))playQ(y&&!done?'both':'q1');
  if(done){const n=b.querySelector('[data-ppnextq]');if(n)n.focus({preventScroll:true})}}
function playQ(w){const{x,y}=curQ(),b=$('pp-body'),S=b.querySelectorAll('.ppst'),z=w=='q2'?y:x,bt=b.querySelector(`[data-ppplay="${w=='q2'?'q2':'q1'}"]`);if(bt)NS.btnNext=bt;const lb=PP.Q.ans==null?`${X('Domanda','Question')} ${PP.Q.n+1}`:x.t;
  if(w=='both'){const s=seqOf(x,S[0]);s[s.length-1].beats+=0;s[s.length-1].gap=true;play([...s,...seqOf(y,S[1])],'',lb)}else play(seqOf(z,S[w=='q2'?1:0]),'',PP.Q.ans==null?lb:z.t)}
function answer(a){const Z=PP.Q;if(!Z||Z.ans!=null)return;const{q,x}=curQ();stopAll();Z.ans=a;Z.good=q.kind=='pick'?x.F[a]==q.f:a==q.a;if(Z.good)Z.ok++;drawQ(q.kind=='opt'&&(LES()[PP.i].id=='p3'||q.ask))}
/* lezione 6: tutti gli arrivi in due brani */
const isArr=(x,m)=>x.F[m]=='T'&&x.F[m-1]=='D'||(x.F[m-1]=='D'&&x.F[m-2]=='S');
function drawFind(l){if(!PP.F)PP.F={};const b=$('pp-body');
  b.innerHTML=l.find.map(([k,hint,more],n)=>{const x=get(k);if(!x)return'';const f=PP.F[k]||(PP.F[k]={s:new Set(),st:'',h:0}),mk={};x.cs.forEach((_,m)=>{if(f.st=='ok'&&isArr(x,m))mk[m]='gd';else if(f.st=='no'&&f.s.has(m)&&!isArr(x,m))mk[m]='bd';else if(f.s.has(m))mk[m]='sel'});
    const miss=x.cs.filter((_,m)=>isArr(x,m)&&!f.s.has(m)).length,ex=[...f.s].filter(m=>!isArr(x,m)).length;let msg='';
    if(f.st=='no')msg=[ex?X(ex==1?'L’accordo in rosso non è un arrivo.':`I ${ex} accordi in rosso non sono arrivi.`,ex==1?'The chord in red is not an arrival.':`The ${ex} chords in red are not arrivals.`):'',miss?X(miss==1?'Manca ancora un arrivo.':`Mancano ancora ${miss} arrivi.`,miss==1?'One arrival is still missing.':`${miss} arrivals are still missing.`):''].filter(Boolean).join(' ');
    return`<div class="card ppex" data-find="${k}"><div class="ppcap"><b>${esc(x.t)}</b> <span class="note">${X('batt. 1–16','bars 1–16')}</span></div>${strip(f.st=='ok'?x:{...x,F:x.F.map(()=>'O')},{lv:3,lab:f.st=='ok'?x.F.map((q,m)=>isArr(x,m)?X('arrivo','arrival'):''):'w',grey:f.st!='ok',pick:f.st!='ok',press:f.s,mark:mk})}
     <div class="acts">${btn(k,X('Ascolta','Listen'))}${f.st=='ok'?'':`<button type="button" data-ppcheck="${k}" ${f.s.size?'':'disabled'}>${X('Verifica','Check')}</button>`}</div>
     <div role="status">${f.st=='ok'?`<div class="ppres ok"><p><b>${X('Trovati tutti.','You found them all.')}</b> ${esc(more)}</p></div>`:f.st=='no'?`<div class="ppres no"><p><b>${X('Non ancora.','Not yet.')}</b> ${esc(msg)}${f.h>1?' '+esc(hint):''}</p></div>`:''}</div></div>`}).join('');
  if(l.find.every(([k])=>!get(k)||PP.F[k].st=='ok')){const ti=T.findIndex(t=>t[0]==G.atA.t);
    b.insertAdjacentHTML('beforeend',`${legend()}<div class="panel" id="pp-end" style="margin-top:14px"><h2>${X('Ora sai leggere l’analisi','Now you can read the analysis')}</h2><p>${X('Rosa prepara, rosso crea tensione, verde è l’arrivo: ogni brano dell’app è scritto così. Puoi continuare con le altre cadenze o aprire un brano intero.','Pink prepares, red creates tension, green is the arrival: every tune in the app is written this way. Go on with the other cadences, or open a whole tune.')}</p><p class="acts"><button type="button" class="main ppear" data-ppgo="#learn">${esc(tr('mGuided'))} →</button><button type="button" data-ppgo="#tune-${ti}">${X('Apri Take The A Train','Open Take The A Train')} →</button></p></div>`)}}
$('v-passi').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pples!=null){stopAll();PP.i=+d.pples;PP.step='ex';PP.Q=null;render();return}
  if(d.ppstep){stopAll();PP.step=d.ppstep;PP.Q=null;render();if(d.ppstep=='q')drawQ(true);return}
  if(d.ppnota!=null){play([{notes:[SCALA[+d.ppnota][1]],beats:2,el:b}],'',NOTE_IT[SCALA[+d.ppnota][0]]);return}
  if(d.ppacc){play([{notes:SIGLE[d.ppacc],beats:4,el:b}],'',itName(d.ppacc)+' · '+d.ppacc);return}
  if(d.pptre){const z=TRE[+d.pptre];play([{notes:z[1],beats:3,el:b},{notes:z[2],beats:3,el:b}],'',z[0]);return}
  if(d.ppgt){stopAll();const ti=+d.ppgt;location.hash='tune-'+ti;let n=0;const go=()=>{const v=document.querySelector('#t-body .tabs [data-v="voices"]');if(TU.i==ti&&v){if(TU.view!='voices')v.click()}else if(++n<40&&location.hash=='#tune-'+ti)setTimeout(go,150)};setTimeout(go,300);return}
  if(d.ppplay&&d.ppplay.startsWith('g:')){const[,k,m]=d.ppplay.split(':'),x=get(k);NS.btnNext=b;play(gtSeq(x,b.closest('.ppex'),m),'',(x.built?'II–V–I':x.t)+' · '+b.textContent.replace(/^\W+/,'').trim());return}
  if(d.ppita!=null){stopAll();PP.ita=d.ppita=='1';drawNomi();$('v-passi').querySelector(`[data-ppita="${d.ppita}"]`).focus({preventScroll:true});return}
  if(d.ppplay=='scala'){const e=$('pp-body').querySelectorAll('[data-ppnota]');NS.btnNext=b;play(SCALA.map(([,m],k)=>({notes:[m],beats:1,el:e[k]})),'','Le note');return}
  if(d.ppreal!=null){stopAll();PP.real=d.ppreal=='1';drawEx(LES()[PP.i]);return}
  if(d.ppretry){PP.Q=null;drawQ(true);return}
  if(d.ppnextq){stopAll();PP.Q.n++;PP.Q.ans=null;PP.Q.op=null;if(PP.Q.n>=PP.Q.o.length&&PP.Q.ok>=Math.min(4,PP.Q.o.length)){setDone(LES()[PP.i].id);render()}else drawQ(true);return}
  if(d.ppans!=null){answer(+d.ppans);return}
  if(d.ppcheck){const k=d.ppcheck,x=get(k),f=PP.F[k];stopAll();const good=x.cs.every((_,m)=>isArr(x,m)==f.s.has(m));f.st=good?'ok':'no';if(!good)f.h++;const l=LES()[PP.i];if(l.find.every(([q])=>!get(q)||PP.F[q].st=='ok')){setDone(l.id);render();$('pp-end').scrollIntoView({block:'center',behavior:'smooth'})}else drawFind(l);return}
  if(d.pick!=null){const c=b.closest('[data-find]');if(!c){answer(+d.pick);return}
    const f=PP.F[c.dataset.find],m=+d.pick;f.s.has(m)?f.s.delete(m):f.s.add(m);if(f.st=='no'){f.st='';c.querySelectorAll('.bd').forEach(z=>z.classList.remove('bd'));c.querySelector('[role=status]').innerHTML='';c.querySelectorAll('[data-pick]').forEach(z=>z.classList.toggle('sel',f.s.has(+z.dataset.pick)))}
    b.classList.toggle('sel',f.s.has(m));b.setAttribute('aria-pressed',f.s.has(m));c.querySelector('[data-ppcheck]').disabled=!f.s.size;return}
  if(d.ppplay){if(d.ppplay=='q1'||d.ppplay=='q2'){playQ(d.ppplay);return}if(d.ppplay[0]=='*'){const sq=[];d.ppplay.slice(1).split(',').forEach(k=>{const s=seqOf(get(k),b.closest('.ppex').querySelector(`[data-ex="${k}"]`));s[s.length-1].gap=true;sq.push(...s)});NS.btnNext=b;play(sq,'',LES()[PP.i].h);return}
    const x=get(d.ppplay),c=b.closest('.pprow')||b.closest('.ppex');NS.btnNext=b;if(x.built){play(seqOf(x,c),'',b.parentNode.textContent.replace(/^\W+/,'').trim());return}play(seqOf(x,c),'',x.t+' · '+X('batt.','bar')+' '+x.bar)}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ppgo]');if(b){if(b.dataset.ppgo=='#learn'){CO.mode='guided';store.set('jc-lmode','guided')}location.hash=b.dataset.ppgo.slice(1)}});

/* ---------- agganci: rotta, barra, percorso cliccabile, Cadenze, pagina iniziale ---------- */
{const _r=route;window.removeEventListener('hashchange',_r);route=function(){const r=_r.apply(this,arguments);if(R.length&&document.body.dataset.view=='passi'){PP.Q=null;PP.step='ex';render()}return r};window.addEventListener('hashchange',route)}
{const _n=nsNav;nsNav=function(v){_n.call(this,v=='passi'?'cad':v)}}
{const _c=nsCrumbs;nsCrumbs=function(){_c.apply(this,arguments);if(document.body.dataset.view!='passi')return;const el=$('nscrumb');if(!el)return;el.hidden=false;
  el.innerHTML=[['#home','Home'],['#learn',X('Cadenze','Cadences')]].map(([u,l],k)=>`<a href="${u}"${k?' class="up"':''}>${l}</a>`).join('<i aria-hidden="true">›</i>')+`<i aria-hidden="true">›</i><span aria-current="page">${X('Primi passi','First steps')}</span>`}}
const addTab=m=>{if(!m||m.querySelector('[data-ppgo]'))return;const b=document.createElement('button');b.type='button';b.dataset.ppgo='#primi-passi';b.textContent=X('Primi passi','First steps');m.insertBefore(b,m.firstChild)};
{const _l=renderLearn;renderLearn=function(){const m=$('l-mode'),o=m&&m.querySelector('[data-ppgo]');if(o)o.remove();const r=_l.apply(this,arguments);addTab($('l-mode'));return r}}
addTab(document.querySelector('#v-cad .qgrp.nsqg .seg'));
/* il primo livello del Corso guidato si chiamava "Primi passi": due cose con lo stesso nome */
{const f=(o,a,b)=>['lHintGs','lHintG','howLearn'].forEach(k=>{if(typeof o[k]=='string')o[k]=o[k].split(a).join(b);else if(Array.isArray(o[k]))o[k]=o[k].map(s=>typeof s=='string'?s.split(a).join(b):s)});
 const a=TX.it.levels[0],b=TX.en.levels[0];TX.it.levels[0]='Prime cadenze';TX.en.levels[0]='First cadences';f(TX.it,a,'Prime cadenze');f(TX.en,b,'First cadences')}
{const _h=renderHome;renderHome=function(){const r=_h.apply(this,arguments);try{const p=document.querySelector('#v-home .nsh-paths'),h=document.querySelector('#v-home .nsh-hero');
  if(p&&!p.querySelector('[data-nshp="passi"]'))p.insertAdjacentHTML('afterbegin',`<a class="nsh-p" href="#primi-passi" data-nshp="passi"><span class="nsh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h5v-5h5v-5h5V5h3"/></svg></span><b>${X('Primi passi','First steps')}</b><span>${X('Conosci gli accordi ma non i gradi e le cadenze? Dieci lezioni brevi, a orecchio, sui brani.','You know chords but not degrees and cadences? Nine short lessons, by ear, on real tunes.')}</span><i>${X('Inizia →','Start →')}</i></a>`);
  if(h&&!h.querySelector('.pphero'))h.insertAdjacentHTML('beforeend',`<p class="pphero">${X('Non conosci ancora i gradi e le cadenze?','New to degrees and cadences?')} <a href="#primi-passi">${X('Comincia da Primi passi →','Begin with First steps →')}</a></p>`)}catch(e){console.error(e)}return r}}
try{const A=[['.ppseg','Primi passi per cominciare, poi il Corso guidato, poi Tutte le cadenze.','First steps to begin, then the Guided course, then All cadences.'],['#v-passi .hpath','Le lezioni: ✓ = completata. Puoi aprirle in qualsiasi ordine.','The lessons: ✓ = completed. You can open them in any order.'],['#v-passi .stepsw','Prima ascolta gli esempi, poi fai la prova: 4 risposte giuste su 5 completano la lezione.','Listen to the examples, then take the test: 4 right answers out of 5 complete the lesson.']];
 A.forEach(([s,i,n])=>{HINTS.it.push([s,i]);if(HINTS.en)HINTS.en.push([s,n])})}catch(e){}
{const u='url("data:image/svg+xml,'+encodeURIComponent(NSICO)+'")',st=document.createElement('style');st.textContent=`
.ppseg{margin:0 0 12px}.pphead h2{margin:0}.ppear::before{content:"";display:inline-block;width:28px;height:15px;margin-right:7px;vertical-align:-2px;background:currentColor;-webkit-mask:${u} center/contain no-repeat;mask:${u} center/contain no-repeat}
#v-passi .hpn i{font-size:13px}#v-passi .hpn.cur small{font-weight:700}
.ppst{display:flex;background:#ecebe6;border-radius:8px;overflow:hidden;margin:10px 0 12px;max-width:900px;color:#262626}
.ppc{flex:2 1 0;min-width:0;border:0;border-right:1px solid #cfcdc5;border-radius:0;background:none;padding:10px 0 8px;text-align:center;font:inherit;color:inherit;display:block;min-height:0}.ppc:last-child{border-right:0}
.ppc b{display:block;font:600 20px/1.2 var(--serif);overflow-wrap:anywhere}.ppc small{display:block;font-size:13px;color:#4d4d4d}
.ppst .ppc.now{background:#fff;box-shadow:inset 0 0 0 2px #E24B4A;border-radius:6px}
button.ppc{cursor:pointer}button.ppc:hover{background:#f8f7f3}button.ppc:focus-visible{outline:3px solid #151515;outline-offset:-3px}
.ppc.sel{background:#fff;box-shadow:inset 0 0 0 2px #151515;border-radius:6px}.ppc.gd{background:#dcefe5;box-shadow:inset 0 0 0 2px #2f7d5b;border-radius:6px}.ppc.bd{background:#fbe3e0;box-shadow:inset 0 0 0 2px #b3261e;border-radius:6px}
.ppst.lg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));max-width:none}.ppst.lg .ppc{border-bottom:1px solid #cfcdc5}
.ppn1 small{font-size:14px;margin-bottom:3px}.ppnote .ppc{flex:1 1 0}.ppacc{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}.ppgt{position:relative;max-width:900px;margin:0 0 10px}.ppgt svg{position:absolute;inset:0;width:100%;height:100%}.ppgt polyline{fill:none;stroke:#8d8b84;stroke-width:2;vector-effect:non-scaling-stroke}.ppgt span{position:absolute;transform:translate(-50%,-50%);background:#262626;color:#fff;border:2px solid #262626;border-radius:14px;padding:2px 10px;font-size:13px;line-height:1.4;white-space:nowrap}.ppgt span.t{background:#fff;color:#262626}.ppgt b{font:600 15px/1 var(--serif)}.ppul{margin:4px 0 0;padding-left:20px;max-width:75ch;line-height:1.5}.ppul li{margin:0 0 6px}.ppcap{font-size:16px}.ppsw{display:flex;align-items:center;gap:10px;margin:0 0 12px}.ppq h3{margin:4px 0 10px;font-size:19px}.ppn{margin:8px 0 -4px}
.ppop{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}.ppop button{min-height:46px;min-width:130px;font-size:16px}.ppop button:disabled{opacity:1;color:var(--ink)}.ppop .gd{border-color:#2f7d5b;box-shadow:inset 0 0 0 1px #2f7d5b}.ppop .bd{border-color:#b3261e;box-shadow:inset 0 0 0 1px #b3261e}
.ppres{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 18px;margin-top:14px;padding:12px 16px;border-radius:10px;color:#262626}.ppres p{margin:0;flex:1 1 260px}.ppres.ok{background:#dcefe5}.ppres.no{background:#fbe3e0}
.ppc small.mi{color:#7B4FC9;font-weight:700}.pplad .ppcap{margin-bottom:6px}.pprow{display:grid;grid-template-columns:minmax(200px,280px) minmax(0,1fr);gap:6px 16px;align-items:center;border-top:1px solid var(--line);padding:4px 0}.pprow .ppst{margin:6px 0}.pprh{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.35}.ppmini{flex:none;width:44px;min-width:44px!important;min-height:44px;padding:0;border-radius:50%}
@media(max-width:700px){.pprow{grid-template-columns:minmax(0,1fr);gap:0}}.ppnext{justify-content:flex-end}.pphero a{font-weight:600;color:inherit}body[data-view="passi"] #nav-do{display:none}
@media(max-width:600px){.ppacc{grid-template-columns:repeat(3,minmax(0,1fr))}.ppacc .ppc{border-bottom:1px solid #cfcdc5}.ppst .ppn1 small{font-size:12.5px}.ppnm .ppst .ppc b{font-size:13.5px;line-height:1.25;min-height:3.75em}.ppc b{font-size:15px}.ppc small{font-size:10.5px}.ppst .nsaw{margin:5px 2px}.ppst.lg{grid-template-columns:repeat(4,minmax(0,1fr))}.ppseg{display:flex}.ppseg button,#l-mode button{padding-left:9px!important;padding-right:9px!important;font-size:13px!important}#v-passi .hpn{min-width:0}#v-passi .hpn:not(.cur) small{visibility:hidden}#v-passi .hpn small{white-space:nowrap}.ppst.md{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.ppst.md .ppc{border-bottom:1px solid #cfcdc5}}@media(min-width:1000px){#v-home .nsh-paths{grid-template-columns:repeat(5,minmax(0,1fr))}}`;document.head.appendChild(st)}
/* 14:04 Laura: niente 9 aggiunte nei brani pop. Il voicing jazz dell'app (EDV) aggiunge la 9 ad accordi che non la scrivono:
   per pop e canzoni italiane (popular music) si suonano le note del dato, cioè solo quelle della sigla. Vale per brano, esempi e quiz delle cadenze. */
{const pop=t=>T[t]&&['pop','ita'].includes(REP(t));
 const _s=edvTagS;edvTagS=function(){_s.apply(this,arguments);try{T.forEach((_,t)=>{const S=SONGS&&SONGS[t];if(S&&S.s&&pop(t))S.s.forEach(c=>{if(Array.isArray(c[11]))delete c[11].sym})})}catch(e){console.warn(e)}};
 const _r=edvTagR;edvTagR=function(){_r.apply(this,arguments);try{R.forEach(r=>{if(r.v&&pop(r.t))r.v.forEach(v=>{if(Array.isArray(v))delete v.sym})})}catch(e){console.warn(e)}}}
window.__pp={snd:()=>({T,R,SONGS,edvSeq}),PP,G,get,LES,sound:k=>edvSeq(seqOf(get(k))).map(z=>z.notes)};
}
/*<TAPPA20*/
}
