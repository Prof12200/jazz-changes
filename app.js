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
let transpose=store.get('jc-trans','0')=='1',SHOWDEG=store.get('jc-deg','0')=='1',NOTA=store.get('jc-nota','berklee');

/* ================= i18n ================= */
const TX={
en:{popCadS:(a,b)=>`${a} · ${b}`,popOut:(a,b)=>`${a} — resolves to the tonic without a dominant`,popCads:'Pop / modal cadences',famNoteP:'Typical of pop and rock: they reach the tonic without a V7.',fam_p:'Pop and modal cadences',
pop_mix:'Mixolydian cadence bVII → I',pop_dplag:'Double plagal bVII → IV → I',pop_eol:'Aeolian cadence bVI → bVII → I',pop_plag:'Plagal cadence IV → I',pop_plagm:'Minor plagal IVm → I',pop_cmed:'Chromatic mediant',
repAll:'All',doShort:'Movable do',keysT:'Keyboard shortcuts',keysB:'<ul><li><kbd>Space</kbd> play / stop</li><li><kbd>T</kbd> tonic</li><li><kbd>R</kbd> roots (bass)</li><li><kbd>A</kbd> arpeggio</li><li><kbd>C</kbd> movable do</li><li><kbd>←</kbd> <kbd>→</kbd> previous / next</li><li><kbd>Esc</kbd> stop</li></ul>',ytWhole:'Original recording on YouTube',ytParts:'The red round icon next to each section name in the chart opens the original recording at that section.',lsortBy:'Order',lsortFame:'Best known',msLink:'Score on MuseScore',nfMark:'Non-functional harmony: partial automatic analysis',extNoteV:'Chords rebuilt from transcriptions and the Chordify grid, checked by ear by the teacher. No Hooktheory or YouTube links.',repPop:'International pop',repIta:'Italian pop',extNote:'Chord chart from an external transcription, not checked against the recording: no Hooktheory or YouTube links.',repNF:'Non-functional harmony',nfTitle:'Non-functional harmony.',nfIntro:'Tunes (pop and modal jazz) that the functional rules explain only in part: modal harmony, colour chords, chromatic or parallel motion, pedals and static harmony. Here the automatic analysis is partial — listen first for the colour, the bass line and the common tones.',
nfg_modale:'Modal harmony',nfg_colore:'Colour chords',nfg_cromatismo:'Chromaticism and parallel motion',nfg_pedale:'Pedal and static harmony',
nfgD_modale:'One mode held for a long time (dorian, mixolydian, lydian…): the tonic is a colour, not the goal of a cadence.',nfgD_colore:'sus, add9, maj7#11 and extended chords chosen for their sound more than for their function.',nfgD_cromatismo:'Chords that slide by half or whole steps, or move in parallel, without dominant–tonic relationships.',nfgD_pedale:'A bass note held under changing chords, or one chord held for many bars.',
nfWarnT:'Partial automatic analysis.',nfWarnJ:a=>`Modal jazz tune (group: ${a}): the functional rules read long modal chords as dominants or borrowed chords. Treat the colours and the labels below as approximate.`,nfWarn:(a,b)=>`The functional rules explain only ${a}% of the chords (group: ${b}). Chords without a role are not mistakes: listen for colour, bass line and common tones.`,ytFrom:(a,b)=>`original from ${a}`,addedSec:a=>`Sections added from an external chart (not aligned to the recording): ${a}.`,verifySec:a=>`To be checked (the chart differs from Hooktheory): ${a}.`,subtitle:'Cadences in 1,382 jazz standards and 51 pop songs, for ear training',about:'About',settings:'Settings',beginner:'Beginner',intermediate:'Intermediate',expert:'Expert',wholeTune:'♪ Explore a whole tune',loading:'Loading the catalogue…',
bTitle:'Learn the cadences, step by step',bHint:'Six short lessons. In each one: read the idea, listen to three examples (the blue sign is only the reference tonic), then take the 5-question quiz. Four right answers complete the lesson.',
prev3:'← Previous',more3:'3 more examples →',lessonQuiz:'Lesson quiz',anthology:'Example anthology',quiz:'Ear-training quiz',catalogue:'Explore the catalogue',
iQuizHint:'Choose the target degrees and outcomes to practise. You hear the tonic, then a cadence: which degree does it go to?',eQuizHint:'Questions come from the cadences that match the filters in “Explore the catalogue”.',askMode:'also ask whether the arrival is major or minor',
searchTune:'Search a title or a composer: Stella, Monk…',filters:'Filters',fQuick:'Quick examples',fKind:'What are you looking for',fTarget:'Target key (degree relative to the tonic)',fMode:'Mode of the target key',fShape:'Shape',fOutcome:'Outcome',fTens:'Tensions on the V',fBorrow:'Borrowed chords (modal interchange)',fStyle:'Style',fFame:'How well known the tune is',fForm:'Tune form',clear:'Clear filters',
tuneTitle:'Tunes by difficulty',tuneHint:'All 1,382 tunes in five levels of difficulty, the best known first. Open one to see the analysis bar by bar, the inner voices, the circle of fifths and, for about 140 tunes, the expert structure; or transcribe it by ear.',typeTitle:'Search a title or a composer: Autumn Leaves, Monk, Jobim…',
footer:'Data: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), Tom Lord discography; pop songs: Hooktheory TheoryTab (harmony only). The analysis is automatic: read it with a critical eye.',tempo:'Tempo',
listen:'▶ Listen',cadOnly:'Cadence only',tonic:'Tonic',setMet:'Position in the phrase',setMetP:'Deviation and Compose also consider where a chord falls: bar 1–4 of a 4-bar cycle, and downbeat or middle of the bar. A V7 on the first bar of a phrase, or a I on the second, is rarer than the same chord elsewhere.',roots:'Roots',ba:'Bass + chord',baTip:'Bass and chord: first the root, low, then the chord above it',rootsTip:'Roots only: hear just the bass movement',arp:'Arpeggio',arpTip:'Arpeggio: hear the notes of each chord one by one, from the bottom up',setTon:'Reference tonic',setVoic:'Voicing register',voicG:'Low',voicA:'High',voicO:'Simple',setVoicP:'How the chords are voiced when a progression plays. Low and High: rootless jazz voicings (A/B) that move to the nearest notes, the 7th falling to the 3rd; the bass plays the root separately. Low: lowest note between C3 and B3. High: all notes between F3 and A4. Simple: the earlier close voicing, without voice leading.',setTonP:'What you hear before each example: always a plain major or minor triad, without jazz extensions.',tonChord:'Chord',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Open the whole tune',
viewTracks:'Key map',scheda:'Harmonic profile',schedaNone:'No distinctive harmonic features.',schedaBack:'← Harmonic profile',tkPrev:'Previous chord',tkNext:'Next chord',tkPlay:'▶ Play',tkPause:'❚❚ Pause',tkWatch:'Watch',tkGuess:'Guess',tkAll:'Whole tune',tkGhost:'Roads not taken',tkTitle:'Tonal areas as tracks',tkPas:'passing',tkSur:(r,p)=>`Surprise: road ${r} (${p}%)`,tkRare:'rare',tkOther:'Other areas',tkHome:'home',tkRel:'relative',tkExt:'Extend the key map',tkGhostK:'ghost region',tkExp:k=>`expected: ${k}`,tkFnN:{T:'tonic',Tw:'weak tonic (prolongation)',Ts:'tonic substitute (deceptive)',S:'subdominant',D:'dominant',P:'chain link (preparation)',pas:'passing'},tkFifths:'fifths',tkFrom:b=>`from bar ${b}`,tkIn:'in',viewVoices:'Inner voices',voHint:'The guide-tone line: the 3rd and the 7th of each chord, always moving to the nearest note (often a half step, or the same note held). Choose where it starts and whether to see one line or both.',voStart:'Start on:',vo3:'3rd',vo7:'7th',voLines:'Show:',voOne:'one line',voTwo:'both lines',voBass:'▶ Bass + line',voOnly:'▶ Line only',voNote:'Click a note to hear it with its bass. Sixth chords use the 6th, triads the root, sus chords the 4th; on m7b5 chords the b5 can be used too.',
c5Title:'Circle of fifths: keys visited',c5Play:'▶ Play from this bar',c5InKey:'Key:',c5Toward:'cadence toward',c5Side:'The circle and this box follow the music. Move the slider to choose where to start.',c5Hint:'Arrows show each move to a new key, with the cadence that leads there; older arrows fade. A dashed ring marks a key that is prepared but never reached (evaded cadence). Move the slider or play the tune.',homeTitle:'Where do you want to start?',hWelcome:'Welcome back',hProg:'Your progress',hFirstQ:'Take your first quiz to fill the ring',revLes:'review',hOf:'of',hCadOk:'cadences recognised',hAcc30:(a,n)=>a+'% right answers · '+n+' in the last 30 days',hNoAns:'No quiz answers yet',hTunesN:n=>n==1?'tune analysed':'tunes analysed',hCompsN:n=>n==1?'progression composed':'progressions composed',hLast:'Last:',hNoneYet:'None yet',hCompCur:'One in progress',hStreak:'Days in a row',hWeek:'Answers this week',hAcc:'Right answers',hAccN:'last 30 days',hDays:n=>n==1?'day':'days',hRecent:'Recent activity',hNoRecent:'Nothing yet: open a tune or start a lesson.',hTrend:'Quiz trend',hTrendN:'Right answers per week',hNoTrend:'The chart appears after a few quiz answers.',hTryT:'A tune for you',hOpenB:'Open',hCompT:'Your progression',hCompN:n=>`${n} chords`,hLessT:'Lesson',hTuneT:'Tune',setData:'Your progress',helpMode:'Help: show hints on this page',sndT:'Sound',sndP:'Piano',sndS:'Synth',useT:'Test mode',useOn:'Active: this browser sends anonymous usage counts (which pages and functions you use, how many times). No names, no e-mail, no answers.',useOff:'Not active. If you join, the site sends anonymous usage counts (which pages and functions you use): it helps us understand what to improve.',useStart:'Join the test',useStop:'Leave the test',useNow:'Not sent yet:',useHi:'Test mode on: thank you! Anonymous usage counts will be sent. You can leave the test in Settings.',useBye:'Test mode off.',setDataP:'Progress is kept only in this browser. Save it to a file to keep a copy or move it to another device.',setSave:'Save progress',setLoad:'Load progress',setReset:'Reset progress',setReset2:'Confirm: delete all progress',setResetOk:'Progress reset: you start again from First steps.',setLoaded:'Progress loaded.',setBad:'This file does not contain EarDegree progress.',hToday:'Today, 5 minutes',hTodayDue:n=>`${HMAX} questions: first ${n==1?'the cadence':n+' cadences'} you got wrong, then new ones`,hTodayNew:()=>`${HMAX} questions on cadences for your level`,hTodayFirst:()=>`${HMAX} questions to find your starting point`,hTodayCats:'You will practise:',hStart:'Start',hQn:(a,b)=>`Question ${a} of ${b}`,hDone:'Done for today ✓ Come back tomorrow, or keep going.',hMore:'Keep going',hMap:'Progress',hMapSum:(a,b)=>`You recognise ${a} of ${b} cadences`,hMapLeg:['not yet heard','to practise','almost','recognised'],hMapProg:'Key:',hMapHint:'Every quiz answer updates the map. Click the cadences you want to practise (or the dots of a row to take the whole row): examples and quiz will use only those. With nothing selected, you practise the cadences marked “to practise” and “almost”.',hRec:'A tune for you',hRecWhy:'Level suited to you · it contains:',hOther:'Another one',hOpen:'Open',hExplore:'Explore',dTrain:'Train',dAnalyse:'Analyse',dCompose:'Compose',homeComp:'Build your own chord progression, choosing chord after chord among those the repertoire suggests.',hPath:'Your course',hPathN:(a,b)=>a+' of '+b+(b==1?' lesson':' lessons')+' completed',homeLearn:'A step-by-step course: from the basic cadences to the hardest ones, with examples and quizzes.',homeCad:'Practise on one kind of cadence, chosen by formula or with filters.',homeTunes:'1,382 tunes by difficulty: analyse them bar by bar or transcribe them by ear.',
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
catCount:(n,t)=>`${n} cases in ${t} tunes.`,variant:'Variant:',allVar:'all',withII:'with the II',withoutII:'without the II',pLearn:'Learn',doLabel:'Movable do (C / Am)',doTip:'Shows every chord as if the tune were in C major or A minor. The sound stays in the original key. Shortcut: C',doKey:'C',borrowedShort:'borrowed',pCad:'Cadences',pTunes:'Tunes',menu:'Menu',lTitle:'Train your ear on cadences',mGuided:'Guided course',mFree:'Free choice',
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
showUnder:'Show under each chord:',nDeg:"Degrees in the tune's key",nBerk:'Berklee',nTarget:'Target key',playTune:'▶ Play the tune',playFrom:'Play from the selected chord',omniPh:'Search a tune, composer, cadence or progression (Dm7 G7 C · II V I)',oTunes:'Tunes',oComp:'Composers',oCads:'Cadences',oProg:'Progression',oProgN:(n,m)=>`in ${n} tunes · ${m} times`,oNone:'Nothing found',oMore:n=>`… and ${n} more`,oLoading:'Searching the tunes…',oTransp:'in any key',oDeg:'degrees in the tune’s key',oHint:'Tip: type chords (Dm7 G7 Cmaj7) or degrees (ii V I, IVm I, bVII7 I) to find every tune that contains them.',oListen:'Listen',showAn:'Show analysis',showAnT:'Show the degrees under every chord. When off, point at a chord (or select it) to read its analysis.',hnV:g=>g=='I'?'Primary dominant':`Dominant of ${g}`,hnS:g=>g=='I'?'Tritone substitute':`Tritone sub to ${g}`,hnD:g=>g=='I'?'Diminished to I':`Diminished to ${g}`,hnI:{IVm:'Minor four',Im:'Minor tonic',bVII7:'Backdoor dominant',bVIImaj7:'Flat seven',bVImaj7:'Flat six',bIIImaj7:'Flat three','bII':'Neapolitan flat two','IIm7(b5)':'Half-diminished two'},famLock:'Advanced: best after level 2 of the course',advFilt:'⚙ Advanced filters',backCat:'← By category',backFilt:'← Filters',quizSel:'🎧 Quiz on this selection',structS:'Structure',structT:'Advanced: weight of every chord and reduction of the tune',compProf:'Harmonic profile of the composer',tagsT:'Harmonic features of the tune — click to find tunes that share them',tagTunes:n=>`${n} tunes share this feature`,tagEx:'Listen to the examples →',kbBtn:'Play the chords on a keyboard',kbT:'Play a progression',kbHint:'Click the keys (or play a MIDI keyboard): the chord is recognised. Add it, then the next one.',kbAdd:'Add chord',kbClear:'Clear',kbUndo:'Remove last',kbSearch:'Search this progression',kbNone:'Play at least three notes',kbMidi:'MIDI keyboard connected',spBtn:'Deviation',spT:'How unexpected each chord is after the previous ones, compared with the whole repertoire (degrees in the home key)',spTip:(v,a,b,n)=>`Deviation ${v} · ${a} after ${b}: ${n?'about 1 time in '+n:'less than 1 time in 1,000'}`,spFirst:'first chord',spCurve:'Deviation curve: click a peak to go to the chord',pComp:'Compose',cpTitle:'Compose',cpHint:'Invent a progression: after every chord, the repertoire suggests where to go.',cpKey:'Key',cpMaj:'major',cpMin:'minor',cpPred:'Predictable',cpSurp:'Surprising',cpRand:'Surprise me',cpTape:'Possible chords, from the most probable',cpRare:n=>'a random chord among '+n+' very rare ones',cpIns2:'Insert',cpFan:'Fan',cpList:'List',cpYour:'Your progression — click a chord to go back to that point and try another branch',cpListen:'▶ Listen',cpUndo:'↶ Undo',cpReset:'Start again',cpExists:'Does this progression exist?',cpAfter:(a,b)=>`After ${a} → ${b}, the repertoire goes to…`,cpAfter1:a=>`After ${a}, the repertoire goes to…`,cpOthers:n=>`${n} more`,cpWhere:x=>`Where ${x} is found`,cpCases:n=>`${n} cases in the repertoire`,cpEx:'for example:',cpThen:'Then, usually:',cpHover:'Scroll the tape to hear a chord and see where it is found.',cpRec:'Recognised:',cpBars:'Chords per bar',cpNone:'No continuation in the repertoire: go back one chord.',cpChoose:'Choose',cpCellT:'Click to work on this bar',cpEdit:'Change this chord',cpRm:'Remove this chord',cpMsB:'Tonal milestone',cpMsT2:'Set a target chord a little further on and insert a cadence leading to it',cpOp:'Mode',cpOpStep:'One chord at a time',cpMsT:'Click to set a tonal milestone here',cpArea:'Target tonal area:',cpVD:{V:'the seventh chord on the fifth degree of the target, falling a fifth onto it.',IIV:'preparation (II) and dominant (V) towards the target: the most used in jazz.',subV:'the dominant a semitone above the target; the bass falls chromatically.',IIsubV:'preparation and tritone substitute; the bass falls by semitones.',VV:'the dominant of the dominant, then the dominant: a chain of fifths.',dim:'a diminished seventh a semitone below the target, rising onto it like a leading tone.',bd:'IVm7 and bVII7 of the target: it arrives from a tone below, a soft sound borrowed from minor.',plag:'from the IV (or IVm) of the target: the “Amen” cadence, without a leading tone.'},cpAn:'Target',cpAnT:'Set a target chord at a bar and choose the cadence that leads to it',cpAnHint:'Choose where to arrive and on which chord; then pick one of the cadences. The percentage is how often the repertoire uses that cadence to reach that chord. The cadence stays fixed: then fill the gaps with the tape.',cpPrepL:'1 bar per chord',cpPrepS:'all in 1 bar',cpIns:'Insert',cpSet:'Settings: form, key, first chord',cpApply:'Apply',cpCancel:'Cancel',cpApplyN:'Changing only the key keeps your chords; changing form, mode or first chord starts again.',cpFirst:'First chord',cpFree:'Free form',cpBarsW:'bars',cpAddBlock:'block',cpStart:'Start',cpDurT:'Length of the next chord',cpBarS:'bar',cpDone:'Form complete ✓',cpFound:'You can hear it in:',cp1:'1 per bar',cp2:'2 per bar',cpIf:x=>`If you choose ${x}`,cpTimes:n=>`${n} times in the repertoire`,cpNext:'then, usually:',cpKeyAsk:'Key',cpExS:'Exists?',cpExp:'Export',cpIrT:'Open in iReal Pro',cpIrP:'The progression opens in iReal Pro if the app is installed on this device. You can also copy the link and open it where you have the app.',cpIrO:'Open in iReal Pro',cpIrC:'Copy link',cpCopied:'Link copied',cpGiro:'EarDegree progression',repMy:'My progressions',myNew:'New progression',myEmpty:'No progressions yet. Write the chords of a tune you know, or save a progression from Compose.',myDraft:'Draft',mySent:'Waiting for confirmation',myBack:'← My progressions',myTitle:'Title',myArtist:'Composer / performer',myKey:'Key',myMeter:'Metre',myAddSec:'+ Section',mySecPh:'C . Am . | F | G7 | %',myListen:'▶ Listen',mySend:'Send ⤒',myDel:'Delete',myDelQ:'Delete this progression?',myBad:n=>`${n} symbol${n==1?'':'s'} not recognised`,myFmt:'Write the chords bar by bar: | separates bars, a dot . lengthens the previous chord by one beat, % repeats the previous bar. Without dots, the chords of a bar share it equally.',myUpT:'Send this progression',myUpP:'It will be checked before it enters EarDegree. Fields with * are required.',myYear:'Year',myGenre:'Genre',myOrder:'Order of the sections in the tune',myYt:'YouTube link',mySrc:'Source link (score, MuseScore…)',myHow:'How did you get the chords?',myHow1:'by ear',myHow2:'from a score',myHow3:'from a website',myName:'Your name (for the credits)',myNote:'Notes',myOk:'I transcribed the chords myself or from a free source',mySendB:'Send',myMiss:'Fill in the title, at least one section with chords, and tick the box.',mySentT:'Sent: waiting for confirmation.',myDemoT:'Demo: nothing is sent from here; on the site it goes to the teacher.',myLimit:'You have sent many progressions today: try again tomorrow.',myBy:x=>`transcribed by ${x}`,cpToMy:'Save in My progressions',myFromCp:'From Compose',followBtn:'Follow',followT:'The chart scrolls with the music and lights up the chord you hear',guessBtn:'Guess the next chord',guessT:'The music stops before each resolution: choose where it goes',guessQ:'Where does it go?',guessOk:'Right!',guessNo:x=>`No: it was ${x}`,guessSc:(a,b)=>`${a} / ${b} right`,guessEnd:'End of the tune',clickChord:'Click a chord to hear it and read its analysis.',
legII:'II (preparation)',legV:'V7 that resolves',legVN:'V7 that does not resolve',legBD:'backdoor bVII7',legO:'arrival / other',legL2:'secondary cadence',keymap:'Keys visited (click to jump):',
viewAnalysis:'Chart',viewStructure:'Structure: weight and reduction',noTree:'The structure view needs an expert tree: about 140 tunes have one (marked “tree”).',famous:'Famous tunes:',noTitle:'No tune with this title.',tree:'tree',
degreeIn:k=>`degree in ${k}`,secCad:(k,r,d,ev)=>`Secondary cadence: <b>${k}</b> (${r}) — here it is the <b>${d}</b>${ev?' (the resolution is evaded)':''}.`,noSec:'No secondary cadence on this chord.',bar:'bar',borrowedFrom:b=>`modal interchange: ${b}`,
role:{ii:'Preparation: the II of a II–V',v:'Dominant that resolves',vn:'Dominant that does not resolve (evaded, deceptive or turnaround)',bd:'Backdoor dominant (bVII7 → I)',bl:'Blues colour chord (I7 / IV7)',o:'Arrival or other chord',mi:'Modal interchange: chord borrowed from a parallel mode'},
weightAs:'Weight measured as:',wDist:'Distance to the final tonic',wPrep:'How many chords prepare it',structural:'more structural',ornamental:'more ornamental',reduction:'Reduction',skeleton:'skeleton',complete:'complete',playLevel:'▶ Play this level',clearArrows:'Clear arrows',
levelOf:(l,m,n)=>`Level ${l} of ${m} · ${n} chords`,lvlComplete:' (complete)',lvlFinal:' (final tonic only)',clickGoal:'Click a chord: arrows show the chain of its goals, up to the final tonic.',distP:(d,w)=>`distance to the final tonic: <b>${d}</b> · chords that prepare it: <b>${w}</b>`,playChain:'Play the chain of goals',
refTonic:k=>`♪ Reference: tonic of ${k}`,refOnly:'Only the starting point — not part of the cadence.',refShort:'reference only — the cadence comes next',readAs:k=>` (read as ${k})`,
nowPlaying:'Now playing:',nothing:'Nothing playing. Press ▶ Listen on an example.',
setTitle:'Settings',setMovable:'Movable do: read in C / A minor',setMovableP:'Rewrites chord symbols as if every tune were in C major or A minor. The sound stays in the original key.',setDeg:"Show degrees in the tune's key",setDegP:'Also shows each chord’s degree relative to the tune’s tonic (e.g. #IVm7b5 – VII7) under the examples and in the formulas.',setNota:'Notation of secondary cadences',setNotaP:'Used in the anthology formulas.',setLang:'Language',setTour:'Show the guided tour again',on:'On',off:'Off',
tour:[['Welcome to EarDegree','The home page shows what to do today and your progress. Three pages at the top: <b>Train</b> (a five-level course and a free choice of cadences), <b>Analyse</b> (the repertoire by difficulty, to analyse or transcribe) and <b>Compose</b> (invent a chord progression). The <b>magnifier</b> 🔍 finds tunes, composers, cadences and progressions; the catalogue of cadences is in the <b>☰</b> menu.'],['Listening','<b>▶ Listen</b> plays the tonic of the tune — marked by a <b>blue sign</b>, it is only the reference — and then the cadence. In whole tunes, the <b>▶ of the player at the bottom</b> plays what you are looking at; <kbd>Space</kbd> does the same.'],['Menu and colours','The <b>☰</b> button opens settings (sound, tonic, language, saving your progress), information and this tour. Colours always mean the same function: <span style="color:var(--iiI);font-weight:600">purple = II</span>, <span style="color:var(--vI);font-weight:600">coral = V</span>, <span style="color:var(--teal);font-weight:600">green = target key</span>.']],
next:'Next',skip:'Skip',finish:'Start'},
it:{popCadS:(a,b)=>`${a} · ${b}`,popOut:(a,b)=>`${a} — arriva alla tonica senza dominante`,popCads:'Cadenze pop / modali',famNoteP:'Tipiche di pop e rock: arrivano alla tonica senza un V7.',fam_p:'Cadenze pop e modali',
pop_mix:'Cadenza misolidia bVII → I',pop_dplag:'Doppia plagale bVII → IV → I',pop_eol:'Cadenza eolia bVI → bVII → I',pop_plag:'Cadenza plagale IV → I',pop_plagm:'Plagale minore IVm → I',pop_cmed:'Mediante cromatica',
repAll:'Tutti',doShort:'Do mobile',keysT:'Scorciatoie da tastiera',keysB:'<ul><li><kbd>Spazio</kbd> suona / ferma</li><li><kbd>T</kbd> tonica</li><li><kbd>R</kbd> fondamentali (basso)</li><li><kbd>A</kbd> arpeggio</li><li><kbd>D</kbd> do mobile</li><li><kbd>←</kbd> <kbd>→</kbd> precedente / successivo</li><li><kbd>Esc</kbd> ferma</li></ul>',ytWhole:'Registrazione originale su YouTube',ytParts:'L’icona rossa rotonda accanto al nome di ogni sezione, negli accordi, apre la registrazione originale da quel punto.',lsortBy:'Ordine',lsortFame:'Più noti',msLink:'Spartito su MuseScore',nfMark:'Armonia non funzionale: analisi automatica parziale',extNoteV:'Giro armonico ricostruito da trascrizioni e dalla griglia di Chordify, verificato all’ascolto dall’insegnante. Niente link a Hooktheory o YouTube.',repPop:'Popular internazionale',repIta:'Popular italiana',extNote:'Giro armonico da una trascrizione esterna, non verificato sul disco: niente link a Hooktheory o YouTube.',repNF:'Armonia non funzionale',nfTitle:'Armonia non funzionale.',nfIntro:'Brani (pop e jazz modale) che le regole funzionali spiegano solo in parte: armonia modale, accordi di colore, cromatismo e movimento parallelo, pedale e armonia statica. Qui l’analisi automatica è parziale: ascolta prima il colore, la linea del basso e le note comuni.',
nfg_modale:'Armonia modale',nfg_colore:'Accordi di colore',nfg_cromatismo:'Cromatismo e movimento parallelo',nfg_pedale:'Pedale e armonia statica',
nfgD_modale:'Un modo mantenuto a lungo (dorico, misolidio, lidio…): la tonica è un colore, non la meta di una cadenza.',nfgD_colore:'sus, add9, maj7#11 e accordi estesi scelti per il suono più che per la funzione.',nfgD_cromatismo:'Accordi che scivolano per semitoni o toni, o si muovono in parallelo, senza rapporti dominante–tonica.',nfgD_pedale:'Una nota di basso tenuta sotto accordi che cambiano, o un accordo tenuto per molte battute.',
nfWarnT:'Analisi automatica parziale.',nfWarnJ:a=>`Brano jazz modale (gruppo: ${a}): le regole funzionali leggono i lunghi accordi modali come dominanti o prestiti. Considera colori ed etichette qui sotto come approssimativi.`,nfWarn:(a,b)=>`Le regole funzionali spiegano solo il ${a}% degli accordi (gruppo: ${b}). Gli accordi senza ruolo non sono errori: ascolta colore, linea del basso e note comuni.`,ytFrom:(a,b)=>`originale da ${a}`,addedSec:a=>`Sezioni aggiunte da una trascrizione esterna (non allineate al disco): ${a}.`,verifySec:a=>`Da verificare (la trascrizione differisce da Hooktheory): ${a}.`,subtitle:'Le cadenze di 1.382 standard jazz e 51 brani pop, per l’ear training',about:'Informazioni',settings:'Impostazioni',beginner:'Principiante',intermediate:'Intermedio',expert:'Esperto',wholeTune:'♪ Esplora un brano intero',loading:'Carico il catalogo…',
bTitle:'Impara le cadenze, passo dopo passo',bHint:'Sei brevi lezioni. In ognuna: leggi l’idea, ascolta tre esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz di 5 domande. Quattro risposte giuste completano la lezione.',
prev3:'← Precedenti',more3:'Altri 3 esempi →',lessonQuiz:'Quiz della lezione',anthology:'Antologia di esempi',quiz:'Quiz d’ascolto',catalogue:'Esplora il catalogo',
iQuizHint:'Scegli i gradi di arrivo e gli esiti da esercitare. Senti la tonica, poi una cadenza: verso quale grado va?',eQuizHint:'Le domande vengono dalle cadenze che corrispondono ai filtri di “Esplora il catalogo”.',askMode:'chiedi anche se l’arrivo è maggiore o minore',
searchTune:'Cerca un titolo o un autore: Stella, Monk…',filters:'Filtri',fQuick:'Esempi rapidi',fKind:'Cosa cerchi',fTarget:'Tonalità di arrivo (grado rispetto alla tonica)',fMode:'Modo della tonalità di arrivo',fShape:'Forma',fOutcome:'Esito',fTens:'Tensioni del V',fBorrow:'Prestiti (interscambio modale)',fStyle:'Stile',fFame:'Notorietà del brano',fForm:'Forma del brano',clear:'Azzera i filtri',
tuneTitle:'I brani per difficoltà',tuneHint:'Tutti i 1.382 brani in cinque livelli di difficoltà, prima i più noti. Aprine uno per vedere l’analisi battuta per battuta, le voci interne, il circolo delle quinte e, per circa 140 brani, la struttura degli esperti; oppure trascrivilo a orecchio.',typeTitle:'Cerca un titolo o un autore: Autumn Leaves, Monk, Jobim…',
footer:'Dati: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), discografia di Tom Lord; brani pop: Hooktheory TheoryTab (solo l’armonia). L’analisi è automatica: va letta con occhio critico.',tempo:'Tempo',
listen:'▶ Ascolta',cadOnly:'Solo cadenza',tonic:'Tonica',setMet:'Posizione nella frase',setMetP:'Deviazione e Compose considerano anche dove cade un accordo: battuta 1–4 di un ciclo di 4, e inizio o metà battuta. Un V7 sulla prima battuta di una frase, o un I sulla seconda, è più raro dello stesso accordo altrove.',roots:'Bassi',ba:'Basso + accordo',baTip:'Basso e accordo: prima la fondamentale nel grave, poi l’accordo sopra',rootsTip:'Solo fondamentali: senti solo il movimento del basso',arp:'Arpeggio',arpTip:'Arpeggio: senti le note di ogni accordo una alla volta, dal basso verso l’alto',setTon:'Tonica di riferimento',setVoic:'Registro voicing',voicG:'Grave',voicA:'Acuto',voicO:'Semplice',setVoicP:'Come sono disposti gli accordi quando suona un giro. Grave e Acuto: voicing jazz senza fondamentale (A/B) con condotta delle parti, cioè ogni voce va alla nota più vicina e la 7ª scende alla 3ª; il basso suona la fondamentale a parte. Grave: nota più grave tra Do3 e Si3. Acuto: tutte le note tra Fa3 e La4. Semplice: la disposizione stretta di prima, senza condotta delle parti.',setTonP:'Ciò che senti prima di ogni esempio: sempre una semplice triade maggiore o minore, senza estensioni jazz.',tonChord:'Accordo',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Apri il brano intero',
viewTracks:'Mappa tonale',scheda:'Scheda armonica',schedaNone:'Nessuna caratteristica armonica particolare.',schedaBack:'← Scheda armonica',tkPrev:'Accordo precedente',tkNext:'Accordo successivo',tkPlay:'▶ Riproduci',tkPause:'❚❚ Pausa',tkWatch:'Guarda',tkGuess:'Indovina',tkAll:'Tutto il brano',tkGhost:'Strade non prese',tkTitle:'Aree tonali come binari',tkPas:'di passaggio',tkSur:(r,p)=>`Sorpresa: strada ${r} (${p}%)`,tkRare:'rara',tkOther:'Altre aree',tkHome:'casa',tkRel:'relativa',tkExt:'Estendi la mappa tonale',tkGhostK:'regione fantasma',tkExp:k=>`attesa: ${k}`,tkFnN:{T:'tonica',Tw:'tonica debole (prolungamento)',Ts:'sostituto di tonica (inganno)',S:'sottodominante',D:'dominante',P:'anello di catena (preparazione)',pas:'di passaggio'},tkFifths:'quinte',tkFrom:b=>`da batt. ${b}`,tkIn:'in',viewVoices:'Voci interne',voHint:'La linea delle note guida: 3ª e 7ª di ogni accordo, scegliendo sempre la nota più vicina (spesso un semitono, o la stessa nota tenuta). Scegli da dove parte e se vedere una linea o entrambe.',voStart:'Parti da:',vo3:'3ª',vo7:'7ª',voLines:'Mostra:',voOne:'una linea',voTwo:'due linee',voBass:'▶ Basso + linea',voOnly:'▶ Solo linea',voNote:'Clicca una nota per sentirla con il suo basso. Negli accordi di sesta si usa la 6ª, nelle triadi la fondamentale, nei sus la 4ª; negli m7b5 si può usare anche la b5.',
c5Title:'Circolo delle quinte: tonalità toccate',c5Play:'▶ Suona da questa battuta',c5InKey:'Tonalità:',c5Toward:'cadenza verso',c5Side:'Il circolo e questo riquadro seguono la musica. Sposta il cursore per scegliere da dove partire.',c5Hint:'Le frecce mostrano ogni spostamento di tonalità, con la cadenza che ci porta; le frecce vecchie sbiadiscono. Un anello tratteggiato indica una tonalità preparata ma mai raggiunta (cadenza evitata). Muovi il cursore o suona il brano.',homeTitle:'Da dove vuoi cominciare?',hWelcome:'Bentornato',hProg:'I tuoi progressi',hFirstQ:'Fai il primo quiz per riempire l’anello',revLes:'ripassa',hOf:'su',hCadOk:'cadenze riconosciute',hAcc30:(a,n)=>a+'% di risposte giuste · '+n+' negli ultimi 30 giorni',hNoAns:'Ancora nessuna risposta ai quiz',hTunesN:n=>n==1?'brano analizzato':'brani analizzati',hCompsN:n=>n==1?'giro composto':'giri composti',hLast:'Ultimo:',hNoneYet:'Ancora nessuno',hCompCur:'Uno in corso',hStreak:'Giorni di fila',hWeek:'Risposte questa settimana',hAcc:'Risposte giuste',hAccN:'ultimi 30 giorni',hDays:n=>n==1?'giorno':'giorni',hRecent:'Attività recenti',hNoRecent:'Ancora niente: apri un brano o inizia una lezione.',hTrend:'Andamento dei quiz',hTrendN:'Risposte giuste per settimana',hNoTrend:'Il grafico compare dopo qualche risposta ai quiz.',hTryT:'Un brano per te',hOpenB:'Apri',hCompT:'Il tuo giro',hCompN:n=>`${n} accordi`,hLessT:'Lezione',hTuneT:'Brano',setData:'I tuoi progressi',helpMode:'Aiuto: mostra i suggerimenti su questa pagina',sndT:'Suono',sndP:'Pianoforte',sndS:'Synth',useT:'Modalità tester',useOn:'Attiva: questo browser invia conteggi d’uso anonimi (quali pagine e funzioni usi, quante volte). Niente nomi, niente e-mail, niente risposte.',useOff:'Non attiva. Se partecipi, il sito invia conteggi d’uso anonimi (quali pagine e funzioni usi): ci aiuta a capire cosa migliorare.',useStart:'Partecipa al test',useStop:'Esci dal test',useNow:'Non ancora inviati:',useHi:'Modalità tester attiva: grazie! Verranno inviati conteggi d’uso anonimi. Puoi uscire dal test nelle Impostazioni.',useBye:'Modalità tester disattivata.',setDataP:'I progressi restano solo in questo browser. Salvali in un file per tenerne una copia o portarli su un altro dispositivo.',setSave:'Salva i progressi',setLoad:'Carica i progressi',setReset:'Azzera i progressi',setReset2:'Conferma: cancella tutti i progressi',setResetOk:'Progressi azzerati: si riparte da Primi passi.',setLoaded:'Progressi caricati.',setBad:'Questo file non contiene progressi di EarDegree.',hToday:'Oggi, 5 minuti',hTodayDue:n=>`${HMAX} domande: prima ${n==1?'la cadenza che hai sbagliato':'le '+n+' cadenze che hai sbagliato'}, poi cadenze nuove`,hTodayNew:()=>`${HMAX} domande sulle cadenze del tuo livello`,hTodayFirst:()=>`${HMAX} domande per capire da dove partire`,hTodayCats:'Ti allenerai su:',hStart:'Inizia',hQn:(a,b)=>`Domanda ${a} di ${b}`,hDone:'Fatto per oggi ✓ Torna domani, oppure continua.',hMore:'Continua',hMap:'Progressi',hMapSum:(a,b)=>`Riconosci ${a} cadenze su ${b}`,hMapLeg:['mai ascoltata','da allenare','quasi','riconosciuta'],hMapProg:'Legenda:',hMapHint:'Ogni risposta ai quiz aggiorna la mappa. Clicca le cadenze che vuoi allenare (o i puntini di una riga per prenderla tutta): esempi e quiz useranno solo quelle. Se non selezioni nulla, ti alleni sulle cadenze “da allenare” e “quasi”.',hRec:'Un brano per te',hRecWhy:'Livello adatto a te · contiene:',hOther:'Un altro',hOpen:'Apri',hExplore:'Esplora',dTrain:'Allena',dAnalyse:'Analizza',dCompose:'Componi',homeComp:'Costruisci il tuo giro armonico scegliendo accordo dopo accordo tra quelli che suggerisce il repertorio.',hPath:'Il tuo percorso',hPathN:(a,b)=>a+(a==1?' lezione completata su ':' lezioni completate su ')+b,homeLearn:'Un corso passo per passo: dalle cadenze di base alle più difficili, con esempi e quiz.',homeCad:'Esercitati su un tipo di cadenza, scelto per formula o con i filtri.',homeTunes:'1.382 brani per difficoltà: analizzali battuta per battuta o trascrivili a orecchio.',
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
catCount:(n,t)=>`${n} casi in ${t} brani.`,variant:'Variante:',allVar:'tutte',withII:'con il II',withoutII:'senza il II',pLearn:'Impara',doLabel:'Do mobile (Do / Lam)',doTip:'Mostra ogni accordo come se il brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale. Scorciatoia: D',doKey:'D',borrowedShort:'prestito',pCad:'Cadenze',pTunes:'Brani',menu:'Menu',lTitle:'Allena l’orecchio alle cadenze',mGuided:'Corso guidato',mFree:'Scelta libera',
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
cTitle:'Catalogo delle cadenze',cHint:'Scegli una cadenza e ascoltala in brani veri. Dalle più facili.',catMenu:'Catalogo delle cadenze',exFilt:'Filtra gli esempi',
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
showUnder:'Sotto ogni accordo:',nDeg:'Gradi nella tonalità del brano',nBerk:'Berklee',nTarget:'Tonalità di arrivo',playTune:'▶ Suona il brano',playFrom:'Suona dall’accordo selezionato',omniPh:'Cerca brano, autore, cadenza o giro (Dm7 G7 C · II V I)',oTunes:'Brani',oComp:'Autori',oCads:'Cadenze',oProg:'Giro armonico',oProgN:(n,m)=>`in ${n} brani · ${m} volte`,oNone:'Nessun risultato',oMore:n=>`… e altri ${n}`,oLoading:'Cerco nei brani…',oTransp:'in qualsiasi tonalità',oDeg:'gradi nella tonalità del brano',oHint:'Suggerimento: scrivi accordi (Dm7 G7 Cmaj7) o gradi (ii V I, IVm I, bVII7 I) per trovare tutti i brani che li contengono.',oListen:'Ascolta',showAn:'Mostra analisi',showAnT:'Mostra i gradi sotto ogni accordo. Se è spento, passa sopra un accordo (o selezionalo) per leggerne l’analisi.',hnV:g=>g=='I'?'Dominante principale':`Dominante del ${g}`,hnS:g=>g=='I'?'Sostituto di tritono':`Sostituto di tritono verso il ${g}`,hnD:g=>g=='I'?'Diminuito verso il I':`Diminuito verso il ${g}`,hnI:{IVm:'Quarto grado minore',Im:'Tonica minore',bVII7:'Dominante backdoor',bVIImaj7:'Settimo grado abbassato',bVImaj7:'Sesto grado abbassato',bIIImaj7:'Terzo grado abbassato','bII':'Secondo napoletano','IIm7(b5)':'Secondo semidiminuito'},famLock:'Avanzate: consigliate dopo il livello 2 del corso',advFilt:'⚙ Filtri avanzati',backCat:'← Per categoria',backFilt:'← Filtri',quizSel:'🎧 Quiz su questa selezione',structS:'Struttura',structT:'Avanzato: peso di ogni accordo e riduzione del brano',compProf:'Profilo armonico del compositore',tagsT:'Caratteristiche armoniche del brano: clicca per trovare i brani che le condividono',tagTunes:n=>`${n} brani hanno questa caratteristica`,tagEx:'Ascolta gli esempi →',kbBtn:'Suona gli accordi su una tastiera',kbT:'Suona un giro armonico',kbHint:'Clicca i tasti (o suona una tastiera MIDI): l’accordo viene riconosciuto. Aggiungilo, poi passa al successivo.',kbAdd:'Aggiungi accordo',kbClear:'Cancella',kbUndo:'Togli l’ultimo',kbSearch:'Cerca questo giro',kbNone:'Suona almeno tre note',kbMidi:'Tastiera MIDI collegata',spBtn:'Deviazione',spT:'Quanto è inatteso ogni accordo dopo i precedenti, rispetto a tutto il repertorio (gradi nella tonalità d’impianto)',spTip:(v,a,b,n)=>`Deviazione ${v} · ${a} dopo ${b}: ${n?'circa 1 volta su '+n:'meno di 1 volta su 1.000'}`,spFirst:'primo accordo',spCurve:'Curva della deviazione: clicca un picco per andare all’accordo',pComp:'Compose',cpTitle:'Componi',cpHint:'Inventa un giro armonico: dopo ogni accordo, il repertorio ti suggerisce dove andare.',cpKey:'Tonalità',cpMaj:'maggiore',cpMin:'minore',cpPred:'Prevedibile',cpSurp:'Sorprendente',cpRand:'Sorprendimi',cpTape:'Accordi possibili, dal più probabile',cpRare:n=>'un accordo a caso tra '+n+' molto rari',cpIns2:'Inserisci',cpFan:'Raggiera',cpList:'Elenco',cpYour:'Il tuo giro — clicca un accordo per tornare a quel punto e provare un altro ramo',cpListen:'▶ Ascolta',cpUndo:'↶ Annulla',cpReset:'Ricomincia',cpExists:'Questo giro esiste già?',cpAfter:(a,b)=>`Dopo ${a} → ${b}, nel repertorio viene…`,cpAfter1:a=>`Dopo ${a}, nel repertorio viene…`,cpOthers:n=>`altre ${n}`,cpWhere:x=>`Dove si trova ${x}`,cpCases:n=>`${n} casi nel repertorio`,cpEx:'per esempio:',cpThen:'Dopo, di solito:',cpHover:'Scorri il nastro per ascoltare un accordo e vedere dove si trova.',cpRec:'Riconosciuto:',cpBars:'Accordi per battuta',cpNone:'Nessuna continuazione nel repertorio: torna indietro di un accordo.',cpChoose:'Scegli',cpCellT:'Clicca per lavorare su questa battuta',cpEdit:'Cambia questo accordo',cpRm:'Togli questo accordo',cpMsB:'Tappa tonale',cpMsT2:'Fissa un accordo d’arrivo poco più avanti e inserisci una cadenza che ci porta',cpOp:'Modalità',cpOpStep:'Un accordo alla volta',cpMsT:'Clicca per fissare qui una tappa tonale',cpArea:'Area tonale d’arrivo:',cpVD:{V:'l’accordo di settima sul V grado della meta, che scende di quinta su di essa.',IIV:'preparazione (II) e dominante (V) verso la meta: la più usata nel jazz.',subV:'la dominante a un semitono sopra la meta; il basso scende cromaticamente.',IIsubV:'preparazione e sostituto di tritono; il basso scende per semitoni.',VV:'la dominante della dominante, poi la dominante: una catena di quinte.',dim:'una settima diminuita un semitono sotto la meta, che sale su di essa come una sensibile.',bd:'IVm7 e bVII7 della meta: arriva da un tono sotto, un suono morbido preso dal minore.',plag:'dal IV (o IVm) della meta: la cadenza “dell’Amen”, senza sensibile.'},cpAn:'Meta',cpAnT:'Imposta un accordo d’arrivo in una battuta e scegli la cadenza che ci porta',cpAnHint:'Scegli dove arrivare e su quale accordo; poi una delle cadenze. La percentuale dice quanto spesso il repertorio usa quella cadenza per arrivare a quell’accordo. La cadenza resta fissa: poi riempi i buchi con il nastro.',cpPrepL:'1 batt. per accordo',cpPrepS:'tutto in 1 batt.',cpIns:'Inserisci',cpSet:'Impostazioni: forma, tonalità, primo accordo',cpApply:'Applica',cpCancel:'Annulla',cpApplyN:'Se cambi solo la tonalità il giro resta; se cambi forma, modo o primo accordo si riparte da capo.',cpFirst:'Primo accordo',cpFree:'Forma libera',cpBarsW:'batt.',cpAddBlock:'blocco',cpStart:'Inizia',cpDurT:'Durata del prossimo accordo',cpBarS:'batt.',cpDone:'Forma completa ✓',cpFound:'Lo senti in:',cp1:'1 per batt.',cp2:'2 per batt.',cpIf:x=>`Se scegli ${x}`,cpTimes:n=>`${n} volte nel repertorio`,cpNext:'poi, di solito:',cpKeyAsk:'Tonalità',cpExS:'Esiste già?',cpExp:'Esporta',cpIrT:'Apri in iReal Pro',cpIrP:'Il giro si apre in iReal Pro se l’app è installata su questo dispositivo. Puoi anche copiare il link e aprirlo dove hai l’app.',cpIrO:'Apri in iReal Pro',cpIrC:'Copia il link',cpCopied:'Link copiato',cpGiro:'Giro EarDegree',repMy:'I miei giri',myNew:'Nuovo giro',myEmpty:'Ancora nessun giro. Scrivi gli accordi di un brano che conosci, o salva un giro da Compose.',myDraft:'Bozza',mySent:'In attesa di conferma',myBack:'← I miei giri',myTitle:'Titolo',myArtist:'Autore / interprete',myKey:'Tonalità',myMeter:'Metro',myAddSec:'+ Sezione',mySecPh:'C . Am . | F | G7 | %',myListen:'▶ Ascolta',mySend:'Invia ⤒',myDel:'Elimina',myDelQ:'Eliminare questo giro?',myBad:n=>`${n} sigl${n==1?'a':'e'} non riconosciut${n==1?'a':'e'}`,myFmt:'Scrivi gli accordi battuta per battuta: | separa le battute, il punto . allunga di un movimento l’accordo precedente, % ripete la battuta precedente. Senza punti, gli accordi di una battuta se la dividono in parti uguali.',myUpT:'Invia questo giro',myUpP:'Sarà verificato prima di entrare in EarDegree. I campi con * sono obbligatori.',myYear:'Anno',myGenre:'Genere',myOrder:'Ordine delle sezioni nel brano',myYt:'Link YouTube',mySrc:'Link alla fonte (spartito, MuseScore…)',myHow:'Come hai ricavato gli accordi?',myHow1:'a orecchio',myHow2:'da uno spartito',myHow3:'da un sito',myName:'Il tuo nome (per i crediti)',myNote:'Note',myOk:'Ho trascritto io gli accordi o li ho presi da una fonte libera',mySendB:'Invia',myMiss:'Compila il titolo, almeno una sezione con accordi e spunta la casella.',mySentT:'Inviato: in attesa di conferma.',myDemoT:'Demo: da qui non parte nulla; sul sito arriva all’insegnante.',myLimit:'Oggi hai già inviato molti giri: riprova domani.',myBy:x=>`trascritto da ${x}`,cpToMy:'Salva in I miei giri',myFromCp:'Da Compose',followBtn:'Segui',followT:'La griglia scorre con la musica e illumina l’accordo che senti',guessBtn:'Indovina il prossimo',guessT:'La musica si ferma prima di ogni risoluzione: scegli dove va',guessQ:'Dove va?',guessOk:'Giusto!',guessNo:x=>`No: era ${x}`,guessSc:(a,b)=>`${a} / ${b} giusti`,guessEnd:'Fine del brano',clickChord:'Clicca un accordo per ascoltarlo e leggerne l’analisi.',
legII:'II (preparazione)',legV:'V7 che risolve',legVN:'V7 che non risolve',legBD:'backdoor bVII7',legO:'arrivo / altro',legL2:'cadenza secondaria',keymap:'Tonalità visitate (clicca per andarci):',
viewAnalysis:'Griglia',viewStructure:'Struttura: peso e riduzione',noTree:'La vista struttura richiede un albero degli esperti: circa 140 brani ce l’hanno (segnati “albero”).',famous:'Brani famosi:',noTitle:'Nessun brano con questo titolo.',tree:'albero',
degreeIn:k=>`grado in ${k}`,secCad:(k,r,d,ev)=>`Cadenza secondaria: <b>${k}</b> (${r}) — qui è il <b>${d}</b>${ev?' (la risoluzione è evitata)':''}.`,noSec:'Nessuna cadenza secondaria su questo accordo.',bar:'batt.',borrowedFrom:b=>`interscambio modale: ${b}`,
role:{ii:'Preparazione: il II di un II–V',v:'Dominante che risolve',vn:'Dominante che non risolve (evitata, d’inganno o turnaround)',bd:'Dominante backdoor (bVII7 → I)',bl:'Accordo di colore blues (I7 / IV7)',o:'Arrivo o altro accordo',mi:'Interscambio modale: accordo preso da un modo parallelo'},
weightAs:'Peso misurato come:',wDist:'Distanza dalla tonica finale',wPrep:'Quanti accordi lo preparano',structural:'più strutturale',ornamental:'più ornamentale',reduction:'Riduzione',skeleton:'scheletro',complete:'completo',playLevel:'▶ Suona questo livello',clearArrows:'Togli le frecce',
levelOf:(l,m,n)=>`Livello ${l} di ${m} · ${n} accordi`,lvlComplete:' (completo)',lvlFinal:' (solo la tonica finale)',clickGoal:'Clicca un accordo: le frecce mostrano la catena delle sue mete, fino alla tonica finale.',distP:(d,w)=>`distanza dalla tonica finale: <b>${d}</b> · accordi che lo preparano: <b>${w}</b>`,playChain:'Suona la catena delle mete',
refTonic:k=>`♪ Riferimento: tonica di ${k}`,refOnly:'È solo il punto di partenza — non fa parte della cadenza.',refShort:'solo riferimento — poi la cadenza',readAs:k=>` (letta come ${k})`,
nowPlaying:'In ascolto:',nothing:'Niente in riproduzione. Premi ▶ Ascolta su un esempio.',
setTitle:'Impostazioni',setMovable:'Do mobile: leggi in Do / La minore',setMovableP:'Riscrive le sigle come se ogni brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale.',setDeg:'Mostra i gradi nella tonalità del brano',setDegP:'Mostra anche il grado di ogni accordo rispetto alla tonica del brano (es. #IVm7b5 – VII7) sotto gli esempi e nelle formule.',setNota:'Grafia delle cadenze secondarie',setNotaP:'Usata nelle formule dell’antologia.',setLang:'Lingua',setTour:'Rivedi il tour guidato',on:'Sì',off:'No',
tour:[['Benvenuto in EarDegree','La pagina iniziale ti mostra cosa fare oggi e i tuoi progressi. Tre pagine in alto: <b>Allena</b> (un corso in cinque livelli e la scelta libera delle cadenze), <b>Analizza</b> (il repertorio per difficoltà, da analizzare o trascrivere) e <b>Componi</b> (inventa un giro armonico). La <b>lente</b> 🔍 trova brani, autori, cadenze e giri armonici; il catalogo delle cadenze è nel menu <b>☰</b>.'],['Ascoltare','<b>▶ Ascolta</b> suona la tonica del brano — segnalata da un <b>riquadro blu</b>, è solo il riferimento — e poi la cadenza. Nei brani interi, il <b>▶ del lettore in basso</b> suona ciò che stai guardando; <kbd>Spazio</kbd> fa lo stesso.'],['Menu e colori','Il pulsante <b>☰</b> apre le impostazioni (suono, tonica, lingua, salvataggio dei progressi), le informazioni e questo tour. I colori indicano sempre la stessa funzione: <span style="color:var(--iiI);font-weight:600">viola = II</span>, <span style="color:var(--vI);font-weight:600">corallo = V</span>, <span style="color:var(--teal);font-weight:600">verde = tonalità di arrivo</span>.']],
next:'Avanti',skip:'Salta',finish:'Inizia'}};
if(window.JC_DEMO){TX.en.subtitle='Demo · 17 jazz tunes and 13 pop songs';TX.it.subtitle='Demo · 17 brani jazz e 13 brani pop'}
const tr=(k,...a)=>{const v=TX[LANG][k]!==undefined?TX[LANG][k]:TX.en[k];return typeof v=='function'?v(...a):v};
const fmt=n=>n.toLocaleString(LANG=='it'?'it-IT':'en-US');
const ML=m=>m=='m'?tr('minor'):tr('major');
function applyStatic(){document.documentElement.lang=LANG;$('nav-do-l').innerHTML=`<span class="dl">${esc(tr('doShort'))}</span><span class="ds">Do</span>`;$('kbd-do').textContent=tr('doKey');$('nav-do').setAttribute('aria-pressed',transpose);$('nav-do').title=tr('doTip');$('menu').setAttribute('aria-label',tr('menu'));$('help-mode').title=$('help-mode').ariaLabel=tr('helpMode');document.querySelectorAll('[data-t]').forEach(e=>{e.innerHTML=tr(e.dataset.t)});document.querySelectorAll('[data-tp]').forEach(e=>{e.placeholder=tr(e.dataset.tp);e.setAttribute('aria-label',tr(e.dataset.tp))})}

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
let FOLLOW=store.get('jc-follow','1')=='1';const GS={on:false,ok:0,n:0};
const NOW={label:'',seq:null,bass:false};
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.9;master.connect(c);c.connect(ac.destination);setTimeout(()=>{try{pianoLoad()}catch(e){}},0)}if(ac.state=='suspended')ac.resume();return ac}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function chord(notes,t0,dur,v,step){notes=edvOne(notes);if(v=='ba'&&notes.length>1){const off=Math.min(dur/2,spb());chord([notes[0]],t0,dur,false);chord([null,...notes.slice(1)],t0+off,Math.max(.2,dur-off),false);return}if(v===true||v=='bass')notes=[notes[0],notes[0]+12];const arp=v=='arp';if(arp&&!step)step=Math.min(.22,dur/(notes.length+1));const a=audio(),t00=t0,rel0=Math.min(dur,2.2)+.6;notes.forEach((m,i)=>{if(m==null)return;const t0=arp?t00+i*step:t00,rel=arp?Math.max(.5,rel0-i*step):rel0;if(pianoNote(a,m,t0,arp?Math.max(.3,dur-i*step):dur,i))return;const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(i?2600:900,t0);f.frequency.exponentialRampToValueAtTime(i?900:400,t0+rel);const amp=i?.13:.22;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(amp,t0+.012);g.gain.exponentialRampToValueAtTime(amp*.35,t0+.35);g.gain.exponentialRampToValueAtTime(.0001,t0+rel);[['triangle',0],['sine',4]].forEach(([w,d])=>{const o=a.createOscillator();o.type=w;o.frequency.value=mtof(m);o.detune.value=d;o.connect(f);o.start(t0);o.stop(t0+rel+.05);live.push(o)});f.connect(g);g.connect(master)})}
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
function showTonic(o){const ra=o.box&&o.box.closest&&o.box.closest('.quiz,[id$="quiz"]')?'':readAs(o.tonic,o.mode);const k=realKey(o.tonic,o.mode)+(ra?tr('readAs',ra):'');const tt=$('toast');tt.innerHTML=`<b>${esc(tr('refTonic',k))}</b><span>${esc(tr('refOnly'))}</span>`;tt.hidden=false;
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
  if(e.key==' '){e.preventDefault();if(playing)stopAll();else if(CTX.replay)CTX.replay();else if(NOW.seq)play(NOW.seq,NOW.bass)}
  else if(e.key=='t'||e.key=='T'){if(CTX.tonic)CTX.tonic()}
  else if(e.key=='r'||e.key=='R'){if(CTX.roots)CTX.roots()}
  else if(e.key=='a'||e.key=='A'){if(CTX.arp)CTX.arp()}
  else if(e.key.toLowerCase()==tr('doKey').toLowerCase()){toggleDo()}
  else if(e.key=='ArrowRight'){if(CTX.next){e.preventDefault();CTX.next()}}
  else if(e.key=='ArrowLeft'){if(CTX.prev){e.preventDefault();CTX.prev()}}});

/* ================= help, about, settings, tour ================= */
const HELP={en:{
outcomes:['Outcomes of a cadence',`<ul><li><b>Resolved</b>: the V goes where it points (A7 → Dm).</li><li><b>Evaded</b>: the V goes somewhere else (A7 → Cm7).</li><li><b>Deceptive V→VI / V→bVI</b>: the V lands on the VI or bVI of its key (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: the V goes back to its II (Bbm7 – Eb7 – Bbm7): a prolongation, not a cadence.</li><li><b>II–V chain</b>: parallel II–Vs a step or half-step apart (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: at the end of the form, leading back to the top.</li></ul>`],
notations:['Four ways to write the cadence',`<p>Example: Em7b5 – A7 in Bb major, heading to D minor (the III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — the slash reads “of”.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classical</b> Roman numerals: iiø7/iii – V7/iii — lower case for minor and half-diminished chords.</li><li><b>Local key</b>: iii: iiø7 – V7 → i — first the target key, then the degrees inside it.</li></ul><p>“in C” gives the same chords as they would read in C (F#m7b5 – B7).</p><p><a href="#berklee" onclick="document.getElementById(\'help\').hidden=true">Complete guide to Berklee notation →</a></p>`],
tracks:['Key map',`<p>Each row is a tonal area, ordered by distance from the home key on the circle of fifths. A chord sits on the track of the key it belongs to; a <b>pivot</b> chord, which belongs to two keys, is drawn on both, joined by a purple bar. Chords with a <b>dashed outline</b> are passing. Shape = function: rectangle tonic, block rising to the right subdominant, block falling to the right with a point dominant. Colour = distance of the area from the home key, from blue (home) to orange (far); a thin teal band marks modal interchange.</p><p><b>Watch</b>: at every chord a fan opens with the most likely continuations in the repertoire (thicker = more likely); only one is the composer's choice. Click a road to hear it. <b>Guess</b>: pick the road before moving on. An amber dot marks a surprising choice.</p><p>A <b>dashed arrow</b> leaves a dominant that does not resolve and points to the key it led you to expect: if that key never appears in the tune, it shows up for a moment as a <b>ghost region</b> (dashed track). <b>Extend the key map</b> shows every tonicization, resolved or avoided: the chords also appear, faded, in the region they point to.</p>`],
colors:['Reading the whole tune',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">purple</span> II: preparation of a V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">coral</span> V7 that resolves (also tritone subs and diminished chords acting as V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">dashed</span> V7 that does not resolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">pink</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grey</span> arrival and other chords</li><li><span style="background:var(--mi);color:var(--miT);padding:0 6px;border-radius:4px">teal</span> modal interchange: a chord borrowed from a parallel mode (“from Aeolian”, “from Dorian”…)</li></ul><p><b>Shapes</b>: besides the colour, the II has a bar on the left, the V an arrow (→ resolves, ⇢ tritone substitute that resolves, ↛ does not resolve), the backdoor ↩; a bracket above the chart joins every II–V pair, modal interchange a cut corner. So the chart reads in black and white too, and for colour-blind eyes.</p><p><b>Deviation</b>: how unexpected each chord is after the two previous ones, compared with the whole repertoire, measured on degrees of the home key (major and minor tunes compared separately). If «Position in the phrase» is on in Settings (it is by default), it also counts where the chord falls: bar 1–4 of a 4-bar cycle, and downbeat or middle of the bar. Scale from 0 (very common) to 10 (about 1 time in 1,000): each point means half as often. The bar sits above each chord; the curve above the chart shows the shape of surprise in the tune, and a click on a peak takes you to the chord. In studies of musical expectation this measure is called <i>surprisal</i> (D. Huron, <i>Sweet Anticipation</i>, 2006).</p><p><b>Show analysis</b>: off at the start, so you see only chord symbols and colours, to listen and guess first. Point at a chord, or select it, to read its degree; switch it on to see every degree.</p><p><b>Above the grid</b>: the map of the keys visited (click a segment to jump there), how degrees are labelled (Degrees / Berklee / Target key, see the Berklee notation guide in the ☰ menu) and the Tonic, Roots, Arpeggio buttons. Click a chord: the ▶ in the player below plays from there.</p><p><b>Links.</b> Under the title: YouTube (the original recording), MuseScore (a score) or Hooktheory (the TheoryTab page). In the chart, the small red round icon next to a section name opens the recording at that section.</p><p><b>Under each chord</b> you can show: the degree in the tune's key (#IVm7b5), the Berklee label (IIm7(b5)/III), or the target key (green line: D minor (III of Bb): II).</p><p>The <b>key map</b> above the grid summarises the keys the tune visits; click a segment to jump there.</p>`],
voices:['Inner voices (guide tones)','<p>The 3rd and the 7th define a chord. Linked by the smallest step, they form a smooth line that runs through the whole tune: in a II–V–I the 7th of the II becomes the 3rd of the V, the 7th of the V falls a half step to the 3rd of the I.</p><p><b>One line</b>: the line starting on the chosen tone. <b>Both lines</b>: the 3rd–7th pair as two voices, like the left hand of a pianist.</p><p>Listen with the bass to hear the line against the harmony, or alone to sing it.</p>'],
howLearn:['How the course works','<p><b>Guided course</b>: First steps and five levels, three lessons each. In every lesson: ① listen to the examples — the tonic of the tune is played first, marked by a blue sign, only as a reference — then ② take the quiz. Four right answers out of five complete the lesson; a ✓ appears on the lesson and on the level.</p><p>The examples come from well-known tunes whose difficulty fits the level.</p><p><b>Free choice</b>: the <b>Progress</b> map shows where you stand with each cadence (light red = to practise, yellow = almost, green = recognised). Click the cadences you want to practise, or the dots of a row to take it all: examples and quiz will use only those, taken from all the tunes, best known first. With nothing selected you practise the cadences to practise and almost recognised.</p><p>Lessons already done are marked ✓ and «review»: you can take them again whenever you like.</p>'],
howComp:['How Compose works','<p>Invent a progression: after every chord, the repertoire suggests where to go.</p><ul><li><b>Form</b>: AA’BA’ (32 or 16 bars: A’ repeats A and changes only its last 2 bars; the last A’ is the same as the first), 12-bar blues, or a free form of up to 4 blocks. All degrees refer to the key of the tune. In the last 2 bars of each block the chords that lead back to the I are marked → I (dominant, II, tritone substitute, backdoor, diminished).</li><li><b>⚙ Settings</b> (next to the title): form and key. Changing only the key transposes your progression; <b>Start again</b> clears the chords and keeps the settings.</li><li><b>Empty bars</b>: point at one to see +, click it to work there (the ? moves). <b>Chords</b>: point at one for ✎ change (the tape reappears there, looking at the chords before and after), ⌫ remove, ▶ listen; click to select it and change its length with ½ · 1 · 2. <b>📍 Tonal milestone</b> (click the “?” and then 📍): choose the tonal area to arrive on (e.g. A, bar 4, IIIm); the app lists the cadences that lead there (V7, II–V, tritone substitute, II–subV, V7/V–V7, diminished, backdoor, plagal) with how often the repertoire uses each one. The cadence you insert stays fixed (dashed outline; × removes it). Then fill the gaps with the tape: near the target, the chords that lead to it are marked → and always stay on the tape.</li><li><b>First chord</b>: the progression starts on the I; click it to see, on the tape, the chords tunes really start with.</li><li><b>Length</b>: ½, 1 or 2 bars for the next chord.</li><li><b>The tape</b>: on the left the starting chord, on the right the possible next chords, from the most probable (top, blue) to the rarest (bottom, orange). The percentage is how often the repertoire goes there after the last chords. Scroll the tape (wheel, finger or ↑↓ arrows): the chord in the central band plays together with the starting chord. <b>Insert</b> (or another click on the chord, or Enter) adds it.</li><li><b>Surprise me</b>, at the end of the tape: very rare chords (below 0.5%) are hidden; Surprise me draws one at random and puts it on the tape (dashed border), to listen to and insert if you like it.</li><li><b>Your progression</b>: click a chord to go back to that point and try another way; ↶ undoes the last choice. The Deviation switch shows how unusual every chord is (bar and curve).</li><li><b>On the right</b>: if you choose that chord, the three most likely chords after it (click one to add both), and tunes where you can hear the passage (click to open them there).</li><li><b>Does it exist?</b> looks for your last chords in all the tunes.</li></ul>'],
howCad:['How the Cadences page works','<p><b>By formula</b>: choose a chord progression (for example IIm7(b5)/III – V7/III) and listen to it in many tunes, with its different outcomes. Formulas go from the easiest; the dots show the difficulty.</p><p>Advanced families (tritone substitutes, diminished chords, borrowed chords) stay closed until you complete level 2 of the course; you can still open them.</p><p><b>⚙ Advanced filters</b>: the whole catalogue, filtered by target key, mode, shape, outcome, tensions, style, how well known the tune is. Start from the quick examples.</p><p><b>🎧 Quiz on this selection</b> (inside the filters): questions on the cadences you selected.</p><p>A composer’s harmonic profile now opens from the composer’s name in each tune.</p>'],
howTunes:['How the Analyse page works','<p>Tunes are grouped in five levels of difficulty (●○○○○ … ●●●●●), computed from nine criteria: open a tune and click the <b>?</b> next to “Difficulty”. In the filter bar, click a number to show that level, click it again to show all; “Best known / A–Z” changes the order; ★ shows your favourites.</p><p>Inside a tune: <b>Analysis</b> (every chord, its function and the circle of fifths, which follows the music), <b>Inner voices</b> (the 3rd–7th line on the staff), <b>Structure</b> (for about 140 tunes with an expert tree) and <b>Transcribe</b> (write the chords by ear).</p><p>The ▶ button of the player at the bottom always plays what you are looking at.</p><p><b>Follow</b>: while the tune plays, the chart scrolls and the chord you hear lights up. <b>Guess the next chord</b>: the chords ahead are hidden; the music stops after every dominant that resolves and you choose, among three chords, where it goes. Then it plays on.</p><p><b>Search</b> (the 🔍 at the top, or press <kbd>/</kbd>): a title, a composer, a cadence (V7/II, tritone…) or a progression. Chords (Dm7 G7 Cmaj7) are found in any key; degrees (ii V I, IVm I, bVII7 I) in the key of each tune. ▶ plays the passage; click to open the tune with the passage highlighted.</p>'],
transcribe:['Transcribing a tune','<p>The tune plays without chord symbols: write one chord per box.</p><ul><li><b>Green</b>: right root and right chord family (m7, 7, maj7, m7b5, o7…). Matching tensions give a small bonus.</li><li><b>Yellow</b>: the root is right, the family is not.</li><li><b>Red</b>: wrong root.</li></ul><p><b>Helps</b>, from the lightest: function colours (where the IIs and Vs are), key map, bass degree, chord quality. Each one costs 5 points.</p><p>Listen to one section at a time, slow the tempo in the player at the bottom, and use the bass or arpeggio buttons to hear inside the chords.</p>'],
circle:['Reading the circle of fifths','<p>Outer ring: major keys; inner ring: their relative minors. Neighbours are a fifth apart: the farther an arrow travels, the more distant the modulation.</p><ul><li><b>Solid arrow</b>: the tune moves to that key; the label is the cadence used (II–V–I, V–I, subV–I, bVII7–I).</li><li><b>Dashed arrow and dashed ring</b>: a key that is prepared and then avoided (evaded cadence).</li><li>The double ring is the home key; the filled circle is where the tune is now.</li><li>Arrows sit above the keys; the latest are darker, older ones fade.</li><li>The <b>+</b> magnifier at the top right opens a large circle: it follows the music like the small one.</li></ul>'],
weight:['How heavy is a chord?',`<p>In the expert tree every chord <b>points</b> to another chord: the one it prepares or prolongs. Following the arrows you always reach the final tonic. Example in C major:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distance to the final tonic</b>: how many steps to the last Cmaj7. A7 is 3 steps away (surface), G7 is 1 step (structural).</li><li><b>How many chords prepare it</b>: G7 is prepared by Dm7, which is prepared by A7: 2. A7: 0.</li></ul><p>The first Cmaj7 is only 1 step from the end (it prolongs the final tonic) but nothing prepares it. Dark = heavy, light = ornamental.</p><p><b>Reduction</b>: the slider removes the lightest chords first; each removed chord lends its time to the chord it points to. Click a chord to see its goals; <kbd>Esc</kbd> clears the arrows.</p>`]},
it:{
outcomes:['Esiti di una cadenza',`<ul><li><b>Risolta</b>: il V va dove punta (A7 → Dm).</li><li><b>Evitata</b>: il V va altrove (A7 → Cm7).</li><li><b>Inganno V→VI / V→bVI</b>: il V arriva sul VI o sul bVI della sua tonalità (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: il V torna sul suo II (Bbm7 – Eb7 – Bbm7): è un prolungamento, non una cadenza.</li><li><b>Catena di II–V</b>: II–V paralleli a distanza di tono o semitono (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: alla fine della forma, per tornare all’inizio.</li></ul>`],
notations:['Quattro modi di scrivere la cadenza',`<p>Esempio: Em7b5 – A7 in Sib maggiore, verso Re minore (il III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — la barra si legge “del”.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classica</b> (numeri romani): iiø7/iii – V7/iii — minuscole per gli accordi minori e semidiminuiti.</li><li><b>Tonalità locale</b>: iii: iiø7 – V7 → i — prima la tonalità di arrivo, poi i gradi al suo interno.</li></ul><p>“in Do” dà gli stessi accordi come si leggerebbero in Do (F#m7b5 – B7).</p><p><a href="#berklee" onclick="document.getElementById(\'help\').hidden=true">Guida completa alla notazione Berklee →</a></p>`],
tracks:['Mappa tonale',`<p>Ogni riga è un'area tonale, ordinata per distanza dalla tonalità d'impianto sul circolo delle quinte. Un accordo sta sul binario della tonalità a cui appartiene; un accordo <b>perno</b>, che appartiene a due tonalità, è disegnato su entrambe, unite da una barra viola. Gli accordi con il <b>contorno tratteggiato</b> sono di passaggio. Forma = funzione: rettangolo tonica, blocco in salita sottodominante, blocco in discesa con la punta dominante. Colore = distanza dell'area dalla tonalità d'impianto, dal blu (casa) all'arancio (lontana); una sottile banda verde acqua segnala l'interscambio modale.</p><p><b>Guarda</b>: a ogni accordo si apre un ventaglio con le continuazioni più frequenti nel repertorio (più spesso = più probabile); solo una è la scelta del compositore. Clicca una strada per ascoltarla. <b>Indovina</b>: scegli tu la strada prima di avanzare. Un punto ambra segnala una scelta sorprendente.</p><p>Una <b>freccia tratteggiata</b> parte da una dominante che non risolve e punta alla tonalità che faceva aspettare: se quella tonalità non compare nel brano, appare per un momento come <b>regione fantasma</b> (binario tratteggiato). <b>Estendi la mappa tonale</b> mostra tutte le tonicizzazioni, risolte o evitate: gli accordi compaiono anche, sbiaditi, nella regione a cui puntano.</p>`],
colors:['Leggere il brano intero',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">viola</span> II: preparazione di un V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">corallo</span> V7 che risolve (anche sostituti di tritono e diminuiti con funzione di V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">tratteggio</span> V7 che non risolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">rosa</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grigio</span> arrivi e altri accordi</li><li><span style="background:var(--mi);color:var(--miT);padding:0 6px;border-radius:4px">verde acqua</span> interscambio modale: accordo preso da un modo parallelo (“from Aeolian”, “from Dorian”…)</li></ul><p><b>Forme</b>: oltre al colore, il II ha una barretta a sinistra, il V una freccia (→ risolve, ⇢ sostituto di tritono che risolve, ↛ non risolve), il backdoor ↩; una parentesi sopra la griglia unisce ogni coppia II–V, l’interscambio modale un angolo tagliato. Così la griglia si legge anche in bianco e nero e da chi non distingue bene i colori.</p><p><b>Deviazione</b>: quanto è inatteso ogni accordo dopo i due precedenti, rispetto a tutto il repertorio, misurato sui gradi della tonalità d’impianto (brani maggiori e minori confrontati separatamente). Se nelle Impostazioni è attiva «Posizione nella frase» (lo è di default), conta anche dove cade l’accordo: battuta 1–4 di un ciclo di 4 e inizio o metà battuta. Scala da 0 (normalissimo) a 10 (circa 1 volta su 1.000): ogni punto in più vuol dire metà delle volte. La barretta è sopra ogni accordo; la curva sopra la griglia mostra la forma della sorpresa nel brano, e un clic su un picco porta all’accordo. Negli studi sull’aspettativa musicale questa misura si chiama <i>surprisal</i> (D. Huron, <i>Sweet Anticipation</i>, 2006).</p><p><b>Mostra analisi</b>: all’inizio è spento, così vedi solo sigle e colori, per ascoltare e indovinare prima di leggere. Passa sopra un accordo, o selezionalo, per leggerne il grado; accendilo per vedere tutti i gradi.</p><p><b>Sopra la griglia</b>: la mappa delle tonalità visitate (clicca un segmento per andarci), il modo di leggere i gradi (Gradi / Berklee / Tonalità di arrivo, vedi la Guida alla notazione Berklee nel menu ☰) e i pulsanti Tonica, Bassi, Arpeggio. Clicca un accordo: il ▶ del lettore in basso suona da lì.</p><p><b>Link.</b> Sotto il titolo: YouTube (la registrazione originale), MuseScore (uno spartito) o Hooktheory (la pagina TheoryTab). Negli accordi, la piccola icona rossa rotonda accanto al nome di una sezione apre la registrazione da quel punto.</p><p><b>Sotto ogni accordo</b> puoi mostrare: il grado nella tonalità del brano (#IVm7b5), l’etichetta Berklee (IIm7(b5)/III) o la tonalità di arrivo (linea verde: Re minore (III di Bb): II).</p><p>La <b>mappa delle tonalità</b> sopra la griglia riassume le tonalità visitate; clicca un segmento per andarci.</p>`],
voices:['Voci interne (note guida)','<p>La 3ª e la 7ª definiscono un accordo. Collegate per grado più vicino formano una linea morbida che attraversa tutto il brano: in un II–V–I la 7ª del II diventa la 3ª del V, la 7ª del V scende di semitono sulla 3ª del I.</p><p><b>Una linea</b>: la linea che parte dalla nota scelta. <b>Due linee</b>: la coppia 3ª–7ª a due voci, come la mano sinistra di un pianista.</p><p>Ascoltala con il basso per sentirla contro l’armonia, oppure da sola per cantarla.</p>'],
howLearn:['Come funziona il corso','<p><b>Corso guidato</b>: Primi passi e cinque livelli, tre lezioni ciascuno. In ogni lezione: ① ascolta gli esempi — prima suona la tonica del brano, segnalata da un riquadro blu, solo come riferimento — poi ② fai il quiz. Quattro risposte giuste su cinque completano la lezione; compare un ✓ sulla lezione e sul livello.</p><p>Gli esempi vengono da brani noti, di difficoltà adatta al livello.</p><p><b>Scelta libera</b>: la mappa <b>Progressi</b> mostra a che punto sei con ogni cadenza (rosso chiaro = da allenare, giallo = quasi, verde = riconosciuta). Clicca le cadenze che vuoi allenare, o i puntini di una riga per prenderla tutta: esempi e quiz useranno solo quelle, prese da tutti i brani a partire dai più noti. Senza selezione ti alleni sulle cadenze da allenare e quasi riconosciute.</p><p>Le lezioni già fatte sono segnate con ✓ e «ripassa»: puoi rifarle quando vuoi.</p>'],
howComp:['Come funziona Componi','<p>Inventa un giro armonico: dopo ogni accordo, il repertorio ti suggerisce dove andare.</p><ul><li><b>Forma</b>: AA’BA’ (32 o 16 battute: A’ ripete A e cambia solo le ultime 2 battute; l’ultimo A’ è uguale al primo), blues in 12 battute, o forma libera fino a 4 blocchi. Tutti i gradi si riferiscono alla tonalità del brano. Nelle ultime 2 battute di ogni blocco gli accordi che riportano al I sono segnati con → I (dominante, II, sostituto di tritono, backdoor, diminuito).</li><li><b>⚙ Impostazioni</b> (accanto al titolo): forma e tonalità. Se cambi solo la tonalità il giro viene trasposto; <b>Ricomincia</b> cancella gli accordi e mantiene le impostazioni.</li><li><b>Battute vuote</b>: passa sopra per vedere +, clicca per lavorare lì (il ? si sposta). <b>Accordi</b>: passa sopra per ✎ cambiare (il nastro ricompare in quel punto, guardando l’accordo prima e quello dopo), ⌫ togliere, ▶ ascoltare; clicca per selezionarlo e cambiarne la durata con ½ · 1 · 2. <b>📍 Tappa tonale</b> (clicca il “?” e poi 📍): scegli l’area tonale d’arrivo (es. A, battuta 4, IIIm); l’app elenca le cadenze che ci portano (V7, II–V, sostituto di tritono, II–subV, V7/V–V7, diminuito, backdoor, plagale) con quanto spesso il repertorio usa ognuna. La cadenza inserita resta fissa (contorno tratteggiato; × la toglie). Poi riempi i buchi con il nastro: vicino alla meta, gli accordi che ci portano sono segnati con → e restano sempre nel nastro.</li><li><b>Primo accordo</b>: il giro parte dal I; cliccalo per vedere nel nastro gli accordi con cui iniziano davvero i brani.</li><li><b>Durata</b>: ½, 1 o 2 battute per il prossimo accordo.</li><li><b>Il nastro</b>: a sinistra l’accordo di partenza, a destra gli accordi possibili dopo, dal più probabile (in alto, blu) al più raro (in basso, arancio). La percentuale dice quanto spesso il repertorio va lì dopo gli ultimi accordi. Scorri il nastro (rotella, dito o frecce ↑↓): l’accordo nella fascia centrale suona insieme a quello di partenza. <b>Inserisci</b> (o un altro clic sull’accordo, o Invio) lo aggiunge.</li><li><b>Sorprendimi</b>, in fondo al nastro: gli accordi molto rari (sotto lo 0,5%) non compaiono; Sorprendimi ne pesca uno a caso e lo mette nel nastro (bordo tratteggiato), da ascoltare e inserire se ti piace.</li><li><b>Il tuo giro</b>: clicca un accordo per tornare a quel punto e provare un’altra strada; ↶ annulla l’ultima scelta. L’interruttore Deviazione mostra quanto è insolito ogni accordo (barretta e curva).</li><li><b>A destra</b>: se scegli quell’accordo, i tre accordi più probabili dopo (clic su uno per aggiungerli entrambi) e i brani dove senti il passaggio (clic per aprirli lì).</li><li><b>Esiste già?</b> cerca gli ultimi accordi del tuo giro in tutti i brani.</li></ul>'],
howCad:['Come funziona la pagina Cadenze','<p><b>Per formula</b>: scegli una successione (per esempio IIm7(b5)/III – V7/III) e ascoltala in molti brani, con i suoi diversi esiti. Le formule partono dalle più facili; i pallini indicano la difficoltà.</p><p>Le famiglie avanzate (sostituti di tritono, diminuiti, prestiti) restano chiuse finché non completi il livello 2 del corso; puoi comunque aprirle.</p><p><b>⚙ Filtri avanzati</b>: tutto il catalogo, filtrato per tonalità di arrivo, modo, forma, esito, tensioni, stile, notorietà del brano. Comincia dagli esempi rapidi.</p><p><b>🎧 Quiz su questa selezione</b> (dentro i filtri): domande sulle cadenze che hai selezionato.</p><p>Il profilo armonico di un compositore ora si apre dal suo nome, nella scheda di ogni brano.</p>'],
howTunes:['Come funziona la pagina Analizza','<p>I brani sono divisi in cinque livelli di difficoltà (●○○○○ … ●●●●●), calcolati da nove criteri: apri un brano e clicca il <b>?</b> accanto a “Difficoltà”. Nella barra dei filtri, un clic su un numero mostra solo quel livello, un secondo clic li mostra tutti; “Più noti / A–Z” cambia l’ordine; ★ mostra i tuoi preferiti.</p><p>Dentro un brano: <b>Analisi</b> (ogni accordo, la sua funzione e il circolo delle quinte, che segue la musica), <b>Voci interne</b> (la linea 3ª–7ª sul pentagramma), <b>Struttura</b> (per circa 140 brani con l’albero degli esperti) e <b>Trascrivi</b> (scrivi le sigle a orecchio).</p><p>Il pulsante ▶ del lettore in basso suona sempre ciò che stai guardando.</p><p><b>Segui</b>: mentre il brano suona, la griglia scorre e l’accordo che senti si illumina. <b>Indovina il prossimo</b>: gli accordi successivi sono nascosti; la musica si ferma dopo ogni dominante che risolve e tu scegli, fra tre accordi, dove va. Poi riparte.</p><p><b>Ricerca</b> (la 🔍 in alto, oppure tasto <kbd>/</kbd>): un titolo, un autore, una cadenza (V7/II, tritono…) o un giro armonico. Gli accordi (Dm7 G7 Cmaj7) si trovano in qualsiasi tonalità; i gradi (ii V I, IVm I, bVII7 I) nella tonalità di ogni brano. ▶ suona il passaggio; un clic apre il brano con il passaggio evidenziato.</p>'],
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
const ABOUT={en:['About EarDegree',`<p>EarDegree is an ear-training and harmony tool built on the chord changes of 1,382 jazz standards. It finds the cadences in each tune, labels their function, and lets you hear them in context.</p><h4>How it works</h4><ol>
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
it:['Informazioni su EarDegree',`<p>EarDegree è uno strumento di ear training e armonia costruito sulle sigle di 1.382 standard jazz. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.</p><h4>Come funziona</h4><ol>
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
function openMenu(){openModal('EarDegree',`<div class="menul"><button data-mi="set">⚙ ${esc(tr('settings'))}</button><button data-mi="diario">👥 ${esc(dt('dTitle'))}</button><button data-mi="cad">♪ ${esc(tr('catMenu'))}</button><button data-mi="stats">📊 ${esc(tr('statsTitle'))}</button><button data-mi="guide">✎ ${esc(tr('guideTitle'))}</button><button data-mi="about">ⓘ ${esc(tr('about'))}</button><button data-mi="tour">↺ ${esc(tr('setTour'))}</button></div>`);$('help-b').onclick=e=>{const b=e.target.closest('[data-mi]');if(!b)return;const k=b.dataset.mi;if(k=='cad'){$('help').hidden=true;location.hash='cadences'}else if(k=='stats'){$('help').hidden=true;location.hash='stats'}else if(k=='guide'){$('help').hidden=true;location.hash='berklee'}else if(k=='diario'){$('help').hidden=true;location.hash='diario'}else if(k=='set')openSettings();else if(k=='about')openModal(ABOUT[LANG][0],`<p><b>${esc(tr('subtitle'))}</b></p>`+ABOUT[LANG][1]+`<p class="note">${tr('footer')}</p>`,true);else{$('help').hidden=true;tour(0)}}}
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
  const meta=[realKey(tonicOf(r),modeOf(r))+(ra?' · '+tr('readIn')+' '+ra:''),t[2],r.s?tr('section')+' '+r.s:'',t[7]==2?tr('keyEst'):''].filter(Boolean).join(' · ');
  const out=r.k=='c'?' · '+tr('out')[r.o]:'';
  return `<article class="card" data-i="${idx}"><div class="hd"><button class="tt" data-open="${r.t}" data-bar="${r.b}" title="${esc(tr('openTune')+' — '+meta)}">${esc(t[0])}</button>${diBtn(diRecItem(r))}${fbBtns(fbRec(r,where||'esempio'))}
  <p class="sent">${cadSentence(r)}${esc(out)} · ${esc(tr('bars'))} ${barsTxt(r)}${ra?' · '+esc(tr('origKey',realKey(tonicOf(r),modeOf(r)))):''}</p></div>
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
function lessonPools(L){const seen=new Set(),out={};
  COURSE[L].forEach(([id,f])=>{const all=R.map((r,i)=>i).filter(i=>notExcl(i)&&!seen.has(i)&&f(R[i]));let ids=[];
    const tries=[[Math.max(1,L),4,2],[Math.max(2,L),4,2],[5,4,2],[5,4,1],[5,4,0],[Math.max(2,L),3,2],[5,3,1],[5,3,0],[5,0,0]];
    for(const[maxLv,minFame,lv]of tries){ids=oneEach(all.filter(i=>tuneLv(R[i])<=maxLv&&T[R[i].t][6]>=minFame&&isClear(R[i],lv)),r=>r.t+':'+r.g+':'+r.sh);if(ids.length>=6)break}
    ids=spread(ids.length?ids:all);ids.forEach(i=>seen.add(i));out[id]=ids});return out}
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
  const others=[];for(let L=0;L<=CO.L;L++)lessonsOf(L).forEach(([id])=>{if(L==CO.L&&id==lid)return;(CO.pools[L][id]||[]).forEach(i=>{if(qKey(i)!=qTop)others.push(i)})});
  let qPlan=[];
  lQuiz=quiz2($('l-quiz'),{n:()=>5,lvl:()=>CO.L,next:st=>{if(st.i==0&&!st.hist.length&&(!qPlan.length||qPlan.used))qPlan=shuffle([1,1,0,0,Math.random()<.5?1:0]);qPlan.used=1;
      const fromLesson=!others.length||qPlan[st.i%5]!==0,base=fromLesson?pool:others;const c=base.filter(i=>!asked.has(i));const src=c.length?c:base;if(!src.length)return null;const i=src[Math.floor(Math.random()*src.length)];asked.add(i);return qFromRec(i)},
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
  $('l-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${CO.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('');
  $('l-more').hidden=$('l-prev').hidden=pool.length<=3;if(CO.step=='ex'&&!$('v-learn').hidden)firstCardCtx($('l-ex'),lnav)}
/* free choice: difficulty of the tunes, how many tunes, cadences up to a level */
const FR={sel:new Set(store.get('jc-fsel','').split('~').filter(Boolean)),page:0,pool:[],auto:'',hard:store.get('jc-fhard','')=='1'};
function freeCats(){const cs=mapCats();let ids=cs.filter(c=>FR.sel.has(c.id)).map(c=>c.id);FR.auto='';
  if(!ids.length){ids=cs.filter(c=>{const t=stOf(c);return t==1||t==2}).map(c=>c.id);FR.auto=ids.length?'weak':''}
  if(!ids.length){ids=cs.filter(c=>c.lv==1).map(c=>c.id);FR.auto='lv1'}return new Set(ids)}
function freePool(){const ok=freeCats(),fam=i=>T[i]?T[i][6]:0;const base=R.map((r,i)=>i).filter(i=>R[i].k=='c'&&rateOf(R[i].t)>=0&&ok.has(catOf(R[i]))&&(FR.hard||notExcl(i))).sort((a,b)=>(fam(R[b].t)-fam(R[a].t))||a-b);
  if(FR.hard)return spread(base);const clr=oneEach(base.filter(i=>fam(R[i].t)>=4&&isClear(R[i])),r=>r.t+':'+catOf(r));return spread(clr.length>=Math.min(8,base.length)?clr:oneEach(base.filter(i=>isClear(R[i],0)),r=>r.t+':'+catOf(r)).concat(base).filter((v,k,a)=>a.indexOf(v)==k))}
function initFree(){$('lf-hard').checked=FR.hard;$('lf-hard').onchange=e=>{FR.hard=e.target.checked;store.set('jc-fhard',FR.hard?'1':'');FR.page=0;renderFree()};$('lf-clr').onclick=()=>{FR.sel.clear();store.set('jc-fsel','');FR.page=0;homeMap();renderFree()};
  $('lf-more').onclick=()=>fPage(1);$('lf-prev').onclick=()=>fPage(-1);$('lf-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>fPage(1),prev:()=>fPage(-1)});
  const fAsked=new Set();fQuiz=quiz2($('lf-quiz'),{n:()=>10,lvl:()=>Math.max(0,Math.min(4,userLv())),next:()=>{const c=FR.pool.filter(i=>!fAsked.has(i)&&REP(R[i].t)!='pop');const src=c.length?c:FR.pool;if(!src.length)return null;const i=src[Math.floor(Math.random()*Math.min(src.length,200))];fAsked.add(i);return qFromRec(i)}});fQuiz.started=false}
function fPage(d){const p=Math.max(1,Math.ceil(FR.pool.length/3));FR.page=((FR.page+d)%p+p)%p;stopAll();renderFex()}
function renderFree(){FR.pool=freePool();const n=FR.sel.size;
  $('lf-count').textContent=(n?tr('fSel',n):FR.auto=='weak'?tr('fAutoWeak'):tr('fAutoL1'))+' · '+tr('freeCount',fmt(FR.pool.length));$('lf-clr').hidden=!n;const key=FR.pool.length+':'+FR.pool.slice(0,5).join(',')+':'+FR.hard;setTimeout(()=>{if(fQuiz&&!$('l-free').hidden&&!$('v-learn').hidden&&fQuiz.key!==key){fQuiz.key=key;fQuiz.start()}},30)}
function renderFex(){const ids=FR.pool.slice(FR.page*3,FR.page*3+3);setTimeout(()=>{if(!$('l-free').hidden&&!$('v-learn').hidden)firstCardCtx($('lf-ex'),{next:()=>fPage(1),prev:()=>fPage(-1)})});$('lf-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${FR.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;$('lf-more').hidden=$('lf-prev').hidden=FR.pool.length<=3}

/* ================= difficulty of cadences ================= */
let CSC=null;
function cadScore(r){if(r.k=='p')return 3+(['plag','mix'].includes(r.pc)?0:1);if(r.k=='i')return 4+(['IVm7','IVm6','IVm','bVII7'].includes(r.bo)?0:1.5);const pc=DEG.indexOf(r.g),d=Math.min((pc*7)%12,12-(pc*7)%12);
  return d*.8+(r.m=='m'?1:0)+({risolta:0,evitata:2,'inganno V→VI':1.5,'inganno V→bVI':2.5,'catena II–V':3,vamp:1,turnaround:1.5}[r.o]||1)+(/subV/.test(r.sh)?2:0)+(r.sh=='viio7-I'?2:0)+(r.sh=='V'?.5:0)+(XT(r)?1:0)}
const lb=(a,v)=>{let lo=0,hi=a.length;while(lo<hi){const m=lo+hi>>1;a[m]<v?lo=m+1:hi=m}return lo};
function cadScores(){if(CSC)return CSC;const s=R.map(cadScore),o=s.slice().sort((a,b)=>a-b);CSC={s,lv:s.map(v=>Math.min(5,Math.floor((lb(o,v)+lb(o,v+1e-9))/2/o.length*5)+1))};return CSC}
const dots=n=>'●'.repeat(n)+'○'.repeat(5-n);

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
function formulaOf(r){if(r.k=='p')return'Pop: '+popName(r.pc);if(r.k=='i')return'Interchange: '+r.bo;const n=r.n.split('|'),l=r.l.split('|');const f=n.filter((x,j)=>l[j]&&!['I','VI','bVI'].includes(l[j])).join(' → ');return f?f+'§'+r.g:''}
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
function catOf(r){if(r.k=='p')return'p|'+r.pc;if(r.k=='i')return'i|'+IGRP(r.bo);const l=r.l.split('|');const k=l.includes('subV')?'subV':l.includes('viio7')?'viio7':l.includes('V')?'V':null;return k?k+'|'+r.g:null}
const FAMS=['V','subV','viio7','i','p'];
const POPC={mix:['bVII → I','Bb → C'],dplag:['bVII → IV → I','Bb → F → C'],eol:['bVI → bVII → I','Ab → Bb → C'],plag:['IV → I','F → C'],plagm:['IVm → I','Fm → C'],cmed:['I ↔ bIII / III / bVI / VI','C → Ab, C → E …']};
const popName=pc=>tr('pop_'+pc);
let CATS=null,CATBY={};
function buildCats(){if(CATS)return CATS;const m=new Map();R.forEach((r,i)=>{const c=catOf(r);if(!c)return;if(!m.has(c))m.set(c,[]);m.get(c).push(i)});
  const cs=cadScores().s;const maxN=Math.max(...[...m.values()].map(x=>x.length));
  CATS=[...m.entries()].map(([id,ids])=>{const[fam,g]=id.split('|');const tunes=new Set(ids.map(i=>R[i].t)).size;const res=ids.filter(i=>R[i].o=='risolta').length;
    const minor=ids.filter(i=>R[i].m=='m').length*2>ids.length;const d=ids.reduce((a,i)=>a+cs[i],0)/ids.length+2*(1-Math.log(ids.length)/Math.log(maxN+1));
    return{id,fam,g,ids,tunes,res,minor,d}});
  const ds=CATS.map(c=>c.d).sort((a,b)=>a-b);CATS.forEach(c=>{c.lv=Math.min(5,Math.floor(lb(ds,c.d)/ds.length*5)+1);CATBY[c.id]=c});return CATS}
function humName(c){if(c.fam=='p')return popName(c.g);if(c.fam=='i')return tr('hnI')[c.g]||c.g;return tr({V:'hnV',subV:'hnS',viio7:'hnD'}[c.fam],c.g)}
const catSub=c=>c.fam=='p'?catInC(c):catName(c)+' · '+catInC(c);
function catName(c){if(c.fam=='p')return popName(c.g);if(c.fam=='i')return c.g;const p={V:'V7',subV:'subV7',viio7:'VIIo7'}[c.fam];return c.g=='I'?p+' → I'+(c.minor?'m':''):p+'/'+c.g}
function catInC(c){if(c.fam=='p')return(POPC[c.g]||['',''])[1];if(c.fam=='i')return inC(c.g.replace(/\(b5\)/,'b5'));const t=DEG.indexOf(c.g),tg=SP[0][t]+(c.minor?'m':'');const d={V:7,subV:1,viio7:11}[c.fam],r=(t+d)%12;return(c.fam=='viio7'?['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][r]+'o7':SP[0][r]+'7')+' → '+tg}
const splitFam=f=>f=='V';
/* horizontal bars: length = number of tunes, split resolved / not resolved for the V7 family */
function catChart(list,sel,clickAttr){const max=Math.max(1,...list.map(c=>c.tunes));let h='';
  for(const f of FAMS){const g=list.filter(c=>c.fam==f);if(!g.length)continue;const op=g.some(c=>c.id==sel)||(!sel&&f==FAMS.find(x=>list.some(c=>c.fam==x)));const lk=['subV','viio7','i'].includes(f)&&!advOpen();h+=`<details class="cfam${lk?' lk':''}"${op?' open':''}><summary><h4>${esc(tr('fam_'+f))} <span class="note">${g.length}</span></h4>${lk?`<span class="lkn">🔒 ${esc(tr('famLock'))}</span>`:''}</summary>${!splitFam(f)?`<p class="note">${esc(tr(f=='i'?'famNoteI':f=='p'?'famNoteP':'famNoteS'))}</p>`:''}`;
    h+=g.map(c=>{const w=c.tunes/max*100,rp=c.ids.length?c.res/c.ids.length:0;return `<button class="crow${c.id==sel?' on':''}" ${clickAttr}="${esc(c.id)}" title="${esc(humName(c)+' · '+catName(c)+' · '+tr('inC')+' '+catInC(c))}"><span class="cl">${esc(humName(c))}<small>${esc(catSub(c))}</small></span><span class="cb"><span class="cbar" style="width:${w.toFixed(1)}%">${splitFam(f)?`<i class="r" style="width:${(rp*100).toFixed(1)}%"></i><i class="u"></i>`:'<i class="n" style="width:100%"></i>'}</span></span><span class="cn">${fmt(c.tunes)}${splitFam(f)?` · ${Math.round(rp*100)}%`:''}</span></button>`}).join('')+'</details>'}
  return h}
function makeAnth(root,defFame){buildCats();const A={cur:null,page:0,of:null,ii:'',ord:store.get('jc-aord','diff'),th:+store.get('jc-ath','20')};
  root.innerHTML=`<div class="panel"><h2 hidden></h2><p class="hint ah" hidden></p><div class="acts" hidden><label class="note ordl"></label><select class="ford" style="width:auto"></select><label class="note thl"></label><select class="fth" style="width:auto"></select><select class="fame" style="width:auto"></select></div>
   <div class="cchart"><div class="clist"></div></div><div class="fhead" style="margin-top:16px"></div></div><div class="exl"></div><p class="acts"><button class="ghost exp"></button><button class="exm"></button></p>`;
  const q=s=>root.querySelector(s);let fameV=String(defFame);
  const visible=()=>{const th=T.length>200?20:1;let l=CATS.filter(c=>c.tunes>=th);l.sort((a,b)=>a.d-b.d);return l};
  const cur=()=>CATBY[A.cur];
  const order=()=>{const c=cur();if(!c)return[];let ids=famous(c.ids,+fameV);if(A.ii)ids=ids.filter(i=>(R[i].l.split('|').includes('II'))==(A.ii=='y'));if(A.of)ids=ids.filter(i=>coarse(R[i])==A.of);
    const g=new Map();ids.forEach(i=>{const o=coarse(R[i]);if(!g.has(o))g.set(o,[]);g.get(o).push(i)});const groups=[...g.values()].sort((a,b)=>b.length-a.length).map(spread);const out=[];for(let k=0,left=true;left;k++){left=false;for(const l of groups)if(k<l.length){left=true;out.push(l[k])}}return out};
  const page=d=>{const n=order().length,p=Math.max(1,Math.ceil(n/3));A.page=((A.page+d)%p+p)%p;stopAll();render()};
  function statics(){q('h2').textContent=tr('anthology');q('.ah').textContent=tr('catHint');q('.ordl').textContent=tr('sortBy');q('.thl').textContent=tr('thLabel');
    q('.ford').innerHTML=[['diff',tr('ordDiffC')],['freq',tr('ordFreqC')]].map(([v,l])=>`<option value="${v}"${A.ord==v?' selected':''}>${esc(l)}</option>`).join('');
    q('.fth').innerHTML=[10,20,50,0].map(v=>`<option value="${v}"${A.th==v?' selected':''}>${esc(v?tr('thN',v):tr('thAll'))}</option>`).join('');
    q('.fame').innerHTML=[['0',tr('allTunes')],['3','★★★ '+tr('andUp')],['4','★★★★ '+tr('andUp')],['5',tr('only5')]].map(([v,l])=>`<option value="${v}"${v==fameV?' selected':''}>${esc(l)}</option>`).join('');
    q('.exp').textContent=tr('prev3')}
  function drawChart(){const l=visible();if(!l.find(c=>c.id==A.cur))A.cur=(l[0]||{}).id;q('.clist').innerHTML=catList(l,A.cur)}
  function render(){const c=cur();if(!c){q('.fhead').innerHTML='';q('.exl').innerHTML='';return}
    const oc={};c.ids.forEach(i=>{const o=coarse(R[i]);oc[o]=(oc[o]||0)+1});const withII=c.ids.filter(i=>R[i].l.split('|').includes('II')).length;
    q('.fhead').innerHTML=`<div class="formula">${esc(humName(c))} <button class="q" data-help="notations" aria-label="?">?</button></div><div class="inc">${c.fam=='p'?'':`<b class="fsig">${esc(catName(c))}</b> · `}<span class="note">${esc(tr('inC'))}</span> ${esc(catInC(c))}</div>
     <div class="note" style="margin:6px 0 8px"><span class="badge">${esc(tr('difficulty'))} ${dots(c.lv)}</span> ${esc(tr('catCount',fmt(c.ids.length),fmt(c.tunes)))}</div>
     <details class="exf"${A.of||A.ii?' open':''}><summary>⋯ ${esc(tr('exFilt'))}</summary>${c.fam=='V'?`<div class="chips" style="margin-bottom:6px"><span class="note" style="align-self:center">${esc(tr('variant'))}</span>${[['',tr('allVar'),c.ids.length],['y',tr('withII'),withII],['n',tr('withoutII'),c.ids.length-withII]].map(([v,l,n])=>`<button class="chip${A.ii==v?' on':''}" data-ii="${v}">${esc(l)} · ${fmt(n)}</button>`).join('')}</div>`:''}
     <div class="chips"><span class="note" style="align-self:center">${esc(tr('fOutcome'))}</span>${Object.entries(oc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([o,n])=>`<button class="chip${A.of==o?' on':''}" data-of="${esc(o)}">${esc(tr('out')[o]||o)} · ${fmt(n)}</button>`).join('')}${A.of?`<button class="chip" data-of="">${esc(tr('allOut'))}</button>`:''}</div></details>`;
    const ord=order();const ids=ord.slice(A.page*3,A.page*3+3);
    q('.exl').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${A.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;
    q('.exm').hidden=q('.exp').hidden=ord.length<=3;q('.exm').textContent=(A.page+1)*3>=ord.length?tr('startAgain'):tr('more3');if(root.offsetParent)firstCardCtx(q('.exl'),{next:()=>page(1),prev:()=>page(-1)})}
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
function renderLib(){const q=TL.q;let ids=T.map((t,i)=>i);const byC=i=>norm(T[i][1]).includes(q);if(q)ids=ids.filter(i=>norm(T[i][0]).includes(q)||byC(i));const base=TL.fav?ids.filter(i=>rateOf(i)==TL.fav):ids;if(TL.lv)ids=ids.filter(i=>T[i][8]==TL.lv);if(TL.fav)ids=ids.filter(i=>rateOf(i)==TL.fav);const preRep=ids;ids=ids.filter(repOk);
  const nLv=l=>base.filter(i=>T[i][8]==l&&repOk(i)).length;
  ids.sort(TL.sort=='az'?(a,b)=>T[a][0].localeCompare(T[b][0]):(a,b)=>(T[b][6]-T[a][6])||T[a][0].localeCompare(T[b][0]));
  const nUp=T.filter((t,i)=>rateOf(i)>0).length;
  const nR=k=>preRep.filter(i=>{const o=TL.rep;TL.rep=k;const r=repOk(i);TL.rep=o;return r}).length;
  $('lib-rep').innerHTML=[['all',tr('repAll')],['jazz','Jazz'],['pop',tr('repPop')],['ita',tr('repIta')],['nf',tr('repNF')],['my',tr('repMy')]].map(([k,l])=>{const n=k=='my'?myAll().length:nR(k);return`<button class="chip${TL.rep==k?' on':''}${k=='my'?' mychip':''}" data-rep="${k}" aria-pressed="${TL.rep==k}"${!n&&TL.rep!=k&&k!='my'?' disabled':''}>${esc(l)} <span class="note">${fmt(n)}</span></button>`}).join('');
  if(TL.rep=='my'){$('lib-nf').hidden=true;$('lib-lv').hidden=true;$('lib-list').innerHTML=myListHtml();return}
  $('lib-nf').hidden=TL.rep!='nf';$('lib-nf').innerHTML=`<b>⚠ ${esc(tr('nfTitle'))}</b> ${esc(tr('nfIntro'))}`;
  $('lib-lv').hidden=TL.rep=='nf';
  if(TL.rep=='nf'){let h='';for(const g of NFG){const l=ids.filter(i=>META(i).grp==g);if(!l.length)continue;h+=`<div class="libg"><h3>${esc(tr('nfg_'+g))} <span class="note">${fmt(l.length)} ${esc(tr('tunesWord'))}</span></h3><p class="note" style="margin:0 0 6px">${esc(tr('nfgD_'+g))}</p><div class="chips">${l.map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1])}">${esc(T[i][0])} <span class="note">· ${esc(T[i][1])}${REP(i)!='jazz'?' · '+META(i).cov+'%':''}</span></button>`).join('')}</div></div>`}$('lib-list').innerHTML=h||`<div class="empty">${esc(tr('noTitle'))}</div>`;return}
  $('lib-lv').innerHTML=`<button class="chip${TL.fav==1?' on':''}" data-fav="1" aria-pressed="${TL.fav==1}">★ ${esc(tr('favs'))} <span class="note">${nUp}</span></button><span class="sep"></span>`+`<span class="note" style="align-self:center">${esc(tr('difficulty'))}:</span>`+[1,2,3,4,5].map(l=>`<button class="chip${TL.lv==l?' on':''}" data-lv="${l}" aria-pressed="${TL.lv==l}" title="${esc(tr('diffN',l))}" style="min-width:2.4em;justify-content:center"${!nLv(l)&&TL.lv!=l?' disabled':''}>${l} <span class="note">${fmt(nLv(l))}</span></button>`).join('')+`<span class="sep"></span><span class="note" style="align-self:center">${esc(tr('lsortBy'))}:</span>`+[['fame',tr('lsortFame')],['az','A–Z']].map(([k,l])=>`<button class="chip${TL.sort==k?' on':''}" data-sort="${k}" aria-pressed="${TL.sort==k}">${esc(l)}</button>`).join('');
  let h='';for(const l of[1,2,3,4,5]){const g=ids.filter(i=>T[i][8]==l);if(!g.length)continue;const lim=q||TL.all.has(l)?g.length:24;
    h+=`<div class="libg"><h3 title="${esc(tr('diffN',l))}"><span class="dots" aria-label="${esc(tr('diffN',l))}">${dots(l)}</span> <span class="note">${fmt(g.length)} ${esc(tr('tunesWord'))}</span></h3><div class="chips">${g.slice(0,lim).map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1]+' · '+T[i][2])}${NF(i)?' · '+esc(tr('nfMark')):''}">${esc(T[i][0])}${NF(i)?' <span class="nfm" aria-label="'+esc(tr('nfMark'))+'">⚠</span>':''}${rateMark(i)}${(q&&byC(i))||REP(i)!='jazz'?` <span class="note">· ${esc(T[i][1])}</span>`:''} <span class="fame">${'★'.repeat(T[i][6])}</span></button>`).join('')}${g.length>lim?`<button class="chip ghost" data-all="${l}">${esc(tr('showAllN',fmt(g.length)))}</button>`:''}</div></div>`}
  $('lib-list').innerHTML=h||`<div class="empty">${esc(TL.fav?tr('noFav'):tr('noTitle'))}</div>`}
function initLib(){$('t-q').oninput=e=>{TL.q=norm(e.target.value.trim());renderLib()};
  $('lib-rep').onclick=e=>{const b=e.target.closest('[data-rep]');if(!b)return;TL.rep=b.dataset.rep;renderLib()};
  $('lib-lv').onclick=e=>{const f=e.target.closest('[data-fav]');if(f){TL.fav=TL.fav==+f.dataset.fav?0:+f.dataset.fav;renderLib();return}const so=e.target.closest('[data-sort]');if(so){TL.sort=so.dataset.sort;store.set('jc-lsort',TL.sort);renderLib();return}const b=e.target.closest('[data-lv]');if(!b)return;TL.lv=TL.lv==+b.dataset.lv?0:+b.dataset.lv;renderLib()};
  $('lib-list').onclick=e=>{const a=e.target.closest('[data-all]');if(a){TL.all.add(+a.dataset.all);renderLib();return}const b=e.target.closest('[data-open]');if(b)openTune(+b.dataset.open)}}
function profileHtml(t){const c=CRIT();return `<div class="prof"><table>${t[10].map((v,k)=>`<tr><td>${esc(c[k])}</td><td><span class="bar10">${'<i class="on"></i>'.repeat(v+1)}${'<i></i>'.repeat(9-v)}</span></td></tr>`).join('')}</table><p class="note">${esc(tr('profNote'))}</p></div>`}

/* ================= transcribe ================= */
/* chord class: root + family; tensions give a bonus */
function chordClass(q){q=q.replace(/\s/g,'');
  if(/^(07|o7|°7|dim7)/.test(q))return'o7';if(/^(m7b5|ø|-7b5|mi7b5|min7b5|m7\(b5\))/.test(q))return'ø';if(/^(0|o|°|dim)$/.test(q))return'o';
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
   <div class="acts" style="margin-bottom:8px"><label class="note" for="tx-sec">${esc(tr('txSection'))}</label><select id="tx-sec" style="width:auto">${[`<option value="-1">${esc(tr('txWhole'))} (${nb} ${esc(tr('bars'))})</option>`,...secs.map((s,k)=>`<option value="${k}"${TX_.sec==k?' selected':''}>${esc(s.name||'—')} · ${esc(tr('bars'))} ${s.b0+1}–${s.b1+1}</option>`)].join('')}</select>
   <button class="ghost" id="tx-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="tx-${k}"`,TU.bass)}</div>
   <div class="acts" style="margin-bottom:8px"><span class="note">${esc(tr('txHelps'))}</span>${HELPS.map(([k,l])=>`<button class="chip${H(k)?' on':''}" data-h="${k}" aria-pressed="${H(k)}">${esc(l)}</button>`).join('')}</div>
   ${H('key')?`<div class="keymap">${keyMap(S,bpb,nb,ton,mo).filter(s=>s.b+s.n-1>=b0&&s.b<=b1).map(s=>`<span style="flex:${Math.min(s.b+s.n-1,b1)-Math.max(s.b,b0)+1} 1 0;background:${KMC[s.deg]||'#ece9e2'}" title="${esc(s.name)}">${esc(s.deg)}</span>`).join('')}</div>`:''}
   <div class="tgrid" id="txgrid"></div>
   <div class="palette" id="tx-pal"><div>${(transpose?SP[tgtOf(mo)]:KMAJ).map(n=>`<button data-r="${n}">${n}</button>`).join('')}</div><div>${['maj7','6','m7','m6','7','m7b5','o7','7b9','7alt','7sus','mMaj7'].map(q=>`<button data-q="${q}">${q}</button>`).join('')}</div></div>
   <div class="acts" style="margin-top:12px"><button class="main" id="tx-check">${esc(tr('txCheck'))}</button><button id="tx-sol">${esc(tr('txSolution'))}</button><button class="ghost" id="tx-reset">${esc(tr('startAgain'))}</button></div>
   <div id="tx-res"></div><p class="note">${esc(transpose?tr('txMovable',keyLabel(ton,mo)):tr('txKey',realKey(ton,mo)))} ${esc(tr('txTip'))}</p></div>`;
  let html='';for(let b=b0;b<=b1;b++){const st=b*bpb,en=st+bpb;const ii=idx.filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    html+=`<div class="tb" data-bar="${b}"><span class="bn">${b+1}</span>`+(ii.length?ii.map(i=>{const c=S.s[i],a=TX_.ans[i]||'';let st2='';
      if((TX_.checked&&a.trim())||TX_.shown){const u=readChord(a),k=readChord(disp(i));st2=!u?'no':u.pc==k.pc&&u.cls==k.cls?'ok':u.pc==k.pc?'half':'no'}
      const hint=[H('root')?c[3].match(/^[b#]?[IV]+/)[0]:'',H('qual')?(readChord(c[0])||{}).cls:''].filter(Boolean).join(' ');
      return `<div class="tc tx ${H('col')?'r-'+c[4]:''} ${st2}" data-s="${i}"><input class="tin" data-s="${i}" value="${esc(a)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(tr('bar'))} ${b+1}">${hint?`<div class="txh">${esc(hint)}</div>`:''}${TX_.shown&&st2!='ok'?`<div class="txsol">${esc(disp(i))}</div>`:''}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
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
  inputs.forEach((inp,n)=>{inp.onfocus=()=>{TX_.focus=+inp.dataset.s};inp.oninput=()=>{TX_.ans[inp.dataset.s]=inp.value};
    inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();const nx=inputs[n+1];if(nx)nx.focus();else $('tx-check').click()}}});
  $('txgrid').onclick=e=>{const box=e.target.closest('.tc');if(!box||e.target.tagName=='INPUT')return;const i=+box.dataset.s;stopAll();const a=audio().currentTime+.02;
    const u=readChord(TX_.ans[i]);if((TX_.checked||TX_.shown)&&u&&!box.classList.contains('ok')){chord(userVoicing((u.pc-shiftFor(ton,mo)+12)%12)(u.cls),a,1.3,TU.bass);chord(S.s[i][11],a+1.6,1.6,TU.bass)}else chord(S.s[i][11],a,1.6,TU.bass)};
  $('tx-pal').onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()};
  $('tx-pal').onclick=e=>{const r=e.target.closest('[data-r]'),q=e.target.closest('[data-q]');if(!r&&!q)return;let i=TX_.focus;if(i==null||!idx.includes(i))i=idx.find(k=>!TX_.ans[k]);if(i==null)return;
    const cur=TX_.ans[i]||'',m=cur.match(/^([A-Ga-g][b#]?)(.*)$/);TX_.ans[i]=r?r.dataset.r+(m?m[2]:''):(m?m[1]:'C')+q.dataset.q;const inp=$('txgrid').querySelector(`.tin[data-s="${i}"]`);inp.value=TX_.ans[i];TX_.focus=i;inp.focus()};
  $('tx-check').onclick=()=>{TX_.checked=true;renderTranscribe();showRes()};$('tx-sol').onclick=()=>{TX_.shown=true;TX_.used.add('sol');renderTranscribe();showRes()};
  $('tx-reset').onclick=()=>{TX_.ans={};TX_.checked=TX_.shown=false;TX_.used=new Set(TX_.help);renderTranscribe()};
  function showRes(){let ok=0,half=0,bonus=0;idx.forEach(i=>{const u=readChord(TX_.ans[i]),k=readChord(disp(i));if(!u)return;if(u.pc==k.pc&&u.cls==k.cls){ok++;if(u.ts==k.ts&&k.ts)bonus++}else if(u.pc==k.pc)half++});
    const n=idx.length,helps=[...TX_.used].filter(k=>k!='sol').length,pct=Math.max(0,Math.round((ok+half*.5+bonus*.25)/n*100)-helps*5);
    $('tx-res').innerHTML=`<div class="verdict ${ok==n?'ok':'no'}">${esc(tr('txScore',ok,n,half,helps))}<span>${TX_.used.has('sol')?esc(tr('txSolShown')):esc(tr('txPct',pct))}</span></div>`}
  if(TX_.checked||TX_.shown)showRes()}

function openTune(i,bar){TU.i=i;TU.sel=-1;TU.bar=bar||0;TU.view='analysis';const h='tune-'+i;if(location.hash!='#'+h)location.hash=h;else route()}
function extHtml(i){const m=META(i);let h=m.by?`<p class="note" style="margin:8px 0 0">✎ ${esc(tr('myBy',m.by))}</p>`:'';
  if(m.nf)h+=`<div class="nfwarn">⚠ <b>${esc(tr('nfWarnT'))}</b> ${esc(m.cov!=null?tr('nfWarn',m.cov,tr('nfg_'+m.grp)):tr('nfWarnJ',tr('nfg_'+m.grp)))}</div>`;
  if(!m.ext){const ad=(m.parts||[]).filter(p=>p[5]==1).map(p=>p[0]),vf=(m.parts||[]).filter(p=>p[5]==2).map(p=>p[0]);if(ad.length||vf.length)h+=`<p class="note" style="margin:8px 0 0">${ad.length?esc(tr('addedSec',ad.join(', '))):''}${vf.length?' '+esc(tr('verifySec',vf.join(', '))):''}</p>`}
  const yt=(m.parts||[]).find(p=>p[1]);
  if(m.ht||m.ms||yt||m.ext){h+=`<div class="extl">${m.ext?`<span class="xinfo" tabindex="0" title="${esc(tr(m.ver?'extNoteV':'extNote'))}" aria-label="${esc(tr(m.ver?'extNoteV':'extNote'))}">ⓘ</span>`:''}${yt?`<a class="ext-yt" href="${esc(yt[1])}" target="_blank" rel="noopener" title="${esc(tr('ytWhole'))}">${ICO.vid}YouTube</a>`:''}${m.ms?`<a class="ext-ms" href="${esc(m.ms)}" target="_blank" rel="noopener" title="${esc(tr('msLink'))}">${ICO.score}MuseScore</a>`:''}${m.ht?`<a class="ext-ht" href="${esc(m.ht)}" target="_blank" rel="noopener" title="TheoryTab · Hooktheory">${ICO.tab}Hooktheory</a>`:''}</div>`}
  return h}
async function renderTune(){if(TU.my){$('lib').hidden=true;$('t-crumb').hidden=true;myEditor(TU.my);return}$('lib').hidden=TU.i>=0;$('t-crumb').hidden=TU.i<0;if(TU.i<0){$('t-body').innerHTML='';renderLib();setCtx({});return}await loadSongs();
  {const t=T[TU.i];$('t-crumb').innerHTML=`<button data-cr="0">${esc(tr('pTunes'))}</button> › ${REP(TU.i)!='jazz'||NF(TU.i)?`<button data-rep="${NF(TU.i)?'nf':REP(TU.i)}">${esc(NF(TU.i)?tr('repNF'):tr(REP(TU.i)=='ita'?'repIta':'repPop'))}</button> › `:''}<button data-cr="${t[8]}" title="${esc(tr('diffN',t[8]))}">${dots(t[8])}</button> › <b>${esc(t[0])}</b>`;setLast({t:'tune',i:TU.i})}
  const t=T[TU.i],tr0=TREEBY[TU.i],ra=readAs(t[3],t[4]);
  $('t-body').innerHTML=`<div class="panel"><div class="hd" style="gap:6px 12px"><h2 style="margin:0">${esc(t[0])}</h2><span class="fame">${stars(t[6])}</span><span class="badge" title="${esc(tr('diffN',t[8]))}">${esc(tr('difficulty'))} ${dots(t[8])}</span><button class="q" data-prof="1" aria-label="${esc(tr('whyLevel',t[8]))}" title="${esc(tr('whyLevel',t[8]))}">?</button><span class="note">${esc(realKey(t[3],t[4]))}${ra?' · '+esc(tr('readIn')+' '+ra):''}${t[7]==2?' ('+esc(tr('keyEst'))+')':''} · ${compOk(t[1])?`<button class="linkb compl" data-comp="${esc(t[1])}" title="${esc(tr('compProf'))}">${esc(t[1])}</button>`:esc(t[1])} · ${esc(t[2])}</span></div>
   <div class="tabs" style="margin:12px 0 0"><button data-v="analysis" class="${TU.view=='analysis'?'on':''}">${esc(tr('viewAnalysis'))}</button><button data-v="tracks" class="${TU.view=='tracks'?'on':''}">${esc(tr('viewTracks'))}</button><button data-v="voices" class="${TU.view=='voices'?'on':''}">${esc(tr('viewVoices'))}</button><button data-v="transcribe" class="${TU.view=='transcribe'?'on':''}">✎ ${esc(tr('viewTranscribe'))}</button>${tr0?`<button data-v="structure" class="tadv${TU.view=='structure'?' on':''}" title="${esc(tr('structT'))}">${esc(tr('structS'))}</button>`:''}<button class="q" data-help="${{analysis:'colors',voices:'voices',structure:'weight',transcribe:'transcribe',tracks:'tracks'}[TU.view]}" aria-label="?">?</button></div>${tr0||TU.view!='structure'?'':`<p class="note" style="margin:6px 0 0">${esc(tr('noTree'))}</p>`}${extHtml(TU.i)}<div class="fbrow"><button class="fbb schb" data-scheda="${TU.i}" title="${esc(tr('scheda'))}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg><span>${esc(tr('scheda'))}</span></button>${diBtn(diTuneItem(TU.i))}${fbBtns(fbTune(TU.i))}</div></div><div id="t-view"></div>`;
  {const cb=$('t-body').querySelector('[data-comp]');if(cb)cb.onclick=e=>{e.stopPropagation();ST.comp=cb.dataset.comp;openModal(tr('compProf')+' · '+ST.comp,composerHtml(true),true)}}
  $('t-body').querySelector('[data-prof]').onclick=e=>{e.preventDefault();e.stopPropagation();openModal(tr('whyLevel',t[8]),profileHtml(t))};
  
  $('t-body').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;if(TKV.timer){clearTimeout(TKV.timer);TKV.timer=null}TU.view=b.dataset.v;TU.sel=-1;stopAll();renderTune()};
  ({analysis:renderAnalysis,voices:renderVoices,structure:renderStructure,transcribe:renderTranscribe,tracks:renderTracks}[TU.view]||renderAnalysis)()}
function bkSlot(c,i,S){const q=c[3].replace(/^[b#]?[IV]+/,''),nx=S&&i!=null?S.s[i+1]:null,rt=x=>{const m=pretty(x[0]).match(/^([A-G][b#]?)/);return m?pcOf(m[1]):null},g=c[6]&&c[7]?c[7].split(' of ')[0]:'',ev=' ('+tr('out').evitata+')';
  /* related II of a tritone substitute (Berklee: IIm7/subV7), also toward the home tonic */
  if(nx&&c[4]=='ii'&&(rt(nx)-rt(c)+12)%12==11)return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/subV7'+(g&&c[8]=='II'?'/'+g:'');
  /* tritone substitute toward the home tonic */
  if(nx&&c[4]=='v'&&!c[6]&&(rt(c)-rt(nx)+12)%12==1)return'subV'+q;
  if(!c[6]||!c[8]||c[8]=='I')return c[3];
  if(c[8]=='II')return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/'+g;if(c[8]=='V')return'V'+q+'/'+g+(c[10]?'':ev);if(c[8]=='subV')return'subV'+q+'/'+g+(c[10]?'':ev);return c[3]}
const KMC={I:'#dbe9f7',II:'#e4e1fb',bII:'#ece9e2',bIII:'#f8ead2',III:'#d5f0e6',IV:'#f8e6c7','#IV':'#ece9e2',V:'#f8ddd3',bVI:'#f6dde6',VI:'#f6dde6',bVII:'#ece9e2',VII:'#ece9e2'};
function keyMap(S,bpb,nb,ton,mo){/* key region of each bar: the target of the secondary cadence it belongs to, otherwise the home key */
  const reg=[];for(let b=0;b<nb;b++){const st=b*bpb;let k=S.s.findIndex(c=>c[1]<=st+1e-6&&c[1]+c[2]>st+1e-6);if(k<0)k=S.s.findIndex(c=>c[1]>=st);const c=S.s[k]||[];
    const deg=c[6]&&c[7]?c[7].split(' of ')[0]:'I';const name=c[6]?transKey(c[6],ton,mo):keyLabel(ton,mo);reg.push([deg,name,k])}
  const segs=[];reg.forEach((r,b)=>{const s=segs[segs.length-1];if(s&&s.deg==r[0]&&s.name==r[1])s.n++;else segs.push({deg:r[0],name:r[1],b,n:1,k:r[2]})});return segs}
function renderAnalysis(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01);
  const segs=keyMap(S,bpb,nb,ton,mo);
  $('t-view').innerHTML=`<div class="anlay"><div class="panel anmain"><div class="keymap" title="${esc(tr('keymap'))}">${segs.map(s=>`<button style="flex:${s.n} 1 0;background:${KMC[s.deg]||'#ece9e2'}" data-kb="${s.b}" title="${esc(tr('bars')+' '+(s.b+1)+'–'+(s.b+s.n)+': '+s.name+' ('+s.deg+')')}">${esc(s.deg)}</button>`).join('')}</div>
   <div id="spcurve" title="${esc(tr('spCurve'))}"${TU.sp?'':' hidden'}></div><div class="acts" style="margin-bottom:10px"><button id="tp-an" class="swb${TU.an?' on':''}" aria-pressed="${TU.an}" title="${esc(tr('showAnT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('showAn'))}</button><button id="tp-sp" class="swb${TU.sp?' on':''}" aria-pressed="${TU.sp}" title="${esc(tr('spT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('spBtn'))}</button><span class="seg" id="tnota" title="${esc(tr('showUnder'))}"${TU.an?'':' hidden'}>${[['degrees',tr('nDeg')],['berklee',tr('nBerk')],['target',tr('nTarget')]].map(([k,l])=>`<button data-tn="${k}" class="${TU.nota==k?'on':''}" aria-pressed="${TU.nota==k}">${esc(l)}</button>`).join('')}</span></div>
   <div class="acts" style="margin-bottom:12px"><button id="tp-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="tp-${k}"`,TU.bass)}<span class="sep"></span><button id="tp-fol" class="${FOLLOW?'on':''}" aria-pressed="${FOLLOW}" title="${esc(tr('followT'))}">${esc(tr('followBtn'))}</button><button id="tp-gs" class="${GS.on?'on':''}" aria-pressed="${GS.on}" title="${esc(tr('guessT'))}">${esc(tr('guessBtn'))}</button><span class="note" id="gsc">${GS.on&&GS.n?esc(tr('guessSc',GS.ok,GS.n)):''}</span></div>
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
      return `<div class="tc${brl?' brl':''}${brr?' brr':''}" data-s="${i}"><div class="tch r-${c[5]&&c[4]=='o'?'mi':c[4]}${sv?' sv':''}" title="${esc(tr('role')[c[5]&&c[4]=='o'?'mi':c[4]])}"><div class="s">${esc(transSym(c[0],ton,mo))}</div>${TU.nota=='target'?'':`<div class="n tn-${TU.nota}">${esc(TU.nota=='berklee'?bkSlot(c,i,S):c[3])}${c[5]?`<span class="fm">${esc(fromMode(c[5]))}</span>`:''}</div>`}</div>${l2}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('tgrid').innerHTML=html;spApply(TU.i,S,bpb,nb,ton,mo,k=>{selectSlot(k,true);const e=$('tgrid').querySelector(`.tc[data-s="${k}"]`);e&&e.scrollIntoView({block:'center',behavior:'smooth'})});
  const elOf=i=>$('tgrid').querySelector(`.tc[data-s="${i}"] .tch`);
  const follow=i=>{const el=elOf(i);if(!el)return;el.closest('.tc').classList.remove('fut');TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));
    if(!FOLLOW)return;const r=el.getBoundingClientRect(),pb=$('player').offsetHeight+20;if(r.top<70||r.bottom>innerHeight-pb)el.scrollIntoView({block:'center',behavior:'smooth'})};
  const seqFrom=(k,to)=>S.s.slice(k,to==null?undefined:to+1).map((c,j)=>({notes:c[11],beats:Math.min(c[2],8),el:elOf(k+j),on:()=>{if($('c5'))setC5(c[1],k+j);follow(k+j)}}));
  /* guess the next chord: stop after every V (or backdoor) that resolves */
  const stops=S.s.map((c,i)=>i).filter(i=>i+1<S.s.length&&(S.s[i][4]=='v'||S.s[i][4]=='bd')&&S.s[i+1][0]!==S.s[i][0]);
  const symAt=i=>transSym(S.s[i][0],ton,mo);
  const masks=k=>{$('tgrid').querySelectorAll('.tc').forEach(x=>x.classList.toggle('fut',GS.on&&+x.dataset.s>=k))};
  const scoreTxt=()=>{const g=$('gsc');if(g)g.textContent=GS.on&&GS.n?tr('guessSc',GS.ok,GS.n):''};
  function guessOpts(i){const right=symAt(i),m=pretty(S.s[i][0]).match(/^([A-G][b#]?)(.*)$/);if(!m)return[right];
    const pc=pcOf(m[1]),q=m[2],min=/^m(?!aj)/.test(q),nm=x=>transSym(SP[0][(pc+x+12)%12],ton,mo);
    const cand=[min?nm(8)+'maj7':nm(9)+'m7',min?nm(3)+'maj7':nm(5)+'maj7',min?nm(0)+'maj7':nm(0)+'m7',nm(7)+(min?'m7':'7'),nm(2)+'m7'];
    const out=[right];cand.forEach(x=>{if(out.length<3&&!out.includes(x))out.push(x)});
    for(let j=out.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[out[j],out[r]]=[out[r],out[j]]}return out}
  function guessAsk(p){const i=p+1,g=$('gq');const opts=guessOpts(i),right=symAt(i);
    g.innerHTML=`<b>${esc(tr('guessQ'))}</b> <span class="note">${esc(symAt(p))} → ?</span><div class="gqo">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;g.hidden=false;
    const el=elOf(i);if(el){el.classList.add('ask');el.scrollIntoView({block:'center',behavior:'smooth'})}const sd=document.querySelector('.anside');if(sd)sd.classList.add('gshide');
    g.onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const ok=b.dataset.o==right;GS.n++;if(ok)GS.ok++;scoreTxt();
      g.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.dataset.o==right)x.classList.add('ok');else if(x==b)x.classList.add('no')});
      g.querySelector('.note').textContent=ok?tr('guessOk'):tr('guessNo',right);if(el){el.classList.remove('ask');el.classList.add(ok?'gok':'gno');el.closest('.tc').classList.remove('fut')}const sd=document.querySelector('.anside');if(sd)sd.classList.remove('gshide');
      timers.push(setTimeout(()=>guessRun(i),900))}}
  function guessRun(k){$('gq').hidden=true;masks(k);const p=stops.find(x=>x>=k);play(seqFrom(k,p),TU.bass,t[0]);
    if(p==null){const tot=S.s.slice(k).reduce((a,c)=>a+Math.min(c[2],8),0);timers.push(setTimeout(()=>{const g=$('gq');g.innerHTML=`<b>${esc(tr('guessEnd'))}</b> <span class="note">${esc(GS.n?tr('guessSc',GS.ok,GS.n):'')}</span>`;g.hidden=false;g.onclick=()=>{g.hidden=true}},(tot*spb()+.4)*1000));return}
    const tot=S.s.slice(k,p+1).reduce((a,c)=>a+Math.min(c[2],8),0);timers.push(setTimeout(()=>guessAsk(p),(tot*spb()+.15)*1000))}
  const runFrom=k=>GS.on?guessRun(k):play(seqFrom(k),TU.bass,t[0]);
  const start=()=>TU.sel>=0?TU.sel:0,barOf=i=>Math.floor(S.s[i][1]/bpb+1e-6)+1;
  /* the player at the bottom plays the tune from the selected chord */
  const ctx=()=>setCtx({label:t[0]+' · '+tr('fromBar',barOf(start())),replay:()=>runFrom(GS.on&&start()==S.s.length-1?0:start()),tonic:()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic')),roots:()=>$('tp-bass').click(),arp:()=>$('tp-arp').click()});
  $('tnota').onclick=e=>{const b=e.target.closest('[data-tn]');if(!b)return;TU.nota=b.dataset.tn;store.set('jc-tnota',TU.nota);const sel=TU.sel;renderAnalysis();if(sel>=0)selectSlot(sel,false)};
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
    $('tinfo').innerHTML=`<b>${esc(transSym(c[0],ton,mo))}</b> · ${esc(tr('bar'))} ${barOf(i)} · ${esc(tr('degreeIn',keyLabel(ton,mo)))}: <b>${esc(c[3])}</b> · Berklee: <b>${esc(bkSlot(c))}</b><br>${esc(tr('role')[c[4]])}${c[5]?' · '+esc(tr('borrowedFrom',c[5]+' · '+fromMode(c[5]))):''}<br>`+(c[6]?tr('secCad',esc(transKey(c[6],ton,mo)),esc(transRel(c[7],ton,mo)),esc(c[8]),(c[8]=='V'||c[8]=='subV')&&!c[10]):esc(tr('noSec')));
    setC5(c[1],i);ctx();if(sound){stopAll();chord(c[11],audio().currentTime+.02,1.6,TU.bass)}}
  $('c5r').oninput=e=>{stopAll();const b=+e.target.value;let k=S.s.findIndex(c=>c[1]>=(b-1)*bpb-1e-6);if(k<0)k=S.s.length-1;selectSlot(k,false)};
  $('tp-ton').onclick=()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic'));
  $('tp-an').onclick=e=>{TU.an=!TU.an;store.set('jc-showan',TU.an?'1':'0');const b=e.currentTarget;b.classList.toggle('on',TU.an);b.setAttribute('aria-pressed',TU.an);$('tnota').hidden=!TU.an;$('tgrid').classList.toggle('noan',!TU.an)};
  $('tp-sp').onclick=e=>{TU.sp=!TU.sp;store.set('jc-surp',TU.sp?'1':'0');const b=e.currentTarget;b.classList.toggle('on',TU.sp);b.setAttribute('aria-pressed',TU.sp);$('tgrid').classList.toggle('sp',TU.sp);$('spcurve').hidden=!TU.sp;if(TU.sp)spCurveDraw()};
  $('tp-fol').onclick=e=>{FOLLOW=!FOLLOW;store.set('jc-follow',FOLLOW?'1':'0');e.currentTarget.classList.toggle('on',FOLLOW);e.currentTarget.setAttribute('aria-pressed',FOLLOW)};
  $('tp-gs').onclick=e=>{GS.on=!GS.on;GS.ok=GS.n=0;stopAll();e.currentTarget.classList.toggle('on',GS.on);e.currentTarget.setAttribute('aria-pressed',GS.on);scoreTxt();
    $('tgrid').querySelectorAll('.ask,.gok,.gno').forEach(x=>x.classList.remove('ask','gok','gno'));masks(GS.on?0:1e9);if(GS.on){selectSlot(0,false);guessRun(0)}};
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
  T.forEach((t,i)=>{const S=SONGS[i];if(!S)return;const home={pc:t[3],mode:t[4]},sh=(tgtOf(t[4])-t[3]+12)%12;const rel=k=>({pc:(k.pc+sh)%12,mode:k.mode});let cur=home;const seenK=new Set(),seenE=new Set();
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
  $('s-body').innerHTML=`<p class="hint">${esc(tr('stIntro'))}</p>
   <section class="panel gsec"><h3>${esc(tr('st1T'))}</h3><p>${esc(tr('st1P'))}</p><div class="acts"><label class="note" for="st-top">${esc(tr('st1Top'))}</label><select id="st-top" style="width:auto">${[15,30,60].map(n=>`<option${n==(ST.top||30)?' selected':''}>${n}</option>`).join('')}</select></div><div class="c5wrap" id="st-map">${modMapSVG(ST.top||30)}</div><div id="st-edge" class="info">${esc(tr('st1Click'))}</div>
    <table class="ctab" style="margin-top:10px">${M.edges.slice(0,10).map(e=>`<tr><td>${esc(relName(e.a))} → ${esc(relName(e.b))}</td><td>${fmt(e.tunes.length)} ${esc(tr('tunesWord'))}</td></tr>`).join('')}</table></section>
   <section class="panel gsec"><h3>${esc(tr('st2T'))}</h3><p>${esc(tr('st2P'))}</p><div class="clegend"><span><i class="r"></i>${esc(tr('legRes'))}</span><span><i class="u"></i>${esc(tr('legUnres'))}</span><span class="note">${esc(tr('legLen'))}</span></div><div class="clist">${catChart(CATS.filter(c=>c.tunes>=(T.length>200?20:1)).sort((a,b)=>b.tunes-a.tunes),null,'data-gocat')}</div></section>
   <section class="panel gsec"><h3>${esc(tr('st3T'))}</h3><p>${esc(tr('st3P'))}</p><div id="st-out">${outcomesHtml()}</div></section>
`;
  const showEdge=id=>{ST.edge=id;$('st-map').innerHTML=modMapSVG(ST.top||30);const e=M.edges.find(x=>x.a.pc+x.a.mode+'>'+x.b.pc+x.b.mode==id);if(!e)return;
    $('st-edge').innerHTML=`<b>${esc(relName(e.a))} → ${esc(relName(e.b))}</b> · ${fmt(e.tunes.length)} ${esc(tr('tunesWord'))}<div class="chips" style="margin-top:6px">${e.tunes.slice().sort((a,b)=>T[b][6]-T[a][6]).slice(0,24).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])}</button>`).join('')}</div>`};
  $('s-body').onclick=e=>{const ed=e.target.closest('[data-edge]');if(ed){showEdge(ed.dataset.edge);return}const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open);return}
    const g=e.target.closest('[data-gocat]');if(g){goCat(g.dataset.gocat);return}const oc=e.target.closest('[data-of][data-cat]');if(oc){goCat(oc.dataset.cat,oc.dataset.of)}};
  $('s-body').onchange=e=>{if(e.target.id=='st-top'){ST.top=+e.target.value;$('st-map').innerHTML=modMapSVG(ST.top)}else if(e.target.id=='st-comp'){ST.comp=e.target.value;store.set('jc-comp',ST.comp);$('st-comp-b').innerHTML=composerHtml()}}}
function goCat(id,of){location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(id,of)},50)}

/* ================= refresh, routing, start ================= */
function refreshAll(){if(!R.length)return;applyStatic();renderPlayer();renderLearn();if(lQuiz)lQuiz.refresh();if(eAnth){eAnth.refresh();update();eQuiz.refresh()}if(!$('v-guide').hidden)renderGuide();if(!$('v-stats').hidden)renderStats();if(!$('v-tunes').hidden){if(TU.i>=0&&SONGS)renderTune();else renderLib()}}
const VIEWS=['home','learn','cad','tunes','compose','guide','stats'],ALIAS={statistics:'stats',berklee:'guide',beginner:'learn',intermediate:'learn',expert:'cad',quiz:'cad',cadences:'cad',tune:'tunes'};
function renderHome(){let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}let h='';
  if(L&&L.t=='lesson'&&COURSE[L.L]){const ls=lessonsOf(L.L);const id=(ls[L.les]||ls[0]||[])[0];if(id)h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(LV()[L.L])} · ${esc(lessonTxt(id)[0])}</b></span><button class="main" data-cont="learn">${esc(tr('continueB'))}</button></div>`}
  else if(L&&L.t=='tune'&&T[L.i])h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(T[L.i][0])}</b></span><button class="main" data-cont="tune-${L.i}">${esc(tr('continueB'))}</button></div>`;
  if(!h){try{const C=JSON.parse(store.get('jc-comp3','null'));if(C&&C.started&&C.it&&C.it.filter(x=>x.t).length>1)h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(tr('hCompT'))}</b></span><button class="main" data-cont="compose">${esc(tr('continueB'))}</button></div>`}catch(e){}}
  $('h-cont').hidden=true;$('h-cont').innerHTML='';$('h-cont').onclick=e=>{const b=e.target.closest('[data-cont]');if(b)location.hash=b.dataset.cont};homePersonal()}
function route(){if(!R.length)return;let h=location.hash.slice(1);h=ALIAS[h]||h;let v=VIEWS.includes(h)?h:'home';const m=h.match(/^tune-(\d+)(?:-b(\d+)(?:-(\d+))?)?$/);TU.range=m&&m[2]?{t:+m[1],b:+m[2],e:+(m[3]||m[2])}:null;
  const mm=h.match(/^mine-(\w+)$/);TU.my=mm?mm[1]:null;if(mm)v='tunes';if(m){v='tunes';seenTune(+m[1]);if(+m[1]!==TU.i){TU.i=+m[1];TU.sel=-1}}else if(v=='tunes')TU.i=-1;
  useMark('pagina:'+({home:'home',learn:'allena',tunes:m?'brano':mm?'mio giro':'brani',compose:'componi',cad:'catalogo cadenze',stats:'statistiche',guide:'guida'}[v]||v));document.body.dataset.view=v;document.body.classList.toggle('omniopen',v=='tunes'&&!m&&!mm&&!!TL.q);if(v=='tunes'&&!m&&!mm&&TL.q)$('omni').value=$('t-q').value;stopAll();VIEWS.forEach(x=>{$('v-'+x).hidden=x!=v;if(!['home','guide','stats','diario'].includes(x))$('nav-'+x).classList.toggle('on',x==v)});setCtx({});
  if(v=='home')renderHome();if(v=='guide')renderGuide();if(v=='stats')renderStats();if(v=='diario')renderDiario();if(v=='cad'){if(!eAnth)initExpert();else if(!$('e-a').hidden)eAnth.show()}if(v=='tunes')renderTune();if(v=='learn')renderLearn();if(v=='compose')renderCompose();window.scrollTo({top:0})}
['learn','cad','tunes','compose'].forEach(x=>$('nav-'+x).onclick=()=>{location.hash=x=='cad'?'cadences':x});
$('t-crumb').onclick=e=>{const rp=e.target.closest('[data-rep]');if(rp){TL.rep=rp.dataset.rep;TL.lv=0;location.hash='tunes';return}const b=e.target.closest('[data-cr]');if(!b)return;if(+b.dataset.cr)TL.rep=REP(TU.i)!='jazz'&&!NF(TU.i)?REP(TU.i):TL.rep;TL.lv=+b.dataset.cr;location.hash='tunes'};
function setLast(o){store.set('jc-last',JSON.stringify(o))}
window.addEventListener('hashchange',route);
applyStatic();renderPlayer();
Promise.all([getData('tunes'),getData('cadenze')]).then(([t,r])=>{T=t;R=r;edvTagR();$('loading').hidden=true;initLearn();initLib();route();if(store.get('jc-tour','0')!='1')tour(0)})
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
  const tn=T.map((t,i)=>i).filter(i=>norm(T[i][0]).includes(qn)).sort((a,b)=>(norm(T[b][0]).startsWith(qn)-norm(T[a][0]).startsWith(qn))||T[b][6]-T[a][6]).slice(0,6);
  if(tn.length)h+=`<h4>${esc(tr('oTunes'))}</h4>`+tn.map(i=>add(`<b>${esc(T[i][0])}</b> <span class="note">${esc(T[i][1])}</span> <span class="dots">${dots(T[i][8])}</span>`,()=>openTune(i))).join('');
  const cm=new Map();T.forEach((t,i)=>{String(t[1]||'').split(/\s*[,&\/]\s*|\s+and\s+|\s+e\s+/).forEach(c=>{c=c.trim();if(c&&norm(c).includes(qn))cm.set(c,(cm.get(c)||0)+1)})});
  const cl=[...cm.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  if(cl.length)h+=`<h4>${esc(tr('oComp'))}</h4>`+cl.map(([c,n])=>add(`<b>${esc(c)}</b> <span class="note">${n} ${esc(tr('tunesWord'))}</span>`,()=>{TL.q=norm(c);TL.rep='all';TL.lv=0;$('t-q').value=c;TU.i=-1;if(location.hash=='#tunes')route();else location.hash='tunes'})).join('');
  if(!P&&qn.length>1){buildCats();const cc=CATS.filter(c=>norm(humName(c)+' '+catName(c)+' '+catInC(c)+' '+(c.fam=='p'?(POPC[c.g]||[]).join(' ')+' pop':'')+' '+({V:'dominante dominant secondaria secondary',subV:'tritone tritono sostituto substitution subV',viio7:'diminuito diminished',i:'interscambio interchange prestito borrowed modal',p:''}[c.fam]||'')).includes(qn)).sort((a,b)=>(norm(catName(b))==qn)-(norm(catName(a))==qn)||(norm(catName(b)).startsWith(qn))-(norm(catName(a)).startsWith(qn))||b.tunes-a.tunes).slice(0,5);
    if(cc.length)h+=`<h4>${esc(tr('oCads'))}</h4>`+cc.map(c=>add(`<b>${esc(humName(c))}</b> <span class="note">${esc(catSub(c))} · ${fmt(c.tunes)} ${esc(tr('tunesWord'))}</span>`,()=>{location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(c.id)},80)})).join('')}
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
const mapCats=()=>{buildCats();const th=T.length>200?20:1;return CATS.filter(c=>['V','subV','viio7'].includes(c.fam)&&c.tunes>=th).sort((a,b)=>a.lv-b.lv||a.d-b.d)};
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
  for(let lv=1;lv<=5;lv++){const l=cs.filter(c=>c.lv==lv);if(!l.length)continue;
    h+=`<div class="hmrow"><button class="dots" data-hrow="${lv}" title="${esc(tr('diffN',lv))} · ${esc(tr('fRow'))}">${dots(lv)}</button><div class="hmcells">${l.map(c=>{const st=stOf(c),m=MST[c.id];return`<button class="hmc s${st}${FR.sel.has(c.id)?' sel':''}" data-hc="${esc(c.id)}" aria-pressed="${FR.sel.has(c.id)}" title="${esc(humName(c)+' · '+catInC(c)+' · '+lg[st]+(m?' · '+m[0]+'/'+m[1]:''))}">${esc(catName(c))}</button>`}).join('')}</div></div>`}
  h+=`<div class="hmleg"><b>${esc(tr('hMapProg'))}</b>${lg.map((x,k)=>k?`<span><i class="hmc s${k}"></i>${esc(x)}</span>`:'').join('')}</div>`;
  $('l-map').innerHTML=h;$('l-map').dataset.hint=tr('hMapHint');$('l-map').dataset.ht=tr('hMap');$('l-map').onclick=e=>{const r=e.target.closest('[data-hrow]');let ids=[];if(r){ids=cs.filter(c=>c.lv==+r.dataset.hrow).map(c=>c.id);const all=ids.every(id=>FR.sel.has(id));ids.forEach(id=>all?FR.sel.delete(id):FR.sel.add(id))}else{const b=e.target.closest('[data-hc]');if(!b)return;const id=b.dataset.hc;FR.sel.has(id)?FR.sel.delete(id):FR.sel.add(id)}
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
  n.innerHTML=v=='e-a'?`<button class="ghost" data-cn="e-tab-x">${esc(tr('advFilt'))}</button>`:v=='e-x'?`<button class="ghost" data-cn="e-tab-a">${esc(tr('backCat'))}</button><span style="flex:1"></span><button class="main" data-cn="e-tab-q">${esc(tr('quizSel'))}</button>`:`<button class="ghost" data-cn="e-tab-x">${esc(tr('backFilt'))}</button>`}
document.addEventListener('click',e=>{const c=e.target.closest('[data-cn]');if(c){$(c.dataset.cn).click();window.scrollTo({top:0,behavior:'smooth'});return}
  if(!e.target.closest('#help'))return;const o=e.target.closest('[data-open]'),g=e.target.closest('[data-gocat]');if(o){$('help').hidden=true;openTune(+o.dataset.open)}else if(g){$('help').hidden=true;location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(g.dataset.gocat)},80)}});

/* ===== harmonic tags of a tune ===== */
let TAGS=null;
function buildTags(){if(TAGS)return TAGS;buildCats();const per=T.map(()=>({})),df={};
  R.forEach(r=>{const m=per[r.t];if(!m)return;const k=catOf(r);if(k&&CATBY[k])m['c:'+k]=(m['c:'+k]||0)+1;if(r.k=='c'&&['catena II–V','evitata','inganno V→VI','inganno V→bVI','vamp'].includes(r.o))m['o:'+r.o]=(m['o:'+r.o]||0)+1});
  per.forEach(m=>Object.keys(m).forEach(k=>df[k]=(df[k]||0)+1));TAGS={per,df};return TAGS}
const tagName=k=>k[0]=='c'?humName(CATBY[k.slice(2)]):(tr('out')[k.slice(2)]||k.slice(2));
function schedaHtml(i){const{per,df}=buildTags(),N=T.length,m=per[i]||{};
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
  g.map(c=>`<button class="cli${c.id==sel?' on':''}" data-cat="${esc(c.id)}"><span class="cln">${esc(humName(c))}</span><span class="cls">${esc(catSub(c))}</span><span class="dots">${dots(c.lv)}</span></button>`).join('')+'</div></details>'}return h}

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
  if(!CP.it.length){CP.segv=2;CP.it=[{s:0,off:0,dur:Math.min(CP.du,cpSegs()[0].len),t:cpFirst()}]}
  const pos=cpPos(),tl=cpTimeline(),{all,shown,hidden,rare,c,first}=cpOpts();CPS=shown;CPR=rare||[];CPC=c;if(CP.tf==null||CP.tf>=CPS.length)CP.tf=CP.surp?CPS.length-1:0;const pl=cpPlan(tl,pos);
  $('cp-key-slot').innerHTML=`<button class="ghost cpgear" id="cp-set" title="${esc(tr('cpSet'))}" aria-label="${esc(tr('cpSet'))}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8.3 5.1l1.6 1.3-1.9 3.3-2-.7a7.6 7.6 0 0 1-1.9 1.1l-.3 2.1H12h-3.8l-.3-2.1a7.6 7.6 0 0 1-1.9-1.1l-2 .7-1.9-3.3 1.6-1.3a7.8 7.8 0 0 1 0-2.4L2.1 9.6 4 6.3l2 .7a7.6 7.6 0 0 1 1.9-1.1l.3-2.1h7.6l.3 2.1a7.6 7.6 0 0 1 1.9 1.1l2-.7 1.9 3.3-1.6 1.3a7.8 7.8 0 0 1 0 2.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button><span class="note">${esc(SP[0][CP.key]+' '+(CP.mode=='m'?tr('cpMin'):tr('cpMaj'))+' · '+({aaba32:"AA'BA' 32",aaba16:"AA'BA' 16",blues:'Blues 12'}[CP.form]||tr('cpFree')))}</span>`;
  const rec=cpRec();const seg=pos.done?null:pos.seg;
  $('cp-body').innerHTML=`<div class="panel cpgiro${CP.dev?' cpdev':''}">${pl.h}${cpStrip(tl,pos,pl.sp)}
   <div class="acts cpacts"><button class="main" id="cp-play">${esc(tr('cpListen'))}</button><button id="cp-undo"${CP.hist.length?'':' disabled'}>${esc(tr('cpUndo'))}</button><button class="ghost" id="cp-reset">${esc(tr('cpReset'))}</button><button id="cp-dev" class="swb${CP.dev?' on':''}" aria-pressed="${CP.dev}" title="${esc(tr('spT'))}"><span class="sw" aria-hidden="true"></span>${esc(tr('spBtn'))}</button><span class="cpvo">${vBtns(k=>`data-cpvo="${k}"`,TU.bass)}</span><button class="ghost" id="cp-ex"${tl.length>=2?'':' disabled'}>${esc(tr('cpExS'))}</button><button class="ghost" id="cp-tomy"${tl.length>=2?'':' disabled'}>${esc(tr('cpToMy'))}</button><details class="cpexp"${tl.length>=1?'':' hidden'}><summary class="ghost">⤓ ${esc(tr('cpExp'))}</summary><div class="cpexpm"><button data-cpexp="mid">MIDI <small>.mid</small></button><button data-cpexp="xml">MusicXML <small>.musicxml</small></button><button data-cpexp="ireal">iReal Pro</button></div></details>${rec.length?`<span class="cprec">${rec.map(x=>`<span class="chip static">${esc(x)}</span>`).join('')}</span>`:''}</div></div>
   ${pos.done&&!CP.an?`<div class="panel cpdone"><b>${esc(tr('cpDone'))}</b> <button class="main" id="cp-play2">${esc(tr('cpListen'))}</button></div>`:`<div class="cpgrid${CP.an?' cpan':''}"><div class="panel"><div class="acts cpctl"${CP.an?' hidden':''}><span class="cppos">${seg?esc(CP.blocks[seg.b].lab)+' · '+esc(tr('bar'))+' '+(Math.floor((seg.from+pos.off)/4)+1)+'/'+CP.blocks[seg.b].bars:''}</span></div><div id="cp-opts"></div></div><div class="panel" id="cp-side"></div></div>`}`;
  if(!pos.done||CP.an){if(CP.an){$('cp-opts').innerHTML=cpAnPanel();$('cp-side').hidden=true}else{$('cp-opts').innerHTML=!all.length?`<p class="note">${esc(tr('cpNone'))}</p>`:cpTape(c,first);cpTapeInit()}}
  cpCurve(tl,pl.sp,pl.tb);setCtx({replay:()=>cpPlayAll(),label:tr('cpTitle')});cpSave()}
function cpPlayAll(){const tl=cpTimeline();cpPlay(tl.map(x=>({t:x.t,dur:x.dur,el:document.querySelector(`.cpc[data-abs="${x.abs}"] .tch`)})),tr('cpTitle'))}
function cpPush(t){const pos=cpPos();if(pos.done)return null;const x={s:pos.si,off:pos.off,dur:Math.min(CP.du,pos.gap),t};const keep=[];CP.it.forEach(y=>{if(y.t==null&&y.s==x.s&&y.off<x.off+x.dur&&x.off<y.off+y.dur){if(y.off<x.off)keep.push({...y,dur:x.off-y.off});if(y.off+y.dur>x.off+x.dur)keep.push({...y,off:x.off+x.dur,dur:y.off+y.dur-(x.off+x.dur)})}else keep.push(y)});CP.it=keep;CP.it.push(x);return x}
function cpChoose(t){actMark(0);useMark('componi:accordo');stopAll();cpSnap();CP.hist=CP.hist.slice(-60);const nw=cpPush(t);CP.sl=0;CP.tf=0;CP.surp=null;if(nw){const g=cpGaps().find(x=>x.si==nw.s&&x.off==nw.off+nw.dur);CP.cur=g?{s:g.si,off:g.off}:null}renderCompose();
  const tl=cpTimeline(),x=tl.find(y=>y.ref===nw);if(x)cpPlay([{t:x.t,dur:4,el:$('cpcur')},{t:x.t,dur:4,el:document.querySelector(`.cpc[data-abs="${x.abs}"] .tch`)}].slice(0,2).map((y,i)=>i==0?{...y,el:(()=>{const p=tl.filter(z=>z.abs<x.abs);const q=p[p.length-1];return q?document.querySelector(`.cpc[data-abs="${q.abs}"] .tch`):null})()}:y),cpSym(t))}
function cpPrev(k){const x=CPS[k];if(!x||!CPC)return;if(!CPC.c1){cpPlay([{t:x.t,dur:4,el:$('cpn'+k)}],cpSym(x.t));return}cpPlay([{t:CPC.c1,dur:4,el:$('cpt-from')||$('cpcur')||document.querySelector('.cpstrip .cpc:last-of-type .tch')},{t:x.t,dur:4,el:$('cpn'+k)}],cpSym(CPC.c1)+' → '+cpSym(x.t))}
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
  if(t.closest('#cp-go')){CP.started=true;CP.segv=2;CP.it=[];CP.hist=[];CP.an=null;renderCompose();return}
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
  const cel=t.closest('[data-cpcell]');if(cel){const[si,off]=cel.dataset.cpcell.split(',').map(Number);CP.cur={s:si,off};CP.sel=null;CP.an=null;stopAll();renderCompose();return}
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
  clearTimeout(cpHT);cpHT=setTimeout(()=>{if(o.dataset.hov)cpPrev(+o.dataset.cpo)},350)});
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
  const fn='eardegree-progressi-'+dKey(Date.now())+'.json',txt=JSON.stringify(o);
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
  return{dn,html:`<h3 class="hh">${esc(tr('hPath'))}${help?' <button class="q" data-help="howLearn" aria-label="?">?</button>':''}</h3><p class="hsub">${esc(tr('hPathN',dn,tot))}</p><div class="hpath">${lv.map(x=>{const st=x.d==x.n?'done':x.d?'part':'';return`<button class="hpn ${st}${x.L==CO.L?' cur':''}" ${attr}="${x.L}" aria-current="${x.L==CO.L}" title="${esc(LV()[x.L])} · ${x.d}/${x.n}" style="--p:${Math.round(100*x.d/x.n)}"><i>${x.d==x.n?'✓':x.L}</i><small>${esc(LV()[x.L])}</small><em>${x.d}/${x.n}</em></button>`}).join('')}</div>`}}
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
  L.onscroll=()=>{clearTimeout(cptT);cptT=setTimeout(()=>{const k=Math.round(L.scrollTop/CPT_H);if(k>=CPS.length){L.querySelectorAll('.cpt-it').forEach(b=>b.classList.toggle('on',b.id=='cpt-rand'));return}if(k!=CP.tf||!L.querySelector('.cpt-it.on[data-cpt]'))cpTapeFocus(k,!cptQuiet)},140)};
  L.onkeydown=e=>{if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();L.scrollBy({top:e.key=='ArrowDown'?CPT_H:-CPT_H,behavior:'smooth'})}else if(e.key=='Enter'){e.preventDefault();const o=CPS[CP.tf];if(o)cpChoose(o.t)}}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#v-compose'))return;const L=$('cpt-list');
  const b=t.closest('[data-cpt]');if(b&&L){const k=+b.dataset.cpt;if(k==CP.tf&&Math.abs(L.scrollTop-k*CPT_H)<4){cpChoose(CPS[k].t);return}L.scrollTo({top:k*CPT_H,behavior:'smooth'});return}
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
 ['#l-mode','Corso guidato a livelli, o scelta libera delle cadenze.'],['#l-path','I livelli del corso. Clicca per cambiare livello.'],['#l-steps','Le lezioni del livello: ✓ = fatta, puoi ripassarla.'],['#l-exwrap','① Ascolta gli esempi: prima la tonica, poi la cadenza.'],['#l-qwrap','② Il quiz: 5 domande; con 4 risposte giuste la lezione è completata.'],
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
function cpExpName(){return 'eardegree-giro-'+dKey(Date.now())}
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
  const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0"><work><work-title>${x(tr('cpGiro'))}</work-title></work><identification><encoding><software>EarDegree</software></encoding></identification><part-list><score-part id="P1"><part-name>Chords</part-name></score-part></part-list><part id="P1">${m}</part></score-partwise>`;
  saveAny(cpExpName()+'.musicxml',new TextEncoder().encode(xml),'application/vnd.recordare.musicxml+xml')}
function cpIreal(){const tl=cpTimeline(),nb=totBeats()/4,Q={maj:'^7',min:'-7',dom:'7',hd:'h7',dim:'o7',aug:'+','':''};
  const sym=t=>{const s=cpSym(t),r=s.match(/^([A-G][b#]?)/)[1];return r+(Q[t.split(':')[1]]??'')};
  const bst={};let acc=0;CP.blocks.forEach(b=>{bst[acc/4]=b.lab;acc+=b.bars*4});const cover=new Set();tl.forEach(c=>{for(let b=c.abs;b<c.abs+(c.dur||4);b++)cover.add(b)});let prog='',last='';
  for(let k=0;k<nb;k++){const lab=bst[k];if(lab!=null){const L=/^B/.test(lab)?'B':/^A/.test(lab)?'A':'i';prog+=(k?']':'')+'[*'+L+(k?'':'T44')}else if(k)prog+='|';
    const cs=tl.filter(c=>c.abs>=k*4&&c.abs<k*4+4).map(c=>sym(c.t));if(cs.length){prog+=cs.join(' ');last=cs[cs.length-1]}else prog+=cover.has(k*4)&&last?last:'n'}
  prog+=' Z';
  const key=SP[0][CP.key]+(CP.mode=='m'?'-':''),url='irealbook://'+encodeURIComponent(tr('cpGiro'))+'=EarDegree=Medium Swing='+key+'=n='+encodeURIComponent(prog);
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
function renderTracks(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb;
  if(!TKV.R||TKV.i!==TU.i){TKV.R=tkInfer(S,mo,ton);TKV.i=TU.i;TKV.k=0;TKV.ok=0;TKV.n=0}
  const R=TKV.R,n=R.ev.length;
  $('t-view').innerHTML=`<div class="panel tkp"><div class="acts tkbar"><button id="tk-prev" aria-label="${esc(tr('tkPrev'))}" title="${esc(tr('tkPrev'))}">◀</button><button id="tk-play" class="main">${esc(tr('tkPlay'))}</button><button id="tk-next" aria-label="${esc(tr('tkNext'))}" title="${esc(tr('tkNext'))}">▶</button>
    <span class="seg" id="tk-mode">${[['watch',tr('tkWatch')],['guess',tr('tkGuess')],['all',tr('tkAll')]].map(([k,l])=>`<button data-tkm="${k}" class="${(TKV.all?'all':TKV.mode)==k?'on':''}" aria-pressed="${(TKV.all?'all':TKV.mode)==k}">${esc(l)}</button>`).join('')}</span>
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
  const box=(e,j,K,cls,p)=>{const x=cx(j),y=by0(K),dash=e.cls=='pas',mi=role(e)=='mi',m=y+BH/2+(p.L+p.R)/2;
    return`<g class="tkc ${cls||''}" data-tkj="${j}" data-tkk="${tkKid(K)}"><path class="tkb ${dash?'tkdash':dcl(K)}${e.cls=='chr'?' tkchr':''}" d="${shp(x,y,p)}"/>${mi?`<path class="tkmi" d="${band(x,y,p)}"/>`:''}<text x="${x+BW/2}" y="${(m-7).toFixed(1)}" class="tks">${esc(transSym(S.s[e.k][0],ton,mo))}</text><text x="${x+BW/2}" y="${(m+9).toFixed(1)}" class="tkd">${esc(e.cls=='pas'?tr('tkPas'):tkDegT(e.r,e.q,K,cls=='ghc'?null:S.s[e.k][3]))}</text>${j>0&&e.sur&&K===e.K?`<circle cx="${x+BW-9}" cy="${(y+p.R+8).toFixed(1)}" r="4" class="tksur"><title>${esc(tr('tkSur',e.sur.rank,Math.round(e.sur.P*100)))}</title></circle>`:''}</g>`};
  const link=(a,b)=>{const A=R.ev[a].K,B=R.ev[b].K;if(tkKid(A)==tkKid(B))return'';const x=cx(b),y1=ry(tkKid(A))+SL/2,y2=ry(tkKid(B))+SL/2;return`<path d="M${x},${y1} L${x},${y2}" class="tklink tkswitch"/>`};
  function fanSvg(j,F,ghost){const x1=cx(j)+BW,y1=ry(tkKid(R.ev[j].K))+SL/2,x2a=cx(j+1)+PO;const by={};F.L.forEach(o=>(by[o.tk]=by[o.tk]||[]).push(o));
    let s='';F.L.forEach((o,ix)=>{const g=by[o.tk],gi=g.indexOf(o),two=g.length>2,nr=two?Math.ceil(g.length/2):g.length,row=two?gi>>1:gi,off=(row-(nr-1)/2)*24,y2=ry(o.tk)+SL/2+off,x2=x2a+(two&&gi%2?PW+6:0),m=(x1+x2)/2,w=(1+o.P*9).toFixed(1);
      if(ghost){s+=`<path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}" class="tkghost" style="stroke-width:${Math.min(3,w)}"/>`;return}
      s+=`<g class="tko${o.real?' real':''}" data-tko="${ix}"><path d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}" class="tkray" style="stroke-width:${w}"/><path d="${tkShape(x2,y2-10,PW,20,'T',0)}" class="tkpill ${o.tk=='x'?'tkkx':dcl(keyOf(o.tk))}"/><text x="${x2+PW/2}" y="${y2+1}" class="tkpt">${esc(tkSymT(o.e.r,o.e.q,ton,mo))}</text><title>${esc(Math.round(o.P*100)+'%')}</title></g>`});return s}
  function draw(anim){const k=TKV.all?n-1:TKV.k;setRows(k);let s=`<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(tr('tkTitle'))}">`;
    {let pb=-1;R.ev.forEach((e,j)=>{const b=barOf(e);if(b!=pb&&(TKV.all||j<=k+1))s+=`<text x="${cx(j)+4}" y="13" class="tkbn">${b}</text>`;pb=b})}rows.forEach((id,r)=>{s+=`<rect x="0" y="${HD+r*TH}" width="${W}" height="${TH}" class="${r%2?'tkband2':'tkband'}${id=='x'?' tkbx':''}${GH.has(id)?' tkbgh':''}"/>`});s+='<defs><marker id="tkah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#378ADD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
    if(TKV.ghost&&!TKV.all)for(let j=0;j<k;j++){const F=tkFan(R,j,mo);if(F)s+=fanSvg(j,F,true)}
    const items=[],MOR=[];for(let j=0;j<=k;j++){const e=R.ev[j];[[e.K,j==k&&!TKV.all?'cur':''],...(e.piv?[[e.piv,'pivc']]:[])].forEach(([K,cls])=>{let p=parm(e,j,K,k);
        /* the block before the new one changes shape when its successor appears: start from the old shape */
        if(anim&&j>=k-2&&j<k&&!TKV.all){const p0=parm(e,j,K,k-1);if(p0.L!=p.L||p0.R!=p.R||p0.t!=p.t){MOR.push({j,kid:tkKid(K),p0,p1:p});p=p0}}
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
  $('tk-mode').onclick=e=>{const b=e.target.closest('[data-tkm]');if(!b)return;stopAuto();const m=b.dataset.tkm;if(m=='all')TKV.all=true;else{TKV.all=false;TKV.mode=m}renderTracks()};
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
}
