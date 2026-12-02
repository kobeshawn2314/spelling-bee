// 發音（文字轉語音）、語音辨識、字母解析
(function () {
  const synth = window.speechSynthesis;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let current = null; // 保留參照，避免部分瀏覽器提早回收而不觸發 onend
  let finishCurrent = null;

  const norm = v => v.lang.replace('_', '-').toLowerCase();
  let preferred = ''; // 使用者在設定中指定的英文聲音

  // 分數越高代表越自然的美式聲音
  function quality(v) {
    const name = v.name;
    let points = 0;
    if (/natural|neural|premium|enhanced|siri/i.test(name)) points += 100;
    if (/google us english/i.test(name)) points += 80;
    if (/\b(ava|samantha|allison|aria|jenny|guy|zoe|evan|nicky)\b/i.test(name)) points += 60;
    if (/online/i.test(name)) points += 20;
    // 蘋果裝置上的趣味音效與機械聲
    if (/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|compact|eloquence/i.test(name)) points -= 200;
    return points;
  }

  function americanVoices() {
    if (!synth) return [];
    return synth.getVoices().filter(v => norm(v).startsWith('en-us')).sort((a, b) => quality(b) - quality(a));
  }

  function pickVoice(lang) {
    const voices = synth.getVoices();
    if (lang === 'en-US') {
      const list = americanVoices();
      // 沒有美式聲音時不指定，讓系統依 en-US 自行選擇
      return list.find(v => v.name === preferred) || list[0];
    }
    return voices.find(v => norm(v) === lang.toLowerCase())
      || voices.find(v => norm(v).startsWith(lang.slice(0, 2).toLowerCase()) && !/hk/i.test(v.lang));
  }

  function speak(text, lang, rate = 1) {
    if (!synth) return Promise.resolve();
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = rate;
      const voice = pickVoice(lang);
      if (voice) u.voice = voice;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      // 保險：有些裝置不會回報播放結束
      const timer = setTimeout(finish, 3000 + text.length * 450 / rate);
      u.onend = finish;
      u.onerror = finish;
      current = u;
      finishCurrent = finish;
      synth.speak(u);
    });
  }

  function stopSpeaking() {
    if (!synth) return;
    synth.cancel();
    if (finishCurrent) finishCurrent();
    current = finishCurrent = null;
  }

  // 開始聽。回傳 { done, stop, abort }；done 會得到 { segments, error, audio }
  // 部分手機瀏覽器只允許在使用者點按的當下呼叫
  // segments 是一段段辨識結果，每段含多個候選文字
  function listen({ seconds, onStart, onUpdate, startTimeout = 20000 }) {
    let rec, timer, guard, settle;
    let segments = [];
    let interim = [];
    let error = null;
    let finished = false;
    const audio = { started: false, sound: false }; // 診斷：麥克風是否啟動、是否收到聲音
    const android = /android/i.test(navigator.userAgent);

    const done = new Promise(resolve => {
      settle = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        clearTimeout(guard);
        resolve({ segments: segments.concat(interim), error, audio });
      };
    });

    let ended = false;
    let timeUp = false;
    let kept = []; // 前幾次連線已確定的段落

    function stop() {
      timeUp = true;
      if (ended) return settle();
      try { rec.stop(); } catch (e) { settle(); }
      guard = setTimeout(abort, 2500);
    }

    // 麥克風真正開始收音後才倒數
    function begin() {
      if (timer || finished || timeUp) return;
      timer = setTimeout(stop, seconds * 1000);
      if (onStart) onStart();
    }

    const report = () => {
      if (onUpdate && !finished) {
        const all = segments.concat(interim);
        onUpdate({ sound: audio.sound, segments: all, text: all.map(a => a[0].trim()).join(' ') });
      }
    };

    function connect() {
      rec = new Recognition();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.onstart = () => {
        ended = false;
        setTimeout(begin, 1500); // 有些瀏覽器不會回報 audiostart
      };
      rec.onaudiostart = () => { audio.started = true; begin(); };
      rec.onsoundstart = rec.onspeechstart = () => { audio.sound = true; report(); };
      rec.onresult = event => {
        let finals = [];
        interim = [];
        for (const result of event.results) {
          const alts = Array.from(result, a => a.transcript);
          if (!result.isFinal) { interim.push(alts); continue; }
          const last = finals[finals.length - 1];
          // Android Chrome 會重複回傳累加的結果，只保留最新一份
          if (android && last && alts[0].trim().toLowerCase().startsWith(last[0].trim().toLowerCase())) {
            finals[finals.length - 1] = alts;
          } else {
            finals.push(alts);
          }
        }
        segments = kept.concat(finals);
        audio.sound = true;
        report();
      };
      rec.onerror = event => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') error = event.error;
      };
      rec.onend = () => {
        ended = true;
        if (finished) return;
        // 時間還沒到就停了（例如停頓太久），重新接上繼續聽
        if (!timeUp && !error && timer) {
          kept = segments.concat(interim);
          segments = kept;
          interim = [];
          try { connect(); return; } catch (e) { /* 無法重新開始就結束 */ }
        }
        settle();
      };
      rec.start();
    }

    try {
      connect();
      // 麥克風遲遲沒有啟動
      guard = setTimeout(() => { if (!timer) { error = 'not-started'; abort(); } }, startTimeout); // 含第一次詢問權限的時間
    } catch (e) {
      error = 'not-allowed';
      settle();
    }

    function abort() {
      timeUp = true;
      try { rec.abort(); } catch (e) { /* 已停止 */ }
      settle();
    }

    return { done, stop, abort };
  }

  const SOUNDS = {
    a: 'ay eh', b: 'be bee', c: 'see sea cee', d: 'dee', e: 'ee', f: 'ef eff', g: 'gee jee',
    h: 'aitch haitch', i: 'eye aye', j: 'jay', k: 'kay cay', l: 'el ell elle', m: 'em',
    n: 'en', o: 'oh owe', p: 'pee pea', q: 'cue queue', r: 'are ar', s: 'es ess',
    t: 'tee tea', u: 'you yu', v: 'vee', w: 'doubleyou doubleu', x: 'ex', y: 'why wye', z: 'zee zed'
  };
  const LOOKUP = {};
  for (const [letter, words] of Object.entries(SOUNDS)) {
    LOOKUP[letter] = letter;
    words.split(' ').forEach(w => { LOOKUP[w] = letter; });
  }

  // 把一段辨識文字轉成字母。spelled 為 false 表示裡面有整個單字（不是逐字母拼）
  function parseText(text, target) {
    const tokens = text
      .replace(/double[\s-]*(you|u)\b/gi, ' w ')
      .split(/[^A-Za-z]+/)
      .filter(Boolean);
    let letters = '';
    let spelled = true;
    let repeat = 1;
    for (const token of tokens) {
      const low = token.toLowerCase();
      if (low === 'double') { repeat = 2; continue; }
      let found;
      if (low === target && low.length > 1 && token !== token.toUpperCase()) {
        spelled = false;
        found = '';
      } else if (LOOKUP[low]) {
        found = LOOKUP[low];
      } else if (token === token.toUpperCase()) {
        found = low; // 例如 "CAT"，辨識器把字母連在一起
      } else {
        spelled = false;
        found = '';
      }
      if (found) letters += found.length === 1 ? found.repeat(repeat) : found;
      repeat = 1;
    }
    return { letters, spelled };
  }

  // 逐段挑選最符合目標單字的候選結果
  function parseSegments(segments, target) {
    let letters = '';
    let spelled = true;
    const raw = [];
    let prefix = '';
    for (let alts of segments) {
      // 停頓時 "double" 可能單獨成一段，併到下一段
      if (/^\s*double\s*$/i.test(alts[0])) { prefix = 'double '; continue; }
      alts = alts.map(text => prefix + text);
      prefix = '';
      const options = alts.map(text => ({ text, ...parseText(text, target) }));
      const best = options.find(o => o.spelled && o.letters && target.startsWith(letters + o.letters))
        || (options[0].spelled ? options[0] : options.find(o => o.spelled && o.letters))
        || options[0];
      letters += best.letters;
      spelled = spelled && best.spelled;
      raw.push(best.text.trim());
    }
    return { letters, spelled, raw: raw.join(' ').trim() };
  }

  if (synth) synth.getVoices();

  window.Speech = {
    canSpeak: !!synth,
    canListen: !!Recognition && window.isSecureContext && !window.claude, // claude.ai 頁面不開放麥克風
    speak, stopSpeaking, listen, parseText, parseSegments,
    americanVoices,
    setVoice(name) { preferred = name; }
  };
})();
