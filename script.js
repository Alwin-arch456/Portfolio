/* =========================================================
   Alwin — Portfolio · script.js
   Shared by index.html, projects.html and certificates.html.
   Every feature checks that its elements exist first, so the
   same file works on every page.
   ========================================================= */

(function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
    const root = document.documentElement;

    /* ---- 1. Hero intro: split "Alwin" into letters that rise in ---- */
    const word = document.querySelector('.hero-word');
    if (word) {
        word.innerHTML = [...word.textContent].map((ch, i) =>
            `<span class="ltr"><span style="--i:${i}">${ch}</span></span>`).join('');
    }
    requestAnimationFrame(() => document.body.classList.add('loaded'));

    /* ---- 2. Statement: split into words that light up while pinned ---- */
    const statementText = document.querySelector('[data-words]');
    let words = [];
    if (statementText) {
        // <em data-g="ux">clean layouts</em> becomes one key-word span; every other word gets its own span
        statementText.innerHTML = statementText.innerHTML.trim()
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/<em data-g="(\w+)">(.*?)<\/em>|(\S+)/g, (m, g, em, plain) =>
                em ? `<span class="w hl" data-g="${g}">${em}</span>` : `<span class="w">${plain}</span>`);
        words = statementText.querySelectorAll('.w');
    }

    /* ---- 3. Reveal-on-scroll (fade, mask, clip) ---- */
    function countUp(el) {
        const target = +el.dataset.count;
        let n = 0;
        const tick = () => {
            el.textContent = String(n).padStart(2, '0');
            if (n++ < target) setTimeout(tick, 90);
        };
        tick();
    }

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            entry.target.querySelectorAll('[data-count]').forEach(countUp);
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal, .mask, .trigger').forEach(el => revealObserver.observe(el));

    /* ---- 4. Glass card (home page) ---- */
    const card = document.querySelector('.glass-card');
    let cardMarks = [], cardCaps = [], cardTicks = [], cardIndex = null, cardStep = 0;
    if (card) {
        cardMarks = card.querySelectorAll('.gc-mark');
        cardCaps = card.querySelectorAll('.gc-caption');
        cardTicks = card.querySelectorAll('.gc-ticks i');
        cardIndex = card.querySelector('.gc-index');

        // 3D tilt + light glare that follows the mouse
        if (!reduceMotion) {
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                card.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
                card.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
                card.style.setProperty('--gx', `${x * 100}%`);
                card.style.setProperty('--gy', `${y * 100}%`);
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        }
    }

    /* ---- 5. Scroll-driven effects (run once per frame) ---- */
    const nav = document.querySelector('.nav');
    const hero = document.querySelector('.hero');
    const statement = document.querySelector('.statement');
    const marqueeRows = document.querySelectorAll('.marquee-row');
    const parallaxImgs = document.querySelectorAll('[data-parallax]');
    const slides = document.querySelectorAll('[data-slide]');
    const contactTitle = document.querySelector('.contact-title');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    function update() {
        const y = window.scrollY;
        const vh = window.innerHeight;
        const max = root.scrollHeight - vh;

        // top progress bar
        root.style.setProperty('--progress', max > 0 ? y / max : 0);

        if (!reduceMotion) {
            // hero: name drifts down and fades as you leave
            if (hero) root.style.setProperty('--hero', clamp(y / hero.offsetHeight));

            // marquee: rows slide in opposite directions
            marqueeRows.forEach(row => {
                const rect = row.getBoundingClientRect();
                row.style.transform = `translateX(${(rect.top - vh) * row.dataset.speed}px)`;
            });

            // photo parallax inside its frame
            parallaxImgs.forEach(img => {
                const rect = img.parentElement.getBoundingClientRect();
                const offset = (rect.top + rect.height / 2 - vh / 2) * img.dataset.parallax;
                img.style.setProperty('--py', `${offset}px`);
            });

            // contact: "Say" and "hello." slide in from opposite sides
            if (contactTitle) {
                const cr = contactTitle.getBoundingClientRect();
                const cp = clamp((vh - cr.top) / (vh * 0.5));
                slides.forEach(s => {
                    s.style.transform = `translateX(${(1 - cp) * 10 * s.dataset.slide}vw)`;
                    s.style.opacity = 0.15 + cp * 0.85;
                });
            }
        }

        // statement: light up words while the section is pinned
        if (statement) {
            const sr = statement.getBoundingClientRect();
            const sp = clamp(-sr.top / (statement.offsetHeight - vh));
            root.style.setProperty('--statement', sp);
            // all words are lit by 80% of the way through, so the last state holds for a moment
            const lit = reduceMotion ? words.length : Math.ceil(clamp(sp / 0.8) * words.length);
            words.forEach((w, i) => w.classList.toggle('lit', i < lit));

            // the card follows the text: it shows the group of the last key word that lit up
            const GROUPS = ['ux', 'db', 'fe'];
            let group = 'ux';
            words.forEach((w, i) => { if (i < lit && w.dataset.g) group = w.dataset.g; });
            words.forEach(w => w.classList.toggle('is-current', !!w.dataset.g && w.dataset.g === group && w.classList.contains('lit')));

            if (card) {
                const step = GROUPS.indexOf(group);
                if (step !== cardStep) {
                    cardStep = step;
                    [cardMarks, cardCaps, cardTicks].forEach(list =>
                        list.forEach((el, i) => el.classList.toggle('is-active', i === step)));
                    cardIndex.textContent = `0${step + 1} / 03`;
                }
            }
        }

        // active nav link (home page only — the other pages set it in the HTML)
        if (sections.length) {
            const point = y + vh * 0.35;
            sections.forEach(section => {
                if (point >= section.offsetTop && point < section.offsetTop + section.offsetHeight) {
                    const id = section.id === 'statement' ? 'home' : section.id;
                    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + id));
                }
            });
        }
        nav.classList.toggle('scrolled', y > 10);
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => { update(); ticking = false; });
            ticking = true;
        }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    /* ---- 6. Typewriter in the hero ---- */
    const typeEl = document.querySelector('.type-target');
    if (typeEl) {
        const typeWords = typeEl.dataset.type.split('|');
        if (reduceMotion) {
            typeEl.textContent = typeWords[0];
        } else {
            let wi = 0, ci = 0, deleting = false;
            (function type() {
                const w = typeWords[wi];
                typeEl.textContent = w.slice(0, ci);
                let delay = deleting ? 40 : 80;
                if (!deleting && ci === w.length) { deleting = true; delay = 1600; }
                else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % typeWords.length; delay = 300; }
                ci += deleting ? -1 : 1;
                setTimeout(type, delay);
            })();
        }
    }

    /* ---- 7. Hero counters start after the intro ---- */
    setTimeout(() => document.querySelectorAll('.hero-stats [data-count]').forEach(countUp), 500);

    /* ---- 8. Live Singapore clock (hero + footer) ---- */
    const clocks = document.querySelectorAll('.clock');
    if (clocks.length) {
        const tickClock = () => {
            const time = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour12: false });
            clocks.forEach(c => { c.textContent = time; });
        };
        tickClock();
        setInterval(tickClock, 1000);
    }

    /* ---- 8b. Nav: phone menu + closing dropdowns with Escape ---- */
    const burger = document.querySelector('.nav-burger');
    const setMenu = open => {
        if (!burger) return;
        nav.classList.toggle('open', open);
        document.body.classList.toggle('nav-locked', open);
        burger.setAttribute('aria-expanded', open);
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        burger.querySelector('.nb-label').textContent = open ? 'Close' : 'Menu';
    };
    if (burger) {
        burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
        nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
        window.matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
    }
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        setMenu(false);
        if (document.activeElement && document.activeElement.closest('.nav-item')) document.activeElement.blur();
    });

    /* ---- 9. Light / dark mode toggle ---- */
    const toggle = document.querySelector('.theme-toggle');
    if (toggle) {
        const toggleLabel = toggle.querySelector('.tt-label');
        const applyTheme = theme => {
            if (theme === 'light') root.dataset.theme = 'light';
            else delete root.dataset.theme;
            const next = theme === 'light' ? 'Dark' : 'Light';
            toggleLabel.textContent = next;
            toggle.setAttribute('aria-label', `Switch to ${next.toLowerCase()} mode`);
            try { localStorage.setItem('theme', theme); } catch (e) {}
            document.dispatchEvent(new Event('themechange'));
        };
        applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

        toggle.addEventListener('click', e => {
            const next = root.dataset.theme === 'light' ? 'dark' : 'light';
            if (!document.startViewTransition || reduceMotion) { applyTheme(next); return; }
            // circular wipe that grows out from the button
            const x = e.clientX, y = e.clientY;
            const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            const vt = document.startViewTransition(() => applyTheme(next));
            vt.ready.then(() => {
                root.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
                    { duration: 650, easing: 'cubic-bezier(.7, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
                );
            });
        });
    }

    /* ---- 10. Copy email button ---- */
    document.querySelectorAll('[data-copy]').forEach(btn => {
        const label = btn.textContent;
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                btn.textContent = 'Copied ✓';
            } catch {
                btn.textContent = btn.dataset.copy;   // fallback: show it so they can select it
            }
            setTimeout(() => { btn.textContent = label; }, 1800);
        });
    });

    /* ---- 10b. Contact form: check the fields, then send it to FormSubmit without leaving the page ---- */
    const form = document.querySelector('.contact-form');
    if (form) {
        const status = form.querySelector('.cf-status');
        const submit = form.querySelector('.cf-submit');
        const message = form.querySelector('textarea[name="message"]');
        const count = form.querySelector('.cf-count');
        const otherBox = form.querySelector('.cf-other');
        const otherInput = form.querySelector('input[name="topicOther"]');
        const requiredFields = () => [...form.querySelectorAll('input[required], textarea[required]')];
        const fields = [...requiredFields(), otherInput].filter(Boolean);
        const submitLabel = submit.textContent;

        // "Other…" topic: show a text box for the visitor's own topic, and require it only while it's showing
        const showOther = on => {
            if (!otherBox) return;
            otherBox.hidden = !on;
            otherInput.required = on;
            if (!on) otherInput.closest('.cf-field').classList.remove('is-invalid');
        };
        form.querySelectorAll('input[name="topic"]').forEach(radio => radio.addEventListener('change', () => {
            showOther(radio.value === 'Other');
            if (radio.value === 'Other') otherInput.focus();
        }));
        const mailFallback = 'mailto:alwinwoon2000@gmail.com';

        const setStatus = (state, html) => {
            if (state) status.dataset.state = state; else delete status.dataset.state;
            status.innerHTML = html ? `<span>${html}</span>` : '';   // one span, so text + link wrap together
        };
        const check = el => {
            const ok = el.value.trim() !== '' && el.checkValidity();
            el.closest('.cf-field').classList.toggle('is-invalid', !ok);
            return ok;
        };

        // once a field has been left, re-check it as the visitor types
        fields.forEach(el => {
            el.addEventListener('blur', () => { if (el.value) check(el); });
            el.addEventListener('input', () => { if (el.closest('.is-invalid')) check(el); });
        });

        const updateCount = () => {
            count.textContent = `${message.value.length} / ${message.maxLength}`;
            count.classList.toggle('is-near', message.value.length > message.maxLength * 0.9);
        };
        message.addEventListener('input', updateCount);

        form.addEventListener('submit', async e => {
            e.preventDefault();
            const bad = requiredFields().filter(el => !check(el));
            if (bad.length) { bad[0].focus(); setStatus(null); return; }

            const data = Object.fromEntries(new FormData(form));
            if (data._honey) return;   // filled in by a bot
            if (data.topic === 'Other') data.topic = (data.topicOther || '').trim();   // their own topic replaces "Other"
            delete data.topicOther;
            data._subject = `Portfolio: ${data.topic} from ${data.name.trim()}`;

            submit.disabled = true;
            submit.textContent = 'Sending…';
            setStatus('sending', 'Sending your message…');
            try {
                const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify(data)
                });
                const json = await res.json().catch(() => ({}));
                if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || res.statusText);
                form.reset();
                showOther(false);
                updateCount();
                setStatus('success', 'Thanks! Your message is on its way.');
            } catch (err) {
                setStatus('error', `Couldn't send right now. <a href="${mailFallback}">Email me directly →</a>`);
            } finally {
                submit.disabled = false;
                submit.textContent = submitLabel;
            }
        });
    }

    /* ---- 11. Category filters (Work, Projects, Certificates) ----
       Buttons:  <button class="filter" data-filter="web">
       Items:    anything with data-category="web"
       data-category="slot" items (coming soon) only show under "All". */
    const filters = document.querySelectorAll('.filter');
    const items = document.querySelectorAll('[data-category]');
    filters.forEach(btn => {
        // add a small count next to each filter label
        const cat = btn.dataset.filter;
        const count = [...items].filter(i => i.dataset.category !== 'slot' && (cat === 'all' || i.dataset.category === cat)).length;
        btn.insertAdjacentHTML('beforeend', ` <sup>${String(count).padStart(2, '0')}</sup>`);
        if (cat !== 'all' && count === 0) btn.hidden = true;   // hide categories that have no projects yet

        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            items.forEach(item => {
                item.hidden = !(cat === 'all' || item.dataset.category === cat);
            });
        });
    });

    /* ---- 12. Certificate images: show a placeholder until you add the file ---- */
    document.querySelectorAll('.cert-thumb img').forEach(img => {
        const missing = () => img.closest('.cert-thumb').classList.add('missing');
        if (img.complete && img.naturalWidth === 0) missing();
        else img.addEventListener('error', missing);
    });

    /* ---- 13. Lightbox: click "View" to see a certificate full size ---- */
    const lightbox = document.querySelector('.lightbox');
    if (lightbox) {
        const lbImg = lightbox.querySelector('img');
        document.querySelectorAll('[data-zoom]').forEach(btn => {
            btn.addEventListener('click', () => {
                const img = btn.closest('.cert-thumb').querySelector('img');
                lbImg.src = img.src;
                lbImg.alt = img.alt;
                lightbox.showModal();
            });
        });
        lightbox.querySelector('.lb-close').addEventListener('click', () => lightbox.close());
        // click outside the image to close
        lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
    }
})();


/* =========================================================
   Background graphics
   Dot field that glows green around the cursor (all pages)
   ========================================================= */
(function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    // colours come from the CSS variables, so they follow light/dark mode
    let ACCENT = '214, 255, 31', FG = '236, 235, 228';
    function readColours() {
        const css = getComputedStyle(document.documentElement);
        ACCENT = css.getPropertyValue('--accent-rgb').trim();
        FG = css.getPropertyValue('--fg-rgb').trim();
    }
    readColours();
    document.addEventListener('themechange', () => { readColours(); if (reduceMotion) frame(0); });

    /* ---------- Dot field ---------- */
    const dots = document.querySelector('.bg-dots');
    if (!dots) return;
    const dctx = dots.getContext('2d');
    const GAP = 30;
    let W = 0, H = 0;
    let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0, hasMouse = false;

    function sizeDots() {
        W = window.innerWidth; H = window.innerHeight;
        dots.width = W * dpr; dots.height = H * dpr;
        dots.style.width = W + 'px'; dots.style.height = H + 'px';
        dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        glowX = W * 0.7; glowY = H * 0.4;
    }

    window.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        hasMouse = true; mouseX = e.clientX; mouseY = e.clientY;
    }, { passive: true });
    document.addEventListener('mouseleave', () => { hasMouse = false; });

    /* Ambient waves: a slow ribbon of thin lines drifting across the lower half of the screen.
       Each line is a sum of two sine waves; the lines are offset slightly so they fan out like silk. */
    const WAVE_LINES = 14;
    function drawWaves(t) {
        const baseY = H * 0.62;
        const amp = Math.min(H * 0.12, 110);
        const time = t * 0.00018;                       // very slow
        const step = Math.max(8, W / 120);

        // soft glow band behind the lines
        const band = dctx.createLinearGradient(0, baseY - amp * 1.6, 0, baseY + amp * 1.6);
        band.addColorStop(0, `rgba(${ACCENT}, 0)`);
        band.addColorStop(0.5, `rgba(${ACCENT}, 0.025)`);
        band.addColorStop(1, `rgba(${ACCENT}, 0)`);
        dctx.fillStyle = band;
        dctx.fillRect(0, baseY - amp * 1.6, W, amp * 3.2);

        dctx.lineWidth = 1;
        for (let i = 0; i < WAVE_LINES; i++) {
            const f = i / (WAVE_LINES - 1);             // 0 → 1 across the ribbon
            const phase = f * 1.4;
            const spread = (f - 0.5) * amp * 0.9;
            // middle lines a little brighter, edges fade out
            const alpha = 0.05 + 0.09 * (1 - Math.abs(f - 0.5) * 2);
            dctx.strokeStyle = `rgba(${i % 4 === 0 ? ACCENT : FG}, ${alpha})`;
            dctx.beginPath();
            for (let x = 0; x <= W + step; x += step) {
                const u = x / W;
                const y = baseY + spread
                    + Math.sin(u * 3.2 + time * 2 + phase) * amp * 0.55
                    + Math.sin(u * 1.3 - time * 1.3 + phase * 0.6) * amp * 0.45;
                x === 0 ? dctx.moveTo(x, y) : dctx.lineTo(x, y);
            }
            dctx.stroke();
        }
    }

    function drawDots(t) {
        dctx.clearRect(0, 0, W, H);
        drawWaves(t);

        // glow follows the mouse, or drifts slowly on its own (phones)
        const targetX = hasMouse ? mouseX : W * (0.5 + 0.35 * Math.sin(t * 0.00021));
        const targetY = hasMouse ? mouseY : H * (0.5 + 0.3 * Math.sin(t * 0.00033));
        glowX += (targetX - glowX) * 0.08;
        glowY += (targetY - glowY) * 0.08;

        const shift = (window.scrollY * 0.25) % GAP;   // dots drift slower than the page
        const RADIUS = 200;

        for (let y = -shift; y < H + GAP; y += GAP) {
            for (let x = GAP / 2; x < W; x += GAP) {
                const dx = x - glowX, dy = y - glowY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const k = Math.max(0, 1 - dist / RADIUS);
                // push dots slightly away from the glow
                const px = dist > 0 ? x + (dx / dist) * k * 10 : x;
                const py = dist > 0 ? y + (dy / dist) * k * 10 : y;
                const s = 1.4 + k * 1.6;
                dctx.fillStyle = k > 0.02
                    ? `rgba(${ACCENT}, ${0.08 + k * 0.7})`
                    : `rgba(${FG}, 0.11)`;
                dctx.fillRect(px - s / 2, py - s / 2, s, s);
            }
        }
    }

    /* ---------- Loop ---------- */
    function frame(t) {
        drawDots(t);
        if (!reduceMotion) requestAnimationFrame(frame);
    }

    function resizeAll() { sizeDots(); if (reduceMotion) frame(0); }
    window.addEventListener('resize', resizeAll);
    resizeAll();
    requestAnimationFrame(frame);
})();
