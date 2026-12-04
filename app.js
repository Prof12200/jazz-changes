/* Jazz Changes — app logic (v3). Data: tunes.json, cadenze.json; songs.json and trees.json for the whole-tune view. */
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
repAll:'All',msLink:'Score on MuseScore',nfMark:'Non-functional harmony: partial automatic analysis',extNoteV:'Chords rebuilt from transcriptions and the Chordify grid, checked by ear by the teacher. No Hooktheory or YouTube links.',repPop:'International pop',repIta:'Italian pop',extNote:'Chord chart from an external transcription, not checked against the recording: no Hooktheory or YouTube links.',repNF:'Non-functional harmony',nfTitle:'Non-functional harmony.',nfIntro:'Tunes (pop and modal jazz) that the functional rules explain only in part: modal harmony, colour chords, chromatic or parallel motion, pedals and static harmony. Here the automatic analysis is partial — listen first for the colour, the bass line and the common tones.',
nfg_modale:'Modal harmony',nfg_colore:'Colour chords',nfg_cromatismo:'Chromaticism and parallel motion',nfg_pedale:'Pedal and static harmony',
nfgD_modale:'One mode held for a long time (dorian, mixolydian, lydian…): the tonic is a colour, not the goal of a cadence.',nfgD_colore:'sus, add9, maj7#11 and extended chords chosen for their sound more than for their function.',nfgD_cromatismo:'Chords that slide by half or whole steps, or move in parallel, without dominant–tonic relationships.',nfgD_pedale:'A bass note held under changing chords, or one chord held for many bars.',
nfWarnT:'Partial automatic analysis.',nfWarnJ:a=>`Modal jazz tune (group: ${a}): the functional rules read long modal chords as dominants or borrowed chords. Treat the colours and the labels below as approximate.`,nfWarn:(a,b)=>`The functional rules explain only ${a}% of the chords (group: ${b}). Chords without a role are not mistakes: listen for colour, bass line and common tones.`,ytFrom:(a,b)=>`original from ${a}`,addedSec:a=>`Sections added from an external chart (not aligned to the recording): ${a}.`,verifySec:a=>`To be checked (the chart differs from Hooktheory): ${a}.`,subtitle:'Cadences in 1,382 jazz standards and 51 pop songs, for ear training',about:'About',settings:'Settings',beginner:'Beginner',intermediate:'Intermediate',expert:'Expert',wholeTune:'♪ Explore a whole tune',loading:'Loading the catalogue…',
bTitle:'Learn the cadences, step by step',bHint:'Six short lessons. In each one: read the idea, listen to three examples (the blue sign is only the reference tonic), then take the 5-question quiz. Four right answers complete the lesson.',
prev3:'← Previous',more3:'3 more examples →',lessonQuiz:'Lesson quiz',anthology:'Example anthology',quiz:'Ear-training quiz',catalogue:'Explore the catalogue',
iQuizHint:'Choose the target degrees and outcomes to practise. You hear the tonic, then a cadence: which degree does it go to?',eQuizHint:'Questions come from the cadences that match the filters in “Explore the catalogue”.',askMode:'also ask whether the arrival is major or minor',
searchTune:'Search a title or a composer: Stella, Monk…',filters:'Filters',fQuick:'Quick examples',fKind:'What are you looking for',fTarget:'Target key (degree relative to the tonic)',fMode:'Mode of the target key',fShape:'Shape',fOutcome:'Outcome',fTens:'Tensions on the V',fBorrow:'Borrowed chords (modal interchange)',fStyle:'Style',fFame:'How well known the tune is',fForm:'Tune form',clear:'Clear filters',
tuneTitle:'Tunes by difficulty',tuneHint:'All 1,382 tunes in five levels of difficulty, the best known first. Open one to see the analysis bar by bar, the inner voices, the circle of fifths and, for about 140 tunes, the expert structure; or transcribe it by ear.',typeTitle:'Search a title or a composer: Autumn Leaves, Monk, Jobim…',
footer:'Data: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), Tom Lord discography; pop songs: Hooktheory TheoryTab (harmony only). The analysis is automatic: read it with a critical eye.',tempo:'Tempo',
listen:'▶ Listen',cadOnly:'Cadence only',tonic:'Tonic',roots:'Roots',rootsTip:'Roots only: hear just the bass movement',arp:'Arpeggio',arpTip:'Arpeggio: hear the notes of each chord one by one, from the bottom up',setTon:'Reference tonic',setTonP:'What you hear before each example: always a plain major or minor triad, without jazz extensions.',tonChord:'Chord',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Open the whole tune',
viewVoices:'Inner voices',voHint:'The guide-tone line: the 3rd and the 7th of each chord, always moving to the nearest note (often a half step, or the same note held). Choose where it starts and whether to see one line or both.',voStart:'Start on:',vo3:'3rd',vo7:'7th',voLines:'Show:',voOne:'one line',voTwo:'both lines',voBass:'▶ Bass + line',voOnly:'▶ Line only',voNote:'Click a note to hear it with its bass. Sixth chords use the 6th, triads the root, sus chords the 4th; on m7b5 chords the b5 can be used too.',
c5Title:'Circle of fifths: keys visited',c5Play:'▶ Play from this bar',c5InKey:'Key:',c5Toward:'cadence toward',c5Side:'The circle and this box follow the music. Move the slider to choose where to start.',c5Hint:'Arrows show each move to a new key, with the cadence that leads there; older arrows fade. A dashed ring marks a key that is prepared but never reached (evaded cadence). Move the slider or play the tune.',homeTitle:'Where do you want to start?',homeLearn:'A step-by-step course: from the basic cadences to the hardest ones, with examples and quizzes.',homeCad:'Practise on one kind of cadence, chosen by formula or with filters.',homeTunes:'1,382 tunes by difficulty: analyse them bar by bar or transcribe them by ear.',
contTitle:'Pick up where you left off:',continueB:'Continue →',toQuiz:'Go to the quiz →',stepEx:'Listen to the examples',stepQuiz:'Quiz',
lHintGs:'Six steps, from First steps to Expert. Each lesson: listen to the examples, then take the quiz.',lHintFs:'Choose the tunes and the cadences, then practise.',howWorks:'How does it work?',
tabFormula:'By category',tabFilters:'With filters',moreFilters:'More filters',tuneHintS:'Five levels of difficulty, the best known tunes first.',
playBtn:'Play',stopBtn:'Stop',ready:'Ready:',lastPlayed:'Last played:',fromBar:b=>`from bar ${b}`,playHint:'▶ in the player at the bottom plays from the selected chord.',
diffN:n=>`Difficulty ${n}/5`,eQuizHintN:n=>`Questions on the ${n} cadences selected in “With filters”.`,c5TitleS:'Circle of fifths',lastCad:'Last cadence',
voListen:'Listen to:',voBassS:'bass + line',voOnlyS:'line only',guideTitle:'Guide to Berklee notation',gIntro:'How chords are labelled in this site, with examples in C major (or A minor). Press ▶ to hear the tonic and then the progression.',gCmpT:'Berklee and the other notations',gCmpP:'The same cadence in the four notations you can choose in the settings.',gChords:'Chords',gClassical:'Classical',gLocal:'Local key',inAm:'in A minor',rateLabel:'Your rating',rateUp:'I like it: add to my favourites',rateDown:'Not for me: leave it out of the exercises',favs:'Favourites',disliked:'Not for me',noFav:'No tunes here yet: open a tune and use 👍 or 👎 next to its title.',onlyFavs:'only my favourites',fbLabel:'Your feedback',fb_like:'I like it',fb_hard:'Too hard',fb_easy:'Too easy',fb_unclear:'Unclear cadence',fbUnclearTune:'Unclear analysis',fbThanks:'Thanks!',fbSent:'Your feedback was recorded anonymously.',fbLocal:'Saved in this browser.',
qCtxHint:'First 4 bars of context, then the bars marked ? — the question is only about those.',statsTitle:'Repertoire statistics',stIntro:'What 1,382 jazz standards tell us about cadences and modulations. Click a chart to reach the tunes or the cadences behind it.',
st1T:'Map of modulations',st1P:'Every move to a new key, in all the tunes, read as if each tune were in C major (or A minor). The thicker the arrow, the more tunes make that move; the darker the circle, the more tunes visit that key.',st1Top:'Arrows shown:',st1Click:'Click an arrow to see which tunes make that move.',homeKey:'home key',
st2T:'How common each cadence is',st2P:'One bar per category: its length is the number of tunes where it appears, the green part the share of cases that resolve. Click to listen to its examples.',
st3T:'What happens when a dominant does not resolve',st3P:'For each V7 category, the share of each outcome. Click a colour to listen to those cases.',
st4T:'Harmonic profile of a composer',st4P:'How the tunes of one composer compare with the whole repertoire on the nine difficulty criteria, and which cadences they use more than average.',
composer:'Composer:',avgDiff:'average difficulty',more:'more than average',less:'less than average',compNote:'Bar: the composer’s average. Black line: the average of the whole repertoire.',typCad:'Cadences used more than average (× how many times)',
fam_V:'V7 dominants (with or without their II)',fam_subV:'Tritone substitutes',fam_viio7:'Diminished chords as dominants',fam_i:'Borrowed chords (modal interchange)',
famNoteS:'They are recognised only when they resolve, so the resolved share is not shown.',famNoteI:'Borrowed chords are colours, not cadences: no resolved share.',
catHint:'Each category groups the same dominant toward the same target, with or without its II and with any tension. Choose one in the chart.',catChartT:'All categories',
legRes:'resolves',legUnres:'does not resolve',legLen:'length = number of tunes',thLabel:'Show:',thN:n=>`in at least ${n} tunes`,thAll:'all',ordDiffC:'easiest first',ordFreqC:'most common first',
catCount:(n,t)=>`${n} cases in ${t} tunes.`,variant:'Variant:',allVar:'all',withII:'with the II',withoutII:'without the II',pLearn:'Learn',doLabel:'Movable do (C / Am)',doTip:'Shows every chord as if the tune were in C major or A minor. The sound stays in the original key. Shortcut: C',doKey:'C',borrowedShort:'borrowed',pCad:'Cadences',pTunes:'Tunes',menu:'Menu',lTitle:'Learn the cadences',mGuided:'Guided course',mFree:'Free choice',
lHintG:'Start with First steps, then climb the five levels. In each lesson: read the idea, listen to the examples (the blue sign is only the reference tonic), then take the quiz: four right answers out of five complete the lesson. The examples come from tunes of the right difficulty.',
lHintF:'Choose how difficult the tunes should be, how many of them, and which cadences: you get examples and a quiz on that material.',
fTuneDiff:'Difficulty of the tunes',fHowMany:'How many tunes (the best known first)',fCadLevel:'Cadences',allOfThem:'all',upTo:l=>`up to: ${l}`,freeCount:n=>`${n} cadences to practise on.`,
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
c5c:['Cadences to distant minor keys','II–V–I to minor keys far from home: the hardest arrivals to place by ear.']},
cTitle:'Choose the cadences',cHint:'The whole catalogue with every filter: pick one kind of progression and practise only on that. The list is ordered from the easiest cadences.',
sortBy:'Order:',sortDiff:'easiest first',sortFame:'best-known tunes first',sortOrder:'by tune',ordDiff:'easiest formulas first',ordFreq:'most common formulas first',difficulty:'Difficulty',
allLevels:'All levels',tunesWord:'tunes',showAllN:n=>`show all (${n})`,whyLevel:n=>`Why difficulty ${n}/5?`,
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
lesson:'Lesson',done:'done',nextLesson:'Next lesson →',lessonDone:'Lesson complete! You can go on to the next one.',lessonProg:(ok,n)=>`${ok} right out of ${n} — four right answers out of five complete the lesson.`,
lessons:[['II–V–I to the tonic','The home cadence: the II prepares the V, the V resolves to the I. Listen to the bass falling by fifths and to the 7th of each chord sliding down a half step.'],
['II–V–I to the II (minor)','A short trip to the minor II (Dm7 in C). The II–V is “borrowed” from D minor: its II is often half-diminished and its V has a b9.'],
['II–V–I to the IV','Moving to the subdominant (F in C). Very often the I becomes I7 and works as the V of the IV.'],
['II–V–I to the VI (minor)','The relative minor (Am in C): the most common way to colour a tune with minor.'],
['Tritone substitute','bII7 → I instead of V7 → I: the bass slides down a half step instead of falling a fifth.'],
['Evaded II–V','The II–V promises a key, then goes elsewhere. Listen to where it “wants” to go, and to where it actually lands.']],
quizOpts:'Which cadence did you hear?',qDegQ:'Where does the cadence go? Choose the degree it arrives on, counted from the tonic you heard first.',qModeQ:'Is the arrival chord major or minor?',qDegIntro:'<b>How this quiz works</b><ol><li>Press <b>New question</b>. You hear the <b>tonic of the tune</b> (marked by the blue sign), then <b>a few bars of the tune</b>: the question is only about the last bars, marked <b>?</b>.</li><li>Decide <b>which degree of the key the cadence goes to</b>: II if, in C, it lands on D minor; IV if it lands on F; I if it goes back to the tonic. Under each degree you see the note it means in C.</li><li>Click the degree, then <b>Check</b>. The answer shows the cadence written out and the tune it comes from.</li></ol><p class="note">Tip: sing the tonic, then follow the bass of the last chords. “Replay tonic” and “Only the bars with ?” help you compare.</p>',
notaLabel:'Notation of the cadence in the target key',formulaHint:'Pick a formula: you get 2–3 bar passages from well-known tunes, chosen to show different outcomes. The grey chord after the cadence shows where it actually goes.',filterForm:'Filter formulas: V7/III, subV7, F#m7b5, IVm…',allTunes:'All tunes',only5:'★★★★★ only',cases:'cases',casesIn:n=>`${n} cases in the repertoire. Outcomes (click one to see only those):`,allOut:'all outcomes',noEx:'No examples.',startAgain:'Start again',inC:'in C:',degreesInKey:"degrees in the tune's key:",example:'Example',
showUnder:'Show under each chord:',nDeg:"Degrees in the tune's key",nBerk:'Berklee',nTarget:'Target key',playTune:'▶ Play the tune',playFrom:'Play from the selected chord',clickChord:'Click a chord to hear it and read its analysis.',
legII:'II (preparation)',legV:'V7 that resolves',legVN:'V7 that does not resolve',legBD:'backdoor bVII7',legO:'arrival / other',legL2:'secondary cadence',keymap:'Keys visited (click to jump):',
viewAnalysis:'Analysis',viewStructure:'Structure: weight and reduction',noTree:'The structure view needs an expert tree: about 140 tunes have one (marked “tree”).',famous:'Famous tunes:',noTitle:'No tune with this title.',tree:'tree',
degreeIn:k=>`degree in ${k}`,secCad:(k,r,d,ev)=>`Secondary cadence: <b>${k}</b> (${r}) — here it is the <b>${d}</b>${ev?' (the resolution is evaded)':''}.`,noSec:'No secondary cadence on this chord.',bar:'bar',borrowedFrom:b=>`modal interchange: ${b}`,
role:{ii:'Preparation: the II of a II–V',v:'Dominant that resolves',vn:'Dominant that does not resolve (evaded, deceptive or turnaround)',bd:'Backdoor dominant (bVII7 → I)',bl:'Blues colour chord (I7 / IV7)',o:'Arrival or other chord',mi:'Modal interchange: chord borrowed from a parallel mode'},
weightAs:'Weight measured as:',wDist:'Distance to the final tonic',wPrep:'How many chords prepare it',structural:'more structural',ornamental:'more ornamental',reduction:'Reduction',skeleton:'skeleton',complete:'complete',playLevel:'▶ Play this level',clearArrows:'Clear arrows',
levelOf:(l,m,n)=>`Level ${l} of ${m} · ${n} chords`,lvlComplete:' (complete)',lvlFinal:' (final tonic only)',clickGoal:'Click a chord: arrows show the chain of its goals, up to the final tonic.',distP:(d,w)=>`distance to the final tonic: <b>${d}</b> · chords that prepare it: <b>${w}</b>`,playChain:'Play the chain of goals',
refTonic:k=>`♪ Reference: tonic of ${k}`,refOnly:'Only the starting point — not part of the cadence.',refShort:'reference only — the cadence comes next',readAs:k=>` (read as ${k})`,
nowPlaying:'Now playing:',nothing:'Nothing playing. Press ▶ Listen on an example.',
setTitle:'Settings',setMovable:'Movable do: read in C / A minor',setMovableP:'Rewrites chord symbols as if every tune were in C major or A minor. The sound stays in the original key.',setDeg:"Show degrees in the tune's key",setDegP:'Also shows each chord’s degree relative to the tune’s tonic (e.g. #IVm7b5 – VII7) under the examples and in the formulas.',setNota:'Notation of secondary cadences',setNotaP:'Used in the anthology formulas.',setLang:'Language',setTour:'Show the guided tour again',on:'On',off:'Off',
tour:[['Welcome to Jazz Changes','The home page shows where to start. Three pages at the top: <b>Learn</b> (first steps and a five-level course), <b>Cadences</b> (practise one kind of progression) and <b>Tunes</b> (1,382 tunes by difficulty, to analyse or transcribe).'],['Listening','<b>▶ Listen</b> plays the tonic of the tune — marked by a <b>blue sign</b>, it is only the reference — and then the cadence. In whole tunes, the <b>▶ of the player at the bottom</b> plays what you are looking at; <kbd>Space</kbd> does the same.'],['Menu and colours','The <b>☰</b> button opens settings (movable do, how the tonic sounds, language), information and this tour. Colours always mean the same function: <span style="color:var(--iiI);font-weight:600">purple = II</span>, <span style="color:var(--vI);font-weight:600">coral = V</span>, <span style="color:var(--teal);font-weight:600">green = target key</span>.']],
next:'Next',skip:'Skip',finish:'Start'},
it:{popCadS:(a,b)=>`${a} · ${b}`,popOut:(a,b)=>`${a} — arriva alla tonica senza dominante`,popCads:'Cadenze pop / modali',famNoteP:'Tipiche di pop e rock: arrivano alla tonica senza un V7.',fam_p:'Cadenze pop e modali',
pop_mix:'Cadenza misolidia bVII → I',pop_dplag:'Doppia plagale bVII → IV → I',pop_eol:'Cadenza eolia bVI → bVII → I',pop_plag:'Cadenza plagale IV → I',pop_plagm:'Plagale minore IVm → I',pop_cmed:'Mediante cromatica',
repAll:'Tutti',msLink:'Spartito su MuseScore',nfMark:'Armonia non funzionale: analisi automatica parziale',extNoteV:'Giro armonico ricostruito da trascrizioni e dalla griglia di Chordify, verificato all’ascolto dall’insegnante. Niente link a Hooktheory o YouTube.',repPop:'Popular internazionale',repIta:'Popular italiana',extNote:'Giro armonico da una trascrizione esterna, non verificato sul disco: niente link a Hooktheory o YouTube.',repNF:'Armonia non funzionale',nfTitle:'Armonia non funzionale.',nfIntro:'Brani (pop e jazz modale) che le regole funzionali spiegano solo in parte: armonia modale, accordi di colore, cromatismo e movimento parallelo, pedale e armonia statica. Qui l’analisi automatica è parziale: ascolta prima il colore, la linea del basso e le note comuni.',
nfg_modale:'Armonia modale',nfg_colore:'Accordi di colore',nfg_cromatismo:'Cromatismo e movimento parallelo',nfg_pedale:'Pedale e armonia statica',
nfgD_modale:'Un modo mantenuto a lungo (dorico, misolidio, lidio…): la tonica è un colore, non la meta di una cadenza.',nfgD_colore:'sus, add9, maj7#11 e accordi estesi scelti per il suono più che per la funzione.',nfgD_cromatismo:'Accordi che scivolano per semitoni o toni, o si muovono in parallelo, senza rapporti dominante–tonica.',nfgD_pedale:'Una nota di basso tenuta sotto accordi che cambiano, o un accordo tenuto per molte battute.',
nfWarnT:'Analisi automatica parziale.',nfWarnJ:a=>`Brano jazz modale (gruppo: ${a}): le regole funzionali leggono i lunghi accordi modali come dominanti o prestiti. Considera colori ed etichette qui sotto come approssimativi.`,nfWarn:(a,b)=>`Le regole funzionali spiegano solo il ${a}% degli accordi (gruppo: ${b}). Gli accordi senza ruolo non sono errori: ascolta colore, linea del basso e note comuni.`,ytFrom:(a,b)=>`originale da ${a}`,addedSec:a=>`Sezioni aggiunte da una trascrizione esterna (non allineate al disco): ${a}.`,verifySec:a=>`Da verificare (la trascrizione differisce da Hooktheory): ${a}.`,subtitle:'Le cadenze di 1.382 standard jazz e 51 brani pop, per l’ear training',about:'Informazioni',settings:'Impostazioni',beginner:'Principiante',intermediate:'Intermedio',expert:'Esperto',wholeTune:'♪ Esplora un brano intero',loading:'Carico il catalogo…',
bTitle:'Impara le cadenze, passo dopo passo',bHint:'Sei brevi lezioni. In ognuna: leggi l’idea, ascolta tre esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz di 5 domande. Quattro risposte giuste completano la lezione.',
prev3:'← Precedenti',more3:'Altri 3 esempi →',lessonQuiz:'Quiz della lezione',anthology:'Antologia di esempi',quiz:'Quiz d’ascolto',catalogue:'Esplora il catalogo',
iQuizHint:'Scegli i gradi di arrivo e gli esiti da esercitare. Senti la tonica, poi una cadenza: verso quale grado va?',eQuizHint:'Le domande vengono dalle cadenze che corrispondono ai filtri di “Esplora il catalogo”.',askMode:'chiedi anche se l’arrivo è maggiore o minore',
searchTune:'Cerca un titolo o un autore: Stella, Monk…',filters:'Filtri',fQuick:'Esempi rapidi',fKind:'Cosa cerchi',fTarget:'Tonalità di arrivo (grado rispetto alla tonica)',fMode:'Modo della tonalità di arrivo',fShape:'Forma',fOutcome:'Esito',fTens:'Tensioni del V',fBorrow:'Prestiti (interscambio modale)',fStyle:'Stile',fFame:'Notorietà del brano',fForm:'Forma del brano',clear:'Azzera i filtri',
tuneTitle:'I brani per difficoltà',tuneHint:'Tutti i 1.382 brani in cinque livelli di difficoltà, prima i più noti. Aprine uno per vedere l’analisi battuta per battuta, le voci interne, il circolo delle quinte e, per circa 140 brani, la struttura degli esperti; oppure trascrivilo a orecchio.',typeTitle:'Cerca un titolo o un autore: Autumn Leaves, Monk, Jobim…',
footer:'Dati: JazzStandards (iReal Pro), Jazz Harmony Treebank (Harasim et al., 2020), discografia di Tom Lord; brani pop: Hooktheory TheoryTab (solo l’armonia). L’analisi è automatica: va letta con occhio critico.',tempo:'Tempo',
listen:'▶ Ascolta',cadOnly:'Solo cadenza',tonic:'Tonica',roots:'Bassi',rootsTip:'Solo fondamentali: senti solo il movimento del basso',arp:'Arpeggio',arpTip:'Arpeggio: senti le note di ogni accordo una alla volta, dal basso verso l’alto',setTon:'Tonica di riferimento',setTonP:'Ciò che senti prima di ogni esempio: sempre una semplice triade maggiore o minore, senza estensioni jazz.',tonChord:'Accordo',tonArp:'Arpeggio',tonIVI:'I – V – I',openTune:'Apri il brano intero',
viewVoices:'Voci interne',voHint:'La linea delle note guida: 3ª e 7ª di ogni accordo, scegliendo sempre la nota più vicina (spesso un semitono, o la stessa nota tenuta). Scegli da dove parte e se vedere una linea o entrambe.',voStart:'Parti da:',vo3:'3ª',vo7:'7ª',voLines:'Mostra:',voOne:'una linea',voTwo:'due linee',voBass:'▶ Basso + linea',voOnly:'▶ Solo linea',voNote:'Clicca una nota per sentirla con il suo basso. Negli accordi di sesta si usa la 6ª, nelle triadi la fondamentale, nei sus la 4ª; negli m7b5 si può usare anche la b5.',
c5Title:'Circolo delle quinte: tonalità toccate',c5Play:'▶ Suona da questa battuta',c5InKey:'Tonalità:',c5Toward:'cadenza verso',c5Side:'Il circolo e questo riquadro seguono la musica. Sposta il cursore per scegliere da dove partire.',c5Hint:'Le frecce mostrano ogni spostamento di tonalità, con la cadenza che ci porta; le frecce vecchie sbiadiscono. Un anello tratteggiato indica una tonalità preparata ma mai raggiunta (cadenza evitata). Muovi il cursore o suona il brano.',homeTitle:'Da dove vuoi cominciare?',homeLearn:'Un corso passo per passo: dalle cadenze di base alle più difficili, con esempi e quiz.',homeCad:'Esercitati su un tipo di cadenza, scelto per formula o con i filtri.',homeTunes:'1.382 brani per difficoltà: analizzali battuta per battuta o trascrivili a orecchio.',
contTitle:'Riprendi da dove eri rimasto:',continueB:'Continua →',toQuiz:'Passa al quiz →',stepEx:'Ascolta gli esempi',stepQuiz:'Quiz',
lHintGs:'Sei tappe, da Primi passi a Esperto. In ogni lezione: ascolta gli esempi, poi fai il quiz.',lHintFs:'Scegli i brani e le cadenze, poi esercitati.',howWorks:'Come funziona?',
tabFormula:'Per categoria',tabFilters:'Con i filtri',moreFilters:'Altri filtri',tuneHintS:'Cinque livelli di difficoltà, prima i brani più noti.',
playBtn:'Suona',stopBtn:'Stop',ready:'Pronto:',lastPlayed:'Ultimo ascolto:',fromBar:b=>`dalla batt. ${b}`,playHint:'▶ nel lettore in basso suona dall’accordo selezionato.',
diffN:n=>`Difficoltà ${n}/5`,eQuizHintN:n=>`Domande sulle ${n} cadenze selezionate in “Con i filtri”.`,c5TitleS:'Circolo delle quinte',lastCad:'Ultima cadenza',
voListen:'Ascolta:',voBassS:'basso + linea',voOnlyS:'solo linea',guideTitle:'Guida alla notazione Berklee',gIntro:'Come sono etichettati gli accordi in questo sito, con esempi in Do maggiore (o La minore). Premi ▶ per sentire la tonica e poi la successione.',gCmpT:'Berklee e le altre notazioni',gCmpP:'La stessa cadenza nelle quattro notazioni che puoi scegliere nelle impostazioni.',gChords:'Accordi',gClassical:'Classica',gLocal:'Tonalità locale',inAm:'in La minore',rateLabel:'Il tuo giudizio',rateUp:'Mi piace: aggiungi ai preferiti',rateDown:'Non fa per me: escludilo dagli esercizi',favs:'Preferiti',disliked:'Non mi piacciono',noFav:'Ancora nessun brano qui: apri un brano e usa 👍 o 👎 accanto al titolo.',onlyFavs:'solo i miei preferiti',fbLabel:'Il tuo parere',fb_like:'Mi piace',fb_hard:'Troppo difficile',fb_easy:'Troppo facile',fb_unclear:'Cadenza non chiara',fbUnclearTune:'Analisi non chiara',fbThanks:'Grazie!',fbSent:'La segnalazione è stata registrata in forma anonima.',fbLocal:'Salvato in questo browser.',
qCtxHint:'Prima 4 battute di contesto, poi le battute con il ? — la domanda riguarda solo quelle.',statsTitle:'Statistiche del repertorio',stIntro:'Cosa raccontano 1.382 standard jazz su cadenze e modulazioni. Clicca un grafico per arrivare ai brani o alle cadenze che lo compongono.',
st1T:'Mappa delle modulazioni',st1P:'Ogni spostamento verso una nuova tonalità, in tutti i brani, letto come se ogni brano fosse in Do maggiore (o La minore). Più la freccia è spessa, più brani fanno quel percorso; più il cerchio è scuro, più brani toccano quella tonalità.',st1Top:'Frecce mostrate:',st1Click:'Clicca una freccia per vedere quali brani fanno quel percorso.',homeKey:'tonalità d’impianto',
st2T:'Quanto è diffusa ogni cadenza',st2P:'Una barra per categoria: la lunghezza è il numero di brani in cui compare, la parte verde la quota di casi che risolvono. Clicca per ascoltarne gli esempi.',
st3T:'Cosa succede quando una dominante non risolve',st3P:'Per ogni categoria di V7, la quota di ciascun esito. Clicca un colore per ascoltare quei casi.',
st4T:'Profilo armonico di un compositore',st4P:'Come i brani di un compositore si confrontano con tutto il repertorio sui nove criteri di difficoltà, e quali cadenze usa più della media.',
composer:'Compositore:',avgDiff:'difficoltà media',more:'più della media',less:'meno della media',compNote:'Barra: la media del compositore. Linea nera: la media di tutto il repertorio.',typCad:'Cadenze usate più della media (× quante volte)',
fam_V:'Dominanti V7 (con o senza il loro II)',fam_subV:'Sostituti di tritono',fam_viio7:'Diminuiti con funzione di dominante',fam_i:'Prestiti (interscambio modale)',
famNoteS:'Vengono riconosciuti solo quando risolvono, quindi la quota risolta non è indicata.',famNoteI:'I prestiti sono colori, non cadenze: nessuna quota risolta.',
catHint:'Ogni categoria riunisce la stessa dominante verso la stessa meta, con o senza il suo II e con qualunque tensione. Scegline una nel grafico.',catChartT:'Tutte le categorie',
legRes:'risolve',legUnres:'non risolve',legLen:'lunghezza = numero di brani',thLabel:'Mostra:',thN:n=>`in almeno ${n} brani`,thAll:'tutte',ordDiffC:'prima le più facili',ordFreqC:'prima le più diffuse',
catCount:(n,t)=>`${n} casi in ${t} brani.`,variant:'Variante:',allVar:'tutte',withII:'con il II',withoutII:'senza il II',pLearn:'Impara',doLabel:'Do mobile (Do / Lam)',doTip:'Mostra ogni accordo come se il brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale. Scorciatoia: D',doKey:'D',borrowedShort:'prestito',pCad:'Cadenze',pTunes:'Brani',menu:'Menu',lTitle:'Impara le cadenze',mGuided:'Corso guidato',mFree:'Scelta libera',
lHintG:'Comincia da Primi passi, poi sali i cinque livelli. In ogni lezione: leggi l’idea, ascolta gli esempi (il segnale blu indica solo la tonica di riferimento), poi fai il quiz: quattro risposte giuste su cinque completano la lezione. Gli esempi vengono da brani della difficoltà giusta.',
lHintF:'Scegli quanto devono essere difficili i brani, quanti, e quali cadenze: ottieni esempi e un quiz su quel materiale.',
fTuneDiff:'Difficoltà dei brani',fHowMany:'Quanti brani (prima i più noti)',fCadLevel:'Cadenze',allOfThem:'tutti',upTo:l=>`fino a: ${l}`,freeCount:n=>`${n} cadenze su cui esercitarti.`,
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
c5c:['Cadenze verso tonalità minori lontane','II–V–I verso tonalità minori lontane: gli arrivi più difficili da collocare a orecchio.']},
cTitle:'Scegli le cadenze',cHint:'Tutto il catalogo con tutti i filtri: scegli un tipo di successione armonica ed esercitati solo su quello. L’elenco parte dalle cadenze più facili.',
sortBy:'Ordine:',sortDiff:'prima le più facili',sortFame:'prima i brani più noti',sortOrder:'per brano',ordDiff:'prima le formule più facili',ordFreq:'prima le formule più comuni',difficulty:'Difficoltà',
allLevels:'Tutti i livelli',tunesWord:'brani',showAllN:n=>`mostra tutti (${n})`,whyLevel:n=>`Perché difficoltà ${n}/5?`,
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
lesson:'Lezione',done:'fatta',nextLesson:'Lezione successiva →',lessonDone:'Lezione completata! Puoi passare alla successiva.',lessonProg:(ok,n)=>`${ok} giuste su ${n} — quattro risposte giuste su cinque completano la lezione.`,
lessons:[['II–V–I verso la tonica','La cadenza di casa: il II prepara il V, il V risolve sul I. Ascolta il basso che scende per quinte e la settima di ogni accordo che scende di semitono.'],
['II–V–I verso il II (minore)','Una breve visita al II minore (Dm7 in Do). Il II–V è “preso in prestito” da Re minore: spesso il II è semidiminuito e il V ha la b9.'],
['II–V–I verso il IV','Il passaggio alla sottodominante (Fa in Do). Molto spesso il I diventa I7 e funziona da V del IV.'],
['II–V–I verso il VI (minore)','La relativa minore (Am in Do): il modo più comune per colorare un brano di minore.'],
['Sostituto di tritono','bII7 → I invece di V7 → I: il basso scende di semitono invece di scendere di quinta.'],
['II–V evitato','Il II–V promette una tonalità, poi va altrove. Ascolta dove “vorrebbe” andare e dove arriva davvero.']],
quizOpts:'Quale cadenza hai sentito?',qDegQ:'Dove va la cadenza? Scegli il grado su cui arriva, contato dalla tonica che hai sentito per prima.',qModeQ:'L’accordo di arrivo è maggiore o minore?',qDegIntro:'<b>Come funziona questo quiz</b><ol><li>Premi <b>Nuova domanda</b>. Senti la <b>tonica del brano</b> (segnalata dal riquadro blu), poi <b>alcune battute del brano</b>: la domanda riguarda solo le ultime, segnate con <b>?</b>.</li><li>Decidi <b>verso quale grado della tonalità va la cadenza</b>: II se, in Do, arriva su Re minore; IV se arriva su Fa; I se torna alla tonica. Sotto ogni grado vedi la nota che corrisponde in Do.</li><li>Clicca il grado, poi <b>Controlla</b>. La risposta mostra la cadenza scritta e il brano da cui viene.</li></ol><p class="note">Consiglio: canta la tonica, poi segui il basso degli ultimi accordi. “Riascolta la tonica” e “Solo le battute con ?” aiutano a confrontare.</p>',
notaLabel:'Grafia della cadenza nella tonalità di arrivo',formulaHint:'Scegli una formula: ottieni passaggi di 2–3 battute da brani noti, scelti per mostrare esiti diversi. L’accordo grigio dopo la cadenza mostra dove va davvero.',filterForm:'Filtra le formule: V7/III, subV7, F#m7b5, IVm…',allTunes:'Tutti i brani',only5:'Solo ★★★★★',cases:'casi',casesIn:n=>`${n} casi nel repertorio. Esiti (clicca per vedere solo quelli):`,allOut:'tutti gli esiti',noEx:'Nessun esempio.',startAgain:'Ricomincia',inC:'in Do:',degreesInKey:'gradi nella tonalità del brano:',example:'Esempio',
showUnder:'Sotto ogni accordo:',nDeg:'Gradi nella tonalità del brano',nBerk:'Berklee',nTarget:'Tonalità di arrivo',playTune:'▶ Suona il brano',playFrom:'Suona dall’accordo selezionato',clickChord:'Clicca un accordo per ascoltarlo e leggerne l’analisi.',
legII:'II (preparazione)',legV:'V7 che risolve',legVN:'V7 che non risolve',legBD:'backdoor bVII7',legO:'arrivo / altro',legL2:'cadenza secondaria',keymap:'Tonalità visitate (clicca per andarci):',
viewAnalysis:'Analisi',viewStructure:'Struttura: peso e riduzione',noTree:'La vista struttura richiede un albero degli esperti: circa 140 brani ce l’hanno (segnati “albero”).',famous:'Brani famosi:',noTitle:'Nessun brano con questo titolo.',tree:'albero',
degreeIn:k=>`grado in ${k}`,secCad:(k,r,d,ev)=>`Cadenza secondaria: <b>${k}</b> (${r}) — qui è il <b>${d}</b>${ev?' (la risoluzione è evitata)':''}.`,noSec:'Nessuna cadenza secondaria su questo accordo.',bar:'batt.',borrowedFrom:b=>`interscambio modale: ${b}`,
role:{ii:'Preparazione: il II di un II–V',v:'Dominante che risolve',vn:'Dominante che non risolve (evitata, d’inganno o turnaround)',bd:'Dominante backdoor (bVII7 → I)',bl:'Accordo di colore blues (I7 / IV7)',o:'Arrivo o altro accordo',mi:'Interscambio modale: accordo preso da un modo parallelo'},
weightAs:'Peso misurato come:',wDist:'Distanza dalla tonica finale',wPrep:'Quanti accordi lo preparano',structural:'più strutturale',ornamental:'più ornamentale',reduction:'Riduzione',skeleton:'scheletro',complete:'completo',playLevel:'▶ Suona questo livello',clearArrows:'Togli le frecce',
levelOf:(l,m,n)=>`Livello ${l} di ${m} · ${n} accordi`,lvlComplete:' (completo)',lvlFinal:' (solo la tonica finale)',clickGoal:'Clicca un accordo: le frecce mostrano la catena delle sue mete, fino alla tonica finale.',distP:(d,w)=>`distanza dalla tonica finale: <b>${d}</b> · accordi che lo preparano: <b>${w}</b>`,playChain:'Suona la catena delle mete',
refTonic:k=>`♪ Riferimento: tonica di ${k}`,refOnly:'È solo il punto di partenza — non fa parte della cadenza.',refShort:'solo riferimento — poi la cadenza',readAs:k=>` (letta come ${k})`,
nowPlaying:'In ascolto:',nothing:'Niente in riproduzione. Premi ▶ Ascolta su un esempio.',
setTitle:'Impostazioni',setMovable:'Do mobile: leggi in Do / La minore',setMovableP:'Riscrive le sigle come se ogni brano fosse in Do maggiore o La minore. Il suono resta nella tonalità originale.',setDeg:'Mostra i gradi nella tonalità del brano',setDegP:'Mostra anche il grado di ogni accordo rispetto alla tonica del brano (es. #IVm7b5 – VII7) sotto gli esempi e nelle formule.',setNota:'Grafia delle cadenze secondarie',setNotaP:'Usata nelle formule dell’antologia.',setLang:'Lingua',setTour:'Rivedi il tour guidato',on:'Sì',off:'No',
tour:[['Benvenuto in Jazz Changes','La pagina iniziale ti mostra da dove partire. Tre pagine in alto: <b>Impara</b> (primi passi e un corso in cinque livelli), <b>Cadenze</b> (esercitati su un tipo di successione) e <b>Brani</b> (1.382 brani per difficoltà, da analizzare o trascrivere).'],['Ascoltare','<b>▶ Ascolta</b> suona la tonica del brano — segnalata da un <b>riquadro blu</b>, è solo il riferimento — e poi la cadenza. Nei brani interi, il <b>▶ del lettore in basso</b> suona ciò che stai guardando; <kbd>Spazio</kbd> fa lo stesso.'],['Menu e colori','Il pulsante <b>☰</b> apre le impostazioni (do mobile, suono della tonica, lingua), le informazioni e questo tour. I colori indicano sempre la stessa funzione: <span style="color:var(--iiI);font-weight:600">viola = II</span>, <span style="color:var(--vI);font-weight:600">corallo = V</span>, <span style="color:var(--teal);font-weight:600">verde = tonalità di arrivo</span>.']],
next:'Avanti',skip:'Salta',finish:'Inizia'}};
if(window.JC_DEMO){TX.en.subtitle='Demo · 17 jazz tunes and 13 pop songs';TX.it.subtitle='Demo · 17 brani jazz e 13 brani pop'}
const tr=(k,...a)=>{const v=TX[LANG][k]!==undefined?TX[LANG][k]:TX.en[k];return typeof v=='function'?v(...a):v};
const fmt=n=>n.toLocaleString(LANG=='it'?'it-IT':'en-US');
const ML=m=>m=='m'?tr('minor'):tr('major');
function applyStatic(){document.documentElement.lang=LANG;$('nav-do-l').innerHTML=`<span class="dl">${esc(tr('doLabel'))}</span><span class="ds">Do</span>`;$('kbd-do').textContent=tr('doKey');$('nav-do').setAttribute('aria-pressed',transpose);$('nav-do').title=tr('doTip');$('menu').setAttribute('aria-label',tr('menu'));document.querySelectorAll('[data-t]').forEach(e=>{e.innerHTML=tr(e.dataset.t)});document.querySelectorAll('[data-tp]').forEach(e=>{e.placeholder=tr(e.dataset.tp);e.setAttribute('aria-label',tr(e.dataset.tp))})}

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
    timers.push(setTimeout(()=>{document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));if(it.el&&it.el.isConnected)it.el.classList.add('now');if(it.tonic)showTonic(it.tonic);else hideTonic();if(it.on)it.on()},(st+.08)*1000));
    timers.push(setTimeout(()=>{if(it.el)it.el.classList.remove('now');if(it.tonic)hideTonic()},(st+du+.05)*1000));
    acc+=du+(it.gap?s*.6:0)});
  timers.push(setTimeout(()=>{playing=false;renderPlayer()},(acc+.3)*1000))}
function renderPlayer(){const pb=$('p-play');pb.innerHTML=`<span aria-hidden="true">${playing?'■':'▶'}</span><span class="pl"> ${esc(playing?tr('stopBtn'):tr('playBtn'))}</span>`;pb.disabled=!playing&&!CTX.replay&&!NOW.seq;
  $('p-now').innerHTML=playing&&NOW.label?`${tr('nowPlaying')} <b>${esc(NOW.label)}</b>`:CTX.replay&&CTX.label?`${tr('ready')} <b>${esc(CTX.label)}</b>`:NOW.label?`${tr('lastPlayed')} <b>${esc(NOW.label)}</b>`:esc(tr('nothing'));
  $('p-replay').disabled=!NOW.seq;$('bpmb').textContent=$('bpm').value+' bpm'}
function showTonic(o){const ra=readAs(o.tonic,o.mode);const k=realKey(o.tonic,o.mode)+(ra?tr('readAs',ra):'');const tt=$('toast');tt.innerHTML=`<b>${esc(tr('refTonic',k))}</b><span>${esc(tr('refOnly'))}</span>`;tt.hidden=false;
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
colors:['Reading the whole tune',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">purple</span> II: preparation of a V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">coral</span> V7 that resolves (also tritone subs and diminished chords acting as V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">dashed</span> V7 that does not resolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">pink</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grey</span> arrival and other chords</li></ul><p><b>Under each chord</b> you can show: the degree in the tune's key (#IVm7b5), the Berklee label (IIm7(b5)/III), or the target key (green line: D minor (III of Bb): II).</p><p>The <b>key map</b> above the grid summarises the keys the tune visits; click a segment to jump there.</p>`],
voices:['Inner voices (guide tones)','<p>The 3rd and the 7th define a chord. Linked by the smallest step, they form a smooth line that runs through the whole tune: in a II–V–I the 7th of the II becomes the 3rd of the V, the 7th of the V falls a half step to the 3rd of the I.</p><p><b>One line</b>: the line starting on the chosen tone. <b>Both lines</b>: the 3rd–7th pair as two voices, like the left hand of a pianist.</p><p>Listen with the bass to hear the line against the harmony, or alone to sing it.</p>'],
howLearn:['How the course works','<p><b>Guided course</b>: First steps and five levels, three lessons each. In every lesson: ① listen to the examples — the tonic of the tune is played first, marked by a blue sign, only as a reference — then ② take the quiz. Four right answers out of five complete the lesson; a ✓ appears on the lesson and on the level.</p><p>The examples come from well-known tunes whose difficulty fits the level.</p><p><b>Free choice</b>: choose the difficulty of the tunes, how many of them (the best known first) and the cadences up to a level; you get examples and a quiz on the degree of arrival.</p>'],
howCad:['How the Cadences page works','<p><b>By formula</b>: choose a chord progression (for example IIm7(b5)/III – V7/III) and listen to it in many tunes, with its different outcomes. Formulas go from the easiest; the dots show the difficulty.</p><p><b>With filters</b>: the whole catalogue, filtered by target key, mode, shape, outcome, tensions, style, how well known the tune is. Start from the quick examples.</p><p><b>Quiz</b>: questions on the cadences you selected with the filters.</p>'],
howTunes:['How the Tunes page works','<p>The 1,382 tunes are grouped in five levels of difficulty, computed from nine criteria (open a tune and click “Why difficulty…?”).</p><p>Inside a tune: <b>Analysis</b> (every chord, its function and the circle of fifths, which follows the music), <b>Inner voices</b> (the 3rd–7th line on the staff), <b>Structure</b> (for about 140 tunes with an expert tree) and <b>Transcribe</b> (write the chords by ear).</p><p>The ▶ button of the player at the bottom always plays what you are looking at.</p>'],
transcribe:['Transcribing a tune','<p>The tune plays without chord symbols: write one chord per box.</p><ul><li><b>Green</b>: right root and right chord family (m7, 7, maj7, m7b5, o7…). Matching tensions give a small bonus.</li><li><b>Yellow</b>: the root is right, the family is not.</li><li><b>Red</b>: wrong root.</li></ul><p><b>Helps</b>, from the lightest: function colours (where the IIs and Vs are), key map, bass degree, chord quality. Each one costs 5 points.</p><p>Listen to one section at a time, slow the tempo in the player at the bottom, and use the bass or arpeggio buttons to hear inside the chords.</p>'],
circle:['Reading the circle of fifths','<p>Outer ring: major keys; inner ring: their relative minors. Neighbours are a fifth apart: the farther an arrow travels, the more distant the modulation.</p><ul><li><b>Solid arrow</b>: the tune moves to that key; the label is the cadence used (II–V–I, V–I, subV–I, bVII7–I).</li><li><b>Dashed arrow and dashed ring</b>: a key that is prepared and then avoided (evaded cadence).</li><li>The double ring is the home key; the filled circle is where the tune is now.</li></ul>'],
weight:['How heavy is a chord?',`<p>In the expert tree every chord <b>points</b> to another chord: the one it prepares or prolongs. Following the arrows you always reach the final tonic. Example in C major:</p><p style="font:600 19px var(--serif)">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distance to the final tonic</b>: how many steps to the last Cmaj7. A7 is 3 steps away (surface), G7 is 1 step (structural).</li><li><b>How many chords prepare it</b>: G7 is prepared by Dm7, which is prepared by A7: 2. A7: 0.</li></ul><p>The first Cmaj7 is only 1 step from the end (it prolongs the final tonic) but nothing prepares it. Dark = heavy, light = ornamental.</p><p><b>Reduction</b>: the slider removes the lightest chords first; each removed chord lends its time to the chord it points to. Click a chord to see its goals; <kbd>Esc</kbd> clears the arrows.</p>`]},
it:{
outcomes:['Esiti di una cadenza',`<ul><li><b>Risolta</b>: il V va dove punta (A7 → Dm).</li><li><b>Evitata</b>: il V va altrove (A7 → Cm7).</li><li><b>Inganno V→VI / V→bVI</b>: il V arriva sul VI o sul bVI della sua tonalità (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: il V torna sul suo II (Bbm7 – Eb7 – Bbm7): è un prolungamento, non una cadenza.</li><li><b>Catena di II–V</b>: II–V paralleli a distanza di tono o semitono (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: alla fine della forma, per tornare all’inizio.</li></ul>`],
notations:['Quattro modi di scrivere la cadenza',`<p>Esempio: Em7b5 – A7 in Sib maggiore, verso Re minore (il III).</p><ul><li><b>Berklee</b>: IIm7(b5)/III – V7/III — la barra si legge “del”.</li><li><b>Jazz</b>: IIm7b5 – V7 of IIIm.</li><li><b>Classica</b> (numeri romani): iiø7/iii – V7/iii — minuscole per gli accordi minori e semidiminuiti.</li><li><b>Tonalità locale</b>: iii: iiø7 – V7 → i — prima la tonalità di arrivo, poi i gradi al suo interno.</li></ul><p>“in Do” dà gli stessi accordi come si leggerebbero in Do (F#m7b5 – B7).</p><p><a href="#berklee" onclick="document.getElementById(\'help\').hidden=true">Guida completa alla notazione Berklee →</a></p>`],
colors:['Leggere il brano intero',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">viola</span> II: preparazione di un V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">corallo</span> V7 che risolve (anche sostituti di tritono e diminuiti con funzione di V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">tratteggio</span> V7 che non risolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">rosa</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grigio</span> arrivi e altri accordi</li></ul><p><b>Sotto ogni accordo</b> puoi mostrare: il grado nella tonalità del brano (#IVm7b5), l’etichetta Berklee (IIm7(b5)/III) o la tonalità di arrivo (linea verde: Re minore (III di Bb): II).</p><p>La <b>mappa delle tonalità</b> sopra la griglia riassume le tonalità visitate; clicca un segmento per andarci.</p>`],
voices:['Voci interne (note guida)','<p>La 3ª e la 7ª definiscono un accordo. Collegate per grado più vicino formano una linea morbida che attraversa tutto il brano: in un II–V–I la 7ª del II diventa la 3ª del V, la 7ª del V scende di semitono sulla 3ª del I.</p><p><b>Una linea</b>: la linea che parte dalla nota scelta. <b>Due linee</b>: la coppia 3ª–7ª a due voci, come la mano sinistra di un pianista.</p><p>Ascoltala con il basso per sentirla contro l’armonia, oppure da sola per cantarla.</p>'],
howLearn:['Come funziona il corso','<p><b>Corso guidato</b>: Primi passi e cinque livelli, tre lezioni ciascuno. In ogni lezione: ① ascolta gli esempi — prima suona la tonica del brano, segnalata da un riquadro blu, solo come riferimento — poi ② fai il quiz. Quattro risposte giuste su cinque completano la lezione; compare un ✓ sulla lezione e sul livello.</p><p>Gli esempi vengono da brani noti, di difficoltà adatta al livello.</p><p><b>Scelta libera</b>: scegli la difficoltà dei brani, quanti (prima i più noti) e le cadenze fino a un livello; ottieni esempi e un quiz sul grado di arrivo.</p>'],
howCad:['Come funziona la pagina Cadenze','<p><b>Per formula</b>: scegli una successione (per esempio IIm7(b5)/III – V7/III) e ascoltala in molti brani, con i suoi diversi esiti. Le formule partono dalle più facili; i pallini indicano la difficoltà.</p><p><b>Con i filtri</b>: tutto il catalogo, filtrato per tonalità di arrivo, modo, forma, esito, tensioni, stile, notorietà del brano. Comincia dagli esempi rapidi.</p><p><b>Quiz</b>: domande sulle cadenze che hai selezionato con i filtri.</p>'],
howTunes:['Come funziona la pagina Brani','<p>I 1.382 brani sono divisi in cinque livelli di difficoltà, calcolati da nove criteri (apri un brano e clicca “Perché difficoltà…?”).</p><p>Dentro un brano: <b>Analisi</b> (ogni accordo, la sua funzione e il circolo delle quinte, che segue la musica), <b>Voci interne</b> (la linea 3ª–7ª sul pentagramma), <b>Struttura</b> (per circa 140 brani con l’albero degli esperti) e <b>Trascrivi</b> (scrivi le sigle a orecchio).</p><p>Il pulsante ▶ del lettore in basso suona sempre ciò che stai guardando.</p>'],
transcribe:['Trascrivere un brano','<p>Il brano suona senza sigle: scrivi un accordo per casella.</p><ul><li><b>Verde</b>: fondamentale e famiglia dell’accordo giuste (m7, 7, maj7, m7b5, o7…). Le tensioni giuste danno un piccolo bonus.</li><li><b>Giallo</b>: la fondamentale è giusta, la famiglia no.</li><li><b>Rosso</b>: fondamentale sbagliata.</li></ul><p><b>Aiuti</b>, dal più leggero: colori di funzione (dove sono i II e i V), mappa delle tonalità, grado del basso, qualità dell’accordo. Ognuno costa 5 punti.</p><p>Ascolta una sezione alla volta, rallenta il tempo nel lettore in basso e usa i pulsanti bassi o arpeggio per sentire dentro gli accordi.</p>'],
circle:['Leggere il circolo delle quinte','<p>Anello esterno: tonalità maggiori; anello interno: le relative minori. Le tonalità vicine distano una quinta: più è lunga la freccia, più è lontana la modulazione.</p><ul><li><b>Freccia piena</b>: il brano va in quella tonalità; l’etichetta è la cadenza usata (II–V–I, V–I, subV–I, bVII7–I).</li><li><b>Freccia e anello tratteggiati</b>: una tonalità preparata e poi evitata (cadenza evitata).</li><li>Il doppio anello è la tonalità d’impianto; il cerchio pieno è dove si trova ora il brano.</li></ul>'],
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
<li><b>Difficulty of the tunes.</b> Five levels from nine criteria, each counted every 8 bars: key changes and the distance travelled on the circle of fifths (these two count double), evaded and deceptive cadences, modal interchange, progressions no rule explains, modal or static harmony (sus chords, long chords), chromatic tensions, slash chords and diminished chords. Each tune is compared with the others; the levels hold one fifth of the repertoire each.</li>
<li><b>Popularity.</b> ★★★★★ and ★★★★ from the number of recordings in the Tom Lord discography plus a curated list; ★★★ to ★ estimated from the composer.</li>
<li><b>Sound.</b> Synthesised in the browser with voice-led voicings; “Roots” plays only the bass line, the arpeggio button plays each chord note by note; the reference tonic is a plain triad.</li></ol>
<h4>Feedback</h4><p>The buttons 👍 😓 😌 ❓ send, if enabled, one anonymous row: date, page, tune, bars, cadence and kind of feedback. No names, e-mail addresses or identifiers are collected; your own choices are kept only in your browser.</p><h4>Limits</h4><p>The analysis is automatic and meant as a starting point for discussion. Some keys are estimated; the expert trees use simplified chord symbols; melodies are not included.</p><h4>References</h4>${REFS}<h4>Data and tools</h4>${TOOLS}<p class="note">For educational, non-commercial use.</p>`],
it:['Informazioni su Jazz Changes',`<p>Jazz Changes è uno strumento di ear training e armonia costruito sulle sigle di 1.382 standard jazz. Trova le cadenze in ogni brano, ne indica la funzione e permette di ascoltarle nel contesto.</p><h4>Come funziona</h4><ol>
<li><b>Dati.</b> Sigle dalle playlist della comunità di iReal Pro (JSON JazzStandards). Le tonalità mancanti vengono dal Jazz Harmony Treebank (199 brani) o sono stimate (34 brani, segnati “tonalità stimata”).</li>
<li><b>Rappresentazione.</b> Come nel dataset Hooktheory (fondamentale come classe di altezza, intervalli, rivolto, inizio e durata in tempi, tonalità come tonica più scala), con in più la qualità di base separata dalle tensioni, il basso scritto e la sezione.</li>
<li><b>Regole di analisi.</b> II–V e II–V–I; dominanti primarie e secondarie; sostituti di tritono; backdoor; diminuiti come dominanti senza fondamentale; bVI → V; cadenze plagali e IV7 del blues; blues di 12 battute; cadenze d’inganno ed evitate; vamp; catene di II–V paralleli; turnaround; interscambio modale.</li>
<li><b>Due livelli.</b> Grado nella tonalità del brano e funzione nella tonalità verso cui va la cadenza, in grafia Berklee. Il do mobile riscrive le sigle in Do / La minore senza cambiare il suono.</li>
<li><b>Verifica.</b> Circa il 90% delle relazioni trovate è confermato dai 150 alberi degli esperti del Jazz Harmony Treebank.</li>
<li><b>Struttura.</b> Sintassi generativa di Rohrmeier: ogni accordo prepara o prolunga un altro. Dagli alberi derivano peso degli accordi, riduzione e catene di mete. Se gli ascoltatori percepiscano queste relazioni è stato verificato da Cecchetti et al. (2023).</li>
<li><b>Difficoltà dei brani.</b> Cinque livelli da nove criteri, ognuno contato ogni 8 battute: cambi di tonalità e distanza percorsa sul circolo delle quinte (questi due contano il doppio), cadenze evitate e d’inganno, interscambio modale, successioni che nessuna regola spiega, armonia modale o statica (accordi sus, accordi lunghi), tensioni cromatiche, slash chord e accordi diminuiti. Ogni brano è confrontato con gli altri; ogni livello contiene un quinto del repertorio.</li>
<li><b>Notorietà.</b> ★★★★★ e ★★★★ dal numero di incisioni nella discografia di Tom Lord più un elenco curato; da ★★★ a ★ stimate in base al compositore.</li>
<li><b>Suono.</b> Sintetizzato nel browser con voicing a condotta delle voci; “Bassi” suona solo la linea di basso, il pulsante arpeggio suona ogni accordo nota per nota; la tonica di riferimento è una semplice triade.</li></ol>
<h4>Segnalazioni</h4><p>I pulsanti 👍 😓 😌 ❓ inviano, se attivi, una sola riga anonima: data, pagina, brano, battute, cadenza e tipo di segnalazione. Non vengono raccolti nomi, indirizzi email o identificativi; le tue scelte restano solo nel tuo browser.</p><h4>Limiti</h4><p>L’analisi è automatica e va intesa come punto di partenza per la discussione. Alcune tonalità sono stimate; gli alberi usano sigle semplificate; le melodie non sono incluse.</p><h4>Bibliografia</h4>${REFS}<h4>Dati e strumenti</h4>${TOOLS}<p class="note">Per uso didattico, non commerciale.</p>`]};
function openModal(title,html,wide){$('help-t').textContent=title;$('help-b').innerHTML=html;$('help').classList.toggle('wide',!!wide);$('help').hidden=false;$('help').scrollTop=0;$('help-x').focus()}
function openHelp(k){const h=HELP[LANG][k]||HELP.en[k];if(h)openModal(h[0],h[1])}
document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(b){e.preventDefault();e.stopPropagation();openHelp(b.dataset.help)}});
$('help-x').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target.id=='help')$('help').hidden=true};
function openMenu(){openModal('Jazz Changes',`<div class="menul"><button data-mi="set">⚙ ${esc(tr('settings'))}</button><button data-mi="stats">📊 ${esc(tr('statsTitle'))}</button><button data-mi="guide">✎ ${esc(tr('guideTitle'))}</button><button data-mi="about">ⓘ ${esc(tr('about'))}</button><button data-mi="tour">↺ ${esc(tr('setTour'))}</button></div>`);$('help-b').onclick=e=>{const b=e.target.closest('[data-mi]');if(!b)return;const k=b.dataset.mi;if(k=='stats'){$('help').hidden=true;location.hash='stats'}else if(k=='guide'){$('help').hidden=true;location.hash='berklee'}else if(k=='set')openSettings();else if(k=='about')openModal(ABOUT[LANG][0],ABOUT[LANG][1],true);else{$('help').hidden=true;tour(0)}}}
$('menu').onclick=openMenu;
function toggleDo(){transpose=!transpose;store.set('jc-trans',transpose?'1':'0');stopAll();refreshAll();applyStatic()}
$('nav-do').onclick=toggleDo;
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
const vBtns=(mk,v)=>rootsBtn(mk('bass'),v=='bass')+arpBtn(mk('arp'),v=='arp');
const nextV=(v,k)=>v==k?'':k;
function showV(box,v){box.querySelectorAll('.rootsb,.arpb').forEach(b=>{const on=b.classList.contains('rootsb')?v=='bass':v=='arp';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const rootsBtn=(attr,on)=>`<button class="ico vbtn rootsb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="${esc(tr('rootsTip'))}" aria-label="${esc(tr('roots'))}">${CLEF}<span class="vl">${esc(tr('roots'))}</span></button>`;
function card(r,idx,where){const cs=r.c.split('|'),ns=r.n.split('|'),t=T[r.t],ra=readAs(tonicOf(r),modeOf(r));
  const meta=[realKey(tonicOf(r),modeOf(r))+(ra?' · '+tr('readIn')+' '+ra:''),t[2],r.s?tr('section')+' '+r.s:'',t[7]==2?tr('keyEst'):''].filter(Boolean).join(' · ');
  const out=r.k=='c'?' · '+tr('out')[r.o]:'';
  return `<article class="card" data-i="${idx}"><div class="hd"><button class="tt" data-open="${r.t}" data-bar="${r.b}" title="${esc(tr('openTune')+' — '+meta)}">${esc(t[0])}</button><span class="fame" aria-label="${t[6]}/5">${stars(t[6])}</span>
  <p class="sent">${cadSentence(r)}${esc(out)} · ${esc(tr('bars'))} ${barsTxt(r)}${ra?' · '+esc(tr('origKey',realKey(tonicOf(r),modeOf(r)))):''}</p></div>
  <div class="staff">${cs.map((c,j)=>{const cx=r.a&&j==cs.length-1;const[bl,cl]=cx?[tr('goesHere'),'f-ctx']:bkLabel(r,j);return `<div class="ms${cx?' ctx':''}" data-j="${j}"><div class="sym">${esc(sym(r,c))}</div>${SHOWDEG?`<div class="num">${esc(ns[j])}</div>`:''}<div class="loc ${cl}">${esc(bl)}</div></div>`}).join('')}</div>
  <div class="acts"><button class="main listen" data-a="both">${tr('listen')}</button><button data-a="cad">${tr('cadOnly')}</button><button data-a="tonic">${tr('tonic')}</button>${vBtns(k=>`data-a="${k}"`,'')}</div>${fbBtns(fbRec(r,where||'esempio'))}</article>`}
function cadSeq(r,el,onlyIIV){const ls=r.l.split('|'),ms=el?el.querySelectorAll('.ms'):[];const out=[];r.v.forEach((v,j)=>{if(onlyIIV&&!['II','V','subV','viio7'].includes(ls[j]))return;out.push({notes:v,beats:r.d[j],el:ms[j]})});return out}
const recLabel=r=>T[r.t][0]+', '+tr('bars')+' '+barsTxt(r);
function cardAct(c,r,a){const bass=c.dataset.v||'';const tn=tonicSeq(tonicOf(r),modeOf(r),c);
  if(a=='bass'||a=='arp'){c.dataset.v=nextV(bass,a);showV(c,c.dataset.v);return}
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
    qtl.innerHTML=`<div class="qtlr">${bars.map(b=>`<span class="qbar${b>=b0?' qq':''}" data-b="${b}">${b>=b0?'?':b+1}</span>`).join('')}</div><p class="note" style="margin:6px 0 0">${esc(tr('qCtxHint'))}</p>`;qtl.hidden=false;
    const box=b=>qtl.querySelector(`.qbar[data-b="${b}"]`);const it=c=>({notes:c[11],beats:Math.min(c[2],8),el:box(Math.floor(c[1]/bpb+1e-6))});
    const ctx=S.s.filter(c=>c[1]>=c0*bpb-1e-6&&c[1]<b0*bpb-1e-6).map(it),qq=S.s.filter(c=>c[1]>=b0*bpb-1e-6&&c[1]<b1*bpb-1e-6).map(it);
    if(qq.length)QS={ctx,qq}}
  const playQ=w=>{const r=Q.cur;if(!r)return;setCtx({label:qlabel(),replay:()=>playQ('all'),tonic:()=>playQ('tonic'),roots:()=>toggleB('bass'),arp:()=>toggleB('arp')});const tn=tonicSeq(tonicOf(r),modeOf(r),qb);
    if(w=='tonic')play(tn,Q.bass,qlabel());else if(w=='iiv')play(QS?QS.qq:cadSeq(r,null),Q.bass,qlabel());else play([...tn,...(QS?[...QS.ctx,...QS.qq]:cadSeq(r,null))],Q.bass,qlabel())};
  const toggleB=k=>{Q.bass=nextV(Q.bass,k);showV(root.querySelector('.acts'),Q.bass)};
  const optLabel=k=>{const o=cfg.options(Q.cur).find(x=>x[0]==k);return o?o[1]:k};
  function statsHtml(){const ks=Object.keys(Q.stats);if(!ks.length)return'';return `<table class="stats"><tr><td colspan="2" class="note">${esc(tr('byCat'))}</td></tr>${ks.map(k=>`<tr><td>${esc(Q.stats[k].l)}</td><td>${Q.stats[k].ok} / ${Q.stats[k].n}</td></tr>`).join('')}</table>`}
  function show(){const r=Q.cur;const opts=cfg.options(r);const askM=cfg.askMode&&cfg.askMode();const ans=cfg.answer(r);
    let h=(Q.review?`<p class="note">${esc(tr('reviewing'))}</p>`:'')+(cfg.prompt?`<p class="qprompt">${esc(cfg.prompt())}</p>`:cfg.words?`<p class="qprompt">${esc(tr('quizOpts'))}</p>`:'')+`<div class="qopts${cfg.words?' words':''}">${opts.map(([k,l,sub])=>`<button data-qd="${esc(k)}" class="${Q.done?(k==ans?'ok':k==Q.ans?'no':''):(k==Q.ans?'on':'')}">${esc(l)}${sub?`<small>${esc(sub)}</small>`:''}</button>`).join('')}</div>`;
    if(askM)h+=`<p class="qprompt">${esc(tr('qModeQ'))}</p><div class="qopts words">${['M','m'].map(m=>`<button data-qm="${m}" class="${Q.done?(m==r.m?'ok':m==Q.mans?'no':''):(m==Q.mans?'on':'')}">${ML(m)}</button>`).join('')}</div>`;
    if(!Q.done)h+=`<div class="acts"><button class="main" data-q="check">${tr('check')}</button></div><p class="note qerr" style="color:var(--red)"></p>`;
    else h+=`<div class="verdict ${Q.lastOk?'ok':'no'}">${esc(Q.lastOk?tr('correct'):tr('notQuite'))}<span>${tr('itWas',cadSentence(r),esc(outcomeOf(r)))}</span></div>`+card(r,R.indexOf(r),'quiz');
    qb.innerHTML=h;root.querySelector('.qst').innerHTML=statsHtml()}
  root.addEventListener('click',e=>{const q=e.target.closest('[data-q]');
    if(q){const a=q.dataset.q;if(a=='bass'||a=='arp'){toggleB(a);return}
      if(a=='new'||a=='rev'){Q.review=a=='rev'||(Q.review&&Q.wrong.length>0&&a!='new');const pool=Q.review?Q.wrong.slice():cfg.pool();if(!pool.length){qb.innerHTML=`<p class="note">${esc(tr('noQ'))}</p>`;Q.review=false;return}
        Q.cur=R[pool[Math.floor(Math.random()*pool.length)]];Q.ans=Q.mans=null;Q.done=false;
        const go=()=>{buildCtx(Q.cur);show();playQ('all')};if(SONGS)go();else{qb.innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;loadSongs().then(go).catch(go)}}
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
const degOptions=(pool,r)=>{const cnt={};pool.forEach(i=>cnt[R[i].g]=(cnt[R[i].g]||0)+1);let o=DEG.filter(d=>cnt[d]).sort((a,b)=>cnt[b]-cnt[a]).slice(0,8);if(!o.includes(r.g))o[o.length?o.length-1:0]=r.g;return DEG.filter(d=>o.includes(d)).map(degOpt)};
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
 [['c5a',r=>isC(r)&&(r.o=='vamp'||r.o=='turnaround')],['c5b',r=>isC(r)&&XT(r)&&r.o=='risolta'],['c5c',r=>isC(r)&&FAR.includes(r.g)&&r.m=='m']]];
const LV=()=>tr('levels');
const lessonTxt=id=>tr('les')[id]||[id,''];
const tuneLv=r=>T[r.t][8]||3;
/* examples of a lesson: famous tunes of a difficulty that fits the level, relaxing the limits if there are too few */
function lessonPools(L){const seen=new Set(),out={};
  COURSE[L].forEach(([id,f])=>{const all=R.map((r,i)=>i).filter(i=>!seen.has(i)&&f(R[i]));let ids=[];
    for(const[maxLv,minFame]of[[Math.max(1,L),4],[Math.max(2,L),3],[Math.min(5,L+1),3],[5,0]]){ids=all.filter(i=>tuneLv(R[i])<=maxLv&&T[R[i].t][6]>=minFame);if(ids.length>=6)break}
    ids=spread(ids.length?ids:all);ids.forEach(i=>seen.add(i));out[id]=ids});return out}
const CO={mode:store.get('jc-lmode','guided'),L:+store.get('jc-level','0'),les:0,page:0,pools:{},done:new Set(store.get('jc-done','').split(',').filter(Boolean)),lq:{ok:0,n:0}};
let lQuiz,fQuiz;
const lessonsOf=L=>COURSE[L].filter(([id])=>(CO.pools[L]||{})[id]&&CO.pools[L][id].length);
const levelDone=L=>lessonsOf(L).every(([id])=>CO.done.has(id));
function initLearn(){COURSE.forEach((x,L)=>CO.pools[L]=lessonPools(L));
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
function setStep(st){CO.step=st;stopAll();renderLearn();if(st=='quiz')$('l-qwrap').scrollIntoView({block:'start',behavior:'smooth'})}
function goLesson(k,quiet){const ls=lessonsOf(CO.L);if(!ls.length)return;CO.les=Math.max(0,Math.min(k,ls.length-1));CO.page=0;CO.step='ex';CO.lq={ok:0,n:0};stopAll();store.set('jc-les',CO.les);
  if(!quiet)setLast({t:'lesson',L:CO.L,les:CO.les});
  const opts=ls.slice(0,Math.max(CO.les+1,2)).map(x=>x[0]);const owner={};opts.forEach(id=>CO.pools[CO.L][id].forEach(i=>owner[i]=id));const pool=Object.keys(owner).map(Number);
  lQuiz=makeQuiz($('l-quiz'),{words:true,pool:()=>pool,answer:r=>owner[R.indexOf(r)],options:()=>opts.map(id=>[id,lessonTxt(id)[0]]),
    onAnswer:ok=>{CO.lq.n++;if(ok)CO.lq.ok++;const id=ls[CO.les][0];if(CO.lq.ok>=4&&!CO.done.has(id)){CO.done.add(id);store.set('jc-done',[...CO.done].join(','));renderLearn()}else{renderLhint();renderStepsw()}}});
  renderLearn()}
function renderLhint(){const id=(lessonsOf(CO.L)[CO.les]||[])[0];$('l-qhint').textContent=CO.done.has(id)?tr('lessonDone'):tr('lessonProg',CO.lq.ok,CO.lq.n)}
function renderStepsw(){const id=(lessonsOf(CO.L)[CO.les]||[])[0];$('l-stepsw').innerHTML=`<button data-st="ex" class="${CO.step=='ex'?'on':''}" aria-pressed="${CO.step=='ex'}">① ${esc(tr('stepEx'))}</button><button data-st="quiz" class="${CO.step=='quiz'?'on':''}${CO.done.has(id)?' done':''}" aria-pressed="${CO.step=='quiz'}">② ${esc(tr('stepQuiz'))}${CO.done.has(id)?' ✓':CO.lq.n?` (${CO.lq.ok}/${CO.lq.n})`:''}</button>`}
function renderLearn(){if(!R.length)return;const guided=CO.mode=='guided';
  $('l-mode').innerHTML=[['guided',tr('mGuided')],['free',tr('mFree')]].map(([k,l])=>`<button data-m="${k}" class="${CO.mode==k?'on':''}" aria-pressed="${CO.mode==k}">${esc(l)}</button>`).join('');
  $('l-guided').hidden=!guided;$('l-free').hidden=guided;$('l-hint').innerHTML=`${esc(guided?tr('lHintGs'):tr('lHintFs'))} <button class="linkb" data-help="howLearn">${esc(tr('howWorks'))}</button>`;
  if(!guided){renderFree();return}
  $('l-path').innerHTML=COURSE.map((x,L)=>{const ls=lessonsOf(L);if(!ls.length)return'';const d=ls.filter(([id])=>CO.done.has(id)).length;
    return `<button class="pn${L==CO.L?' on':''}${d==ls.length?' done':''}" data-lv="${L}" aria-current="${L==CO.L}"><span class="c">${d==ls.length?'✓':L}</span><span class="t">${esc(LV()[L])}</span><span class="p">${d}/${ls.length}</span></button>`}).join('');
  const ls=lessonsOf(CO.L);
  $('l-steps').innerHTML=ls.map(([id],k)=>`<button role="tab" aria-selected="${k==CO.les}" class="${k==CO.les?'on':''}${CO.done.has(id)?' done':''}" data-l="${k}">${k+1}. ${esc(lessonTxt(id)[0])}${CO.done.has(id)?' ✓':''}</button>`).join('');
  const id=ls[CO.les][0],tx=lessonTxt(id),lastL=CO.les==ls.length-1;
  let act='';if(CO.done.has(id)){if(!lastL)act=`<button class="main" data-go="next">${esc(tr('nextLesson'))}</button>`;else if(levelDone(CO.L))act=`<p class="lvdone">${esc(tr('levelDone',LV()[CO.L]))}</p>${CO.L<COURSE.length-1?`<button class="main" data-go="level">${esc(tr('nextLevel'))}</button>`:''}<button data-go="tunes">${esc(tr('tryTunes'))}</button>`}
  $('l-head').innerHTML=`<p class="note" style="margin:0">${esc(LV()[CO.L])} · ${esc(tr('lesson'))} ${CO.les+1} / ${ls.length}</p><h2>${esc(tx[0])}</h2><p class="lesson-intro">${esc(tx[1])}</p>${act?`<div class="acts" style="margin-top:10px">${act}</div>`:''}`;
  renderStepsw();$('l-exwrap').hidden=CO.step!='ex';$('l-qwrap').hidden=CO.step!='quiz';
  renderLex();renderLhint();if(lQuiz)lQuiz.refresh()}
function renderLex(){const pool=curPool(),ids=pool.slice(CO.page*3,CO.page*3+3);
  $('l-ex').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${CO.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('');
  $('l-more').hidden=$('l-prev').hidden=pool.length<=3;if(CO.step=='ex'&&!$('v-learn').hidden)firstCardCtx($('l-ex'),lnav)}
/* free choice: difficulty of the tunes, how many tunes, cadences up to a level */
const FR={d:new Set((store.get('jc-fd','1,2')).split(',').filter(Boolean)),n:store.get('jc-fn','25'),c:+store.get('jc-fc','2'),page:0,pool:[]};
function freePool(){const tunes=FR.n=='fav'?T.map((t,i)=>i).filter(i=>rateOf(i)>0):T.map((t,i)=>i).filter(i=>FR.d.has(String(T[i][8]))&&rateOf(i)>=0).sort((a,b)=>(T[b][6]-T[a][6])||a-b);const sel=new Set(FR.n=='all'||FR.n=='fav'?tunes:tunes.slice(0,+FR.n));
  const preds=COURSE.slice(0,FR.c+1).flat().map(x=>x[1]);return spread(R.map((r,i)=>i).filter(i=>sel.has(R[i].t)&&R[i].k=='c'&&preds.some(f=>f(R[i]))))}
function initFree(){$('lf-d').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=b.dataset.d;FR.d.has(d)?FR.d.delete(d):FR.d.add(d);if(!FR.d.size)FR.d.add(d);store.set('jc-fd',[...FR.d].join(','));FR.page=0;renderFree()};
  $('lf-n').onchange=e=>{FR.n=e.target.value;store.set('jc-fn',FR.n);FR.page=0;renderFree()};$('lf-c').onchange=e=>{FR.c=+e.target.value;store.set('jc-fc',FR.c);FR.page=0;renderFree()};
  $('lf-more').onclick=()=>fPage(1);$('lf-prev').onclick=()=>fPage(-1);$('lf-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i],{next:()=>fPage(1),prev:()=>fPage(-1)});
  fQuiz=makeQuiz($('lf-quiz'),{...DEGQ,pool:()=>FR.pool,answer:r=>r.g,options:r=>degOptions(FR.pool,r)})}
function fPage(d){const p=Math.max(1,Math.ceil(FR.pool.length/3));FR.page=((FR.page+d)%p+p)%p;stopAll();renderFex()}
function renderFree(){const cnt=[1,2,3,4,5].map(d=>T.filter(t=>t[8]==d).length);
  $('lf-d').innerHTML=[1,2,3,4,5].map(d=>`<button class="chip${FR.d.has(String(d))?' on':''}" data-d="${d}" aria-pressed="${FR.d.has(String(d))}">${esc(tr('diffN',d))} ${dots(d)} <span class="note">${cnt[d-1]}</span></button>`).join('');
  $('lf-n').innerHTML=[['10','10'],['25','25'],['50','50'],['100','100'],['all',tr('allOfThem')],['fav','👍 '+tr('onlyFavs')]].map(([v,l])=>`<option value="${v}"${FR.n==v?' selected':''}>${esc(l)}</option>`).join('');
  $('lf-c').innerHTML=COURSE.map((x,L)=>`<option value="${L}"${FR.c==L?' selected':''}>${esc(tr('upTo',LV()[L]))}</option>`).join('');
  FR.pool=freePool();$('lf-count').textContent=tr('freeCount',fmt(FR.pool.length));renderFex();if(fQuiz)fQuiz.refresh()}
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
function catName(c){if(c.fam=='p')return popName(c.g);if(c.fam=='i')return c.g;const p={V:'V7',subV:'subV7',viio7:'VIIo7'}[c.fam];return c.g=='I'?p+' → I'+(c.minor?'m':''):p+'/'+c.g}
function catInC(c){if(c.fam=='p')return(POPC[c.g]||['',''])[1];if(c.fam=='i')return inC(c.g.replace(/\(b5\)/,'b5'));const t=DEG.indexOf(c.g),tg=SP[0][t]+(c.minor?'m':'');const d={V:7,subV:1,viio7:11}[c.fam],r=(t+d)%12;return(c.fam=='viio7'?['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][r]+'o7':SP[0][r]+'7')+' → '+tg}
const splitFam=f=>f=='V';
/* horizontal bars: length = number of tunes, split resolved / not resolved for the V7 family */
function catChart(list,sel,clickAttr){const max=Math.max(1,...list.map(c=>c.tunes));let h='';
  for(const f of FAMS){const g=list.filter(c=>c.fam==f);if(!g.length)continue;h+=`<div class="cfam"><h4>${esc(tr('fam_'+f))}</h4>${!splitFam(f)?`<p class="note">${esc(tr(f=='i'?'famNoteI':f=='p'?'famNoteP':'famNoteS'))}</p>`:''}`;
    h+=g.map(c=>{const w=c.tunes/max*100,rp=c.ids.length?c.res/c.ids.length:0;return `<button class="crow${c.id==sel?' on':''}" ${clickAttr}="${esc(c.id)}" title="${esc(catName(c)+' · '+tr('inC')+' '+catInC(c))}"><span class="cl">${esc(catName(c))}<small>${esc(catInC(c))}</small></span><span class="cb"><span class="cbar" style="width:${w.toFixed(1)}%">${splitFam(f)?`<i class="r" style="width:${(rp*100).toFixed(1)}%"></i><i class="u"></i>`:'<i class="n" style="width:100%"></i>'}</span></span><span class="cn">${fmt(c.tunes)}${splitFam(f)?` · ${Math.round(rp*100)}%`:''}</span></button>`}).join('')+'</div>'}
  return h}
function makeAnth(root,defFame){buildCats();const A={cur:null,page:0,of:null,ii:'',ord:store.get('jc-aord','diff'),th:+store.get('jc-ath','20')};
  root.innerHTML=`<div class="panel"><h2></h2><p class="hint ah"></p><div class="acts"><label class="note ordl"></label><select class="ford" style="width:auto"></select><label class="note thl"></label><select class="fth" style="width:auto"></select><select class="fame" style="width:auto"></select></div>
   <details class="cchart" open><summary></summary><div class="clegend"></div><div class="clist"></div></details><div class="fhead" style="margin-top:16px"></div></div><div class="exl"></div><p class="acts"><button class="ghost exp"></button><button class="exm"></button></p>`;
  const q=s=>root.querySelector(s);let fameV=String(defFame);
  const visible=()=>{const th=T.length>200?A.th:Math.min(A.th,1);let l=CATS.filter(c=>c.tunes>=th);l.sort(A.ord=='diff'?(a,b)=>a.d-b.d:(a,b)=>b.tunes-a.tunes);return l};
  const cur=()=>CATBY[A.cur];
  const order=()=>{const c=cur();if(!c)return[];let ids=famous(c.ids,+fameV);if(A.ii)ids=ids.filter(i=>(R[i].l.split('|').includes('II'))==(A.ii=='y'));if(A.of)ids=ids.filter(i=>coarse(R[i])==A.of);
    const g=new Map();ids.forEach(i=>{const o=coarse(R[i]);if(!g.has(o))g.set(o,[]);g.get(o).push(i)});const groups=[...g.values()].sort((a,b)=>b.length-a.length).map(spread);const out=[];for(let k=0,left=true;left;k++){left=false;for(const l of groups)if(k<l.length){left=true;out.push(l[k])}}return out};
  const page=d=>{const n=order().length,p=Math.max(1,Math.ceil(n/3));A.page=((A.page+d)%p+p)%p;stopAll();render()};
  function statics(){q('h2').textContent=tr('anthology');q('.ah').textContent=tr('catHint');q('.ordl').textContent=tr('sortBy');q('.thl').textContent=tr('thLabel');
    q('.ford').innerHTML=[['diff',tr('ordDiffC')],['freq',tr('ordFreqC')]].map(([v,l])=>`<option value="${v}"${A.ord==v?' selected':''}>${esc(l)}</option>`).join('');
    q('.fth').innerHTML=[10,20,50,0].map(v=>`<option value="${v}"${A.th==v?' selected':''}>${esc(v?tr('thN',v):tr('thAll'))}</option>`).join('');
    q('.fame').innerHTML=[['0',tr('allTunes')],['3','★★★ '+tr('andUp')],['4','★★★★ '+tr('andUp')],['5',tr('only5')]].map(([v,l])=>`<option value="${v}"${v==fameV?' selected':''}>${esc(l)}</option>`).join('');
    q('.cchart summary').textContent=tr('catChartT');q('.clegend').innerHTML=`<span><i class="r"></i>${esc(tr('legRes'))}</span><span><i class="u"></i>${esc(tr('legUnres'))}</span><span class="note">${esc(tr('legLen'))}</span>`;q('.exp').textContent=tr('prev3')}
  function drawChart(){const l=visible();if(!l.find(c=>c.id==A.cur))A.cur=(l[0]||{}).id;q('.clist').innerHTML=catChart(l,A.cur,'data-cat')}
  function render(){const c=cur();if(!c){q('.fhead').innerHTML='';q('.exl').innerHTML='';return}
    const oc={};c.ids.forEach(i=>{const o=coarse(R[i]);oc[o]=(oc[o]||0)+1});const withII=c.ids.filter(i=>R[i].l.split('|').includes('II')).length;
    q('.fhead').innerHTML=`<div class="formula">${esc(catName(c))} <button class="q" data-help="notations" aria-label="?">?</button></div><div class="inc"><span class="note">${esc(tr('inC'))}</span> ${esc(catInC(c))}</div>
     <div class="note" style="margin:6px 0 8px"><span class="badge">${esc(tr('difficulty'))} ${dots(c.lv)}</span> ${esc(tr('catCount',fmt(c.ids.length),fmt(c.tunes)))}</div>
     ${c.fam=='V'?`<div class="chips" style="margin-bottom:6px"><span class="note" style="align-self:center">${esc(tr('variant'))}</span>${[['',tr('allVar'),c.ids.length],['y',tr('withII'),withII],['n',tr('withoutII'),c.ids.length-withII]].map(([v,l,n])=>`<button class="chip${A.ii==v?' on':''}" data-ii="${v}">${esc(l)} · ${fmt(n)}</button>`).join('')}</div>`:''}
     <div class="chips"><span class="note" style="align-self:center">${esc(tr('fOutcome'))}</span>${Object.entries(oc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([o,n])=>`<button class="chip${A.of==o?' on':''}" data-of="${esc(o)}">${esc(tr('out')[o]||o)} · ${fmt(n)}</button>`).join('')}${A.of?`<button class="chip" data-of="">${esc(tr('allOut'))}</button>`:''}</div>`;
    const ord=order();const ids=ord.slice(A.page*3,A.page*3+3);
    q('.exl').innerHTML=ids.map((i,j)=>`<p class="excap">${esc(tr('example'))} ${A.page*3+j+1} · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('')||`<div class="empty">${esc(tr('noEx'))}</div>`;
    q('.exm').hidden=q('.exp').hidden=ord.length<=3;q('.exm').textContent=(A.page+1)*3>=ord.length?tr('startAgain'):tr('more3');if(root.offsetParent)firstCardCtx(q('.exl'),{next:()=>page(1),prev:()=>page(-1)})}
  const pick=id=>{A.cur=id;A.page=0;A.of=null;A.ii='';stopAll();drawChart();render();q('.fhead').scrollIntoView({block:'nearest',behavior:'smooth'})};
  statics();A.cur=CATBY['V|III']?'V|III':null;drawChart();render();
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
function chipRow(id,key,vals,labels){$(id).innerHTML=vals.map((v,i)=>`<button class="chip${F[key].has(v)?' on':''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${F[key].has(v)}">${esc(labels?labels[i]:v)}</button>`).join('')}
const PRE=[{g:['III'],sh:['II-V-I','II-V']},{g:['II'],m:['m'],sh:['II-V-I']},{g:['IV'],sh:['V-I','V']},{sh:['subV-I','II-subV-I']},{sh:['viio7-I']},{o:['inganno V→VI','inganno V→bVI']},{o:['evitata']},{k:['i'],bo:['IVm7','IVm6','IVm','bVII7']}];
function renderFilters(){chipRow('f-k','k',['c','i','p'],[tr('cadences'),tr('interchange'),tr('popCads')]);chipRow('f-g','g',DEG);chipRow('f-m','m',['M','m'],[tr('major'),tr('minor')]);
  chipRow('f-sh','sh',SH,SH.map(s=>tr('shape')[s]));chipRow('f-o','o',OUT,OUT.map(o=>tr('out')[o]));chipRow('f-x','x',XS,[tr('none'),...XS.slice(1)]);chipRow('f-bo','bo',BOS);
  chipRow('f-st','st',[...Object.keys(STY),'Other'],[...Object.keys(STY),tr('other')]);chipRow('f-bl','bl',['blues','non blues'],[tr('blues'),tr('notBlues')]);chipRow('f-fa','fa',['5','4','3','2'],['★★★★★','★★★★ '+tr('andUp'),'★★★ '+tr('andUp'),'★★ '+tr('andUp')]);
  $('presets').innerHTML=tr('presets').map((p,i)=>`<button class="chip" data-p="${i}">${esc(p)}</button>`).join('')}
function renderList(reset){if(reset){shown=0;$('list').innerHTML=''}
  if(!view.length){$('list').innerHTML=`<div class="empty">${esc(tr('noMatch'))}</div>`;$('more').hidden=true;return}
  const add=view.slice(shown,shown+30);$('list').insertAdjacentHTML('beforeend',add.map(i=>card(R[i],i)).join(''));shown+=add.length;$('more').hidden=shown>=view.length;$('more').textContent=tr('showMore',fmt(view.length-shown))}
let ESORT=store.get('jc-esort','diff');
function update(){view=[];R.forEach((r,i)=>{if(match(r))view.push(i)});if(ESORT!='order'){const cs=cadScores().s;view.sort(ESORT=='diff'?(a,b)=>cs[a]-cs[b]||T[R[b].t][6]-T[R[a].t][6]:(a,b)=>T[R[b].t][6]-T[R[a].t][6]||a-b)}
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
  const tabs=[['e-tab-a','e-a'],['e-tab-x','e-x'],['e-tab-q','e-q']];tabs.forEach(([b,v])=>$(b).onclick=()=>{stopAll();tabs.forEach(([b2,v2])=>{$(v2).hidden=v2!=v;$(b2).classList.toggle('on',b2==b)});if(v=='e-a')eAnth.show();else if(v=='e-x')firstCardCtx($('list'));else setCtx({})});
  update();eAnth.show()}

/* ================= whole tune ================= */
const TU={i:-1,view:'analysis',sel:-1,L:99,mode:'depth',segs:[],bar:0,bass:'',nota:store.get('jc-tnota','berklee')};
async function loadSongs(){if(SONGS)return;$('t-body').innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;const[s,t]=await Promise.all([getData('songs'),getData('trees')]);SONGS=s;TREEBY={};t.forEach(x=>{x.W=x.l.map(()=>1);x.l.map((c,i)=>i).sort((a,b)=>x.l[b][4]-x.l[a][4]).forEach(i=>{const h=x.l[i][5];if(h>=0)x.W[h]+=x.W[i]});x.maxD=Math.max(...x.l.map(c=>c[4]));TREEBY[x.t]=x})}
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
const rateMark=i=>rateOf(i)>0?' 👍':'';
function fbSend(it,k,v){const url=window.JC_FEEDBACK_URL;if(!url)return;
  try{fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({where:it.w,tune:it.t,bars:it.b,cadence:it.c,feedback:k,value:v,lang:LANG})}).catch(()=>{})}catch(e){}}
function fbToggle(it,k){const key=fbKey(it),cur=FBS[key]||[];let next;
  if(cur.includes(k)){next=cur.filter(x=>x!=k);fbSend(it,k,-1)}
  else{next=[...cur,k];fbSend(it,k,1);const opp={hard:'easy',easy:'hard'}[k];if(opp&&cur.includes(opp)){next=next.filter(x=>x!=opp);fbSend(it,opp,-1)}}
  if(next.length)FBS[key]=next;else delete FBS[key];store.set('jc-fb',JSON.stringify(FBS))}
const FBI={like:'👍',hard:'😓',easy:'😌',unclear:'❓'};
function fbBtns(it){return `<div class="fb" role="group" aria-label="${esc(tr('fbLabel'))}" data-fb-item="${esc(JSON.stringify(it))}">${FBK.map(k=>{const on=fbHas(it,k);const l=k=='unclear'&&it.w=='brano'?tr('fbUnclearTune'):tr('fb_'+k);return `<button class="fbb${on?' on':''}" data-fb="${k}" aria-pressed="${on}" title="${esc(l)}"><span aria-hidden="true">${FBI[k]}</span><span class="fbl">${esc(l)}</span></button>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fb]');if(!b)return;e.stopPropagation();const box=b.closest('.fb');let it;try{it=JSON.parse(box.dataset.fbItem)}catch(x){return}
  fbToggle(it,b.dataset.fb);box.outerHTML=fbBtns(it);const tt=$('toast');tt.innerHTML=`<b>${esc(tr('fbThanks'))}</b><span>${esc(window.JC_FEEDBACK_URL?tr('fbSent'):tr('fbLocal'))}</span>`;tt.hidden=false;clearTimeout(window.__fbT);window.__fbT=setTimeout(()=>{tt.hidden=true},1600)},true);
/* ================= tune library (page "Tunes") ================= */
const TL={lv:0,q:'',all:new Set(),fav:0,rep:'all'};
const META=i=>T[i][11]||{};const REP=i=>META(i).rep||'jazz';const NF=i=>!!META(i).nf;
const NFG=['modale','colore','cromatismo','pedale'];
function repOk(i){return TL.rep=='all'||(TL.rep=='nf'?NF(i):REP(i)==TL.rep)}
const mss=x=>Math.floor(x/60)+':'+String(Math.round(x%60)).padStart(2,'0');
const ytAt=(u,t)=>u+(u.includes('?')?'&':'?')+'t='+Math.round(t)+'s';
const CRIT=()=>tr('crit');
function renderLib(){const q=TL.q;let ids=T.map((t,i)=>i);const byC=i=>norm(T[i][1]).includes(q);if(q)ids=ids.filter(i=>norm(T[i][0]).includes(q)||byC(i));if(TL.lv)ids=ids.filter(i=>T[i][8]==TL.lv);if(TL.fav)ids=ids.filter(i=>rateOf(i)==TL.fav);ids=ids.filter(repOk);
  ids.sort((a,b)=>(T[b][6]-T[a][6])||T[a][0].localeCompare(T[b][0]));
  const nUp=T.filter((t,i)=>rateOf(i)>0).length;
  const nR=k=>T.filter((t,i)=>{const o=TL.rep;TL.rep=k;const r=repOk(i);TL.rep=o;return r}).length;
  $('lib-rep').innerHTML=[['all',tr('repAll')],['jazz','Jazz'],['pop',tr('repPop')],['ita',tr('repIta')],['nf',tr('repNF')]].filter(([k])=>k=='all'||nR(k)>0).map(([k,l])=>`<button class="chip${TL.rep==k?' on':''}" data-rep="${k}" aria-pressed="${TL.rep==k}">${esc(l)} <span class="note">${fmt(nR(k))}</span></button>`).join('');
  $('lib-nf').hidden=TL.rep!='nf';$('lib-nf').innerHTML=`<b>⚠ ${esc(tr('nfTitle'))}</b> ${esc(tr('nfIntro'))}`;
  $('lib-lv').hidden=TL.rep=='nf';
  if(TL.rep=='nf'){let h='';for(const g of NFG){const l=ids.filter(i=>META(i).grp==g);if(!l.length)continue;h+=`<div class="libg"><h3>${esc(tr('nfg_'+g))} <span class="note">${fmt(l.length)} ${esc(tr('tunesWord'))}</span></h3><p class="note" style="margin:0 0 6px">${esc(tr('nfgD_'+g))}</p><div class="chips">${l.map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1])}">${esc(T[i][0])} <span class="note">· ${esc(T[i][1])}${REP(i)!='jazz'?' · '+META(i).cov+'%':''}</span></button>`).join('')}</div></div>`}$('lib-list').innerHTML=h||`<div class="empty">${esc(tr('noTitle'))}</div>`;return}
  $('lib-lv').innerHTML=`<button class="chip${TL.fav==1?' on':''}" data-fav="1" aria-pressed="${TL.fav==1}">👍 ${esc(tr('favs'))} <span class="note">${nUp}</span></button><span class="sep"></span>`+[0,1,2,3,4,5].map(l=>`<button class="chip${TL.lv==l?' on':''}" data-lv="${l}" aria-pressed="${TL.lv==l}">${l?esc(tr('diffN',l)):esc(tr('allLevels'))}</button>`).join('');
  let h='';for(const l of[1,2,3,4,5]){const g=ids.filter(i=>T[i][8]==l);if(!g.length)continue;const lim=q||TL.all.has(l)?g.length:24;
    h+=`<div class="libg"><h3>${esc(tr('diffN',l))} <span class="dots">${dots(l)}</span> <span class="note">${fmt(g.length)} ${esc(tr('tunesWord'))}</span></h3><div class="chips">${g.slice(0,lim).map(i=>`<button class="chip" data-open="${i}" title="${esc(T[i][1]+' · '+T[i][2])}${NF(i)?' · '+esc(tr('nfMark')):''}">${esc(T[i][0])}${NF(i)?' <span class="nfm" aria-label="'+esc(tr('nfMark'))+'">⚠</span>':''}${rateMark(i)}${(q&&byC(i))||REP(i)!='jazz'?` <span class="note">· ${esc(T[i][1])}</span>`:''} <span class="fame">${'★'.repeat(T[i][6])}</span></button>`).join('')}${g.length>lim?`<button class="chip ghost" data-all="${l}">${esc(tr('showAllN',fmt(g.length)))}</button>`:''}</div></div>`}
  $('lib-list').innerHTML=h||`<div class="empty">${esc(TL.fav?tr('noFav'):tr('noTitle'))}</div>`}
function initLib(){$('t-q').oninput=e=>{TL.q=norm(e.target.value.trim());renderLib()};
  $('lib-rep').onclick=e=>{const b=e.target.closest('[data-rep]');if(!b)return;TL.rep=b.dataset.rep;renderLib()};
  $('lib-lv').onclick=e=>{const f=e.target.closest('[data-fav]');if(f){TL.fav=TL.fav==+f.dataset.fav?0:+f.dataset.fav;renderLib();return}const b=e.target.closest('[data-lv]');if(!b)return;TL.lv=+b.dataset.lv;renderLib()};
  $('lib-list').onclick=e=>{const a=e.target.closest('[data-all]');if(a){TL.all.add(+a.dataset.all);renderLib();return}const b=e.target.closest('[data-open]');if(b)openTune(+b.dataset.open)}}
function profileHtml(t){const c=CRIT();return `<details class="prof"><summary>${esc(tr('whyLevel',t[8]))}</summary><table>${t[10].map((v,k)=>`<tr><td>${esc(c[k])}</td><td><span class="bar10">${'<i class="on"></i>'.repeat(v+1)}${'<i></i>'.repeat(9-v)}</span></td></tr>`).join('')}</table><p class="note">${esc(tr('profNote'))}</p></details>`}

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
  ['bass','arp'].forEach(k=>$('tx-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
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
function extHtml(i){const m=META(i);let h='';
  if(m.nf)h+=`<div class="nfwarn">⚠ <b>${esc(tr('nfWarnT'))}</b> ${esc(m.cov!=null?tr('nfWarn',m.cov,tr('nfg_'+m.grp)):tr('nfWarnJ',tr('nfg_'+m.grp)))}</div>`;
  if(m.ext)h+=`<p class="note" style="margin:8px 0 0">${esc(tr(m.ver?'extNoteV':'extNote'))}</p>`;
  else{const ad=(m.parts||[]).filter(p=>p[5]==1).map(p=>p[0]),vf=(m.parts||[]).filter(p=>p[5]==2).map(p=>p[0]);if(ad.length||vf.length)h+=`<p class="note" style="margin:8px 0 0">${ad.length?esc(tr('addedSec',ad.join(', '))):''}${vf.length?' '+esc(tr('verifySec',vf.join(', '))):''}</p>`}
  if(m.ht||m.parts||m.ms){h+=`<div class="extl">${m.ht?`<a href="${esc(m.ht)}" target="_blank" rel="noopener">TheoryTab · Hooktheory ↗</a>`:''}${m.ms?`<a href="${esc(m.ms)}" target="_blank" rel="noopener">${esc(tr('msLink'))} ↗</a>`:''}${(m.parts||[]).filter(p=>p[1]).map(p=>`<a href="${esc(ytAt(p[1],p[2]))}" target="_blank" rel="noopener" title="${esc(tr('ytFrom',mss(p[2])))}">▶ ${esc(p[0])} · ${esc(tr('ytFrom',mss(p[2])))}</a>`).join('')}</div>`}
  return h}
async function renderTune(){$('lib').hidden=TU.i>=0;$('t-crumb').hidden=TU.i<0;if(TU.i<0){$('t-body').innerHTML='';renderLib();setCtx({});return}await loadSongs();
  {const t=T[TU.i];$('t-crumb').innerHTML=`<button data-cr="0">${esc(tr('pTunes'))}</button> › ${REP(TU.i)!='jazz'||NF(TU.i)?`<button data-rep="${NF(TU.i)?'nf':REP(TU.i)}">${esc(NF(TU.i)?tr('repNF'):tr(REP(TU.i)=='ita'?'repIta':'repPop'))}</button> › `:''}<button data-cr="${t[8]}">${esc(tr('diffN',t[8]))}</button> › <b>${esc(t[0])}</b>`;setLast({t:'tune',i:TU.i})}
  const t=T[TU.i],tr0=TREEBY[TU.i],ra=readAs(t[3],t[4]);
  $('t-body').innerHTML=`<div class="panel"><div class="hd" style="gap:6px 12px"><h2 style="margin:0">${esc(t[0])}</h2><span class="fame">${stars(t[6])}</span><span class="badge" title="${esc(tr('difficulty'))}">${esc(tr('diffN',t[8]))} ${dots(t[8])}</span><span class="note">${esc(realKey(t[3],t[4]))}${ra?' · '+esc(tr('readIn')+' '+ra):''}${t[7]==2?' ('+esc(tr('keyEst'))+')':''} · ${esc(t[1])} · ${esc(t[2])}</span></div>
   <div class="tabs" style="margin:12px 0 0"><button data-v="analysis" class="${TU.view=='analysis'?'on':''}">${esc(tr('viewAnalysis'))}</button><button data-v="voices" class="${TU.view=='voices'?'on':''}">${esc(tr('viewVoices'))}</button><button data-v="structure" class="${TU.view=='structure'?'on':''}" ${tr0?'':'disabled'}>${esc(tr('viewStructure'))}</button><button data-v="transcribe" class="${TU.view=='transcribe'?'on':''}">✎ ${esc(tr('viewTranscribe'))}</button><button class="q" data-help="${{analysis:'colors',voices:'voices',structure:'weight',transcribe:'transcribe'}[TU.view]}" aria-label="?">?</button></div>${tr0||TU.view!='structure'?'':`<p class="note" style="margin:6px 0 0">${esc(tr('noTree'))}</p>`}${extHtml(TU.i)}${fbBtns(fbTune(TU.i))}${profileHtml(t)}</div><div id="t-view"></div>`;
  
  $('t-body').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;TU.view=b.dataset.v;TU.sel=-1;stopAll();renderTune()};
  ({analysis:renderAnalysis,voices:renderVoices,structure:renderStructure,transcribe:renderTranscribe}[TU.view]||renderAnalysis)()}
function bkSlot(c){const q=c[3].replace(/^[b#]?[IV]+/,'');if(!c[6]||!c[8]||c[8]=='I')return c[3];const g=c[7].split(' of ')[0];if(c[8]=='II')return'II'+q.replace(/^m7b5$/,'m7(b5)')+'/'+g;if(c[8]=='V')return'V'+q+'/'+g;if(c[8]=='subV')return'subV'+q+'/'+g;return c[3]}
const KMC={I:'#dbe9f7',II:'#e4e1fb',bII:'#ece9e2',bIII:'#f8ead2',III:'#d5f0e6',IV:'#f8e6c7','#IV':'#ece9e2',V:'#f8ddd3',bVI:'#f6dde6',VI:'#f6dde6',bVII:'#ece9e2',VII:'#ece9e2'};
function keyMap(S,bpb,nb,ton,mo){/* key region of each bar: the target of the secondary cadence it belongs to, otherwise the home key */
  const reg=[];for(let b=0;b<nb;b++){const st=b*bpb;let k=S.s.findIndex(c=>c[1]<=st+1e-6&&c[1]+c[2]>st+1e-6);if(k<0)k=S.s.findIndex(c=>c[1]>=st);const c=S.s[k]||[];
    const deg=c[6]&&c[7]?c[7].split(' of ')[0]:'I';const name=c[6]?transKey(c[6],ton,mo):keyLabel(ton,mo);reg.push([deg,name,k])}
  const segs=[];reg.forEach((r,b)=>{const s=segs[segs.length-1];if(s&&s.deg==r[0]&&s.name==r[1])s.n++;else segs.push({deg:r[0],name:r[1],b,n:1,k:r[2]})});return segs}
function renderAnalysis(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01);
  const segs=keyMap(S,bpb,nb,ton,mo);
  $('t-view').innerHTML=`<div class="anlay"><div class="panel anmain"><p class="note" style="margin:0">${esc(tr('keymap'))}</p><div class="keymap">${segs.map(s=>`<button style="flex:${s.n} 1 0;background:${KMC[s.deg]||'#ece9e2'}" data-kb="${s.b}" title="${esc(tr('bars')+' '+(s.b+1)+'–'+(s.b+s.n)+': '+s.name+' ('+s.deg+')')}">${esc(s.deg)}</button>`).join('')}</div>
   <div class="acts" style="margin-bottom:10px"><span class="note">${esc(tr('showUnder'))}</span><a class="linkb" href="#berklee">${esc(tr('guideTitle'))}</a><span class="seg" id="tnota">${[['degrees',tr('nDeg')],['berklee',tr('nBerk')],['target',tr('nTarget')]].map(([k,l])=>`<button data-tn="${k}" class="${TU.nota==k?'on':''}" aria-pressed="${TU.nota==k}">${esc(l)}</button>`).join('')}</span></div>
   <div class="acts" style="margin-bottom:12px"><button id="tp-ton">${esc(tr('tonic'))}</button>${vBtns(k=>`id="tp-${k}"`,TU.bass)}<span class="note">${esc(tr('playHint'))}</span></div>
   <div class="tgrid" id="tgrid"></div><div class="info" id="tinfo">${esc(tr('clickChord'))}</div>
   <div class="legend" style="margin-top:10px"><span><i style="background:var(--ii)"></i>${esc(tr('legII'))}</span><span><i style="background:var(--v)"></i>${esc(tr('legV'))}</span><span><i style="border:1.5px dashed #D85A30"></i>${esc(tr('legVN'))}</span><span><i style="background:var(--bd)"></i>${esc(tr('legBD'))}</span><span><i style="background:var(--o)"></i>${esc(tr('legO'))}</span></div></div>
   <div class="panel anside"><h3 class="c5h">${esc(tr('c5TitleS'))} <button class="q" data-help="circle" aria-label="?">?</button></h3>
   <div class="acts"><label class="note" for="c5r">${esc(tr('bar'))}</label><input type="range" id="c5r" min="1" max="${nb}" step="1" value="1" style="flex:1;min-width:120px"></div>
   <div class="c5grid"><div class="c5side"><div class="c5now" aria-live="polite"><div class="note" id="c5-bar"></div><div class="c5sym" id="c5-sym"></div><div class="c5bk" id="c5-bk"></div><div class="c5key" id="c5-key"></div></div></div><div id="c5" class="c5wrap"></div></div><p class="note" id="c5t" style="margin:6px 0 0"></p></div></div>`;
  const RCL={ii:'f-ii',v:'f-v',vn:'f-v',bd:'f-bo',bl:'f-v',o:'f-i'};
  const setC5=(pos,ci)=>{const r=circleSVG(S,ton,mo,pos);$('c5').innerHTML=r.svg;const b=Math.min(nb,Math.floor(pos/bpb+1e-6)+1);$('c5r').value=b;
    if(ci==null){ci=0;S.s.forEach((c,k)=>{if(c[1]<=pos+1e-6)ci=k})}const c=S.s[ci];
    $('c5-bar').textContent=tr('bar')+' '+(Math.floor(c[1]/bpb+1e-6)+1);$('c5-sym').textContent=transSym(c[0],ton,mo);const bk=$('c5-bk');bk.textContent=bkSlot(c);bk.className='c5bk '+(RCL[c[4]]||'');
    $('c5-key').innerHTML=`${esc(tr('c5InKey'))} <b>${esc(keyNameOf((r.cur.pc+shiftFor(ton,mo)+12)%12,r.cur.mode)+' '+ML(r.cur.mode))}</b>${c[6]?`<br><span class="f-i">${esc(tr('c5Toward'))} ${esc(transKey(c[6],ton,mo))}${c[8]?' ('+esc(c[8])+')':''}</span>`:''}`;
    $('c5t').innerHTML=r.last?`${esc(tr('lastCad'))}: ${esc(r.last.lab)}${r.last.res?'':' ('+esc(tr('out').evitata)+')'}`:''};
  let html='',prevSec=null;
  for(let b=0;b<nb;b++){const st=b*bpb,en=st+bpb;const idx=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    let sec='';if(idx.length&&S.s[idx[0]][12]!==prevSec&&S.s[idx[0]][1]<st+1e-6){sec=S.s[idx[0]][12];prevSec=sec}
    html+=`<div class="tb" data-bar="${b}"><span class="bn">${b+1}</span>${sec?`<span class="sec">${esc(sec)}</span>`:''}`+(idx.length?idx.map(i=>{const c=S.s[i];
      const l2=TU.nota!='target'?'':c[6]?`<div class="l2"><div class="k">${c[9]?esc(transKey(c[6],ton,mo)+' ('+transRel(c[7],ton,mo)+')'):''}</div><div class="d">${esc(c[8])}${(c[8]=='V'||c[8]=='subV')&&!c[10]?` <span class="note" style="font:400 10px Inter">${esc(tr('out').evitata)}</span>`:''}</div></div>`:'';
      return `<div class="tc" data-s="${i}"><div class="tch r-${c[5]&&c[4]=='o'?'mi':c[4]}" title="${esc(tr('role')[c[5]&&c[4]=='o'?'mi':c[4]])}"><div class="s">${esc(transSym(c[0],ton,mo))}</div>${TU.nota=='target'?'':`<div class="n tn-${TU.nota}">${esc(TU.nota=='berklee'?bkSlot(c):c[3])}${c[5]?' · '+esc(fromMode(c[5])):''}</div>`}</div>${l2}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('tgrid').innerHTML=html;
  const elOf=i=>$('tgrid').querySelector(`.tc[data-s="${i}"] .tch`);
  const seqFrom=k=>S.s.slice(k).map((c,j)=>({notes:c[11],beats:Math.min(c[2],8),el:elOf(k+j),on:()=>{if($('c5'))setC5(c[1],k+j)}}));
  const start=()=>TU.sel>=0?TU.sel:0,barOf=i=>Math.floor(S.s[i][1]/bpb+1e-6)+1;
  /* the player at the bottom plays the tune from the selected chord */
  const ctx=()=>setCtx({label:t[0]+' · '+tr('fromBar',barOf(start())),replay:()=>play(seqFrom(start()),TU.bass,t[0]),tonic:()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic')),roots:()=>$('tp-bass').click(),arp:()=>$('tp-arp').click()});
  $('tnota').onclick=e=>{const b=e.target.closest('[data-tn]');if(!b)return;TU.nota=b.dataset.tn;store.set('jc-tnota',TU.nota);const sel=TU.sel;renderAnalysis();if(sel>=0)selectSlot(sel,false)};
  $('t-view').querySelector('.keymap').onclick=e=>{const b=e.target.closest('[data-kb]');if(!b)return;const bar=$('tgrid').querySelector(`.tb[data-bar="${b.dataset.kb}"]`);bar&&bar.scrollIntoView({block:'center',behavior:'smooth'});const tc=bar&&bar.querySelector('.tc');if(tc)selectSlot(+tc.dataset.s,true)};
  $('tgrid').onclick=e=>{const c=e.target.closest('.tc');if(!c)return;selectSlot(+c.dataset.s,true)};
  function selectSlot(i,sound){TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));const el=elOf(i);if(el)el.classList.add('sel');const c=S.s[i];
    $('tinfo').innerHTML=`<b>${esc(transSym(c[0],ton,mo))}</b> · ${esc(tr('bar'))} ${barOf(i)} · ${esc(tr('degreeIn',keyLabel(ton,mo)))}: <b>${esc(c[3])}</b> · Berklee: <b>${esc(bkSlot(c))}</b><br>${esc(tr('role')[c[4]])}${c[5]?' · '+esc(tr('borrowedFrom',c[5]+' · '+fromMode(c[5]))):''}<br>`+(c[6]?tr('secCad',esc(transKey(c[6],ton,mo)),esc(transRel(c[7],ton,mo)),esc(c[8]),(c[8]=='V'||c[8]=='subV')&&!c[10]):esc(tr('noSec')));
    setC5(c[1],i);ctx();if(sound){stopAll();chord(c[11],audio().currentTime+.02,1.6,TU.bass)}}
  $('c5r').oninput=e=>{stopAll();const b=+e.target.value;let k=S.s.findIndex(c=>c[1]>=(b-1)*bpb-1e-6);if(k<0)k=S.s.length-1;selectSlot(k,false)};
  $('tp-ton').onclick=()=>play(tonicSeq(ton,mo,null),TU.bass,t[0]+' — '+tr('tonic'));
  ['bass','arp'].forEach(k=>$('tp-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
  let k0=TU.sel>=0?TU.sel:0;if(TU.bar){const k=S.s.findIndex(c=>Math.floor(c[1]/bpb)+1>=TU.bar);if(k>=0){k0=k;setTimeout(()=>{const el=elOf(k);el&&el.scrollIntoView({block:'center',behavior:'smooth'})},50)}TU.bar=0}
  selectSlot(k0,false)}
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
  ['bass','arp'].forEach(k=>$('ts-'+k).onclick=e=>{TU.bass=nextV(TU.bass,k);showV(e.currentTarget.closest('.acts'),TU.bass)});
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
function circleSVG(S,ton,mo,pos){const cx=280,cy=280,R1=208,R2=138,NR=22,home={pc:ton,mode:mo},sh=shiftFor(ton,mo),ev=keyEvents(S,ton,mo).filter(e=>e.t<=pos+1e-6);
  const dk=k=>({pc:(k.pc+sh+12)%12,mode:k.mode});/* displayed key (movable do) */
  const name=k=>{const d=dk(k);return k.mode=='m'?KMIN[d.pc]+'m':KMAJ[d.pc]};
  const P=k=>circlePos(dk(k),R1,R2,cx,cy);
  /* walk the events: current key, visited keys, evaded targets, arrows */
  let cur=home;const visited=new Map([[home.pc+home.mode,{k:home,lab:''}]]),evaded=new Map(),arrows=[];
  ev.forEach((e,n)=>{if(e.res){if(!sameKey(cur,e.key))arrows.push({from:cur,to:e.key,dash:false,n});cur=e.key;visited.set(e.key.pc+e.key.mode,{k:e.key,lab:e.lab})}
    else{const nxt=ev[n+1];const dest=nxt&&nxt.res&&Math.abs(nxt.t-e.ta)<1e-6?nxt.key:null;if(!visited.has(e.key.pc+e.key.mode)||!sameKey(cur,e.key))evaded.set(e.key.pc+e.key.mode,{k:e.key,lab:e.lab});if(!sameKey(cur,e.key))arrows.push({from:cur,to:e.key,dash:true,dest,n})}});
  let h=`<svg viewBox="0 0 560 560" class="c5" role="img" aria-label="circle of fifths"><defs><marker id="c5a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="#D85A30"/></marker></defs>
   <circle cx="${cx}" cy="${cy}" r="${R1}" class="c5ring"/><circle cx="${cx}" cy="${cy}" r="${R2}" class="c5ring"/>`;
  const total=arrows.length;
  arrows.forEach((a,k)=>{const age=total-1-k,op=Math.max(.1,Math.pow(.72,age));const[x1,y1]=P(a.from),[x2,y2]=P(a.to);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
    const sx=x1+ux*(NR+3),sy=y1+uy*(NR+3);const mx=(x1+x2)/2,my=(y1+y2)/2,qx=mx+(cx-mx)*.25,qy=my+(cy-my)*.25;
    if(!a.dash){const ex=x2-ux*(NR+5),ey=y2-uy*(NR+5);h+=`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" class="c5arr" style="opacity:${op.toFixed(2)}" marker-end="url(#c5a)"/>`}
    else{const px=x1+dx*.72,py=y1+dy*.72;h+=`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}" class="c5arr dash" style="opacity:${op.toFixed(2)}"/>`;
      if(a.dest){const[x3,y3]=P(a.dest),d2=Math.hypot(x3-px,y3-py)||1;h+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)}L${(x3-(x3-px)/d2*(NR+5)).toFixed(1)} ${(y3-(y3-py)/d2*(NR+5)).toFixed(1)}" class="c5arr" style="opacity:${op.toFixed(2)}" marker-end="url(#c5a)"/>`}}});
  for(let i=0;i<12;i++)for(const mode of['M','m']){const pcD=mode=='M'?(i*7)%12:((i*7)%12+9)%12;const k={pc:(pcD-sh+12)%12,mode},[x,y,a]=P(k),id=k.pc+k.mode;
    const isCur=sameKey(k,cur),isHome=sameKey(k,home),vis=visited.get(id),evd=evaded.get(id);
    h+=`<g class="c5k${isCur?' cur':vis?' vis':''}${evd&&!vis?' ev':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR}"/>${isHome?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+5}" class="home"/>`:''}${evd&&!vis?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${NR+6}" class="evr"/>`:''}<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}">${esc(name(k))}</text></g>`;
    const lab=(vis&&vis.lab)||(evd&&!vis&&evd.lab);if(lab){const r=mode=='M'?R1+NR+24:R2-NR-24;const lx=cx+r*Math.cos(a),ly=cy+r*Math.sin(a);h+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" class="c5lab${evd&&!vis?' ev':''}">${esc(lab)}</text>`}}
  h+=`<text x="${cx}" y="${cy-4}" class="c5c">${esc(name(cur))}</text><text x="${cx}" y="${cy+16}" class="c5c2">${esc(cur.mode=='m'?tr('minor'):tr('major'))}</text></svg>`;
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
  const b=40+((p.pc-40)%12+12)%12;let prev=54;return[b,...ivs.map(x=>{const pc=(p.pc+x)%12;const n=prev+1+((pc-prev-1)%12+12)%12;prev=n;return n})]}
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
    return `<div class="orow"><span class="cl">${esc(catName(c))}<small>${esc(catInC(c))}</small></span><span class="ob">${keys.filter(k=>cnt[k]).map(k=>`<button style="width:${(cnt[k]/n*100).toFixed(2)}%;background:${OUTCOL[k]}" data-cat="${esc(c.id)}" data-of="${esc(k)}" title="${esc(tr('out')[k]+': '+Math.round(cnt[k]/n*100)+'% ('+cnt[k]+')')}"></button>`).join('')}</span><span class="cn">${fmt(n)}</span></div>`}).join('')}
function composerHtml(){const by={};T.forEach((t,i)=>{(by[t[1]]=by[t[1]]||[]).push(i)});const minN=T.length>200?8:1,list=Object.keys(by).filter(k=>by[k].length>=minN).sort((a,b)=>by[b].length-by[a].length);if(!list.length)return'';if(!list.includes(ST.comp))ST.comp=list[0];
  const ids=by[ST.comp],c=CRIT(),avg=k=>ids.reduce((a,i)=>a+T[i][10][k],0)/ids.length,all=k=>T.reduce((a,t)=>a+t[10][k],0)/T.length,lvl=ids.reduce((a,i)=>a+T[i][8],0)/ids.length;
  const ci=new Set(ids);const catCnt={},allCnt={};R.forEach(r=>{const k=catOf(r);if(!k)return;allCnt[k]=(allCnt[k]||0)+1;if(ci.has(r.t))catCnt[k]=(catCnt[k]||0)+1});
  const nC=Object.values(catCnt).reduce((a,b)=>a+b,0)||1,nA=R.length;const typ=Object.keys(catCnt).filter(k=>catCnt[k]>=3&&CATBY[k]).map(k=>[k,(catCnt[k]/nC)/((allCnt[k]||1)/nA)]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<div class="acts"><label class="note" for="st-comp">${esc(tr('composer'))}</label><select id="st-comp" style="width:auto">${list.map(k=>`<option value="${esc(k)}"${k==ST.comp?' selected':''}>${esc(k)} (${by[k].length})</option>`).join('')}</select><span class="badge">${esc(tr('avgDiff'))} ${lvl.toFixed(1)}/5</span></div>
   <table class="ctab">${c.map((l,k)=>{const a=avg(k),b=all(k);return `<tr><td>${esc(l)}</td><td><span class="pbar"><i style="width:${(a/9*100).toFixed(0)}%"></i><b style="left:${(b/9*100).toFixed(0)}%"></b></span></td><td class="note">${a>b+1?esc(tr('more')):a<b-1?esc(tr('less')):''}</td></tr>`}).join('')}</table><p class="note">${esc(tr('compNote'))}</p>
   ${typ.length?`<h4>${esc(tr('typCad'))}</h4><div class="chips">${typ.map(([k,x])=>`<button class="chip" data-gocat="${esc(k)}">${esc(catName(CATBY[k]))} <span class="note">×${x.toFixed(1)}</span></button>`).join('')}</div>`:''}
   <h4>${esc(tr('pTunes'))}</h4><div class="chips">${ids.sort((a,b)=>T[b][6]-T[a][6]).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])} <span class="note">${T[i][8]}/5</span></button>`).join('')}</div>`}
async function renderStats(){$('s-body').innerHTML=`<p class="note">${esc(tr('loading'))}</p>`;await loadSongs();buildCats();
  const M=buildMods();
  $('s-body').innerHTML=`<p class="hint">${esc(tr('stIntro'))}</p>
   <section class="panel gsec"><h3>${esc(tr('st1T'))}</h3><p>${esc(tr('st1P'))}</p><div class="acts"><label class="note" for="st-top">${esc(tr('st1Top'))}</label><select id="st-top" style="width:auto">${[15,30,60].map(n=>`<option${n==(ST.top||30)?' selected':''}>${n}</option>`).join('')}</select></div><div class="c5wrap" id="st-map">${modMapSVG(ST.top||30)}</div><div id="st-edge" class="info">${esc(tr('st1Click'))}</div>
    <table class="ctab" style="margin-top:10px">${M.edges.slice(0,10).map(e=>`<tr><td>${esc(relName(e.a))} → ${esc(relName(e.b))}</td><td>${fmt(e.tunes.length)} ${esc(tr('tunesWord'))}</td></tr>`).join('')}</table></section>
   <section class="panel gsec"><h3>${esc(tr('st2T'))}</h3><p>${esc(tr('st2P'))}</p><div class="clegend"><span><i class="r"></i>${esc(tr('legRes'))}</span><span><i class="u"></i>${esc(tr('legUnres'))}</span><span class="note">${esc(tr('legLen'))}</span></div><div class="clist">${catChart(CATS.filter(c=>c.tunes>=(T.length>200?20:1)).sort((a,b)=>b.tunes-a.tunes),null,'data-gocat')}</div></section>
   <section class="panel gsec"><h3>${esc(tr('st3T'))}</h3><p>${esc(tr('st3P'))}</p><div id="st-out">${outcomesHtml()}</div></section>
   <section class="panel gsec"><h3>${esc(tr('st4T'))}</h3><p>${esc(tr('st4P'))}</p><div id="st-comp-b">${composerHtml()}</div></section>`;
  const showEdge=id=>{ST.edge=id;$('st-map').innerHTML=modMapSVG(ST.top||30);const e=M.edges.find(x=>x.a.pc+x.a.mode+'>'+x.b.pc+x.b.mode==id);if(!e)return;
    $('st-edge').innerHTML=`<b>${esc(relName(e.a))} → ${esc(relName(e.b))}</b> · ${fmt(e.tunes.length)} ${esc(tr('tunesWord'))}<div class="chips" style="margin-top:6px">${e.tunes.slice().sort((a,b)=>T[b][6]-T[a][6]).slice(0,24).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])}</button>`).join('')}</div>`};
  $('s-body').onclick=e=>{const ed=e.target.closest('[data-edge]');if(ed){showEdge(ed.dataset.edge);return}const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open);return}
    const g=e.target.closest('[data-gocat]');if(g){goCat(g.dataset.gocat);return}const oc=e.target.closest('[data-of][data-cat]');if(oc){goCat(oc.dataset.cat,oc.dataset.of)}};
  $('s-body').onchange=e=>{if(e.target.id=='st-top'){ST.top=+e.target.value;$('st-map').innerHTML=modMapSVG(ST.top)}else if(e.target.id=='st-comp'){ST.comp=e.target.value;store.set('jc-comp',ST.comp);$('st-comp-b').innerHTML=composerHtml()}}}
function goCat(id,of){location.hash='cadences';setTimeout(()=>{if(!eAnth)initExpert();$('e-tab-a').click();eAnth.open(id,of)},50)}

/* ================= refresh, routing, start ================= */
function refreshAll(){if(!R.length)return;applyStatic();renderPlayer();renderLearn();if(lQuiz)lQuiz.refresh();if(eAnth){eAnth.refresh();update();eQuiz.refresh()}if(!$('v-guide').hidden)renderGuide();if(!$('v-stats').hidden)renderStats();if(!$('v-tunes').hidden){if(TU.i>=0&&SONGS)renderTune();else renderLib()}}
const VIEWS=['home','learn','cad','tunes','guide','stats'],ALIAS={statistics:'stats',berklee:'guide',beginner:'learn',intermediate:'learn',expert:'cad',quiz:'cad',cadences:'cad',tune:'tunes'};
function renderHome(){let L=null;try{L=JSON.parse(store.get('jc-last','null'))}catch(e){}let h='';
  if(L&&L.t=='lesson'&&COURSE[L.L]){const ls=lessonsOf(L.L);const id=(ls[L.les]||ls[0]||[])[0];if(id)h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(LV()[L.L])} · ${esc(lessonTxt(id)[0])}</b></span><button class="main" data-cont="learn">${esc(tr('continueB'))}</button></div>`}
  else if(L&&L.t=='tune'&&T[L.i])h=`<div class="contc"><span>${esc(tr('contTitle'))} <b>${esc(T[L.i][0])}</b></span><button class="main" data-cont="tune-${L.i}">${esc(tr('continueB'))}</button></div>`;
  $('h-cont').innerHTML=h;$('h-cont').onclick=e=>{const b=e.target.closest('[data-cont]');if(b)location.hash=b.dataset.cont}}
function route(){if(!R.length)return;let h=location.hash.slice(1);h=ALIAS[h]||h;let v=VIEWS.includes(h)?h:'home';const m=h.match(/^tune-(\d+)$/);
  if(m){v='tunes';if(+m[1]!==TU.i){TU.i=+m[1];TU.sel=-1}}else if(v=='tunes')TU.i=-1;
  stopAll();VIEWS.forEach(x=>{$('v-'+x).hidden=x!=v;if(!['home','guide','stats'].includes(x))$('nav-'+x).classList.toggle('on',x==v)});setCtx({});
  if(v=='home')renderHome();if(v=='guide')renderGuide();if(v=='stats')renderStats();if(v=='cad'){if(!eAnth)initExpert();else if(!$('e-a').hidden)eAnth.show()}if(v=='tunes')renderTune();if(v=='learn')renderLearn();window.scrollTo({top:0})}
['learn','cad','tunes'].forEach(x=>$('nav-'+x).onclick=()=>{location.hash=x=='cad'?'cadences':x});
$('t-crumb').onclick=e=>{const rp=e.target.closest('[data-rep]');if(rp){TL.rep=rp.dataset.rep;TL.lv=0;location.hash='tunes';return}const b=e.target.closest('[data-cr]');if(!b)return;if(+b.dataset.cr)TL.rep=REP(TU.i)!='jazz'&&!NF(TU.i)?REP(TU.i):TL.rep;TL.lv=+b.dataset.cr;location.hash='tunes'};
function setLast(o){store.set('jc-last',JSON.stringify(o))}
window.addEventListener('hashchange',route);
applyStatic();renderPlayer();
Promise.all([getData('tunes'),getData('cadenze')]).then(([t,r])=>{T=t;R=r;$('loading').hidden=true;initLearn();initLib();route();if(store.get('jc-tour','0')!='1')tour(0)})
 .catch(e=>{console.error(e);$('loading').textContent='Could not load the catalogue. Reload the page.'});
}
