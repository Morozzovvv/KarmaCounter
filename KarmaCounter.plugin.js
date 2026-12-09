/**
 * @name KarmaCounter
 * @author CustomDev
 * @version 3.4.0
 * @description Cloud reputation counter (Supabase) & customizable voice radar with RU/EN language switcher.
 */
module.exports = class KarmaCounter {
    constructor() {
        this.sbUrl = "https://" + "wtutonaxjtazidwyizuc" + ".supabase.co";
        this.sbKey = "sb_publishable_95unJZYi1i51BTPSj6r1bg_azBhUvl3";
        this.totalScores = {};
        this.myVotes = {};
        const sysLang = (navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en";
        this.defaultSettings = {
            lang: sysLang,
            radarEnabled: true,
            soundEnabled: true,
            volume: 45,
            customMessage: sysLang === "ru" ? "⚠️ Внимание! К вам зашёл {user} (репутация: {score})" : "⚠️ Warning! {user} joined your voice channel (reputation: {score})",
            position: "top-right",
            entryAnim: "slide",
            textAnim: "pulse"
        };
        this.settings = Object.assign({}, this.defaultSettings);
        this.observer = null;
        this.voiceInterval = null;
        this.syncInterval = null;
        this.styleId = "KarmaCounter-styles";
        this.popup = null;
        this.plusBtn = null;
        this.minusBtn = null;
        this.hideTimeout = null;
        this.activeUserKey = null;
        this.lastChannelId = null;
        this.knownVoiceUsers = new Set();
    }
    t(key) {
        const isRu = (this.settings.lang || "ru") === "ru";
        const dict = {
            started: isRu ? "KarmaCounter v3.4.0 запущен!" : "KarmaCounter v3.4.0 started!",
            stopped: isRu ? "KarmaCounter остановлен." : "KarmaCounter stopped.",
            repLabel: isRu ? "Репутация:" : "Reputation:",
            badgeChatTip: isRu ? "ЛКМ: +1 (повторно — убрать) | ПКМ: -1 (повторно — убрать)" : "LMB: +1 (again to remove) | RMB: -1 (again to remove)",
            badgeReadonlyTip: isRu ? "Общая репутация (недоступно для изменения)" : "Global reputation (read-only)",
            selfVoteWarn: isRu ? "Нельзя менять репутацию самому себе!" : "You cannot change your own reputation!",
            errNoAcc: isRu ? "Ошибка: не удалось определить твой аккаунт Discord" : "Error: could not detect your Discord account",
            errDb: isRu ? "Ошибка базы" : "Database error",
            errNet: isRu ? "Сетевая ошибка" : "Network error",
            defMsg: isRu ? "⚠️ Внимание! К вам зашёл {user} (репутация: {score})" : "⚠️ Warning! {user} joined your voice channel (reputation: {score})",
            testUser: isRu ? "Токсик_Тест" : "Toxic_Test",
            langTitle: isRu ? "Язык интерфейса / Language" : "Interface Language / Язык",
            langDesc: isRu ? "Выберите язык настроек и уведомлений плагина" : "Choose plugin settings and alerts language",
            radarTitle: isRu ? "Уведомления войс-радара" : "Voice radar alerts",
            radarDesc: isRu ? "Показывать предупреждение при входе участника с минусовой репутацией в твой войс" : "Show alert when a user with negative reputation joins your voice channel",
            soundTitle: isRu ? "Звуковой сигнал уведомлений" : "Alert sound effect",
            soundDesc: isRu ? "Проигрывать мягкий атмосферный звук при срабатывании войс-радара" : "Play a soft atmospheric chime when voice radar triggers",
            volTitle: isRu ? "Громкость звука:" : "Sound volume:",
            volDesc: isRu ? "Настройка громкости звукового сигнала уведомлений" : "Adjust alert chime volume",
            playBtn: isRu ? "▶ Играть" : "▶ Play",
            msgTitle: isRu ? "Кастомное сообщение уведомления" : "Custom alert message",
            msgDesc: isRu ? "Используй {user} для ника и {score} для рейтинга" : "Use {user} for username and {score} for rating",
            posTitle: isRu ? "Угол появления уведомления" : "Notification position",
            posDesc: isRu ? "Откуда будет появляться баннер на экране" : "Screen corner where the alert banner appears",
            animTitle: isRu ? "Анимация появления и исчезновения" : "Banner show & hide animation",
            animDesc: isRu ? "10 вариантов движения баннера" : "10 banner motion styles",
            txtAnimTitle: isRu ? "Анимация текста" : "Text animation",
            txtAnimDesc: isRu ? "10 эффектов текста внутри уведомления" : "10 text effects inside the alert",
            prevTitle: isRu ? "Тест внешнего вида и звука" : "Test appearance & sound",
            prevDesc: isRu ? "Запустить предпросмотр уведомления с текущими настройками" : "Trigger a preview alert with current settings",
            prevBtn: isRu ? "👁 Предпросмотр" : "👁 Preview"
        };
        return dict[key] || key;
    }
    getOptions(type) {
        const isRu = (this.settings.lang || "ru") === "ru";
        if (type === "pos") return isRu ? [
            ["top-right", "Сверху справа"], ["top-left", "Сверху слева"], ["top-center", "Сверху по центру"], ["bottom-right", "Снизу справа"], ["bottom-left", "Снизу слева"]
        ] : [
            ["top-right", "Top Right"], ["top-left", "Top Left"], ["top-center", "Top Center"], ["bottom-right", "Bottom Right"], ["bottom-left", "Bottom Left"]
        ];
        if (type === "entryAnim") return isRu ? [
            ["slide", "1. Выезд с края экрана (Slide)"], ["fade", "2. Плавное растворение (Fade)"], ["pop", "3. Пружинистый поп-ап (Pop)"], ["blur", "4. Размытие в фокус (Blur)"], ["drop", "5. Падение сверху (Drop)"], ["rise", "6. Подъём снизу (Rise)"], ["flip", "7. 3D-переворот (Flip)"], ["expand", "8. Раскрытие шторкой (Expand)"], ["tilt", "9. Вылет с наклоном (Tilt)"], ["none", "10. Мгновенно (без анимации)"]
        ] : [
            ["slide", "1. Slide from edge (Slide)"], ["fade", "2. Smooth Fade (Fade)"], ["pop", "3. Spring Pop-up (Pop)"], ["blur", "4. Blur to Focus (Blur)"], ["drop", "5. Drop from Top (Drop)"], ["rise", "6. Rise from Bottom (Rise)"], ["flip", "7. 3D Flip (Flip)"], ["expand", "8. Curtain Expand (Expand)"], ["tilt", "9. Tilted Entry (Tilt)"], ["none", "10. Instant (None)"]
        ];
        return isRu ? [
            ["none", "1. Без анимации"], ["pulse", "2. Пульсация (Pulse)"], ["shake", "3. Тревожное дрожание (Shake)"], ["bounce", "4. Прыжки (Bounce)"], ["glow", "5. Неоновое мерцание (Glow)"], ["glitch", "6. Глитч / Помехи (Glitch)"], ["wave", "7. Покачивание / Волна (Wave)"], ["flash", "8. Вспышка (Flash)"], ["zoom", "9. Масштабирование (Zoom)"], ["float", "10. Плавное парение (Float)"]
        ] : [
            ["none", "1. No animation"], ["pulse", "2. Pulse"], ["shake", "3. Alarm Shake"], ["bounce", "4. Bounce"], ["glow", "5. Neon Glow"], ["glitch", "6. Glitch"], ["wave", "7. Wave"], ["flash", "8. Flash"], ["zoom", "9. Zoom"], ["float", "10. Smooth Float"]
        ];
    }
    start() {
        this.settings = Object.assign({}, this.defaultSettings, BdApi.Data.load("KarmaCounter", "settings"));
        this.injectStyles();
        this.createGlobalPopup();
        this.processAll();
        this.startObserver();
        this.startVoiceRadar();
        this.syncFromCloud();
        this.syncInterval = setInterval(() => this.syncFromCloud(), 4000);
        BdApi.UI.showToast(this.t("started"), { type: "success" });
    }
    stop() {
        if (this.observer) { this.observer.disconnect(); this.observer = null; }
        if (this.voiceInterval) { clearInterval(this.voiceInterval); this.voiceInterval = null; }
        if (this.syncInterval) { clearInterval(this.syncInterval); this.syncInterval = null; }
        if (this.popup) { this.popup.remove(); this.popup = null; }
        BdApi.DOM.removeStyle(this.styleId);
        document.querySelectorAll(".kc-wrapper, .kc-profile-box, .kc-toast-wrap").forEach(el => el.remove());
        BdApi.UI.showToast(this.t("stopped"), { type: "info" });
    }
    saveSettings() { BdApi.Data.save("KarmaCounter", "settings", this.settings); }
    refreshTextsInUI() {
        document.querySelectorAll(".kc-profile-label").forEach(el => el.textContent = this.t("repLabel"));
        document.querySelectorAll(".kc-badge").forEach(b => {
            b.title = b.classList.contains("kc-readonly") ? this.t("badgeReadonlyTip") : this.t("badgeChatTip");
        });
    }
    getCurrentUser() {
        const UserStore = BdApi.Webpack.getStore("UserStore");
        return UserStore ? UserStore.getCurrentUser() : null;
    }
    getMyId() {
        const me = this.getCurrentUser();
        return me ? me.id : null;
    }
    resolveTargetName(targetKey) {
        if (targetKey.startsWith("id_")) {
            const uid = targetKey.slice(3);
            const UserStore = BdApi.Webpack.getStore("UserStore");
            const u = UserStore ? UserStore.getUser(uid) : null;
            if (u) return u.username || u.globalName || uid;
            const badge = document.querySelector(`.kc-wrapper[data-user-key="${CSS.escape(targetKey)}"]`);
            const header = badge ? badge.closest("h3[class*='header']") : null;
            const nick = header ? header.querySelector("[class*='username']") : null;
            return nick ? nick.textContent.trim() : uid;
        }
        return targetKey.replace(/^name_/, "");
    }
    async syncFromCloud() {
        try {
            const res = await fetch(`${this.sbUrl}/rest/v1/karma_votes?select=voter_id,target_id,vote`, {
                headers: { "apikey": this.sbKey }
            });
            if (!res.ok) return;
            const rows = await res.json();
            const myId = this.getMyId();
            const newTotals = {};
            const newMyVotes = {};
            for (const r of rows) {
                newTotals[r.target_id] = (newTotals[r.target_id] || 0) + Number(r.vote);
                if (myId && r.voter_id === myId) newMyVotes[r.target_id] = Number(r.vote);
            }
            this.totalScores = newTotals;
            this.myVotes = newMyVotes;
            document.querySelectorAll(".kc-wrapper").forEach(w => {
                const key = w.getAttribute("data-user-key");
                if (key) this.updateAllBadgesForUser(key);
            });
        } catch (e) {}
    }
    async pushVoteToCloud(targetKey, voteValue) {
        const me = this.getCurrentUser();
        if (!me || !me.id) {
            BdApi.UI.showToast(this.t("errNoAcc"), { type: "error" });
            return;
        }
        const myId = me.id;
        const myName = me.username || me.globalName || "Unknown";
        const targetName = this.resolveTargetName(targetKey);
        const headers = {
            "apikey": this.sbKey,
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates"
        };
        try {
            let res;
            if (voteValue === 0) {
                res = await fetch(`${this.sbUrl}/rest/v1/karma_votes?voter_id=eq.${encodeURIComponent(myId)}&target_id=eq.${encodeURIComponent(targetKey)}`, {
                    method: "DELETE",
                    headers
                });
            } else {
                res = await fetch(`${this.sbUrl}/rest/v1/karma_votes?on_conflict=voter_id,target_id`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        voter_name: myName,
                        target_name: targetName,
                        vote: voteValue,
                        voter_id: myId,
                        target_id: targetKey
                    })
                });
            }
            if (!res.ok) {
                const errText = await res.text();
                BdApi.UI.showToast(`${this.t("errDb")} (${res.status}): ${errText}`, { type: "error", timeout: 6000 });
                return;
            }
            await this.syncFromCloud();
        } catch (e) {
            BdApi.UI.showToast(`${this.t("errNet")}: ${e.message}`, { type: "error" });
        }
    }
    injectStyles() {
        BdApi.DOM.addStyle(this.styleId, ".kc-wrapper{display:inline-flex;align-items:center;margin-left:7px;vertical-align:middle}.kc-profile-box{display:inline-flex;align-items:center;gap:8px;margin:8px 0 6px 0;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.12)}.kc-profile-label{font-size:12px;font-weight:700;color:#dbdee1}.kc-profile-box .kc-wrapper{margin-left:0}.kc-badge{font-size:11px;font-weight:800;letter-spacing:.3px;padding:1px 8px;border-radius:999px;background:linear-gradient(135deg,rgba(255,255,255,.12) 0%,rgba(15,17,22,.55) 100%);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);cursor:pointer;user-select:none;transition:transform .16s cubic-bezier(.2,.8,.2,1),box-shadow .2s ease,border-color .2s ease,background .2s ease;line-height:1.4}.kc-badge:not(.kc-readonly):hover{transform:translateY(-1px) scale(1.07);background:linear-gradient(135deg,rgba(255,255,255,.18) 0%,rgba(15,17,22,.75) 100%)}.kc-badge:not(.kc-readonly):active{transform:scale(.95)}.kc-badge.kc-readonly{cursor:default}#kc-global-popup{position:fixed;display:none;gap:6px;background:rgba(20,22,27,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:6px 8px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.16);z-index:999999;pointer-events:auto}.kc-btn{border:1px solid transparent;border-radius:7px;padding:3px 10px;font-size:12px;font-weight:800;color:#fff;cursor:pointer;transition:.16s ease;user-select:none;opacity:.8}.kc-btn:hover{opacity:1;transform:translateY(-1px)}.kc-btn.kc-active{border-color:#fff;opacity:1}.kc-btn-plus{background:rgba(35,165,89,.85);box-shadow:0 0 10px rgba(35,165,89,.35)}.kc-btn-plus:hover{box-shadow:0 0 14px rgba(46,204,113,.7)}.kc-btn-minus{background:rgba(218,55,60,.85);box-shadow:0 0 10px rgba(218,55,60,.35)}.kc-btn-minus:hover{box-shadow:0 0 14px rgba(255,107,107,.7)}.kc-set-box{display:flex;flex-direction:column;gap:12px;padding:10px 4px;color:#dbdee1;font-family:var(--font-primary)}.kc-set-row{display:flex;align-items:center;justify-content:space-between;gap:14px;background:rgba(30,31,34,.75);padding:12px 16px;border-radius:10px;border:1px solid rgba(255,255,255,.08)}.kc-set-col{flex-direction:column;align-items:stretch}.kc-set-title{font-size:15px;font-weight:600;color:#fff}.kc-set-desc{font-size:12px;color:#949ba4;margin-top:3px}.kc-switch{position:relative;width:42px;height:24px;flex-shrink:0}.kc-switch input{opacity:0;width:0;height:0}.kc-slider-sw{position:absolute;cursor:pointer;inset:0;background:#4e5058;border-radius:24px;transition:.2s}.kc-slider-sw:before{position:absolute;content:'';height:18px;width:18px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.2s}.kc-switch input:checked+.kc-slider-sw{background:#23a559}.kc-switch input:checked+.kc-slider-sw:before{transform:translateX(18px)}.kc-play-btn{background:#5865f2;color:#fff;border:none;border-radius:7px;padding:7px 14px;font-size:13px;font-weight:700;cursor:pointer;transition:.15s;white-space:nowrap}.kc-play-btn:hover{background:#4752c4}.kc-play-btn:active{transform:scale(.95)}.kc-preview-btn{background:#da373c}.kc-preview-btn:hover{background:#b92b2f}.kc-input,.kc-select{background:#1e1f22;color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:7px;padding:8px 10px;font-size:13px;outline:none;transition:.15s}.kc-input:focus,.kc-select:focus{border-color:#5865f2}.kc-toast-wrap{position:fixed;z-index:9999999;pointer-events:none;transition:transform .45s cubic-bezier(.22,1,.36,1),opacity .38s ease,filter .38s ease}.kc-toast-card{background:linear-gradient(135deg,rgba(45,14,18,.94),rgba(22,18,24,.96));backdrop-filter:blur(12px);border:1px solid rgba(255,95,95,.55);box-shadow:0 8px 28px rgba(0,0,0,.75),0 0 18px rgba(218,55,60,.45);border-radius:12px;padding:12px 18px;color:#fff;font-size:14px;font-weight:700;max-width:380px;word-wrap:break-word}@keyframes kcPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.78;transform:scale(1.03)}}@keyframes kcShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes kcBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes kcGlow{0%,100%{text-shadow:0 0 4px #ff6b6b}50%{text-shadow:0 0 16px #ff2e2e,0 0 24px #ff0000}}@keyframes kcGlitch{0%,100%{transform:translate(0);text-shadow:none}20%{transform:translate(-2px,1px);text-shadow:2px 0 #ff003c,-2px 0 #00f0ff}40%{transform:translate(2px,-1px);text-shadow:-2px 0 #ff003c,2px 0 #00f0ff}60%{transform:translate(0)}}@keyframes kcWave{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-1.5deg)}75%{transform:rotate(1.5deg)}}@keyframes kcFlash{0%,100%{opacity:1}50%{opacity:.25}}@keyframes kcZoom{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}@keyframes kcFloat{0%,100%{transform:translateY(0) translateX(0)}50%{transform:translateY(-3px) translateX(2px)}}.kc-anim-pulse{animation:kcPulse 1.1s infinite ease-in-out}.kc-anim-shake{animation:kcShake .32s infinite ease-in-out}.kc-anim-bounce{animation:kcBounce .7s infinite ease-in-out}.kc-anim-glow{animation:kcGlow 1.2s infinite ease-in-out}.kc-anim-glitch{animation:kcGlitch .9s infinite}.kc-anim-wave{animation:kcWave 1.2s infinite ease-in-out}.kc-anim-flash{animation:kcFlash .75s infinite ease-in-out}.kc-anim-zoom{animation:kcZoom 1.1s infinite ease-in-out}.kc-anim-float{animation:kcFloat 1.8s infinite ease-in-out}");
    }
    getSettingsPanel() {
        const panel = document.createElement("div");
        panel.className = "kc-set-box";
        const render = () => {
            panel.innerHTML = "";
            const makeToggle = (title, desc, key) => {
                const row = document.createElement("div");
                row.className = "kc-set-row";
                row.innerHTML = `<div><div class="kc-set-title">${title}</div><div class="kc-set-desc">${desc}</div></div>`;
                const lbl = document.createElement("label");
                lbl.className = "kc-switch";
                const inp = document.createElement("input");
                inp.type = "checkbox";
                inp.checked = this.settings[key];
                inp.onchange = () => { this.settings[key] = inp.checked; this.saveSettings(); };
                const span = document.createElement("span");
                span.className = "kc-slider-sw";
                lbl.append(inp, span);
                row.appendChild(lbl);
                return row;
            };
            const makeSelect = (title, desc, key, options, onChangeExtra = null) => {
                const row = document.createElement("div");
                row.className = "kc-set-row";
                row.innerHTML = `<div><div class="kc-set-title">${title}</div><div class="kc-set-desc">${desc}</div></div>`;
                const sel = document.createElement("select");
                sel.className = "kc-select";
                options.forEach(([val, text]) => {
                    const opt = document.createElement("option");
                    opt.value = val; opt.textContent = text;
                    if (this.settings[key] === val) opt.selected = true;
                    sel.appendChild(opt);
                });
                sel.onchange = () => {
                    this.settings[key] = sel.value;
                    this.saveSettings();
                    if (onChangeExtra) onChangeExtra(sel.value);
                };
                row.appendChild(sel);
                return row;
            };

            panel.appendChild(makeSelect(this.t("langTitle"), this.t("langDesc"), "lang", [["ru", "Русский (RU)"], ["en", "English (EN)"]], (newLang) => {
                const ruDef = "⚠️ Внимание! К вам зашёл {user} (репутация: {score})";
                const enDef = "⚠️ Warning! {user} joined your voice channel (reputation: {score})";
                if (this.settings.customMessage === ruDef || this.settings.customMessage === enDef) {
                    this.settings.customMessage = newLang === "ru" ? ruDef : enDef;
                    this.saveSettings();
                }
                this.refreshTextsInUI();
                render();
            }));
            panel.appendChild(makeToggle(this.t("radarTitle"), this.t("radarDesc"), "radarEnabled"));
            panel.appendChild(makeToggle(this.t("soundTitle"), this.t("soundDesc"), "soundEnabled"));

            const volRow = document.createElement("div");
            volRow.className = "kc-set-row";
            volRow.innerHTML = `<div><div class="kc-set-title">${this.t("volTitle")} <span id="kc-vol-val">${this.settings.volume}%</span></div><div class="kc-set-desc">${this.t("volDesc")}</div></div>`;
            const rightBox = document.createElement("div");
            rightBox.style.cssText = "display:flex;align-items:center;gap:12px;";
            const range = document.createElement("input");
            range.type = "range"; range.min = "0"; range.max = "100"; range.value = this.settings.volume;
            range.style.cssText = "width:130px;cursor:pointer;accent-color:#5865f2;";
            range.oninput = () => {
                this.settings.volume = Number(range.value);
                const lbl = volRow.querySelector("#kc-vol-val");
                if (lbl) lbl.textContent = `${this.settings.volume}%`;
                this.saveSettings();
            };
            const playBtn = document.createElement("button");
            playBtn.className = "kc-play-btn";
            playBtn.textContent = this.t("playBtn");
            playBtn.onclick = () => this.playSoftChime();
            rightBox.append(range, playBtn);
            volRow.appendChild(rightBox);
            panel.appendChild(volRow);

            const msgRow = document.createElement("div");
            msgRow.className = "kc-set-row kc-set-col";
            msgRow.innerHTML = `<div><div class="kc-set-title">${this.t("msgTitle")}</div><div class="kc-set-desc">${this.t("msgDesc")}</div></div>`;
            const inp = document.createElement("input");
            inp.type = "text"; inp.className = "kc-input";
            inp.value = this.settings.customMessage;
            inp.oninput = () => { this.settings.customMessage = inp.value; this.saveSettings(); };
            msgRow.appendChild(inp);
            panel.appendChild(msgRow);

            panel.appendChild(makeSelect(this.t("posTitle"), this.t("posDesc"), "position", this.getOptions("pos")));
            panel.appendChild(makeSelect(this.t("animTitle"), this.t("animDesc"), "entryAnim", this.getOptions("entryAnim")));
            panel.appendChild(makeSelect(this.t("txtAnimTitle"), this.t("txtAnimDesc"), "textAnim", this.getOptions("textAnim")));

            const prevRow = document.createElement("div");
            prevRow.className = "kc-set-row";
            prevRow.innerHTML = `<div><div class="kc-set-title">${this.t("prevTitle")}</div><div class="kc-set-desc">${this.t("prevDesc")}</div></div>`;
            const prevBtn = document.createElement("button");
            prevBtn.className = "kc-play-btn kc-preview-btn";
            prevBtn.textContent = this.t("prevBtn");
            prevBtn.onclick = () => this.triggerRadarAlert(this.t("testUser"), -1);
            prevRow.appendChild(prevBtn);
            panel.appendChild(prevRow);
        };
        render();
        return panel;
    }
    triggerRadarAlert(userName, score) {
        if (this.settings.soundEnabled) this.playSoftChime();
        const rawText = (this.settings.customMessage || this.t("defMsg")).trim();
        const finalText = rawText.replace(/\{user\}/gi, userName).replace(/\{score\}/gi, String(score));
        const pos = this.settings.position || "top-right";
        const anim = this.settings.entryAnim || "slide";
        const txtAnim = this.settings.textAnim || "none";
        const wrap = document.createElement("div");
        wrap.className = "kc-toast-wrap";
        const card = document.createElement("div");
        card.className = "kc-toast-card";
        const textSpan = document.createElement("div");
        textSpan.textContent = finalText;
        if (txtAnim !== "none") textSpan.className = `kc-anim-${txtAnim}`;
        card.appendChild(textSpan);
        wrap.appendChild(card);
        const isCenter = pos === "top-center";
        if (pos === "top-right") { wrap.style.top = "24px"; wrap.style.right = "24px"; }
        else if (pos === "top-left") { wrap.style.top = "24px"; wrap.style.left = "24px"; }
        else if (pos === "top-center") { wrap.style.top = "24px"; wrap.style.left = "50%"; }
        else if (pos === "bottom-right") { wrap.style.bottom = "24px"; wrap.style.right = "24px"; }
        else if (pos === "bottom-left") { wrap.style.bottom = "24px"; wrap.style.left = "24px"; }
        const baseX = isCenter ? "translateX(-50%) " : "";
        let hiddenTransform = `${baseX}scale(1)`;
        if (anim === "slide") {
            if (pos.includes("right")) hiddenTransform = "translateX(125%)";
            else if (pos.includes("left")) hiddenTransform = "translateX(-125%)";
            else hiddenTransform = "translate(-50%, -150%)";
        } else if (anim === "pop") hiddenTransform = `${baseX}scale(0.55)`;
        else if (anim === "drop") hiddenTransform = `${baseX}translateY(-90px)`;
        else if (anim === "rise") hiddenTransform = `${baseX}translateY(90px)`;
        else if (anim === "flip") hiddenTransform = `${baseX}perspective(500px) rotateX(85deg)`;
        else if (anim === "expand") hiddenTransform = `${baseX}scaleY(0.05)`;
        else if (anim === "tilt") hiddenTransform = `${baseX}rotate(-8deg) scale(0.85)`;
        if (anim === "blur") wrap.style.filter = "blur(14px)";
        if (anim === "none") wrap.style.transition = "none";
        const visibleTransform = isCenter ? "translateX(-50%) scale(1)" : "translate(0, 0) scale(1)";
        wrap.style.transform = hiddenTransform;
        wrap.style.opacity = anim === "none" ? "1" : "0";
        document.body.appendChild(wrap);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                wrap.style.transform = visibleTransform;
                wrap.style.opacity = "1";
                wrap.style.filter = "blur(0px)";
            });
        });
        setTimeout(() => {
            wrap.style.transform = hiddenTransform;
            wrap.style.opacity = "0";
            if (anim === "blur") wrap.style.filter = "blur(14px)";
            setTimeout(() => wrap.remove(), anim === "none" ? 50 : 460);
        }, 4200);
    }
    applyBadgeVisuals(badgeEl, score) {
        badgeEl.textContent = score > 0 ? `+${score}` : `${score}`;
        if (score === 0) {
            badgeEl.style.color = "#ffffff";
            badgeEl.style.borderColor = "rgba(255,255,255,0.28)";
            badgeEl.style.boxShadow = "0 0 8px rgba(255,255,255,0.16), inset 0 1px 0 rgba(255,255,255,0.22)";
            badgeEl.style.textShadow = "0 0 6px rgba(255,255,255,0.4)";
            return;
        }
        if (score > 0) {
            badgeEl.style.color = "#4ade80";
            badgeEl.style.borderColor = "rgba(74,222,128,0.55)";
            badgeEl.style.boxShadow = "0 0 11px rgba(46,204,113,0.42), inset 0 1px 0 rgba(255,255,255,0.25)";
            badgeEl.style.textShadow = "0 0 8px rgba(74,222,128,0.65)";
            return;
        }
        const clamped = Math.max(score, -10);
        const factor = (Math.abs(clamped) - 1) / 9;
        const r = Math.round(255 + (140 - 255) * factor);
        const g = Math.round(118 - 118 * factor);
        const b = Math.round(117 - 117 * factor);
        badgeEl.style.color = `rgb(${r},${g},${b})`;
        badgeEl.style.borderColor = `rgba(${r},${g},${b},0.6)`;
        badgeEl.style.boxShadow = `0 0 11px rgba(${r},${g},${b},0.45), inset 0 1px 0 rgba(255,255,255,0.18)`;
        badgeEl.style.textShadow = `0 0 8px rgba(${r},${g},${b},0.7)`;
    }
    playSoftChime() {
        try {
            const vol = (this.settings.volume ?? 45) / 100;
            if (vol <= 0) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            const peakGain = 0.12 * vol;
            const playTone = (freq, startOffset, duration) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, now + startOffset);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + startOffset + duration);
                gain.gain.setValueAtTime(0.0001, now + startOffset);
                gain.gain.linearRampToValueAtTime(Math.max(0.001, peakGain), now + startOffset + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + startOffset);
                osc.stop(now + startOffset + duration);
            };
            playTone(520, 0, 0.14);
            playTone(390, 0.09, 0.18);
            setTimeout(() => ctx.close(), 400);
        } catch (e) {}
    }
    startVoiceRadar() {
        const VoiceStateStore = BdApi.Webpack.getStore("VoiceStateStore");
        const SelectedChannelStore = BdApi.Webpack.getStore("SelectedChannelStore");
        const UserStore = BdApi.Webpack.getStore("UserStore");
        if (!VoiceStateStore || !SelectedChannelStore || !UserStore) return;
        this.voiceInterval = setInterval(() => {
            if (!this.settings.radarEnabled) return;
            const currentUser = UserStore.getCurrentUser();
            if (!currentUser) return;
            const myChannelId = SelectedChannelStore.getVoiceChannelId();
            if (!myChannelId) { this.lastChannelId = null; this.knownVoiceUsers.clear(); return; }
            const states = VoiceStateStore.getVoiceStatesForChannel(myChannelId) || {};
            const currentIds = Object.keys(states);
            if (myChannelId !== this.lastChannelId) { this.lastChannelId = myChannelId; this.knownVoiceUsers = new Set(currentIds); return; }
            for (const uid of currentIds) {
                if (!this.knownVoiceUsers.has(uid)) {
                    this.knownVoiceUsers.add(uid);
                    if (uid === currentUser.id) continue;
                    const userObj = UserStore.getUser(uid);
                    const userName = userObj ? (userObj.globalName || userObj.username) : "User";
                    const score = this.totalScores[`id_${uid}`] ?? this.totalScores[`name_${userName}`] ?? 0;
                    if (score < 0) this.triggerRadarAlert(userName, score);
                }
            }
            for (const oldId of Array.from(this.knownVoiceUsers)) {
                if (!currentIds.includes(oldId)) this.knownVoiceUsers.delete(oldId);
            }
        }, 1200);
    }
    createGlobalPopup() {
        const existing = document.getElementById("kc-global-popup");
        if (existing) existing.remove();
        const popup = document.createElement("div");
        popup.id = "kc-global-popup";
        const plusBtn = document.createElement("button");
        plusBtn.className = "kc-btn kc-btn-plus";
        plusBtn.textContent = "+1";
        plusBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); if (this.activeUserKey) this.toggleVote(this.activeUserKey, 1); };
        const minusBtn = document.createElement("button");
        minusBtn.className = "kc-btn kc-btn-minus";
        minusBtn.textContent = "-1";
        minusBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); if (this.activeUserKey) this.toggleVote(this.activeUserKey, -1); };
        popup.append(plusBtn, minusBtn);
        popup.addEventListener("mouseenter", () => { if (this.hideTimeout) { clearTimeout(this.hideTimeout); this.hideTimeout = null; } });
        popup.addEventListener("mouseleave", () => this.scheduleHidePopup());
        document.body.appendChild(popup);
        this.popup = popup; this.plusBtn = plusBtn; this.minusBtn = minusBtn;
    }
    updatePopupButtonsState(userKey) {
        if (!this.plusBtn || !this.minusBtn) return;
        const myVote = this.myVotes[userKey] || 0;
        this.plusBtn.classList.toggle("kc-active", myVote === 1);
        this.minusBtn.classList.toggle("kc-active", myVote === -1);
    }
    showPopupForBadge(badgeEl, userKey) {
        if (!this.popup) return;
        if (this.hideTimeout) { clearTimeout(this.hideTimeout); this.hideTimeout = null; }
        this.activeUserKey = userKey;
        this.updatePopupButtonsState(userKey);
        this.popup.style.display = "flex";
        const rect = badgeEl.getBoundingClientRect();
        const popupRect = this.popup.getBoundingClientRect();
        this.popup.style.left = `${Math.max(8, rect.left + rect.width / 2 - popupRect.width / 2)}px`;
        this.popup.style.top = `${rect.bottom + 6}px`;
    }
    scheduleHidePopup() {
        if (this.hideTimeout) clearTimeout(this.hideTimeout);
        this.hideTimeout = setTimeout(() => { if (this.popup) this.popup.style.display = "none"; }, 180);
    }
    createBadgeElement(userKey, readOnly = false) {
        const wrapper = document.createElement("span");
        wrapper.className = "kc-wrapper";
        wrapper.setAttribute("data-user-key", userKey);
        const badge = document.createElement("span");
        badge.className = readOnly ? "kc-badge kc-readonly" : "kc-badge";
        badge.title = readOnly ? this.t("badgeReadonlyTip") : this.t("badgeChatTip");
        this.applyBadgeVisuals(badge, this.totalScores[userKey] || 0);
        if (!readOnly) {
            badge.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); this.toggleVote(userKey, 1); });
            badge.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); this.toggleVote(userKey, -1); });
            badge.addEventListener("mouseenter", () => this.showPopupForBadge(badge, userKey));
            badge.addEventListener("mouseleave", () => this.scheduleHidePopup());
        }
        wrapper.appendChild(badge);
        return wrapper;
    }
    getUserIdFromReact(el) {
        let fiber = BdApi.ReactUtils.getInternalInstance(el);
        for (let i = 0; i < 30 && fiber; i++) {
            const props = fiber.memoizedProps;
            if (props) {
                if (props.message && props.message.author && props.message.author.id) return props.message.author.id;
                if (props.user && props.user.id) return props.user.id;
                if (props.userId) return props.userId;
            }
            fiber = fiber.return;
        }
        return null;
    }
    updateAllBadgesForUser(userKey) {
        const score = this.totalScores[userKey] || 0;
        document.querySelectorAll(`.kc-wrapper[data-user-key="${CSS.escape(userKey)}"] .kc-badge`).forEach(badge => this.applyBadgeVisuals(badge, score));
        if (this.activeUserKey === userKey) this.updatePopupButtonsState(userKey);
    }
    toggleVote(userKey, voteValue) {
        const myId = this.getMyId();
        if (myId && userKey === `id_${myId}`) {
            BdApi.UI.showToast(this.t("selfVoteWarn"), { type: "warning" });
            return;
        }
        const oldVote = this.myVotes[userKey] || 0;
        const newVote = oldVote === voteValue ? 0 : voteValue;
        const diff = newVote - oldVote;
        this.myVotes[userKey] = newVote;
        this.totalScores[userKey] = (this.totalScores[userKey] || 0) + diff;
        this.updateAllBadgesForUser(userKey);
        this.pushVoteToCloud(userKey, newVote);
    }
    attachToHeader(headerEl) {
        if (headerEl.querySelector(".kc-wrapper")) return;
        const usernameEl = headerEl.querySelector("[class*='username']");
        if (!usernameEl) return;
        const messageLi = headerEl.closest("li[id^='chat-messages-']");
        const uid = this.getUserIdFromReact(messageLi || headerEl);
        const userKey = uid ? `id_${uid}` : `name_${usernameEl.textContent.trim()}`;
        const isSelf = uid && this.getMyId() === uid;
        usernameEl.insertAdjacentElement("afterend", this.createBadgeElement(userKey, isSelf));
    }
    attachToProfiles() {
        const markers = document.querySelectorAll("[class*='memberSince'], [class*='userTag'], [class*='nicknameWithBadges'], [class*='userProfileModal'], [class*='userPopout']");
        markers.forEach(el => {
            const card = el.closest("[class*='inner_'], [class*='outer_'], [role='dialog'], [class*='userProfile'], [class*='userPopout']") || el.parentElement;
            if (!card || card.querySelector(".kc-profile-box")) return;
            const uid = this.getUserIdFromReact(card) || this.getUserIdFromReact(el);
            if (!uid) return;
            const target = card.querySelector("[class*='memberSince']")?.parentElement || card.querySelector("[class*='body_']") || el;
            const box = document.createElement("div");
            box.className = "kc-profile-box";
            const label = document.createElement("span");
            label.className = "kc-profile-label";
            label.textContent = this.t("repLabel");
            box.append(label, this.createBadgeElement(`id_${uid}`, true));
            if (target.parentElement) target.parentElement.insertBefore(box, target);
        });
    }
    processAll() {
        document.querySelectorAll("h3[class*='header']").forEach(h => this.attachToHeader(h));
        this.attachToProfiles();
    }
    startObserver() {
        this.observer = new MutationObserver((mutations) => {
            if (mutations.some(m => m.addedNodes.length > 0)) this.processAll();
        });
        this.observer.observe(document.body, { childList: true, subtree: true });
    }
};
