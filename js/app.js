(function () {
  const $ = id => document.getElementById(id);
  const TIERS = [['銅牌', '🥉'], ['銀牌', '🥈'], ['金牌', '🥇'], ['鑽石', '💎'], ['傳說', '👑']];
  const LEVELS = TIERS.flatMap(([name, icon], tier) => [1, 2, 3].map(n => ({ name: name + n, icon, tier })));
  const PER_LEVEL = 30;
  const SCORE_KEY = 'spellingScore';
  const SETTINGS_KEY = 'spellingSettings';

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* 無痕模式 */ } }
  };

  // ───── 流程控制：換頁、暫停時讓舊流程立即停止 ─────
  const STOPPED = Symbol('stopped');
  let runId = 0;
  let listener = null;
  let timers = [];

  function halt() {
    runId++;
    timers.forEach(clearTimeout);
    timers.forEach(clearInterval);
    timers = [];
    if (listener) { listener.abort(); listener = null; }
    Speech.stopSpeaking();
    ['c-count', 'u-count'].forEach(id => { $(id).textContent = ''; });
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
    const list = WORDS.filter(w => (book === 'all' || w.book === book) && (part === 'all' || w.part === Number(part)));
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
    return `${w.book}・Part ${w.part}　第 ${deck.index + 1} / ${deck.list.length} 個`;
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

  function renderLetters(el, text) {
    el.textContent = '';
    for (const ch of text) {
      const span = document.createElement('span');
      span.textContent = ch;
      el.append(span);
    }
  }

  // 一口氣拼出正確字母（1.2 倍語速），再唸單字和簡短中文
  async function reveal(run, word, lettersEl, meaningEl) {
    renderLetters(lettersEl, word.en);
    [...lettersEl.children].forEach(span => span.classList.add('on'));
    // 用小寫，避免語音唸出 "capital"
    await run.say([...word.en].join(', '), 'en-US', 1.2);
    await run.say(word.en, 'en-US');
    renderMeaning(meaningEl, word);
    await run.say(word.zh, 'zh-TW');
  }

  // ───── 競賽頁 ─────
  let contest = makeDeck();

  function contestClear(message) {
    $('c-status').textContent = message;
    $('c-letters').textContent = '';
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
        await reveal(run, word, $('c-letters'), $('c-meaning'));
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
      const name = `${word.book}　Part ${word.part}`;
      if ($('order').value === 'seq' && name !== group) {
        group = name;
        const h = document.createElement('h3');
        h.textContent = name;
        box.append(h);
      }
      const button = document.createElement('button');
      button.dataset.index = i;
      button.textContent = word.en;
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

  // ───── 升級頁 ─────
  let upgrade = makeDeck();
  let score = Math.max(0, parseInt(store.get(SCORE_KEY), 10) || 0);
  let typed = '';
  let typing = false;

  const levelIndex = s => Math.min(Math.floor(s / PER_LEVEL), LEVELS.length - 1);

  function renderRank() {
    const i = levelIndex(score);
    const level = LEVELS[i];
    const top = i === LEVELS.length - 1;
    $('u-badge').textContent = level.icon;
    $('u-badge').className = `badge t${level.tier}`;
    $('u-rank').textContent = level.name;
    $('u-bar').style.width = `${top ? 100 : (score % PER_LEVEL) / PER_LEVEL * 100}%`;
    $('u-sub').textContent = top
      ? `總分 ${score} 分・已達最高等級！`
      : `總分 ${score} 分・再 ${(i + 1) * PER_LEVEL - score} 分升到 ${LEVELS[i + 1].name}`;
    $('u-levels').textContent = '';
    LEVELS.forEach((l, n) => {
      const li = document.createElement('li');
      li.textContent = `${l.icon} ${l.name}（${n * PER_LEVEL} 分）`;
      if (n === i) li.className = 'now';
      $('u-levels').append(li);
    });
  }

  function setStatus(text, kind = '') {
    $('u-status').textContent = text;
    $('u-status').className = `status ${kind}`;
  }

  function choices(...items) {
    const box = $('u-choices');
    box.textContent = '';
    items.forEach(([text, action, primary]) => {
      const button = document.createElement('button');
      button.textContent = text;
      if (primary) button.className = 'primary';
      button.onclick = action;
      box.append(button);
    });
  }

  function upgradeClear(message) {
    typing = false;
    typed = '';
    setStatus(message);
    ['u-letters', 'u-heard', 'u-meaning', 'u-progress'].forEach(id => { $(id).textContent = ''; });
    $('u-keyboard').hidden = true;
    $('u-replay').disabled = false;
    choices();
  }

  function upgradePlay() {
    if (upgrade.finished) upgrade = makeDeck();
    const run = newRun();
    const word = upgrade.list[upgrade.index];
    upgradeClear('👂 請聽單字');
    $('u-progress').textContent = label(upgrade);
    guard(async () => {
      await run.say(word.en, 'en-US');
      if ($('mode').value === 'mic' && Speech.canListen) startMic(word);
      else startTyping(word);
    });
  }

  function startMic(word) {
    const run = newRun();
    typing = false;
    $('u-keyboard').hidden = true;
    $('u-letters').textContent = '';
    $('u-heard').textContent = '';
    $('u-replay').disabled = true; // 避免麥克風收到系統自己的發音
    choices();
    setStatus('🎤 麥克風準備中…');
    const seconds = Number($('wait').value);
    const session = Speech.listen({
      seconds,
      onStart() {
        setStatus('🎤 請一個一個字母拼出來');
        showCountdown($('u-count'), seconds);
        choices(['我拼完了', () => { session.stop(); choices(); setStatus('判斷中…'); }, true]);
      }
    });
    listener = session;
    guard(async () => {
      const { segments, error } = await session.done;
      run.check();
      listener = null;
      $('u-count').textContent = '';
      $('u-replay').disabled = false;
      const heard = Speech.parseSegments(segments, word.en);
      if (heard.spelled && heard.letters === word.en) return judge(word, heard.letters);

      const retry = ['🎤 開麥克風再拼一次', () => startMic(word), true];
      const tap = ['🔤 用點的作答', () => startTyping(word)];
      if (!segments.length) {
        const denied = ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(error);
        setStatus(denied ? '無法使用麥克風，請允許權限或改用點字母'
          : error === 'network' ? '語音辨識需要網路連線' : '沒有聽到聲音', 'bad');
        return choices(retry, tap);
      }
      if (heard.spelled && heard.letters) {
        setStatus('這是聽到的字母，要送出嗎？');
        renderLetters($('u-letters'), heard.letters);
      } else {
        setStatus('請一個字母一個字母拼，不能只唸整個單字', 'bad');
      }
      // 只唸整個單字時不顯示辨識文字，以免洩漏答案
      if (heard.spelled) $('u-heard').textContent = `辨識內容：${heard.raw}`;
      if (heard.spelled && heard.letters) {
        choices(['就送出', () => judge(word, heard.letters)], ['聽錯了，用點的', () => startTyping(word), true]);
      } else {
        choices(retry, tap, ['看答案', () => judge(word, '')]);
      }
    });
  }

  function startTyping(word) {
    halt();
    typing = true;
    typed = '';
    $('u-replay').disabled = false;
    $('u-heard').textContent = '';
    choices();
    setStatus('🔤 請點出正確的字母');
    $('u-letters').textContent = '';
    $('u-keyboard').hidden = false;
  }

  function press(key) {
    if (!typing) return;
    const word = upgrade.list[upgrade.index];
    if (key === 'submit') { if (typed) judge(word, typed); return; }
    if (key === 'delete') typed = typed.slice(0, -1);
    else if (typed.length < 20) typed += key;
    renderLetters($('u-letters'), typed);
  }

  function buildKeyboard() {
    const box = $('u-keyboard');
    const make = (text, key, parent, primary) => {
      const button = document.createElement('button');
      button.textContent = text;
      button.dataset.key = key;
      if (primary) button.className = 'primary';
      button.onclick = () => press(key);
      parent.append(button);
    };
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(keys => {
      const row = document.createElement('div');
      row.className = 'row';
      [...keys].forEach(k => make(k, k, row));
      box.append(row);
    });
    const actions = document.createElement('div');
    actions.className = 'actions';
    make('⌫ 刪除', 'delete', actions);
    make('✔ 送出', 'submit', actions, true);
    box.append(actions);
  }

  function judge(word, answer) {
    if (upgrade.judged) return;
    upgrade.judged = true;
    const correct = answer === word.en;
    const before = levelIndex(score);
    if (correct) {
      score++;
      store.set(SCORE_KEY, score);
      renderRank();
    }
    const levelled = levelIndex(score) > before;
    const run = newRun();
    upgradeClear('');
    $('u-progress').textContent = label(upgrade);
    setStatus(correct ? '🎉 拼對了！+1 分' : '❌ 再加油！正確拼法如下', correct ? 'good' : 'bad');
    if (!correct && answer) $('u-heard').textContent = `你的答案：${answer.toUpperCase()}`;
    choices(['下一個 ⏭', upgradeNext, true]);
    guard(async () => {
      await run.say(correct ? '答對了' : '正確的拼法是', 'zh-TW');
      await reveal(run, word, $('u-letters'), $('u-meaning'));
      if (levelled) {
        showLevelUp();
        await run.say(`恭喜升級，${LEVELS[levelIndex(score)].name}`, 'zh-TW');
        return;
      }
      if ($('auto').checked) {
        await run.sleep(1500);
        upgradeNext();
      }
    });
  }

  function showLevelUp() {
    const level = LEVELS[levelIndex(score)];
    $('lu-badge').textContent = level.icon;
    $('lu-badge').className = `badge big t${level.tier}`;
    $('lu-text').textContent = `你升到了「${level.name}」，目前 ${score} 分`;
    $('levelup').hidden = false;
  }

  function upgradeNext() {
    if (!advance(upgrade)) {
      halt();
      upgradeClear('🎉 這一輪完成了！按「開始」再來一次');
      return;
    }
    upgradePlay();
  }

  $('u-start').onclick = () => {
    if (upgrade.judged) upgradeNext();
    else upgradePlay();
  };
  $('u-pause').onclick = () => { halt(); upgradeClear('已暫停，按「開始」繼續'); };
  $('u-replay').onclick = () => {
    const word = upgrade.list[upgrade.index];
    if (typing || upgrade.judged) {
      Speech.stopSpeaking();
      Speech.speak(word.en, 'en-US', Number($('rate').value));
    } else upgradePlay();
  };
  $('u-next').onclick = upgradeNext;
  let resetArmed = 0;
  $('u-reset').onclick = () => {
    const button = $('u-reset');
    clearTimeout(resetArmed);
    if (!button.dataset.armed) {
      // 要在 5 秒內再按一次才會歸零
      button.dataset.armed = '1';
      button.textContent = `再按一次：把 ${score} 分歸零（無法復原）`;
      resetArmed = setTimeout(() => { delete button.dataset.armed; button.textContent = '重設分數'; }, 5000);
      return;
    }
    delete button.dataset.armed;
    button.textContent = '重設分數';
    score = 0;
    store.set(SCORE_KEY, score);
    renderRank();
  };
  $('lu-close').onclick = () => { $('levelup').hidden = true; halt(); };

  document.addEventListener('keydown', e => {
    if ($('page-upgrade').hidden || !typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase());
    else if (e.key === 'Backspace') press('delete');
    else if (e.key === 'Enter') press('submit');
    else return;
    e.preventDefault();
  });

  // ───── 共用：換頁、篩選、設定 ─────
  function resetPages() {
    halt();
    contest = makeDeck();
    practice = makeDeck();
    upgrade = makeDeck();
    contestClear('按「開始」進行拼字競賽');
    upgradeClear('按「開始」，聽到單字後一個一個字母拼出來');
    $('p-progress').textContent = `共 ${practice.list.length} 個單字`;
    $('p-word').textContent = '請點選單字';
    $('p-meaning').textContent = '';
    practiceList();
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      halt();
      document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.page').forEach(p => { p.hidden = p.id !== `page-${tab.dataset.page}`; });
      if (!contest.judged) contestClear('按「開始」進行拼字競賽');
      upgradeClear(upgrade.judged ? '按「開始」繼續下一個' : '按「開始」，聽到單字後一個一個字母拼出來');
    };
  });

  const saved = (() => { try { return JSON.parse(store.get(SETTINGS_KEY)) || {}; } catch (e) { return {}; } })();
  const settings = { wait: '6', rate: '0.8', auto: true, mode: 'mic', ...saved };
  ['wait', 'rate', 'auto', 'mode'].forEach(id => {
    const el = $(id);
    const prop = el.type === 'checkbox' ? 'checked' : 'value';
    el[prop] = settings[id];
    el.addEventListener('change', () => {
      settings[id] = el[prop];
      store.set(SETTINGS_KEY, JSON.stringify(settings));
      if (id === 'mode') { halt(); upgradeClear(upgrade.judged ? '按「開始」繼續下一個' : '按「開始」作答'); }
    });
  });
  ['book', 'part', 'order'].forEach(id => $(id).addEventListener('change', resetPages));

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    halt();
    if (!contest.judged) contestClear('已暫停，按「開始」繼續');
    upgradeClear('已暫停，按「開始」繼續');
  });

  const warnings = [];
  if (!Speech.canSpeak) warnings.push('這個瀏覽器不支援語音發音，請改用 Chrome、Edge 或 Safari。');
  if (!Speech.canListen) {
    warnings.push('這個版本無法使用麥克風辨識，升級頁請用點字母作答。');
    $('mode').value = 'tap';
    $('mode').querySelector('[value=mic]').disabled = true;
  }
  if (warnings.length) { $('warn').textContent = warnings.join(' '); $('warn').hidden = false; }

  buildKeyboard();
  renderRank();
  resetPages();
})();
