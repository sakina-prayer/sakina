/* سَكينة — service worker: بيخلي التطبيق يفتح من غير إنترنت + بيستقبل الإشعارات.
   قاعدة مهمة: مفيش رد فاشل بيتحفظ. قبل كده أي رد غلط (زي 429 من API) كان بيتخزن
   وبيفضل يترجع للأبد، فالحاجة اللي فشلت مرة كانت بتفضل فاشلة حتى والنت شغال. */
const CACHE = 'sakina-v75';
const SHELL = [
    './',
    'index.html',
    'app.js',
    'style.css',
    'manifest.webmanifest',
    'adhan.mp3',
    'quran.json',
    'icon-192.png',
    'icon-512.png',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'
];
/* ملفات الكود: الشبكة الأول عشان أي تعديل يوصل فورًا، والكاش بديل لو النت وقع. */
const NETWORK_FIRST = /(^|\/)(index\.html|app\.js|style\.css|push-sink\.json)$/;

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return Promise.all(SHELL.map(function (url) {
                return cache.add(url).catch(function () { /* لو ملف مش موجود، كمّل */ });
            }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            /* كاش التشخيص (sakina-diag) مابيتشالش مع كل نسخة — من غيره بنفقد
               سجل آخر إشعار وصل، وده اللي كان بيخلي الإصلاح الذاتي يشتغل بالغلط. */
            /* كاش الصوت اللي المستخدم نزّله بيتحفظ برضه — مش بنمسحه مع كل نسخة. */
            return Promise.all(keys.filter(function (key) { return key !== CACHE && key !== DIAG_CACHE && key !== 'sakina-audio-v1'; }).map(function (key) {
                return caches.delete(key);
            }));
        }).then(function () { return self.clients.claim(); }).then(function () {
            beacon({ k: 'sw-active' }, event);
        })
    );
    event.waitUntil(ensureVapidKey());
});

/* بيصلّح الاشتراك بنفسه: لو مفيش اشتراك بيعمل واحد، ولو المفتاح قديم بيجدده.
   وبيبعت حالته للصندوق عشان نعرف من غير ما نسأل حد. */
async function postBeacon(obj) {
    try {
        await fetch(await sinkUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify(Object.assign({ beacon: 1, cache: CACHE, at: Date.now() }, obj)),
        });
    } catch (e) {}
}

async function ensureVapidKey() {
    const info = { k: 'sw-state' };
    try {
        const pm = self.registration.pushManager;
        let sub = await pm.getSubscription();
        info.has = !!sub;
        if (sub) {
            const key = sub.options ? sub.options.applicationServerKey : null;
            /* لو المفتاح مش مقروء، منفترضش إنه غلط: إلغاء اشتراك شغال أسوأ بكتير
               من سيبان اشتراك مشكوك فيه (الأخير بيبان كـ403 وقت الإرسال). */
            let same = true;
            if (key && key.byteLength) {
                const a = new Uint8Array(key);
                const b = vapidBytes(VAPID_PUBLIC);
                same = a.length === b.length;
                if (same) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) { same = false; break; } } }
            }
            info.same = same;
            if (!same) { try { await sub.unsubscribe(); } catch (e) {} sub = null; }
        }
        if (!sub) {
            sub = await pm.subscribe({ userVisibleOnly: true, applicationServerKey: vapidBytes(VAPID_PUBLIC) });
            info.subscribed = true;
        }
        if (!sub) { info.err = 'no_subscription_after'; return await postBeacon(info); }
        const json = typeof sub.toJSON === 'function' ? sub.toJSON() : sub;
        const tail = String(json.endpoint || '').slice(-10);
        info.epTail = tail;
        await postBeacon(Object.assign({
            subscription: json,
            lat: 26.52383,
            lng: 31.73772,
            city: 'بلصفورة، سوهاج',
            tz: 'Africa/Cairo',
            prayers: {},
            device: 'sw-' + tail,
            uid: '',
            v: 1,
            savedAt: Date.now(),
        }, info));
    } catch (err) {
        info.err = String(err).slice(0, 140);
        await postBeacon(info);
    }
}

/* الحفظ لازم يكون مربوط بعمر الـevent، وإلا الـservice worker بيتقفل قبل ما
   الكتابة تخلص والكاش يفضل نسخة قديمة (ده اللي كان بيحصل مع app.js). */
function remember(request, response, event) {
    if (!response || !response.ok) return;
    const copy = response.clone();
    const write = caches.open(CACHE).then(function (cache) { return cache.put(request, copy); }).catch(function () {});
    if (event && typeof event.waitUntil === 'function') {
        try { event.waitUntil(write); } catch (e) {}
    }
}


/* الشبكة الأول، بس من غير ما نعلّق التطبيق: لو الشبكة اتأخرت أكتر من ٢.٥ ثانية
   بنفتح من المحفوظ فورًا، والتحديث بيكمل في الخلفية للمرة الجاية. */
function networkFirst(request, event) {
    return new Promise(function (resolve) {
        let settled = false;
        const done = function (response) {
            if (settled) return;
            settled = true;
            resolve(response);
        };
        const timer = setTimeout(function () {
            caches.match(request).then(function (cached) {
                if (cached) return done(cached);
                if (request.mode === 'navigate') {
                    return caches.match('index.html').then(function (page) {
                        if (page) done(page);
                    });
                }
            });
        }, 2500);
        fetch(request, { cache: 'no-cache' }).then(function (response) {
            clearTimeout(timer);
            remember(request, response, event);
            done(response);
        }).catch(function () {
            clearTimeout(timer);
            caches.match(request).then(function (cached) {
                if (cached) return done(cached);
                if (request.mode === 'navigate') {
                    return caches.match('index.html').then(function (page) {
                        done(page || Response.error());
                    });
                }
                done(Response.error());
            });
        });
    });
}

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);

    /* حاجات برة الموقع (صوت التلاوة، سكريبتات فايربيز): المحفوظ لو موجود، وإلا الشبكة.
       مش بنحفظ أي حاجة هنا، عشان أي رد فاشل ما يقفلش الصوت أو السكريبت للأبد. */
    if (url.origin !== self.location.origin) {
        event.respondWith(
            caches.match(event.request).then(function (cached) {
                return cached || fetch(event.request);
            })
        );
        return;
    }

    /* التنقل نفسه (فتح الصفحة) لازم يكون شبكة الأول كمان، وإلا الرد القديم بيتخزن
       ويقعد يطلع مكان الجديد لحد ما المتصفح يفرّغ الكاش بنفسه. */
    if (event.request.mode === 'navigate' || NETWORK_FIRST.test(url.pathname)) {
        event.respondWith(networkFirst(event.request, event));
        return;
    }

    event.respondWith(
        caches.match(event.request).then(function (cached) {
            const fresh = fetch(event.request).then(function (response) {
                remember(event.request, response, event);
                return response;
            }).catch(function () {
                return cached || Response.error();
            });
            return cached || fresh;
        })
    );
});

/* سجل تشخيص محلي: التطبيق بيقراه عشان نعرف الإشعار وصل للـSW ولا لأ حتى لو
   الشبكة ممنوعة على السجل الخارجي. */
const DIAG_CACHE = 'sakina-diag';
function diag(rec, event) {
    try {
        const write = caches.open(DIAG_CACHE).then(function (cache) {
            return cache.put('/__diag/' + rec.k, new Response(JSON.stringify(rec), {
                headers: { 'Content-Type': 'application/json' },
            }));
        }).catch(function () {});
        if (event && typeof event.waitUntil === 'function') { try { event.waitUntil(write); } catch (e) {} }
    } catch (e) {}
}

/* منارة تشخيص: بتبعت سطر صغير للسجل عشان نعرف الإشعار وصل للـSW ولا لأ. */
/* الصندوق الافتراضي. العنوان الحقيقي بيتقرا من push-sink.json وقت الحاجة
   عشان نقدر نغيّره من غير ما ننشر نسخة جديدة من الـservice worker. */
const BEACON = 'https://ntfy.sh/skina-push-643aa5f597f6';
/* صندوق احتياطي على سيرفر تاني: لو الأول اترفض من شبكة الجهاز، التاني بيمشي.
   المرسل بيقرا الاتنين. */
const BEACON_2 = 'https://ntfy.envs.net/skina-push-643aa5f597f6';
let SINK = '';
async function sinkUrl() {
    if (SINK) return SINK;
    try {
        const r = await fetch('./push-sink.json', { cache: 'no-store' });
        if (r.ok) {
            const j = await r.json();
            if (j && typeof j.sink === 'string' && /^https:\/\//.test(j.sink)) { SINK = j.sink; return SINK; }
        }
    } catch (e) {}
    SINK = BEACON;
    return SINK;
}
function beacon(rec, event) {
    try {
        const payload = JSON.stringify(Object.assign({ beacon: 1, cache: CACHE, at: Date.now() }, rec));
        const send = function (url) {
            return fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                body: payload,
                keepalive: true,
            }).catch(function () {});
        };
        const post = sinkUrl().then(function (url) {
            const jobs = [send(url)];
            if (url !== BEACON_2) jobs.push(send(BEACON_2));
            return Promise.all(jobs);
        }).catch(function () {});
        if (event && typeof event.waitUntil === 'function') { try { event.waitUntil(post); } catch (e) {} }
    } catch (e) {}
}

/* إشعارات: دي بتشتغل لما السيرفر يبعت push (محتاج VAPID + سيرفر).
   وكمان بنستخدمها لإشعارات التطبيق وهو فاتح. */
self.addEventListener('push', function (event) {
    let data = { title: 'سَكينة', body: 'وقت الذكر' };
    let parseError = '';
    let rawLen = 0;
    try {
        if (event.data) {
            /* text() بيقفل الـdata، فلو نادينا json() بعده بيرمي — وده كان بيخلي
               كل إشعار يطلع بالعنوان الافتراضي من غير اسم الصلاة ولا زرارَي «صليت/بعدين». */
            const raw = event.data.text() || '';
            rawLen = raw.length;
            data = JSON.parse(raw);
        }
    } catch (e) { parseError = String(e).slice(0, 120); }
    beacon({ k: 'push', hasData: !!event.data, rawLen: rawLen, parseError: parseError,
             title: String(data && data.title || ''), body: String(data && data.body || '') }, event);
    diag({ k: 'push', at: Date.now(), title: String(data && data.title || ''), rawLen: rawLen, parseError: parseError }, event);
    /* لو الرسالة قعدت في الطابور أكتر من صلاحيتها (جهاز نايم/بطارية) منعرضهاش:
       أذان قديم مش مفيد. بنسجلها كـstale عشان نعرف إنها وصلت متأخرة. */
    const ageSec = data.sentAt ? Math.round((Date.now() - data.sentAt) / 1000) : 0;
    if (data.sentAt && data.maxAge && ageSec > data.maxAge) {
        beacon({ k: 'stale', title: String(data.title || ''), age: ageSec }, event);
        diag({ k: 'stale', at: Date.now(), title: String(data.title || ''), age: ageSec }, event);
        return;
    }
    /* إشعار الأذان لازم يبان مختلف: عنوانه اسم الصلاة، وفيه زرارين.
       tag ثابت لكل صلاة عشان إشعار النهاردة يستبدل اللي قبله ما يتراكمش. */
    const options = {
        body: data.body || '',
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        lang: 'ar',
        dir: 'rtl',
        tag: data.tag || 'qatra',
        renotify: true,
        requireInteraction: true,
        vibrate: data.prayer ? [220, 90, 220, 90, 320] : [200, 100, 200],
        data: { url: data.url || './', prayer: data.prayer || '' },
    };
    if (data.prayer) {
        options.actions = [
            { action: 'prayed', title: 'صليت' },
            { action: 'later', title: 'بعدين' },
        ];
    }
    try {
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
            list.forEach(function (c) { try { c.postMessage({ type: 'push-arrived', title: String(data.title || '') }); } catch (e) {} });
        });
    } catch (e) {}
    event.waitUntil(
        self.registration.showNotification(data.title || 'سَكينة', options).then(function () {
            beacon({ k: 'shown', title: String(data.title || ''), tag: String(options.tag) }, event);
            diag({ k: 'shown', at: Date.now(), title: String(data.title || '') }, event);
        }).catch(function (err) {
            beacon({ k: 'showError', msg: String(err).slice(0, 160) }, event);
            diag({ k: 'showError', at: Date.now(), msg: String(err).slice(0, 160) }, event);
        })
    );
});

/* لو المتصفح جدّد الاشتراك لوحده */
/* الإشعارات مفعّلة دايمًا: لو المتصفح جدّد الاشتراك لوحده، بنعمل واحد جديد
   ونبعته للسجل عشان ما نقعدش من غير اشتراك. المدينة ثابتة على بلصفورة. */
const VAPID_PUBLIC = 'BD4gsRPBbPZwlLG3-m7oCqjpiF3ryZgV2ZLsTDpvvDdNZ4a-rCoQxDpuS15YqhFBSq1e74M49FbUon42zXXVb4o';

function vapidBytes(base64) {
    const padded = String(base64).replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (String(base64).length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

/* دوران الاشتراك: بيتطلب من الصفحة (لما يبان إن الـSW عمره ما استقبل إشعار).
   الـSW هو الوحيد اللي بيلمس الاشتراك، عشان مايحصلش سباق بينه وبين الصفحة. */
async function rotatePush() {
    try {
        const cache = await caches.open(DIAG_CACHE);
        const prev = await cache.match('/__diag/rotateAt');
        let lastAt = 0;
        if (prev) { try { lastAt = (await prev.json()).at || 0; } catch (e) {} }
        if (Date.now() - lastAt < 20 * 60 * 1000) return;
        try {
            await cache.put('/__diag/rotateAt', new Response(JSON.stringify({ at: Date.now() }), { headers: { 'Content-Type': 'application/json' } }));
        } catch (e) {}
        const pm = self.registration.pushManager;
        const old = await pm.getSubscription();
        if (old) {
            try {
                const j = old.toJSON();
                await postBeacon({ subscription: j, device: 'sw-' + String(j.endpoint || '').slice(-10), v: 1, savedAt: Date.now(), note: 'old-before-rotate' });
            } catch (e) {}
            try { await old.unsubscribe(); } catch (e) {}
        }
        let sub = null;
        for (let i = 0; i < 5 && !sub; i++) {
            try { sub = await pm.subscribe({ userVisibleOnly: true, applicationServerKey: vapidBytes(VAPID_PUBLIC) }); } catch (e) { sub = null; }
            if (!sub) { await new Promise(function (r) { setTimeout(r, 1500); }); }
        }
        if (!sub) { await postBeacon({ k: 'rotateFailed' }); return; }
        const json = typeof sub.toJSON === 'function' ? sub.toJSON() : sub;
        await postBeacon({ subscription: json, device: 'sw-' + String(json.endpoint || '').slice(-10), v: 1, savedAt: Date.now(), healed: true, k: 'rotated' });
    } catch (e) {
        try { await postBeacon({ k: 'rotateError', msg: String(e).slice(0, 80) }); } catch (e2) {}
    }
}

self.addEventListener('message', function (event) {
    try {
        const d = event.data || {};
        if (d && d.type === 'rotate-push') {
            event.waitUntil(rotatePush());
        }
    } catch (e) {}
});

self.addEventListener('pushsubscriptionchange', function (event) {
    beacon({ k: 'subchange' });
    event.waitUntil(
        self.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: vapidBytes(VAPID_PUBLIC),
        }).then(function (subscription) {
            const json = typeof subscription.toJSON === 'function' ? subscription.toJSON() : subscription;
            const body = {
                subscription: json,
                lat: 26.52383,
                lng: 31.73772,
                city: 'بلصفورة، سوهاج',
                tz: 'Africa/Cairo',
                prayers: {},
                device: 'sw-' + String(json.endpoint || '').slice(-10),
                uid: '',
                v: 1,
                savedAt: Date.now(),
            };
            beacon({ k: 'resubscribed' });
            return fetch(BEACON, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                body: JSON.stringify(body),
            });
        }).catch(function (err) {
            beacon({ k: 'resubError', msg: String(err).slice(0, 120) });
        })
    );
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    const data = event.notification.data || {};
    const prayer = data.prayer || '';
    let target = data.url || './';
    if (event.action === 'prayed' && prayer) target = './?prayed=' + encodeURIComponent(prayer);
    else if (event.action === 'later' && prayer) target = './?later=' + encodeURIComponent(prayer);
    const message = (event.action === 'prayed' || event.action === 'later') && prayer
        ? { type: event.action, prayer: prayer }
        : null;
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
            for (let i = 0; i < list.length; i++) {
                const client = list[i];
                if (message && client.postMessage) {
                    try { client.postMessage(message); } catch (e) {}
                }
                if ('focus' in client) return client.focus();
            }
            return self.clients.openWindow(target);
        })
    );
});
