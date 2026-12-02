// 發音（文字轉語音）
(function () {
  const synth = window.speechSynthesis;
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

  if (synth) synth.getVoices();

  window.Speech = {
    canSpeak: !!synth,
    speak, stopSpeaking,
    americanVoices,
    setVoice(name) { preferred = name; }
  };
})();
