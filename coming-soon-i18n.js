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

    const extra = {
    "en-US": [
        "A new video experience is on the way. SuperVidPlayer is preparing to welcome you. Sign in with your Munetios account to be notified when it launches.",
        "Notify me",
        "Notifications on",
        "Sign in to get notified",
        "Saving…",
        "Couldn't save your notification. Try again.",
        "You'll be notified when SuperVidPlayer launches."
    ],
    "en-GB": [
        "A new video experience is on the way. SuperVidPlayer is preparing to welcome you. Sign in with your Munetios account to be notified when it launches.",
        "Notify me",
        "Notifications on",
        "Sign in to get notified",
        "Saving…",
        "Couldn't save your notification. Try again.",
        "You'll be notified when SuperVidPlayer launches."
    ],
    "es-419": [
        "Una nueva experiencia de video está en camino. SuperVidPlayer se prepara para darte la bienvenida. Inicia sesión con tu cuenta Munetios para recibir un aviso cuando se lance.",
        "Notifícame",
        "Notificaciones activadas",
        "Inicia sesión para recibir avisos",
        "Guardando…",
        "No se pudo guardar la notificación. Inténtalo de nuevo.",
        "Recibirás un aviso cuando se lance SuperVidPlayer."
    ],
    "es-ES": [
        "Una nueva experiencia de vídeo está en camino. SuperVidPlayer se prepara para darte la bienvenida. Inicia sesión con tu cuenta Munetios para recibir un aviso cuando se lance.",
        "Avisarme",
        "Notificaciones activadas",
        "Inicia sesión para recibir avisos",
        "Guardando…",
        "No se pudo guardar la notificación. Inténtalo de nuevo.",
        "Recibirás un aviso cuando se lance SuperVidPlayer."
    ],
    "de": [
        "Ein neues Videoerlebnis kommt bald. SuperVidPlayer bereitet sich auf den Start vor. Melde dich mit deinem Munetios-Konto an, um zum Start benachrichtigt zu werden.",
        "Benachrichtige mich",
        "Benachrichtigungen aktiviert",
        "Anmelden, um benachrichtigt zu werden",
        "Wird gespeichert…",
        "Benachrichtigung konnte nicht gespeichert werden. Versuche es erneut.",
        "Du wirst benachrichtigt, sobald SuperVidPlayer startet."
    ],
    "fr-FR": [
        "Une nouvelle expérience vidéo arrive. SuperVidPlayer se prépare à vous accueillir. Connectez-vous avec votre compte Munetios pour recevoir une notification lors du lancement.",
        "M'avertir",
        "Notifications activées",
        "Connectez-vous pour être averti",
        "Enregistrement…",
        "Impossible d'enregistrer la notification. Réessayez.",
        "Vous serez averti lors du lancement de SuperVidPlayer."
    ]
};

    window.MunetiosExpressive.addStrings(Object.fromEntries(
        Object.entries(messages).map(([locale, [supervidplayerComingSoon, supervidplayerSignIn]]) => [
            locale, { supervidplayerComingSoon, supervidplayerSignIn, ...Object.fromEntries(['supervidplayerDescription','supervidplayerNotifyMe','supervidplayerNotificationsOn','supervidplayerSignInToNotify','supervidplayerSaving','supervidplayerSaveFailed','supervidplayerSaved'].map((key, index) => [key, (extra[locale] || extra['en-US'])[index]])) },
        ]),
    ));
})();
