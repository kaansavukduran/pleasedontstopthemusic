// Self-contained, deterministic stereo synthesis. Pitches are sounding MIDI
// notes, including octave-transposing instruments. General MIDI programs are 0-based.
(() => {
  'use strict';
  const instruments = [
    ['piano','Piyano','Tuşlular',21,108,0,
      'Bir tuşa bastığında keçe kaplı çekiç tellere vurur. Titreşim, ses tahtasıyla odaya yayılır.',
      'Aynı tuşa önce yavaş, sonra hızlı bas. Çekiç hızlandığında ses hem güçlenir hem de parlaklaşır.',
      'Alt seste bası tutarken üstte melodi çalabilir. Bir akoru tek tek ve birlikte dinle.',
      'Tuş, çekiç, tel, susturucu, ses tahtası, pedal.'],
    ['violin','Keman','Yaylılar',55,100,40,
      'Yayın kılları teli art arda tutup bırakır. Titreşim köprüden gövdeye iletilir.',
      'Aynı notayı yayla uzat, ardından teli parmakla çek. Bu kısa çalma tekniğine pizzicato denir.',
      'İnce seslerde ezgiyi öne çıkarır. İkinci kemanlar aynı anda farklı bir cümle çalabilir.',
      'Yay, dört tel, burgular, tuşe, köprü, can direği ve gövde.'],
    ['viola','Viyola','Yaylılar',48,88,41,
      'Kemandan büyük olan viyolanın en pes açık teli Do’dur. Partisi çoğunlukla do anahtarıyla yazılır.',
      'Açık Do telinden Sol teline geç. Komşu açık teller arasında tam beşli duyarsın.',
      'Keman ve çello arasındaki bölgede akorun iç seslerini belirginleştirir.',
      'Yay, Do–Sol–Re–La telleri, burgular, tuşe, köprü ve gövde.'],
    ['cello','Çello','Yaylılar',36,81,42,
      'Çello oturarak çalınır. Gövdenin altındaki pim zemine dayanır ve ağırlığı taşır.',
      'Yayı köprüye paralel sür. Önce sol elinle tele basmadan uzun bir ses tutmayı dene.',
      'Bas çizgisini çalabilir. İnce bölgede insan sesine yakın bir ezgi de üstlenir.',
      'Yay, dört tel, köprü, kuyruk, gövde ve yere dayanan pik.'],
    ['bass','Kontrbas','Yaylılar',28,67,43,
      'Standart dört telli kontrbasın telleri Mi–La–Re–Sol diye akort edilir. Yazılan notadan bir oktav pes duyulur.',
      'Cazda sağ elin parmağıyla teli çekip bırak. Her vuruşa bir ses koyarak yürüyen bası dene.',
      'Alt sesleri taşır. Çelloyu bir oktav aşağıdan izlediğinde alt bölgeyi güçlendirir.',
      'Dört kalın tel, tuşe, köprü, gövde, pik, burgular ve yay.'],
    ['flute','Flüt','Tahta üflemeliler',60,96,73,
      'Dudaktan çıkan hava ağız deliğinin kenarına çarpar. Borudaki hava sütunu titreşir.',
      'Hafifçe “tü” diyerek notayı başlat. Dilin hava akımını ayırması, peş peşe notaları belirginleştirir.',
      'İnce bölgede yaylıların üstüne hafif bir ezgi ekler. Nefes almak için cümleler arasında boşluk bırak.',
      'Başlık, üfleme deliği, gövde, kapaklar ve ayak eklemi.'],
    ['clarinet','Si bemol klarnet','Tahta üflemeliler',50,94,71,
      'Bekin üzerindeki tek kamış hava geçerken titreşir. Yazılı Do, Si bemol duyulur. Burada duyulan sesi seçersin.',
      'Nefesi kesmeden iki farklı parmak düzeni arasında geç. Bağlı çalarken her notaya yeniden dil vurma.',
      'Pes bölgede dolgun eşlik, üst bölgede parlak ezgi sunar. Aynı cümleyi iki oktavda karşılaştır.',
      'Bek, kamış, bilezik, baril, gövde, perde mekanizması ve kalak.'],
    ['oboe','Obua','Tahta üflemeliler',58,91,68,
      'Karşılıklı iki ince kamış hava geçerken birbirine yaklaşır ve ayrılır. Bu yapı belirgin bir tını üretir.',
      'Kısa cümlelerden sonra kalan havayı verip nefes al. Kamıştan geçen hava miktarı düşüktür.',
      'Bir orkestranın içinde bile tek başına duyulabilir. Orkestra akort için çoğunlukla obuanın La sesini dinler.',
      'Çift kamış, üst ve alt gövde, kapaklar ve kalak.'],
    ['bassoon','Fagot','Tahta üflemeliler',34,76,70,
      'İçindeki uzun hava yolu gövdenin altından dönerek yukarı çıkar. Ağızlıktaki çift kamış sesi başlatır.',
      'Aynı pes sesi kısa dil vuruşlarıyla yinele, ardından tek nefeste uzun tut. Sesin başlangıcını karşılaştır.',
      'Üflemelilerin basını kurar. Çelloyla birlikte çaldığında alt çizginin başlangıçlarını belirginleştirir.',
      'Çift kamış, kıvrık metal boru, kanat, çizme, bas gövdesi ve kalak.'],
    ['trumpet','Trompet','Bakır üflemeliler',52,82,56,
      'Ağızlıkta titreşen dudaklar havayı harekete geçirir. Pistonlar ek boruları devreye sokarak sesi pesleştirir.',
      'Tek piston düzenini koruyarak hava hızını ve dudak gerginliğini değiştir. Farklı doğuşkanlara geçebilirsin.',
      'Kısa vurguları ve parlak ezgileri taşır. Yumuşak çalındığında eşlikte de kullanılabilir.',
      'Ağızlık, üç piston, akort borusu, ek borular ve kalak.'],
    ['horn','Korno','Bakır üflemeliler',34,77,60,
      'Kıvrılmış uzun boru geniş bir kalakla sonlanır. Çalan kişi sağ elini kalağın içine yerleştirir.',
      'Bağlı bir beşli çalarken hava akışını sürdür. Dudak ayarı değiştikçe farklı doğuşkanlar duyulur.',
      'Tahta ve bakır üflemelileri birbirine bağlar. Uzun akor sesleri için iki kornayı farklı seslere yerleştir.',
      'Ağızlık, kıvrımlı boru, döner valfler, akort sürgüleri ve kalak.'],
    ['trombone','Trombon','Bakır üflemeliler',40,72,57,
      'Sürgüyü ileri uzattığında boru içindeki hava sütunu uzar. Aynı doğuşkanda ses pesleşir.',
      'Dudağın titreşim düzenini koruyup sürgüyü yavaşça ilerlet. Sesler arasındaki kesintisiz kaymayı dinle.',
      'Orta ve pes bölgede geniş akorlar kurar. Aynı ritimde trompetin altında güçlü bir karşılık verir.',
      'Ağızlık, iç ve dış sürgü, akort borusu ve kalak.'],
    ['harp','Arp','Telli çalgılar',23,103,46,
      'Her tel belirli bir ses verir. Konser arpında yedi pedal, aynı nota adını taşıyan tellerin perdesini değiştirir.',
      'Bir akorun seslerini kalından inceye sırayla çek. Bu kırık akor çalma biçimine arpej denir.',
      'Akorları zamana yayar. Bir sonraki armoniye geçerken önceki tellerin ne kadar çınladığına dikkat et.',
      'Sütun, boyun, akort pimleri, teller, ses tahtası ve pedallar.'],
    ['guitar','Klasik gitar','Telli çalgılar',40,88,24,
      'Telin köprüyle bastığın perde arasında kalan bölümü titreşir. On ikinci perdede açık telin bir oktav üstünü duyarsın.',
      'İşaret parmağını perde demirinin hemen gerisine koy. Diğer elinle teli çekip temiz bir ses ara.',
      'Ritim ve akoru birleştirir. Başparmakla bası, diğer parmaklarla ince telleri çalarak eşlik kur.',
      'Burgular, üst eşik, sap, perdeler, altı tel, gövde ve köprü.'],
    ['xylophone','Ksilofon','Vurmalılar',65,108,13,
      'Farklı boylardaki ahşap plakalar tokmakla vurulunca titreşir. Ses hızlı söner.',
      'Tokmağı vurduktan sonra yüzeyden hemen kaldır. Sol ve sağ eli dönüşümlü kullanarak eşit vuruşlar çal.',
      'İnce bölgede ritmin ve ezginin başlangıçlarını keskinleştirir. Uzun ses etkisi için hızlı tekrar kullanılabilir.',
      'Ahşap plakalar, taşıyıcı ipler, rezonans boruları, çerçeve ve tokmaklar.'],
    ['drums','Davul seti','Vurmalılar',35,81,0,
      'Her tuş farklı bir vurmalı sesi tetikler. MIDI 36 bas davul, 38 trampet, 42 kapalı hi-hat sesidir.',
      'Dört vuruş say. Bir ve üçte bas davula, iki ve dörtte trampete vur. Ardından her vuruşa hi-hat ekle.',
      'Nabzı ve vurguları duyurur. Ezgiyle yarışmadan bölümler arasındaki geçişleri işaretleyebilir.',
      'Bas davul, trampet, tomlar, hi-hat, ziller, pedallar ve bagetler.'],
    ['sax','Alto saksofon','Tahta üflemeliler',49,80,65,
      'Metal gövdesine rağmen sesi tek kamışla başlar. Alto saksofonda yazılı Do, daha pes bir Mi bemol duyulur.',
      'Aynı nefeste iki nota çal. İkinci sefer her notanın başında kamışa dilinle hafifçe dokunup bırak.',
      'Soloda belirgin bir çizgi çizer. Birkaç saksofon farklı akor seslerini çalarak bir grup oluşturabilir.',
      'Bek, kamış, boyun, konik gövde, kapaklar ve kalak.'],
    ['electricbass','Bas gitar','Telli çalgılar',28,67,33,
      'Manyetikler metal tellerin hareketini elektrik sinyaline dönüştürür. Standart dört telli bas gitarın en pes sesi Mi’dir.',
      'İşaret ve orta parmağını dönüşümlü kullan. Vuruş aralarında telleri hafifçe susturarak süreleri denetle.',
      'Akorların alt seslerini davulun vurgularına bağlar. Önce bas davulla aynı anda girip sonra aradaki boşlukları dene.',
      'Sap, perdeler, teller, manyetikler, köprü, gövde ve ses düğmeleri.'],
    ['vibes','Vibrafon','Vurmalılar',53,89,11,
      'Metal plakalar ahşaba göre uzun çınlar. Rezonans borularındaki dönen diskler ses şiddetini dalgalandırabilir.',
      'Pedala basarak aynı akoru çal. Ardından pedalı kaldır ve sönümlenen sesleri dinle.',
      'Akorları uzun süre taşıyabilir. Üstte duyulan tek bir melodiyi sakin bir eşlikle çevreler.',
      'Metal plakalar, rezonans boruları, döner diskler, susturucu, pedal ve tokmaklar.'],
    ['organ','Boru orgu','Tuşlular',36,96,19,
      'Tuşa basmak, havanın seçili borulara gitmesini sağlar. Tuş basılıyken ses devam eder.',
      'Bir sesi basılı tutarken yanındaki tuşa geç. İki sesin kısa süre buluşmasıyla aralarında boşluk kalmasını karşılaştır.',
      'Uzun süre değişmeyen sesler ve çok sesli cümleler için uygundur. Pedal klavyesiyle bas çizgisi eklenebilir.',
      'Klavyeler, pedal klavyesi, ses grubu düğmeleri, hava haznesi ve borular.']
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
      return { instrument, pan:clamp(t.pan,-1,1), volume:level(t.volume), notes };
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
    organ:   [[1,.54,.21,.27,.066,.084,.017,.052,.013,.017,.009,.012], .015,0,.003,0]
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
  function blownOrBowed(id,f,velocity,random) {
    const {core,upper,gain} = spectrum(id,f);
    const [,rise,cents,air] = sustained[id];
    const vibrato = cents*Math.LN2/1200;
    const rate = (5.1+random()*.38)*TABLE/RATE;
    const phaseStep = f*TABLE/RATE;
    const delay = .16*RATE;
    const attack = (rise*(1.18-.35*velocity))*RATE;
    let phase = random()*0.5*TABLE+TABLE, lfo = 0, breath = 0, low = 0, slow = 0;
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
        const tone = core[p] + d*(core[q]-core[p]) + (upper[p]+d*(upper[q]-upper[p]))*bright;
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
    electricbass:[[1,.85,.53,.13,.09,.14,.073,.045,.031,.021],1.45,.000025,.0042]
  };
  function resonators(id,pitch,f,velocity,random) {
    const modes = [];
    let rise = .002, hiss = 0, noiseTime = .014, bandwidth = .52, wobble = false;
    const add = (hz,gain,seconds) => {
      if (hz > RATE*.43 || hz <= 0) return;
      const angle = TAU*hz/RATE;
      const decay = Math.exp(-1/(RATE*seconds));
      modes.push({k:2*Math.cos(angle)*decay, k2:decay*decay, x:0, y:-Math.sin(angle)*gain/decay});
    };
    if (strings[id]) {
      const [amps,lifetime,stiffness,start] = strings[id];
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
      if (id==='piano') {
        add(f*1.005,.132,.076);
        add(1850,.029,.012);
        hiss = .065*velocity;
      } else {
        add(f*2.02,.066,.048);
        hiss = id==='guitar' ? .078 : .035;
      }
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
  function createRenderer(piece) {
    const frame = ticks => Math.round(ticks*RATE*60/(piece.bpm*PPQ));
    const frames = frame(piece.ticks);
    const queue = [];
    for (const {instrument,volume,pan,notes} of piece.tracks) {
      const {id} = instrument;
      const left = pan===1 ? 0 : Math.cos((pan+1)*Math.PI/4)*volume;
      const right = Math.sin((pan+1)*Math.PI/4)*volume;
      for (const n of notes) {
        const start = frame(n.start);
        const off = frame(n.end);
        const release = id==='drums' ? .18 : strings[id] || id==='vibes' ? .17 : .082;
        const end = Math.min(frames,off+Math.round(release*RATE));
        if (end > start) queue.push({id,start,off,end,left,right,pitch:n.pitch,velocity:n.velocity});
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
        const random = noiseGenerator(start + 2309*pitch + 87*next);
        const f = frequency(pitch);
        voice.fill = sustained[id] ? blownOrBowed(id,f,velocity,random) : resonators(id,pitch,f,velocity,random);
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
          const value = mono[i]*v.velocity*e*e;
          left[j] += v.left*value;
          right[j] += v.right*value;
        }
        if (position+count >= v.end) {
          live.delete(v);
          v.fill = null;
        }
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

  let context, transport, audition;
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
    transport = audition = null;
  }
  function run(piece,onBeat,onEnd) {
    if (!context || context.state==='closed') {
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
    player.bus.connect(ac.destination);
    const renderer = createRenderer(piece);
    let sent = 0, origin, beat = 0;
    function finish() {
      if (player.ended) return;
      player.ended = true;
      player.bus.disconnect();
      onEnd();
    }
    function pump() {
      if (player.ended) return;
      if (origin !== undefined) {
        const elapsed = ac.currentTime-origin;
        const current = Math.min(piece.bars*piece.meter-1, Math.floor(elapsed*piece.bpm/60));
        while (beat < current && !player.ended) onBeat(++beat);
        if (player.ended) return;
        if (elapsed >= renderer.frames/RATE) return finish();
      }
      // Schedule against the audio clock, not the interval between UI frames.
      while (sent < renderer.frames && (sent===0 || origin+sent/RATE < ac.currentTime+.26)) {
        const {left,right,count} = renderer.read();
        const buffer = ac.createBuffer(2,count,RATE);
        buffer.getChannelData(0).set(left.subarray(0,count));
        buffer.getChannelData(1).set(right.subarray(0,count));
        const src = ac.createBufferSource();
        src.buffer = buffer;
        src.connect(player.bus);
        player.nodes.add(src);
        src.onended = () => { player.nodes.delete(src); src.disconnect(); };
        if (sent===0) origin = ac.currentTime+.018;
        const start = origin + sent/RATE;
        const offset = Math.max(0,ac.currentTime-start);
        if (offset < count/RATE) src.start(start,offset);
        else { player.nodes.delete(src); src.disconnect(); }
        sent += count;
      }
      player.timer = setTimeout(pump,22);
    }
    if (ac.state !== 'running') ac.resume().then(pump,finish);
    else pump();
    return player;
  }
  function play(project,onBeat=noop,onEnd=noop) {
    stop();
    transport = run(readProject(project),onBeat,onEnd);
    onBeat(0);
  }
  function preview(instrumentId,pitches,durationSec=.65) {
    halt(audition);
    const values = Array.isArray(pitches) ? pitches : [pitches];
    if (!values.length) return;
    const duration = clamp(durationSec,.04,30,.65);
    const piece = readProject({bpm:60,meter:1,bars:Math.ceil(duration+.2),tracks:[{
      instrument:instrumentId, volume:.85,
      notes:values.map(pitch => ({pitch,at:0,duration,velocity:.84}))
    }]});
    piece.ticks = Math.round((duration+.18)*PPQ);
    audition = run(piece,noop,noop);
  }

  async function wav(project) {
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
        {at:0,order:1,body:[192+channel,t.instrument.gm]},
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
    [180,'16th',true],[120,'16th'],[60,'32nd']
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
        '</midi-channel><midi-program>'+(inst.gm+1)+'</midi-program>'+
        (drum ? '<midi-unpitched>'+(key+1)+'</midi-unpitched>' : '')+
        '<volume>'+Math.round(t.volume*100)+'</volume><pan>'+Math.round(t.pan*90)+'</pan></midi-instrument>';
      head+='</score-part>';
      const clef = drum ? ['percussion',2] : inst.id==='viola' ? ['C',3] :
        ['cello','bass','bassoon','trombone','electricbass'].includes(inst.id) ? ['F',4] : ['G',2];
      body+='<part id="'+id+'">';
      const lines = groupVoices(t.notes).map(events=>({events,cursor:0}));
      for (let bar=0;bar<p.bars;bar++) {
        const from=bar*measure, to=from+measure;
        body+='<measure number="'+(bar+1)+'">';
        if (!bar) {
          body+='<attributes><divisions>'+PPQ+'</divisions><time><beats>'+p.meter+
            '</beats><beat-type>4</beat-type></time><clef><sign>'+clef[0]+'</sign><line>'+clef[1]+'</line></clef></attributes>';
          if (!index) body+='<sound tempo="'+p.bpm+'"/>';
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

  globalThis.Sound = { instruments, play, stop, preview, wav, midi, musicxml };
})();
