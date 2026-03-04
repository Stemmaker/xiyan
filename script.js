const $ = (s) => document.querySelector(s);

const confetti = (() => {
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, raf = 0;
  let active = true;

  const colors = ['#f7d38a', '#ffb6c8', '#8be9ff', '#ffffff'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random(),
    y: Math.random() * -0.8,
    r: 4 + Math.random() * 6,
    s: 0.2 + Math.random() * 0.9,
    a: Math.random() * Math.PI * 2,
    c: colors[(Math.random() * colors.length) | 0],
  }));

  const resize = () => {
    w = canvas.width = window.innerWidth * devicePixelRatio;
    h = canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  };

  const step = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!active) return;

    for (const p of pieces) {
      p.y += p.s * 0.012;
      p.x += Math.sin(p.a + p.y * 10) * 0.0006;
      if (p.y > 1.12) {
        p.y = -0.1;
        p.x = Math.random();
      }

      const x = p.x * window.innerWidth;
      const y = p.y * window.innerHeight;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.a + p.y * 10);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.66);
      ctx.restore();
    }

    raf = requestAnimationFrame(step);
  };

  window.addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(step);

  return {
    burst(ms = 2600) {
      active = true;
      clearTimeout(confetti._t);
      confetti._t = setTimeout(() => (active = false), ms);
    },
  };
})();

const gallery = (() => {
  const el = $('#gallery');
  const placeholders = [
    { cap: '把第一张照片放在 photos/001.jpg' },
    { cap: '把第二张照片放在 photos/002.jpg' },
    { cap: '你也可以放更多张' },
    { cap: '我可以帮你写配文' },
  ];

  const addCard = (node) => {
    const wrap = document.createElement('div');
    wrap.className = 'g';
    wrap.appendChild(node);
    el.appendChild(wrap);
  };

  const addPlaceholder = (cap) => {
    const box = document.createElement('div');
    box.style.display = 'grid';
    box.style.placeItems = 'center';
    box.style.padding = '22px';
    box.style.color = 'rgba(255,255,255,.75)';
    box.style.lineHeight = '1.7';
    box.textContent = cap;

    const capEl = document.createElement('div');
    capEl.className = 'g__cap';
    capEl.textContent = '照片占位';

    const wrap = document.createElement('div');
    wrap.className = 'g';
    wrap.appendChild(box);
    wrap.appendChild(capEl);
    el.appendChild(wrap);
  };

  const tryLoad = async () => {
    // 允许用户自己维护一个清单
    // photos/manifest.json: [{"src":"001.jpg","cap":"..."}, ...]
    try {
      const res = await fetch('photos/manifest.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('no manifest');
      const items = await res.json();
      if (!Array.isArray(items) || items.length === 0) throw new Error('empty');

      for (const it of items) {
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.alt = it.cap || '照片';
        img.src = 'photos/' + it.src;

        const cap = document.createElement('div');
        cap.className = 'g__cap';
        cap.textContent = it.cap || ' '; 

        const wrap = document.createElement('div');
        wrap.className = 'g';
        wrap.appendChild(img);
        wrap.appendChild(cap);
        el.appendChild(wrap);
      }
      return;
    } catch (e) {
      el.innerHTML = '';
      for (const p of placeholders) addPlaceholder(p.cap);
    }
  };

  return { tryLoad };
})();

const blessing = (() => {
  const form = $('#blessForm');
  const from = $('#from');
  const msg = $('#msg');
  const box = $('#blessings');

  const add = (who, text) => {
    const card = document.createElement('div');
    card.className = 'b';

    const w = document.createElement('p');
    w.className = 'b__from';
    w.textContent = who || '匿名';

    const t = document.createElement('p');
    t.className = 'b__msg';
    t.textContent = text;

    card.appendChild(w);
    card.appendChild(t);
    box.prepend(card);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const who = from.value.trim();
    const text = msg.value.trim();
    if (!text) return;
    add(who, text);
    from.value = '';
    msg.value = '';
  });

  add('爷爷奶奶', '愿宝宝健康长大，天天有好梦。');
  add('外公外婆', '愿你一生平安喜乐，永远被温柔对待。');

  return { add };
})();

(() => {
  const audio = $('#audio');
  const btnPlay = $('#btnPlay');
  const btnScroll = $('#btnScroll');

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -10% 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  btnPlay.addEventListener('click', async () => {
    confetti.burst(2800);
    try {
      await audio.play();
    } catch (e) {
      // 静音/无文件时忽略
    }
  });

  btnScroll.addEventListener('click', () => {
    $('#main').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  confetti.burst(2200);
  gallery.tryLoad();
})();
