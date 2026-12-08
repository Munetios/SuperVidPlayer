(() => {
    "use strict";

    const messages = {
        "en-US": ["Coming very soon","Sign in"],
        "en-GB": ["Coming very soon","Sign in"],
        "es-419": ["Muy pronto","Acceder"],
        "es-ES": ["Muy pronto","Iniciar sesión"],
        "es-US": ["Muy pronto","Acceder"],
        "fr-FR": ["Très bientôt","Se connecter"],
        "fr-CA": ["Très bientôt","Se connecter"],
        "de": ["Kommt in Kürze","Anmelden"],
        "it": ["In arrivo a brevissimo","Accedi"],
        "pt-BR": ["Em breve","Entrar"],
        "pt-PT": ["Muito em breve","Iniciar sessão"],
        "zh-CN": ["即将推出","登录"],
        "zh-TW": ["即將推出","登入"],
        "ko": ["곧 출시됩니다","로그인"],
        "ar": ["قريبًا جدًا","تسجيل الدخول"],
        "hi": ["बहुत जल्द आ रहा है","साइन इन करें"],
        "co": ["Da quì à pocu","Cunnettà si"],
    };

    window.MunetiosExpressive.addStrings(Object.fromEntries(
        Object.entries(messages).map(([locale, [supervidplayerComingSoon, supervidplayerSignIn]]) => [
            locale, { supervidplayerComingSoon, supervidplayerSignIn },
        ]),
    ));
})();
