// ==UserScript==
// @name         The Pirate Bay Translator | Effects (Stylus Sync)
// @namespace    ivan-marinov-tpb
// @version      4.1
// @description  Companion userscript for ThePirate Bay PREMIUM theme: live EN/BG translation, 3D Quality Radar, Top 100/Browse interactive deck, and ad blocker.
// @author       Ivan Marinov (JustVanko)
// @license      CC-BY-4.0
// @match        *://thepiratebay.org/*
// @match        *://*.thepiratebay.org/*
// @include      *://thepiratebay.*/*
// @grant        GM_xmlhttpRequest
// @connect      lookmyimg.com
// @connect      ibb.co
// @connect      i.ibb.co
// @connect      media-imdb.com
// @connect      imdb.com
// @connect      iamidiotareyoutoo.com
// @connect      *
// ==/UserScript==

(function() {
    'use strict';

    const toBG = {
        "browse torrents": "Разгледай торенти",
        "recent torrents": "Нови торенти",
        "top 100": "Топ 100",
        "all": "Всички",
        "audio": "Аудио",
        "video": "Видео",
        "applications": "Приложения",
        "games": "Игри",
        "porn": "Порно",
        "other": "Други",
        "category": "Категория",
        "name": "Име",
        "uploaded": "Качен на",
        "size": "Размер",
        "se": "Сийдъри",
        "le": "Лийчъри",
        "uled by": "Автор",
        "type:": "Тип:",
        "files:": "Файлове:",
        "size:": "Размер:",
        "imdb:": "IMDB:",
        "uploaded:": "Качен на:",
        "by:": "Автор:",
        "seeders:": "Сийдъри:",
        "leechers:": "Лийчъри:",
        "info hash:": "Инфо хеш:"
    };

    const toEN = {
        "разгледай торенти": "Browse Torrents",
        "нови торенти": "Recent Torrents",
        "топ 100": "Top 100",
        "всички": "All",
        "аудио": "Audio",
        "видео": "Video",
        "приложения": "Applications",
        "игри": "Games",
        "порно": "Porn",
        "други": "Other",
        "категория": "Category",
        "име": "Name",
        "качен на": "Uploaded",
        "размер": "Size",
        "сийдъри": "SE",
        "лийчъри": "LE",
        "автор": "ULed by",
        "тип:": "Type:",
        "файлове:": "Files:",
        "размер:": "Size:",
        "imdb:": "IMDB:",
        "качен на:": "Uploaded:",
        "автор:": "By:",
        "сийдъри:": "Seeders:",
        "лийчъри:": "Leechers:",
        "инфо хеш:": "Info Hash:"
    };

    function getStylusLang() {
        const marker = getComputedStyle(document.documentElement)
            .getPropertyValue('--tpb-lang')
            .replace(/['"]/g, '')
            .trim();
        return marker === "BG" ? "BG" : "EN";
    }

    function translateTPB() {
        const lang = getStylusLang();
        const isBG = (lang === "BG");
        const dict = isBG ? toBG : toEN;

        document.querySelectorAll('nav a').forEach(a => {
            const href = a.getAttribute('href') || '';
            if (href.includes('browse.php')) {
                a.textContent = isBG ? "Разгледай торенти" : "Browse Torrents";
            } else if (href.includes('top100:recent')) {
                a.textContent = isBG ? "Нови торенти" : "Recent Torrents";
            } else if (href.includes('top.php')) {
                a.textContent = isBG ? "Топ 100" : "Top 100";
            }
        });

        document.querySelectorAll('span.form-box label, li.list-header label, dl dt, section.col-center > label').forEach(el => {
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
                const raw = node.nodeValue.trim();
                const lower = raw.toLowerCase();
                if (dict[lower]) {
                    node.nodeValue = node.nodeValue.replace(raw, dict[lower]);
                }
            }
        });

        const searchInput = document.querySelector('input[name="q"]');
        if (searchInput) {
            searchInput.placeholder = isBG ? "Пиратско търсене" : "Pirate Search";
        }

        const topH1 = document.querySelector('body#browse main > h1');
        if (topH1) {
            const txt = topH1.textContent.trim();
            if (/toplists|топ 100/i.test(txt)) {
                topH1.textContent = isBG
                    ? "ТОП 100 ⋟ НАЙ — ТЕГЛЕНИ ТОРЕНТИ ПО КАТЕГОРИИ"
                    : "TOPLISTS - TOP 100 TORRENTS PER CATEGORY";
            } else if (/browse torrents|разгледай торенти/i.test(txt)) {
                topH1.textContent = isBG
                    ? "РАЗГЛЕДАЙ ТОРЕНТИ ⋟ ВСИЧКИ КАТЕГОРИИ"
                    : "BROWSE TORRENTS";
            }
        }
    }

    const unfocusSearchOnLoad = () => {
        const inp = document.querySelector('body#home input[name="q"]');
        if (inp && document.activeElement === inp) {
            inp.blur();
        }
    };
    unfocusSearchOnLoad();
    setTimeout(unfocusSearchOnLoad, 50);
    setTimeout(unfocusSearchOnLoad, 200);

    let prevCheckedSet = new Set();

    const snapshotChecked = () => {
        prevCheckedSet.clear();
        document.querySelectorAll('span.form-box input:checked, .quick-filters input:checked, section.col-center > label input:checked').forEach(inp => {
            const lbl = inp.closest('label');
            if (lbl) prevCheckedSet.add(lbl);
        });
    };

    window.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest('span.form-box, .quick-filters, section.col-center > label')) {
            snapshotChecked();
        }
    }, true);

    window.addEventListener('click', (e) => {
        const clickedLabel = e.target && e.target.closest('span.form-box label, .quick-filters label, section.col-center > label');
        if (!clickedLabel) return;

        requestAnimationFrame(() => {
            prevCheckedSet.forEach(lbl => lbl.classList.add('tpb-touched'));
            clickedLabel.classList.add('tpb-touched');
            snapshotChecked();
        });
    }, true);

    translateTPB();
    setInterval(translateTPB, 700);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initBreathtaking3DScene() {
    if (document.getElementById('tpb-3d-stage')) return;

    const stage = document.createElement('div');
    stage.id = 'tpb-3d-stage';
    Object.assign(stage.style, {
        position: 'fixed',
        inset: '0',
        width: '100vw',
        height: '100vh',
        zIndex: '-1',
        pointerEvents: 'none',
        overflow: 'hidden',
        contain: 'strict',
        willChange: 'transform',
        transition: 'background 0.6s ease'
    });

    const glCanvas = document.createElement('canvas');
    Object.assign(glCanvas.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: '0',
        transition: 'opacity 0.6s ease'
    });
    stage.appendChild(glCanvas);

    const canvas2d = document.createElement('canvas');
    Object.assign(canvas2d.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: '1',
        transition: 'opacity 0.6s ease'
    });
    stage.appendChild(canvas2d);

    const orbsConfig = [
        { size: '540px', top: '-10%', left: '-6%', depth: 0.03 },
        { size: '460px', top: '46%', left: '70%', depth: -0.04 },
        { size: '340px', top: '12%', left: '68%', depth: 0.05 },
        { size: '500px', top: '60%', left: '6%', depth: -0.025 }
    ];

    const orbElements = orbsConfig.map((d) => {
        const orb = document.createElement('div');
        Object.assign(orb.style, {
            position: 'absolute',
            width: d.size,
            height: d.size,
            top: d.top,
            left: d.left,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.85)',
            transition: 'opacity 0.6s ease',
            willChange: 'transform'
        });
        stage.appendChild(orb);
        return { el: orb, depth: d.depth };
    });

    const greenPalettes = [
        { c1: 'rgba(255,255,255,0.96)', c2: 'rgba(46,184,92,0.16)', c3: 'rgba(250,204,21,0.14)' },
        { c1: 'rgba(255,255,255,0.96)', c2: 'rgba(14,165,233,0.15)', c3: 'rgba(46,184,92,0.12)' },
        { c1: 'rgba(255,255,255,0.98)', c2: 'rgba(250,204,21,0.18)', c3: 'rgba(255,255,255,0.5)' },
        { c1: 'rgba(255,255,255,0.96)', c2: 'rgba(16,185,129,0.15)', c3: 'rgba(56,189,248,0.11)' }
    ];

    orbElements.forEach((item, i) => {
        const p = greenPalettes[i];
        item.el.style.background = `radial-gradient(circle at 30% 28%, ${p.c1} 0%, ${p.c2} 52%, ${p.c3} 82%, rgba(255,255,255,0.9) 100%)`;
        item.el.style.boxShadow = `inset 0 12px 28px rgba(255,255,255,0.95), inset 0 -18px 36px ${p.c2}, 0 24px 60px rgba(15,23,42,0.05)`;
    });

    document.body.prepend(stage);

    const gl = glCanvas.getContext('webgl') || glCanvas.getContext('experimental-webgl');
    let glReady = false;
    let uRes = null, uTime = null, uMouse = null, uLogo = null;

    if (gl) {
        const vsSource = `
            attribute vec2 a_pos;
            void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
        `;

        const fsSource = `
            precision highp float;
            uniform vec2 u_res;
            uniform float u_time;
            uniform vec2 u_mouse;
            uniform vec2 u_logo;

            float hash(vec2 p) {
                p = fract(p * vec2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return fract(p.x * p.y);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);
                f = f * f * (3.0 - 2.0 * f);
                return mix(
                    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
                    f.y
                );
            }

            float fbm(vec2 p) {
                float v = 0.0;
                float a = 0.5;
                mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
                for (int i = 0; i < 5; i++) {
                    v += a * noise(p);
                    p = rot * p * 2.02;
                    a *= 0.5;
                }
                return v;
            }

            vec3 pirateAurora(vec3 ro, vec3 rd) {
                vec3 col = vec3(0.0);
                if (rd.y <= 0.0) return col;
                for (int i = 0; i < 16; i++) {
                    float fi = float(i);
                    float t = (2.2 + fi * 0.42) / (rd.y + 0.18);
                    vec2 p = ro.xz + rd.xz * t;
                    p.x += sin(p.y * 0.4 + u_time * 0.4) * 1.6;
                    float n = fbm(p * 0.3 + vec2(u_time * 0.07, -u_time * 0.05));
                    float ribbon = smoothstep(0.45, 0.82, n) * exp(-fi * 0.12);

                    vec3 emerald = vec3(0.06, 0.78, 0.42);
                    vec3 ruby = vec3(0.92, 0.16, 0.22);
                    vec3 gold = vec3(1.0, 0.76, 0.22);

                    vec3 bandCol = mix(emerald, ruby, smoothstep(0.3, 0.7, sin(p.x * 0.45 + u_time * 0.3) * 0.5 + 0.5));
                    bandCol = mix(bandCol, gold, smoothstep(0.62, 0.88, n) * 0.65);

                    col += bandCol * ribbon * 0.15;
                }
                return col * smoothstep(0.0, 0.32, rd.y);
            }
                        vec3 particleLayer(vec2 uv, float scale, float speed, float time, vec2 wind, int mode) {
                uv *= scale;
                uv.y += time * speed;
                uv.x += sin(uv.y * 0.35 + time) * 0.4 + wind.x * speed * 0.35;
                vec2 id = floor(uv);
                vec2 gv = fract(uv) - 0.5;
                float rnd = hash(id);

                float threshold = (mode == 0) ? 0.76 : 0.88;
                if (rnd < threshold) return vec3(0.0);

                vec2 pos = vec2(sin(rnd * 62.8 + time * 1.4), cos(rnd * 41.2 + time)) * 0.22;
                vec2 p = gv - pos;
                float d = length(p);

                float cellMask = smoothstep(0.48, 0.18, length(gv));
                if (cellMask <= 0.001) return vec3(0.0);

                float twinkle = 0.6 + 0.4 * sin(time * 3.5 + rnd * 80.0);

                if (mode == 0) {
                    float ang = atan(p.y, p.x) + time * (rnd - 0.5) * 2.0 + rnd * 6.28;
                    float star = abs(cos(ang * 3.0));
                    float radius = mix(0.06, 0.16, fract(rnd * 19.1)) * (0.45 + 0.55 * pow(star, 4.0));
                    float flake = smoothstep(radius, radius * 0.15, d);
                    float core = smoothstep(0.03, 0.0, d);
                    return vec3(0.88, 0.95, 1.0) * (flake * 0.85 + core) * cellMask * twinkle;
                } else {
                    float glow = smoothstep(0.16, 0.0, d);
                    float core = smoothstep(0.04, 0.0, d);
                    vec3 sparkCol = (fract(rnd * 7.3) > 0.35) ? vec3(1.0, 0.78, 0.24) : vec3(0.98, 0.25, 0.30);
                    return sparkCol * (pow(glow, 2.2) * 0.9 + core) * cellMask * twinkle;
                }
            }

            void main() {
                vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;
                vec2 m = (u_mouse - 0.5) * 0.3;

                vec3 ro = vec3(m.x * 1.8, 0.2 + m.y * 0.5, 0.0);
                vec3 rd = normalize(vec3(uv.x + m.x * 0.22, uv.y + 0.16 + m.y * 0.18, 1.15));

                vec3 sky = mix(vec3(0.03, 0.05, 0.11), vec3(0.07, 0.13, 0.24), smoothstep(-0.2, 0.8, rd.y));

                vec2 toLogo = uv - u_logo;
                float logoDist = length(toLogo);
                float rays = 0.5 + 0.5 * cos(atan(toLogo.y, toLogo.x) * 12.0 + u_time * 0.6);
                float halo = exp(-logoDist * 4.2) * (0.28 + 0.10 * rays);
                sky += vec3(1.0, 0.76, 0.28) * halo;

                vec2 starUv = rd.xz / (rd.y + 0.45) * 20.0;
                float st = hash(floor(starUv));
                if (st > 0.992 && rd.y > 0.05) {
                    float sd = length(fract(starUv) - 0.5);
                    sky += vec3(1.0, 0.96, 0.88) * smoothstep(0.16, 0.01, sd) * (0.5 + 0.5 * sin(u_time * 3.0 + st * 90.0));
                }

                vec3 col = sky + pirateAurora(ro, rd);

                float hill = -0.22 + fbm(vec2(rd.x * 2.8 + m.x * 0.35, 2.1)) * 0.13;
                if (rd.y < hill) {
                    float rim = smoothstep(hill - 0.04, hill, rd.y);
                    vec3 ground = mix(vec3(0.02, 0.04, 0.09), vec3(0.18, 0.28, 0.45), rim * 0.6);
                    col = ground;
                }

                for (int i = 0; i < 3; i++) {
                    float depth = 1.0 + float(i) * 0.6;
                    col += particleLayer(uv + float(i) * 2.1, 4.8 * depth, 0.48 / depth, u_time, m, 0) * (1.05 - float(i) * 0.22);
                }
                col += particleLayer(uv + 1.4, 3.8, -0.20, u_time, m, 1) * 1.15;
                col += particleLayer(uv + 4.7, 6.2, -0.32, u_time, m, 1) * 0.85;

                vec2 screenUv = gl_FragCoord.xy / u_res.xy;
                float edge = length((screenUv - 0.5) * vec2(1.15, 1.35));
                float frost = smoothstep(0.56, 0.98, edge + fbm(screenUv * 12.0) * 0.16);
                col = mix(col, vec3(0.65, 0.82, 0.98), frost * 0.26);

                gl_FragColor = vec4(col, 1.0);
            }
        `;

        function compileShader(type, src) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
        }

        const prog = gl.createProgram();
        gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource));
        gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource));
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        uRes = gl.getUniformLocation(prog, 'u_res');
        uTime = gl.getUniformLocation(prog, 'u_time');
        uMouse = gl.getUniformLocation(prog, 'u_mouse');
        uLogo = gl.getUniformLocation(prog, 'u_logo');
        glReady = true;
    }

    const ctx = canvas2d.getContext('2d', { alpha: true });
    let W = (canvas2d.width = glCanvas.width = window.innerWidth);
    let H = (canvas2d.height = glCanvas.height = window.innerHeight);
    if (glReady) gl.viewport(0, 0, W, H);

    window.addEventListener('resize', () => {
        W = canvas2d.width = glCanvas.width = window.innerWidth;
        H = canvas2d.height = glCanvas.height = window.innerHeight;
        if (glReady) gl.viewport(0, 0, W, H);
    }, { passive: true });
        let lastTheme = null;
    let isXmasGlobal = false;
    let motionEnabled = true;

    function syncThemeColors() {
        const rootStyles = getComputedStyle(document.documentElement);

        motionEnabled = rootStyles.getPropertyValue('--tpb-anim')
            .replace(/['"]/g, '')
            .trim() !== '0';

        const themeVal = rootStyles.getPropertyValue('--tpb-theme')
            .replace(/['"]/g, '')
            .trim();
        const lensGlow = rootStyles.getPropertyValue('--lens-glow').trim();

        const isXmas = themeVal === 'Christmas' || lensGlow.includes('220') || lensGlow.toLowerCase().includes('dc2626');
        isXmasGlobal = isXmas;
        const themeKey = isXmas ? 'xmas' : 'green';
        if (themeKey === lastTheme) return;
        lastTheme = themeKey;

        if (isXmas && glReady) {
            stage.style.background = '#070b14';
            glCanvas.style.opacity = '1';
            canvas2d.style.opacity = '0';
            orbElements.forEach(o => (o.el.style.opacity = '0'));
        } else {
            stage.style.background = 'linear-gradient(160deg, #ffffff 0%, #f1f6f4 55%, #e3ede8 100%)';
            glCanvas.style.opacity = '0';
            canvas2d.style.opacity = '1';
            orbElements.forEach(o => (o.el.style.opacity = '1'));
        }
    }

    syncThemeColors();
    setInterval(syncThemeColors, 500);

    const nodes = Array.from({ length: 46 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: 1.8 + Math.random() * 2.2
    }));

    const shards = Array.from({ length: 14 }, (_, idx) => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.15 - Math.random() * 0.25,
        size: 16 + Math.random() * 22,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        sides: idx % 2 === 0 ? 3 : 4
    }));

    let mouseX = -9999, mouseY = -9999;
    let targetX = 0, targetY = 0, curX = 0, curY = 0;
    let normTx = 0.5, normTy = 0.5, normMx = 0.5, normMy = 0.5;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        targetX = e.clientX - W / 2;
        targetY = e.clientY - H / 2;
        normTx = e.clientX / (W || 1);
        normTy = 1.0 - e.clientY / (H || 1);
    }, { passive: true });

    const maxDistSq = 135 * 135;
    const maxMouseSq = 175 * 175;
    let shaderClock = 0;
    let lastFrameTime = performance.now();

    function renderScene(now) {
        const dt = Math.min(0.05, (now - lastFrameTime) * 0.001);
        lastFrameTime = now;

        if (isXmasGlobal && glReady) {
            if (motionEnabled) {
                shaderClock += dt;
                normMx += (normTx - normMx) * 0.05;
                normMy += (normTy - normMy) * 0.05;
            }

            let lx = 0.0, ly = 0.36;
            const logoEl = document.querySelector('header img, #logo img, img[src*="tpb"], a[href="/"] img, header a');
            if (logoEl) {
                const rect = logoEl.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    const centerX = rect.left + rect.width * 0.5;
                    const centerY = rect.top + rect.height * 0.5;
                    lx = (centerX - 0.5 * W) / (H || 1);
                    ly = ((H - centerY) - 0.5 * H) / (H || 1);
                }
            }

            gl.uniform2f(uRes, W, H);
            gl.uniform1f(uTime, shaderClock);
            gl.uniform2f(uMouse, normMx, normMy);
            gl.uniform2f(uLogo, lx, ly);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, W, H);

            if (motionEnabled) {
                const rgbPrimary = '22, 163, 74';
                const rgbSecondary = '14, 165, 233';

                for (let k = 0; k < shards.length; k++) {
                    const s = shards[k];
                    s.x += s.vx;
                    s.y += s.vy;
                    s.angle += s.spin;

                    if (s.y < -60) { s.y = H + 60; s.x = Math.random() * W; }
                    if (s.x < -60) s.x = W + 60;
                    if (s.x > W + 60) s.x = -60;

                    const cos = Math.cos(s.angle);
                    const sin = Math.sin(s.angle);
                    ctx.setTransform(cos, sin, -sin, cos, s.x, s.y);
                    ctx.beginPath();
                    for (let i = 0; i < s.sides; i++) {
                        const a = (i * 2 * Math.PI) / s.sides;
                        const px = Math.cos(a) * s.size;
                        const py = Math.sin(a) * s.size * (s.sides === 4 ? 0.65 : 1);
                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();

                    const grad = ctx.createLinearGradient(-s.size, -s.size, s.size, s.size);
                    grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
                    grad.addColorStop(0.5, `rgba(${rgbPrimary}, 0.12)`);
                    grad.addColorStop(1, `rgba(${rgbSecondary}, 0.16)`);

                    ctx.fillStyle = grad;
                    ctx.fill();
                    ctx.lineWidth = 1.3;
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
                    ctx.stroke();
                }

                ctx.setTransform(1, 0, 0, 1, 0, 0);

                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    n.x += n.vx;
                    n.y += n.vy;

                    if (n.x < 0 || n.x > W) n.vx *= -1;
                    if (n.y < 0 || n.y > H) n.vy *= -1;

                    for (let j = i + 1; j < nodes.length; j++) {
                        const n2 = nodes[j];
                        const dx = n.x - n2.x;
                        const dy = n.y - n2.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq < maxDistSq) {
                            const alpha = (1 - Math.sqrt(distSq) / 135) * 0.24;
                            ctx.beginPath();
                            ctx.moveTo(n.x, n.y);
                            ctx.lineTo(n2.x, n2.y);
                            ctx.strokeStyle = `rgba(${rgbPrimary}, ${alpha})`;
                            ctx.lineWidth = 1;
                            ctx.stroke();
                        }
                    }

                    const mdx = n.x - mouseX;
                    const mdy = n.y - mouseY;
                    const mDistSq = mdx * mdx + mdy * mdy;
                    if (mDistSq < maxMouseSq) {
                        const mAlpha = (1 - Math.sqrt(mDistSq) / 175) * 0.45;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(mouseX, mouseY);
                        ctx.strokeStyle = `rgba(${rgbSecondary}, ${mAlpha})`;
                        ctx.lineWidth = 1.25;
                        ctx.stroke();
                    }

                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${rgbPrimary}, 0.42)`;
                    ctx.fill();
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
                    ctx.stroke();
                }

                curX += (targetX - curX) * 0.05;
                curY += (targetY - curY) * 0.05;
            } else {
                curX += (0 - curX) * 0.08;
                curY += (0 - curY) * 0.08;
            }

            for (let i = 0; i < orbElements.length; i++) {
                const item = orbElements[i];
                item.el.style.transform = `translate3d(${curX * item.depth}px, ${curY * item.depth}px, 0)`;
            }
        }

        requestAnimationFrame(renderScene);
    }

    requestAnimationFrame(renderScene);
}

initBreathtaking3DScene();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initQuickPreviewCard() {
        if (document.getElementById('tpb-quick-preview')) return;

        const card = document.createElement('div');
        card.id = 'tpb-quick-preview';
        document.body.appendChild(card);

        let hoverTimer = null;

        const hwProfile = (() => {
            const cores = navigator.hardwareConcurrency || 4;
            const ram = navigator.deviceMemory || 4;
            let gpu = '';

            try {
                const canvas = document.createElement('canvas');
                const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
                if (gl) {
                    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                    gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
                }
            } catch {}

            const gpuUpper = (gpu || '').toUpperCase();
            const isHighEndGPU = /(RTX\s*\d{3}|RX\s*\d{3}|APPLE M\s*(PRO|MAX|ULTRA))/i.test(gpuUpper);
            const isDiscreteGPU = /(RTX|GTX|RADEON RX|RADEON PRO|ARC A\d|APPLE M[1-9]|QUADRO)/i.test(gpuUpper);
            const isModernIGPU = /(IRIS XE|RADEON GRAPHICS|UHD GRAPHICS 7|VEGA)/i.test(gpuUpper);

            let powerScore = 40;
            if (cores >= 20) powerScore += 45;
            else if (cores >= 12) powerScore += 32;
            else if (cores >= 8) powerScore += 22;
            else if (cores >= 6) powerScore += 12;
            else if (cores <= 2) powerScore -= 15;

            if (ram >= 8) powerScore += 15;
            else if (ram <= 2) powerScore -= 12;

            if (isHighEndGPU) powerScore += 50;
            else if (isDiscreteGPU) powerScore += 32;
            else if (isModernIGPU) powerScore += 12;
            else if (/INTEL.*HD|SOFTWARE|SWIFTSHADER|LLVMPIPE/i.test(gpuUpper)) powerScore -= 15;

            return {
                cores,
                ram,
                gpu: gpu || 'Standard GPU',
                powerScore: Math.max(25, Math.min(150, powerScore))
            };
        })();

        function isPreviewEnabled() {
            const val = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-preview')
                .replace(/['"]/g, '')
                .trim();
            return val === '1';
        }

        function getLang() {
            const val = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-lang')
                .replace(/['"]/g, '')
                .trim();
            return val === 'BG' ? 'BG' : 'EN';
        }

        function parseToGiB(sizeText) {
            const match = sizeText.replace(/\u00a0/g, ' ').match(/([\d.,]+)\s*(KiB|MiB|GiB|TiB|KB|MB|GB|TB)/i);
            if (!match) return 0;

            const num = parseFloat(match[1].replace(',', '.'));
            const unit = match[2].toUpperCase();

            if (unit.startsWith('T')) return num * 1024;
            if (unit.startsWith('G')) return num;
            if (unit.startsWith('M')) return num / 1024;
            if (unit.startsWith('K')) return num / (1024 * 1024);
            return 0;
        }

        function evaluateHardwareLoad(title, sizeText, categoryText, isBG) {
            const upper = title.toUpperCase();
            const catUpper = (categoryText || '').toUpperCase();
            const gib = parseToGiB(sizeText);

            const isVideo = /VIDEO|MOVIE|TV|PORN|ФИЛМ|СЕРИАЛ|ВИДЕО|4K|HD/.test(catUpper);

            if (!isVideo) {
                return {
                    hasMeter: false,
                    pct: 0,
                    tierClass: 'no-meter',
                    label: categoryText || (isBG ? 'Файл' : 'File')
                };
            }

            let fileDemand = 12;
            if (/8K|4320P/.test(upper)) fileDemand += 55;
            else if (/2160P|4K|UHD/.test(upper)) fileDemand += 28;
            else if (/1080P/.test(upper)) fileDemand += 10;

            if (/REMUX/.test(upper)) fileDemand += 20;
            if (/HEVC|H\.?265|X265|AV1/.test(upper)) fileDemand += 12;
            if (/\bHDR\b|HDR10|DOLBY\.?VISION|\bDV\b|10BIT/.test(upper)) fileDemand += 6;

            fileDemand += Math.min(45, gib * 0.55);

            const loadPct = Math.max(18, Math.min(96, Math.round((fileDemand / hwProfile.powerScore) * 58)));

            if (loadPct >= 72) {
                return {
                    hasMeter: true,
                    pct: loadPct,
                    tierClass: 'load-high',
                    label: isBG ? `🔥 Тежък за GPU/CPU (${loadPct}%)` : `🔥 Heavy Playback (${loadPct}%)`
                };
            }
            if (loadPct >= 45) {
                return {
                    hasMeter: true,
                    pct: loadPct,
                    tierClass: 'load-mid',
                    label: isBG ? `⚡ Средно натоварване (${loadPct}%)` : `⚡ Moderate Playback (${loadPct}%)`
                };
            }
            return {
                hasMeter: true,
                pct: loadPct,
                tierClass: 'load-low',
                label: isBG ? `✅ Лесен за възпроизвеждане (${loadPct}%)` : `✅ Smooth Playback (${loadPct}%)`
            };
        }

        function positionCard(e) {
            const pad = 18;
            const rect = card.getBoundingClientRect();
            const w = rect.width || 430;
            const h = rect.height || 110;

            let left = e.clientX + pad;
            let top = e.clientY + pad;

            if (left + w > window.innerWidth - 12) left = e.clientX - w - pad;
            if (top + h > window.innerHeight - 12) top = Math.max(12, window.innerHeight - h - 12);

            card.style.left = `${left}px`;
            card.style.top = `${top}px`;
        }

        document.addEventListener('mouseover', (e) => {
            if (!isPreviewEnabled()) return;
            const link = e.target.closest('#torrents li.list-entry .item-title a, #torrents li.list-entry a[href*="description.php"]');
            if (!link) return;

            clearTimeout(hoverTimer);

            const row = link.closest('li.list-entry');
            const title = link.textContent.trim();
            const category = row?.querySelector('.item-type')?.textContent.trim() || '';
            const sizeCell = row?.querySelector('.item-size');
            const size = sizeCell?.dataset.origSize || sizeCell?.textContent.trim() || '';
            const isBG = getLang() === 'BG';

            const hwEval = evaluateHardwareLoad(title, size, category, isBG);

            const meta = [
                size,
                hwEval.label
            ].filter(Boolean);

            hoverTimer = setTimeout(() => {
                if (!isPreviewEnabled()) return;
                positionCard(e);

                card.classList.remove('load-low', 'load-mid', 'load-high', 'no-meter');
                card.classList.add(hwEval.tierClass);
                if (hwEval.hasMeter) {
                    card.style.setProperty('--qp-load', `${hwEval.pct}%`);
                }

                const badgesHtml = meta.map((m, idx) =>
                    `<span class="qp-badge ${idx === 0 ? 'accent' : ''}" data-text="${m}">${m}</span>`
                ).join('');

                card.innerHTML = `
                    <div class="qp-title">${title}</div>
                    <div class="qp-badges">${badgesHtml}</div>
                `;
                card.classList.add('visible');
            }, 220);
        });

        document.addEventListener('mousemove', (e) => {
            if (card.classList.contains('visible')) positionCard(e);
        }, { passive: true });

        document.addEventListener('mouseout', (e) => {
            const link = e.target.closest('#torrents li.list-entry .item-title a, #torrents li.list-entry a[href*="description.php"]');
            if (!link) return;
            clearTimeout(hoverTimer);
            card.classList.remove('visible');
        });
    }

    initQuickPreviewCard();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initVisitedTorrents() {
        const STORAGE_KEY = 'tpb_viewed_ids_v1';

        function getSettings() {
            const cs = getComputedStyle(document.documentElement);
            const raw = cs.getPropertyValue('--tpb-visited').replace(/['"]/g, '').trim();
            const enabled = raw !== '0';
            const isBG = cs.getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim() === 'BG';
            return { enabled, isBG };
        }

        function getViewedSet() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                return new Set(parsed.filter((item) => typeof item === 'string'));
            } catch {
                return new Set();
            }
        }

        function saveViewedId(id) {
            if (!id || typeof id !== 'string') return;
            try {
                const list = Array.from(getViewedSet());
                const filtered = list.filter((item) => item !== id);
                filtered.push(id);
                if (filtered.length > 500) filtered.splice(0, filtered.length - 500);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
            } catch {}
        }

        function extractTorrentId(url) {
            if (!url) return null;
            const match = url.match(/[?&]id=(\d+)/i) || url.match(/\/torrent\/(\d+)/i);
            return match ? match[1] : null;
        }

        const currentPageId = extractTorrentId(window.location.href);
        if (currentPageId && window.location.pathname.includes('description')) {
            saveViewedId(currentPageId);
        }

        document.addEventListener('mousedown', (e) => {
            if (e.button !== 0 && e.button !== 1) return;
            const link = e.target.closest('#torrents li.list-entry .item-title a, #torrents li.list-entry a[href*="description"]');
            if (!link) return;

            const id = extractTorrentId(link.href);
            if (id) {
                saveViewedId(id);
                setTimeout(renderVisited, 80);
            }
        }, true);

        function renderVisited() {
            const { enabled, isBG } = getSettings();
            const viewed = getViewedSet();
            const badgeText = isBG ? '✓ Видяно' : '✓ Viewed';
            const rows = document.querySelectorAll('#torrents li.list-entry, ol#torrents > li');

            rows.forEach((row) => {
                if (row.classList.contains('list-header')) return;
                const link = row.querySelector('.item-title a, a[href*="description"]');
                if (!link) return;

                const id = extractTorrentId(link.href);
                const isViewed = enabled && id && viewed.has(id);

                row.classList.toggle('tpb-viewed-row', Boolean(isViewed));

                let badge = row.querySelector('.tpb-viewed-badge');
                if (!isViewed) {
                    if (badge) badge.remove();
                    return;
                }

                const targetCol = row.querySelector('.item-icons') || link.parentElement;

                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'tpb-viewed-badge';
                    targetCol.appendChild(badge);
                } else if (badge.parentElement !== targetCol) {
                    targetCol.appendChild(badge);
                }

                if (badge.textContent !== badgeText) {
                    badge.textContent = badgeText;
                }
            });
        }

        renderVisited();

        new MutationObserver(() => renderVisited())
            .observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });

        new MutationObserver(() => renderVisited())
            .observe(document.head, { childList: true, subtree: true, characterData: true });

        new MutationObserver(() => renderVisited())
            .observe(document.body, { childList: true, subtree: true });

        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY) renderVisited();
        });
    }

    initVisitedTorrents();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initImageLightbox() {
function getSettings() {
            const cs = getComputedStyle(document.documentElement);
            const isBG = cs.getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim() === 'BG';
            return { enabled: true, isBG };
        }

        const IMG_HOST_REGEX = /(https?:\/\/[^\s<>"']+\.(?:jpg|jpeg|png|webp|gif)(?:\?[^\s<>"']*)?|https?:\/\/(?:www\.)?(?:lookmyimg\.com\/image\/[\w-]+|ibb\.co\/[\w-]+)(?:\/[^\s<>"']*)?)/gi;

        function linkifyDescription() {
            if (!getSettings().enabled) return;
            const descEl = document.querySelector('#descr, .nfo, pre');
            if (!descEl || descEl.dataset.lbParsed) return;
            descEl.dataset.lbParsed = '1';

            const walker = document.createTreeWalker(descEl, NodeFilter.SHOW_TEXT, null);
            const textNodes = [];
            let node;
            while ((node = walker.nextNode())) {
                if (IMG_HOST_REGEX.test(node.nodeValue)) {
                    textNodes.push(node);
                }
                IMG_HOST_REGEX.lastIndex = 0;
            }

            textNodes.forEach((tNode) => {
                const frag = document.createDocumentFragment();
                const parts = tNode.nodeValue.split(IMG_HOST_REGEX);

                parts.forEach((part) => {
                    if (!part) return;
                    if (IMG_HOST_REGEX.test(part)) {
                        IMG_HOST_REGEX.lastIndex = 0;
                        const a = document.createElement('a');
                        a.href = part;
                        a.className = 'tpb-img-link';
                        a.innerHTML = `🖼 ${part}`;
                        frag.appendChild(a);
                    } else {
                        frag.appendChild(document.createTextNode(part));
                    }
                    IMG_HOST_REGEX.lastIndex = 0;
                });

                tNode.parentNode.replaceChild(frag, tNode);
            });
        }

        const overlay = document.createElement('div');
        overlay.id = 'tpb-lightbox-overlay';
        overlay.innerHTML = `
            <div id="tpb-lightbox-box">
                <div id="tpb-lightbox-status" style="display:none;"></div>
                <img id="tpb-lightbox-img" src="" alt="Screenshot" />
                <div id="tpb-lightbox-bar">
                    <button type="button" class="tpb-lb-btn" id="tpb-lb-prev">◀</button>
                    <span id="tpb-lightbox-counter">1 / 1</span>
                    <button type="button" class="tpb-lb-btn" id="tpb-lb-next">▶</button>
                    <a class="tpb-lb-btn" id="tpb-lb-orig" href="#" target="_blank" rel="noopener">↗</a>
                    <button type="button" class="tpb-lb-btn" id="tpb-lb-close">✕</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const imgEl = document.getElementById('tpb-lightbox-img');
        const statusEl = document.getElementById('tpb-lightbox-status');
        const counterEl = document.getElementById('tpb-lightbox-counter');
        const origBtn = document.getElementById('tpb-lb-orig');

        const resolvedCache = new Map();
        let galleryLinks = [];
        let currentIndex = 0;

        function fetchImageAsBlob(imgUrl) {
            return new Promise((resolve) => {
                if (typeof GM_xmlhttpRequest === 'undefined') {
                    resolve(imgUrl);
                    return;
                }
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: imgUrl,
                    responseType: 'blob',
                    headers: { 'Referer': imgUrl },
                    onload: (res) => {
                        if (res.status >= 200 && res.status < 300 && res.response) {
                            const blobUrl = URL.createObjectURL(res.response);
                            resolve(blobUrl);
                        } else {
                            resolve(imgUrl);
                        }
                    },
                    onerror: () => resolve(imgUrl)
                });
            });
        }

        function resolveDirectImage(pageUrl) {
            if (resolvedCache.has(pageUrl)) {
                return Promise.resolve(resolvedCache.get(pageUrl));
            }
            if (/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(pageUrl)) {
                return fetchImageAsBlob(pageUrl).then((blobUrl) => {
                    resolvedCache.set(pageUrl, blobUrl);
                    return blobUrl;
                });
            }

            return new Promise((resolve) => {
                if (typeof GM_xmlhttpRequest === 'undefined') {
                    resolve(pageUrl);
                    return;
                }
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: pageUrl,
                    onload: async (res) => {
                        const html = res.responseText || '';
                        const ogMatch = html.match(/property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
                            || html.match(/content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
                            || html.match(/<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i);

                        const directUrl = ogMatch && ogMatch[1] ? ogMatch[1] : pageUrl;
                        const blobUrl = await fetchImageAsBlob(directUrl);
                        resolvedCache.set(pageUrl, blobUrl);
                        resolve(blobUrl);
                    },
                    onerror: () => resolve(pageUrl)
                });
            });
        }

        async function showImageAt(index) {
            if (!galleryLinks.length) return;
            currentIndex = (index + galleryLinks.length) % galleryLinks.length;
            const url = galleryLinks[currentIndex];
            const { isBG } = getSettings();

            counterEl.textContent = `${currentIndex + 1} / ${galleryLinks.length}`;
            origBtn.href = url;
            origBtn.textContent = isBG ? '↗ Отвори в нов прозорец' : '↗ Open Tab';
            document.getElementById('tpb-lb-close').textContent = isBG ? '✕ Затвори' : '✕ Close';

            imgEl.style.display = 'none';
            statusEl.style.display = 'block';
            statusEl.textContent = isBG ? 'Зареждане на HD снимка...' : 'Loading HD image...';
            overlay.classList.add('open');

            const directUrl = await resolveDirectImage(url);
            imgEl.onload = () => {
                statusEl.style.display = 'none';
                imgEl.style.display = 'block';
            };
            imgEl.onerror = () => {
                statusEl.textContent = isBG ? 'Неуспешно зареждане. Ползвай бутона за нов прозорец.' : 'Failed to load inline. Use Open Tab.';
            };
            imgEl.src = directUrl;
        }

        document.addEventListener('click', (e) => {
            if (!getSettings().enabled) return;
            const link = e.target.closest('a.tpb-img-link');
            if (!link) return;

            e.preventDefault();
            galleryLinks = Array.from(document.querySelectorAll('a.tpb-img-link')).map((a) => a.href);
            const idx = galleryLinks.indexOf(link.href);
            showImageAt(idx >= 0 ? idx : 0);
        });

        document.getElementById('tpb-lb-prev').addEventListener('click', () => showImageAt(currentIndex - 1));
        document.getElementById('tpb-lb-next').addEventListener('click', () => showImageAt(currentIndex + 1));
        document.getElementById('tpb-lb-close').addEventListener('click', () => overlay.classList.remove('open'));
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('open');
        });

        document.addEventListener('keydown', (e) => {
            if (!overlay.classList.contains('open')) return;
            if (e.key === 'Escape') overlay.classList.remove('open');
            if (e.key === 'ArrowLeft') showImageAt(currentIndex - 1);
            if (e.key === 'ArrowRight') showImageAt(currentIndex + 1);
        });

        linkifyDescription();
        new MutationObserver(() => linkifyDescription())
            .observe(document.body, { childList: true, subtree: true });
    }

    initImageLightbox();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initInlineDescriptionGallery() {
        const descr = document.querySelector('#descr, .nfo, #detailsframe pre');
        if (!descr || document.getElementById('tpb-inline-thumbs')) return;

        const IMG_HOST_RX = /(lookmyimg\.com|imgbox\.com|postimg\.cc|ibb\.co|imgur\.com|imagebam\.com|pixhost\.to|turboimagehost\.com|\.(jpg|jpeg|png|webp)(\?.*)?$)/i;

        const links = Array.from(descr.querySelectorAll('a[href]')).filter((a) => {
            const href = a.href || '';
            return IMG_HOST_RX.test(href) && !/imdb\.com|themoviedb\.org/i.test(href);
        });

        if (links.length === 0) return;

        const strip = document.createElement('div');
        strip.id = 'tpb-inline-thumbs';
        descr.parentElement.insertBefore(strip, descr);

        const resolvedImages = [];

        function resolveDirectImageUrl(pageUrl) {
            return new Promise((resolve) => {
                if (/\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(pageUrl)) {
                    return resolve(pageUrl);
                }
                if (typeof GM_xmlhttpRequest === 'undefined') {
                    return resolve(null);
                }
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: pageUrl,
                    onload: (res) => {
                        try {
                            const doc = new DOMParser().parseFromString(res.responseText, 'text/html');
                            const ogImg = doc.querySelector('meta[property="og:image"], meta[name="twitter:image"]')?.content;
                            if (ogImg) return resolve(new URL(ogImg, pageUrl).href);

                            const bigImg = Array.from(doc.querySelectorAll('img[src]'))
                                .map((img) => new URL(img.getAttribute('src'), pageUrl).href)
                                .find((src) => /\.(jpg|jpeg|png|webp)/i.test(src) && !/logo|icon|avatar|banner|thumb/i.test(src));

                            resolve(bigImg || null);
                        } catch {
                            resolve(null);
                        }
                    },
                    onerror: () => resolve(null)
                });
            });
        }

        links.forEach((link, idx) => {
            const card = document.createElement('div');
            card.className = 'tpb-thumb-card';
            card.innerHTML = `<img alt="Preview ${idx + 1}"><span class="tpb-thumb-badge">#${idx + 1}</span>`;
            strip.appendChild(card);

            link.classList.add('tpb-hidden-img-link');
            if (link.nextSibling && link.nextSibling.nodeName === 'BR') {
                link.nextSibling.style.display = 'none';
            }

            resolveDirectImageUrl(link.href).then((directUrl) => {
                if (!directUrl) {
                    card.remove();
                    link.classList.remove('tpb-hidden-img-link');
                    return;
                }

                const imgEl = card.querySelector('img');
                imgEl.src = directUrl;
                imgEl.onload = () => card.classList.add('loaded');

                const currentIdx = resolvedImages.length;
                resolvedImages.push(directUrl);

                card.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    link.click();
                });
            });
        });
    }

    initInlineDescriptionGallery();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function blockFakeTabTitle() {
        const FAKE_TITLE_RX = /^\(\d+\)\s*New Message!?$/i;
        let lastCleanTitle = FAKE_TITLE_RX.test(document.title.trim())
            ? 'The Pirate Bay'
            : document.title;
        let lastFakeTitle = FAKE_TITLE_RX.test(document.title.trim())
            ? document.title.trim()
            : '';

        const isAdsBlockerEnabled = () => {
            const val = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-block-ads')
                .replace(/['"]/g, '')
                .trim();
            return val === '1';
        };

        const syncTitle = () => {
            const enabled = isAdsBlockerEnabled();
            const current = document.title.trim();

            if (FAKE_TITLE_RX.test(current)) {
                lastFakeTitle = current;
                if (enabled && document.title !== lastCleanTitle) {
                    document.title = lastCleanTitle;
                }
            } else {
                if (current) lastCleanTitle = document.title;
                if (!enabled && lastFakeTitle && document.title !== lastFakeTitle) {
                    document.title = lastFakeTitle;
                }
            }
        };

        const titleEl = document.querySelector('title');
        if (!titleEl) return;

        syncTitle();

        new MutationObserver(syncTitle)
            .observe(titleEl, { childList: true, characterData: true, subtree: true });

        new MutationObserver(syncTitle)
            .observe(document.head, { childList: true, subtree: true, characterData: true });
    }

    blockFakeTabTitle();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initDetailsPageUpgrade() {
        const magnets = Array.from(document.querySelectorAll('a[href^="magnet:"]'));
        if (!magnets.length) return;

        const isBG = () => {
            const txt = document.body.innerText || '';
            return txt.includes('Сийдъри:') || txt.includes('Свали този торент') || localStorage.getItem('tpb_lang') === 'bg';
        };

        const labelText = isBG() ? 'Здраве на торента' : 'Torrent Health';
        const tipText = isBG()
            ? 'Оценката се изчислява на база общия брой сийдъри и натоварването от лийчъри.'
            : 'Score is calculated based on total active seeders and leecher load.';

        const existingCard = document.getElementById('tpb-health-card');

        if (existingCard) {
            const lbl = existingCard.querySelector('.tpb-health-label');
            const tip = existingCard.querySelector('.tpb-health-tooltip');
            if (lbl && lbl.textContent !== labelText) lbl.textContent = labelText;
            if (tip && tip.textContent !== tipText) tip.textContent = tipText;
            return;
        }

        const topMagnet = magnets[0];
        if (topMagnet) {
            const pageText = document.body.innerText || '';
            const seedMatch = pageText.match(/(?:Сийдъри|Seeders):\s*(\d+)/i);
            const leechMatch = pageText.match(/(?:Лийчъри|Leechers):\s*(\d+)/i);

            if (seedMatch && leechMatch) {
                const seeds = parseInt(seedMatch[1], 10);
                const leech = parseInt(leechMatch[1], 10);

                let pct = 0;
                if (seeds > 0) {
                    const seedVolume = Math.min(1, Math.log10(seeds + 1) / Math.log10(5000));
                    const ratioScore = seeds / (seeds + leech);
                    pct = Math.round((seedVolume * 0.85 + ratioScore * 0.15) * 100);
                    pct = Math.min(100, Math.max(5, pct));
                }

                const level = pct < 35 ? 'low' : (pct < 75 ? 'mid' : 'high');

                const card = document.createElement('div');
                card.id = 'tpb-health-card';
                card.dataset.health = level;
                card.innerHTML = `
                    <div class="tpb-health-header">
                        <span class="tpb-health-label">${labelText}</span>
                        <span class="tpb-health-pct">${pct}%</span>
                    </div>
                    <div class="tpb-health-track">
                        <div class="tpb-health-fill" style="width: ${pct}%;"></div>
                    </div>
                    <div class="tpb-health-tooltip">${tipText}</div>
                `;

                topMagnet.parentNode.insertBefore(card, topMagnet);
            }
        }
    }

    initDetailsPageUpgrade();
    setTimeout(initDetailsPageUpgrade, 700);
    setInterval(initDetailsPageUpgrade, 1000);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initDescriptionFormatter() {
        const descText = document.querySelector('#description_text');
        if (!descText || descText.dataset.tpbFormatted === '1') return;
        descText.dataset.tpbFormatted = '1';

        const walker = document.createTreeWalker(descText, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
            if (!node.parentElement.closest('a, script, style, #tpb-inline-thumbs') && node.nodeValue.trim().length > 0) {
                textNodes.push(node);
            }
        }

        const fullPlain = textNodes.map(n => n.nodeValue).join('\n');
        const lines = fullPlain.split('\n');
        const kvCount = lines.filter(l => !/^https?:\/\//i.test(l.trim()) && /^[^:]{2,34}\s*:\s*.+$/.test(l.trim())).length;

        if (kvCount >= 3) {
            const formattedWrap = document.createElement('div');
            formattedWrap.id = 'tpb-formatted-body';
            let currentGrid = null;
            let currentProseCard = null;

            const isSeparatorLine = (str) => {
                return /^[=\-_*~#./\\|+]{4,}$/.test(str.replace(/\s+/g, ''));
            };

            const isSectionHeader = (str, rawOriginal) => {
                if (/^[=\-_*~#]{2,}\s*.+?\s*[=\-_*~#]{2,}$/.test(rawOriginal.trim())) return true;
                if (/^(General|Video|Audio(\s*\(.*\)|\s*#\d+)?|Text(\s*\(.*\)|\s*#\d+)?|Subtitles?(\s*\(.*\))?|Menu|Chapters|Base Layer|Enhancement Layer|SUB LIST|AUDIO LIST)$/i.test(str)) return true;
                if (str.length >= 3 && str.length <= 42 && /^[A-Z0-9\s#_-]+$/.test(str) && !/\.(mkv|mp4|avi|txt)$/i.test(str)) return true;
                return false;
            };

            lines.forEach((rawLine) => {
                const line = rawLine.trim().replace(/^[=\-_*~#]{2,}\s*|\s*[=\-_*~#]{2,}$/g, '').trim();
                if (!line || isSeparatorLine(line)) return;

                if (isSectionHeader(line, rawLine)) {
                    const sec = document.createElement('div');
                    sec.className = 'tpb-mi-section';
                    sec.textContent = line;
                    formattedWrap.appendChild(sec);
                    currentGrid = null;
                    currentProseCard = null;
                    return;
                }

                if (/^https?:\/\/\S+$/i.test(line)) {
                    currentGrid = null;
                    currentProseCard = null;
                    const linkCard = document.createElement('div');
                    linkCard.className = 'tpb-mi-grid';
                    const isImdb = line.includes('imdb.com');
                    const isYt = line.includes('youtu');
                    const label = isImdb ? 'IMDb' : (isYt ? 'YouTube' : 'Link');
                    linkCard.innerHTML = `<div class="tpb-mi-row"><span class="tpb-mi-key">${label}</span><a class="tpb-mi-val" href="${line}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${line}</a></div>`;
                    formattedWrap.appendChild(linkCard);
                    return;
                }

                const kvMatch = line.match(/^([^:]{2,34}?)\s*:\s*(.+)$/);
                if (kvMatch) {
                    currentProseCard = null;
                    if (!currentGrid) {
                        currentGrid = document.createElement('div');
                        currentGrid.className = 'tpb-mi-grid';
                        formattedWrap.appendChild(currentGrid);
                    }
                    const row = document.createElement('div');
                    row.className = 'tpb-mi-row';
                    row.innerHTML = `<span class="tpb-mi-key">${kvMatch[1]}</span><span class="tpb-mi-val">${kvMatch[2]}</span>`;
                    currentGrid.appendChild(row);
                    return;
                }

                currentGrid = null;
                if (!currentProseCard) {
                    currentProseCard = document.createElement('div');
                    currentProseCard.className = 'tpb-mi-grid';
                    currentProseCard.style.padding = '10px 14px';
                    formattedWrap.appendChild(currentProseCard);
                }
                const p = document.createElement('div');
                p.className = 'tpb-mi-note';
                p.textContent = line;
                currentProseCard.appendChild(p);
            });

            textNodes.forEach(n => { n.nodeValue = ''; });
            descText.appendChild(formattedWrap);
        }
    }

    initDescriptionFormatter();
    setTimeout(initDescriptionFormatter, 700);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initAuthorCreditBadge() {
        const container = document.querySelector('#description_container');
        if (!container || document.getElementById('tpb-author-tab')) return;

        const tab = document.createElement('button');
        tab.id = 'tpb-author-tab';
        tab.type = 'button';
        tab.innerHTML = '<span class="tpb-at-dot"></span><span>3D Glass UI • Ivan Marinov</span>';
        container.appendChild(tab);

        const openAuthorModal = () => {
            document.getElementById('tpb-author-modal')?.remove();

            const stylusLang = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-lang')
                .replace(/['"]/g, '')
                .trim();
            const isBG = stylusLang === 'BG';

            const modal = document.createElement('div');
            modal.id = 'tpb-author-modal';
            modal.innerHTML =
                '<div class="tpb-am-card">' +
                    '<button type="button" class="tpb-am-close" title="Close">✕</button>' +
                    '<div class="tpb-am-badge">' + (isBG ? 'АВТОРСКИ ДИЗАЙН И СКРИПТ' : 'CUSTOM THEME & SCRIPT') + '</div>' +
                    '<h3 class="tpb-am-title">🖤 The Pirate Bay — 3D Glass UI 🖤</h3>' +
                    '<p class="tpb-am-author">' + (isBG ? 'Създадено от ' : 'Created by ') + '<strong>Ivan Marinov (JustVanko)</strong></p>' +
                    '<div class="tpb-am-divider"></div>' +
                    '<div class="tpb-am-desc">' +
                        (isBG
                            ? '<span style="background: rgba(0, 0, 0, 0.74); color: #FFF; padding: 3px 10px; border-radius: 6px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px;"><b>Добре дошли в новия облик на TPB</b></span><br><br>' +
                              'Един проект, създаден за хората!<br>Този проект е създаден с много старание и внимание към детайла, за да превърне остарелия интерфейс с визия на ниво <b>Netflix</b>.' +
                              '<hr style="border: 0; height: 1px; background: rgba(15, 23, 42, 0.08); margin: 12px 0;">' +
                              '✨ <b>Какво получаваш?:</b> Двуезичен режим (<span style="color: #054b96;"><b>EN</b></span> / <span style="color: #059669;"><b>BG</b></span>), контрол над анимациите, индикатор за здравето на торента и <a href="https://dox.abv.bg/download?id=b3b25dd6af&code=1#" download><b>специфичен шаблон със собствен BBCode за АВТОРИ</b></a>.' +
                              '<hr style="border: 0; height: 1px; background: rgba(15, 23, 42, 0.08); margin: 12px 0;">' +
                              '<span style="font-size: 11.5px; color: #64748b;">Следете за нови обновления • Всички права запазени © 2027</span>'

                         : '<span style="background: rgba(0, 0, 0, 0.74); color: #FFF; padding: 3px 10px; border-radius: 6px; font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px;"><b>Welcome to the new TPB design</b></span><br><br>' +
                              'One project, create for the people!<br>This project was created with great care and attention to detail to transform the outdated interface into one with a look on par with <b>Netflix</b>.' +
                              '<hr style="border: 0; height: 1px; background: rgba(15, 23, 42, 0.08); margin: 12px 0;">' +
                              '✨ <b>Highlights:</b> Bilingual mode (<span style="color: #054b96;"><b>EN</b></span> / <span style="color: #059669;"><b>BG</b></span>), animation control, live torrent health bar, and a <a href="https://dox.abv.bg/download?id=b3b25dd6af&code=1#" download><b>specific template with custom BBCode for AUTHORS</b></a>.' +
                              '<hr style="border: 0; height: 1px; background: rgba(15, 23, 42, 0.08); margin: 12px 0;">' +
                              '<span style="font-size: 11.5px; color: #64748b;">Stay tuned for updates • All rights reserved © 2027</span>'
                        ) +
                    '</div>' +
                    '<div class="tpb-am-tags">' +
                        '<span>Stylus CSS</span>' +
                        '<span>Tampermonkey JS</span>' +
                        '<span>v4.1</span>' +
                    '</div>' +
                '</div>';

            modal.addEventListener('click', (e) => {
                if (e.target === modal || e.target.classList.contains('tpb-am-close')) {
                    modal.remove();
                }
            });

            document.body.appendChild(modal);
        };

        tab.addEventListener('click', openAuthorModal);
    }

    initAuthorCreditBadge();
    setTimeout(initAuthorCreditBadge, 700);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function initReleaseComparator() {
    function getLangDict() {
        const cssLang = getComputedStyle(document.documentElement)
            .getPropertyValue('--tpb-lang')
            .replace(/['"]/g, '')
            .trim()
            .toUpperCase();
        const isBg = cssLang === 'BG' || document.body.innerText.includes('Категория');

        return isBg ? {
            checkTitle: 'Маркирай за сравнение',
            maxAlert: 'Можеш да сравниш максимум 4 релийза едновременно.',
            selected: (n) => `Избрани: <b>${n}</b> от 4`,
            compareBtn: '⚖️ Сравни релийзите',
            clearBtn: 'Изчисти',
            loading: '⏳ Анализ на качеството на релийзите...',
            modalTitle: '⚖️ Сравнение на качеството',
            closeBtn: '✕ Затвори',
            winner: '🏆 ПО-ДОБЪР ИЗБОР',
            rowRelease: 'Релийз',
            rowSource: 'Качество / Източник',
            rowRes: 'Резолюция / Кодек',
            rowHdr: 'HDR / Цвят',
            rowAudio: 'Аудио формат',
            rowExtras: 'Допълнително',
            rowSize: 'Размер',
            rowMusicType: 'Тип аудио / Формат',
            rowMusicQual: 'Качество / Честота',
            srcRemux: 'UHD / BluRay REMUX (Без компресия)',
            srcBluray: 'BluRay Кодиран',
            srcWebdl: 'WEB-DL (Оригинален стрийм)',
            srcCam: 'CAM / TS (Ниско качество)',
            srcMusicLossless: 'Lossless (Без загуба)',
            srcMusicLossy: 'Компресирано (Със загуба)',
            musicStdQual: 'Стандартно (16-bit / Непосочено)',
            sdr: 'SDR (Стандартен)',
            extHybrid: 'Хибридно издание',
            ext10bit: '10-битов цвят',
            extStd: 'Стандартно издание'
        } : {
            checkTitle: 'Select to compare',
            maxAlert: 'You can compare up to 4 releases at once.',
            selected: (n) => `Selected: <b>${n}</b> of 4`,
            compareBtn: '⚖️ Compare releases',
            clearBtn: 'Clear',
            loading: '⏳ Analyzing release quality...',
            modalTitle: '⚖️ Quality Comparison',
            closeBtn: '✕ Close',
            winner: '🏆 BETTER CHOICE',
            rowRelease: 'Release',
            rowSource: 'Quality / Source',
            rowRes: 'Resolution / Codec',
            rowHdr: 'HDR / Color',
            rowAudio: 'Audio Format',
            rowExtras: 'Extras',
            rowSize: 'Size',
            rowMusicType: 'Audio Type / Format',
            rowMusicQual: 'Quality / Sample Rate',
            srcRemux: 'UHD / BluRay REMUX (Lossless)',
            srcBluray: 'BluRay Encode',
            srcWebdl: 'WEB-DL (Original Stream)',
            srcCam: 'CAM / TS (Low Quality)',
            srcMusicLossless: 'Lossless Audio',
            srcMusicLossy: 'Lossy / Compressed',
            musicStdQual: 'Standard (16-bit / Unspecified)',
            sdr: 'SDR (Standard)',
            extHybrid: 'Hybrid Release',
            ext10bit: '10-bit Color',
            extStd: 'Standard Release'
        };
    }

    const rows = document.querySelectorAll('table tbody tr, #torrents .list-entry');
    const selected = new Map();

    rows.forEach((row, idx) => {
        const titleLink = row.querySelector('a[href*="description.php"], a[href*="/torrent/"]');
        if (!titleLink) return;

        const catText = row.querySelector('td:first-child, .list-item.item-type')?.innerText || row.innerText.slice(0, 45);
        const isAllowedCategory = /\b(Video|Audio)\b/i.test(catText) && !/\b(Applications|Games|Porn|Other)\b/i.test(catText);
        if (!isAllowedCategory) return;

        const isMusic = /\bAudio\b/i.test(catText);

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'tpb-cmp-check';
        cb.title = getLangDict().checkTitle;

        cb.addEventListener('change', () => {
            const T = getLangDict();
            if (cb.checked) {
                if (selected.size >= 4) {
                    cb.checked = false;
                    alert(T.maxAlert);
                    return;
                }
                const rowText = row.innerText;
                const sizeMatch = rowText.match(/(\d+(?:\.\d+)?\s*(?:GiB|MiB|GB|MB))/i);

                selected.set(idx, {
                    url: titleLink.href,
                    title: titleLink.innerText.trim(),
                    size: sizeMatch ? sizeMatch[1] : '—',
                    isMusic
                });
            } else {
                selected.delete(idx);
            }
            updateBar();
        });

        titleLink.parentElement.insertBefore(cb, titleLink);
    });
        const initT = getLangDict();
    const bar = document.createElement('div');
    bar.id = 'tpb-cmp-bar';
    bar.innerHTML = `
        <span id="tpb-cmp-count">${initT.selected(0)}</span>
        <button class="tpb-cmp-btn" id="tpb-cmp-run">${initT.compareBtn}</button>
        <button class="tpb-cmp-clear" id="tpb-cmp-reset">${initT.clearBtn}</button>
    `;
    document.body.appendChild(bar);

    const modal = document.createElement('div');
    modal.id = 'tpb-cmp-modal';
    modal.innerHTML = `<div class="tpb-cmp-box" id="tpb-cmp-content"></div>`;
    document.body.appendChild(modal);

    function closeCmpModal() {
        if (modal.style.display === 'none' || modal.classList.contains('closing')) return;
        modal.classList.add('closing');
        setTimeout(() => {
            modal.style.display = 'none';
            modal.classList.remove('closing');
        }, 230);
    }

    modal.addEventListener('click', (e) => { if (e.target === modal) closeCmpModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCmpModal(); });

    function updateBar() {
        const T = getLangDict();
        document.getElementById('tpb-cmp-count').innerHTML = T.selected(selected.size);
        document.getElementById('tpb-cmp-run').innerHTML = T.compareBtn;
        document.getElementById('tpb-cmp-reset').innerHTML = T.clearBtn;
        bar.classList.toggle('visible', selected.size >= 2);
    }

    document.getElementById('tpb-cmp-reset').onclick = () => {
        selected.clear();
        document.querySelectorAll('.tpb-cmp-check').forEach(c => c.checked = false);
        updateBar();
    };
        document.getElementById('tpb-cmp-run').onclick = async () => {
        const T = getLangDict();
        const content = document.getElementById('tpb-cmp-content');
        content.innerHTML = `<div style="text-align:center;padding:40px;font-weight:600;">${T.loading}</div>`;
        modal.classList.remove('closing');
        modal.style.display = 'flex';

        const items = await Promise.all([...selected.values()].map(async (item) => {
            let desc = '';
            try {
                const res = await fetch(item.url);
                const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
                desc = doc.body.innerText || '';
            } catch {}

            const t = item.title;
            const getSpec = (rx) => desc.match(rx)?.[1]?.trim() || null;
            const sizeVal = parseFloat(item.size) || 0;
            const sizeInGb = /MiB|MB/i.test(item.size) ? sizeVal / 1024 : sizeVal;

            if (item.isMusic) {
                const musicFmt = (t.match(/\b(FLAC|WAV|ALAC|DSD|MP3|AAC|OGG|M4A)\b/i)?.[0] || '—').toUpperCase();
                const isLossless = /FLAC|WAV|ALAC|DSD/i.test(musicFmt);

                const hiResMatch = t.match(/\b(24|16)[\s\-\/\.](44\.1|48|88\.2|96|192)\b/i);
                const bitMatch = t.match(/\b(24[\s-]?bit|16[\s-]?bit)\b/i)?.[0] || (hiResMatch ? `${hiResMatch[1]}-bit` : '');
                const khzMatch = t.match(/(\d+(?:\.\d+)?)\s?khz/i)?.[1] || (hiResMatch ? hiResMatch[2] : '');
                const kbpsMatch = t.match(/\b(320|256|192|128)\s?kbps\b/i)?.[0] || (/\bV0\b/i.test(t) ? 'V0 (VBR)' : '');

                const qualParts = [];
                if (bitMatch) qualParts.push(bitMatch);
                if (khzMatch) qualParts.push(`${khzMatch} kHz`);
                if (kbpsMatch) qualParts.push(kbpsMatch);

                const musicQual = qualParts.length ? qualParts.join(' / ') : T.musicStdQual;
                const musicType = `${isLossless ? T.srcMusicLossless : T.srcMusicLossy} • ${musicFmt}`;

                const sourceScore = isLossless ? 50 : 20;
                let audioScore = isLossless ? 35 : (/320/i.test(kbpsMatch) ? 20 : 10);
                if (/24/i.test(bitMatch)) audioScore += 15;
                if (parseFloat(khzMatch) >= 96) audioScore += 10;
                else if (parseFloat(khzMatch) >= 48) audioScore += 5;

                return { ...item, isMusic: true, musicType, musicQual, sourceScore, audioScore, totalScore: sourceScore + audioScore };
            }

            const resMatch = t.match(/(2160p|1080p|720p|480p)/i)?.[0].toLowerCase() || '—';
            const resScore = resMatch === '2160p' ? 40 : resMatch === '1080p' ? 25 : resMatch === '720p' ? 10 : 0;

            let source = '—', sourceScore = 0;
            if (/REMUX/i.test(t)) { source = T.srcRemux; sourceScore = 50; }
            else if (/BluRay|BDRip/i.test(t)) { source = T.srcBluray; sourceScore = 35; }
            else if (/WEB-DL/i.test(t)) { source = T.srcWebdl; sourceScore = 30; }
            else if (/WEBRip/i.test(t)) { source = 'WEBRip'; sourceScore = 20; }
            else if (/HDRip|DVDRip/i.test(t)) { source = 'HDRip'; sourceScore = 10; }
            else if (/CAM|TS|TELESYNC/i.test(t)) { source = T.srcCam; sourceScore = -60; }

            const codec = getSpec(/Format\s*:\s*(HEVC|AVC|AV1)/i) || (t.match(/(H\.?265|x265|HEVC|H\.?264|x264|AV1)/i)?.[0].toUpperCase() || '—');
            const hdrRaw = getSpec(/HDR format\s*:\s*([^\n\r]+)/i) || (t.match(/(DV|Dolby\.?Vision|HDR10\+|HDR10|HDR)/gi)?.join(' / ') || T.sdr);
            let hdrScore = (/DV|Dolby/i.test(hdrRaw) && /HDR10/i.test(hdrRaw)) ? 30 : (/DV|Dolby|HDR10\+/i.test(hdrRaw) ? 25 : (/HDR/i.test(hdrRaw) ? 15 : 0));

            const audioCodec = getSpec(/Commercial name\s*:\s*([^\n\r]+)/i) || (t.match(/(TrueHD[\.\s]?Atmos|TrueHD|Atmos|DTS-HD[\.\s]?MA|DTS[\.\s]?MA|DTS-HD|DTS|DDP[\.\s]?5\.1|EAC3|AC3|AAC)/i)?.[0].replace(/\./g, ' ') || '');
            const channels = t.match(/\b(7\.1|5\.1|2\.0)\b/)?.[0] || '';
            const audioMatch = [audioCodec, channels].filter(Boolean).join(' ') || '—';

            let audioScore = /TrueHD|Atmos|DTS-HD|DTS MA/i.test(audioMatch) ? 25 : (/DTS|DDP|EAC3/i.test(audioMatch) ? 15 : (/5\.1|7\.1/i.test(audioMatch) ? 10 : (/AC3|AAC/i.test(audioMatch) ? 5 : 0)));

            let bitrateScore = 0;
            if (sourceScore > 0 && sizeInGb > 0) {
                if (resMatch === '1080p') bitrateScore = sizeInGb < 1.8 ? -18 : (sizeInGb < 2.5 ? -10 : Math.min(Math.round(sizeInGb * 1.5), 15));
                else if (resMatch === '2160p') bitrateScore = sizeInGb < 8 ? -20 : Math.min(Math.round(sizeInGb * 0.4), 20);
                else if (resMatch === '720p') bitrateScore = sizeInGb < 1.0 ? -10 : Math.min(Math.round(sizeInGb * 2), 10);
            }

            const extras = [];
            if (/IMAX/i.test(t)) extras.push('IMAX');
            if (/Hybrid/i.test(t)) extras.push(T.extHybrid);
            if (/10bit/i.test(t)) extras.push(T.ext10bit);

            return {
                ...item, isMusic: false, resolution: resMatch, source, sourceScore, codec,
                hdr: hdrRaw, hdrScore, audio: audioMatch, audioScore,
                extras: extras.length ? extras.join(' • ') : T.extStd,
                totalScore: resScore + sourceScore + hdrScore + audioScore + bitrateScore + (extras.length * 2)
            };
        }));
                const maxScore = Math.max(...items.map(i => i.totalScore));
        const maxSource = Math.max(...items.map(i => i.sourceScore));
        const maxAudio = Math.max(...items.map(i => i.audioScore));
        const allMusic = items.every(i => i.isMusic);

        const bodyRows = allMusic ? `
            <tr>
                <th>${T.rowMusicType}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    <span class="${i.sourceScore === maxSource && maxSource > 0 ? 'tpb-spec-win' : ''}">${i.musicType}</span>
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowMusicQual}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    <span class="${i.audioScore === maxAudio && maxAudio > 0 ? 'tpb-spec-win' : ''}">${i.musicQual}</span>
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowSize}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}"><b>${i.size}</b></td>`).join('')}
            </tr>
        ` : `
            <tr>
                <th>${T.rowSource}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    <span class="${i.sourceScore === maxSource && maxSource > 0 ? 'tpb-spec-win' : ''}">${i.source}</span>
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowRes}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    <b>${i.resolution}</b> • ${i.codec}
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowHdr}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    ${!i.hdr.startsWith('SDR') ? `<span class="tpb-badge-best">${i.hdr}</span>` : i.hdr}
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowAudio}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">
                    <span class="${i.audioScore === maxAudio && maxAudio > 0 ? 'tpb-spec-win' : ''}">${i.audio}</span>
                </td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowExtras}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}">${i.extras}</td>`).join('')}
            </tr>
            <tr>
                <th>${T.rowSize}</th>
                ${items.map(i => `<td class="${i.totalScore === maxScore ? 'tpb-winner-col' : ''}"><b>${i.size}</b></td>`).join('')}
            </tr>
        `;

        content.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;">
                <h3 style="margin:0;font-size:18px;">${T.modalTitle}</h3>
                <button class="tpb-cmp-clear" id="tpb-cmp-close-btn">${T.closeBtn}</button>
            </div>
            <table class="tpb-cmp-table">
                <tr>
                    <th>${T.rowRelease}</th>
                    ${items.map(i => {
                        const isWinner = i.totalScore === maxScore && maxScore > 0;
                        return `<td class="${isWinner ? 'tpb-winner-col' : ''}" style="font-weight:700;word-break:break-word;">
                            ${isWinner ? `<div class="tpb-winner-badge">${T.winner}</div>` : ''}
                            ${i.title}
                        </td>`;
                    }).join('')}
                </tr>
                ${bodyRows}
            </table>
        `;

        document.getElementById('tpb-cmp-close-btn').onclick = closeCmpModal;
    };
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

setTimeout(() => {
        document.querySelectorAll('#torrents .list-item.item-name, table td:nth-child(2)').forEach(cell => {
            const link = cell.querySelector('a[href*="description.php"], a[href*="/torrent/"]');
            if (!link) return;

            const track = document.createElement('div');
            track.className = 'tpb-title-track';
            link.parentNode.insertBefore(track, link);
            track.appendChild(link);

            const overflow = link.scrollWidth - track.clientWidth;
            if (overflow > 5) {
                track.classList.add('tpb-is-long');
                track.style.setProperty('--scroll-dist', `-${overflow + 12}px`);
            }
        });
    }, 300);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function fixSizeColumnOnly() {
    let desc = true;

    document.addEventListener('click', function (e) {
        const el = e.target.closest('.list-header a, .list-header label, th a, th label');
        if (!el) return;

        const text = el.textContent.trim().toLowerCase();
        if (text !== 'size' && text !== 'размер') return;

        e.preventDefault();
        e.stopImmediatePropagation();

        const entries = Array.from(document.querySelectorAll('#torrents .list-entry:not(.list-header), table:not(.tpb-cmp-table) tbody tr'));
        if (entries.length < 2) return;
        const parent = entries[0].parentElement;

        const getBytes = (row) => {
            const sizeCell = row.querySelector('.item-size, td:nth-child(6), td:nth-child(5)');
            const raw = sizeCell ? sizeCell.textContent : row.textContent;
            const m = raw.match(/(\d+(?:[.,]\d+)?)\s*(TiB|GiB|MiB|KiB|TB|GB|MB|KB|ТБ|ГБ|МБ|КБ)/i);
            if (!m) return 0;

            const val = parseFloat(m[1].replace(',', '.'));
            const unit = m[2].toUpperCase();
            if (unit.startsWith('T') || unit.startsWith('Т')) return val * 1099511627776;
            if (unit.startsWith('G') || unit.startsWith('Г')) return val * 1073741824;
            if (unit.startsWith('M') || unit.startsWith('М')) return val * 1048576;
            if (unit.startsWith('K') || unit.startsWith('К')) return val * 1024;
            return val;
        };

        entries.sort((a, b) => desc ? getBytes(b) - getBytes(a) : getBytes(a) - getBytes(b));
        desc = !desc;

        entries.forEach(row => parent.appendChild(row));
    }, true);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function initPosterGridView() {
    if (location.pathname.includes('description')) return;

    function startGrid() {
        if (document.getElementById('tpb-view-toggle')) return;
        const rows = Array.from(document.querySelectorAll('#torrents .list-entry:not(.list-header), table:not(.tpb-cmp-table) tbody tr'));
        if (!rows.length) return;

        function checkIsBg() {
            const cssLang = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
            return cssLang === 'BG' || (cssLang !== 'EN' && document.body.innerText.includes('Категория'));
        }

        const qfBar = document.querySelector('#tpb-quick-filters, .quick-filters');
        const tableEl = document.querySelector('#torrents, table:not(.tpb-cmp-table)');
        const host = qfBar || tableEl?.parentElement;
        if (!host) return;

        const toggle = document.createElement('div');
        toggle.id = 'tpb-view-toggle';
        toggle.innerHTML = `
            <button class="tpb-vt-btn active" data-mode="table"></button>
            <button class="tpb-vt-btn" data-mode="grid"></button>
        `;

        let lastToggleLang = null;
        function syncToggleLang() {
            const isBgNow = checkIsBg();
            if (lastToggleLang === isBgNow) return;
            lastToggleLang = isBgNow;

            toggle.querySelector('[data-mode="table"]').textContent = isBgNow ? '📋 Списък' : '📋 Default';
            toggle.querySelector('[data-mode="grid"]').textContent = isBgNow ? '🎬 Решетка' : '🎬 Grid';
        }

        syncToggleLang();
        setInterval(syncToggleLang, 500);

        if (qfBar) {
            qfBar.appendChild(toggle);
        } else {
            const topControls = document.createElement('div');
            topControls.style.cssText = 'text-align:center; margin: 8px auto;';
            topControls.appendChild(toggle);
            tableEl.parentNode.insertBefore(topControls, tableEl);
        }

        const grid = document.createElement('div');
        grid.id = 'tpb-poster-grid';
        tableEl.parentNode.insertBefore(grid, tableEl.nextSibling);

        let gridBuilt = false;
        let isLoadingPosters = false;
        const cardRefs = [];
        const titleCache = new Map();
        const blobCache = new Map();

        async function drawPosterBitmap(imgUrl, mediaEl) {
            if (!imgUrl) return false;
            try {
                let blobPromise = blobCache.get(imgUrl);
                if (!blobPromise) {
                    blobPromise = (async () => {
                        const res = await fetch(imgUrl);
                        if (!res.ok) return null;
                        const b = await res.blob();
                        return b.size >= 500 ? b : null;
                    })();
                    blobCache.set(imgUrl, blobPromise);
                }

                const blob = await blobPromise;
                if (!blob) return false;

                const bitmap = await createImageBitmap(blob);
                const cvs = document.createElement('canvas');
                cvs.width = 300;
                cvs.height = 450;
                Object.assign(cvs.style, { width: '100%', height: '100%', display: 'block', objectFit: 'cover' });
                cvs.getContext('2d').drawImage(bitmap, 0, 0, 300, 450);
                bitmap.close();

                mediaEl.querySelector('.tpb-poster-fallback')?.remove();
                mediaEl.prepend(cvs);
                return true;
            } catch {
                return false;
            }
        }

        function extractCleanInfo(raw) {
            const yearMatch = raw.match(/\b(19\d{2}|20\d{2})\b/);
            const year = yearMatch ? yearMatch[1] : '';

            const title = raw
                .replace(/[\[\(\{]?\b(19\d{2}|20\d{2})\b[\]\)\}]?.*/i, '')
                .replace(/\b(2160p|1080p|720p|480p|4K|UHD|BluRay|BDRip|WEB-DL|WEBRip|HDRip|DVDRip|REMUX|REPACK|PROPER|HEVC|x265|x264|H\.?264|H\.?265|10bit|HDR10\+?|HDR|DV|Dolby|Atmos|DTS|DDP|AAC|5\.1|7\.1|S\d{2}E?\d{0,2}|Season\s*\d+|Complete|XXX|Part\s*\d+)\b.*/i, '')
                .replace(/[\.\_\-\(\)\[\]]+/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();

            return { title, year };
        }

        async function fetchPosterFromWeb(rawTitle) {
            const { title: cleanTitle, year } = extractCleanInfo(rawTitle);
            if (!cleanTitle || cleanTitle.length < 2) return null;

            const key = `${cleanTitle.toLowerCase()}_${year}`;
            if (titleCache.has(key)) return titleCache.get(key);

            const promise = (async () => {
                const isSeries = /\b(S\d{2}|Season\s*\d+)\b/i.test(rawTitle);
                const typeTag = isSeries ? 'TV series' : 'film';
                const query = `${cleanTitle} ${year} ${typeTag}`.replace(/\s+/g, ' ').trim();

                try {
                    const wikiHost = ['en', 'wikipedia', 'org'].join('.');
                    const res = await fetch(`https://${wikiHost}/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=3&prop=pageimages&pilicense=any&pithumbsize=400&format=json&origin=*`);
                    if (res.ok) {
                        const data = await res.json();
                        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
                        pages.sort((a, b) => (a.index || 99) - (b.index || 99));
                        const hit = pages.find(p => p?.thumbnail?.source);
                        if (hit) return hit.thumbnail.source;
                    }
                } catch {}
                return null;
            })();

            titleCache.set(key, promise);
            return promise;
        }

        function syncGridFilters() {
            if (!document.body.classList.contains('tpb-grid-mode')) return;

            const activeTags = Array.from(document.querySelectorAll('#tpb-quick-filters .active, .quick-filters .active, .qf-chip.active, [data-qf].active'))
                .map(el => el.textContent.trim().toLowerCase())
                .filter(Boolean);

            for (let i = 0; i < cardRefs.length; i++) {
                const { card, row, titleLower } = cardRefs[i];
                const rowHidden = row && (row.style.display === 'none' || row.hidden || row.classList.contains('hidden'));
                const tagMismatch = activeTags.length > 0 && !activeTags.every(tag => titleLower.includes(tag));

                card.classList.toggle('tpb-card-hidden', Boolean(rowHidden || tagMismatch));
            }

            autoLoadVisiblePosters();
        }

        function syncAllCheckboxes() {
            for (let i = 0; i < cardRefs.length; i++) {
                const { origCheck, checkBtn } = cardRefs[i];
                if (origCheck && checkBtn) {
                    checkBtn.classList.toggle('checked', origCheck.checked);
                }
            }
        }

        async function autoLoadVisiblePosters() {
            if (isLoadingPosters || !document.body.classList.contains('tpb-grid-mode')) return;
            const pendingCards = cardRefs
                .filter(ref => !ref.card.dataset.posterAttempted && !ref.card.classList.contains('tpb-card-hidden'))
                .map(ref => ref.card);
            if (!pendingCards.length) return;

            isLoadingPosters = true;
            const queue = [...pendingCards];
            const workers = Array.from({ length: 6 }, async () => {
                while (queue.length) {
                    const card = queue.shift();
                    if (card.dataset.posterAttempted) continue;
                    card.dataset.posterAttempted = '1';

                    const imgUrl = await fetchPosterFromWeb(card.dataset.title);
                    if (imgUrl) {
                        await drawPosterBitmap(imgUrl, card.querySelector('.tpb-poster-media'));
                    }
                }
            });

            await Promise.all(workers);
            isLoadingPosters = false;
        }

        function buildGrid() {
            if (gridBuilt) {
                syncGridFilters();
                syncAllCheckboxes();
                autoLoadVisiblePosters();
                return;
            }
            gridBuilt = true;

            const isBgNow = checkIsBg();
            const frag = document.createDocumentFragment();

            rows.forEach((row) => {
                const link = row.querySelector('a[href*="description.php"], a[href*="/torrent/"]');
                if (!link) return;

                const title = link.innerText.trim();
                const rowTxt = row.innerText;
                const catText = row.querySelector('td:first-child, .list-item.item-type')?.innerText || rowTxt.slice(0, 45);
                const isAllowedCategory = /\b(Video|Audio)\b/i.test(catText) && !/\b(Applications|Games|Porn|Other)\b/i.test(catText);

                const size = rowTxt.match(/(\d+(?:[.,]\d+)?\s*(?:GiB|MiB|GB|MB))/i)?.[1] || '—';
                const qual = title.match(/(2160p|1080p|720p|REMUX|FLAC|MP3)/i)?.[0].toUpperCase() || '';

                const seedEl = row.querySelector('.item-seed, td:nth-child(6), td:nth-last-child(3)');
                const leechEl = row.querySelector('.item-leech, td:nth-child(7), td:nth-last-child(2)');
                const se = seedEl ? seedEl.innerText.trim() : '0';
                const le = leechEl ? leechEl.innerText.trim() : '0';

                const card = document.createElement('div');
                card.className = 'tpb-poster-card';
                card.dataset.title = title;

                const origCheck = row.querySelector('.tpb-cmp-check');
                const checkHtml = isAllowedCategory
                    ? `<div class="tpb-poster-check-wrap ${origCheck?.checked ? 'checked' : ''}" title="${isBgNow ? 'Маркирай за сравнение' : 'Select to compare'}">✓</div>`
                    : '';

                card.innerHTML = `
                    ${checkHtml}
                    <a class="tpb-poster-link" href="${link.href}">
                        <div class="tpb-poster-media">
                            <div class="tpb-poster-fallback">${title}</div>
                            ${qual ? `<span class="tpb-poster-qual">${qual}</span>` : ''}
                        </div>
                        <div class="tpb-poster-info">
                            <div class="tpb-poster-title" title="${title}">${title}</div>
                            <div class="tpb-poster-meta">
                                <span class="tpb-pm-size">${size}</span>
                                <span><span class="tpb-pm-se">▲ ${se}</span> / <span class="tpb-pm-le">▼ ${le}</span></span>
                            </div>
                        </div>
                    </a>
                `;

                const checkBtn = isAllowedCategory ? card.querySelector('.tpb-poster-check-wrap') : null;
                if (checkBtn) {
                    checkBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!origCheck) return;

                        const nextState = !origCheck.checked;
                        origCheck.checked = nextState;
                        origCheck.dispatchEvent(new Event('change', { bubbles: true }));
                        checkBtn.classList.toggle('checked', origCheck.checked);
                    });
                }

                cardRefs.push({
                    card,
                    row,
                    titleLower: title.toLowerCase(),
                    origCheck,
                    checkBtn
                });

                frag.appendChild(card);

                const checkVisited = () => {
                    const isVis = Boolean(row.querySelector('.tpb-viewed-badge')) || row.innerText.includes('Видяно') || row.innerText.includes('Visited');
                    card.classList.toggle('tpb-card-visited', isVis);
                };
                checkVisited();
                setTimeout(checkVisited, 500);

                const cardLink = card.querySelector('.tpb-poster-link');
                cardLink.addEventListener('click', () => {
                    card.classList.add('tpb-card-visited');
                });

                ['mouseover', 'mousemove', 'mouseout'].forEach((evtName) => {
                    cardLink.addEventListener(evtName, (e) => {
                        link.dispatchEvent(new MouseEvent(evtName, {
                            bubbles: true,
                            cancelable: true,
                            clientX: e.clientX,
                            clientY: e.clientY,
                            pageX: e.pageX,
                            pageY: e.pageY
                        }));
                    });
                });
            });

            grid.appendChild(frag);

            let filterRaf = null;
            function scheduleGridSync() {
                if (!document.body.classList.contains('tpb-grid-mode')) return;
                if (filterRaf) cancelAnimationFrame(filterRaf);
                filterRaf = requestAnimationFrame(syncGridFilters);
            }

            document.addEventListener('click', (e) => {
                if (e.target.closest('#tpb-cmp-reset')) setTimeout(syncAllCheckboxes, 20);
                if (e.target.closest('#tpb-quick-filters, .quick-filters')) scheduleGridSync();
            });

            new MutationObserver(scheduleGridSync).observe(tableEl, {
                attributes: true,
                subtree: true,
                attributeFilter: ['style', 'class', 'hidden']
            });
            syncGridFilters();
        }

        function setMode(mode) {
            const isGrid = mode === 'grid';
            document.body.classList.toggle('tpb-grid-mode', isGrid);
            toggle.querySelectorAll('.tpb-vt-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
            localStorage.setItem('tpb-view-mode', mode);
            if (isGrid) buildGrid();
        }

        toggle.addEventListener('click', (e) => {
            const btn = e.target.closest('.tpb-vt-btn');
            if (btn) setMode(btn.dataset.mode);
        });

        if (localStorage.getItem('tpb-view-mode') === 'grid') {
            setMode('grid');
        }
    }

    startGrid();
    setTimeout(startGrid, 600);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function initBootLoaderGate() {
    if (document.getElementById('tpb-boot-overlay')) return;

    function hideWarningBanner() {
        const nodes = document.querySelectorAll('font, div, span, p, b, strong, center');
        for (const el of nodes) {
            if (el.children.length <= 1 && /blocking important javascript components/i.test(el.textContent)) {
                el.style.setProperty('display', 'none', 'important');
            }
        }
    }

    function isPageReady() {
        if (location.pathname.includes('top.php')) {
            return document.querySelectorAll('.category_list a').length > 0;
        }
        if (location.pathname.includes('search') || location.pathname.includes('browse') || location.pathname.includes('top')) {
            return document.querySelectorAll('#torrents .list-entry:not(.list-header), table tbody tr').length > 0;
        }
        if (location.pathname.includes('description')) {
            const title = document.getElementById('title');
            return Boolean(title && title.textContent.trim().length > 0);
        }
        return document.readyState === 'complete';
    }

    const cssLang = getComputedStyle(document.documentElement)
        .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
    const isBg = cssLang === 'BG' || (cssLang !== 'EN' && navigator.language.toLowerCase().startsWith('bg'));

    const overlay = document.createElement('div');
    overlay.id = 'tpb-boot-overlay';
    overlay.innerHTML = `
        <div class="tpb-boot-card">
            <div class="tpb-boot-header">
                <span>${isBg ? 'Зареждане на системата...' : 'Loading system...'}</span>
                <span class="tpb-boot-pct">15%</span>
            </div>
            <div class="tpb-boot-track">
                <div class="tpb-boot-fill"></div>
            </div>
        </div>
    `;
    (document.body || document.documentElement).appendChild(overlay);

    const fill = overlay.querySelector('.tpb-boot-fill');
    const pctEl = overlay.querySelector('.tpb-boot-pct');
    let progress = 15;
    let finished = false;

    function finishBoot() {
        if (finished) return;
        finished = true;
        hideWarningBanner();
        fill.style.width = '100%';
        pctEl.textContent = '100%';
        setTimeout(() => {
            overlay.classList.add('done');
            setTimeout(() => overlay.remove(), 350);
        }, 160);
    }

    const ticker = setInterval(() => {
        if (finished) return;
        hideWarningBanner();

        if (isPageReady()) {
            clearInterval(ticker);
            finishBoot();
            return;
        }

        if (progress < 90) {
            progress += Math.max(2, Math.round((90 - progress) * 0.22));
            fill.style.width = progress + '%';
            pctEl.textContent = progress + '%';
        }
    }, 80);

    setTimeout(() => {
        clearInterval(ticker);
        finishBoot();
    }, 3500);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function initDensityToggle() {
    if (location.pathname.includes('description')) return;

    function mountDensity() {
        if (document.getElementById('tpb-density-toggle')) return;
        const rightToggle = document.getElementById('tpb-view-toggle');
        if (!rightToggle || !rightToggle.parentElement) return;

        function checkIsBg() {
            const cssLang = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
            return cssLang === 'BG' || (cssLang !== 'EN' && document.body.innerText.includes('Категория'));
        }

        const dnToggle = document.createElement('div');
        dnToggle.id = 'tpb-density-toggle';
        dnToggle.innerHTML = `
            <button class="tpb-dn-btn active" data-density="7"></button>
            <button class="tpb-dn-btn" data-density="10"></button>
        `;

        let lastLang = null;
        function syncLang() {
            const isBg = checkIsBg();
            if (lastLang === isBg) return;
            lastLang = isBg;
            dnToggle.querySelector('[data-density="7"]').textContent = isBg ? '⇒ 7 (Норм.)' : '⇒ 7 (Norm)';
            dnToggle.querySelector('[data-density="10"]').textContent = isBg ? '⇶ 10 (Доп.)' : '⇶ 10 (More)';
        }

        syncLang();
        setInterval(syncLang, 500);

        rightToggle.parentElement.insertBefore(dnToggle, rightToggle);

        function setDensity(val) {
            const isDense = val === '10';
            document.body.classList.toggle('tpb-dense-mode', isDense);
            dnToggle.querySelectorAll('.tpb-dn-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.density === val);
            });
            localStorage.setItem('tpb-density-mode', val);
        }

        dnToggle.addEventListener('click', (e) => {
            const btn = e.target.closest('.tpb-dn-btn');
            if (btn) setDensity(btn.dataset.density);
        });

        if (localStorage.getItem('tpb-density-mode') === '10') {
            setDensity('10');
        }
    }

    mountDensity();
    setTimeout(mountDensity, 650);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initVoiceSearch() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const searchInput = document.querySelector('body#home input[name="q"], section.col-center > form[action="/search.php"] input[type="search"]');
        if (!searchInput || document.querySelector('.tpb-voice-btn')) return;

        const host = searchInput.parentElement;
        if (!host) return;
        if (getComputedStyle(host).position === 'static') {
            host.style.position = 'relative';
        }

        const micBtn = document.createElement('button');
        micBtn.type = 'button';
        micBtn.className = 'tpb-voice-btn';
        micBtn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="22"></line>
            </svg>
        `;

        const selectEl = host.querySelector('select');
        if (selectEl) {
            micBtn.style.setProperty('right', (selectEl.offsetWidth + 14) + 'px', 'important');
            searchInput.style.setProperty('padding-right', '38px', 'important');
        }

        host.appendChild(micBtn);

        const recognition = new SpeechRecognition();
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let isListening = false;
        let finalTranscript = '';

        function updateMicTooltip() {
            const isBG = getStylusLang() === 'BG';
            micBtn.title = isBG ? 'Гласово търсене' : 'Voice Search';
        }
        updateMicTooltip();
        setInterval(updateMicTooltip, 1000);

        micBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (isListening) {
                recognition.stop();
                return;
            }

            const isBG = getStylusLang() === 'BG';
            recognition.lang = 'en-US';
            finalTranscript = '';
            searchInput.value = '';
            searchInput.placeholder = isBG ? 'Говори сега...' : 'Speak now...';

            try {
                recognition.start();
                isListening = true;
                micBtn.classList.add('listening');
            } catch {}
        });

        recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interim += transcript;
                }
            }
            searchInput.value = (finalTranscript || interim).trim();
        };

        recognition.onend = () => {
            isListening = false;
            micBtn.classList.remove('listening');
            const isBG = getStylusLang() === 'BG';
            searchInput.placeholder = isBG ? 'Пиратско търсене' : 'Pirate Search';

            if (searchInput.value.trim().length > 0) {
                const form = searchInput.closest('form');
                if (form) form.submit();
            }
        };

        recognition.onerror = () => {
            isListening = false;
            micBtn.classList.remove('listening');
            const isBG = getStylusLang() === 'BG';
            searchInput.placeholder = isBG ? 'Пиратско търсене' : 'Pirate Search';
        };
    }

    initVoiceSearch();
    setTimeout(initVoiceSearch, 500);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initTop100Deck() {
        const isTopPage = location.pathname.includes('top.php');
        const isBrowsePage = location.pathname.includes('browse.php');
        if (!isTopPage && !isBrowsePage) return;
        if (document.getElementById('tpb-top100-deck')) return;

        const lists = document.querySelectorAll('.category_list');
        if (!lists.length) return;

        const icons = {
            'all': '🔥', '100': '🎵', '200': '🎬',
            '300': '💻', '400': '🎮', '500': '🔞', '600': '📦'
        };

        const catDictBG = {
            "total top100": "Общ Топ 100",
            "audio": "Аудио",
            "video": "Видео",
            "applications": "Приложения",
            "games": "Игри",
            "porn": "Порно",
            "other": "Други",
            "music": "Музика",
            "audio books": "Аудиокниги",
            "sound clips": "Звукови клипове",
            "flac": "FLAC (Без загуба)",
            "movies": "Филми",
            "movies dvdr": "Филми DVDR",
            "music videos": "Музикални клипове",
            "movie clips": "Филмови откъси",
            "tv shows": "Сериали",
            "handheld": "Мобилни / Преносими",
            "hd - movies": "HD - Филми",
            "hd - tv shows": "HD - Сериали",
            "3d": "3D Филми",
            "cam/ts": "Кино записи (CAM/TS)",
            "uhd/4k - movies": "4K UHD - Филми",
            "uhd/4k - tv shows": "4K UHD - Сериали",
            "windows": "Windows",
            "mac": "Mac",
            "unix": "UNIX / Linux",
            "ios (ipad/iphone)": "iOS (iPad/iPhone)",
            "android": "Android",
            "other os": "Други ОС",
            "pc": "PC Игри",
            "psx": "PlayStation (PSx)",
            "xbox360": "Xbox 360",
            "wii": "Nintendo Wii",
            "pictures": "Снимки",
            "e-books": "Е-книги",
            "comics": "Комикси",
            "covers": "Обложки",
            "physibles": "3D Модели (Physibles)"
        };

        const trCat = (raw, isBG) => {
            if (!isBG) return raw;
            return catDictBG[raw.trim().toLowerCase()] || raw;
        };

        const groups = [];
        document.querySelectorAll('.category_list dt').forEach(dt => {
            const mainA = dt.querySelector('a:first-of-type');
            if (!mainA) return;
            const href = mainA.getAttribute('href') || '';
            // Поддържа и top100:200 (в top.php), и category:200 / cat=200 (в browse.php)
            const codeMatch = href.match(/(?:top100|category|cat)[:=](\w+)/i);
            const code = codeMatch ? codeMatch[1] : 'all';
            const link48 = dt.querySelector('a[href*="48h"]')?.getAttribute('href') || '';

            const items = [];
            const dd = dt.parentElement.querySelector('dd');
            if (dd) {
                const links = Array.from(dd.querySelectorAll('a'));
                for (let i = 0; i < links.length; i++) {
                    const a = links[i];
                    if (a.href.includes('48h')) continue;
                    const nextA = links[i + 1];
                    const sub48 = (nextA && nextA.href.includes('48h')) ? nextA.href : '';
                    items.push({ rawName: a.textContent.trim(), href: a.href, href48: sub48 });
                }
            }

            groups.push({
                code,
                icon: icons[code] || '⭐',
                rawTitle: mainA.textContent.trim(),
                href: mainA.href,
                href48: link48,
                items
            });
        });

        if (!groups.length) return;

        const deck = document.createElement('div');
        deck.id = 'tpb-top100-deck';

        let activeIdx = groups.findIndex(g => g.code === '200');
        if (activeIdx < 0) activeIdx = 0;

        deck.innerHTML = `
            <div class="tpb-deck-tabs">
                ${groups.map((g, idx) => `
                    <button type="button" class="tpb-deck-tab ${idx === activeIdx ? 'active' : ''}" data-idx="${idx}">
                        <span class="tpb-tab-ico">${g.icon}</span>
                        <span class="tpb-tab-txt"></span>
                    </button>
                `).join('')}
            </div>
            <div class="tpb-deck-stage"></div>
        `;

        const stage = deck.querySelector('.tpb-deck-stage');

        function renderStage(idx) {
            activeIdx = idx;
            const isBG = getStylusLang() === 'BG';
            const g = groups[idx];
            if (!g) return;

            deck.querySelectorAll('.tpb-deck-tab').forEach((btn, i) => {
                btn.querySelector('.tpb-tab-txt').textContent = trCat(groups[i].rawTitle, isBG);
            });

            const titleTranslated = trCat(g.rawTitle, isBG);

            const cardsHtml = g.items.length
                ? g.items.map(item => `
                    <div class="tpb-sub-tile">
                        <a class="tpb-sub-main" href="${item.href}">${trCat(item.rawName, isBG)}</a>
                        ${item.href48 ? `<a class="tpb-sub-48" href="${item.href48}">48h</a>` : ''}
                    </div>
                `).join('')
                : `<div class="tpb-sub-tile hero">
                        <a class="tpb-sub-main" href="${g.href}">🏆 ${titleTranslated} — ${isBG ? 'Отвори категорията' : 'Open Category'}</a>
                        ${g.href48 ? `<a class="tpb-sub-48" href="${g.href48}">48h</a>` : ''}
                   </div>`;

            stage.innerHTML = `
                <div class="tpb-stage-head">
                    <a class="tpb-stage-all" href="${g.href}">${g.icon} ${isBG ? 'Всички в' : 'All in'} ${titleTranslated} →</a>
                    ${g.href48 ? `<a class="tpb-stage-48" href="${g.href48}">⚡ ${isBG ? 'Последни 48 часа' : 'Last 48h'}</a>` : ''}
                </div>
                <div class="tpb-stage-grid">${cardsHtml}</div>
            `;
        }

        deck.querySelectorAll('.tpb-deck-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                deck.querySelectorAll('.tpb-deck-tab').forEach(b => {
                    if (b.classList.contains('active') || b === btn) {
                        b.classList.add('tpb-touched');
                    }
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                renderStage(parseInt(btn.dataset.idx, 10));
            });
        });

        renderStage(activeIdx);

        let lastLang = getStylusLang();
        setInterval(() => {
            const curLang = getStylusLang();
            if (curLang !== lastLang) {
                lastLang = curLang;
                renderStage(activeIdx);
            }
        }, 700);

        const browseWrap = document.querySelector('div.browse');
        if (browseWrap) {
            browseWrap.parentElement.insertBefore(deck, browseWrap);
        }
    }

    initTop100Deck();
    setTimeout(initTop100Deck, 400);

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

(function initInteractiveFileTree() {
    if (!location.pathname.includes('description')) return;

    function buildTree() {
        if (document.getElementById('tpb-tree-wrap')) return;

        const fileListEl = document.querySelector('#filelist, .file-list, table#file-table, .tpb-files-list')
            || Array.from(document.querySelectorAll('div, ul, table, pre')).find(el =>
                el.id !== 'tpb-tree-wrap' &&
                !el.closest('#tpb-tree-wrap') &&
                el.innerText &&
                /\.(mkv|mp4|avi|mp3|flac|zip|rar|iso|exe|srt|nfo)\b/i.test(el.innerText) &&
                /\b\d+(?:[.,]\d+)?\s*(?:GiB|MiB|KiB|GB|MB|KB|B)\b/i.test(el.innerText) &&
                el.offsetHeight > 30 && el.offsetHeight < 2500
            );

        if (!fileListEl) return;

        function checkIsBg() {
            const cssLang = getComputedStyle(document.documentElement)
                .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
            return cssLang === 'BG' || (cssLang !== 'EN' && document.body.innerText.includes('Описание'));
        }

        const rawLines = fileListEl.innerText.split('\n').map(l => l.trim()).filter(Boolean);
        const files = [];

        for (let i = 0; i < rawLines.length; i++) {
            const line = rawLines[i];
            const sizeMatch = line.match(/(\d+(?:[.,]\d+)?\s*(?:GiB|MiB|KiB|GB|MB|KB|B))$/i);
            if (sizeMatch && line.includes('.')) {
                const size = sizeMatch[1];
                const path = line.slice(0, line.lastIndexOf(size)).trim();
                if (path) files.push({ path, size });
            } else if (line.includes('.') && rawLines[i + 1] && /^(\d+(?:[.,]\d+)?\s*(?:GiB|MiB|KiB|GB|MB|KB|B))$/i.test(rawLines[i + 1])) {
                files.push({ path: line, size: rawLines[i + 1] });
                i++;
            }
        }

        if (!files.length) return;

        const root = { name: 'Root', folders: {}, files: [] };
        files.forEach(f => {
            const parts = f.path.split(/[\\/]/).filter(Boolean);
            let current = root;
            for (let i = 0; i < parts.length - 1; i++) {
                const folderName = parts[i];
                if (!current.folders[folderName]) {
                    current.folders[folderName] = { name: folderName, folders: {}, files: [] };
                }
                current = current.folders[folderName];
            }
            current.files.push({ name: parts[parts.length - 1], size: f.size });
        });

        function getFileIcon(name) {
            const ext = name.split('.').pop().toLowerCase();
            if (['mkv', 'mp4', 'avi', 'mov', 'wmv', 'webm'].includes(ext)) return '🎬';
            if (['srt', 'sub', 'ass', 'vtt', 'idx'].includes(ext)) return '💬';
            if (['mp3', 'flac', 'wav', 'aac', 'ogg', 'm4a'].includes(ext)) return '🎵';
            if (['zip', 'rar', '7z', 'iso'].includes(ext)) return '📦';
            if (['nfo', 'txt', 'pdf', 'md'].includes(ext)) return '📄';
            if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return '🖼️';
            if (['exe', 'msi', 'bat', 'cmd', 'scr'].includes(ext)) return '⚠️';
            return '📄';
        }

        function countAllFiles(node) {
            let total = node.files.length;
            Object.values(node.folders).forEach(sub => { total += countAllFiles(sub); });
            return total;
        }

        function renderNode(node, isRoot = false) {
            const container = document.createElement('div');
            if (!isRoot) container.className = 'tpb-tree-folder';

            Object.values(node.folders).sort((a, b) => a.name.localeCompare(b.name)).forEach(sub => {
                const folderEl = document.createElement('div');
                folderEl.className = 'tpb-tree-folder-box tpb-tree-collapsed';
                const total = countAllFiles(sub);

                const titleEl = document.createElement('div');
                titleEl.className = 'tpb-tree-folder-title';
                titleEl.innerHTML = `<span class="tpb-tree-arrow">📁</span> <span class="tpb-tree-fname">${sub.name}</span> <span class="tpb-tree-fcount">(${total})</span>`;
                titleEl.addEventListener('click', () => {
                    const collapsed = folderEl.classList.toggle('tpb-tree-collapsed');
                    titleEl.querySelector('.tpb-tree-arrow').textContent = collapsed ? '📁' : '📂';
                });

                const childrenEl = renderNode(sub, false);
                childrenEl.classList.add('tpb-tree-children');

                folderEl.appendChild(titleEl);
                folderEl.appendChild(childrenEl);
                container.appendChild(folderEl);
            });

            node.files.forEach(file => {
                const fileEl = document.createElement('div');
                fileEl.className = 'tpb-tree-file';
                fileEl.dataset.name = file.name.toLowerCase();
                fileEl.innerHTML = `
                    <span class="tpb-tree-file-left">${getFileIcon(file.name)} <span>${file.name}</span></span>
                    <span class="tpb-tree-size">${file.size}</span>
                `;
                container.appendChild(fileEl);
            });

            return container;
        }

        const isBg = checkIsBg();
        const wrap = document.createElement('div');
        wrap.id = 'tpb-tree-wrap';

        const nfoCard = document.querySelector('#nfo, .nfo, .description-box, pre')?.closest('div') || fileListEl.previousElementSibling;
        if (nfoCard && nfoCard.offsetWidth > 300) {
            wrap.style.maxWidth = nfoCard.offsetWidth + 'px';
        }

        wrap.innerHTML = `
            <div id="tpb-tree-header">
                <div class="tpb-tree-title">🗂️ ${isBg ? `Файлова структура (${files.length})` : `File Structure (${files.length})`}</div>
                <div class="tpb-tree-controls">
                    <button type="button" id="tpb-tree-toggle-all">${isBg ? 'Разгъни' : 'Expand'}</button>
                    <input type="text" id="tpb-tree-search" placeholder="${isBg ? '🔍 Търси файл...' : '🔍 Search file...'}">
                </div>
            </div>
        `;
        wrap.appendChild(renderNode(root, true));

        fileListEl.style.display = 'none';
        fileListEl.parentNode.insertBefore(wrap, fileListEl);

        let allExpanded = false;
        const toggleAllBtn = wrap.querySelector('#tpb-tree-toggle-all');
        const folderBoxes = wrap.querySelectorAll('.tpb-tree-folder-box');
        if (!folderBoxes.length) toggleAllBtn.style.display = 'none';

        toggleAllBtn.addEventListener('click', () => {
            allExpanded = !allExpanded;
            folderBoxes.forEach(box => {
                box.classList.toggle('tpb-tree-collapsed', !allExpanded);
                const arrow = box.querySelector('.tpb-tree-arrow');
                if (arrow) arrow.textContent = allExpanded ? '📂' : '📁';
            });
            toggleAllBtn.textContent = allExpanded
                ? (isBg ? 'Сгъни' : 'Collapse')
                : (isBg ? 'Разгъни' : 'Expand');
        });

        wrap.querySelector('#tpb-tree-search').addEventListener('input', (e) => {
            const q = e.target.value.trim().toLowerCase();
            if (q) {
                folderBoxes.forEach(box => box.classList.remove('tpb-tree-collapsed'));
            }
            wrap.querySelectorAll('.tpb-tree-file').forEach(el => {
                el.style.display = !q || el.dataset.name.includes(q) ? 'flex' : 'none';
            });
        });
    }

    buildTree();
    setTimeout(buildTree, 600);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

})();
