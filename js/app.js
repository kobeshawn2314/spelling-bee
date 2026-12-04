(function () {
  const $ = id => document.getElementById(id);
  const SETTINGS_KEY = 'spellingSettings';

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* 無痕模式 */ } }
  };

  // ───── 流程控制：換頁、暫停時讓舊流程立即停止 ─────
  const STOPPED = Symbol('stopped');
  let runId = 0;
  let timers = [];

  function halt() {
    runId++;
    timers.forEach(clearTimeout);
    timers.forEach(clearInterval);
    timers = [];
    Speech.stopSpeaking();
    $('c-count').textContent = '';
  }

  function newRun() {
    halt();
    const id = runId;
    const check = () => { if (id !== runId) throw STOPPED; };
    return {
      check,
      async say(text, lang, speed = 1) {
        check();
        await Speech.speak(text, lang, (lang === 'en-US' ? Number($('rate').value) : 1) * speed);
        check();
      },
      async sleep(ms) {
        await new Promise(resolve => timers.push(setTimeout(resolve, ms)));
        check();
      }
    };
  }

  const guard = fn => fn().catch(e => { if (e !== STOPPED) console.error(e); });

  function showCountdown(el, seconds) {
    let left = seconds;
    el.textContent = left;
    const timer = setInterval(() => {
      left--;
      el.textContent = left > 0 ? left : '';
      if (left <= 0) clearInterval(timer);
    }, 1000);
    timers.push(timer);
  }

  // ───── 單字佇列 ─────
  function selectedWords() {
    const book = $('book').value;
    const part = $('part').value;
    const list = WORDS.filter(w => (book === 'all' ? w.book !== 'star' : w.book === book) && (part === 'all' || w.part === Number(part)));
    if ($('order').value === 'random') {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list;
  }

  const makeDeck = () => ({ list: selectedWords(), index: 0, judged: false, finished: false });
  const label = deck => {
    const w = deck.list[deck.index];
    return `${w.group}　第 ${deck.index + 1} / ${deck.list.length} 個`;
  };
  function advance(deck) {
    deck.judged = false;
    if (deck.index + 1 >= deck.list.length) { deck.finished = true; return false; }
    deck.index++;
    return true;
  }

  function renderMeaning(el, word) {
    el.textContent = '';
    if (!word) return;
    const b = document.createElement('b');
    b.textContent = word.zh;
    const small = document.createElement('small');
    small.textContent = word.explain;
    el.append(b, small);
  }

  function renderIcon(el, word) {
    el.textContent = '';
    if (!word) return;
    const [emoji, motion] = ICONS[word.en] || ['📘', 'pulse'];
    const span = document.createElement('span');
    span.className = `move-${motion}`;
    span.textContent = emoji;
    el.append(span);
  }

  function renderLetters(el, text) {
    el.textContent = '';
    // 片語的每個字分成一組，換行時不會拆散
    for (const part of text.split(' ')) {
      const group = document.createElement('div');
      for (const ch of part) {
        const span = document.createElement('span');
        span.textContent = ch;
        group.append(span);
      }
      el.append(group);
    }
  }

  // 唸字母用的文字：片語的字與字之間停頓久一點
  const spellOut = text => text.split(' ')
    .map(part => [...part].map(ch => (ch === "'" ? 'apostrophe' : ch)).join(', '))
    .join('. ');

  // 一口氣拼出正確字母（1.2 倍語速），再唸單字和簡短中文
  async function reveal(run, word, lettersEl, meaningEl, iconEl) {
    if (iconEl) renderIcon(iconEl, word);
    renderLetters(lettersEl, word.en);
    lettersEl.querySelectorAll('span').forEach(span => span.classList.add('on'));
    // 用小寫，避免語音唸出 "capital"
    await run.say(spellOut(word.en), 'en-US', 1.2);
    await run.say(word.en, 'en-US');
    renderMeaning(meaningEl, word);
    await run.say(word.zh, 'zh-TW');
  }

  // ───── 競賽頁 ─────
  let contest = makeDeck();

  function contestClear(message) {
    $('c-status').textContent = message;
    $('c-letters').textContent = '';
    $('c-icon').textContent = '';
    $('c-meaning').textContent = '';
    $('c-progress').textContent = '';
  }

  function contestPlay() {
    if (contest.finished) contest = makeDeck();
    const run = newRun();
    guard(async () => {
      while (true) {
        const word = contest.list[contest.index];
        contest.judged = false;
        contestClear('👂 請聽單字');
        $('c-progress').textContent = label(contest);
        await run.say(word.en, 'en-US');
        const seconds = Number($('wait').value);
        $('c-status').textContent = '🗣️ 請拼出字母';
        showCountdown($('c-count'), seconds);
        await run.sleep(seconds * 1000);
        $('c-count').textContent = '';
        $('c-status').textContent = '✅ 正確拼法';
        await reveal(run, word, $('c-letters'), $('c-meaning'), $('c-icon'));
        contest.judged = true;
        if (!$('auto').checked) { $('c-status').textContent = '按「下一個」繼續'; return; }
        await run.sleep(1500);
        if (!advance(contest)) { $('c-status').textContent = '🎉 這一輪完成了！'; return; }
      }
    });
  }

  $('c-start').onclick = () => {
    if (contest.judged) advance(contest);
    contestPlay();
  };
  $('c-pause').onclick = () => { halt(); $('c-status').textContent = '已暫停，按「開始」繼續'; };
  $('c-replay').onclick = () => {
    // 拼字倒數中重播，會重新開始這個單字
    const word = contest.list[contest.index];
    if (contest.judged) { const run = newRun(); guard(() => run.say(word.en, 'en-US')); }
    else contestPlay();
  };
  $('c-next').onclick = () => {
    if (!advance(contest)) { halt(); contestClear('🎉 這一輪完成了！按「開始」再來一次'); return; }
    contestPlay();
  };

  // ───── 練習頁 ─────
  let practice = makeDeck();

  function practiceList() {
    const box = $('p-list');
    box.textContent = '';
    let group = '';
    practice.list.forEach((word, i) => {
      if ($('order').value === 'seq' && word.group !== group) {
        group = word.group;
        const h = document.createElement('h3');
        h.textContent = group;
        box.append(h);
      }
      const button = document.createElement('button');
      button.dataset.index = i;
      const picture = document.createElement('span');
      picture.className = 'pic';
      picture.textContent = (ICONS[word.en] || ['📘'])[0];
      button.append(picture, word.en);
      const small = document.createElement('small');
      small.textContent = word.zh;
      button.append(small);
      button.onclick = () => {
        practice.index = i;
        practicePlay();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      box.append(button);
    });
  }

  function practiceShow() {
    const word = practice.list[practice.index];
    $('p-progress').textContent = label(practice);
    $('p-word').textContent = word.en;
    renderIcon($('p-icon'), word);
    renderMeaning($('p-meaning'), word);
    $('p-list').querySelectorAll('button').forEach(b => b.classList.toggle('on', Number(b.dataset.index) === practice.index));
    return word;
  }

  function practicePlay({ en = true, zh = true, continuous = false } = {}) {
    const run = newRun();
    guard(async () => {
      while (true) {
        const word = practiceShow();
        if (en) await run.say(word.en, 'en-US');
        if (en && zh) await run.sleep(400);
        if (zh) await run.say(`${word.zh}。${word.explain}`, 'zh-TW');
        if (!continuous) return;
        await run.sleep(1200);
        if (!advance(practice)) return;
      }
    });
  }

  function practiceStep(step) {
    const n = practice.list.length;
    practice.index = (practice.index + step + n) % n;
    practicePlay();
  }

  $('p-prev').onclick = () => practiceStep(-1);
  $('p-next').onclick = () => practiceStep(1);
  $('p-en').onclick = () => practicePlay({ zh: false });
  $('p-zh').onclick = () => practicePlay({ en: false });
  $('p-all').onclick = () => practicePlay({ continuous: true });
  $('p-pause').onclick = halt;

  // ───── 共用：換頁、篩選、設定 ─────
  function resetPages() {
    halt();
    contest = makeDeck();
    practice = makeDeck();
    contestClear('按「開始」進行拼字競賽');
    $('p-progress').textContent = `共 ${practice.list.length} 個單字`;
    $('p-word').textContent = '請點選單字';
    $('p-meaning').textContent = '';
    $('p-icon').textContent = '';
    practiceList();
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      halt();
      document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.page').forEach(p => { p.hidden = p.id !== `page-${tab.dataset.page}`; });
      if (!contest.judged) contestClear('按「開始」進行拼字競賽');
    };
  });

  const saved = (() => { try { return JSON.parse(store.get(SETTINGS_KEY)) || {}; } catch (e) { return {}; } })();
  const settings = { wait: '6', rate: '0.8', auto: true, ...saved };
  ['wait', 'rate', 'auto'].forEach(id => {
    const el = $(id);
    const prop = el.type === 'checkbox' ? 'checked' : 'value';
    el[prop] = settings[id];
    el.addEventListener('change', () => {
      settings[id] = el[prop];
      store.set(SETTINGS_KEY, JSON.stringify(settings));
    });
  });
  // Part／Week 選單依單字表而定
  function fillParts() {
    const book = $('book').value;
    const unit = book === 'WL' ? 'Week' : 'Part';
    const whole = book === 'all' || book === 'star'; // 這兩種不分 Part
    const select = $('part');
    $('part-label').textContent = whole ? 'Part／Week' : unit;
    select.length = 1;
    if (!whole) {
      new Set(WORDS.filter(w => w.book === book).map(w => w.part))
        .forEach(n => select.add(new Option(`${unit} ${n}`, n)));
    }
    select.value = 'all';
    select.disabled = whole;
  }
  $('book').addEventListener('change', fillParts); // 要在重設頁面之前
  ['book', 'part', 'order'].forEach(id => $(id).addEventListener('change', resetPages));

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    halt();
    if (!contest.judged) contestClear('已暫停，按「開始」繼續');
  });

  // 美式英文聲音清單（有些瀏覽器稍後才載入）
  function fillVoices() {
    const select = $('voice');
    const chosen = store.get('spellingVoice') || '';
    select.length = 1;
    Speech.americanVoices().forEach(v => select.add(new Option(v.name, v.name)));
    select.value = chosen;
    if (select.selectedIndex < 0) select.value = '';
    Speech.setVoice(select.value);
  }
  function testVoice() {
    halt();
    Speech.speak('Hello! Let\'s practice spelling. Beautiful, tomorrow, understand.', 'en-US', Number($('rate').value));
  }
  $('voice').addEventListener('change', () => {
    store.set('spellingVoice', $('voice').value);
    Speech.setVoice($('voice').value);
    testVoice();
  });
  $('voice-test').onclick = testVoice;
  if (window.speechSynthesis) window.speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
  fillVoices();

  if (!Speech.canSpeak) {
    $('warn').textContent = '這個瀏覽器不支援語音發音，請改用 Chrome、Edge 或 Safari。';
    $('warn').hidden = false;
  }

  fillParts();
  resetPages();
})();
