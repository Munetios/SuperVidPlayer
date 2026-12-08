/*!
 * Munetios Expressive UI v1 behavior
 * Load after munetios-ui-v4.js and expressive-ui-i18n.js.
 *
 * - <icon name="heart"></icon> renders a self-hosted Lucide icon (size="32", label="Favorite", lazy)
 * - Material ligature spans that v4 builds (toasts, pickers, selects) are swapped for Lucide
 * - MunetiosExpressive.setLocale(code) / t(key, vars) / onLocale(fn) in the 17 Munetios locales
 * - Button groups, toggles, chips, split buttons, menus, FAB menus, tabs, segmented controls,
 *   navigation rail and bar, selectable lists, sliders, number steppers, rating, tooltips,
 *   bottom and side sheets, accordions, calendar, carousel, pagination, dismissible alerts
 * No tracking, no network requests beyond the self-hosted icon files.
 */
(function () {
  "use strict";
  if (window.MunetiosExpressive) return;

  const doc = document;
  const root = doc.documentElement;
  const I18N = window.MunetiosExpressiveI18n;
  const LOCALE_KEY = "mx-locale";

  // ------------------------------------------------------------- icon base path
  const script = doc.currentScript;
  const ICON_BASE = (() => {
    const custom = script && script.getAttribute("data-icon-base");
    if (custom) return custom.endsWith("/") ? custom : custom + "/";
    try { return new URL("icons/lucide/", script.src).pathname; } catch (e) { return "/expressive-ui/icons/lucide/"; }
  })();
  const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  // Material names v4 generates internally → Lucide
  const MATERIAL = {
    close: "x", check: "check", done: "check", check_circle: "circle-check", error: "circle-alert", warning: "triangle-alert", info: "info",
    expand_more: "chevron-down", expand_less: "chevron-up", arrow_drop_down: "chevron-down", chevron_left: "chevron-left", chevron_right: "chevron-right",
    search: "search", search_off: "search-x", schedule: "clock", today: "calendar-check", calendar_today: "calendar", event: "calendar-days",
    colorize: "pipette", format_color_reset: "eraser", tune: "sliders-horizontal", list: "list", cloud_upload: "cloud-upload",
    menu: "menu", more_vert: "ellipsis-vertical", more_horiz: "ellipsis", delete: "trash-2", add: "plus", remove: "minus", refresh: "refresh-cw",
    upload_file: "file-up", description: "file-text", translate: "languages", notifications: "bell", settings: "settings",
    drag_indicator: "grip-vertical", visibility: "eye", visibility_off: "eye-off", content_copy: "copy", open_in_new: "external-link",
    lock: "lock", share: "share-2", edit: "pencil", favorite: "heart", star: "star", home: "house", person: "user", undo: "undo-2", redo: "redo-2",
  };

  const lazyIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          lazyIO.unobserve(entry.target);
          paintIcon(entry.target, true);
        }
      }, { rootMargin: "200px" })
    : null;

  function paintIcon(el, force) {
    const name = (el.getAttribute("name") || "").trim().toLowerCase();
    const size = el.getAttribute("size");
    if (size && /^\d+(\.\d+)?$/.test(size)) el.style.setProperty("--mx-icon-size", size + "px");
    else if (size) el.style.setProperty("--mx-icon-size", size);
    const label = el.getAttribute("label");
    if (label) { el.setAttribute("role", "img"); el.setAttribute("aria-label", label); el.removeAttribute("aria-hidden"); }
    else { el.setAttribute("aria-hidden", "true"); el.removeAttribute("role"); el.removeAttribute("aria-label"); }
    if (!NAME_RE.test(name)) { el.style.removeProperty("--mx-icon-src"); return; }
    if (el.hasAttribute("lazy") && !force && lazyIO) { lazyIO.observe(el); return; }
    el.style.setProperty("--mx-icon-src", 'url("' + ICON_BASE + name + '.svg")');
  }

  function paintMaterial(span) {
    let text = (span.textContent || "").trim();
    let lucide = null;
    if (text.startsWith("lucide:")) lucide = text.slice(7);
    else if (MATERIAL[text]) lucide = MATERIAL[text];
    else if (text.includes("-") && NAME_RE.test(text)) lucide = text;
    if (lucide && NAME_RE.test(lucide)) {
      span.classList.add("mx-lucide");
      span.style.setProperty("--mx-icon-src", 'url("' + ICON_BASE + lucide + '.svg")');
    } else if (span.classList.contains("mx-lucide")) {
      span.classList.remove("mx-lucide");
      span.style.removeProperty("--mx-icon-src");
    }
  }

  // Icon buttons get v4's press ring (white circle, border, alpha 0.50) instead of the ripple
  const PRESS_HOSTS = ".mx-icon-btn, .mx-topbar-lead";
  const RIPPLE_HOSTS = ".mx-btn, .mx-fab, .mx-chip, button.mx-list-item, a.mx-list-item, label.mx-list-item, .mx-menu-item, .mx-navbar-item, .mx-rail-item, .mx-tabs [role=tab], .mx-segmented button, .mx-pagination button, .mx-calendar-day, .mx-card-interactive";
  // Capture phase: runs for mouse, touch, keyboard, and element.click(), even if a later handler stops the event
  doc.addEventListener("click", (e) => {
    const host = e.target && e.target.closest ? e.target.closest(PRESS_HOSTS) : null;
    if (host && window.MunetiosUI && window.MunetiosUI.press) window.MunetiosUI.press(host);
  }, true);

  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    enhanceWithin(node); // may build markup with icons, so it runs before painting
    if (node.localName === "icon") paintIcon(node);
    if (node.classList && node.classList.contains("mu-icon")) paintMaterial(node);
    if (node.matches && node.matches(RIPPLE_HOSTS)) node.setAttribute("data-mu-ripple", "");
    node.querySelectorAll("icon").forEach((el) => paintIcon(el));
    node.querySelectorAll(".mu-icon").forEach(paintMaterial);
    node.querySelectorAll(RIPPLE_HOSTS).forEach((el) => el.setAttribute("data-mu-ripple", ""));
  }

  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "childList") {
        r.addedNodes.forEach((n) => {
          if (n.nodeType === 1) scan(n);
          else if (n.nodeType === 3 && n.parentElement && n.parentElement.classList.contains("mu-icon")) paintMaterial(n.parentElement);
        });
        if (r.target.nodeType === 1 && r.target.classList && r.target.classList.contains("mu-icon")) paintMaterial(r.target);
      } else if (r.type === "attributes" && r.target.localName === "icon") {
        paintIcon(r.target);
      } else if (r.type === "characterData" && r.target.parentElement && r.target.parentElement.classList.contains("mu-icon")) {
        paintMaterial(r.target.parentElement);
      }
    }
  });

  // Build an icon element in code: MunetiosExpressive.icon("heart", { size: 32, label: "Favorite" })
  function icon(name, opts) {
    const el = doc.createElement("icon");
    el.setAttribute("name", name);
    if (opts && opts.size) el.setAttribute("size", String(opts.size));
    if (opts && opts.label) el.setAttribute("label", opts.label);
    paintIcon(el);
    return el;
  }

  // ------------------------------------------------------------- locale
  const listeners = new Set();
  let locale = "en-US";
  function storedLocale() {
    try { return localStorage.getItem(LOCALE_KEY); } catch (e) { return null; }
  }
  function strings() { return (I18N && I18N.strings[locale]) || (I18N && I18N.strings["en-US"]) || {}; }
  function t(key, vars) {
    let s = strings()[key];
    if (s == null && I18N) s = I18N.strings["en-US"][key];
    if (s == null) return key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(String(vars[k]));
    return s;
  }
  function setLocale(code, opts) {
    locale = I18N ? I18N.match(code) : "en-US";
    root.lang = locale;
    root.dir = I18N && I18N.rtl(locale) ? "rtl" : "ltr";
    if (!opts || opts.persist !== false) { try { localStorage.setItem(LOCALE_KEY, locale); } catch (e) {} }
    translate(doc);
    doc.querySelectorAll(".mx-calendar").forEach((c) => c._mxRender && c._mxRender());
    doc.querySelectorAll(".mx-pagination[data-pages]").forEach((p) => p._mxRender && p._mxRender());
    doc.querySelectorAll(".mx-rating").forEach((r) => r._mxPaint && r._mxPaint());
    requestAnimationFrame(() => doc.querySelectorAll(".mx-tabs, .mx-segmented").forEach(placeIndicator));
    listeners.forEach((fn) => { try { fn(locale); } catch (e) {} });
    doc.dispatchEvent(new CustomEvent("mx-locale", { detail: { locale } }));
  }
  function onLocale(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  // Apply the current locale to data-mx-i18n* attributes inside scope (the whole page, or newly inserted markup).
  // data-mx-i18n-name fills {name} in strings like searchIn ("Search {name}").
  function translate(scope) {
    const s = scope || doc;
    const all = (sel) => (s.matches && s.matches(sel) ? [s] : []).concat([...s.querySelectorAll(sel)]);
    const vars = (el) => (el.hasAttribute("data-mx-i18n-name") ? { name: el.getAttribute("data-mx-i18n-name") } : undefined);
    all("[data-mx-i18n]").forEach((el) => { el.textContent = t(el.getAttribute("data-mx-i18n"), vars(el)); });
    all("[data-mx-i18n-label]").forEach((el) => { const v = t(el.getAttribute("data-mx-i18n-label"), vars(el)); el.setAttribute("aria-label", v); if (el.hasAttribute("data-tooltip")) el.setAttribute("data-tooltip", v); });
    all("[data-mx-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.getAttribute("data-mx-i18n-placeholder"), vars(el)); });
  }

  // ------------------------------------------------------------- toggles, groups, chips
  const toggleChip = ".mx-chip[aria-pressed]:not([data-mx-menu], [data-mu-open])";
  doc.addEventListener("click", (e) => {
    const target = e.target;

    const groupBtn = target.closest(".mx-btn-group > .mx-btn[aria-pressed]");
    if (groupBtn) {
      const group = groupBtn.parentElement;
      if (group.getAttribute("data-select") === "multi") groupBtn.setAttribute("aria-pressed", String(groupBtn.getAttribute("aria-pressed") !== "true"));
      else group.querySelectorAll(":scope > .mx-btn[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", String(b === groupBtn)));
      group.dispatchEvent(new CustomEvent("mx-change", { bubbles: true, detail: { value: groupBtn.value || groupBtn.textContent.trim() } }));
      return;
    }

    const toggle = target.closest(".mx-toggle");
    if (toggle && !toggle.disabled) { toggle.setAttribute("aria-pressed", String(toggle.getAttribute("aria-pressed") !== "true")); return; }

    const remove = target.closest(".mx-chip-remove, [data-mx-dismiss]");
    if (remove) {
      const host = remove.closest(".mx-chip, .mx-alert, [data-mx-dismissible]");
      if (host) {
        host.classList.add("is-leaving");
        const done = () => host.remove();
        host.addEventListener("animationend", done, { once: true });
        setTimeout(done, 400);
      }
      return;
    }

    const chip = target.closest(toggleChip);
    if (chip) {
      const set = chip.closest("[data-select='single']");
      if (set) set.querySelectorAll(toggleChip).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      else chip.setAttribute("aria-pressed", String(chip.getAttribute("aria-pressed") !== "true"));
      return;
    }

    const listItem = target.closest(".mx-list[data-selectable] .mx-list-item");
    if (listItem && !target.closest("input, .mx-switch")) {
      const list = listItem.closest(".mx-list");
      const multi = list.getAttribute("data-selectable") === "multi";
      list.querySelectorAll(".mx-list-item").forEach((it) => {
        const on = it === listItem ? (multi ? !it.classList.contains("is-selected") : true) : (multi ? it.classList.contains("is-selected") : false);
        it.classList.toggle("is-selected", on);
        it.setAttribute("aria-pressed", String(on));
      });
      return;
    }

    const navItem = target.closest(".mx-rail-item, .mx-navbar-item");
    if (navItem) {
      const parent = navItem.closest(".mx-rail, .mx-navbar");
      parent.querySelectorAll(".mx-rail-item, .mx-navbar-item").forEach((it) => { if (it === navItem) it.setAttribute("aria-current", "page"); else it.removeAttribute("aria-current"); });
      if (navItem.tagName === "A" && navItem.getAttribute("href") === "#") e.preventDefault();
      return;
    }

    const railToggle = target.closest("[data-mx-rail-toggle]");
    if (railToggle) {
      const rail = doc.getElementById(railToggle.getAttribute("data-mx-rail-toggle")) || railToggle.closest(".mx-rail");
      if (rail) { const open = rail.classList.toggle("is-expanded"); railToggle.setAttribute("aria-expanded", String(open)); }
      return;
    }

    const fab = target.closest(".mx-fab-menu > .mx-fab");
    if (fab) { setFabMenu(fab.parentElement, !fab.parentElement.classList.contains("is-open")); return; }
    const fabItem = target.closest(".mx-fab-menu-list .mx-btn");
    if (fabItem) { setFabMenu(fabItem.closest(".mx-fab-menu"), false); }

    const step = target.closest(".mx-number [data-step]");
    if (step) {
      const input = step.closest(".mx-number").querySelector("input");
      const delta = Number(step.getAttribute("data-step")) * (Number(input.step) || 1);
      const min = input.min === "" ? -Infinity : Number(input.min), max = input.max === "" ? Infinity : Number(input.max);
      input.value = String(Math.min(max, Math.max(min, (Number(input.value) || 0) + delta)));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }

    const opener = target.closest("[data-mx-open]");
    if (opener) { openSheet(opener.getAttribute("data-mx-open"), opener); return; }
    const closer = target.closest("[data-mx-close]");
    if (closer) { closeSheet(closer.closest(".mx-sheet, .mx-side-sheet")); return; }
    if (target.classList.contains("mx-scrim")) { closeSheet(openSheets[openSheets.length - 1]); return; }

    const carouselBtn = target.closest("[data-mx-carousel]");
    if (carouselBtn) {
      const track = carouselBtn.closest(".mx-carousel").querySelector(".mx-carousel-track");
      const item = track.querySelector(".mx-carousel-item");
      const dirSign = getComputedStyle(track).direction === "rtl" ? -1 : 1;
      track.scrollBy({ left: dirSign * Number(carouselBtn.getAttribute("data-mx-carousel")) * ((item ? item.offsetWidth : 300) + 10), behavior: "smooth" });
    }
  });

  function setFabMenu(menu, open) {
    menu.classList.toggle("is-open", open);
    const btn = menu.querySelector(":scope > .mx-fab");
    if (btn) btn.setAttribute("aria-expanded", String(open));
  }

  // ------------------------------------------------------------- sidebar
  // [data-mx-sidebar-toggle="id"] drives .mx-sidebar#id in three modes:
  //   wide (1190px and up): collapses to icons and back, remembered per viewer
  //   rail (500px to 1189px): icons only; expands with labels over the content
  //   drawer (below 500px): hidden; slides in as a drawer
  // An expanded rail or an open drawer closes on outside click, Escape, or a pick.
  const narrowSidebar = matchMedia("(width < 500px)");
  const mediumSidebar = matchMedia("(500px <= width < 1190px)");
  let sidebarScrim = null;
  let openDrawer = null; // the expanded rail or open drawer: { sb, trigger }
  const sidebarMode = (sb) => (sb.classList.contains("mx-sidebar-static") ? "wide" : narrowSidebar.matches ? "drawer" : mediumSidebar.matches ? "rail" : "wide");
  const showsIconsOnly = (sb) => { const m = sidebarMode(sb); return m === "rail" ? !sb.classList.contains("is-expanded") : m === "wide" && sb.classList.contains("is-collapsed"); };
  const sidebarTriggers = (sb) => doc.querySelectorAll('[data-mx-sidebar-toggle="' + sb.id + '"]');
  function syncSidebarTriggers(sb) {
    const m = sidebarMode(sb);
    const expanded = m === "drawer" ? sb.classList.contains("is-open") : m === "rail" ? sb.classList.contains("is-expanded") : !sb.classList.contains("is-collapsed");
    sidebarTriggers(sb).forEach((b) => { b.setAttribute("aria-expanded", String(expanded)); b.setAttribute("aria-controls", sb.id); });
  }
  function openSidebarDrawer(sb, trigger) {
    if (sidebarMode(sb) === "drawer") {
      if (!sidebarScrim) { sidebarScrim = doc.createElement("div"); sidebarScrim.className = "mx-sidebar-scrim"; doc.body.appendChild(sidebarScrim); }
      sb.classList.add("is-open");
      sidebarScrim.classList.add("is-open");
    } else {
      sb.classList.add("is-expanded");
    }
    openDrawer = { sb, trigger: trigger || null };
    syncSidebarTriggers(sb);
    const first = sb.querySelector('.mx-sidebar-item[aria-current="page"]') || sb.querySelector(".mx-sidebar-item");
    if (first) requestAnimationFrame(() => first.focus({ preventScroll: true }));
  }
  function closeSidebarDrawer(returnFocus) {
    if (!openDrawer) return;
    const { sb, trigger } = openDrawer;
    sb.classList.remove("is-open", "is-expanded");
    if (sidebarScrim) sidebarScrim.classList.remove("is-open");
    openDrawer = null;
    syncSidebarTriggers(sb);
    if (returnFocus && trigger) trigger.focus({ preventScroll: true });
  }
  function toggleSidebar(id, trigger) {
    const sb = typeof id === "string" ? doc.getElementById(id) : id;
    if (!sb) return;
    if (sidebarMode(sb) !== "wide") {
      if (openDrawer && openDrawer.sb === sb) closeSidebarDrawer(true);
      else { closeSidebarDrawer(false); openSidebarDrawer(sb, trigger); }
      return;
    }
    const collapsed = sb.classList.toggle("is-collapsed");
    try { localStorage.setItem("mx-sidebar-collapsed:" + sb.id, collapsed ? "1" : "0"); } catch (e) {}
    syncSidebarTriggers(sb);
  }
  function markSidebarCurrent(sb, item) {
    sb.querySelectorAll(".mx-sidebar-item").forEach((it) => { if (it === item) it.setAttribute("aria-current", "page"); else it.removeAttribute("aria-current"); });
  }
  function enhanceSidebar(sb) {
    if (sb._mxSidebar) return;
    sb._mxSidebar = true;
    if (sb.id) {
      let stored = null;
      try { stored = localStorage.getItem("mx-sidebar-collapsed:" + sb.id); } catch (e) {}
      if (stored !== null) sb.classList.toggle("is-collapsed", stored === "1");
      syncSidebarTriggers(sb);
    }
    // Collapsed items still show their name on hover through the tooltip
    sb.querySelectorAll(".mx-sidebar-item").forEach((it) => {
      const text = it.querySelector(".mx-sidebar-text");
      if (text && !it.hasAttribute("data-tooltip")) it.setAttribute("data-mx-sidebar-tip", "");
    });
    if (location.hash) { const hit = sb.querySelector('.mx-sidebar-item[href="' + CSS.escape(location.hash) + '"]'); if (hit) markSidebarCurrent(sb, hit); }
  }
  doc.addEventListener("click", (e) => {
    const t = e.target;
    const toggle = t.closest && t.closest("[data-mx-sidebar-toggle]");
    if (toggle) { toggleSidebar(toggle.getAttribute("data-mx-sidebar-toggle"), toggle); return; }
    const item = t.closest && t.closest(".mx-sidebar .mx-sidebar-item");
    if (item) {
      const sb = item.closest(".mx-sidebar");
      markSidebarCurrent(sb, item);
      if (openDrawer && openDrawer.sb === sb) closeSidebarDrawer(false);
      return;
    }
    if (openDrawer && !openDrawer.sb.contains(t)) closeSidebarDrawer(false); // outside (including the scrim)
  });
  doc.addEventListener("keydown", (e) => { if (e.key === "Escape" && openDrawer) { e.preventDefault(); closeSidebarDrawer(true); } });
  // Icon-only sidebars (collapsed, or the rail) show each item's name as a tooltip
  doc.addEventListener("pointerover", (e) => {
    const it = e.target.closest && e.target.closest(".mx-sidebar .mx-sidebar-item[data-mx-sidebar-tip]");
    if (it && !it.hasAttribute("data-tooltip") && showsIconsOnly(it.closest(".mx-sidebar"))) it.setAttribute("data-tooltip", it.querySelector(".mx-sidebar-text").textContent.trim());
  }, true);
  doc.addEventListener("pointerout", (e) => {
    const it = e.target.closest && e.target.closest(".mx-sidebar-item[data-mx-sidebar-tip][data-tooltip]");
    if (it && !it.contains(e.relatedTarget)) it.removeAttribute("data-tooltip");
  }, true);
  addEventListener("hashchange", () => doc.querySelectorAll(".mx-sidebar").forEach((sb) => { const hit = sb.querySelector('.mx-sidebar-item[href="' + CSS.escape(location.hash) + '"]'); if (hit) markSidebarCurrent(sb, hit); }));
  const onSidebarBreakpoint = () => { closeSidebarDrawer(false); doc.querySelectorAll(".mx-sidebar[id]").forEach(syncSidebarTriggers); };
  if (narrowSidebar.addEventListener) { narrowSidebar.addEventListener("change", onSidebarBreakpoint); mediumSidebar.addEventListener("change", onSidebarBreakpoint); }

  // ------------------------------------------------------------- app strings
  // MunetiosExpressive.addStrings({ "en-US": { key: "…" }, "es-419": { … }, … }) adds an app's own text.
  // Missing locales fall back to their parent (en-GB→en-US, es-ES/es-US→es-419, fr-CA→fr-FR, pt-PT→pt-BR), then en-US.
  const PARENT_LOCALE = { "en-GB": "en-US", "es-ES": "es-419", "es-US": "es-419", "fr-CA": "fr-FR", "pt-PT": "pt-BR" };
  function addStrings(table) {
    if (!I18N || !table) return;
    I18N.locales.forEach((code) => {
      const chain = ["en-US"];
      const parents = [];
      for (let p = PARENT_LOCALE[code]; p; p = PARENT_LOCALE[p]) parents.unshift(p);
      chain.push(...parents, code);
      chain.forEach((c) => Object.assign(I18N.strings[code], table[c] || {}));
    });
    translate(doc);
  }

  // ------------------------------------------------------------- search top bar
  // [data-mx-search-open="id"] opens .mx-search-topbar#id over the top bar. Clicking outside,
  // the back button, or Escape closes it; data-mx-search-keep-open disables outside dismissal.
  let openSearch = null;
  function openSearchBar(id, trigger) {
    const bar = typeof id === "string" ? doc.getElementById(id) : id;
    if (!bar) return;
    if (openSearch && openSearch.bar !== bar) closeSearchBar(false);
    bar.hidden = false;
    openSearch = { bar, trigger: trigger || null };
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    const input = bar.querySelector("input");
    if (input) { bar.classList.toggle("has-value", Boolean(input.value)); input.focus(); }
    bar.dispatchEvent(new CustomEvent("mx-search-open", { bubbles: true }));
  }
  function closeSearchBar(returnFocus) {
    if (!openSearch) return;
    const { bar, trigger } = openSearch;
    bar.hidden = true;
    openSearch = null;
    if (trigger) { trigger.setAttribute("aria-expanded", "false"); if (returnFocus) trigger.focus(); }
    bar.dispatchEvent(new CustomEvent("mx-search-close", { bubbles: true }));
  }
  doc.addEventListener("click", (e) => {
    const t = e.target;
    const opener = t.closest && t.closest("[data-mx-search-open]");
    if (opener) {
      const id = opener.getAttribute("data-mx-search-open");
      if (openSearch && openSearch.bar.id === id) closeSearchBar(true);
      else openSearchBar(id, opener);
      return;
    }
    if (!openSearch) return;
    if (!openSearch.bar.contains(t)) {
      if (!openSearch.bar.hasAttribute("data-mx-search-keep-open")) closeSearchBar(false);
      return;
    }
    if (t.closest("[data-mx-search-close]")) { closeSearchBar(true); return; }
    if (t.closest("[data-mx-search-clear]")) {
      const input = openSearch.bar.querySelector("input");
      if (input) { input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }
    }
  });
  doc.addEventListener("input", (e) => {
    const bar = e.target.closest && e.target.closest(".mx-search-topbar");
    if (bar) bar.classList.toggle("has-value", Boolean(e.target.value));
  });
  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openSearch && openSearch.bar.contains(doc.activeElement)) { e.preventDefault(); closeSearchBar(true); }
  });
  // The bar is for narrow screens: close it when the window grows past the breakpoint
  const wideQuery = matchMedia("(width >= 768px)");
  if (wideQuery.addEventListener) wideQuery.addEventListener("change", (e) => { if (e.matches) closeSearchBar(false); });

  // ------------------------------------------------------------- menus (split buttons, overflow menus)
  let openMenu = null;
  const boundMenus = new WeakMap();
  function bindMenu(trigger, menu, { portal = false } = {}) { boundMenus.set(trigger, { menu, portal }); }
  function closeMenu(focusTrigger) {
    if (!openMenu) return;
    const { menu, trigger } = openMenu;
    menu.hidden = true;
    if (boundMenus.get(trigger)?.menu === menu) menu.remove();
    trigger.setAttribute("aria-expanded", "false");
    openMenu = null;
    menu.dispatchEvent(new CustomEvent("mx-menu-close", { detail: { trigger } }));
    if (focusTrigger) trigger.focus();
  }
  function showMenu(trigger) {
    const bound = boundMenus.get(trigger);
    const menu = bound?.menu || doc.getElementById(trigger.getAttribute("data-mx-menu"));
    if (!menu) return;
    if (openMenu && openMenu.trigger === trigger) { closeMenu(false); return; }
    closeMenu(false);
    menu.hidden = false;
    const anchor = trigger.closest(".mx-menu-anchor");
    if (bound) {
      (bound.portal ? doc.body : anchor || doc.body).append(menu);
      scan(menu);
      translate(menu);
    }
    if (anchor && anchor.contains(menu)) {
      // Menu sits next to its trigger: CSS places it; flip to the end edge if it would leave the screen
      menu.classList.remove("mx-menu-end", "mx-menu-fixed");
      const r = menu.getBoundingClientRect();
      if (r.right > innerWidth - 8 || r.left < 8) menu.classList.add("mx-menu-end");
    } else {
      // Menu lives elsewhere (e.g. at the end of <body>): place it under the trigger, end-aligned, kept on screen
      menu.classList.add("mx-menu-fixed");
      const t = trigger.getBoundingClientRect();
      const w = menu.offsetWidth, h = menu.offsetHeight;
      const rtl = getComputedStyle(trigger).direction === "rtl";
      let left = rtl ? t.left : t.right - w;
      left = Math.min(Math.max(8, left), innerWidth - w - 8);
      let top = t.bottom + 8;
      if (top + h > innerHeight - 8 && t.top - h - 8 > 8) top = t.top - h - 8;
      menu.style.left = left + "px";
      menu.style.top = top + "px";
    }
    trigger.setAttribute("aria-expanded", "true");
    openMenu = { menu, trigger };
    const first = menu.querySelector(".mx-menu-item[aria-checked='true']") || menu.querySelector(".mx-menu-item");
    if (first) first.focus();
  }
  // A menu placed by coordinates would drift from its trigger, so scrolling or resizing closes it
  const closeFixedMenu = (e) => {
    if (openMenu && openMenu.menu.classList.contains("mx-menu-fixed") && !(e && e.target && e.target.nodeType === 1 && openMenu.menu.contains(e.target))) closeMenu(false);
  };
  addEventListener("resize", closeFixedMenu);
  addEventListener("scroll", closeFixedMenu, { capture: true, passive: true });
  doc.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-mx-menu]");
    if (trigger) { e.preventDefault(); showMenu(trigger); return; }
    if (!openMenu) return;
    const item = e.target.closest(".mx-menu-item");
    if (item && openMenu.menu.contains(item)) {
      if (item.getAttribute("role") === "menuitemradio") openMenu.menu.querySelectorAll("[role=menuitemradio]").forEach((i) => i.setAttribute("aria-checked", String(i === item)));
      if (item.getAttribute("role") === "menuitemcheckbox") { item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true")); return; }
      const dismiss = openMenu.menu.dispatchEvent(new CustomEvent("mx-select", { bubbles: true, cancelable: true, detail: { item, value: item.getAttribute("data-value") || item.textContent.trim() } }));
      if (dismiss) closeMenu(true);
      return;
    }
    if (!openMenu.menu.contains(e.target)) closeMenu(false);
  });

  // ------------------------------------------------------------- keyboard
  doc.addEventListener("keydown", (e) => {
    if (openMenu && openMenu.menu.contains(doc.activeElement)) {
      const items = [...openMenu.menu.querySelectorAll(".mx-menu-item:not(:disabled)")];
      const i = items.indexOf(doc.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
      else if (e.key === "Tab") closeMenu(false);
    }
    if (e.key === "Escape") {
      if (openMenu) { closeMenu(true); return; }
      const fabMenu = doc.querySelector(".mx-fab-menu.is-open");
      if (fabMenu) { setFabMenu(fabMenu, false); fabMenu.querySelector(".mx-fab").focus(); return; }
      if (openSheets.length) { closeSheet(openSheets[openSheets.length - 1]); return; }
    }
    const tab = e.target.closest && e.target.closest(".mx-tabs [role=tab]");
    if (tab && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      const tabs = [...tab.closest(".mx-tabs").querySelectorAll("[role=tab]")];
      const rtl = getComputedStyle(tab).direction === "rtl";
      let i = tabs.indexOf(tab);
      if (e.key === "Home") i = 0; else if (e.key === "End") i = tabs.length - 1;
      else i = (i + ((e.key === "ArrowRight") !== rtl ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault(); selectTab(tabs[i]); tabs[i].focus();
    }
  });

  // ------------------------------------------------------------- tabs and segmented controls
  function placeIndicator(bar) {
    const ind = bar.querySelector(":scope > .mx-tabs-indicator");
    const on = bar.querySelector(":scope > [aria-selected='true'], :scope > [aria-pressed='true']");
    if (!ind || !on) return;
    bar.style.setProperty("--mx-x", on.offsetLeft + "px");
    bar.style.setProperty("--mx-w", on.offsetWidth + "px");
    ind.style.setProperty("--mx-x", on.offsetLeft + "px");
    ind.style.setProperty("--mx-w", on.offsetWidth + "px");
  }
  function selectTab(tab) {
    const bar = tab.closest(".mx-tabs");
    bar.querySelectorAll("[role=tab]").forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    placeIndicator(bar);
  }
  doc.addEventListener("click", (e) => {
    const tab = e.target.closest(".mx-tabs [role=tab]");
    if (tab) { selectTab(tab); return; }
    const seg = e.target.closest(".mx-segmented > button");
    if (seg) {
      const bar = seg.parentElement;
      bar.querySelectorAll(":scope > button").forEach((b) => b.setAttribute("aria-pressed", String(b === seg)));
      placeIndicator(bar);
      bar.dispatchEvent(new CustomEvent("mx-change", { bubbles: true, detail: { value: seg.value || seg.textContent.trim() } }));
    }
  });
  const resizeIO = "ResizeObserver" in window ? new ResizeObserver((entries) => entries.forEach((en) => placeIndicator(en.target))) : null;

  // ------------------------------------------------------------- sliders, counters
  function paintSlider(input) {
    const min = Number(input.min || 0), max = Number(input.max || 100);
    input.style.setProperty("--p", (max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0) + "%");
    const out = input.closest(".mx-slider") && input.closest(".mx-slider").querySelector("output");
    if (out) out.textContent = new Intl.NumberFormat(locale).format(Number(input.value)) + (out.getAttribute("data-suffix") || "");
  }
  doc.addEventListener("input", (e) => {
    if (e.target.matches(".mx-slider input[type=range]")) paintSlider(e.target);
    if (e.target.matches("[data-mx-count]")) paintCount(e.target);
  });
  function paintCount(field) {
    const out = doc.getElementById(field.getAttribute("data-mx-count"));
    if (out) out.textContent = new Intl.NumberFormat(locale).format(field.value.length) + (field.maxLength > 0 ? " / " + new Intl.NumberFormat(locale).format(field.maxLength) : "");
  }

  // ------------------------------------------------------------- rating
  function enhanceRating(el) {
    if (el._mxPaint) return;
    const total = Number(el.getAttribute("data-max")) || 5;
    if (!el.children.length) for (let i = 1; i <= total; i++) { const b = doc.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); el.appendChild(b); }
    el.setAttribute("role", "radiogroup");
    const buttons = [...el.querySelectorAll("button")];
    el._mxPaint = () => {
      const v = Number(el.getAttribute("data-value")) || 0;
      buttons.forEach((b, i) => { b.classList.toggle("is-on", i < v); b.setAttribute("aria-checked", String(i + 1 === v)); b.setAttribute("aria-label", t("rated", { n: i + 1 })); b.tabIndex = (i + 1 === v || (!v && i === 0)) ? 0 : -1; });
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => { el.setAttribute("data-value", String(i + 1)); el._mxPaint(); b.classList.add("is-pop"); setTimeout(() => b.classList.remove("is-pop"), 500); el.dispatchEvent(new CustomEvent("mx-change", { bubbles: true, detail: { value: i + 1 } })); });
      b.addEventListener("keydown", (e) => {
        const rtl = getComputedStyle(el).direction === "rtl";
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const n = Math.min(buttons.length, Math.max(1, (Number(el.getAttribute("data-value")) || 0) + (rtl && e.key.startsWith("Arrow") && (e.key === "ArrowRight" || e.key === "ArrowLeft") ? -d : d)));
        buttons[n - 1].click(); buttons[n - 1].focus();
      });
    });
    el._mxPaint();
  }

  // ------------------------------------------------------------- tooltips ([data-tooltip])
  let tip = null, tipHost = null, tipTimer = 0;
  function showTip(host) {
    const text = host.getAttribute("data-tooltip");
    if (!text) return;
    if (!tip) { tip = doc.createElement("div"); tip.className = "mu-tooltip mu-tooltip-floating"; tip.setAttribute("role", "tooltip"); tip.id = "mx-tooltip"; doc.body.appendChild(tip); }
    tip.textContent = text;
    tipHost = host;
    host.setAttribute("aria-describedby", "mx-tooltip");
    const r = host.getBoundingClientRect();
    tip.style.left = "0px"; tip.style.top = "0px";
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let top = r.top - th - 10;
    if (top < 8) top = r.bottom + 10;
    const left = Math.min(innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
    tip.style.left = left + "px"; tip.style.top = top + "px";
    tip.classList.add("is-visible");
  }
  function hideTip() {
    clearTimeout(tipTimer);
    if (tip) tip.classList.remove("is-visible");
    if (tipHost) tipHost.removeAttribute("aria-describedby");
    tipHost = null;
  }
  doc.addEventListener("pointerover", (e) => {
    const host = e.target.closest && e.target.closest("[data-tooltip]");
    if (!host || host === tipHost || e.pointerType === "touch") return;
    clearTimeout(tipTimer); tipTimer = setTimeout(() => showTip(host), 350);
  });
  doc.addEventListener("pointerout", (e) => { const host = e.target.closest && e.target.closest("[data-tooltip]"); if (host && !host.contains(e.relatedTarget)) hideTip(); });
  doc.addEventListener("focusin", (e) => { const host = e.target.closest && e.target.closest("[data-tooltip]"); if (host && host.matches(":focus-visible")) showTip(host); });
  doc.addEventListener("focusout", hideTip);
  addEventListener("scroll", hideTip, { passive: true, capture: true });

  // ------------------------------------------------------------- sheets
  const openSheets = [];
  let scrim = null;
  function openSheet(id, opener) {
    const sheet = typeof id === "string" ? doc.getElementById(id) : id;
    if (!sheet || sheet.classList.contains("is-open")) return;
    if (!scrim) { scrim = doc.createElement("div"); scrim.className = "mx-scrim"; doc.body.appendChild(scrim); }
    if (sheet.parentElement !== doc.body) doc.body.appendChild(sheet);
    sheet._mxOpener = opener || doc.activeElement;
    sheet.setAttribute("role", sheet.getAttribute("role") || "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.style.removeProperty("--mx-drag");
    sheet.classList.add("is-open");
    scrim.classList.add("is-open");
    openSheets.push(sheet);
    requestAnimationFrame(() => { const f = sheet.querySelector("[autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"); if (f) f.focus({ preventScroll: true }); });
  }
  function closeSheet(sheet) {
    if (!sheet) return;
    sheet.classList.remove("is-open", "is-dragging");
    sheet.style.removeProperty("--mx-drag");
    const i = openSheets.indexOf(sheet);
    if (i >= 0) openSheets.splice(i, 1);
    if (!openSheets.length && scrim) scrim.classList.remove("is-open");
    if (sheet._mxOpener && sheet._mxOpener.focus) sheet._mxOpener.focus({ preventScroll: true });
  }
  // Drag the bottom sheet grip down to close
  doc.addEventListener("pointerdown", (e) => {
    const grip = e.target.closest(".mx-sheet-grip");
    if (!grip) return;
    const sheet = grip.closest(".mx-sheet");
    const startY = e.clientY;
    let dy = 0;
    sheet.classList.add("is-dragging");
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => { dy = Math.max(0, ev.clientY - startY); sheet.style.setProperty("--mx-drag", dy + "px"); };
    const up = () => {
      grip.removeEventListener("pointermove", move);
      sheet.classList.remove("is-dragging");
      if (dy > Math.min(160, sheet.offsetHeight / 3)) closeSheet(sheet);
      else sheet.style.removeProperty("--mx-drag");
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up, { once: true });
    grip.addEventListener("pointercancel", up, { once: true });
  });

  // ------------------------------------------------------------- accordion (data-single closes siblings)
  doc.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d.tagName !== "DETAILS" || !d.open) return;
    const acc = d.closest(".mx-accordion[data-single]");
    if (acc) acc.querySelectorAll(":scope > details[open]").forEach((o) => { if (o !== d) o.open = false; });
  }, true);

  // ------------------------------------------------------------- calendar
  function firstDay(loc) {
    try { const info = new Intl.Locale(loc); const w = info.getWeekInfo ? info.getWeekInfo() : info.weekInfo; if (w && w.firstDay) return w.firstDay % 7; } catch (e) {}
    return /^(en-US|es-419|es-US|pt-BR|zh-TW|ko|hi|ar|fr-CA)/.test(loc) ? 0 : 1;
  }
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function enhanceCalendar(cal) {
    if (cal._mxRender) return;
    const now = new Date();
    let view = new Date(now.getFullYear(), now.getMonth(), 1);
    let selected = cal.getAttribute("data-value") || "";
    cal.innerHTML = '<div class="mx-calendar-head"><h3 aria-live="polite"></h3><button type="button" class="mx-icon-btn mx-icon-btn-sm" data-dir="-1"><icon name="chevron-left" class="mx-icon-flip"></icon></button><button type="button" class="mx-icon-btn mx-icon-btn-sm" data-dir="1"><icon name="chevron-right" class="mx-icon-flip"></icon></button></div><div class="mx-calendar-grid" role="grid"></div>';
    const title = cal.querySelector("h3"), grid = cal.querySelector(".mx-calendar-grid");
    cal._mxRender = () => {
      const fmtMonth = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
      const fmtDow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
      const fmtLong = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
      const num = new Intl.NumberFormat(locale);
      title.textContent = fmtMonth.format(view);
      cal.querySelector("[data-dir='-1']").setAttribute("aria-label", t("previous"));
      cal.querySelector("[data-dir='1']").setAttribute("aria-label", t("next"));
      const fd = firstDay(locale);
      let html = "";
      for (let i = 0; i < 7; i++) { const d = new Date(2026, 10, 1 + ((fd + i - 0 + 7) % 7)); /* Nov 1 2026 is a Sunday */ html += '<span class="mx-calendar-dow" aria-hidden="true">' + fmtDow.format(d) + "</span>"; }
      const offset = (view.getDay() - fd + 7) % 7;
      const start = new Date(view.getFullYear(), view.getMonth(), 1 - offset);
      const today = iso(now);
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const k = iso(d);
        html += '<button type="button" class="mx-calendar-day' + (d.getMonth() !== view.getMonth() ? " is-muted" : "") + (k === today ? " is-today" : "") + '" data-date="' + k + '" aria-pressed="' + (k === selected) + '" aria-label="' + fmtLong.format(d) + '" data-mu-ripple>' + num.format(d.getDate()) + "</button>";
      }
      grid.innerHTML = html;
    };
    cal.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-dir]");
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.getAttribute("data-dir")), 1); cal._mxRender(); return; }
      const day = e.target.closest(".mx-calendar-day");
      if (day) { selected = day.getAttribute("data-date"); cal.setAttribute("data-value", selected); cal.querySelectorAll(".mx-calendar-day").forEach((b) => b.setAttribute("aria-pressed", String(b === day))); cal.dispatchEvent(new CustomEvent("mx-change", { bubbles: true, detail: { value: selected } })); }
    });
    cal._mxRender();
  }

  // ------------------------------------------------------------- pagination
  function enhancePagination(el) {
    if (el._mxRender) return;
    let page = Number(el.getAttribute("data-page")) || 1;
    el._mxRender = () => {
      const pages = Math.max(1, Number(el.getAttribute("data-pages")) || 1);
      const num = new Intl.NumberFormat(locale);
      const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
      const list = [...set].sort((a, b) => a - b);
      let html = '<button type="button" data-go="' + (page - 1) + '" aria-label="' + t("previous") + '"' + (page <= 1 ? " disabled" : "") + '><icon name="chevron-left" class="mx-icon-flip"></icon></button>';
      list.forEach((n, i) => {
        if (i && n - list[i - 1] > 1) html += '<span class="mx-pagination-gap" aria-hidden="true">…</span>';
        html += '<button type="button" data-go="' + n + '" aria-label="' + t("page", { n: num.format(n) }) + '"' + (n === page ? ' aria-current="page"' : "") + ">" + num.format(n) + "</button>";
      });
      html += '<button type="button" data-go="' + (page + 1) + '" aria-label="' + t("next") + '"' + (page >= pages ? " disabled" : "") + '><icon name="chevron-right" class="mx-icon-flip"></icon></button>';
      el.innerHTML = html;
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (!b || b.disabled) return;
      page = Number(b.getAttribute("data-go"));
      el.setAttribute("data-page", String(page));
      el._mxRender();
      const cur = el.querySelector("[aria-current]"); if (cur) cur.focus();
      el.dispatchEvent(new CustomEvent("mx-change", { bubbles: true, detail: { value: page } }));
    });
    el.setAttribute("role", el.getAttribute("role") || "navigation");
    el._mxRender();
  }

  // ------------------------------------------------------------- enhancement entry point
  function enhanceWithin(scope) {
    const all = (sel) => (scope.matches && scope.matches(sel) ? [scope] : []).concat([...scope.querySelectorAll(sel)]);
    all(".mx-tabs, .mx-segmented").forEach((bar) => {
      if (bar._mxBar) {
        if (bar.isConnected) resizeIO?.observe(bar);
        return;
      }
      bar._mxBar = true;
      if (!bar.querySelector(":scope > .mx-tabs-indicator")) { const ind = doc.createElement("span"); ind.className = "mx-tabs-indicator"; ind.setAttribute("aria-hidden", "true"); bar.prepend(ind); }
      if (bar.classList.contains("mx-tabs")) {
        bar.setAttribute("role", "tablist");
        bar.querySelectorAll("[role=tab]").forEach((tb) => { tb.tabIndex = tb.getAttribute("aria-selected") === "true" ? 0 : -1; const p = doc.getElementById(tb.getAttribute("aria-controls")); if (p) { p.setAttribute("role", "tabpanel"); p.hidden = tb.getAttribute("aria-selected") !== "true"; } });
      }
      // First placement is instant; later changes spring
      const ind = bar.querySelector(":scope > .mx-tabs-indicator");
      ind.style.transition = "none";
      placeIndicator(bar);
      requestAnimationFrame(() => { placeIndicator(bar); requestAnimationFrame(() => ind.style.removeProperty("transition")); });
      if (bar.isConnected) resizeIO?.observe(bar);
    });
    // Fixed sheets must live under <body>: a glass ancestor's backdrop-filter would become their containing block
    all(".mx-sheet, .mx-side-sheet").forEach((s) => { if (s.parentElement !== doc.body) doc.body.appendChild(s); });
    all(".mx-slider input[type=range]").forEach(paintSlider);
    all("[data-mx-count]").forEach(paintCount);
    all(".mx-rating").forEach(enhanceRating);
    all(".mx-calendar").forEach(enhanceCalendar);
    all(".mx-pagination[data-pages]").forEach(enhancePagination);
    all(".mx-sidebar").forEach(enhanceSidebar);
    all("[data-mx-sidebar-toggle]").forEach((b) => { const sb = doc.getElementById(b.getAttribute("data-mx-sidebar-toggle")); if (sb) syncSidebarTriggers(sb); });
    all(".mx-fab-menu > .mx-fab").forEach((b) => { if (!b.hasAttribute("aria-expanded")) b.setAttribute("aria-expanded", "false"); });
    all("[data-mx-menu]").forEach((b) => { b.setAttribute("aria-haspopup", "menu"); if (!b.hasAttribute("aria-expanded")) b.setAttribute("aria-expanded", "false"); });
    all(".mx-menu").forEach((m) => { m.setAttribute("role", "menu"); m.querySelectorAll(".mx-menu-item").forEach((i) => { if (!i.getAttribute("role")) i.setAttribute("role", "menuitem"); i.tabIndex = -1; }); });
  }

  // Toast with a Lucide icon: MunetiosExpressive.toast("Saved", { icon: "sparkles" })
  function toast(message, opts) {
    const o = Object.assign({}, opts);
    if (o.icon && !MATERIAL[o.icon]) o.icon = "lucide:" + o.icon;
    return window.MunetiosUI ? window.MunetiosUI.toast(message, o) : undefined;
  }

  function init() {
    if (doc.body) doc.body.classList.add("mx-root");
    setLocale(storedLocale() || navigator.language || "en-US", { persist: false });
    scan(doc.body);
    observer.observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["name", "size", "label"] });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => doc.querySelectorAll(".mx-tabs, .mx-segmented").forEach(placeIndicator));
  }

  window.MunetiosExpressive = Object.freeze({
    version: "1.0.0",
    iconBase: ICON_BASE,
    icon,
    renderIcons: scan,
    enhance: scan,
    translate,
    t,
    get locale() { return locale; },
    locales: I18N ? I18N.locales.slice() : ["en-US"],
    localeName: (code) => (I18N && I18N.strings[code] ? I18N.strings[code]._name : code),
    setLocale: (code) => setLocale(code),
    onLocale,
    openSheet,
    openSearchBar,
    toggleSidebar,
    closeSidebar: () => closeSidebarDrawer(false),
    addStrings,
    closeSearchBar: () => closeSearchBar(false),
    bindMenu,
    release(scope) {
      if (openMenu && scope.contains(openMenu.trigger)) closeMenu(false);
      scope.querySelectorAll(".mx-tabs, .mx-segmented").forEach(bar => resizeIO?.unobserve(bar));
    },
    closeSheet,
    toast,
    selectTab,
  });

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
