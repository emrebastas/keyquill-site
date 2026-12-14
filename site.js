// Keyquill site: the hero demo loop and the try-it box. Everything here is optional:
// without it the page shows a finished expansion and the try-it box is a plain text box.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lang = ['tr', 'de'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
  const DATE = { en: '/date', tr: '/tarih', de: '/datum' };

  const T = {
    en: {
      cases: [
        { prefix: 'Thanks for the notes. I’ll send the revised draft by Friday.\n\n', trigger: '/sig', what: 'Signature', text: 'Best regards,\nAlex Moreno\nStudio Lane' },
        { prefix: 'Here’s where to send the samples:\n', trigger: '/addr', what: 'Address', text: 'Studio Lane\n14 Harbour Street\nLeeds LS1 4DY' },
        { prefix: '', trigger: '/hi', what: 'Fill-in field', field: 'Name', value: 'Lena', text: 'Hi Lena, thanks for getting back to me so quickly.' },
      ],
      on: 'Keyquill is on',
      tryShortcuts: { '/thanks': 'Thanks so much, I really appreciate it!', '/addr': '14 Harbour Street, Leeds LS1 4DY', '/sig': 'Best regards,\nAlex Moreno\nStudio Lane' },
      drafts: ['Hi Emre, does it work with Outlook on the web?', 'Hi Emre, can I share snippets with my team?', 'Hi Emre, can I move snippets to a new laptop?'],
      tryFill: { trigger: '/hi', text: (name) => `Hi ${name}, thanks for getting back to me so quickly.` },
    },
    tr: {
      cases: [
        { prefix: 'Notlar için teşekkürler. Düzeltilmiş taslağı cumaya kadar gönderiyorum.\n\n', trigger: '/imza', what: 'İmza', text: 'Saygılarımla,\nDeniz Aksoy\nAtölye Liman' },
        { prefix: 'Örnekleri şu adrese gönderebilirsiniz:\n', trigger: '/adres', what: 'Adres', text: 'Atölye Liman\nModa Cad. No: 14\n34710 Kadıköy / İstanbul' },
        { prefix: '', trigger: '/selam', what: 'Doldurma alanı', field: 'Ad', value: 'Ece', text: 'Merhaba Ece, bu kadar hızlı döndüğün için teşekkürler.' },
      ],
      on: 'Keyquill açık',
      tryShortcuts: { '/tesekkur': 'Çok teşekkür ederim, gerçekten minnettarım!', '/adres': 'Moda Cad. No: 14, 34710 Kadıköy / İstanbul', '/imza': 'Saygılarımla,\nDeniz Aksoy\nAtölye Liman' },
      drafts: ['Merhaba Emre, Outlook web’de çalışıyor mu?', 'Merhaba Emre, kısayolları ekibimle paylaşabilir miyim?', 'Merhaba Emre, kısayolları yeni bilgisayara taşıyabilir miyim?'],
      tryFill: { trigger: '/selam', text: (name) => `Merhaba ${name}, bu kadar hızlı döndüğün için teşekkürler.` },
    },
    de: {
      cases: [
        { prefix: 'Danke für die Anmerkungen. Den überarbeiteten Entwurf schicke ich dir bis Freitag.\n\n', trigger: '/sig', what: 'Signatur', text: 'Viele Grüße\nLena Hoffmann\nAtelier Hafen' },
        { prefix: 'Hier ist die Adresse für die Muster:\n', trigger: '/adr', what: 'Adresse', text: 'Atelier Hafen\nHafenstraße 14\n20359 Hamburg' },
        { prefix: '', trigger: '/hallo', what: 'Feld zum Ausfüllen', field: 'Name', value: 'Jonas', text: 'Hallo Jonas, danke für deine schnelle Antwort.' },
      ],
      on: 'Keyquill ist aktiv',
      tryShortcuts: { '/danke': 'Vielen Dank, das weiß ich echt zu schätzen!', '/adr': 'Hafenstraße 14, 20359 Hamburg', '/sig': 'Viele Grüße\nLena Hoffmann\nAtelier Hafen' },
      drafts: ['Hallo Emre, funktioniert es mit Outlook im Web?', 'Hallo Emre, kann ich Textbausteine mit meinem Team teilen?', 'Hallo Emre, kann ich meine Textbausteine auf einen neuen Laptop mitnehmen?'],
      tryFill: { trigger: '/hallo', text: (name) => `Hallo ${name}, danke für deine schnelle Antwort.` },
    },
  }[lang];

  /* ---------- Sale over: the buy link drops the expired discount code ---------- */
  if (document.documentElement.classList.contains('sale-over')) {
    document.querySelectorAll('a[href*="discount_code="]').forEach((a) => {
      const u = new URL(a.href);
      u.searchParams.delete('discount_code');
      a.setAttribute('href', u.href);
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((y) => (y.textContent = String(new Date().getFullYear())));

  const today = () => new Date().toLocaleDateString({ en: 'en-GB', tr: 'tr-TR', de: 'de-DE' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });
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

  /* ---------- Why: the list selects a scene; it cycles while on screen until someone uses it ---------- */
  const why = document.querySelector('[data-why]');
  if (why) {
    const tabs = [...why.querySelectorAll('[role="tab"]')];
    const bar = why.querySelector('.why-bar');
    let current = 0;
    let timer = 0;
    let visible = false;
    // Scenes whose text changes run a small loop, only while selected and on screen. Each returns its stop function.
    const runners = {
      // New snippets drop into "Saved in this browser", one at a time.
      dev(panel) {
        const slot = panel.querySelector('.slot');
        const original = [...slot.children];
        const rows = [...original].reverse();
        let i = 0;
        let t = 0;
        const step = () => {
          if (i === 0) slot.textContent = '';
          const li = rows[i].cloneNode(true);
          li.classList.add('new');
          slot.prepend(li);
          i = (i + 1) % rows.length;
          t = setTimeout(step, i === 0 ? 2600 : 1100);
        };
        step();
        return () => { clearTimeout(t); slot.replaceChildren(...original); };
      },
      // The snippet count keeps going up.
      unl(panel) {
        const count = panel.querySelector('[data-count]');
        const start = Number(count.textContent);
        const t = setInterval(() => { count.textContent = String(Number(count.textContent) + 1); }, 1400);
        return () => { clearInterval(t); count.textContent = String(start); };
      },
      // One app after another: its colour, a shortcut, then the full text.
      where(panel) {
        const logos = [...panel.querySelectorAll('.logo')];
        const bar = panel.querySelector('.bar');
        const app = panel.querySelector('.app');
        const to = panel.querySelector('.to');
        const typed = panel.querySelector('.typed');
        const caret = () => Object.assign(document.createElement('span'), { className: 'caret' });
        let i = 0;
        let t1 = 0;
        let t2 = 0;
        const show = () => {
          const d = logos[i].dataset;
          logos.forEach((l, k) => l.classList.toggle('on', k === i));
          bar.style.background = d.bg;
          bar.style.color = d.fg;
          app.textContent = d.name;
          to.textContent = d.to;
          typed.replaceChildren(Object.assign(document.createElement('span'), { className: 'chip', textContent: d.short }), caret());
          t2 = setTimeout(() => typed.replaceChildren(d.full, caret()), 700);
          i = (i + 1) % logos.length;
          t1 = setTimeout(show, 2400);
        };
        show();
        return () => { clearTimeout(t1); clearTimeout(t2); };
      },
      // An exported file comes in: the count climbs to its total and the list fills.
      sw(panel) {
        const count = panel.querySelector('[data-imported]');
        const list = panel.querySelector('.rows');
        const done = panel.querySelector('.done');
        const rows = [...list.children];
        const total = Number(count.textContent);
        let n = 0;
        let t = 0;
        const step = () => {
          if (n === 0) { list.textContent = ''; done.classList.remove('on'); }
          n = Math.min(total, n + 2);
          count.textContent = String(n);
          const want = Math.min(rows.length, Math.floor(n / 8));
          while (list.children.length < want) {
            const li = rows[list.children.length].cloneNode(true);
            li.classList.add('new');
            list.append(li);
          }
          if (n === total) { done.classList.add('on'); n = 0; t = setTimeout(step, 2500); }
          else t = setTimeout(step, 70);
        };
        step();
        return () => { clearTimeout(t); list.replaceChildren(...rows); count.textContent = String(total); done.classList.add('on'); };
      },
    };
    let stopRunner = null;
    const run = () => {
      if (stopRunner) { stopRunner(); stopRunner = null; }
      const panel = document.getElementById(tabs[current].getAttribute('aria-controls'));
      const go = runners[panel.id.replace('why-scene-', '')];
      if (go && visible && !reduce.matches) stopRunner = go(panel);
    };
    const select = (i, focus) => {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        const on = k === current;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[current].focus();
      run();
      if (bar && !why.classList.contains('stopped')) {
        bar.style.setProperty('--dwell', dwell() + 'ms');
        bar.classList.remove('run');
        void bar.offsetWidth;
        bar.classList.add('run');
      }
    };
    // How long autoplay stays on the current scene: the apps scene needs time to show all four apps.
    const dwell = () => Number(document.getElementById(tabs[current].getAttribute('aria-controls')).dataset.dwell) || 4500;
    const stop = () => {
      why.classList.add('stopped');
      clearTimeout(timer);
    };
    const tick = () => {
      clearTimeout(timer);
      if (why.classList.contains('stopped')) return;
      timer = setTimeout(() => {
        if (visible && !document.hidden) select(current + 1);
        tick();
      }, dwell());
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { stop(); select(k); });
      t.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (e.key === 'Home' || e.key === 'End' || step) {
          e.preventDefault();
          stop();
          select(e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : k + step, true);
        }
      });
    });
    // Turning on "reduce motion" while the page is open stops the cycle and the running scene.
    reduce.addEventListener?.('change', (e) => {
      if (!e.matches) return;
      stop();
      if (stopRunner) { stopRunner(); stopRunner = null; }
    });
    why.addEventListener('pointerenter', stop);
    why.addEventListener('focusin', stop);
    if (reduce.matches) stop();
    else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          const now = entries.some((e) => e.isIntersecting);
          if (now !== visible) { visible = now; run(); }
        }, { threshold: 0.3 }).observe(why);
      } else visible = true;
      select(0);
      tick();
    }
  }

  /* ---------- FAQ message card: an example question types itself while the card is on screen ---------- */
  const draft = document.querySelector('[data-draft]');
  if (draft) {
    if (reduce.matches) draft.textContent = T.drafts[0];
    else {
      let seen = !('IntersectionObserver' in window);
      if (!seen) new IntersectionObserver((entries) => { seen = entries.some((e) => e.isIntersecting); }).observe(draft);
      (async () => {
        for (let i = 0; ; i = (i + 1) % T.drafts.length) {
          draft.textContent = '';
          for (const ch of T.drafts[i]) {
            while (!seen || document.hidden) await wait(300);
            draft.textContent += ch;
            await wait(40 + Math.random() * 30);
          }
          await wait(2600);
        }
      })();
    }
  }

  /* ---------- Closing card: keys light up as if typing, only while the card is on screen ---------- */
  const keys = document.querySelector('.closing .keys');
  if (keys) {
    // Enough keys to fill the card at any width, so no row ends short; the extra ones sit outside and are clipped.
    for (let i = 0; i < 160; i++) keys.append(document.createElement('i'));
    if (!reduce.matches) {
      let seen = !('IntersectionObserver' in window);
      if (!seen) new IntersectionObserver((entries) => { seen = entries.some((e) => e.isIntersecting); }).observe(keys.parentElement);
      const all = keys.children;
      setInterval(() => {
        if (!seen || document.hidden) return;
        // light only keys inside the card: a few tries, the clipped ones are skipped
        let k;
        for (let t = 0; t < 6; t++) {
          k = all[Math.floor(Math.random() * all.length)];
          if (k.offsetTop + k.offsetHeight <= keys.clientHeight) break;
        }
        k.classList.add('lit');
        if (Math.random() < 0.18) k.classList.add('p');
        setTimeout(() => k.classList.remove('lit', 'p'), 260);
      }, 140);
    }
  }

  /* ---------- Try it yourself ---------- */
  const tryBox = document.querySelector('[data-try] textarea');
  if (tryBox) {
    const map = { ...T.tryShortcuts, '/date': null, '/tarih': null, '/datum': null };
    const prompt = document.querySelector('.try-prompt');
    const nameInput = prompt?.querySelector('input');
    let fillRange = null;
    // The box grows with its text up to a limit, then scrolls; it can't be dragged larger.
    const grow = () => {
      tryBox.style.height = 'auto';
      tryBox.style.height = `${Math.min(tryBox.scrollHeight + 2, 320)}px`;
    };
    const pulse = () => {
      tryBox.classList.remove('pulse');
      void tryBox.offsetWidth;
      tryBox.classList.add('pulse');
      setTimeout(() => tryBox.classList.remove('pulse'), 600);
    };
    const closePrompt = () => {
      if (prompt) prompt.hidden = true;
      fillRange = null;
      tryBox.focus();
    };
    const atWordStart = (before, trigger) => {
      const prev = before.charAt(before.length - trigger.length - 1);
      return !prev || /\s/.test(prev);
    };
    const expand = () => {
      const end = tryBox.selectionEnd;
      const before = tryBox.value.slice(0, end);
      const fill = T.tryFill;
      if (prompt && before.endsWith(fill.trigger) && atWordStart(before, fill.trigger)) {
        fillRange = [end - fill.trigger.length, end];
        nameInput.value = '';
        prompt.hidden = false;
        nameInput.focus();
        return;
      }
      for (const trigger of Object.keys(map)) {
        if (!before.endsWith(trigger) || !atWordStart(before, trigger)) continue;
        if (Object.values(DATE).includes(trigger) && trigger !== DATE[lang]) continue;
        const text = map[trigger] ?? today();
        tryBox.setRangeText(text, end - trigger.length, end, 'end');
        pulse();
        grow();
        return;
      }
    };
    nameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePrompt();
      } else if (e.key === 'Enter' && fillRange) {
        e.preventDefault();
        const name = nameInput.value.trim();
        if (!name) return;
        const [start, stop] = fillRange;
        tryBox.setRangeText(T.tryFill.text(name), start, stop, 'end');
        closePrompt();
        pulse();
        grow();
      }
    });
    tryBox.addEventListener('input', grow);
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
})();
