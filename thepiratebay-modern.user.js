// ==UserScript==
// @name         The Pirate Bay Translator | Effects (Stylus Sync)
// @namespace    ivan-marinov-tpb
// @version      4.5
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

    const DEFAULT_CFG = {
        aurora: 1.0,
        stars: 1.0,
        snow: 1.0,
        mheight: 1.0,
        mcount: 1.0,
        sparks: 1.0,
        sky: 1.0,
        speed: 1.0
    };

    let sceneCfg = { ...DEFAULT_CFG };
    try {
        const saved = JSON.parse(localStorage.getItem('tpb-xmas-scene-cfg'));
        if (saved && typeof saved === 'object') {
            sceneCfg = { ...DEFAULT_CFG, ...saved };
        }
    } catch (e) {}

    function saveCfg() {
        localStorage.setItem('tpb-xmas-scene-cfg', JSON.stringify(sceneCfg));
    }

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
    let uPass = null, uAurora = null, uStars = null, uSnow = null, uSparks = null, uSky = null;
    let uMHeight = null, uMCount = null;

    let mtnTex = null, mtnFbo = null, mtnKey = '';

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
            uniform float u_aurora;
            uniform float u_stars;
            uniform float u_snow;
            uniform float u_sparks;
            uniform float u_sky;
            uniform float u_mheight;
            uniform float u_mcount;
            uniform float u_pass;
            uniform sampler2D u_mtn;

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
                if (rd.y <= 0.0 || u_aurora <= 0.001) return col;
                for (int i = 0; i < 10; i++) {
                    float fi = float(i);
                    float t = (2.2 + fi * 0.68) / (rd.y + 0.18);
                    vec2 p = ro.xz + rd.xz * t;
                    p.x += sin(p.y * 0.4 + u_time * 0.4) * 1.6;
                    float n = fbm(p * 0.3 + vec2(u_time * 0.07, -u_time * 0.05));
                    float ribbon = smoothstep(0.45, 0.82, n) * exp(-fi * 0.19);

                    vec3 emerald = vec3(0.06, 0.78, 0.42);
                    vec3 ruby = vec3(0.92, 0.16, 0.22);
                    vec3 gold = vec3(1.0, 0.76, 0.22);

                    vec3 bandCol = mix(emerald, ruby, smoothstep(0.3, 0.7, sin(p.x * 0.45 + u_time * 0.3) * 0.5 + 0.5));
                    bandCol = mix(bandCol, gold, smoothstep(0.62, 0.88, n) * 0.65);

                    col += bandCol * ribbon * 0.235;
                }
                return col * smoothstep(0.0, 0.32, rd.y) * u_aurora;
            }

            float hash2(vec2 p) {
                vec3 q = fract(vec3(p.xyx) * 0.1031);
                q += dot(q, q.yzx + 33.33);
                return fract((q.x + q.y) * q.z);
            }

            vec3 noised(vec2 x) {
                vec2 i = floor(x);
                vec2 f = fract(x);
                vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
                vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
                float a = hash2(i), b = hash2(i + vec2(1.0, 0.0));
                float c = hash2(i + vec2(0.0, 1.0)), d = hash2(i + vec2(1.0, 1.0));
                float k = a - b - c + d;
                return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y,
                            du * (vec2(b - a, c - a) + k * u.yx));
            }

            float terrain(vec2 xz, int octaves) {
                vec2 p = xz * (0.28 + 0.08 * u_mcount) + vec2(5.3, 1.9);
                float v = 0.0;
                float amp = 0.62;
                vec2 slope = vec2(0.0);
                mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
                for (int i = 0; i < 9; i++) {
                    if (i >= octaves) break;
                    vec3 n = noised(p);
                    slope += n.yz;
                    v += amp * n.x / (1.0 + 0.55 * dot(slope, slope));
                    amp *= 0.5;
                    p = rot * p * 2.03;
                }
                float area = noise(xz * 0.23 + vec2(11.0, 4.0));
                float edge = 0.78 - 0.45 * u_mcount;
                float massif = smoothstep(edge - 0.2, edge + 0.25, area) * clamp(u_mcount * 3.0, 0.0, 1.0);
                float range = smoothstep(3.0, 8.0, xz.y);
                return -1.6 + range * massif * pow(v, 1.7) * 3.3 * u_mheight + v * 0.12;
            }

            float marchTerrain(vec3 ro, vec3 rd) {
                float t = 1.5;
                float prevT = 1.5;
                float top = -1.3 + 4.0 * u_mheight;
                for (int i = 0; i < 140; i++) {
                    vec3 p = ro + rd * t;
                    float d = p.y - terrain(p.xz, 6);
                    if (d < 0.0) {
                        float lo = prevT, hi = t;
                        for (int j = 0; j < 7; j++) {
                            float mid = 0.5 * (lo + hi);
                            vec3 q = ro + rd * mid;
                            if (q.y - terrain(q.xz, 6) < 0.0) hi = mid; else lo = mid;
                        }
                        return hi;
                    }
                    prevT = t;
                    t += max(0.006 * t, d * 0.33);
                    if (t > 20.0 || (rd.y > 0.0 && p.y > top)) break;
                }
                return -1.0;
            }

            vec3 shadeMountain(vec3 p, float t) {
                float e = 0.0025 * t;
                float h = terrain(p.xz, 9);
                vec3 n = normalize(vec3(
                    h - terrain(p.xz + vec2(e, 0.0), 9),
                    e,
                    h - terrain(p.xz + vec2(0.0, e), 9)
                ));
                vec3 moonDir = normalize(vec3(-0.75, 0.42, -0.35));

                float shadow = 1.0;
                float s = 0.08;
                for (int i = 0; i < 24; i++) {
                    vec3 q = p + moonDir * s;
                    float d = q.y - terrain(q.xz, 5);
                    shadow = min(shadow, clamp(8.0 * d / s + 0.15, 0.0, 1.0));
                    if (shadow < 0.01) break;
                    s += max(0.07, d * 0.6);
                }

                float grain = fbm(p.xz * 9.0);
                float strata = noise(vec2(p.y * 5.0 + grain * 2.5, p.x * 2.0));
                vec3 rock = mix(vec3(0.07, 0.065, 0.07), vec3(0.22, 0.19, 0.18), strata * 0.6 + grain * 0.4);
                float cover = smoothstep(0.34, 0.60, n.y + (grain - 0.5) * 0.3)
                            * smoothstep(-1.55, -1.0, p.y + (grain - 0.5) * 0.7);
                vec3 albedo = mix(rock, vec3(0.86, 0.90, 0.96), cover);

                float moon = max(dot(n, moonDir), 0.0) * shadow;
                vec3 ambient = vec3(0.10, 0.16, 0.30) * (0.5 + 0.5 * n.y);
                vec3 glow = vec3(0.015, 0.08, 0.055) * u_aurora * max(n.y, 0.0);
                return albedo * (ambient + vec3(0.98, 0.95, 0.92) * moon * 1.15 + glow);
            }

            float snowLayer(vec2 uv, float scale, float speed, float radius, float blur, float seed, float chance, vec2 air) {
                float slant = 0.18;
                float gust = sin(u_time * 0.11 + seed) * 0.5 + sin(u_time * 0.047 + seed * 2.0) * 0.7;
                vec2 q = uv * scale;
                q += air * min(scale * 0.05, 1.1);
                q.x += -slant * q.y + gust + seed * 17.0;

                float column = floor(q.x);
                q.y += u_time * speed * (0.75 + 0.5 * hash2(vec2(column, seed))) + hash2(vec2(seed, column)) * 20.0;

                vec2 id = floor(q);
                if (hash2(id + seed * 31.0) > chance) return 0.0;

                vec2 o = fract(q) - 0.5 - (vec2(hash2(id + 7.1), hash2(id + 13.7)) - 0.5) * 0.5;
                o.x += sin(u_time * (0.6 + hash2(id)) + hash2(id + 3.3) * 6.283) * 0.07;
                vec2 d2 = vec2(o.x + slant * o.y, o.y * 0.78);

                float r = radius * (0.55 + 0.9 * pow(hash2(id + 21.9), 2.0));
                float ragged = 0.75 + 0.5 * noise(d2 / r * 1.2 + id * 3.1);
                float d = length(d2) / ragged;
                float soft = 1.0 - smoothstep(r * (1.0 - blur), r + 1.5 * scale / u_res.y, d);
                return soft * (0.65 + 0.35 * hash2(id + 40.0));
            }

            float snowfall(vec2 uv) {
                if (u_snow <= 0.001) return 0.0;
                float chance = clamp(0.06 * u_snow + 0.14 * u_snow * u_snow, 0.0, 1.0);
                vec2 air = vec2(noise(uv * 2.2 + vec2(u_time * 0.12, 1.0)),
                                noise(uv * 2.2 + vec2(4.0, u_time * 0.10))) - 0.5;
                float a = 0.0;
                a = mix(a, 1.0, snowLayer(uv, 46.0, 1.7, 0.085, 0.6, 1.0, chance, air) * 0.45);
                a = mix(a, 1.0, snowLayer(uv, 30.0, 1.5, 0.095, 0.55, 2.0, chance, air) * 0.60);
                a = mix(a, 1.0, snowLayer(uv, 19.0, 1.3, 0.100, 0.55, 3.0, chance, air) * 0.80);
                a = mix(a, 1.0, snowLayer(uv, 12.0, 1.15, 0.100, 0.65, 4.0, chance, air) * 0.85);
                a = mix(a, 1.0, snowLayer(uv, 6.0, 0.95, 0.100, 0.85, 5.0, chance, air) * 0.50);
                a = mix(a, 1.0, snowLayer(uv, 2.8, 0.80, 0.120, 1.0, 6.0, chance, air) * 0.22);
                return a;
            }

            vec3 sparkLayer(vec2 uv, float scale, float speed, vec2 wind) {
                if (u_sparks <= 0.001) return vec3(0.0);
                uv *= scale;
                uv.y += u_time * speed;
                uv.x += sin(uv.y * 0.35 + u_time) * 0.4 + wind.x * speed * 0.35;
                vec2 id = floor(uv);
                vec2 gv = fract(uv) - 0.5;
                float rnd = hash(id);
                if (rnd < clamp(1.0 - 0.12 * u_sparks, 0.15, 0.999)) return vec3(0.0);

                vec2 pos = vec2(sin(rnd * 62.8 + u_time * 1.4), cos(rnd * 41.2 + u_time)) * 0.22;
                float d = length(gv - pos);
                float cellMask = smoothstep(0.48, 0.18, length(gv));
                float twinkle = 0.6 + 0.4 * sin(u_time * 3.5 + rnd * 80.0);
                float glow = smoothstep(0.16, 0.0, d);
                float core = smoothstep(0.04, 0.0, d);
                vec3 sparkCol = (fract(rnd * 7.3) > 0.35) ? vec3(1.0, 0.78, 0.24) : vec3(0.98, 0.25, 0.30);
                return sparkCol * (pow(glow, 2.2) * 0.9 + core) * cellMask * twinkle * min(u_sparks, 1.4);
            }

            void main() {
                vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;
                vec2 screenUv = gl_FragCoord.xy / u_res.xy;

                if (u_pass > 0.5) {
                    vec3 ro = vec3(0.0, 0.2, 0.0);
                    vec3 rd = normalize(vec3(uv.x, uv.y + 0.16, 1.15));
                    float t = (rd.y < 0.75) ? marchTerrain(ro, rd) : -1.0;
                    if (t > 0.0) {
                        vec3 c = shadeMountain(ro + rd * t, t);
                        vec3 haze = vec3(0.08, 0.13, 0.23) * u_sky;
                        gl_FragColor = vec4(mix(c, haze, 1.0 - exp(-max(t - 4.0, 0.0) * 0.085)), 1.0);
                    } else {
                        gl_FragColor = vec4(0.0);
                    }
                    return;
                }

                vec2 m = (u_mouse - 0.5) * 0.3;
                vec3 ro = vec3(m.x * 1.8, 0.2 + m.y * 0.5, 0.0);
                vec3 rd = normalize(vec3(uv.x + m.x * 0.22, uv.y + 0.16 + m.y * 0.18, 1.15));
                vec4 mtn = texture2D(u_mtn, (screenUv - 0.5) * 0.96 + 0.5 + m * vec2(0.12, 0.08));
                vec3 col = vec3(0.0);

                if (mtn.a < 0.999) {
                    vec3 sky = mix(vec3(0.03, 0.05, 0.11), vec3(0.07, 0.13, 0.24), smoothstep(-0.2, 0.8, rd.y)) * u_sky;
                    sky += vec3(0.05, 0.09, 0.15) * exp(-abs(rd.y) * 7.0) * u_sky;

                    vec2 toLogo = uv - u_logo;
                    float rays = 0.5 + 0.5 * cos(atan(toLogo.y, toLogo.x) * 12.0 + u_time * 0.6);
                    sky += vec3(1.0, 0.76, 0.28) * exp(-length(toLogo) * 4.2) * (0.28 + 0.10 * rays) * u_sky;

                    if (u_stars > 0.001 && rd.y > 0.05) {
                        vec2 starUv = rd.xz / (rd.y + 0.45) * 20.0;
                        float st = hash(floor(starUv));
                        if (st > clamp(1.0 - 0.008 * u_stars, 0.90, 0.9999)) {
                            float sd = length(fract(starUv) - 0.5);
                            sky += vec3(1.0, 0.96, 0.88) * smoothstep(0.16, 0.01, sd) * (0.5 + 0.5 * sin(u_time * 3.0 + st * 90.0)) * min(u_stars, 1.6);
                        }
                    }
                    col = sky + pirateAurora(ro, rd);
                }
                col = col * (1.0 - mtn.a) + mtn.rgb;

                col = mix(col, vec3(0.90, 0.93, 0.98), snowfall(uv + vec2(m.x * 0.08, 0.0)));

                col += sparkLayer(uv + 1.4, 3.8, -0.20, m) * 1.15;
                col += sparkLayer(uv + 4.7, 6.2, -0.32, m) * 0.85;

                float edge = length((screenUv - 0.5) * vec2(1.15, 1.35));
                float frost = smoothstep(0.56, 0.98, edge + noise(screenUv * 14.0) * 0.14);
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
        uAurora = gl.getUniformLocation(prog, 'u_aurora');
        uStars = gl.getUniformLocation(prog, 'u_stars');
        uSnow = gl.getUniformLocation(prog, 'u_snow');
        uSparks = gl.getUniformLocation(prog, 'u_sparks');
        uSky = gl.getUniformLocation(prog, 'u_sky');
        uMHeight = gl.getUniformLocation(prog, 'u_mheight');
        uMCount = gl.getUniformLocation(prog, 'u_mcount');
        uPass = gl.getUniformLocation(prog, 'u_pass');
        gl.uniform1i(gl.getUniformLocation(prog, 'u_mtn'), 0);
        mtnTex = gl.createTexture();
        mtnFbo = gl.createFramebuffer();
        glReady = true;
    }

    const uiStyle = document.createElement('style');
    uiStyle.textContent = `
        #tpb-sky-dock {
            position: fixed;
            right: 18px;
            bottom: 18px;
            z-index: 99999;
            font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
            display: none;
            flex-direction: column;
            align-items: flex-end;
            gap: 10px;
        }
        #tpb-sky-dock.visible {
            display: flex;
        }
        #tpb-sky-fab {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            border: 1.5px solid rgba(255, 255, 255, 0.25);
            background: rgba(10, 16, 30, 0.78);
            backdrop-filter: blur(14px);
            color: #f8fafc;
            font-size: 19px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.25);
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.25s ease, box-shadow 0.25s ease;
        }
        #tpb-sky-fab:hover {
            transform: scale(1.08) rotate(12deg);
            border-color: rgba(250, 204, 21, 0.7);
            box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55), 0 0 15px rgba(250, 204, 21, 0.25);
        }
        #tpb-sky-panel {
            width: 270px;
            max-height: calc(100vh - 110px);
            overflow-y: auto;
            padding: 16px 18px;
            border-radius: 16px;
            background: rgba(10, 15, 28, 0.84);
            backdrop-filter: blur(18px) saturate(140%);
            border: 1px solid rgba(255, 255, 255, 0.16);
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.15);
            color: #f1f5f9;
            display: none;
            flex-direction: column;
            gap: 12px;
            animation: tpbPanelPop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        #tpb-sky-panel.open {
            display: flex;
        }
        @keyframes tpbPanelPop {
            from { opacity: 0; transform: translateY(10px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .tpb-sky-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            padding-bottom: 8px;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.3px;
            color: #fbbf24;
        }
        .tpb-sky-row {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .tpb-sky-lbl {
            display: flex;
            justify-content: space-between;
            font-size: 11.5px;
            font-weight: 600;
            color: #cbd5e1;
        }
        .tpb-sky-val {
            color: #34d399;
            font-family: monospace;
            font-weight: 700;
        }
        .tpb-sky-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 5px;
            border-radius: 99px;
            background: rgba(255, 255, 255, 0.15);
            outline: none;
            cursor: pointer;
        }
        .tpb-sky-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background: #fbbf24;
            border: 2px solid #0f172a;
            box-shadow: 0 0 8px rgba(251, 191, 36, 0.6);
            cursor: pointer;
            transition: transform 0.15s ease;
        }
        .tpb-sky-slider::-webkit-slider-thumb:hover {
            transform: scale(1.2);
        }
        .tpb-sky-slider::-moz-range-thumb {
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background: #fbbf24;
            border: 2px solid #0f172a;
            box-shadow: 0 0 8px rgba(251, 191, 36, 0.6);
            cursor: pointer;
        }
        #tpb-sky-reset {
            margin-top: 4px;
            padding: 7px 12px;
            border-radius: 9px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.08);
            color: #f8fafc;
            font-size: 11.5px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.2s ease, border-color 0.2s ease;
        }
        #tpb-sky-reset:hover {
            background: rgba(220, 38, 38, 0.35);
            border-color: rgba(248, 113, 113, 0.6);
        }
    `;
    document.head.appendChild(uiStyle);

    const cssLang = getComputedStyle(document.documentElement)
        .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
    const isBg = cssLang === 'BG' || (cssLang !== 'EN' && document.body.innerText.includes('Описание'));

    const controlsMeta = [
        { key: 'aurora', label: isBg ? '🌌 Северно сияние' : '🌌 Aurora Borealis', min: 0, max: 2.5, step: 0.05, unit: '%' },
        { key: 'stars',  label: isBg ? '✨ Звезди' : '✨ Stars', min: 0, max: 2.5, step: 0.05, unit: '%' },
        { key: 'snow',   label: isBg ? '❄️ Снежинки' : '❄️ Snowflakes', min: 0, max: 2.5, step: 0.05, unit: '%' },
        { key: 'mheight', label: isBg ? '🏔️ Височина на планините' : '🏔️ Mountain Height', min: 0.2, max: 1.4, step: 0.05, unit: '%' },
        { key: 'mcount',  label: isBg ? '⛰️ Брой планини' : '⛰️ Mountain Amount', min: 0, max: 2.0, step: 0.05, unit: '%' },
        { key: 'sparks', label: isBg ? '🔥 Златни искри' : '🔥 Golden Sparks', min: 0, max: 2.5, step: 0.05, unit: '%' },
        { key: 'sky',    label: isBg ? '🌠 Яркост на небето' : '🌠 Sky & Halo', min: 0.2, max: 2.0, step: 0.05, unit: '%' },
        { key: 'speed',  label: isBg ? '⚡ Скорост' : '⚡ Speed', min: 0, max: 2.5, step: 0.1, unit: 'x' }
    ];

    const dock = document.createElement('div');
    dock.id = 'tpb-sky-dock';

    const panel = document.createElement('div');
    panel.id = 'tpb-sky-panel';
    panel.innerHTML = `
        <div class="tpb-sky-head">
            <span>${isBg ? '🎛️ Настройки на небето' : '🎛️ Sky & Atmosphere'}</span>
        </div>
    `;

    controlsMeta.forEach(item => {
        const row = document.createElement('div');
        row.className = 'tpb-sky-row';
        const displayVal = item.unit === '%' ? `${Math.round(sceneCfg[item.key] * 100)}%` : `${sceneCfg[item.key].toFixed(1)}x`;

        row.innerHTML = `
            <div class="tpb-sky-lbl">
                <span>${item.label}</span>
                <span class="tpb-sky-val" id="tpb-val-${item.key}">${displayVal}</span>
            </div>
            <input type="range" class="tpb-sky-slider" id="tpb-rng-${item.key}"
                min="${item.min}" max="${item.max}" step="${item.step}" value="${sceneCfg[item.key]}">
        `;

        const slider = row.querySelector('input');
        const valSpan = row.querySelector('.tpb-sky-val');
        slider.addEventListener('input', () => {
            const v = parseFloat(slider.value);
            sceneCfg[item.key] = v;
            valSpan.textContent = item.unit === '%' ? `${Math.round(v * 100)}%` : `${v.toFixed(1)}x`;
            saveCfg();
        });

        panel.appendChild(row);
    });

    const resetBtn = document.createElement('button');
    resetBtn.id = 'tpb-sky-reset';
    resetBtn.type = 'button';
    resetBtn.textContent = isBg ? '↺ По подразбиране (100%)' : '↺ Reset to Default';
    resetBtn.addEventListener('click', () => {
        sceneCfg = { ...DEFAULT_CFG };
        saveCfg();
        controlsMeta.forEach(item => {
            const sl = panel.querySelector(`#tpb-rng-${item.key}`);
            const sp = panel.querySelector(`#tpb-val-${item.key}`);
            if (sl) sl.value = sceneCfg[item.key];
            if (sp) sp.textContent = item.unit === '%' ? '100%' : '1.0x';
        });
    });
    panel.appendChild(resetBtn);

    const fab = document.createElement('button');
    fab.id = 'tpb-sky-fab';
    fab.type = 'button';
    fab.title = isBg ? 'Настройки на нощното небе' : 'Customize Night Sky';
    fab.textContent = '🌌';
    fab.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!dock.contains(e.target)) {
            panel.classList.remove('open');
        }
    });

    dock.appendChild(panel);
    dock.appendChild(fab);
    document.body.appendChild(dock);

    const ctx = canvas2d.getContext('2d', { alpha: true });
    const GL_SCALE = 0.75;
    let W = 0, H = 0;
    function fitCanvases() {
        W = canvas2d.width = window.innerWidth;
        H = canvas2d.height = window.innerHeight;
        glCanvas.width = Math.round(W * GL_SCALE);
        glCanvas.height = Math.round(H * GL_SCALE);
        if (glReady) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }
    fitCanvases();

    window.addEventListener('resize', fitCanvases, { passive: true });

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
            dock.classList.add('visible');
        } else {
            stage.style.background = 'linear-gradient(160deg, #ffffff 0%, #f1f6f4 55%, #e3ede8 100%)';
            glCanvas.style.opacity = '0';
            canvas2d.style.opacity = '1';
            orbElements.forEach(o => (o.el.style.opacity = '1'));
            dock.classList.remove('visible');
            panel.classList.remove('open');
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

    function updateMountains() {
        const mw = Math.min(W, 1920);
        const mh = Math.round(H * mw / (W || 1));
        const key = [mw, mh, sceneCfg.mheight, sceneCfg.mcount, sceneCfg.aurora, sceneCfg.sky].join('|');
        if (key === mtnKey) return;
        mtnKey = key;

        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindTexture(gl.TEXTURE_2D, mtnTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, mtnFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mtnTex, 0);
        gl.bindTexture(gl.TEXTURE_2D, null);

        gl.viewport(0, 0, mw, mh);
        gl.uniform2f(uRes, mw, mh);
        gl.uniform1f(uPass, 1);
        gl.uniform1f(uMHeight, sceneCfg.mheight);
        gl.uniform1f(uMCount, sceneCfg.mcount);
        gl.uniform1f(uAurora, sceneCfg.aurora);
        gl.uniform1f(uSky, sceneCfg.sky);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, mtnTex);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }

    let logoX = 0.0, logoY = 0.36;
    function updateLogo() {
        const logoEl = document.querySelector('header img, #logo img, img[src*="tpb"], a[href="/"] img, header a');
        if (!logoEl) return;
        const rect = logoEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            logoX = (rect.left + rect.width * 0.5 - 0.5 * W) / (H || 1);
            logoY = (0.5 * H - rect.top - rect.height * 0.5) / (H || 1);
        }
    }
    updateLogo();
    setInterval(updateLogo, 500);

    function renderScene(now) {
        if (now - lastFrameTime < 15) {
            requestAnimationFrame(renderScene);
            return;
        }
        const dt = Math.min(0.05, (now - lastFrameTime) * 0.001);
        lastFrameTime = now;

        if (isXmasGlobal && glReady) {
            if (motionEnabled) {
                shaderClock += dt * sceneCfg.speed;
                normMx += (normTx - normMx) * 0.05;
                normMy += (normTy - normMy) * 0.05;
            }

            updateMountains();
            gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
            gl.uniform1f(uPass, 0);
            gl.uniform1f(uTime, shaderClock);
            gl.uniform2f(uMouse, normMx, normMy);
            gl.uniform2f(uLogo, logoX, logoY);
            gl.uniform1f(uAurora, sceneCfg.aurora);
            gl.uniform1f(uStars, sceneCfg.stars);
            gl.uniform1f(uSnow, sceneCfg.snow);
            gl.uniform1f(uSparks, sceneCfg.sparks);
            gl.uniform1f(uSky, sceneCfg.sky);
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
                    if (s.x < -60) { s.x = W + 60; s.x = -60; }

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

if (document.body) initBreathtaking3DScene();
else document.addEventListener('DOMContentLoaded', initBreathtaking3DScene);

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
    if (document.getElementById('tpb-health-card')) return;

    const magnets = Array.from(document.querySelectorAll('a[href^="magnet:"]'));
    if (!magnets.length) return;

    const pageText = document.body.innerText || '';
    const isBG = pageText.includes('Сийдъри:') || pageText.includes('Свали този торент') || localStorage.getItem('tpb_lang') === 'bg';

    const labelText = isBG ? 'Здраве на торента' : 'Torrent Health';
    const tipText = isBG
        ? 'Оценката се изчислява на база общия брой сийдъри и натоварването от лийчъри.'
        : 'Score is calculated based on total active seeders and leecher load.';

    const topMagnet = magnets[0];
    const seedMatch = pageText.match(/(?:Сийдъри|Seeders):\s*(\d+)/i);
    const leechMatch = pageText.match(/(?:Лийчъри|Leechers):\s*(\d+)/i);

    if (topMagnet && seedMatch && leechMatch) {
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

initDetailsPageUpgrade();
setTimeout(initDetailsPageUpgrade, 700);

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
                        '<span>v4.5</span>' +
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
    if (window.top !== window.self) return;
    if (document.getElementById('tpb-boot-overlay')) return;

    const root = document.documentElement;
    const savedLang = localStorage.getItem('tpb-boot-lang');
    const isBg = savedLang ? savedLang === 'BG' : navigator.language.toLowerCase().startsWith('bg');

    const style = document.createElement('style');
    style.textContent = `
        #tpb-boot-overlay {
            position: fixed; inset: 0; z-index: 2147483647;
            display: flex; align-items: center; justify-content: center;
            background: #070b14; color: #f1f5f9;
            font: 600 13px "Segoe UI", system-ui, sans-serif;
            transition: opacity .35s ease;
        }
        #tpb-boot-overlay.done { opacity: 0; pointer-events: none; }
        #tpb-boot-overlay .tpb-boot-card { width: min(320px, 80vw); }
        #tpb-boot-overlay .tpb-boot-header { display: flex; justify-content: space-between; margin-bottom: 10px; }
        #tpb-boot-overlay .tpb-boot-track { height: 6px; border-radius: 99px; overflow: hidden; background: rgba(255,255,255,.15); }
        #tpb-boot-overlay .tpb-boot-fill { height: 100%; width: 15%; background: #fbbf24; transition: width .15s ease; }
    `;

    const overlay = document.createElement('div');
    overlay.id = 'tpb-boot-overlay';
    overlay.innerHTML = `
        <div class="tpb-boot-card">
            <div class="tpb-boot-header">
                <span>${isBg ? 'Зареждане на системата...' : 'Loading system...'}</span>
                <span class="tpb-boot-pct">15%</span>
            </div>
            <div class="tpb-boot-track"><div class="tpb-boot-fill"></div></div>
        </div>
    `;
    root.appendChild(style);
    root.appendChild(overlay);

    const fill = overlay.querySelector('.tpb-boot-fill');
    const pctEl = overlay.querySelector('.tpb-boot-pct');
    let progress = 15;
    let finishing = false;

    function setProgress(value) {
        fill.style.width = value + '%';
        pctEl.textContent = value + '%';
    }

    function hideWarningBanner() {
        for (const el of document.querySelectorAll('font, div, span, p, b, strong, center')) {
            if (el.children.length <= 1 && /blocking important javascript components/i.test(el.textContent)) {
                el.style.setProperty('display', 'none', 'important');
            }
        }
    }

    function isContentReady() {
        if (document.readyState === 'loading') return false;
        const path = location.pathname;
        if (path.includes('top.php')) {
            return document.querySelector('.category_list a') !== null;
        }
        if (path.includes('search') || path.includes('browse') || path.includes('top')) {
            return document.querySelector('#torrents .list-entry:not(.list-header), table tbody tr') !== null;
        }
        if (path.includes('description')) {
            const title = document.getElementById('title');
            return Boolean(title && title.textContent.trim());
        }
        return true;
    }

    function finish() {
        if (finishing) return;
        finishing = true;
        clearInterval(ticker);
        clearTimeout(failsafe);
        hideWarningBanner();
        setProgress(100);

        const lang = getComputedStyle(root).getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
        if (lang) localStorage.setItem('tpb-boot-lang', lang);

        requestAnimationFrame(() => requestAnimationFrame(() => {
            setTimeout(() => {
                overlay.classList.add('done');
                setTimeout(() => { overlay.remove(); style.remove(); }, 400);
            }, 200);
        }));
    }

    const ticker = setInterval(() => {
        hideWarningBanner();
        if (isContentReady() && document.getElementById('tpb-3d-stage')) {
            finish();
            return;
        }
        if (progress < 90) {
            progress += Math.max(1, Math.round((90 - progress) * 0.12));
            setProgress(progress);
        }
    }, 80);

    const failsafe = setTimeout(finish, 8000);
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

        const isBg = checkIsBg();
        const dnToggle = document.createElement('div');
        dnToggle.id = 'tpb-density-toggle';
        dnToggle.innerHTML = `
            <button class="tpb-dn-btn active" data-density="7">${isBg ? '⇒ 7 (Норм.)' : '⇒ 7 (Norm)'}</button>
            <button class="tpb-dn-btn" data-density="10">${isBg ? '⇶ 10 (Доп.)' : '⇶ 10 (More)'}</button>
        `;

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

    const isBG = getStylusLang() === 'BG';
    const defaultPlaceholder = isBG ? 'Пиратско търсене' : 'Pirate Search';

    const micBtn = document.createElement('button');
    micBtn.type = 'button';
    micBtn.className = 'tpb-voice-btn';
    micBtn.title = isBG ? 'Гласово търсене' : 'Voice Search';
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
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let isListening = false;
    let finalTranscript = '';

    micBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isListening) {
            recognition.stop();
            return;
        }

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
        searchInput.placeholder = defaultPlaceholder;

        if (searchInput.value.trim().length > 0) {
            const form = searchInput.closest('form');
            if (form) form.submit();
        }
    };

    recognition.onerror = () => {
        isListening = false;
        micBtn.classList.remove('listening');
        searchInput.placeholder = defaultPlaceholder;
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

    const isBG = getStylusLang() === 'BG';

    const trCat = (raw) => {
        if (!isBG) return raw;
        return catDictBG[raw.trim().toLowerCase()] || raw;
    };

    const groups = [];
    document.querySelectorAll('.category_list dt').forEach(dt => {
        const mainA = dt.querySelector('a:first-of-type');
        if (!mainA) return;
        const href = mainA.getAttribute('href') || '';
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
                    <span class="tpb-tab-txt">${trCat(g.rawTitle)}</span>
                </button>
            `).join('')}
        </div>
        <div class="tpb-deck-stage"></div>
    `;

    const stage = deck.querySelector('.tpb-deck-stage');

    function renderStage(idx) {
        activeIdx = idx;
        const g = groups[idx];
        if (!g) return;

        const titleTranslated = trCat(g.rawTitle);

        const cardsHtml = g.items.length
            ? g.items.map(item => `
                <div class="tpb-sub-tile">
                    <a class="tpb-sub-main" href="${item.href}">${trCat(item.rawName)}</a>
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

        function escapeHtml(str) {
            return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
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
                titleEl.innerHTML = `<span class="tpb-tree-arrow">📁</span> <span class="tpb-tree-fname">${escapeHtml(sub.name)}</span> <span class="tpb-tree-fcount">(${total})</span>`;

                const childrenWrap = document.createElement('div');
                childrenWrap.className = 'tpb-tree-children';

                const childrenInner = renderNode(sub, false);
                childrenInner.classList.add('tpb-tree-children-inner');

                childrenWrap.appendChild(childrenInner);
                folderEl.appendChild(titleEl);
                folderEl.appendChild(childrenWrap);
                container.appendChild(folderEl);
            });

            node.files.forEach(file => {
                const fileEl = document.createElement('div');
                fileEl.className = 'tpb-tree-file';
                fileEl.dataset.rawName = file.name;
                fileEl.innerHTML = `
                    <span class="tpb-tree-file-left">${getFileIcon(file.name)} <span class="tpb-tree-label">${escapeHtml(file.name)}</span></span>
                    <span class="tpb-tree-size">${file.size}</span>
                `;
                container.appendChild(fileEl);
            });

            return container;
        }

        const isBg = checkIsBg();
        const wrap = document.createElement('div');
        wrap.id = 'tpb-tree-wrap';

        wrap.innerHTML = `
            <div id="tpb-tree-header">
                <div class="tpb-tree-title">🗂️ ${isBg ? `Файлова структура (${files.length})` : `File Structure (${files.length})`}</div>
                <div class="tpb-tree-controls">
                    <div id="tpb-nm-toggle-wrap" title="${isBg ? 'Разгъни папките' : 'Expand folders'}">
                        <div class="tpb-nm-container">
                            <label class="switch">
                                <input class="togglesw" type="checkbox" id="tpb-tree-cb">
                                <div class="indicator left"></div>
                                <div class="indicator right"></div>
                                <div class="button"></div>
                            </label>
                        </div>
                    </div>
                    <input type="text" id="tpb-tree-search" placeholder="${isBg ? '🔍 Търси файл...' : '🔍 Search file...'}">
                </div>
            </div>
        `;
        wrap.appendChild(renderNode(root, true));

        fileListEl.style.setProperty('display', 'none', 'important');
        fileListEl.parentNode.insertBefore(wrap, fileListEl);

        const toggleWrap = wrap.querySelector('#tpb-nm-toggle-wrap');
        const toggleCb = wrap.querySelector('#tpb-tree-cb');
        const folderBoxes = wrap.querySelectorAll('.tpb-tree-folder-box');
        if (!folderBoxes.length) toggleWrap.style.setProperty('display', 'none', 'important');

        toggleCb.addEventListener('change', () => {
            const allExpanded = toggleCb.checked;
            toggleWrap.title = allExpanded
                ? (isBg ? 'Сгъни папките' : 'Collapse folders')
                : (isBg ? 'Разгъни папките' : 'Expand folders');

            folderBoxes.forEach(box => {
                box.classList.toggle('tpb-tree-collapsed', !allExpanded);
                const arrow = box.querySelector('.tpb-tree-arrow');
                if (arrow) arrow.textContent = allExpanded ? '📂' : '📁';
            });
        });

        wrap.querySelector('#tpb-tree-search').addEventListener('input', (e) => {
            const rawQuery = e.target.value.trim();
            const q = rawQuery.toLowerCase();

            wrap.querySelectorAll('.tpb-tree-file').forEach(el => {
                const origName = el.dataset.rawName;
                const labelEl = el.querySelector('.tpb-tree-label');

                if (!q) {
                    el.style.removeProperty('display');
                    labelEl.innerHTML = escapeHtml(origName);
                    return;
                }

                const idx = origName.toLowerCase().indexOf(q);
                if (idx > -1) {
                    el.style.removeProperty('display');
                    const before = escapeHtml(origName.slice(0, idx));
                    const match = escapeHtml(origName.slice(idx, idx + rawQuery.length));
                    const after = escapeHtml(origName.slice(idx + rawQuery.length));
                    labelEl.innerHTML = `${before}<mark class="tpb-tree-hl">${match}</mark>${after}`;
                } else {
                    el.style.setProperty('display', 'none', 'important');
                }
            });
        });
    }

    buildTree();
    setTimeout(buildTree, 600);
})();

/* ------------------------------------------------------------------------------𝗘𝗡𝗗---------------------------------------------------------------------------------------- */

function initKubiMagnetButton() {
        const btn = document.querySelector('a[href^="magnet:"]');
        if (!btn || btn.querySelector('.outline')) return;

        const cssLang = getComputedStyle(document.documentElement)
            .getPropertyValue('--tpb-lang').replace(/['"]/g, '').trim().toUpperCase();
        const isBg = cssLang === 'BG' || (cssLang !== 'EN' && document.body.innerText.includes('Описание'));

        const defaultText = isBg ? 'Свали този торент' : 'Get this torrent';
        const sentText = isBg ? 'Благодаря!' : 'Holly Thanks!';

        function makeSpans(str, startIdx = 0) {
            return str.split('').map((ch, idx) => {
                const i = startIdx + idx;
                if (ch === ' ') return `<span style="--i:${i}; width: 5px;">&nbsp;</span>`;
                return `<span style="--i:${i}">${ch}</span>`;
            }).join('');
        }

        const svgNs = 'http://' + 'www.w3.org/2000/svg';

        btn.setAttribute('tabindex', '0');
        btn.removeAttribute('target');
        btn.classList.add('kubi-btn');

        btn.innerHTML = `
            <div class="outline"></div>
            <div class="state state--default">
                <div class="icon">
                    <svg xmlns="${svgNs}" fill="none" viewBox="0 0 24 24" height="1.2em" width="1.2em">
                        <path fill="currentColor" d="M14.2199 21.63C13.0399 21.63 11.3699 20.8 10.0499 16.83L9.32988 14.67L7.16988 13.95C3.20988 12.63 2.37988 10.96 2.37988 9.78001C2.37988 8.61001 3.20988 6.93001 7.16988 5.60001L15.6599 2.77001C17.7799 2.06001 19.5499 2.27001 20.6399 3.35001C21.7299 4.43001 21.9399 6.21001 21.2299 8.33001L18.3999 16.82C17.0699 20.8 15.3999 21.63 14.2199 21.63ZM7.63988 7.03001C4.85988 7.96001 3.86988 9.06001 3.86988 9.78001C3.86988 10.5 4.85988 11.6 7.63988 12.52L10.1599 13.36C10.3799 13.43 10.5599 13.61 10.6299 13.83L11.4699 16.35C12.3899 19.13 13.4999 20.12 14.2199 20.12C14.9399 20.12 16.0399 19.13 16.9699 16.35L19.7999 7.86001C20.3099 6.32001 20.2199 5.06001 19.5699 4.41001C18.9199 3.76001 17.6599 3.68001 16.1299 4.19001L7.63988 7.03001Z"></path>
                        <path fill="currentColor" d="M10.11 14.4C9.92005 14.4 9.73005 14.33 9.58005 14.18C9.29005 13.89 9.29005 13.41 9.58005 13.12L13.16 9.53C13.45 9.24 13.93 9.24 14.22 9.53C14.51 9.82 14.51 10.3 14.22 10.59L10.64 14.18C10.5 14.33 10.3 14.4 10.11 14.4Z"></path>
                    </svg>
                </div>
                <p>${makeSpans(defaultText, 0)}</p>
            </div>
            <div class="state state--sent">
                <div class="icon">
                    <svg stroke="currentColor" stroke-width="0.5px" width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" xmlns="${svgNs}">
                        <path d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12C1.25 6.07 6.07 1.25 12 1.25C17.93 1.25 22.75 6.07 22.75 12C22.75 17.93 17.93 22.75 12 22.75ZM12 2.75C6.9 2.75 2.75 6.9 2.75 12C2.75 17.1 6.9 21.25 12 21.25C17.1 21.25 21.25 17.1 21.25 12C21.25 6.9 17.1 2.75 12 2.75Z" fill="currentColor"></path>
                        <path d="M10.5795 15.5801C10.3795 15.5801 10.1895 15.5001 10.0495 15.3601L7.21945 12.5301C6.92945 12.2401 6.92945 11.7601 7.21945 11.4701C7.50945 11.1801 7.98945 11.1801 8.27945 11.4701L10.5795 13.7701L15.7195 8.6301C16.0095 8.3401 16.4895 8.3401 16.7795 8.6301C17.0695 8.9201 17.0695 9.4001 16.7795 9.6901L11.1095 15.3601C10.9695 15.5001 10.7795 15.5801 10.5795 15.5801Z" fill="currentColor"></path>
                    </svg>
                </div>
                <p>${makeSpans(sentText, 2)}</p>
            </div>
        `;

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const magnetUrl = btn.href;
            btn.focus();

            setTimeout(() => {
                window.location.href = magnetUrl;
            }, 1900);

            setTimeout(() => {
                btn.blur();
            }, 3500);
        });
    }

    initKubiMagnetButton();
    setTimeout(initKubiMagnetButton, 500);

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

})();
