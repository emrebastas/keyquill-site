// Keyquill site: the hero demo loop, the try-it box and the Pro edge. Everything here is optional:
// without it the page shows a finished expansion and the try-it box is a plain text box.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lang = document.documentElement.lang === 'tr' ? 'tr' : 'en';

  const T = {
    en: {
      cases: [
        { prefix: 'Thanks for the notes. I’ll send the revised draft by Friday.\n\n', trigger: '/sig', what: 'Signature', text: 'Best regards,\nAlex Moreno\nStudio Lane' },
        { prefix: 'Here’s where to send the samples:\n', trigger: '/addr', what: 'Address', text: 'Studio Lane\n14 Harbour Street\nLeeds LS1 4DY' },
        { prefix: '', trigger: '/hi', what: 'Fill-in field', field: 'Name', value: 'Lena', text: 'Hi Lena, thanks for getting back to me so quickly.' },
      ],
      on: 'Keyquill is on',
      tryShortcuts: { '/thanks': 'Thanks so much, I really appreciate it!', '/addr': '14 Harbour Street, Leeds LS1 4DY' },
    },
    tr: {
      cases: [
        { prefix: 'Notlar için teşekkürler. Düzeltilmiş taslağı cumaya kadar gönderiyorum.\n\n', trigger: '/imza', what: 'İmza', text: 'Saygılarımla,\nDeniz Aksoy\nAtölye Liman' },
        { prefix: 'Örnekleri şu adrese gönderebilirsiniz:\n', trigger: '/adres', what: 'Adres', text: 'Atölye Liman\nModa Cad. No: 14\n34710 Kadıköy / İstanbul' },
        { prefix: '', trigger: '/selam', what: 'Doldurma alanı', field: 'Ad', value: 'Ece', text: 'Merhaba Ece, bu kadar hızlı döndüğün için teşekkürler.' },
      ],
      on: 'Keyquill açık',
      tryShortcuts: { '/tesekkur': 'Çok teşekkür ederim, gerçekten minnettarım!', '/adres': 'Moda Cad. No: 14, 34710 Kadıköy / İstanbul' },
    },
  }[lang];

  const today = () => new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Hero demo ---------- */
  const demo = document.querySelector('.demo');
  if (demo && !reduce.matches) {
    const body = demo.querySelector('.demo-body');
    const finalBody = body.innerHTML;
    const prompt = demo.querySelector('.prompt');
    const field = prompt.querySelector('.field');
    const label = prompt.querySelector('label');
    const status = demo.querySelector('.demo-status');
    let paused = false;
    let stopped = false;
    const hold = async () => {
      while (paused || document.hidden) await wait(200);
      if (stopped) throw new Error('stopped');
    };
    // Pause while pointed at, focused or tapped (a tap toggles), so anyone can stop the motion.
    demo.tabIndex = 0;
    demo.addEventListener('mouseenter', () => (paused = true));
    demo.addEventListener('mouseleave', () => (paused = false));
    demo.addEventListener('focusin', () => (paused = true));
    demo.addEventListener('focusout', () => (paused = false));
    demo.addEventListener('touchstart', () => (paused = !paused), { passive: true });
    // Turning on "reduce motion" while the page is open stops the loop for good.
    reduce.addEventListener?.('change', (e) => { if (e.matches) stopped = true; });

    const rows = document.querySelectorAll('.library li[data-trigger]');
    const light = (c) => rows.forEach((r) => r.classList.toggle('on', !!c && r.dataset.trigger === c.trigger));
    const setStatus = (c) => {
      light(c);
      status.innerHTML = '';
      if (!c) {
        status.textContent = T.on;
        return;
      }
      const k = document.createElement('span'); k.className = 'key'; k.textContent = c.trigger;
      const a = document.createElement('span'); a.className = 'arrow'; a.textContent = '→';
      const w = document.createElement('span'); w.className = 'what'; w.textContent = c.what;
      status.append(k, a, w);
    };

    const run = async (c) => {
      setStatus(null);
      body.innerHTML = '';
      const line = document.createElement('span'); line.className = 'demo-line';
      const typed = document.createElement('span'); typed.className = 'typed';
      const caret = document.createElement('span'); caret.className = 'caret';
      line.append(typed, caret);
      body.append(line);
      for (const ch of c.prefix) {
        await hold();
        typed.textContent += ch;
        await wait(ch === '\n' ? 140 : 16 + Math.random() * 22);
      }
      await wait(250);
      const trig = document.createElement('span'); trig.className = 'trigger';
      line.insertBefore(trig, caret);
      for (const ch of c.trigger) {
        await hold();
        trig.textContent += ch;
        await wait(110 + Math.random() * 60);
      }
      setStatus(c);
      await wait(420);
      if (c.field) {
        label.textContent = c.field;
        field.textContent = '';
        prompt.classList.add('show');
        await wait(500);
        for (const ch of c.value) {
          await hold();
          field.textContent += ch;
          await wait(150);
        }
        await wait(450);
        prompt.classList.remove('show');
        await wait(180);
      }
      const out = document.createElement('span');
      out.className = 'expanded enter flash';
      out.textContent = c.text;
      trig.replaceWith(out);
      requestAnimationFrame(() => requestAnimationFrame(() => out.classList.add('fade')));
      await wait(2600);
      await hold();
    };

    (async () => {
      await wait(900);
      try {
        for (let i = 0; ; i = (i + 1) % T.cases.length) await run(T.cases[i]);
      } catch {
        // Stopped: show the finished example, as without motion.
        prompt.classList.remove('show');
        body.innerHTML = finalBody;
        setStatus(T.cases[0]);
      }
    })();
  }

  /* ---------- Try it yourself ---------- */
  const tryBox = document.querySelector('[data-try] textarea');
  if (tryBox) {
    const map = { ...T.tryShortcuts, '/date': null, '/tarih': null };
    const expand = () => {
      const end = tryBox.selectionEnd;
      const before = tryBox.value.slice(0, end);
      for (const trigger of Object.keys(map)) {
        if (!before.endsWith(trigger)) continue;
        const prev = before.charAt(before.length - trigger.length - 1);
        if (prev && !/\s/.test(prev)) continue;
        if ((trigger === '/date' && lang === 'tr') || (trigger === '/tarih' && lang === 'en')) continue;
        const text = map[trigger] ?? today();
        tryBox.setRangeText(text, end - trigger.length, end, 'end');
        tryBox.classList.remove('pulse');
        void tryBox.offsetWidth;
        tryBox.classList.add('pulse');
        setTimeout(() => tryBox.classList.remove('pulse'), 600);
        return;
      }
    };
    tryBox.addEventListener('input', (e) => {
      if (e.inputType && !e.inputType.startsWith('insert')) return;
      expand();
    });
    document.querySelectorAll('[data-try] [data-insert]').forEach((b) =>
      b.addEventListener('click', () => {
        const t = b.getAttribute('data-insert');
        const end = tryBox.selectionEnd ?? tryBox.value.length;
        const needsSpace = end > 0 && !/\s/.test(tryBox.value.charAt(end - 1));
        tryBox.focus();
        tryBox.setRangeText((needsSpace ? ' ' : '') + t, end, end, 'end');
        expand();
      }),
    );
  }

  /* ---------- Pro edge draws in once ---------- */
  const pro = document.querySelector('[data-pro]');
  if (pro) {
    if (reduce.matches || !('IntersectionObserver' in window)) pro.classList.add('drawn');
    else {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          pro.classList.add('drawn');
          io.disconnect();
        }
      }, { threshold: 0.4 });
      io.observe(pro);
    }
  }
})();
