/* ============================================================
   desktop.js — 手机桌面逻辑（最终版）
   叠加在原版 JS 之上，不改原版任何文件
   ============================================================ */
(function () {
    'use strict';

    // ---------- 桌面 ↔ 聊天 切换 ----------
    function showPhoneDesktop() {
        const desktop = document.getElementById('phone-desktop');
        const chatRoot = document.getElementById('main-chat-root');
        const navBar = document.querySelector('.phone-nav-bar');
        if (desktop) desktop.style.display = 'block';
        if (chatRoot) chatRoot.style.display = 'none';
        if (navBar) navBar.style.display = 'flex';
    }
    window.goHomeFromHeader = function () {
        document.querySelectorAll('.modal').forEach(m => {
            if (m.style.display === 'flex' || m.classList.contains('active')) {
                if (typeof hideModal === 'function') hideModal(m);
                else m.style.display = 'none';
            }
        });
        showPhoneDesktop();
    };
    function showChat() {
        const desktop = document.getElementById('phone-desktop');
        const chatRoot = document.getElementById('main-chat-root');
        const navBar = document.querySelector('.phone-nav-bar');
        if (desktop) desktop.style.display = 'none';
        if (chatRoot) chatRoot.style.display = 'block';
        if (navBar) navBar.style.display = 'none';

        // ---- 进聊天后：按需弹 disclaimer / tour ----
        setTimeout(function () {
            try {
                const tourSeen = localStorage.getItem('__desk_tour_seen__') === 'true';
                const disclaimerModal = document.getElementById('disclaimer-modal');
                if (!tourSeen && disclaimerModal && typeof showModal === 'function') {
                    showModal(disclaimerModal);
                    const acceptBtn = document.getElementById('accept-disclaimer');
                    if (acceptBtn && !acceptBtn._deskBound) {
                        acceptBtn._deskBound = true;
                        acceptBtn.addEventListener('click', function () {
                            if (typeof hideModal === 'function') hideModal(disclaimerModal);
                            localStorage.setItem('__desk_tour_seen__', 'true');
                            if (typeof startTour === 'function') startTour();
                        }, { once: true });
                    }
                }
            } catch (e) { console.warn('[desktop] disclaimer/tour hook:', e); }
        }, 300);

        // ---- 进聊天后：按需弹 daily-greeting（每天一次）----
        setTimeout(function () {
            try {
                const today = new Date().toDateString();
                if (localStorage.getItem('dailyGreetingShown') === today) return;
                const dg = document.getElementById('daily-greeting-modal');
                if (dg) {
                    if (typeof _buildDailyGreeting === 'function') _buildDailyGreeting();
                    if (typeof checkPartnerDailyMood === 'function') checkPartnerDailyMood();
                    dg.classList.remove('hidden');
                    localStorage.setItem('dailyGreetingShown', today);
                }
            } catch (e) { console.warn('[desktop] daily-greeting hook:', e); }
        }, 600);
    }

    // ---------- 桌面图标点击 → 直接打开对应功能（不切聊天） ----------
    window.openChatApp = function () { showChat(); };

    window.openFortuneDirect = function () {
        const m = document.getElementById('fortune-lenormand-modal');
        if (m && typeof showModal === 'function') {
            if (typeof generateFortune === 'function') generateFortune();
            if (typeof switchFLTab === 'function') switchFLTab('fortune');
            showModal(m);
        }
    };

    window.openEnvelopeDirect = function () {
        const m = document.getElementById('envelope-modal');
        if (m && typeof showModal === 'function') {
            if (typeof loadEnvelopeData === 'function') loadEnvelopeData();
            if (typeof checkEnvelopeStatus === 'function') checkEnvelopeStatus();
            if (typeof renderEnvelopeLists === 'function') renderEnvelopeLists();
            showModal(m);
        }
    };

    window.openMoodApp = function () {
        const m = document.getElementById('mood-modal');
        if (m && typeof showModal === 'function') {
            if (typeof renderMoodCalendar === 'function') renderMoodCalendar();
            showModal(m);
        }
    };

    window.openAnniversaryApp = function () {
        const m = document.getElementById('anniversary-modal');
        if (m && typeof showModal === 'function') {
            if (typeof renderAnniversariesList === 'function') renderAnniversariesList();
            showModal(m);
        }
    };

    window.openStatsApp = function () {
        const m = document.getElementById('stats-modal');
        if (m && typeof showModal === 'function') {
            if (typeof renderStatsContent === 'function') renderStatsContent();
            showModal(m);
        }
    };

    window.openDecisionApp = function () {
        const m = document.getElementById('decision-menu-modal');
        if (m && typeof showModal === 'function') showModal(m);
    };

    window.openRepliesApp = function () {
        const m = document.getElementById('custom-replies-modal');
        if (m && typeof showModal === 'function') {
            if (typeof renderReplyLibrary === 'function') renderReplyLibrary();
            showModal(m);
        }
    };

    window.openSettingsApp = function () { showChat(); };
    // ---------- 导航栏 ----------
    function onNavHome() { showPhoneDesktop(); }
    function onNavBack() {
        let closedAny = false;
        document.querySelectorAll('.modal').forEach(m => {
            const visible = m.style.display === 'flex' || m.classList.contains('active');
            if (visible) {
                if (typeof hideModal === 'function') hideModal(m);
                else m.style.display = 'none';
                closedAny = true;
            }
        });
        if (!closedAny) showPhoneDesktop();
    }

    // ---------- 桌面专属 modal ----------
    const wallpaperModal = document.getElementById('wallpaperConfirmModal');
    const avatarModal = document.getElementById('avatarModal');
    const widgetBgModal = document.getElementById('widgetBgModal');
    const wallpaperInput = document.getElementById('wallpaperInput');
    const avatarInput = document.getElementById('avatarInput');
    const widgetBgInput = document.getElementById('widgetBgInput');

    document.addEventListener('DOMContentLoaded', () => {
        const navHome = document.getElementById('navHome');
        const navBack = document.getElementById('navBack');
        const navWallpaper = document.getElementById('navWallpaper');
        if (navHome) navHome.onclick = onNavHome;
        if (navBack) navBack.onclick = onNavBack;
        if (navWallpaper) {
            navWallpaper.onclick = () => {
                const desktop = document.getElementById('phone-desktop');
                if (desktop && desktop.style.display === 'block' && wallpaperModal) {
                    wallpaperModal.classList.add('active');
                }
            };
        }

        // 壁纸 modal
        if (wallpaperModal) {
            document.getElementById('wallpaperCancelBtn').onclick = () => wallpaperModal.classList.remove('active');
            document.getElementById('wallpaperConfirmBtn').onclick = () => {
                wallpaperModal.classList.remove('active');
                if (wallpaperInput) wallpaperInput.click();
            };
            document.getElementById('wallpaperResetBtn').onclick = () => {
                wallpaperModal.classList.remove('active');
                const desktop = document.getElementById('phone-desktop');
                if (desktop) desktop.style.backgroundImage = '';
            };
            if (wallpaperInput) {
                wallpaperInput.onchange = (ev) => {
                    const file = ev.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (res) => {
                        const desktop = document.getElementById('phone-desktop');
                        if (desktop) {
                            desktop.style.backgroundImage = `url(${res.target.result})`;
                            desktop.style.backgroundSize = 'cover';
                            desktop.style.backgroundPosition = 'center';
                            desktop.style.backgroundRepeat = 'no-repeat';
                        }
                    };
                    reader.readAsDataURL(file);
                    wallpaperInput.value = '';
                };
            }
        }

        // 头像 modal
        const avatarWrap = document.getElementById('avatarWrap');
        const avatarImg = document.getElementById('avatarImg');
        if (avatarWrap && avatarModal) {
            avatarWrap.onclick = () => avatarModal.classList.add('active');
            document.getElementById('avatarCancelBtn').onclick = () => avatarModal.classList.remove('active');
            document.getElementById('avatarConfirmBtn').onclick = () => {
                avatarModal.classList.remove('active');
                if (avatarInput) avatarInput.click();
            };
            document.getElementById('avatarResetBtn').onclick = () => {
                avatarModal.classList.remove('active');
                if (avatarImg) avatarImg.src = '';
            };
            if (avatarInput) {
                avatarInput.onchange = (ev) => {
                    const f = ev.target.files[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = (res) => { if (avatarImg) avatarImg.src = res.target.result; };
                    r.readAsDataURL(f);
                    avatarInput.value = '';
                };
            }
        }

        // 组件背景 modal
        const widgetBgClick = document.getElementById('widgetBgClick');
        const widgetBgLayer = document.getElementById('widgetBgLayer');
        if (widgetBgClick && widgetBgModal) {
            widgetBgClick.onclick = () => widgetBgModal.classList.add('active');
            document.getElementById('widgetBgCancelBtn').onclick = () => widgetBgModal.classList.remove('active');
            document.getElementById('widgetBgConfirmBtn').onclick = () => {
                widgetBgModal.classList.remove('active');
                if (widgetBgInput) widgetBgInput.click();
            };
            document.getElementById('widgetBgResetBtn').onclick = () => {
                widgetBgModal.classList.remove('active');
                if (widgetBgLayer) widgetBgLayer.style.backgroundImage = '';
            };
            if (widgetBgInput) {
                widgetBgInput.onchange = (ev) => {
                    const f = ev.target.files[0];
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = (res) => {
                        if (widgetBgLayer) {
                            widgetBgLayer.style.backgroundImage = `url(${res.target.result})`;
                            widgetBgLayer.style.backgroundSize = 'cover';
                            widgetBgLayer.style.backgroundPosition = 'center';
                        }
                    };
                    r.readAsDataURL(f);
                    widgetBgInput.value = '';
                };
            }
        }

        // 名片右下大正方形
        const page1SquareBg = document.getElementById('page1SquareBg');
        const page1SquareClick = document.getElementById('page1SquareClick');
        const page1SquareInput = document.getElementById('page1SquareInput');
        if (page1SquareClick && page1SquareInput) {
            page1SquareClick.onclick = () => page1SquareInput.click();
            page1SquareInput.onchange = (ev) => {
                const f = ev.target.files[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = (res) => {
                    if (page1SquareBg) {
                        page1SquareBg.style.backgroundImage = `url(${res.target.result})`;
                        page1SquareBg.style.backgroundSize = 'cover';
                        page1SquareBg.style.backgroundPosition = 'center';
                    }
                };
                r.readAsDataURL(f);
                page1SquareInput.value = '';
            };
        }

        // 状态栏时钟 + 电池
        const statusTimeEl = document.getElementById('statusTime');
        const statusBatteryEl = document.getElementById('statusBattery');
        function updateStatusTime() {
            if (!statusTimeEl) return;
            const d = new Date();
            statusTimeEl.textContent =
                String(d.getHours()).padStart(2, '0') + ':' +
                String(d.getMinutes()).padStart(2, '0');
        }
        updateStatusTime();
        setInterval(updateStatusTime, 1000);
        if (navigator.getBattery && statusBatteryEl) {
            navigator.getBattery().then(bat => {
                function setBatteryIcon() {
                    const lvl = bat.level;
                    if (lvl >= 0.9) statusBatteryEl.className = 'fas fa-battery-full';
                    else if (lvl >= 0.6) statusBatteryEl.className = 'fas fa-battery-three-quarters';
                    else if (lvl >= 0.3) statusBatteryEl.className = 'fas fa-battery-half';
                    else statusBatteryEl.className = 'fas fa-battery-quarter';
                }
                setBatteryIcon();
                bat.addEventListener('levelchange', setBatteryIcon);
            }).catch(() => {});
        }

        // 第二页时钟
        const page2ClockEl = document.getElementById('page2Clock');
        function updatePage2Clock() {
            if (!page2ClockEl) return;
            const d = new Date();
            page2ClockEl.textContent =
                String(d.getHours()).padStart(2, '0') + ':' +
                String(d.getMinutes()).padStart(2, '0');
        }
        updatePage2Clock();
        setInterval(updatePage2Clock, 1000);

        // 日历
        const calendarMonthYearEl = document.getElementById('calendarMonthYear');
        const calendarDaysEl = document.getElementById('calendarDays');
        function renderCalendar() {
            if (!calendarMonthYearEl || !calendarDaysEl) return;
            // 按北京时间（UTC+8）
            const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000);
            const todayStr = now.toDateString();
            const year = now.getFullYear();
            const month = now.getMonth();

            // 从本周日开始，显示两周共14天
            const start = new Date(now);
            start.setDate(now.getDate() - now.getDay());

            calendarMonthYearEl.textContent = `${year}年${month + 1}月`;
            calendarDaysEl.innerHTML = '';

            for (let i = 0; i < 14; i++) {
                const d = new Date(start);
                d.setDate(start.getDate() + i);
                const dEl = document.createElement('div');
                dEl.className = 'calendar-day';
                dEl.textContent = d.getDate();
                const isToday = d.toDateString() === todayStr;
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const isPast = d < todayStart;

            if (isToday) dEl.classList.add('today');
            if (isPast) dEl.classList.add('past');
            if (d.getMonth() !== month) dEl.classList.add('other-month');
                calendarDaysEl.appendChild(dEl);
            }
        }
        renderCalendar();
        setInterval(renderCalendar, 60000);

        // ---------- 1A：splash → welcome-animation(强制显示 2.5s) → 桌面 ----------
        const splash = document.getElementById('splash-declaration');
        const welcome = document.getElementById('welcome-animation');

        function enterFlow() {
            // 强制重新显示 welcome-animation
            if (welcome) {
                welcome.classList.remove('hidden');
                welcome.style.display = 'flex';
            }
            // 2.5 秒后隐藏 welcome，显示桌面
            setTimeout(function () {
                if (welcome) {
                    welcome.classList.add('hidden');
                    welcome.style.display = 'none';
                }
                showPhoneDesktop();
            }, 2500);
        }

        if (splash) {
            const obs = new MutationObserver(() => {
                if (splash.classList.contains('splash-fade-out')) {
                    obs.disconnect();
                    setTimeout(enterFlow, 950);
                }
            });
            obs.observe(splash, { attributes: true, attributeFilter: ['class'] });

            if (splash.style.display === 'none') {
                enterFlow();
            }
        } else {
            enterFlow();
        }
        // ---------- 电脑端：双击桌面翻页（横向滑动已取消） ----------
        const pages = document.querySelector('.desktop-pages');
        if (pages) {
            // 禁用滚轮横向滑动
            pages.addEventListener('wheel', function (e) {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                }
            }, { passive: false });

            // 双击翻到下一页/上一页
            pages.addEventListener('dblclick', function (e) {
                // 双击在输入框、按钮、图标、卡片上时不翻页
                if (e.target.closest('input, textarea, button, .page1-app-item, .app-icon-item, .page1-square-widget, .widget-card, .avatar-wrap, .widget-bg-click, .calendar-widget')) {
                    return;
                }
                const pageWidth = pages.clientWidth;
                const currentPageIndex = Math.round(pages.scrollLeft / pageWidth);
                const totalPages = pages.children.length;
                const nextIndex = (currentPageIndex + 1) % totalPages;
                pages.scrollTo({ left: nextIndex * pageWidth, behavior: 'smooth' });
            });
        }
            });
})();