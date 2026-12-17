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
        ],
        "it": [
            "Una nuova esperienza video sta per arrivare. Accedi con il tuo account Munetios per ricevere una notifica al lancio di SuperVidPlayer.",
            "Avvisami", "Notifiche attive", "Accedi per ricevere una notifica", "Salvataggio…",
            "Impossibile salvare la notifica. Riprova.", "Riceverai una notifica al lancio di SuperVidPlayer.",
        ],
        "pt-BR": [
            "Uma nova experiência de vídeo está chegando. Entre com sua conta Munetios para receber uma notificação quando o SuperVidPlayer for lançado.",
            "Quero receber um aviso", "Notificações ativadas", "Entre para receber um aviso", "Salvando…",
            "Não foi possível salvar a notificação. Tente novamente.", "Você receberá uma notificação quando o SuperVidPlayer for lançado.",
        ],
        "pt-PT": [
            "Está a chegar uma nova experiência de vídeo. Inicie sessão com a sua conta Munetios para receber uma notificação quando o SuperVidPlayer for lançado.",
            "Avisem-me", "Notificações ativas", "Inicie sessão para receber uma notificação", "A guardar…",
            "Não foi possível guardar a notificação. Tente novamente.", "Receberá uma notificação quando o SuperVidPlayer for lançado.",
        ],
        "zh-CN": [
            "全新的视频体验即将到来。登录您的 Munetios 账号，即可在 SuperVidPlayer 上线时收到通知。",
            "通知我", "已开启通知", "登录以接收通知", "正在保存…",
            "无法保存通知设置，请重试。", "SuperVidPlayer 上线时，您将收到通知。",
        ],
        "zh-TW": [
            "全新的影片體驗即將到來。登入您的 Munetios 帳戶，即可在 SuperVidPlayer 上線時收到通知。",
            "通知我", "已開啟通知", "登入以接收通知", "正在儲存…",
            "無法儲存通知設定，請再試一次。", "SuperVidPlayer 上線時，您會收到通知。",
        ],
        "ko": [
            "새로운 동영상 경험이 곧 찾아옵니다. Munetios 계정으로 로그인하여 SuperVidPlayer 출시 알림을 받으세요.",
            "알림 받기", "알림 켜짐", "로그인하여 알림 받기", "저장 중…",
            "알림 설정을 저장할 수 없습니다. 다시 시도해 주세요.", "SuperVidPlayer가 출시되면 알림을 받게 됩니다.",
        ],
        "ar": [
            "تجربة فيديو جديدة في الطريق. سجّل الدخول بحساب Munetios لتلقّي إشعار عند إطلاق SuperVidPlayer.",
            "أعلمني", "الإشعارات مفعّلة", "سجّل الدخول لتلقّي الإشعار", "جارٍ الحفظ…",
            "تعذّر حفظ طلب الإشعار. حاول مرة أخرى.", "ستتلقّى إشعارًا عند إطلاق SuperVidPlayer.",
        ],
        "hi": [
            "वीडियो देखने का नया अनुभव जल्द आ रहा है। SuperVidPlayer लॉन्च होने पर सूचना पाने के लिए अपने Munetios खाते से साइन इन करें।",
            "मुझे सूचित करें", "सूचनाएँ चालू हैं", "सूचना पाने के लिए साइन इन करें", "सेव हो रहा है…",
            "सूचना की सेटिंग सेव नहीं हो सकी। फिर से कोशिश करें।", "SuperVidPlayer लॉन्च होने पर आपको सूचना मिलेगी।",
        ],
        "co": [
            "Una nova sperienza di video hè in traccia d’arrivà. Cunnettatevi cù u vostru contu Munetios per riceve una nutificazione à u lanciu di SuperVidPlayer.",
            "Avvisatemi", "Nutificazioni attivate", "Cunnettatevi per esse avvisatu", "Arregistramentu…",
            "Ùn s’hè pussutu arregistrà a dumanda. Pruvate torna.", "Riceverete una nutificazione à u lanciu di SuperVidPlayer.",
        ],
    };
    const sharedLocales = { "es-US": "es-419", "fr-CA": "fr-FR" };
    const launchKeys = [
        "supervidplayerDescription", "supervidplayerNotifyMe", "supervidplayerNotificationsOn",
        "supervidplayerSignInToNotify", "supervidplayerSaving", "supervidplayerSaveFailed", "supervidplayerSaved",
    ];

    const expressive = window.MunetiosExpressive;
    if (!expressive) return;

    expressive.addStrings(Object.fromEntries(
        Object.entries(messages).map(([locale, [supervidplayerComingSoon, supervidplayerSignIn]]) => {
            const strings = extra[sharedLocales[locale] || locale];
            return [locale, {
                supervidplayerComingSoon,
                supervidplayerSignIn,
                ...Object.fromEntries(launchKeys.map((key, index) => [key, strings[index]])),
            }];
        }),
    ));

    function renderPageCopy() {
        document.querySelectorAll("[data-coming-i18n]").forEach(element => {
            const key = element.dataset.comingI18n;
            const text = expressive.t(key);
            if (text && text !== key) element.textContent = text;
        });
    }

    expressive.onLocale(renderPageCopy);
    renderPageCopy();
})();
