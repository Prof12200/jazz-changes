/* Jazz Changes — app logic. Data: tunes.json, cadenze.json (always); songs.json, trees.json (loaded for "whole tune"). */
{
const DEG=['I','bII','II','bIII','III','IV','#IV','V','bVI','VI','bVII','VII'];
const SH=['II-V-I','V-I','II-V','V','subV-I','II-subV-I','viio7-I'];
const SHN={'II-V-I':'II–V–I','V-I':'V–I','II-V':'II–V','V':'V only','subV-I':'subV–I','II-subV-I':'II–subV–I','viio7-I':'viio7–I'};
const OUT=['risolta','evitata','inganno V→VI','inganno V→bVI','vamp','catena II–V','turnaround'];
const OUTL={'risolta':'resolved','evitata':'evaded','inganno V→VI':'deceptive V→VI','inganno V→bVI':'deceptive V→bVI','vamp':'vamp','catena II–V':'II–V chain','turnaround':'turnaround','prestito':'borrowed from minor'};
const ol=o=>OUTL[o]||o;
const XS=['nessuna','b9','#9','b13','#11','#5','alt','9 / 13'],XSL=['none','b9','#9','b13','#11','#5','alt','9 / 13'];
const STY={'Swing':['Medium Swing','Up Tempo Swing','Medium Up Swing','Slow Swing','Medium Slow'],'Ballad':['Ballad'],'Latin / bossa':['Bossa Nova','Latin','Samba','Afro'],'Waltz':['Waltz'],'Even 8ths / funk':['Even 8ths','Funk','Rock Pop']};
const SP={0:['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],9:['A','Bb','B','C','C#','D','D#','E','F','F#','G','G#']};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const ROLE={ii:'Preparation: the II of a II–V',v:'Dominant that resolves',vn:'Dominant that does not resolve (evaded, deceptive or turnaround)',bd:'Backdoor dominant (bVII7 → I)',bl:'Blues colour chord (I7 / IV7 of the blues)',o:'Arrival or other chord'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const fmt=n=>n.toLocaleString('en-US');
const $=id=>document.getElementById(id);
let T=[],R=[],SONGS=null,TREEBY=null,transpose=false,SHOWDEG=false;try{SHOWDEG=localStorage.getItem('jc-deg')=='1'}catch(e){}
/* data: embedded (demo, window.JC_DATA) or loaded from the site's json files */
const getData=n=>window.JC_DATA?Promise.resolve(window.JC_DATA[n]):fetch(n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()});

/* ---------- keys and transposition ---------- */
function pcOf(n){let p=PC[n[0]];for(const a of n.slice(1))p+=a=='#'?1:a=='b'?-1:0;return(p+12)%12}
const tgtOf=m=>m=='m'?9:0;
function shiftFor(tonic,mode){if(!transpose)return 0;let s=(tgtOf(mode)-tonic+12)%12;return s>6?s-12:s}
const pretty=s=>s.replace(/0(7?)$/,(m,a)=>'o'+a).replace(/0(7?)\//,(m,a)=>'o'+a+'/');
function spellT(pc,tonic,mode){const tg=tgtOf(mode),sh=shiftFor(tonic,mode);return SP[tg][((pc+sh-tg)%12+12)%12]}
function transSym(s,tonic,mode){s=pretty(s);if(!transpose)return s;const f=n=>spellT(pcOf(n),tonic,mode);return s.replace(/^([A-G][b#]?)/,m=>f(m)).replace(/\/([A-G][b#]?)$/,(x,m)=>'/'+f(m))}
const KMAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],KMIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
function realKey(tonic,mode){return(mode=='m'?KMIN[tonic]:KMAJ[tonic])+(mode=='m'?' minor':' major')}
function keyLabel(tonic,mode){const t=transpose?tgtOf(mode):tonic;return(mode=='m'?SP[9][(t-9+12)%12]:SP[0][t])+(mode=='m'?' minor':' major')}
function transKey(k,tonic,mode){if(!k||!transpose)return k;const[n,...r]=k.split(' ');return spellT(pcOf(n),tonic,mode)+' '+r.join(' ').replace('Major','major')}
function transRel(rel,tonic,mode){if(!rel||!transpose)return rel;return rel.replace(/of ([A-G][b#]?)$/,(x,n)=>'of '+spellT(pcOf(n),tonic,mode))}
const tonicOf=r=>T[r.t][3],modeOf=r=>T[r.t][4],shiftOf=r=>shiftFor(tonicOf(r),modeOf(r)),sym=(r,s)=>transSym(s,tonicOf(r),modeOf(r));
const keyName=r=>keyLabel(tonicOf(r),modeOf(r));

/* ---------- audio ---------- */
let ac,master,live=[],timers=[];
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.9;master.connect(c);c.connect(ac.destination)}if(ac.state=='suspended')ac.resume();return ac}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const CLEF='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" style="vertical-align:-3px;margin-right:4px"><path d="M3.5 8a4.2 4.2 0 1 1 8.4-.3c0 4.8-3.9 8.4-8.6 10.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="5" cy="8.1" r="2" fill="currentColor"/><circle cx="15.6" cy="5.6" r="1.25" fill="currentColor"/><circle cx="15.6" cy="10.2" r="1.25" fill="currentColor"/></svg>';
const rootsBtn=(attr,on)=>`<button class="rootsb${on?' on':''}" ${attr} aria-pressed="${!!on}" title="Roots only: hear just the bass movement">${CLEF}Roots</button>`;
function chord(notes,t0,dur,bass){if(bass)notes=[notes[0],notes[0]+12];const a=audio(),rel=Math.min(dur,2.2)+.6;notes.forEach((m,i)=>{const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(i?2600:900,t0);f.frequency.exponentialRampToValueAtTime(i?900:400,t0+rel);const amp=i?.13:.22;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(amp,t0+.012);g.gain.exponentialRampToValueAtTime(amp*.35,t0+.35);g.gain.exponentialRampToValueAtTime(.0001,t0+rel);[['triangle',0],['sine',4]].forEach(([w,d])=>{const o=a.createOscillator();o.type=w;o.frequency.value=mtof(m);o.detune.value=d;o.connect(f);o.start(t0);o.stop(t0+rel+.05);live.push(o)});f.connect(g);g.connect(master)})}
function stopAll(){live.forEach(o=>{try{o.stop()}catch(e){}});live=[];timers.forEach(clearTimeout);timers=[];document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));hideTonic()}
const spb=()=>60/Number($('bpm').value);
function tonicVoicing(tonic,mode,sh){const t=(tonic+sh+12)%12,iv=mode=='m'?[3,7,10,14]:[4,7,11,14];const bass=40+((t-40)%12+12)%12;let prev=54;return[bass,...iv.map(x=>{const pc=(t+x)%12;const n=prev+1+((pc-prev-1)%12+12)%12;prev=n;return n})]}
/* seq items: {notes,beats,el?,tonic?:{tonic,mode,box}} */
function play(seq,bass){stopAll();const a=audio(),s=spb();let t=a.currentTime+.08,acc=0;const t0=t;
  seq.forEach(it=>{const du=it.beats*s;chord(it.notes,t+acc,du,bass);const st=acc;
    timers.push(setTimeout(()=>{document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));if(it.el)it.el.classList.add('now');if(it.tonic)showTonic(it.tonic);else hideTonic()},(st+.08)*1000));
    timers.push(setTimeout(()=>{if(it.el)it.el.classList.remove('now');if(it.tonic)hideTonic()},(st+du+.05)*1000));
    acc+=du+(it.tonic?s*0.6:0)})}
const readAs=(t,m)=>transpose&&keyLabel(t,m)!=realKey(t,m)?keyLabel(t,m):'';
function showTonic(o){const ra=readAs(o.tonic,o.mode);const k=realKey(o.tonic,o.mode)+(ra?' (read as '+ra+')':'');const tt=$('toast');tt.innerHTML=`<b>♪ Reference: tonic of ${esc(k)}</b><span>This is only the starting point — it is not part of the cadence.</span>`;tt.hidden=false;
  if(o.box){o.box.querySelectorAll('.reftone').forEach(e=>e.remove());const d=document.createElement('div');d.className='reftone';d.innerHTML=`<b>Tonic · ${esc(k)}</b><span>reference only — the cadence comes next</span>`;o.box.appendChild(d)}}
function hideTonic(){$('toast').hidden=true;document.querySelectorAll('.reftone').forEach(e=>e.remove())}
const tonicItem=(tonic,mode,box)=>({notes:tonicVoicing(tonic,mode,0),beats:4,tonic:{tonic,mode,box}});

/* ---------- help ---------- */
const HELP={
about:['About Jazz Changes',`<p>Jazz Changes is an ear-training and harmony tool built on the chord changes of 1,382 jazz standards. It finds the cadences in each tune, labels their function, and lets you hear them in context.</p>
<h4>How it works</h4>
<ol>
<li><b>Data.</b> Chord changes come from the iReal Pro community playlists (via the JazzStandards JSON conversion). When a tune has no key in the data, the key is taken from the Jazz Harmony Treebank (199 tunes) or estimated from the cadences (34 tunes, marked “key estimated”).</li>
<li><b>Representation.</b> Each chord is stored as in the Hooktheory dataset — root as a pitch class, stacked intervals, inversion, onset and duration in beats, key as tonic plus scale — extended for jazz with a <i>base quality</i> (maj7, m7, 7, m7b5, dim7, sus…) kept apart from the <i>tensions</i> (b9, #11, b13, alt…), the written bass and the section of the form.</li>
<li><b>Analysis rules.</b> II–V and II–V–I; primary and secondary dominants; tritone substitutes (subV7 = bII7); backdoor (IVm7 – bVII7 – I); diminished chords as rootless dominants (C#o7 = A7b9); bVI → V; plagal cadences and the blues IV7; the 12-bar blues form; deceptive cadences (V → VI, V → bVI); evaded cadences; vamps; chains of parallel II–Vs; turnarounds; modal interchange from the parallel minor.</li>
<li><b>Two levels.</b> Every chord has a degree in the tune's key and a function in the key the cadence is heading to, written in Berklee secondary-dominant notation (IIm7(b5)/III – V7/III). “Movable do” rewrites the symbols as if the tune were in C major or A minor, without changing the sound.</li>
<li><b>Validation.</b> The rules were checked against the 150 expert analyses of the Jazz Harmony Treebank: about 90% of the relations found are confirmed by the trees.</li>
<li><b>Structure.</b> The trees follow Rohrmeier's generative syntax of jazz harmony, where every chord <i>prepares</i> or <i>prolongs</i> another. From them come the weight of each chord (distance to the final tonic, number of chords that prepare it), the progressive reduction and the chains of goals. Whether listeners actually hear these functional relations was tested perceptually by Cecchetti et al. (2023).</li>
<li><b>Popularity.</b> ★★★★★ and ★★★★ come from the number of recordings in the Tom Lord jazz discography, plus a curated list; ★★★ to ★ are estimated from the composer.</li>
<li><b>Sound.</b> Chords are synthesised in the browser with simple voice-led voicings (bass plus 3rd, 7th and tensions); “Roots” plays only the bass line.</li>
</ol>
<h4>Limits</h4>
<p>The analysis is automatic and meant as a starting point for discussion. Some keys are estimated; the expert trees use simplified chord symbols; melodies are not included.</p>
<h4>References</h4>
<ul class="refs">
<li>Harasim, D., Finkensiep, C., Ericson, P., O'Donnell, T. J., &amp; Rohrmeier, M. (2020). The Jazz Harmony Treebank. <i>Proceedings of the 21st International Society for Music Information Retrieval Conference (ISMIR)</i>, 207–215. <a href="https://doi.org/10.5281/zenodo.4245406" target="_blank" rel="noopener">doi:10.5281/zenodo.4245406</a></li>
<li>Rohrmeier, M. (2020). The syntax of jazz harmony: Diatonic tonality, phrase structure, and form. <i>Music Theory and Analysis</i>, 7(1), 1–62. <a href="https://doi.org/10.11116/MTA.7.1.1" target="_blank" rel="noopener">doi:10.11116/MTA.7.1.1</a></li>
<li>Cecchetti, G., Herff, S. A., Finkensiep, C., Harasim, D., &amp; Rohrmeier, M. A. (2023). Hearing functional harmony in jazz: A perceptual study of music-theoretical accounts of extended tonality. <i>Musicae Scientiae</i>, 27(3). <a href="https://doi.org/10.1177/10298649221122245" target="_blank" rel="noopener">doi:10.1177/10298649221122245</a></li>
<li>Rohrmeier, M. (2011). Towards a generative syntax of tonal harmony. <i>Journal of Mathematics and Music</i>. <a href="https://doi.org/10.1080/17459737.2011.573676" target="_blank" rel="noopener">doi:10.1080/17459737.2011.573676</a></li>
<li>Shanahan, D., Broze, Y., &amp; Rodgers, R. (2012). A diachronic analysis of harmonic schemata in jazz. <i>Proceedings of the 12th International Conference on Music Perception and Cognition and the 8th Triennial Conference of ESCOM</i>, 909–917.</li>
<li>Mulholland, J., &amp; Hojnacki, T. (2013). <i>The Berklee Book of Jazz Harmony</i>. Berklee Press.</li>
<li>Levine, M. (1995). <i>The Jazz Theory Book</i>. Sher Music.</li>
<li>Lerdahl, F., &amp; Jackendoff, R. (1983). <i>A Generative Theory of Tonal Music</i>. MIT Press.</li>
</ul>
<h4>Data and tools</h4>
<ul class="refs">
<li><a href="https://www.irealpro.com/main-playlists" target="_blank" rel="noopener">iReal Pro playlists</a> — source of the chord changes; the iReal Pro corpus on <a href="https://zenodo.org/record/3546040" target="_blank" rel="noopener">Zenodo</a> (Shanahan et al.)</li>
<li><a href="https://github.com/DCMLab/JazzHarmonyTreebank" target="_blank" rel="noopener">Jazz Harmony Treebank</a> (DCML, EPFL) — expert trees, licence CC BY-NC-SA 4.0</li>
<li><a href="https://www.hooktheory.com" target="_blank" rel="noopener">Hooktheory</a> — model for the chord representation</li>
<li><a href="https://umsl.edu/~owsleydc/tune_rank.htm" target="_blank" rel="noopener">Frequency of tunes recorded in jazz</a> (data from the Tom Lord discography, University of Missouri–St. Louis) — popularity scores</li>
<li><a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API" target="_blank" rel="noopener">Web Audio API</a> — sound; fonts <a href="https://fonts.google.com/specimen/Source+Serif+4" target="_blank" rel="noopener">Source Serif 4</a> and <a href="https://fonts.google.com/specimen/Inter" target="_blank" rel="noopener">Inter</a></li>
<li>Analysis scripts in Python; site hosted on <a href="https://pages.github.com" target="_blank" rel="noopener">GitHub Pages</a>; developed with the help of Claude (Anthropic).</li>
</ul>
<p class="note">For educational, non-commercial use.</p>`],
levels:['Three levels',`<p><b>Beginner</b>: a handful of the most common cadences, examples from famous tunes only, and a quiz with few choices.</p><p><b>Intermediate</b>: the example anthology (pick any formula, such as #IVm7b5 → VII7) and a quiz on target degrees you choose.</p><p><b>Expert</b>: the whole catalogue with every filter (shape, outcome, tensions, modal interchange, style, popularity), the anthology and a quiz built from your filters.</p><p>The black button <b>♪ Explore a whole tune</b> is always there: it shows a tune's complete changes, bar by bar.</p>`],
beginner:['How to start',`<ol><li>Click a card (start with <b>II–V–I to the tonic</b>).</li><li>In each example press <b>Tonic</b> to hear the home key, then <b>Cadence</b>. Or press <b>Tonic + cadence</b>.</li><li>When the blue “Reference: tonic” sign appears, you are only hearing the starting point.</li><li>Under each chord: the grey line is its degree in the tune's key; the red label is its role in the cadence (II, V, I).</li><li>Then try the quick quiz.</li></ol><p>Tip: turn on <b>Transpose to C / A minor</b> to hear everything in the same key (movable do).</p>`],
quiz:['How the quiz works',`<p>You first hear the <b>tonic</b> of the tune (a blue sign tells you it is only the reference), then the cadence.</p><ul><li><b>Replay tonic</b>: hear the reference again.</li><li><b>Replay II–V only</b>: the II and the V without the resolution. Useful with evaded cadences: you focus on the II–V and guess where it <i>wants</i> to go.</li><li><b>Replay all</b>: tonic and cadence again.</li></ul><p>Choose an answer, then press <b>Check</b>. The answer shows the tune, the bars and the chords, which you can replay.</p>`],
notation:['Reading degrees',`<p>Every chord has two labels.</p><p><b>1. Grey: the degree in the tune's key.</b> In Bb major, Em7b5 is <b>#IVm7b5</b> and A7 is <b>VII7</b>.</p><p><b>2. Red: the function in the key the cadence is heading to.</b> Em7b5 – A7 – Dm7 is a <b>II – V – I</b> in D minor, the <b>III</b> of Bb.</p><p>“Target key” in the filters is that second key, named by its degree in the tune's key: “II–V to the III” means a II–V that goes to the III.</p>`],
outcomes:['Outcomes of a cadence',`<ul><li><b>Resolved</b>: the V goes where it points (A7 → Dm).</li><li><b>Evaded</b>: the V goes somewhere else (A7 → Cm7).</li><li><b>Deceptive V→VI / V→bVI</b>: the V lands on the VI or bVI of its key (G7 → Am, G7 → Ab).</li><li><b>Vamp</b>: the V goes back to its II (Bbm7 – Eb7 – Bbm7): a prolongation, not a cadence.</li><li><b>II–V chain</b>: parallel II–Vs a step or half-step apart (Em7 A7 | Ebm7 Ab7 | Dm7).</li><li><b>Turnaround</b>: at the end of the form, leading back to the top.</li></ul>`],
filters:['Filters',`<p>Filters combine: within one group you can pick several values (any of them), across groups all must match. The quiz in the Expert level uses exactly these filters.</p><p>“Quick examples” set a ready-made combination. “Clear filters” starts again.</p>`],
fame:['How well known a tune is',`<p>★★★★★: more than 700 recordings in the Tom Lord jazz discography. ★★★★: the rest of the 200 most recorded tunes, plus a curated list of current-repertoire standards. ★★★ to ★: estimated from the composer (Songbook and bebop/hard-bop composers ★★★, modern repertoire ★★, others ★).</p>`],
sound:['Roots only',`<p>The <b>Roots</b> button (bass clef) next to each example, in the quiz and in the whole-tune view plays just the bass note of each chord, doubled an octave higher, so you can follow the <b>root movement</b>: a fifth down for V → I, a half step down for subV → I, a whole step up for the backdoor bVII7 → I. Press it again to hear full chords.</p><p>In slash chords (e.g. C/E) the note played is the written bass.</p>`],
transpose:['Movable do: read in C / A minor',`<p>Rewrites the <b>chord symbols</b> as if every tune were in C major (major keys) or A minor (minor keys), so the same function always <b>reads</b> the same, as in movable-do solfège. <b>The sound does not change</b>: you still hear the tune in its original key.</p><p>Degrees stay the same; symbols are spelled from the degree (Em7b5 in Bb is read as F#m7b5 in C).</p>`],
degrees:['Degrees in the tune\'s key',`<p>Off by default. When on, every example also shows, under each chord, its degree relative to the <b>tune's tonic</b> — e.g. in Bb major Em7b5 – A7 – Dm7 are <b>#IVm7b5 – VII7 – IIIm7</b> — and the anthology shows the formula in these degrees too.</p><p>The red Berklee labels (IIm7(b5)/III – V7/III) describe the same chords relative to the <b>key they are heading to</b>, which is usually easier to hear.</p>`],
notations:['Four ways to write the cadence',`<p>Each formula is written in the chosen notation (red) and with the chord symbols as they would read in C (black). The button <b>Degrees in the tune's key</b> at the top also shows the degrees relative to the tune's tonic (e.g. #IVm7b5 → VII7), here and under the chords of every example.</p><p>The big red formula gives the degrees <b>in the tune's key</b> (e.g. #IVm7b5 → VII7 in Bb: Em7b5 – A7). The line underneath spells the same cadence <b>in the key it is heading to</b> (D minor, the III of Bb):</p><ul><li><b>Jazz</b>: IIm7b5 – V7 of IIIm</li><li><b>Berklee</b> (secondary dominants): IIm7(b5)/III – V7/III — the slash reads “of”</li><li><b>Classical</b> Roman numerals: iiø7/iii – V7/iii — lower case for minor and half-diminished chords, ø half-diminished, ° diminished</li><li><b>Local key</b>: iii: iiø7 – V7 → i — first the target key, then the degrees inside it, as in a passing modulation</li></ul><p>Tritone substitutes are written subV7 (jazz, Berklee) or bII7 (classical); diminished chords acting as a dominant VIIo7 / vii°7.</p>`],
anth:['Example anthology',`<p>A <b>formula</b> is a sequence of degrees in the tune's key, such as <b>#IVm7b5 → VII7</b>. Pick one and you get three short passages from well-known tunes, chosen so that the <b>outcomes differ</b> (resolved, evaded, deceptive…). The grey chord at the end shows where an unresolved cadence actually goes.</p><p>Click an outcome to see only those; “3 more examples” goes on.</p>`],
tune:['Exploring a whole tune',`<p>Type a title and pick it. You get the whole form, bar by bar.</p><p><b>Analysis</b> view: colours show each chord's role; the green line underneath shows secondary cadences, with the local key and its degrees (e.g. “D minor (III of Bb): II V I”).</p><p><b>Structure</b> view (tunes with an expert tree, about 140): colours show how structural each chord is, a slider strips the harmony down to its skeleton, and clicking a chord draws arrows to its goals.</p>`],
colors:['Colours of the analysis',`<ul><li><span style="background:var(--ii);color:var(--iiT);padding:0 6px;border-radius:4px">purple</span> II: preparation of a V</li><li><span style="background:var(--v);color:var(--vT);padding:0 6px;border-radius:4px">coral</span> V7 that resolves (also tritone subs and diminished chords acting as V)</li><li><span style="border:1.5px dashed #D85A30;padding:0 6px;border-radius:4px">dashed</span> V7 that does not resolve</li><li><span style="background:var(--bd);color:var(--bdT);padding:0 6px;border-radius:4px">pink</span> backdoor bVII7 → I</li><li><span style="background:var(--o);color:var(--oT);padding:0 6px;border-radius:4px">grey</span> arrival, blues colour chords and others</li></ul><p>The <b style="color:var(--teal)">green line</b> under a chord is the second level: the key of a secondary cadence and the degrees inside it.</p>`],
weight:['How heavy is a chord?',`<p>In the expert tree every chord <b>points</b> to another chord: the one it prepares or prolongs. Following the arrows you always reach the final tonic. Example in C major:</p><p style="font:700 20px 'Source Serif 4',Georgia,serif">Cmaj7 · A7 → Dm7 → G7 → Cmaj7</p><ul><li><b>Distance to the final tonic</b>: how many steps to the last Cmaj7. A7 is 3 steps away (surface), G7 is 1 step (structural).</li><li><b>How many chords prepare it</b>: G7 is prepared by Dm7, which is prepared by A7: 2. A7: 0.</li></ul><p>The two often agree, but not always: the first Cmaj7 is only 1 step from the end (it prolongs the final tonic) but nothing prepares it. Dark = heavy, light = ornamental.</p><p><b>Reduction</b>: moving the slider to the left removes the lightest chords first; each removed chord lends its time to the chord it points to, until only the final tonic is left. Click a chord to see its goals; <kbd>Esc</kbd> clears the arrows.</p>`],
};
function openHelp(k){const h=HELP[k];if(!h)return;$('help-t').textContent=h[0];$('help-b').innerHTML=h[1];$('help').classList.toggle('wide',k=='about');$('help').hidden=false;$('help').scrollTop=0;$('help-x').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(b){e.preventDefault();e.stopPropagation();openHelp(b.dataset.help)}});
$('help-x').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target.id=='help')$('help').hidden=true};
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;if(!$('help').hidden){$('help').hidden=true;return}stopAll();if(TU.view=='structure')clearSel()});

/* ---------- record cards ---------- */
function catName(r){if(r.k=='i')return'Modal interchange: '+r.bo;const s=SHN[r.sh]||r.sh;return r.g=='I'?s+' to the tonic':s+' to the '+r.g+' ('+(r.m=='m'?'minor':'major')+')'}
const bars=r=>r.e&&r.e>r.b?r.b+'–'+r.e:r.b;
/* Berklee label of each chord in an example: IIm7(b5)/III, V7/III, subV7/III, VIIo7/III; arrival = its degree */
function bkLabel(r,j){const l=r.l.split('|')[j],n=r.n.split('|')[j];if(r.k!='c')return l;if(!l)return'';const q=n.replace(/^[b#]?[IV]+/,'');const sl=r.g=='I'?'':'/'+r.g;
  if(l=='II')return'II'+q.replace(/^m7b5$/,'m7(b5)')+sl;if(l=='V')return'V'+q+sl;if(l=='subV')return'subV'+q+sl;if(l=='viio7')return'VIIo7'+sl;return n}
function tendLine(r){if(r.k!='c')return'';const t=tonicOf(r),mo=modeOf(r),home=keyLabel(t,mo).split(' ')[0];if(r.g=='I')return`<div class="tend">Home key: <b>${esc(keyLabel(t,mo))}</b> (I)</div>`;
  const pc=(t+DEG.indexOf(r.g))%12,mn=r.m=='m';const nm=transpose?spellT(pc,t,mo):(mn?KMIN[pc]:KMAJ[pc]);return`<div class="tend">Tends to <b>${esc(nm+(mn?' minor':' major'))}</b> (${esc(r.g)} of ${esc(home)})</div>`}
function keyMeta(r){const t=T[r.t],ra=readAs(tonicOf(r),modeOf(r));return realKey(tonicOf(r),modeOf(r))+(ra?' · read in '+ra:'')+(t[7]==2?' (key estimated)':'')}
function card(r,idx){const cs=r.c.split('|'),ns=r.n.split('|'),ls=r.l.split('|'),t=T[r.t];
  const tag=`<span class="tag">${esc(catName(r))}</span>`+(r.k=='c'?`<span class="tag o">${esc(ol(r.o))}</span>`:'');
  return `<article class="card" data-i="${idx}"><div class="hd"><button class="tt" data-open="${r.t}" data-bar="${r.b}" title="Open the whole tune">${esc(t[0])}</button><span class="fame" title="popularity ${t[6]} out of 5">${stars(t[6])}</span><span class="meta">${esc(keyMeta(r))} · bars ${bars(r)}${r.s?' · section '+esc(r.s):''} · ${esc(t[2])}</span>${tag}</div>
  ${tendLine(r)}<div class="staff">${cs.map((c,j)=>{const cx=r.a&&j==cs.length-1;return `<div class="ms${r.f===j?' focus':''}${cx?' ctx':''}" data-j="${j}" title="Play the chord"><div class="sym">${esc(sym(r,c))}</div>${SHOWDEG?`<div class="num">${esc(ns[j])}</div>`:''}<div class="loc">${cx?'→ goes here':esc(bkLabel(r,j))}</div></div>`}).join('')}</div>
  <div class="acts"><button class="tonicb" data-a="tonic">Tonic</button><button data-a="cad">Cadence</button><button data-a="both">Tonic + cadence</button>${rootsBtn('data-a="bass"',false)}</div></article>`}
function cadSeq(r,el,onlyIIV){const sh=0,ls=r.l.split('|'),ms=el?el.querySelectorAll('.ms'):[];const out=[];r.v.forEach((v,j)=>{if(onlyIIV&&!['II','V','subV','viio7'].includes(ls[j]))return;out.push({notes:v.map(x=>x+sh),beats:r.d[j],el:ms[j]})});return out}
function cardClick(e,getR){const c=e.target.closest('.card');if(!c)return;const o=e.target.closest('[data-open]');if(o){openTune(+o.dataset.open,+o.dataset.bar);return}
  const r=getR(c);const b=e.target.closest('[data-a]');
  if(b){const a=b.dataset.a,bass=c.dataset.bass=='1';if(a=='bass'){const on=!bass;c.dataset.bass=on?'1':'0';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);return}
    const tn=tonicItem(tonicOf(r),modeOf(r),c);if(a=='tonic')play([tn],bass);else if(a=='cad')play(cadSeq(r,c),bass);else play([tn,...cadSeq(r,c)],bass);return}
  const m=e.target.closest('.ms');if(m){stopAll();chord(r.v[m.dataset.j],audio().currentTime+.02,1.6,c.dataset.bass=='1')}}
const famous=(ids,min)=>{const s=ids.filter(i=>T[R[i].t][6]>=min);return s.length?s:ids};
function spread(ids){/* one per tune, best known first, stable pseudo-random within the same popularity */
  const o=ids.slice().sort((a,b)=>(T[R[b].t][6]-T[R[a].t][6])||((a*7919)%101-(b*7919)%101));const seen=new Set(),res=[],rest=[];for(const i of o){if(seen.has(R[i].t))rest.push(i);else{seen.add(R[i].t);res.push(i)}}return res.concat(rest)}

/* ---------- quiz engine ---------- */
function makeQuiz(root,cfg){const Q={cur:null,ans:null,mans:null,done:false,ok:0,n:0,bass:false};
  root.innerHTML=`<div class="acts" style="margin:12px 0"><button class="main" data-q="new">New question</button><button class="tonicb" data-q="tonic">Replay tonic</button><button data-q="iiv">Replay II–V only</button><button data-q="all">Replay all</button>${rootsBtn('data-q="bass"',false)}<button class="q" data-help="sound" aria-label="Help: roots only">?</button></div><div class="qb" style="position:relative;min-height:60px;border-radius:12px"></div><p style="margin:10px 0 0">Score <span class="score">0 / 0</span></p>`;
  const qb=root.querySelector('.qb');qb.innerHTML='<p class="note">Press “New question”.</p>';
  const playQ=what=>{const r=Q.cur;if(!r)return;const tn=tonicItem(tonicOf(r),modeOf(r),qb);if(what=='tonic')play([tn],Q.bass);else if(what=='iiv')play(cadSeq(r,null,true),Q.bass);else play([tn,...cadSeq(r,null)],Q.bass)};
  function show(){const r=Q.cur;const opts=cfg.options(r);const askM=cfg.askMode&&cfg.askMode();const ans=cfg.answer(r);
    let h=`<div class="qopts${cfg.words?' words':''}">${opts.map(([k,l])=>`<button data-qd="${esc(k)}" class="${Q.done?(k==ans?'ok':k==Q.ans?'no':''):(k==Q.ans?'on':'')}">${esc(l)}</button>`).join('')}</div>`;
    if(askM)h+=`<div class="qopts words">${['M','m'].map(m=>`<button data-qm="${m}" class="${Q.done?(m==r.m?'ok':m==Q.mans?'no':''):(m==Q.mans?'on':'')}">${m=='M'?'major':'minor'}</button>`).join('')}</div>`;
    if(!Q.done)h+=`<div class="acts"><button class="main" data-q="check">Check</button></div><p class="note qerr" style="color:var(--red)"></p>`;
    else h+=`<p style="margin:6px 0">${Q.lastOk?'Correct.':'Not quite.'} It was <b>${esc(catName(r))}</b>, ${esc(ol(r.o))}. Open the tune from its title to hear it in context.</p>`+card(r,R.indexOf(r));
    qb.innerHTML=h}
  root.addEventListener('click',e=>{const q=e.target.closest('[data-q]');
    if(q){const a=q.dataset.q;if(a=='bass'){Q.bass=!Q.bass;q.classList.toggle('on',Q.bass);q.setAttribute('aria-pressed',Q.bass);return}if(a=='new'){const pool=cfg.pool();if(!pool.length){qb.innerHTML='<p class="note">No cadences match: widen the selection.</p>';return}Q.cur=R[pool[Math.floor(Math.random()*pool.length)]];Q.ans=Q.mans=null;Q.done=false;show();playQ('all')}
      else if(a=='check'){const askM=cfg.askMode&&cfg.askMode();if(!Q.ans||(askM&&!Q.mans)){qb.querySelector('.qerr').textContent=Q.ans?'Choose major or minor too.':'Choose an answer first.';return}
        Q.lastOk=Q.ans==cfg.answer(Q.cur)&&(!askM||Q.mans==Q.cur.m);Q.n++;if(Q.lastOk)Q.ok++;Q.done=true;root.querySelector('.score').textContent=Q.ok+' / '+Q.n;show()}
      else playQ(a);return}
    if(Q.done){cardClick(e,()=>Q.cur);return}
    const d=e.target.closest('[data-qd]'),m=e.target.closest('[data-qm]');if(d){Q.ans=d.dataset.qd;show()}if(m){Q.mans=m.dataset.qm;show()}});
  return{refresh:()=>{if(Q.cur)show()}}}
const degOptions=(pool,r)=>{const cnt={};pool.forEach(i=>cnt[R[i].g]=(cnt[R[i].g]||0)+1);let o=DEG.filter(d=>cnt[d]).sort((a,b)=>cnt[b]-cnt[a]).slice(0,8);if(!o.includes(r.g))o[o.length?o.length-1:0]=r.g;return DEG.filter(d=>o.includes(d)).map(d=>[d,d])};

/* ---------- beginner ---------- */
const TILES=[
 ['t1','II–V–I to the tonic','The home cadence: everything comes back to I.',r=>r.sh=='II-V-I'&&r.g=='I'&&r.o=='risolta'],
 ['t2','II–V–I to the II (minor)','A short trip to the minor II — Dm7 in C.',r=>r.sh=='II-V-I'&&r.g=='II'&&r.m=='m'],
 ['t3','II–V–I to the IV','Moving to the subdominant — F in C.',r=>r.sh=='II-V-I'&&r.g=='IV'&&r.m=='M'],
 ['t4','II–V–I to the VI (minor)','The relative minor — Am in C.',r=>r.sh=='II-V-I'&&r.g=='VI'&&r.m=='m'],
 ['t5','Tritone substitute','bII7 → I instead of V7 → I.',r=>(r.sh=='subV-I'||r.sh=='II-subV-I')&&r.g=='I'],
 ['t6','Evaded II–V','The II–V promises a key, then goes elsewhere.',r=>r.sh=='II-V'&&r.o=='evitata']];
const B={tile:'t1',page:0,pools:{}};let bQuiz;
function initBeginner(){TILES.forEach(([id,,,f])=>{B.pools[id]=spread(famous(R.map((r,i)=>i).filter(i=>R[i].k=='c'&&f(R[i])),4))});
  $('b-tiles').innerHTML=TILES.filter(([id])=>B.pools[id].length).map(([id,l,s])=>`<button class="tile${id==B.tile?' on':''}" data-tile="${id}"><b>${esc(l)}</b><span>${esc(s)}</span><span>${fmt(B.pools[id].length)} example${B.pools[id].length==1?'':'s'}</span></button>`).join('');
  $('b-tiles').onclick=e=>{const t=e.target.closest('[data-tile]');if(!t)return;B.tile=t.dataset.tile;B.page=0;stopAll();$('b-tiles').querySelectorAll('.tile').forEach(x=>x.classList.toggle('on',x.dataset.tile==B.tile));renderB()};
  $('b-more').onclick=()=>{const n=B.pools[B.tile].length;B.page=(B.page+1)*3>=n?0:B.page+1;stopAll();renderB()};
  $('b-ex').onclick=e=>cardClick(e,c=>R[c.dataset.i]);
  const all=[...new Set(Object.values(B.pools).flat())];
  bQuiz=makeQuiz($('b-quiz'),{words:true,pool:()=>all,answer:r=>TILES.find(t=>t[3](r))[0],options:()=>TILES.filter(t=>B.pools[t[0]].length).map(t=>[t[0],t[1]])});renderB()}
function renderB(){const ids=B.pools[B.tile].slice(B.page*3,B.page*3+3);$('b-ex').innerHTML=ids.map((i,j)=>`<p class="excap"><b>Example ${B.page*3+j+1}</b> · ${esc(outcomeOf(R[i]))}</p>`+card(R[i],i)).join('')}


/* ---------- cadence spelled in the target key (four notations) ---------- */
let NOTA='berklee';try{NOTA=localStorage.getItem('jc-nota')||'berklee'}catch(e){}
const NOTAS=[['jazz','Jazz: IIm7b5 – V7 of IIIm'],['berklee','Berklee: IIm7(b5)/III – V7/III'],['classical','Classical: iiø7/iii – V7/iii'],['local','Local key: iii: iiø7 – V7 → i']];
/* degrees -> chord symbols as if the tune were in C (e.g. #IVm7b5 -> F#m7b5) */
const RB={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
function inC(num){const m=num.match(/^([b#]?)(VII|VI|V|IV|III|II|I)(.*)$/);if(!m)return num;const pc=(RB[m[2]]+(m[1]=='#'?1:m[1]=='b'?-1:0)+12)%12;return SP[0][pc]+m[3]}
function formulaInC(k){if(k.startsWith('Interchange: '))return inC(k.slice(13));return k.split('§')[0].split(' → ').map(inC).join(' – ')}
const MINQ=q=>/^(m(?!aj)|ø|o)/.test(q);
const low=g=>g.replace(/[IV]+/,x=>x.toLowerCase());
function clsQ(q){return q.replace(/^m7b5$/,'ø7').replace(/^mMaj7$/,'(maj7)').replace(/^m(?!aj)/,'').replace(/^o7$/,'°7').replace(/^o$/,'°')}
function targetKeyCad(ids){/* returns the formula spelled in the target key, or '' */
  const rs=ids.map(i=>R[i]).filter(r=>r.k=='c');if(!rs.length)return'';const r=rs[0],g=r.g;
  const minor=rs.filter(x=>x.m=='m').length*2>rs.length;
  const ch=[];r.n.split('|').forEach((n,j)=>{const l=r.l.split('|')[j];if(!['II','V','subV','viio7'].includes(l))return;ch.push([l,n.replace(/^[b#]?[IV]+/,'')])});
  if(!ch.length)return'';
  const tJ=g+(minor&&g!='I'?'m':''),tC=minor?low(g):g;
  const jz=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q.replace(/^m7b5$/,'m7b5');
  const bk=([l,q])=>l=='viio7'?'VIIo7':l=='subV'?'subV'+q:l+q.replace(/^m7b5$/,'m7(b5)');
  const cl=([l,q])=>{if(l=='viio7')return'vii°7';if(l=='subV')return'bII'+q;const minorQ=MINQ(q);return(minorQ?l.toLowerCase():l)+clsQ(q)};
  const tonic=minor?'i':'I';
  if(g=='I'){const tj=minor?'Im':'I';switch(NOTA){case'jazz':return ch.map(jz).join(' – ')+' → '+tj;case'berklee':return ch.map(bk).join(' – ')+' → '+tj;case'classical':return ch.map(cl).join(' – ')+' → '+tonic;default:return tonic+': '+ch.map(cl).join(' – ')+' → '+tonic}}
  switch(NOTA){case'jazz':return ch.map(jz).join(' – ')+' of '+tJ;
    case'berklee':return ch.map(c=>bk(c)+'/'+g).join(' – ');
    case'classical':return ch.map(c=>cl(c)+'/'+tC).join(' – ');
    default:return tC+': '+ch.map(cl).join(' – ')+' → '+tonic}}

/* ---------- anthology (intermediate and expert) ---------- */
let FORMS=null;
function formulaOf(r){if(r.k=='i')return'Interchange: '+r.bo;const n=r.n.split('|'),l=r.l.split('|');const f=n.filter((x,j)=>l[j]&&!['I','VI','bVI'].includes(l[j])).join(' → ');return f?f+'§'+r.g:''}
const fname=k=>{const[f,g]=k.split('§');return g===undefined||!FAMB.has(f)?f:f+' (to '+g+')'};let FAMB=new Set();
const arrival=r=>{const n=r.n.split('|');return n[n.length-1]};
function outcomeOf(r){if(r.k=='i'){const n=r.n.split('|');return'borrowed from the parallel minor'+(n.length>2?', between '+n[0]+' and '+n[2]:'')}
  const a=arrival(r);switch(r.o){case'risolta':return'cadence resolving to '+a;case'evitata':return'evaded cadence (goes to '+a+')';case'turnaround':return'turnaround (back to the top)';case'vamp':return'vamp: the V goes back to the II';case'catena II–V':return'chain of parallel II–Vs (goes to '+a+')';default:return'deceptive cadence (goes to '+a+')'}}
const coarse=r=>r.k=='i'?'prestito':r.o;
function buildForms(){if(FORMS)return;const m=new Map();R.forEach((r,i)=>{const f=formulaOf(r);if(!f)return;if(!m.has(f))m.set(f,[]);m.get(f).push(i)});FORMS=[...m.entries()].filter(e=>e[1].length>=3).sort((a,b)=>b[1].length-a[1].length);
  const c={};FORMS.forEach(([k])=>{const f=k.split('§')[0];c[f]=(c[f]||0)+1});FAMB=new Set(Object.keys(c).filter(f=>c[f]>1))}
function makeAnth(root,defFame){buildForms();const A={cur:0,page:0,of:null};
  root.innerHTML=`<div class="panel"><h2>Example anthology <button class="q" data-help="anth" aria-label="Help: anthology">?</button></h2><p class="note" style="margin:0 0 10px">Pick a formula: you get 2–3 bar passages from well-known tunes, chosen to show different outcomes. The grey chord after the cadence shows where it actually goes.</p>
  <div style="display:flex;flex-wrap:wrap;gap:8px"><input type="search" class="fq" placeholder="Filter formulas: V7/III, subV7, F#m7b5, IVm…" aria-label="Filter formulas" style="flex:1;min-width:200px"><select class="fame" aria-label="Minimum tune popularity" style="width:auto;min-width:150px"><option value="0">All tunes</option><option value="3">★★★ and up</option><option value="4">★★★★ and up</option><option value="5">★★★★★ only</option></select><select class="fsel" aria-label="Formula" style="flex:2;min-width:240px"></select></div><div style="display:flex;gap:8px;align-items:center;margin-top:8px"><label class="note">Notation of the cadence in the target key</label><select class="nota" aria-label="Notation" style="width:auto;min-width:260px">${NOTAS.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select><button class="q" data-help="notations" aria-label="Help: notations">?</button></div><div class="fhead" style="margin-top:14px"></div></div><div class="exl"></div><p><button class="exm">3 more examples</button></p>`;
  const q=s=>root.querySelector(s);q('.fame').value=String(defFame);q('.nota').value=NOTA;
  q('.nota').onchange=e=>{NOTA=e.target.value;try{localStorage.setItem('jc-nota',NOTA)}catch(err){}document.querySelectorAll('select.nota').forEach(x=>x.value=NOTA);refreshAll()};
  const fill=()=>{const f=q('.fq').value.trim().toLowerCase();const lab=x=>{const tk=targetKeyCad(x[1]);return(tk||fname(x[0]))+'  ·  in C: '+formulaInC(x[0])+(SHOWDEG?'  ·  '+fname(x[0]):'')};const opts=FORMS.map((x,i)=>[x,i]).filter(([x])=>!f||(lab(x)+' '+fname(x[0])).toLowerCase().includes(f));q('.fsel').innerHTML=opts.map(([x,i])=>`<option value="${i}"${A.cur===i?' selected':''}>${esc(lab(x))} — ${fmt(x[1].length)} cases</option>`).join('')||'<option disabled>No formulas</option>';if(opts.length&&!opts.some(([x,i])=>i===A.cur)){A.cur=opts[0][1];A.page=0;A.of=null;render()}};
  const order=()=>{let ids=famous(FORMS[A.cur][1],+q('.fame').value);if(A.of)ids=ids.filter(i=>coarse(R[i])==A.of);const g=new Map();ids.forEach(i=>{const o=coarse(R[i]);if(!g.has(o))g.set(o,[]);g.get(o).push(i)});
    const groups=[...g.values()].sort((a,b)=>b.length-a.length).map(spread);const out=[];for(let k=0,left=true;left;k++){left=false;for(const l of groups)if(k<l.length){left=true;out.push(l[k])}}return out};
  function render(){const F=FORMS[A.cur];if(!F)return;const oc={};F[1].forEach(i=>{const o=coarse(R[i]);oc[o]=(oc[o]||0)+1});
    const tk=targetKeyCad(F[1]);q('.fhead').innerHTML=`<div class="formula">${esc(tk||fname(F[0]))}</div><div class="inc"><span class="note">in C:</span> ${esc(formulaInC(F[0]))}</div>${SHOWDEG&&tk?`<div class="degl"><span class="note">degrees in the tune's key:</span> ${esc(fname(F[0]))}</div>`:''}<div class="note" style="margin-bottom:8px">${fmt(F[1].length)} cases in the repertoire. Outcomes (click one to see only those) <button class="q" data-help="outcomes" aria-label="Help: outcomes">?</button></div><div class="chips">${Object.entries(oc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([o,c])=>`<button class="chip${A.of==o?' on':''}" data-of="${esc(o)}">${esc(ol(o))} · ${c}</button>`).join('')}${A.of?'<button class="chip" data-of="">all outcomes</button>':''}</div>`;
    const ord=order();const ids=ord.slice(A.page*3,A.page*3+3);
    q('.exl').innerHTML=ids.map((i,j)=>`<p class="excap"><b>Example ${A.page*3+j+1}</b> · bars ${bars(R[i])} · <b>${esc(outcomeOf(R[i]))}</b></p>`+card(R[i],i)).join('')||'<div class="empty">No examples.</div>';
    q('.exm').hidden=ord.length<=3;q('.exm').textContent=(A.page+1)*3>=ord.length?'Start again from the first examples':'3 more examples'}
  const pre=FORMS.findIndex(f=>f[0]=='#IVm7b5 → VII7§III');A.cur=pre>=0?pre:0;fill();render();
  q('.fq').oninput=fill;q('.fame').onchange=()=>{A.page=0;stopAll();render()};q('.fsel').onchange=e=>{A.cur=+e.target.value;A.page=0;A.of=null;stopAll();render()};
  q('.fhead').onclick=e=>{const b=e.target.closest('[data-of]');if(!b)return;A.of=b.dataset.of||null;A.page=0;render()};
  q('.exm').onclick=()=>{const n=order().length;A.page=(A.page+1)*3>=n?0:A.page+1;stopAll();render()};
  q('.exl').onclick=e=>cardClick(e,c=>R[c.dataset.i]);
  return{refresh:()=>{fill();render()}}}

/* ---------- intermediate ---------- */
const I={degs:new Set(['II','III','IV','V','VI']),outs:new Set(['risolta'])};let iAnth,iQuiz;
function initIntermediate(){iAnth=makeAnth($('i-ant'),4);
  const rd=()=>{$('i-qdeg').innerHTML='<span class="note" style="align-self:center">Target degrees:</span>'+['I','bII','II','bIII','III','IV','V','bVI','VI','bVII'].map(d=>`<button class="chip${I.degs.has(d)?' on':''}" data-d="${d}">${d}</button>`).join('');
    $('i-qout').innerHTML='<span class="note" style="align-self:center">Outcomes:</span>'+['risolta','evitata'].map(o=>`<button class="chip${I.outs.has(o)?' on':''}" data-o="${o}">${ol(o)}</button>`).join('')};rd();
  $('i-qdeg').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=b.dataset.d;I.degs.has(d)?I.degs.delete(d):I.degs.add(d);if(!I.degs.size)I.degs.add(d);rd()};
  $('i-qout').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o;I.outs.has(o)?I.outs.delete(o):I.outs.add(o);if(!I.outs.size)I.outs.add(o);rd()};
  const pool=()=>R.map((r,i)=>i).filter(i=>{const r=R[i];return r.k=='c'&&T[r.t][6]>=3&&I.degs.has(r.g)&&I.outs.has(r.o)&&r.sh!='V'});
  iQuiz=makeQuiz($('i-quiz'),{pool,answer:r=>r.g,options:()=>DEG.filter(d=>I.degs.has(d)).map(d=>[d,d])});
  $('i-tab-a').onclick=()=>{$('i-ant').hidden=false;$('i-qz').hidden=true;$('i-tab-a').classList.add('on');$('i-tab-q').classList.remove('on')};
  $('i-tab-q').onclick=()=>{$('i-ant').hidden=true;$('i-qz').hidden=false;$('i-tab-q').classList.add('on');$('i-tab-a').classList.remove('on')}}

/* ---------- expert: catalogue ---------- */
const F={k:new Set(['c']),g:new Set(),m:new Set(),sh:new Set(),o:new Set(),x:new Set(),bo:new Set(),st:new Set(),bl:new Set(),fa:new Set(),q:''};
let view=[],shown=0,eAnth,eQuiz;
function xcat(x){if(!x||!x.length)return['nessuna'];const o=[];for(const a of x){if(['b9','#9','b13','#11','#5','alt'].includes(a))o.push(a);if(a=='9'||a=='13')o.push('9 / 13')}return o.length?o:['nessuna']}
function styleOf(r){const rh=T[r.t][2];for(const k in STY)if(STY[k].includes(rh))return k;return'Other'}
function match(r){if(F.k.size&&!F.k.has(r.k))return false;
  if(r.k=='c'){if(F.g.size&&!F.g.has(r.g))return false;if(F.m.size&&!F.m.has(r.m))return false;if(F.sh.size&&!F.sh.has(r.sh))return false;if(F.o.size&&!F.o.has(r.o))return false;if(F.x.size&&!xcat(r.x).some(a=>F.x.has(a)))return false}
  else if(F.bo.size&&!F.bo.has(r.bo))return false;
  if(F.st.size&&!F.st.has(styleOf(r)))return false;
  if(F.fa.size&&T[r.t][6]<Math.min(...[...F.fa].map(Number)))return false;
  if(F.bl.size&&!F.bl.has(T[r.t][5]?'blues':'non blues'))return false;
  if(F.q&&!T[r.t][0].toLowerCase().includes(F.q))return false;return true}
function chipRow(id,key,vals,labels){$(id).innerHTML=vals.map((v,i)=>`<button class="chip${F[key].has(v)?' on':''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${F[key].has(v)}">${esc(labels?labels[i]:v)}</button>`).join('')}
let BOS=[];
function renderFilters(){chipRow('f-k','k',['c','i'],['Cadences','Modal interchange']);chipRow('f-g','g',DEG);chipRow('f-m','m',['M','m'],['major','minor']);
  chipRow('f-sh','sh',SH,SH.map(s=>SHN[s]));chipRow('f-o','o',OUT,OUT.map(ol));chipRow('f-x','x',XS,XSL);chipRow('f-bo','bo',BOS);
  chipRow('f-st','st',[...Object.keys(STY),'Other']);chipRow('f-bl','bl',['blues','non blues'],['blues','not blues']);chipRow('f-fa','fa',['5','4','3','2'],['★★★★★','★★★★ and up','★★★ and up','★★ and up'])}
const PRE=[['II–V to the III',{g:['III'],sh:['II-V-I','II-V']}],['II–V–I to the minor II',{g:['II'],m:['m'],sh:['II-V-I']}],['Dominants of the IV',{g:['IV'],sh:['V-I','V']}],['Tritone substitutes',{sh:['subV-I','II-subV-I']}],['Diminished = V7b9',{sh:['viio7-I']}],['Deceptive cadences',{o:['inganno V→VI','inganno V→bVI']}],['Evaded cadences',{o:['evitata']}],['IVm and bVII7',{k:['i'],bo:['IVm7','IVm6','IVm','bVII7']}]];
function renderList(reset){if(reset){shown=0;$('list').innerHTML=''}
  if(!view.length){$('list').innerHTML='<div class="empty">Nothing matches these filters. Remove a filter or clear them all.</div>';$('more').hidden=true;return}
  const add=view.slice(shown,shown+30);$('list').insertAdjacentHTML('beforeend',add.map(i=>card(R[i],i)).join(''));shown+=add.length;$('more').hidden=shown>=view.length;$('more').textContent='Show more ('+fmt(view.length-shown)+')'}
function update(){view=[];R.forEach((r,i)=>{if(match(r))view.push(i)});renderFilters();$('count').textContent=fmt(view.length)+' entries';renderList(true)}
function initExpert(){BOS=[...new Set(R.filter(r=>r.k=='i').map(r=>r.bo))];const bc={};R.forEach(r=>{if(r.k=='i')bc[r.bo]=(bc[r.bo]||0)+1});BOS.sort((a,b)=>bc[b]-bc[a]);
  $('presets').innerHTML=PRE.map((p,i)=>`<button class="chip" data-p="${i}">${esc(p[0])}</button>`).join('');
  $('presets').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRE[b.dataset.p][1];for(const k of['g','m','sh','o','x','bo','st','bl'])F[k]=new Set(p[k]||[]);F.k=new Set(p.k||['c']);update()};
  document.querySelector('aside').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const s=F[b.dataset.k],v=b.dataset.v;if(b.dataset.k=='fa'){const on=s.has(v);s.clear();if(!on)s.add(v)}else s.has(v)?s.delete(v):s.add(v);if(b.dataset.k=='bo'&&s.size)F.k.add('i');update()});
  $('q').oninput=e=>{F.q=e.target.value.trim().toLowerCase();update()};
  $('reset').onclick=()=>{for(const k of['g','m','sh','o','x','bo','st','bl','fa'])F[k].clear();F.k=new Set(['c']);F.q='';$('q').value='';update()};
  $('more').onclick=()=>renderList(false);$('list').onclick=e=>cardClick(e,c=>R[c.dataset.i]);
  eAnth=makeAnth($('e-a'),0);
  eQuiz=makeQuiz($('e-quiz'),{pool:()=>view.filter(i=>R[i].k=='c'),answer:r=>r.g,options:r=>degOptions(view.filter(i=>R[i].k=='c'),r),askMode:()=>$('e-qmode').checked});
  const tabs=[['e-tab-x','e-x'],['e-tab-a','e-a'],['e-tab-q','e-q']];tabs.forEach(([b,v])=>$(b).onclick=()=>tabs.forEach(([b2,v2])=>{$(v2).hidden=v2!=v;$(b2).classList.toggle('on',b2==b)}));
  if(window.innerWidth<900)$('fd').open=false;update()}

/* ---------- whole tune ---------- */
const TU={i:-1,view:'analysis',sel:-1,L:99,mode:'depth',segs:[],bar:0,bass:false};
async function loadSongs(){if(SONGS)return;$('t-body').innerHTML='<p class="note">Loading the tunes…</p>';const[s,t]=await Promise.all([getData('songs'),getData('trees')]);SONGS=s;TREEBY={};t.forEach(x=>{x.W=x.l.map(()=>1);x.l.map((c,i)=>i).sort((a,b)=>x.l[b][4]-x.l[a][4]).forEach(i=>{const h=x.l[i][5];if(h>=0)x.W[h]+=x.W[i]});x.maxD=Math.max(...x.l.map(c=>c[4]));TREEBY[x.t]=x})}
function suggest(){const q=$('t-q').value.trim().toLowerCase();let ids=T.map((t,i)=>i);
  ids=q?ids.filter(i=>T[i][0].toLowerCase().includes(q)):ids.filter(i=>T[i][6]>=4);ids.sort((a,b)=>(T[b][6]-T[a][6])||T[a][0].localeCompare(T[b][0]));
  $('t-sugg').innerHTML=(q?'':'<span class="note" style="align-self:center">Famous tunes:</span>')+ids.slice(0,q?14:12).map(i=>`<button class="chip" data-open="${i}">${esc(T[i][0])} <span class="fame">${'★'.repeat(T[i][6])}</span>${TREEBY&&TREEBY[i]?' · tree':''}</button>`).join('')+(q&&!ids.length?'<span class="note">No tune with this title.</span>':'')}
$('t-q').oninput=suggest;$('t-sugg').onclick=e=>{const b=e.target.closest('[data-open]');if(b)openTune(+b.dataset.open)};
function openTune(i,bar){TU.i=i;TU.sel=-1;TU.bar=bar||0;TU.view='analysis';const h='tune-'+i;if(location.hash!='#'+h)location.hash=h;else route()}
async function renderTune(){await loadSongs();suggest();if(TU.i<0){$('t-body').innerHTML='';return}
  const t=T[TU.i],tr=TREEBY[TU.i];
  $('t-body').innerHTML=`<div class="panel"><div class="hd" style="gap:6px 12px"><h2 style="margin:0">${esc(t[0])}</h2><span class="fame">${stars(t[6])}</span><span class="meta">${esc(realKey(t[3],t[4]))}${readAs(t[3],t[4])?' · read in '+esc(readAs(t[3],t[4])):''}${t[7]==2?' (key estimated)':''} · ${esc(t[1])} · ${esc(t[2])}</span></div>
   <div class="tabs" style="margin:12px 0 0"><button data-v="analysis" class="${TU.view=='analysis'?'on':''}">Analysis</button><button data-v="structure" class="${TU.view=='structure'?'on':''}" ${tr?'':'disabled title="No expert tree for this tune"'}>Structure: weight and reduction${tr?'':' (not available)'}</button>
   <button class="q" data-help="${TU.view=='analysis'?'colors':'weight'}" aria-label="Help: this view">?</button></div>${tr?'':'<p class="note" style="margin:6px 0 0">The structure view needs an expert tree: about 140 tunes have one (marked “tree” in the suggestions).</p>'}</div><div id="t-view"></div>`;
  $('t-body').querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.disabled)return;TU.view=b.dataset.v;TU.sel=-1;stopAll();renderTune()};
  TU.view=='analysis'?renderAnalysis():renderStructure()}
/* analysis */
function renderAnalysis(){const t=T[TU.i],S=SONGS[TU.i],ton=t[3],mo=t[4],bpb=S.bpb,nb=Math.ceil(S.beats/bpb-0.01);
  const v=$('t-view');v.innerHTML=`<div class="panel"><div class="legend"><span><i style="background:var(--ii)"></i>II (preparation)</span><span><i style="background:var(--v)"></i>V7 that resolves</span><span><i style="border:1.5px dashed #D85A30"></i>V7 that does not resolve</span><span><i style="background:var(--bd)"></i>backdoor bVII7</span><span><i style="background:var(--o)"></i>arrival / other</span><span><i style="background:var(--teal);height:3px"></i>secondary cadence: local key and degrees</span><button class="q" data-help="colors" aria-label="Help: colours">?</button></div>
   <div class="acts" style="margin-bottom:10px"><button class="main" id="tp-all">Play the tune</button><button id="tp-from">Play from the selected chord</button><button class="tonicb" id="tp-ton">Tonic</button>${rootsBtn('id="tp-bass"',TU.bass)}<button class="q" data-help="sound" aria-label="Help: roots only">?</button></div><div class="tgrid" id="tgrid"></div><div class="info" id="tinfo">Click a chord to hear it and read its analysis.</div></div>`;
  let html='',prevSec=null;
  for(let b=0;b<nb;b++){const st=b*bpb,en=st+bpb;const idx=S.s.map((c,i)=>i).filter(i=>S.s[i][1]>=st-1e-6&&S.s[i][1]<en-1e-6);
    let sec='';if(idx.length&&S.s[idx[0]][12]!==prevSec&&S.s[idx[0]][1]<st+1e-6){sec=S.s[idx[0]][12];prevSec=sec}
    html+=`<div class="tb"><span class="bn">${b+1}</span>${sec?`<span class="sec">${esc(sec)}</span>`:''}`+(idx.length?idx.map(i=>{const c=S.s[i];
      const l2=c[6]?`<div class="l2"><div class="k">${c[9]?esc(transKey(c[6],ton,mo)+' ('+transRel(c[7],ton,mo)+')'):''}</div><div class="d">${esc(c[8])}${(c[8]=='V'||c[8]=='subV')&&!c[10]?' <span class="note" style="font:400 10px Inter">evaded</span>':''}</div></div>`:'<div class="l2 none"><div class="k"></div><div class="d"></div></div>';
      return `<div class="tc" data-s="${i}"><div class="tch r-${c[4]}" title="${esc(ROLE[c[4]])}"><div class="s">${esc(transSym(c[0],ton,mo))}</div><div class="n">${esc(c[3])}${c[5]?' · borrowed':''}</div></div>${l2}</div>`}).join(''):'<div class="cont">%</div>')+'</div>'}
  $('tgrid').innerHTML=html;
  const elOf=i=>$('tgrid').querySelector(`.tc[data-s="${i}"] .tch`);
  const seqFrom=k=>S.s.slice(k).map((c,j)=>({notes:c[11],beats:Math.min(c[2],8),el:elOf(k+j)}));
  $('tgrid').onclick=e=>{const c=e.target.closest('.tc');if(!c)return;selectSlot(+c.dataset.s,true)};
  function selectSlot(i,sound){TU.sel=i;$('tgrid').querySelectorAll('.tch.sel').forEach(x=>x.classList.remove('sel'));const el=elOf(i);if(el)el.classList.add('sel');const c=S.s[i];
    $('tinfo').innerHTML=`<b>${esc(transSym(c[0],ton,mo))}</b> · bar ${Math.floor(c[1]/bpb)+1} · degree in ${esc(keyLabel(ton,mo))}: <b>${esc(c[3])}</b><br>${esc(ROLE[c[4]])}${c[5]?' · borrowed from the parallel minor ('+esc(c[5])+')':''}<br>`+(c[6]?`Secondary cadence: <b>${esc(transKey(c[6],ton,mo))}</b> (${esc(transRel(c[7],ton,mo))}) — here it is the <b>${esc(c[8])}</b>${(c[8]=='V'||c[8]=='subV')&&!c[10]?' (the resolution is evaded)':''}.`:'No secondary cadence on this chord.');
    if(sound){stopAll();chord(c[11],audio().currentTime+.02,1.6,TU.bass)}}
  $('tp-all').onclick=()=>play(seqFrom(0),TU.bass);$('tp-from').onclick=()=>play(seqFrom(TU.sel>=0?TU.sel:0),TU.bass);$('tp-ton').onclick=()=>play([tonicItem(ton,mo,null)],TU.bass);
  $('tp-bass').onclick=e=>{TU.bass=!TU.bass;e.currentTarget.classList.toggle('on',TU.bass);e.currentTarget.setAttribute('aria-pressed',TU.bass)};
  if(TU.bar){const k=S.s.findIndex(c=>Math.floor(c[1]/bpb)+1>=TU.bar);if(k>=0){selectSlot(k,false);const el=elOf(k);el&&el.scrollIntoView({block:'center',behavior:'smooth'})}TU.bar=0}}
/* structure */
const RAMP=['#042C53','#0C447C','#185FA5','#378ADD','#85B7EB','#B5D4F4','#E6F1FB'],INK=['#E6F1FB','#E6F1FB','#E6F1FB','#ffffff','#042C53','#042C53','#0C447C'];
const zD=d=>d<=0?0:d<=1?1:d<=2?2:d<=4?3:d<=6?4:d<=7?5:6, zW=n=>{const w=n+1;return w>=30?0:w>=12?1:w>=6?2:w>=4?3:w>=3?4:w>=2?5:6};
function renderStructure(){const x=TREEBY[TU.i];if(TU.L>x.maxD)TU.L=x.maxD;
  $('t-view').innerHTML=`<div class="panel"><div class="acts" style="align-items:center;margin-bottom:8px"><span class="note">Weight measured as:</span><button data-m="depth" class="${TU.mode=='depth'?'on':''}">Distance to the final tonic</button><button data-m="dep" class="${TU.mode=='dep'?'on':''}">How many chords prepare it</button><button class="q" data-help="weight" aria-label="Help: weight">?</button></div>
   <div class="legend"><span>more structural</span><span class="ramp">${RAMP.map(c=>`<span style="background:${c}"></span>`).join('')}</span><span>more ornamental</span></div>
   <div class="acts" style="align-items:center;margin-bottom:10px"><label class="note" for="tl">Reduction</label><span class="note">skeleton</span><input type="range" id="tl" min="0" max="${x.maxD}" step="1" value="${TU.L}" style="flex:1;min-width:140px"><span class="note">complete</span></div>
   <div class="acts" style="margin-bottom:10px"><span class="note" id="tlv" style="align-self:center"></span><span style="flex:1"></span><button class="main" id="ts-play">Play this level</button><button class="tonicb" id="ts-ton">Tonic</button>${rootsBtn('id="ts-bass"',TU.bass)}<button id="ts-clr">Clear arrows <kbd>Esc</kbd></button></div>
   <div class="gw" id="gw"><svg class="ov"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="#D85A30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><g id="arcs"></g></svg><div class="tgrid" id="sgrid"></div></div>
   <div class="info" id="sinfo">Click a chord: arrows show the chain of its goals, up to the final tonic.</div></div>`;
  $('t-view').querySelector('.acts').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;TU.mode=b.dataset.m;renderStructure()};
  $('tl').oninput=e=>{TU.L=+e.target.value;stopAll();drawStructure()};
  $('ts-play').onclick=()=>{const sh=0;play(TU.segs.map(g=>({notes:x.l[g[0]][6].map(n=>n+sh),beats:g[2]-g[1],el:$('sgrid').querySelector(`.sg[data-k="${g[0]}"][data-st="${g[1]}"]`)})),TU.bass)};
  $('ts-bass').onclick=e=>{TU.bass=!TU.bass;e.currentTarget.classList.toggle('on',TU.bass);e.currentTarget.setAttribute('aria-pressed',TU.bass)};
  $('ts-ton').onclick=()=>play([tonicItem(x.tonic,x.mode,null)],TU.bass);$('ts-clr').onclick=clearSel;
  $('sgrid').onclick=e=>{const s=e.target.closest('.sg');if(!s){clearSel();return}TU.sel=+s.dataset.k;showPath(true)};
  drawStructure()}
function drawStructure(){const x=TREEBY[TU.i],L=TU.L,bpb=x.bpb,nb=Math.ceil(x.beats/bpb-0.01),own=[];
  x.l.forEach((c,i)=>{let k=i;while(x.l[k][4]>L)k=x.l[k][5];for(let b=Math.round(c[2]*2);b<Math.round((c[2]+c[3])*2);b++)own[b]=k});
  const segs=[];own.forEach((k,b)=>{if(k===undefined)return;const s=segs[segs.length-1];if(s&&s[0]===k&&s[2]*2===b)s[2]=(b+1)/2;else segs.push([k,b/2,(b+1)/2])});TU.segs=segs;
  const z=k=>TU.mode=='depth'?zD(x.l[k][4]):zW(x.W[k]-1);let h='';
  for(let b=0;b<nb;b++){const st=segs.filter(s=>s[1]>=b*bpb&&s[1]<(b+1)*bpb);h+=`<div class="tb" style="min-height:62px"><span class="bn">${b+1}</span>`+(st.length?st.map(s=>{const k=s[0],c=x.l[k],q=z(k);return `<div class="sg" data-k="${k}" data-st="${s[1]}" style="background:${RAMP[q]};color:${INK[q]}" title="distance ${c[4]} · prepared by ${x.W[k]-1}"><div class="s" style="font-size:${[19,17.5,16,15,14,12.5,11.5][q]}px">${esc(transSym(c[0],x.tonic,x.mode))}</div><div class="n">${esc(c[1])}</div></div>`}).join(''):'<div class="cont">—</div>')+'</div>'}
  $('sgrid').innerHTML=h;$('tlv').textContent=`Level ${L} of ${x.maxD} · ${new Set(segs.map(s=>s[0])).size} chords`+(L==x.maxD?' (complete)':L==0?' (final tonic only)':'');
  if(TU.sel>=0){let k=TU.sel;while(x.l[k][4]>L)k=x.l[k][5];TU.sel=k;showPath(false)}else $('arcs').innerHTML=''}
function clearSel(){TU.sel=-1;const a=$('arcs');if(a)a.innerHTML='';document.querySelectorAll('.sg.path').forEach(e=>e.classList.remove('path'));const si=$('sinfo');if(si)si.innerHTML='Click a chord: arrows show the chain of its goals, up to the final tonic. <kbd>Esc</kbd> clears the arrows.'}
function showPath(sound){const x=TREEBY[TU.i],k0=TU.sel,ch=[k0];let k=k0;while(x.l[k][5]>=0){k=x.l[k][5];ch.push(k)}
  document.querySelectorAll('.sg.path').forEach(e=>e.classList.remove('path'));const gw=$('gw').getBoundingClientRect();
  const elFor=i=>{const all=[...$('sgrid').querySelectorAll(`.sg[data-k="${i}"]`)];const on=x.l[i][2];return all.find(e=>{const s=TU.segs.find(g=>g[0]==i&&g[1]==+e.dataset.st);return s&&s[1]<=on+1e-6&&on<s[2]})||all[0]};
  const pts=ch.map(i=>{const e=elFor(i);if(!e)return null;e.classList.add('path');const r=e.getBoundingClientRect();return[r.left-gw.left+r.width/2,r.top-gw.top+4]});
  let h='';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(!a||!b||(Math.abs(a[0]-b[0])<2&&Math.abs(a[1]-b[1])<2))continue;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),lift=Math.min(46,14+d*.12);
    h+=`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${((a[0]+b[0])/2).toFixed(1)} ${(Math.min(a[1],b[1])-lift).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="#D85A30" stroke-width="1.6" stroke-linecap="round" marker-end="url(#ah)"/>`}
  $('arcs').innerHTML=h;const bar=i=>Math.floor(x.l[i][2]/x.bpb)+1,sh=0;
  $('sinfo').innerHTML=`<b>${esc(transSym(x.l[k0][0],x.tonic,x.mode))}</b> (bar ${bar(k0)}) · distance to the final tonic: <b>${x.l[k0][4]}</b> · chords that prepare it: <b>${x.W[k0]-1}</b><br>`+ch.map(i=>`${esc(transSym(x.l[i][0],x.tonic,x.mode))} <span class="note">b.${bar(i)}</span>`).join(' → ')+`<div class="acts" style="margin-top:8px"><button id="pp">Play the chain of goals</button><button id="px">Clear arrows</button></div>`;
  $('pp').onclick=()=>play(ch.map(i=>({notes:x.l[i][6].map(n=>n+sh),beats:2,el:elFor(i)})),TU.bass);$('px').onclick=clearSel;
  if(sound){stopAll();chord(x.l[k0][6],audio().currentTime+.02,1.4,TU.bass)}}
window.addEventListener('resize',()=>{if(TU.view=='structure'&&TU.sel>=0&&$('gw'))showPath(false)});

/* ---------- global controls and routing ---------- */
$('bpm').oninput=e=>$('bpmo').textContent=e.target.value+' bpm';$('stop').onclick=stopAll;

function refreshAll(){if(!R.length)return;renderB();iAnth&&iAnth.refresh();eAnth&&eAnth.refresh();if(eAnth)renderList(true);bQuiz&&bQuiz.refresh();iQuiz&&iQuiz.refresh();eQuiz&&eQuiz.refresh()}
$('trans').onclick=()=>{transpose=!transpose;$('trans').classList.toggle('on',transpose);$('trans').setAttribute('aria-pressed',transpose);stopAll();refreshAll();if(SONGS&&TU.i>=0)renderTune()};
function setDeg(v){SHOWDEG=v;$('degs').classList.toggle('on',v);$('degs').setAttribute('aria-pressed',v);try{localStorage.setItem('jc-deg',v?'1':'0')}catch(e){}}
$('degs').onclick=()=>{setDeg(!SHOWDEG);refreshAll()};setDeg(SHOWDEG);
const VIEWS=['beginner','intermediate','expert','tune'];
function route(){if(!R.length)return;const h=location.hash.slice(1);let v=VIEWS.includes(h)?h:'beginner';const m=h.match(/^tune-(\d+)$/);if(m){v='tune';if(+m[1]!==TU.i){TU.i=+m[1];TU.sel=-1}}
  stopAll();VIEWS.forEach(x=>{$('v-'+x).hidden=x!=v});['beginner','intermediate','expert'].forEach(x=>$('nav-'+x).classList.toggle('on',x==v));$('nav-tune').classList.toggle('on',v=='tune');
  if(v=='intermediate'&&!iAnth)initIntermediate();if(v=='expert'&&!eAnth)initExpert();if(v=='tune')renderTune();window.scrollTo({top:0})}
['beginner','intermediate','expert'].forEach(x=>$('nav-'+x).onclick=()=>{location.hash=x});$('nav-tune').onclick=()=>{location.hash=TU.i>=0?'tune-'+TU.i:'tune'};
window.addEventListener('hashchange',route);
Promise.all([getData('tunes'),getData('cadenze')]).then(([t,r])=>{T=t;R=r;$('loading').hidden=true;initBeginner();route()})
 .catch(()=>{$('loading').textContent='Could not load the catalogue. Reload the page.'});
}
