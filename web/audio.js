// Self-contained, deterministic stereo synthesis. Pitches are sounding MIDI
// notes, including octave-transposing instruments. General MIDI programs are 0-based.
(() => {
  'use strict';
  const instruments = [
    ['piano','Piyano','Tuşlular',21,108,0,
      'Akustik piyanoda tuşa basınca keçe kaplı bir çekiç tellere vurur. Teller titreşince ses duyarsın.',
      'Gerçek piyanoda tuşa daha hızlı basınca ses güçlenir. Ekrandaki tuşlar basış hızını ölçmez.',
      'Piyanist sağ eliyle ezgiyi çalarken sol eliyle kalın sesler ekleyerek kendine eşlik edebilir.',
      'Ses tahtası tellerin titreşimini havaya iletir. Sağ pedal, tuşu bıraksan da tellerin çınlamasını sağlar.'],
    ['violin','Keman','Yaylılar',55,100,40,
      'Kemancı yayı bir telin üzerinde gezdirir. Yayın kılları teli titreştirir, gövde sesi güçlendirir.',
      'Kemancı yayı kullanmadan teli parmağıyla çekip bırakırsa kısa bir ses çıkar. Buna pizzicato denir.',
      'Birinci kemanlar ana ezgiyi çalarken ikinci kemanlar başka bir ezgiyle onlara cevap verebilir.',
      'Köprü, dört telin titreşimini gövdeye taşır. Burgular, tellerin gerginliğini ayarlayan küçük kollardır.'],
    ['viola','Viyola','Yaylılar',48,88,41,
      'Viyola kemandan biraz büyüktür. En kalın teline parmakla basmadan yay çekince Do sesi çıkar.',
      'Tele parmakla basmadan çıkan sese açık tel sesi denir. Viyolada bu sesler kalından inceye Do, Sol, Re, La’dır.',
      'Keman Sol, çello Do çalarken viyola arada Mi çalabilir. Üçünü birlikte dinleyince Do majör akoru duyarsın.',
      'Tuşe, tellerin altındaki uzun tahta şerittir. Çalgıcı sesi inceltmek için teli tuşeye bastırır.'],
    ['cello','Çello','Yaylılar',36,81,42,
      'Çellocu oturarak çalar ve çelloyu dizlerinin arasında tutar. Altındaki metal çubuk yere dayanır.',
      'Çellocu yayı yavaşça çekerken aynı teli uzun süre titreştirebilir. Yay yön değiştirirken sesi sürdürebilir.',
      'Çello çoğu zaman ezginin altındaki kalın sesleri çalar. Bazen de ana ezgiyi kemanlardan devralır.',
      'Yerdeki çubuğa pik denir. Köprü, telleri yukarıda tutar ve titreşimi ahşap gövdeye iletir.'],
    ['bass','Kontrbas','Yaylılar',28,67,43,
      'Kontrbas orkestranın en büyük yaylı çalgısıdır. Dört teli kalından inceye Mi, La, Re ve Sol seslerini verir.',
      'Cazda kontrbasçı teli parmağıyla çekip bırakır. Her vuruşta adım adım ilerleyen ezgiye yürüyen bas denir.',
      'Grubun en kalın seslerini çalar. Çello ile aynı ezgiyi daha kalından çalınca alt sesler belirginleşir.',
      'Gövdeyi yere dayayan çubuğa pik denir. Sapın üzerindeki dört tel yayla ya da parmakla çalınır.'],
    ['flute','Flüt','Tahta üflemeliler',60,96,73,
      'Flütçü havayı bir deliğin kenarına doğru üfler. Borunun içindeki hava titreşince ses çıkar.',
      'Flütçü “tü” der gibi dilini kullanarak notayı başlatır. Böylece art arda aynı sesi de ayırarak çalabilir.',
      'Flüt ince bir ezgiyi öne çıkarabilir. Flüt için beste yaparken çalgıcının nefes alacağı boşluklar bırak.',
      'Üfleme deliği başlık denen parçadadır. Gövdedeki kapaklar açılıp kapandıkça ses incelir veya kalınlaşır.'],
    ['clarinet','Si bemol klarnet','Tahta üflemeliler',50,94,71,
      'Kamış üfleyince titreşen ince bir şerittir. Yazılı Do, Si bemol duyulur. Ekranda duyduğun sesi seçersin.',
      'Klarnetçi nefesini kesmeden parmaklarının yerini değiştirirse bir sesten diğerine boşluk bırakmadan geçer.',
      'Kalın seslerde eşliğe dolgunluk katar. İnce seslerde ezgiyi öne çıkarır. İki Do tuşunu sırayla dinle.',
      'Ağızlığa bek denir. Bilezik kamışı ağızlıkta tutar. Aşağıda genişleyen uç ise kalaktır.'],
    ['oboe','Obua','Tahta üflemeliler',58,91,68,
      'Obuanın ağız ucunda iki ince kamış parçası karşı karşıya durur. Üfleyince ikisi birlikte titreşir.',
      'Obua az hava harcar. Çalgıcı yeni bir nefes almadan önce akciğerlerinde kalan havayı dışarı verir.',
      'Orkestra çoğu zaman önce obuadan La sesini dinler. Müzisyenler çalgılarını bu sese göre ayarlar.',
      'Ağızdaki çift kamış sesi başlatır. Gövdedeki metal tuşlar delikleri açıp kapatarak notayı değiştirir.'],
    ['bassoon','Fagot','Tahta üflemeliler',34,76,70,
      'Fagotun içindeki uzun hava yolu aşağı inip tekrar yukarı döner. Bu uzunluk kalın sesler çıkarmayı sağlar.',
      'Fagotçu dilini kısa aralıklarla kamışa dokundurup çekerek aynı notayı art arda belirgin biçimde çalar.',
      'Fagot, flüt ve obuanın altında kalın bir ezgi çalabilir. Çello ile aynı notaları çalınca sesleri birleşir.',
      'İki ince kamış parçası titreşir. Kıvrık metal boru bu titreşimi ahşap gövdenin içindeki havaya aktarır.'],
    ['trumpet','Trompet','Bakır üflemeliler',52,82,56,
      'Trompetçi dudaklarını ağızlıkta titreştirir. Böylece borunun içindeki hava da titreşir ve ses çıkar.',
      'Trompetçi aynı düğmelere basarken bile dudaklarını daha hızlı titreştirerek daha ince bir sese geçebilir.',
      'Kısa ve parlak seslerle bir bölümün girişini duyurur. Hafif çalındığında başka bir ezgiye eşlik edebilir.',
      'Piston denen üç düğmeden birine basınca hava ek bir borudan geçer. Yol uzadıkça ses kalınlaşır.'],
    ['horn','Korno','Bakır üflemeliler',34,77,60,
      'Kornonun uzun borusu kıvrılarak geniş bir ağızda biter. Çalgıcı sesi ayarlamak için sağ elini buraya koyar.',
      'Kornocu nefesini kesmeden dudaklarının titreşimini değiştirir. Böylece iki nota arasına sessizlik girmez.',
      'Korno, flüt ve trompetle iyi kaynaşır. İki korno farklı notaları uzun tutarak bir ezgiye eşlik edebilir.',
      'Geniş uca kalak denir. Sol elle kullanılan kollar, havayı farklı uzunlukta borulara yönlendirir.'],
    ['trombone','Trombon','Bakır üflemeliler',40,72,57,
      'Tromboncu dudaklarını titreştirir. U biçimindeki boruyu ileri uzattığında havanın geçtiği yol uzar.',
      'Tromboncu üflerken boruyu yavaşça uzatırsa ses kesilmeden kalınlaşabilir. Bu kaymaya glissando denir.',
      'Bir grup trombon, ayrı notaları birlikte çalarak akor kurar. Trompet ezgisine kalın seslerle karşılık verir.',
      'İleri geri hareket eden boruya sürgü denir. Çalgıcı ağızlığa üfler, ses geniş uçtan dışarı yayılır.'],
    ['harp','Arp','Telli çalgılar',23,103,46,
      'Arpçı teli parmağıyla çekip bırakır. Uzun ve kalın teller genellikle daha kalın ses verir.',
      'Arpçı bir akorun seslerini sırayla çalabilir. Buna arpej denir. Ekranda Do, Mi ve Sol’a sırayla bas.',
      'Arp, ezginin altında birbiri ardına çınlayan seslerle eşlik eder. Önceki tel çınlarken bir sonraki ses başlar.',
      'Konser arpında yedi pedal bulunur. Do pedalı, ince ve kalın Do tellerinin sesini birlikte değiştirir.'],
    ['guitar','Klasik gitar','Telli çalgılar',40,88,24,
      'Gitarist teli çekip bıraktığında tel titreşir. Sapta tele basınca titreşen bölüm kısalır ve ses incelir.',
      'Gitarist parmağını metal şeridin hemen gerisine koyup tele basar. Diğer eliyle aynı teli çekip bırakır.',
      'Gitarist başparmağıyla kalın telleri, diğer parmaklarıyla ince telleri çalarak ezgiye eşlik eder.',
      'Sap üzerindeki metal şeritlere perde demiri denir. Telleri tutan köprü titreşimi ahşap gövdeye iletir.'],
    ['xylophone','Ksilofon','Vurmalılar',65,108,13,
      'Ksilofonda yan yana dizili tahta çubuklar bulunur. Tokmakla bir çubuğa vurunca kısa, belirgin bir ses çıkar.',
      'Çalgıcı tokmağı vurduktan hemen sonra kaldırır. Böylece tokmak çubuğun titreşimini kesmez.',
      'Kısa sesleriyle ritmi belirginleştirir. Aynı çubuğa hızla tekrar tekrar vurmak uzun ses etkisi yaratır.',
      'Tahta çubukların altındaki borular sesi güçlendirir. Çubuklara vurmak için küçük tokmaklar kullanılır.'],
    ['drums','Davul seti','Vurmalılar',35,81,0,
      'Do2 bas davulu, Re2 trampeti, Fa♯2 kapalı hi-hat zilini çalar. Fa♯2, Fa2’nin hemen sağındaki siyah tuştur.',
      'Dört eşit vuruş say. Birde Do2, ikide Fa♯2, üçte Re2, dörtte yine Fa♯2 çal. Örnekteki ritmi duyacaksın.',
      'Bas davulun tok sesiyle trampetin keskin sesini sırayla dinle. Aralara zil sesi ekleyerek ritmi değiştir.',
      'Bas davula pedalla, trampete çubukla vurulur. Hi-hat, ayakla açılıp kapanan iki zildir.'],
    ['sax','Alto saksofon','Tahta üflemeliler',49,80,65,
      'Saksofonun gövdesi metaldir. Sesi ağızlıktaki ince kamış başlattığı için tahta üflemelilerden sayılır.',
      'Saksofoncu iki notayı tek nefeste çalabilir. Dilini kamışa kısa süre dokundurup çekerek notaları ayırabilir.',
      'Saksofon tek başına ezgiyi öne çıkarabilir. Birden fazla saksofon farklı sesleri birlikte çalarak akor kurar.',
      'Ağızlıkta kamışı tutan bir bilezik vardır. Gövde aşağı doğru genişler. Geniş uca kalak denir.'],
    ['electricbass','Bas gitar','Telli çalgılar',28,67,33,
      'Bas gitarda metal teller titreşir. Manyetik denen parçalar bu hareketi elektrik sinyaline çevirir.',
      'Bas gitarist işaret ve orta parmağıyla teli sırayla çeker. Tele yeniden dokunarak sesi istediği anda keser.',
      'Bas gitar davulun ritmini kalın notalarla izleyebilir. Bas davulla aynı anda bir Mi çalmayı dene.',
      'Standart bas gitarda dört tel bulunur. Gövdedeki düğmeler sesin gücünü ve rengini ayarlar.'],
    ['vibes','Vibrafon','Vurmalılar',53,89,11,
      'Metal çubuklara tokmakla vurunca uzun bir çınlama duyulur. Ksilofonun kısa sesleriyle karşılaştır.',
      'Vibrafoncu pedala basınca sesler uzar. Ayağını kaldırınca yumuşak bir şerit çubukların titreşimini keser.',
      'Birkaç çubuğa aynı anda vurunca akor duyulur. Sesler çınlamayı sürdürürken başka bir çalgı ezgiyi çalabilir.',
      'Çubukların altında sesi güçlendiren borular vardır. Boruların içindeki diskler dönünce ses dalgalanır.'],
    ['organ','Boru orgu','Tuşlular',36,96,19,
      'Boru orgunda bir tuşa basınca hava borulara yönelir. Orgcu tuşu basılı tuttuğu sürece ses devam eder.',
      'Orgcu bir tuşu bırakırken hemen diğerine basarak iki sesi araya boşluk girmeden birbirine bağlar.',
      'Orgcu elleriyle ezgiyi ve eşliği çalarken ayaklarıyla da kalın sesler ekleyebilir.',
      'El klavyelerinin altında ayakla çalınan bir klavye vardır. Düğmeler hangi boruların ses vereceğini seçer.'],
    ['electricguitar','Elektro gitar','Telli çalgılar',40,88,27,
      'Metal telin titreşimini manyetik denen parça elektrik sinyaline çevirir. Bu sinyali yükseltip hoparlörden duyarsın.',
      'Teli pena denen küçük parçayla çekip bırak. Avucunun kenarını köprüye yakın bir yerde tellere değdirerek sesi kısalt.',
      'Grupta kısa akorlarla ritme katılabilir veya tek seslerle ezgiyi çalabilir. Burada temiz bir gitar sesi duyarsın.',
      'Sapta perde demirleri, gövdede tellerin altında manyetikler bulunur. Köprü tellerin bir ucunu gövdeye bağlar.'],
    // General MIDI has no ukulele program. Use nylon guitar only for score interchange.
    ['ukulele','Ukulele','Telli çalgılar',60,81,24,
      'Dört telli küçük bir çalgı. Burada ince Sol akordu kullanıyoruz. Teller üstten alta Sol, Do, Mi, La. En kalın ses Do.',
      'Parmağının ucuyla dört teli sırayla çek. Sol telinden Do teline geçtiğinde sesin kalınlaştığını duy.',
      'Kısa, parlak akorlar şarkı söylerken ritmi korumaya yardım eder. Her vuruşta parmağını tellerin üzerinden geçir.',
      'Burgular telleri gerer veya gevşetir. Telin titreşimi köprüden gövdenin önündeki ince tahtaya geçer.'],
    ['accordion','Akordeon','Tuşlular',53,89,21,
      'İki elin arasındaki katlı bölüme körük denir. Körüğü hareket ettirip bir tuşa basınca hava metal dilleri titreştirir.',
      'Bir tuşu basılı tut. Körüğü yavaşça aç, sonra hava akışını artır. Sesin nasıl güçlendiğini dinle.',
      'Sağ el ezgiyi çalarken sol el kalın sesler ve akorlarla eşlik edebilir. Burada sağ elin seslerini deniyorsun.',
      'Piyano tipi akordeonda sağda tuşlar, solda düğmeler vardır. Ortadaki körük havayı içeri çekip dışarı iter.'],
    ['recorder','Blok flüt','Tahta üflemeliler',72,98,74,
      'Ağızlıktaki dar kanal nefesini keskin bir kenara yönlendirir. İçerideki hava titreşir. Soprano blok flütü dinle.',
      'Üstteki delikleri sol elinle kapat. İnce bir hava akışıyla “dü” der gibi üfle. Parmaklarını tek tek kaldır.',
      'Soprano blok flüt ince sesiyle ezgiyi duyurur. Cümle aralarında kısa boşluklar bırak ki çalgıcı nefes alabilsin.',
      'Ağızlıktaki blok hava kanalını oluşturur. Gövdenin arkasında başparmak deliği, önünde yedi parmak yeri vardır.'],
    ['tuba','Tuba','Bakır üflemeliler',28,58,58,
      'Dudaklarını ağızlıkta titreştirdiğinde tubanın uzun, kıvrımlı borusundaki hava da titreşir. Kalın bir ses duyarsın.',
      'Bir ses için düzenli hava ver. Çalgının düğmelerine basınca hava yolu uzar. Dudaklarını da ayarlayarak notayı değiştir.',
      'Tuba orkestrada akorların kalın seslerini güçlendirir. Kısa notalarla davul ritmine de eşlik edebilir.',
      'Ağızlık sesi başlatmaya yardım eder. Valfler havayı ek borulara yöneltir. Ses, kalak denen geniş uçtan yayılır.'],
    ['marimba','Marimba','Vurmalılar',45,96,12,
      'Tokmakla ahşap çubuğa vurunca çubuk titreşir. Altındaki boruda bulunan hava da titreşir ve sesi güçlendirir.',
      'İki tokmağı sırayla kullan. Vurunca tokmağı geri kaldır ki çubuk serbestçe titreşsin. Aynı sesi hızla tekrarlamayı dene.',
      'Kalın çubuklar yumuşak seslerle eşlik eder. İnce çubuklarla ezgi çalabilirsin. Burada iki tokmakla çalmayı dene.',
      'İki sıra çubuk piyanonun beyaz ve siyah tuşları gibi dizilir. Altlarında rezonatör denen borular bulunur.']
  ].map(([id,name,family,low,high,gm,info,technique,role,parts]) =>
    ({id,name,family,low,high,gm,info,technique,role,parts}));
  const catalogue = new Map(instruments.map(i => [i.id,i]));
  const RATE = 44100;
  const PPQ = 480;
  const TAU = 2*Math.PI;
  const clamp = (n,lo,hi,def=0) => Number.isFinite(n) ? Math.min(hi,Math.max(lo,n)) : def;
  const level = n => clamp(n,0,1,0.8);
  const frequency = n => 440 * 2 ** ((n-69)/12);

  // One timing grid for the player, the waveform and both score formats.
  function readProject(p) {
    const bpm = clamp(p.bpm,20,400,90);
    const meter = Math.round(clamp(p.meter,1,32,4));
    const bars = Math.round(clamp(p.bars,1,1024,1));
    const ticks = bars * meter * PPQ;
    const solo = p.tracks.some(t => t.solo);
    const tracks = p.tracks.filter(t => !t.mute && (!solo || t.solo) && level(t.volume) > 0).map(t => {
      const instrument = catalogue.get(t.instrument) || instruments[0];
      const notes = [];
      for (const n of t.notes) {
        const start = Math.round(n.at*PPQ);
        const end = Math.min(ticks,Math.round((n.at+n.duration)*PPQ));
        if (!(start >= 0 && end > start && level(n.velocity) > 0)) continue;
        notes.push({ start,end,pitch:Math.round(clamp(n.pitch,0,127,60)),velocity:level(n.velocity) });
      }
      notes.sort((a,b) => a.start-b.start || b.end-a.end || a.pitch-b.pitch);
      const pizzicato = t.pizzicato===true && Object.hasOwn(plucked,instrument.id);
      return { instrument, pizzicato, pan:clamp(t.pan,-1,1), volume:level(t.volume), notes };
    });
    return { title:String(p.title || 'Beste'), bpm, meter, bars, ticks, tracks };
  }

  // Wind and bow models. Each profile describes the source spectrum, rise
  // time, vibrato depth (cents), breath/bow noise and a body resonance in Hz.
  const sustained = {
    violin:  [[1,.82,.58,.68,.35,.39,.28,.24,.16,.12,.17,.09,.09,.05,.06,.03], .046,13,.055,2700],
    viola:   [[1,.90,.68,.41,.38,.43,.24,.16,.15,.16,.09,.11,.07,.06,.04,.03], .058,11,.044,1900],
    cello:   [[1,1.10,.73,.51,.46,.29,.39,.22,.15,.14,.14,.10,.12,.08,.08,.04], .068,12,.041,1170],
    bass:    [[.8,1.12,.96,.76,.64,.45,.33,.28,.15,.16,.09,.12,.10,.08,.07,.04], .078,6,.04,470],
    flute:   [[1,.25,.11,.04,.022,.012,.01], .043,9,.062,1220],
    clarinet:[[1,.056,.68,.033,.33,.039,.21,.03,.10,.023,.07,.021,.04], .026,3,.021,1450],
    oboe:    [[.58,.74,1,.76,.48,.34,.29,.26,.21,.13,.09,.065,.04,.014], .032,12,.025,1250],
    bassoon: [[.72,.83,.88,.76,.65,.44,.24,.17,.13,.10,.08,.04,.022,.02], .05,7,.03,580],
    trumpet: [[.88,1,.97,.85,.69,.58,.54,.39,.32,.27,.19,.145,.082,.071,.06], .024,5,.02,2040],
    horn:    [[1,.88,.60,.40,.25,.18,.12,.07,.042,.03,.018], .061,3,.021,750],
    trombone:[[1,.96,.91,.68,.59,.46,.39,.29,.22,.16,.13,.11,.08,.045,.03], .039,4,.024,1070],
    sax:     [[1,.52,.73,.67,.46,.29,.28,.19,.15,.17,.08,.075,.06,.05], .036,13,.038,1500],
    organ:   [[1,.54,.21,.27,.066,.084,.017,.052,.013,.017,.009,.012], .015,0,.003,0],
    accordion:[[1,.49,.36,.33,.41,.26,.24,.18,.08,.15,.087,.15,.08,.057], .033,0,.012,2340],
    recorder:[[1,.072,.18,.038,.047,.012,.022,.008], .019,2,.044,2150],
    tuba:    [[.72,1,.84,.51,.30,.21,.134,.073,.042,.035,.025,.018], .09,2,.014,290]
  };
  const TABLE = 2048;
  const mask = TABLE-1;
  const sine = Float32Array.from({length:TABLE}, (_,i) => Math.sin(i*TAU/TABLE));
  const spectra = new Map();
  function spectrum(id,f) {
    const key = id + Math.round(f*100);
    if (spectra.has(key)) return spectra.get(key);
    const [harmonics,,,,resonance] = sustained[id];
    const core = new Float32Array(TABLE), upper = new Float32Array(TABLE);
    let power = 0;
    harmonics.forEach((amount,index) => {
      const h = index+1, hz = h*f;
      if (hz >= RATE*.43) return; // Leave headroom under Nyquist for pitch modulation.
      const distance = resonance ? Math.log2(hz/resonance) : 9;
      const weight = amount * (1 + .74*Math.exp(-distance*distance*3)) / (1 + (hz/8100)**2);
      const shift = (57*h*h + 39*h) & mask;
      const target = h <= 3 ? core : upper;
      power += weight*weight;
      for (let i=0; i<TABLE; i++) target[i] += weight*sine[(i*h+shift)&mask];
    });
    const result = {core,upper,gain:.42/Math.sqrt(power)};
    if (spectra.size >= 128) spectra.delete(spectra.keys().next().value);
    spectra.set(key,result);
    return result;
  }
  // The seed is local to the note, so that a second render and live playback
  // agree, even if a different number of frames is rendered at a time.
  function noiseGenerator(seed) {
    let state = seed | 1;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return state/2147483648;
    };
  }
  function blownOrBowed(id,f,velocity,random,age) {
    const {core,upper,gain} = spectrum(id,f);
    const [,rise,cents,air] = sustained[id];
    const vibrato = cents*Math.LN2/1200;
    const rate = (5.1+random()*.38)*TABLE/RATE;
    const phaseStep = f*TABLE/RATE;
    // Two slightly detuned reeds beat against each other on the accordion.
    const reedOffset = id==='accordion' ? phaseStep*(2**(7/1200)-1) : 0;
    const delay = .16*RATE;
    const attack = (rise*(1.18-.35*velocity))*RATE;
    let phase = random()*0.5*TABLE+TABLE, lfo = 0, breath = 0, low = 0, slow = 0;
    if (age) {
      phase = (phase + age*phaseStep) % TABLE;
      lfo = age*rate;
    }
    return (buf,count,elapsed) => {
      for (let i=0; i<count; i++) {
        const frame = elapsed+i;
        const a = Math.min(1,frame/attack);
        const v = Math.min(1,frame/delay);
        const l = sine[lfo & mask];
        const mod = vibrato*v*(l+.16*sine[(lfo*.51+201)&mask]);
        breath += (random()-breath)*.42;
        low += (breath-low)*.15;
        slow += (low-slow)*.012;
        phase = (phase + phaseStep*(1+mod+slow*.004-(1-a)*vibrato)) % TABLE;
        lfo += rate;
        const p = phase | 0, q = (p+1)&mask, d = phase-p;
        const bright = (.50+.54*velocity)*(.54+.46*a) + v*l*.037;
        let tone = core[p] + d*(core[q]-core[p]) + (upper[p]+d*(upper[q]-upper[p]))*bright;
        if (reedOffset) {
          const second = (phase + (frame+1)*reedOffset) % TABLE;
          const r = second | 0, s = (r+1)&mask, a2 = second-r;
          const reed = core[r] + a2*(core[s]-core[r]) + (upper[r]+a2*(upper[s]-upper[r]))*bright;
          tone = .76*tone + .37*reed;
        }
        const airSound = (breath-low)*air*(1+3.8*(1-a));
        buf[i] = (gain*tone + airSound)*a*(2-a)*(1+mod*4);
      }
    };
  }

  // Struck and plucked voices are banks of individually damped modes.
  // Inharmonic partials model string stiffness and shorter-sounding upper modes.
  const strings = {
    piano:       [[1,.58,.34,.28,.19,.12,.17,.07,.045,.052,.04,.023],1.63,.00019,.0028],
    harp:        [[1,.49,.25,.16,.12,.09,.06,.07,.04,.03,.017],2.05,.000052,.0035],
    guitar:      [[1,.65,.37,.12,.044,.17,.14,.087,.022,.017,.055,.031],1.18,.000039,.0022],
    electricguitar:[[1,.84,.51,.20,.053,.23,.155,.023,.07,.08,.11,.063,.038],2.28,.000018,.0014],
    ukulele:     [[1,.42,.29,.19,.095,.052,.146,.08,.051,.03],.54,.000076,.0018],
    electricbass:[[1,.85,.53,.13,.09,.14,.073,.045,.031,.021],1.45,.000025,.0042]
  };
  // A finger releases the string once. Each body adds a short low resonance
  // (last column, Hz). The bass uses these modes only without a matching sample.
  const plucked = {
    violin:[[1,.68,.50,.31,.18,.06,.11,.09,.06,.042],.34,.000041,.0018,278],
    viola: [[1,.58,.36,.15,.07,.17,.14,.08,.03,.02],.39,.000052,.0021,224],
    cello: [[1,.92,.50,.23,.10,.12,.07,.04,.032],.47,.000064,.0028,98],
    bass:  [[1,1.08,.68,.34,.15,.08,.042,.02],.52,.000083,.0036,63]
  };
  function resonators(id,pitch,f,velocity,random,age,pizzicato) {
    const modes = [];
    let rise = .002, hiss = 0, noiseTime = .014, bandwidth = .52, wobble = false;
    const add = (hz,gain,seconds) => {
      if (hz > RATE*.43 || hz <= 0) return;
      const angle = TAU*hz/RATE;
      const decay = Math.exp(-1/(RATE*seconds));
      // Seek directly to two consecutive samples of the decaying mode.
      // This avoids both a fresh attack and replaying the discarded music.
      const amplitude = age ? gain*Math.exp(-age/(RATE*seconds)) : gain;
      modes.push({k:2*Math.cos(angle)*decay, k2:decay*decay,
        x:Math.sin(angle*age)*amplitude, y:Math.sin(angle*(age-1))*amplitude/decay});
    };
    const string = pizzicato ? plucked[id] : strings[id];
    if (string) {
      const [amps,lifetime,stiffness,start,body] = string;
      rise = start;
      const length = lifetime * clamp((235/f)**.32,.3,1.75);
      amps.forEach((amp,index) => {
        const n = index+1;
        const hz = n*f*Math.sqrt((1+stiffness*n*n)/(1+stiffness));
        const fall = length/(1 + .23*index + .024*index*index);
        const g = amp*.44*(index ? .32+.72*velocity : 1);
        if (id==='piano' && f > 60 && n <= 6) {
          // Very slightly detuned unisons give a piano its changing decay.
          add(hz,g*.62,fall);
          add(hz*1.00093,g*.38,fall*1.08);
        } else add(hz,g,fall);
      });
      if (pizzicato) {
        add(body,.12,.057);
        hiss = .095*velocity;
        noiseTime = .009;
      } else if (id==='electricguitar') {
        // Bright pick transient and long sustain through a clean pickup.
        add(2840,.043,.018);
        hiss = .105*velocity;
        noiseTime = .005;
      } else if (id==='ukulele') {
        add(432,.12,.052);
        add(746,.07,.033);
        hiss = .09*velocity;
      } else if (id==='piano') {
        add(f*1.005,.132,.076);
        add(1850,.029,.012);
        hiss = .065*velocity;
      } else {
        add(f*2.02,.066,.048);
        hiss = id==='guitar' ? .078 : .035;
      }
    } else if (id==='marimba') {
      // A yarn mallet excites the tuned bar modes (roughly 1:4:10).
      const dur = .95*clamp((300/f)**.65,.18,1.7);
      add(f,.58,dur);
      add(f*4,.13*velocity,dur*.23);
      add(f*10,.07*velocity,dur*.08);
      add(f*1.014,.10,.070);
      rise = .0025;
      hiss = .037*velocity;
      noiseTime = .007;
    } else if (id==='xylophone' || id==='vibes') {
      wobble = id==='vibes';
      const dur = (wobble ? 2.3 : .27)*clamp((520/f)**.4,.45,1.5);
      add(f,.56,dur);
      add(f*(wobble ? 4 : 3),.21,dur*.25);
      add(f*(wobble ? 9.21 : 6.54),.14,dur*.087);
      add(f*11.1,.065,.023);
      add(1460,.073,.009);
      rise = .00065;
      hiss = .064;
      noiseTime = .008;
    } else if (pitch===35 || pitch===36) {
      const base = pitch===36 ? 55 : 48;
      add(base,.82,.122); add(base*1.12,.27,.044); add(base*2.18,.3,.023); add(490,.16,.009);
      hiss = .36; noiseTime = .006; rise = .0006;
    } else if ([37,38,39,40].includes(pitch)) {
      const base = pitch===40 ? 224 : 184;
      add(base,.42,.076); add(base*1.76,.24,.039); add(base*3.05,.11,.018);
      hiss = .91; noiseTime = pitch===37 ? .024 : .092; bandwidth = .75; rise = .0005;
    } else if ([42,44,46,49,51,52,53,55,57,59].includes(pitch)) {
      const t = pitch===42 || pitch===44 ? .051 : pitch===46 ? .22 : .56;
      for (const hz of [3011,4115,4702,6378,7292,9032,11104]) add(hz,.037,t*.86);
      hiss = .48; noiseTime = t; bandwidth = 1; rise = .0004;
    } else {
      const root = 79 * 2**((pitch-41)/15);
      add(root,.58,.148); add(1.59*root,.31,.092); add(2.14*root,.18,.074); add(2.89*root,.1,.043);
      hiss = .19; noiseTime = .014;
    }
    const noiseDecay = Math.exp(-1/(noiseTime*RATE));
    if (age) hiss *= Math.exp(-age/(noiseTime*RATE));
    let noisy = 0, dark = 0;
    return (buf,count,elapsed) => {
      buf.fill(0,0,count);
      for (const m of modes) {
        let {x,y,k,k2} = m;
        for (let i=0; i<count; i++) {
          const v = k*x-k2*y;
          y = x; x = v;
          buf[i] += v;
        }
        m.x = x; m.y = y;
      }
      for (let i=0; i<count; i++) {
        if (hiss > .00001) {
          noisy += (random()-noisy)*bandwidth;
          dark += (noisy-dark)*(bandwidth===1 ? .78 : .18);
          buf[i] += (noisy-dark)*hiss;
          hiss *= noiseDecay;
        }
        if (wobble) buf[i] *= .88 + .12*sine[((elapsed+i)*TABLE*5/RATE)&mask];
        if (elapsed+i < rise*RATE) buf[i] *= (elapsed+i)/(rise*RATE);
      }
    };
  }

  const BLOCK = 4096;
  // Short, damped reflections provide a little room around otherwise dry
  // acoustic voices. Independent delay lines preserve a fully panned track.
  function room(length) {
    const line = new Float32Array(length);
    let index = 0, damp = 0;
    return x => {
      damp += .57*(line[index]-damp);
      line[index] = x + .37*damp;
      index = (index + 1) % length;
      return damp;
    };
  }
  // A brief wooden tick with a brighter, louder downbeat. Only the live
  // region player requests these, never the project or export formats.
  function metronomeTick(accent) {
    const hz = accent ? 1710 : 1160;
    const strength = accent ? .54 : .31;
    return Float32Array.from({length:Math.round(.05*RATE)},(_,i)=>{
      const t = i/RATE, a = TAU*hz*t;
      return strength*Math.min(1,t/.0004)*Math.exp(-t/.007)*
        (Math.sin(a)+.38*Math.exp(-t/.003)*Math.sin(2.73*a));
    });
  }
  const clickSamples = [metronomeTick(false),metronomeTick(true)];
  function createRenderer(piece, ringOut=false) {
    const frame = ticks => Math.round(ticks*RATE*60/(piece.bpm*PPQ));
    let frames = frame(piece.ticks);
    const from = piece.fromTick || 0;
    let clickBeat = Math.ceil(from/PPQ);
    const queue = [];
    // Small ensembles keep each player's individual breath and vibrato.
    // In large sections render an exact unison once, with the stereo power
    // of the participating players. Timings and parts in the score stay intact.
    const unisons = piece.tracks.filter(t=>t.notes.length).length >= 20 ? new Map() : null;
    for (const {instrument,volume,pan,notes,pizzicato} of piece.tracks) {
      const {id} = instrument;
      const left = pan===1 ? 0 : Math.cos((pan+1)*Math.PI/4)*volume;
      const right = Math.sin((pan+1)*Math.PI/4)*volume;
      for (const n of notes) {
        const start = frame(n.start);
        const off = frame(n.end);
        const release = id==='drums' ? .18 : strings[id] || id==='vibes' || id==='marimba' ? .17 : .082;
        const naturalEnd = off + Math.round(release*RATE);
        // Preserve exact measure lengths for loops and rendered files.
        if (ringOut) frames = Math.max(frames,naturalEnd);
        const end = Math.min(frames,naturalEnd);
        if (end <= start) continue;
        const {pitch,velocity} = n;
        const key = unisons && id+':'+pizzicato+':'+start+':'+off+':'+pitch+':'+velocity;
        const existing = unisons?.get(key);
        if (existing) {
          existing.loudest = Math.max(existing.loudest,volume);
          existing.left = Math.hypot(existing.left,left);
          existing.right = Math.hypot(existing.right,right);
          continue;
        }
        const voice = {id,start,off,end,left,right,pitch,velocity,pizzicato,loudest:volume};
        queue.push(voice);
        unisons?.set(key,voice);
      }
    }
    if (unisons) {
      for (const voice of queue) {
        // Softly approach +6 dB over the loudest player. A common factor
        // keeps left/right balance and leaves a hard-panned channel silent.
        const ratio = Math.hypot(voice.left,voice.right)/voice.loudest;
        if (ratio<=1) continue;
        const gain = 2/Math.sqrt(3+ratio*ratio);
        voice.left *= gain;
        voice.right *= gain;
      }
    }
    queue.sort((a,b) => a.start-b.start);
    const live = new Set();
    let position = 0, next = 0;
    const mono = new Float32Array(BLOCK);
    const left = new Float32Array(BLOCK), right = new Float32Array(BLOCK);
    const l1 = room(743), l2 = room(1553), r1 = room(853), r2 = room(1453);
    function read() {
      const count = Math.min(BLOCK,frames-position);
      left.fill(0); right.fill(0);
      while (next < queue.length && queue[next].start < position+count) {
        const voice = queue[next++];
        const {id,pitch,velocity,start} = voice;
        const random = noiseGenerator(frame(from) + start + 2309*pitch + 87*next);
        const f = frequency(pitch);
        const age = Math.max(0,-start);
        const pcm = id==='drums' ? globalThis.StudioKit?.get(pitch) :
          id==='bass' && voice.pizzicato ? globalThis.StudioBass?.get(pitch) : null;
        // Use the same recorded attack and release for audition, the live
        // transport and export. A seek into a note starts at its current age.
        voice.fill = pcm ? (buf,len,elapsed)=>{
          const count=Math.max(0,Math.min(len,pcm.length-elapsed));
          if (count) buf.set(pcm.subarray(elapsed,elapsed+count));
          buf.fill(0,count,len);
        } : sustained[id] && !voice.pizzicato ? blownOrBowed(id,f,velocity,random,age)
          : resonators(id,pitch,f,velocity,random,age,voice.pizzicato);
        live.add(voice);
      }
      for (const v of live) {
        const elapsed = Math.max(0,position-v.start);
        const first = Math.max(0,v.start-position);
        const len = Math.min(position+count,v.end) - (position+first);
        v.fill(mono,len,elapsed);
        const release = Math.max(1,Math.min(v.end-v.start,Math.max(v.end-v.off,Math.round(.012*RATE))));
        for (let i=0; i<len; i++) {
          const j = first+i;
          const e = Math.min(1,(v.end-position-j)/release);
          const entry = v.start<0 ? Math.min(1,(position+j)/(.003*RATE)) : 1;
          const value = mono[i]*v.velocity*e*e*entry;
          left[j] += v.left*value;
          right[j] += v.right*value;
        }
        if (position+count >= v.end) {
          live.delete(v);
          v.fill = null;
        }
      }
      // Count from the piece's bar lines even for a fractional selection.
      while (piece.click && clickBeat*PPQ < from+piece.ticks) {
        const start = frame(clickBeat*PPQ-from);
        if (start >= position+count) break;
        const tick = clickSamples[clickBeat%piece.meter===0 ? 1 : 0];
        const end = Math.min(frames,start+tick.length);
        for (let j=Math.max(position,start); j<Math.min(end,position+count); j++) {
          const value = tick[j-start]*Math.min(1,(end-j)/(.002*RATE));
          left[j-position] += value;
          right[j-position] += value;
        }
        if (end>position+count) break;
        clickBeat++;
      }
      // Smooth symmetric limiter to keep large ensembles clear of hard clipping.
      for (let i=0; i<count; i++) {
        const tail = Math.min(1,(frames-position-i)/(.015*RATE));
        const l = left[i]  + tail*(.105*l1(left[i]) + .073*l2(left[i]));
        const r = right[i] + tail*(.105*r1(right[i]) + .073*r2(right[i]));
        left[i] = .98*l/Math.sqrt(1+l*l);
        right[i] = .98*r/Math.sqrt(1+r*r);
      }
      position += count;
      return {left,right,count};
    }
    return {frames,read};
  }

  let context, transport, audition, keyBus;
  const voices = new Map();
  // Sum independently timed keys without stepping the level of held notes
  // down whenever a new note starts. Only peaks need soft limiting.
  function keyOutput(ac) {
    if (!keyBus) {
      const limiter = ac.createWaveShaper();
      limiter.curve = Float32Array.from({length:4097}, (_,i) => {
        const x = (i-2048)/256;
        return x/Math.sqrt(1+x*x);
      });
      keyBus = ac.createGain();
      keyBus.gain.value = 1/8;
      keyBus.connect(limiter);
      limiter.connect(ac.destination);
    }
    return keyBus;
  }
  const noop = () => {};
  function halt(player) {
    if (!player || player.ended) return;
    player.ended = true;
    clearTimeout(player.timer);
    const now = context.currentTime;
    player.bus.gain.setTargetAtTime(0,now,.003);
    for (const src of player.nodes) src.stop(now+.018);
    setTimeout(() => player.bus.disconnect(),50);
  }
  function stop() {
    halt(transport); halt(audition);
    for (const voice of voices.values()) halt(voice);
    voices.clear();
    transport = audition = null;
  }
  function run(piece,onBeat,onEnd,{key=false,ringOut=false,loop=false,intro=null}={}) {
    if (!context || context.state==='closed') {
      keyBus = null;
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) throw new Error('Bu tarayıcı ses çalmayı desteklemiyor.');
      try {
        context = new Audio({sampleRate:RATE, latencyHint:'interactive'});
      } catch {
        context = new Audio();
      }
    }
    const ac = context;
    const player = {bus:ac.createGain(),nodes:new Set(),timer:0,ended:false};
    player.bus.connect(key ? keyOutput(ac) : ac.destination);
    const from = (piece.fromTick || 0)/PPQ;
    const span = piece.ticks/PPQ;
    const period = span*60/piece.bpm;
    const resume = intro ? (piece.ticks-intro.ticks)*60/(PPQ*piece.bpm) : 0;
    let sent = 0, origin, beat = 0, lead = 0;
    let renderer,frames,speed,cache;
    function begin(segment) {
      renderer = createRenderer(segment,ringOut);
      frames = renderer.frames;
      // A beat seldom spans an exact whole number of samples. Match the
      // clock even for tiny loops, with no cumulative frame rounding error.
      const seconds = segment.ticks*60/(PPQ*segment.bpm);
      speed = loop ? frames/(RATE*seconds) : 1;
      // Cache a short loop during its first pass, then let Web Audio repeat
      // it directly. Longer regions stream with bounded memory on every pass.
      cache = loop && !intro && frames<=12*RATE ? ac.createBuffer(2,frames,RATE) : null;
    }
    begin(intro||piece);
    player.position = () => {
      const elapsed = origin===undefined ? 0 : Math.max(0,ac.currentTime-origin);
      if (!loop) return from+Math.min(span,elapsed*piece.bpm/60);
      const phase = (elapsed+resume)%period;
      return from+(period-phase<1e-9 ? 0 : phase*piece.bpm/60);
    };
    function finish() {
      if (player.ended) return;
      player.ended = true;
      player.bus.disconnect();
      onEnd();
    }
    function pump() {
      if (player.ended) return;
      if (origin !== undefined && !loop) {
        const elapsed = ac.currentTime-origin;
        const current = Math.min(piece.bars*piece.meter-1, Math.floor(elapsed*piece.bpm/60));
        while (beat < current && !player.ended) onBeat(++beat);
        if (player.ended) return;
        if (elapsed >= frames/RATE) return finish();
      }
      // Schedule against the audio clock, not the interval between UI frames.
      const horizon = ac.currentTime+.26;
      while ((loop || sent<frames) && (origin===undefined || origin+lead+sent/(RATE*speed)<horizon)) {
        if (intro && sent===frames) {
          // A resume cursor affects just the first pass, not the loop bounds.
          intro = null;
          lead = period-resume;
          sent = 0;
          begin(piece);
        }
        const cursor = sent%frames;
        let buffer = cache, length = frames;
        if (!cache || sent<frames) {
          if (sent && cursor===0) renderer = createRenderer(piece);
          const {left,right,count} = renderer.read();
          length = count;
          if (!cache || count!==frames) buffer = ac.createBuffer(2,count,RATE);
          buffer.getChannelData(0).set(left.subarray(0,count));
          buffer.getChannelData(1).set(right.subarray(0,count));
          if (cache && buffer!==cache) {
            cache.getChannelData(0).set(left.subarray(0,count),cursor);
            cache.getChannelData(1).set(right.subarray(0,count),cursor);
          }
        }
        const src = ac.createBufferSource();
        src.buffer = buffer;
        src.loop = buffer===cache;
        if (loop && src.playbackRate) src.playbackRate.value = speed;
        src.connect(player.bus);
        player.nodes.add(src);
        src.onended = () => { player.nodes.delete(src); src.disconnect(); };
        if (origin===undefined) origin = ac.currentTime+.018;
        const start = origin + lead + sent/(RATE*speed);
        const offset = Math.max(0,ac.currentTime-start)*speed;
        if (src.loop) {
          src.start(start,offset%(length/RATE));
          return;
        }
        if (offset < length/RATE) src.start(start,offset);
        else { player.nodes.delete(src); src.disconnect(); }
        sent += length;
      }
      player.timer = setTimeout(pump,22);
    }
    if (ac.state !== 'running') ac.resume().then(pump,finish);
    else pump();
    return player;
  }
  function play(project,onBeat=noop,onEnd=noop,{loop=false}={}) {
    stop();
    transport = run(readProject(project),onBeat,onEnd,{ringOut:!loop});
    onBeat(0);
  }
  function playRegion(project,{from=0,to,start,loop=false,click=false,onEnd=noop}={}) {
    stop();
    const piece = readProject(project);
    const first = Math.round(clamp(from*PPQ,0,piece.ticks));
    const last = Math.round(clamp(to*PPQ,0,piece.ticks,piece.ticks));
    if (last<=first) {
      // Keep completion asynchronous just like a sounding region. The caller
      // can finish setting its playback state or cancel it with stop().
      const empty = {ended:true,position:()=>first/PPQ};
      transport = empty;
      Promise.resolve().then(()=>{ if (transport===empty) onEnd(); });
      return;
    }
    const cursor = Math.round(start*PPQ);
    const resume = cursor>first && cursor<last;
    function region(at) {
      const tracks = piece.tracks.map(track=>({
        ...track,
        // A negative onset records a note already sounding at the cursor.
        notes:track.notes.filter(n=>n.end>at && n.start<last)
          .map(n=>({...n,start:n.start-at,end:Math.min(n.end,last)-at}))
      }));
      return {...piece,tracks,fromTick:at,ticks:last-at,click};
    }
    const intro = loop && resume ? region(cursor) : null;
    transport = run(region(!loop && resume ? cursor : first),noop,onEnd,{loop,ringOut:!loop,intro});
  }
  function previewPiece(instrument,notes,bpm,pizzicato) {
    // The editor stores durations in beats. Keep the original length of each
    // voice even when the next key uses a different duration.
    const events = notes.map(({pitch,duration,velocity}) => ({
      pitch,velocity,at:0,duration:clamp(duration*60/bpm,.04,30,.65)
    }));
    const length = Math.max(...events.map(n=>n.duration))+.18;
    const piece = readProject({bpm:60,meter:1,bars:Math.ceil(length),tracks:[
      {instrument,pizzicato,volume:.85,notes:events}
    ]});
    piece.ticks = Math.round(length*PPQ);
    return piece;
  }
  function releaseNote(pitch) {
    halt(voices.get(pitch));
    voices.delete(pitch);
  }
  function previewNote(instrument,note,bpm,pizzicato=false) {
    halt(audition);
    releaseNote(note.pitch);
    const voice = run(previewPiece(instrument,[note],bpm,pizzicato),noop,()=>{
      if (voices.get(note.pitch)===voice) voices.delete(note.pitch);
    },{key:true});
    voices.set(note.pitch,voice);
  }
  function previewChord(instrument,notes,bpm,pizzicato=false) {
    stop();
    if (notes.length) audition = run(previewPiece(instrument,notes,bpm,pizzicato),noop,noop);
  }
  function preview(instrumentId,pitches,durationSec=.65,pizzicato=false) {
    const values = Array.isArray(pitches) ? pitches : [pitches];
    previewChord(instrumentId,values.map(pitch=>({pitch,duration:durationSec,velocity:.84})),60,pizzicato);
  }

  async function wav(project,{signal}={}) {
    const renderer = createRenderer(readProject(project));
    const length = renderer.frames*4;
    if (length > 0xffffffff-36) throw new Error('Kayıt tek bir WAV dosyasına sığmıyor.');
    const header = new DataView(new ArrayBuffer(44));
    function text(at,value) {
      for (let i=0; i<value.length; i++) header.setUint8(at+i,value.charCodeAt(i));
    }
    text(0,'RIFF'); header.setUint32(4,36+length,true); text(8,'WAVEfmt ');
    header.setUint32(16,16,true); header.setUint16(20,1,true);
    header.setUint16(22,2,true); header.setUint32(24,RATE,true);
    header.setUint32(28,RATE*4,true); header.setUint16(32,4,true);
    header.setUint16(34,16,true); text(36,'data'); header.setUint32(40,length,true);
    const chunks = [header.buffer];
    let batch = [];
    let lastYield = Date.now();
    for (let p=0; p<renderer.frames; p+=BLOCK) {
      if (signal?.aborted) throw new DOMException('İndirme iptal edildi.','AbortError');
      const {left,right,count} = renderer.read();
      const pcm = new DataView(new ArrayBuffer(count*4));
      for (let i=0; i<count; i++) {
        pcm.setInt16(4*i,Math.round(left[i]*32767),true);
        pcm.setInt16(4*i+2,Math.round(right[i]*32767),true);
      }
      batch.push(pcm.buffer);
      // Hand off ~2 MiB at a time so long scores do not require a second
      // contiguous copy of the entire recording.
      if (batch.length===128 || p+count===renderer.frames) {
        chunks.push(new Blob(batch));
        batch = [];
      }
      if (Date.now()-lastYield > 22) {
        await new Promise(done => setTimeout(done,0));
        lastYield = Date.now();
      }
    }
    return new Blob(chunks,{type:'audio/wav'});
  }

  const u16 = n => [(n>>8)&255, n&255];
  const u32 = n => [...u16(n>>>16),...u16(n)];
  function variable(n) {
    const result = [n&127];
    while ((n >>>= 7)) result.unshift(128|(n&127));
    return result;
  }
  function trackData(events,title,end) {
    const label = new TextEncoder().encode(title);
    const bytes = [0,255,3,...variable(label.length)];
    for (const byte of label) bytes.push(byte);
    let cursor = 0;
    // At a shared tick release the old key before attacking the next note.
    events.sort((a,b) => a.at-b.at || a.order-b.order);
    for (const {at,body} of events) {
      bytes.push(...variable(at-cursor),...body);
      cursor = at;
    }
    bytes.push(...variable(end-cursor),255,47,0);
    return [new Uint8Array([77,84,114,107,...u32(bytes.length)]),new Uint8Array(bytes)];
  }
  function midi(project) {
    const p = readProject(project);
    const tempo = Math.round(60000000/p.bpm);
    const chunks = [new Uint8Array([77,84,104,100,0,0,0,6,0,1,...u16(p.tracks.length+1),...u16(PPQ)]),
      ...trackData([
        {at:0,order:0,body:[255,81,3,...u32(tempo).slice(1)]},
        {at:0,order:1,body:[255,88,4,p.meter,2,24,8]}
      ],p.title,p.ticks)];
    let melodic = 0, percussion = 0;
    for (const t of p.tracks) {
      const drums = t.instrument.id==='drums';
      const port = drums ? percussion++ : Math.floor(melodic/15);
      const c = melodic%15;
      const channel = drums ? 9 : c>=9 ? c+1 : c;
      if (!drums) melodic++;
      const events = [
        {at:0,order:0,body:[255,33,1,port]},
        {at:0,order:1,body:[192+channel,t.pizzicato?45:t.instrument.gm]},
        {at:0,order:2,body:[176+channel,7,Math.round(t.volume*127)]},
        {at:0,order:3,body:[176+channel,10,Math.round((t.pan+1)*63.5)]}
      ];
      for (const n of t.notes) {
        events.push({at:n.start,order:5,body:[144+channel,n.pitch,Math.max(1,Math.round(n.velocity*127))]});
        events.push({at:n.end,order:4,body:[128+channel,n.pitch,0]});
      }
      chunks.push(...trackData(events,t.instrument.name,p.ticks));
    }
    return new Blob(chunks,{type:'audio/midi'});
  }

  function escapeXML(value) {
    return String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  const pitchNames = ['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
  function writtenPitch(n) {
    const name = pitchNames[n%12];
    const alter = name[1]==='#' ? 1 : name[1]==='b' ? -1 : 0;
    return '<pitch><step>'+name[0]+'</step>'+(alter ? '<alter>'+alter+'</alter>' : '')+
      '<octave>'+(Math.floor(n/12)-1)+'</octave></pitch>';
  }
  // Equal onsets and lengths make a chord. Unequal, overlapping lines
  // require separate voices, each of which spans exactly one full measure.
  function groupVoices(notes) {
    const voices = [[]];
    let group;
    for (const n of notes) {
      if (group && n.start===group.start && n.end===group.end) {
        group.notes.push(n);
        continue;
      }
      let voice = voices.find(v => !v.length || v[v.length-1].end <= n.start);
      if (!voice) { voice=[]; voices.push(voice); }
      group = {start:n.start,end:n.end,notes:[n]};
      voice.push(group);
    }
    return voices;
  }
  const symbols = [
    [2880,'whole',true],[1920,'whole'],[1440,'half',true],[960,'half'],
    [720,'quarter',true],[480,'quarter'],[360,'eighth',true],[240,'eighth'],
    [180,'16th',true],[120,'16th'],[60,'32nd'],[30,'64th']
  ];
  function xmlSpan(start,end,voice,group,drumId) {
    let out = '';
    while (start<end) {
      const symbol = symbols.find(s => s[0]<=end-start);
      const duration = symbol ? symbol[0] : end-start;
      const before = group && group.start < start;
      const after = group && group.end > start+duration;
      const notes = group ? group.notes : [null];
      for (let i=0;i<notes.length;i++) {
        const n=notes[i];
        out += '<note'+(n ? ' dynamics="'+Math.round(n.velocity*127*100/90)+'"' : '')+'>';
        if (i) out+='<chord/>';
        if (!n) out+='<rest/>';
        else if (drumId) {
          const [step,octave] = n.pitch<=36 ? ['F',4] : n.pitch===38 ? ['C',5] : ['G',5];
          out+='<unpitched><display-step>'+step+'</display-step><display-octave>'+octave+'</display-octave></unpitched>';
        } else out += writtenPitch(n.pitch);
        out += '<duration>'+duration+'</duration>';
        if (before) out += '<tie type="stop"/>';
        if (after) out += '<tie type="start"/>';
        if (drumId && n) out += '<instrument id="'+drumId+n.pitch+'"/>';
        out += '<voice>'+voice+'</voice>';
        if (symbol) out+='<type>'+symbol[1]+'</type>'+(symbol[2] ? '<dot/>' : '');
        if (before || after) out+='<notations>'+(before ? '<tied type="stop"/>' : '')+
          (after ? '<tied type="start"/>' : '')+'</notations>';
        out+='</note>';
      }
      start+=duration;
    }
    return out;
  }
  function musicxml(project) {
    const p=readProject(project);
    const measure = PPQ*p.meter;
    if (!p.tracks.length) p.tracks.push({instrument:instruments[0],volume:.8,pan:0,notes:[]});
    let head = '<?xml version="1.0" encoding="UTF-8"?>\n<score-partwise version="4.0"><work><work-title>'+
      escapeXML(p.title)+'</work-title></work><part-list>';
    let body = '', melody = 0;
    p.tracks.forEach((t,index) => {
      const id = 'P'+(index+1);
      const inst=t.instrument;
      const drum = inst.id==='drums';
      const channel = drum ? 10 : melody%15>=9 ? melody%15+2 : melody%15+1;
      if (!drum) melody++;
      const name=escapeXML(inst.name);
      const pitches = drum && t.notes.length ? [...new Set(t.notes.map(n=>n.pitch))] : [0];
      head+='<score-part id="'+id+'"><part-name>'+name+'</part-name>';
      for (const key of pitches) head+='<score-instrument id="'+id+'I'+key+'"><instrument-name>'+name+'</instrument-name></score-instrument>';
      for (const key of pitches) head+='<midi-instrument id="'+id+'I'+key+'"><midi-channel>'+channel+
        '</midi-channel><midi-program>'+(t.pizzicato?46:inst.gm+1)+'</midi-program>'+
        (drum ? '<midi-unpitched>'+(key+1)+'</midi-unpitched>' : '')+
        '<volume>'+Math.round(t.volume*100)+'</volume><pan>'+Math.round(t.pan*90)+'</pan></midi-instrument>';
      head+='</score-part>';
      const clef = drum ? ['percussion',2] : inst.id==='viola' ? ['C',3] :
        ['cello','bass','bassoon','trombone','electricbass','tuba'].includes(inst.id) ? ['F',4] : ['G',2];
      body+='<part id="'+id+'">';
      const lines = groupVoices(t.notes).map(events=>({events,cursor:0}));
      for (let bar=0;bar<p.bars;bar++) {
        const from=bar*measure, to=from+measure;
        body+='<measure number="'+(bar+1)+'">';
        if (!bar) {
          body+='<attributes><divisions>'+PPQ+'</divisions><time><beats>'+p.meter+
            '</beats><beat-type>4</beat-type></time><clef><sign>'+clef[0]+'</sign><line>'+clef[1]+'</line></clef></attributes>';
          if (!index) body+='<sound tempo="'+p.bpm+'"/>';
          if (t.pizzicato) body+='<direction><direction-type><words>pizz.</words></direction-type><sound pizzicato="yes"/></direction>';
        }
        lines.forEach((line,v) => {
          if (v) body+='<backup><duration>'+measure+'</duration></backup>';
          let pos=from;
          while (line.cursor<line.events.length) {
            const g=line.events[line.cursor];
            if (g.start>=to) break;
            body+=xmlSpan(pos,g.start,v+1);
            pos=Math.min(g.end,to);
            body+=xmlSpan(Math.max(g.start,from),pos,v+1,g,drum ? id+'I' : null);
            if (g.end>to) break;
            line.cursor++;
          }
          body+=xmlSpan(pos,to,v+1);
        });
        body+='</measure>';
      }
      body+='</part>';
    });
    return new Blob([head,'</part-list>',body,'</score-partwise>'],{type:'application/vnd.recordare.musicxml+xml'});
  }

  globalThis.Sound = { position:()=>transport?.position()??0, instruments, play, playRegion, stop, preview, previewNote, releaseNote, previewChord, wav, midi, musicxml };
})();
