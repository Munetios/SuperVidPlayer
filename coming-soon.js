(() => {
    "use strict";

    const origin = "https://accounts.munetios.com";
    const returnPath = "/supervidplayer-return";
    const state = { ready: false, account: null, accounts: [] };
    const listeners = new Set();
    const requests = new Map();
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.title = "Munetios Accounts";
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
    frame.src = origin + "/account/supervidplayer-connect";

    function signInHref(add) {
        const url = new URL("/signin/", origin);
        url.searchParams.set("continue", returnPath);
        if (add) url.searchParams.set("add", "1");
        return url.href;
    }

    function publish(session) {
        if (state.ready && JSON.stringify(session) === JSON.stringify({ account: state.account, accounts: state.accounts })) return;
        Object.assign(state, session, { ready: true });
        for (const listener of listeners) listener();
    }

    window.addEventListener("message", event => {
        if (event.origin !== origin || event.source !== frame.contentWindow) return;
        const { id, session, error } = event.data || {};
        const request = requests.get(id);
        if (!request) return;
        clearTimeout(request.timer);
        requests.delete(id);
        if (session || event.data?.notification) request.resolve(session || event.data.notification);
        else request.reject(Object.assign(new Error("Munetios Accounts request failed"), { code: error }));
    });

    function request(action, accountId) {
        return new Promise((resolve, reject) => {
            const id = crypto.randomUUID();
            const timer = setTimeout(() => {
                requests.delete(id);
                reject(new Error("Munetios Accounts request timed out"));
            }, 10000);
            requests.set(id, { timer, resolve, reject });
            frame.contentWindow.postMessage({ id, action, accountId }, origin);
        });
    }


    let loaded = false;
    let notifyBusy = false;
    let notifyAccount = null;
    let notifyEnabled = false;
    let notifyRevision = 0;
    let notifyChecking = false;
    const notifyButton = document.getElementById("coming-notify");
    const notifyLabel = notifyButton.querySelector("span");
    notifyLabel.removeAttribute("data-mx-i18n");
    const requestIsReady = () => loaded && state.ready;
    const notifyStatus = document.getElementById("coming-notify-status");
    const notifyIcon = notifyButton.querySelector("icon");
    const fallbackStrings = {
        supervidplayerNotifyMe: "Notify me",
        supervidplayerNotificationsOn: "Notifications on",
        supervidplayerSaving: "Saving…",
        supervidplayerSaveFailed: "Couldn't save your notification. Try again.",
        supervidplayerSaved: "You'll be notified when SuperVidPlayer launches."
    };
    let statusKey;
    function translate(key) {
        const text = window.MunetiosExpressive?.t?.(key);
        return text && text !== key ? text : fallbackStrings[key];
    }

    function setNotifyStatus(key) {
        statusKey = key;
        notifyStatus.textContent = key ? translate(key) : "";
    }

    function renderNotify() {
        notifyButton.disabled = !requestIsReady() || notifyBusy || notifyChecking;
        const key = notifyBusy ? "supervidplayerSaving" : notifyEnabled && state.account ? "supervidplayerNotificationsOn" : "supervidplayerNotifyMe";
        notifyLabel.textContent = translate(key);
        notifyIcon.setAttribute("name", notifyEnabled && state.account ? "bell-ring" : "bell");
        notifyButton.setAttribute("aria-pressed", String(Boolean(notifyEnabled && state.account)));
    }

    async function refreshNotify() {
        const accountId = state.account?.id ? String(state.account.id) : null;
        const current = ++notifyRevision;
        notifyAccount = accountId;
        notifyEnabled = false;
        notifyChecking = Boolean(accountId);
        setNotifyStatus();
        renderNotify();
        if (!accountId || !loaded) { notifyChecking = false; renderNotify(); return; }
        try {
            const data = await request("notify-status");
            if (current !== notifyRevision || String(state.account?.id) !== accountId) return;
            notifyEnabled = data.enabled === true;
        } catch {
            if (current !== notifyRevision) return;
            setNotifyStatus("supervidplayerSaveFailed");
        }
        if (current === notifyRevision) {
            notifyChecking = false;
            renderNotify();
        }
    }

    notifyButton.addEventListener("click", async () => {
        if (notifyBusy || !loaded) return;
        if (!state.account) {
            location.href = signInHref(false);
            return;
        }
        if (notifyEnabled) {
            setNotifyStatus("supervidplayerSaved");
            return;
        }
        const accountId = String(state.account.id);
        const current = ++notifyRevision;
        notifyBusy = true;
        setNotifyStatus();
        renderNotify();
        try {
            const data = await request("notify-enable");
            if (current === notifyRevision && String(state.account?.id) === accountId) {
                notifyEnabled = data.enabled === true;
                setNotifyStatus(notifyEnabled ? "supervidplayerSaved" : "supervidplayerSaveFailed");
            }
        } catch {
            if (current === notifyRevision) notifyStatus.textContent = translate("supervidplayerSaveFailed");
        } finally {
            notifyBusy = false;
            renderNotify();
        }
    });

    window.MunetiosExpressive?.onLocale?.(() => {
        renderNotify();
        setNotifyStatus(statusKey);
    });
    listeners.add(() => {
        const current = state.account?.id ? String(state.account.id) : null;
        if (current !== notifyAccount) void refreshNotify();
        else renderNotify();
    });

    let refreshing = false;
    let mutating = false;
    let revision = 0;

    async function refresh() {
        if (!loaded || refreshing || mutating) return;
        refreshing = true;
        const current = revision;
        try {
            const session = await request("session");
            if (revision === current) publish(session);
        } catch {
            if (!state.ready) publish({ account: null, accounts: [] });
        } finally {
            refreshing = false;
        }
    }

    async function mutate(action, accountId) {
        if (mutating) return;
        mutating = true;
        revision += 1;
        try {
            publish(await request(action, String(accountId)));
        } finally {
            mutating = false;
        }
    }

    const strings = window.MunetiosAccountStrings;
    window.MunetiosAccount = {
        state,
        t(key) {
            const locale = strings.resolveLocale(window.MunetiosExpressive.locale);
            return strings.catalog[locale][key] ?? strings.catalog.en[key] ?? key;
        },
        on(listener) { listeners.add(listener); },
        displayEmail(account) { return account.email; },
        settings: { get(key) { return key === "showPictures"; } },
        menuOptions: {
            identityOnly: true,
            signInHref,
            settingsHref: origin + "/account/?from=" + encodeURIComponent(returnPath),
        },
        switchAccount(accountId) { return mutate("switch", accountId); },
        signOut() { return mutate("signout", state.account.id); },
    };

    frame.addEventListener("load", () => {
        loaded = true;
        renderNotify();
        void refresh();
    });
    document.body.append(frame);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") void refresh();
    });
})();
