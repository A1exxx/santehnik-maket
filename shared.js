// Общее для трёх вариантов: время приезда по часам посетителя, маска телефона,
// выбор задачи с ценой, появление блоков при прокрутке, видео без лишней загрузки.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Время приезда: сейчас по Москве + 40 минут, округлено до 5 минут вверх
  const msk = () => {
    const d = new Date();
    return new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000);
  };
  const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const eta = (min) => {
    const d = msk();
    d.setMinutes(d.getMinutes() + min);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    return hhmm(d);
  };
  const tick = () => {
    document.querySelectorAll('[data-eta]').forEach((el) => { el.textContent = eta(Number(el.dataset.eta) || 40); });
    document.querySelectorAll('[data-now]').forEach((el) => { el.textContent = hhmm(msk()); });
  };
  tick();
  setInterval(tick, 30000);

  // Маска телефона +7 (___) ___-__-__
  document.querySelectorAll('input[type="tel"]').forEach((inp) => {
    const fmt = () => {
      let v = inp.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      v = v.slice(0, 11);
      const p = v.slice(1);
      let s = '+7';
      if (p.length) s += ' (' + p.slice(0, 3);
      if (p.length >= 3) s += ')';
      if (p.length > 3) s += ' ' + p.slice(3, 6);
      if (p.length > 6) s += '-' + p.slice(6, 8);
      if (p.length > 8) s += '-' + p.slice(8, 10);
      inp.value = s;
    };
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+7 ('; });
    inp.addEventListener('input', fmt);
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 1) inp.value = ''; });
  });

  // Заявка: проверка на месте, без отправки (это макет)
  document.querySelectorAll('form[data-lead]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const tel = f.querySelector('input[type="tel"]');
      const ok = f.querySelector('input[type="checkbox"]');
      const msg = f.querySelector('[data-msg]');
      const digits = tel.value.replace(/\D/g, '');
      f.classList.remove('is-err', 'is-ok');
      if (digits.length !== 11) { msg.textContent = 'Проверьте номер: нужно 10 цифр после +7.'; f.classList.add('is-err'); tel.focus(); return; }
      if (ok && !ok.checked) { msg.textContent = 'Отметьте согласие на обработку данных, без него мы не можем перезвонить.'; f.classList.add('is-err'); return; }
      f.classList.add('is-ok');
      msg.textContent = 'Это макет, заявка никуда не ушла. На рабочем сайте оператор перезвонит за минуту.';
    });
  });

  // Выбор задачи: обновляет цену, время и гарантию
  document.querySelectorAll('[data-picker]').forEach((box) => {
    const out = box.querySelector('[data-pick-out]');
    const btns = box.querySelectorAll('[data-pick]');
    const set = (b) => {
      btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const [name, price, when, warr] = JSON.parse(b.dataset.pick);
      out.querySelector('[data-o-name]').textContent = name;
      out.querySelector('[data-o-price]').textContent = price;
      out.querySelector('[data-o-when]').textContent = when;
      out.querySelector('[data-o-warr]').textContent = warr;
      out.classList.remove('flash');
      void out.offsetWidth;
      out.classList.add('flash');
    };
    btns.forEach((b) => b.addEventListener('click', () => set(b)));
  });

  // Появление при прокрутке
  const els = document.querySelectorAll('[data-rise]');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }

  // Видео: при «уменьшить движение» остаётся кадр-обложка
  document.querySelectorAll('video[data-loop]').forEach((v) => {
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    v.play().catch(() => {});
  });

  // Шапка: тень после начала прокрутки
  const head = document.querySelector('[data-head]');
  if (head) {
    const on = () => head.classList.toggle('scrolled', scrollY > 8);
    on();
    addEventListener('scroll', on, { passive: true });
  }
})();

// Нижняя панель на телефоне появляется, когда кнопки первого экрана ушли вверх
(() => {
  const dock = document.querySelector('.dock');
  if (!dock) return;
  const on = () => dock.classList.toggle('on', scrollY > innerHeight * 0.75);
  on();
  addEventListener('scroll', on, { passive: true });
})();

// Кнопка «назад к выбору»: только когда сайт открыт со страницы выбора (адрес с #vybor)
(() => {
  if (location.hash !== '#vybor') return;
  const a = document.createElement('a');
  a.href = '../index.html';
  a.textContent = '← Все варианты';
  a.setAttribute('style', 'position:fixed;left:12px;bottom:84px;z-index:60;padding:10px 14px;border-radius:999px;background:#16191c;color:#f4f5f4;font:600 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.25)');
  document.body.appendChild(a);
})();

// Мессенджеры в макете: вместо пустого перехода короткая подсказка
(() => {
  let tip, timer;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#"]');
    if (!a) return;
    const name = /max/i.test((a.getAttribute('aria-label') || '') + a.className + a.textContent) ? 'MAX'
      : /telegram|\btg\b/i.test((a.getAttribute('aria-label') || '') + a.className + a.textContent) ? 'Telegram'
      : /whats/i.test((a.getAttribute('aria-label') || '') + a.textContent) ? 'WhatsApp' : '';
    if (!name) return;
    e.preventDefault();
    if (!tip) {
      tip = document.createElement('div');
      tip.setAttribute('role', 'status');
      tip.setAttribute('style', 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:80;max-width:min(92vw,420px);padding:12px 16px;border-radius:14px;background:#16191c;color:#f4f5f4;font:500 14px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3)');
      document.body.appendChild(tip);
    }
    tip.textContent = `Это макет. На рабочем сайте кнопка откроет чат компании в ${name}.`;
    tip.style.display = 'block';
    clearTimeout(timer);
    timer = setTimeout(() => { tip.style.display = 'none'; }, 3200);
  });
})();
