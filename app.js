/* ══════════════════════════════════════════════════════════════════════
   سَكينة — نسخة ثابتة (static) ترفعها على GitHub Pages.
   ملف واحد فيه كل حاجة: البيانات، حساب المواقيت، التخزين، والواجهة.
   مفيش build ولا مكتبات — عربي RTL وموبايل أولًا.
   ══════════════════════════════════════════════════════════════════════ */

/* ---------- ١) الإعدادات: غيّر من هنا بس ---------- */
const APP_NAME = 'سَكينة';
/* تاب المالك/الأدمن: بيظهر بس لصاحب التطبيق.
   الرقم مش مكتوب هنا بشكل صريح — محفوظ كبصمة SHA-256 للرقم بعد توحيد شكله. */
/* الإدارة مقتصرة على حسابات فايربيز بتاعة صاحب التطبيق.
   الـuid جاي من التوكن الموقّع من فايربيز (مش من التخزين المحلي).
   فايربيز بيدي uid مختلف لكل أصل (origin)، عشان كده فيه أكتر من واحد:
   الأول هو جهاز صاحب المشروع الحالي، والتاني من أصل الموقع القديم. */
const ADMIN_UIDS = ['G4KZh2w07YUO3zhhLwB1bpjjXkA3', 'JTWKeKw2gBYW3PDmmy9PPW1D2kH2'];
const ADMIN_UID = ADMIN_UIDS[0];
function isAdminUid(value) {
    return !!value && ADMIN_UIDS.indexOf(value) !== -1;
}

const CITIES = [
    { id: 'balsfoura', name: 'بلصفورة، سوهاج', lat: 26.52383, lng: 31.73772 },
    { id: 'sohag', name: 'سوهاج', lat: 26.5591, lng: 31.6957 },
    { id: 'tanta', name: 'طنطا', lat: 30.7885, lng: 31.0019 },
    { id: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
    { id: 'alex', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
    { id: 'mansoura', name: 'المنصورة', lat: 31.0409, lng: 31.3785 },
    { id: 'zagazig', name: 'الزقازيق', lat: 30.5877, lng: 31.502 },
    { id: 'asyut', name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
];
const DEFAULT_CITY = 'balsfoura';

/* إشعارات الخلفية (Web Push): رابط سيرفر الإشعارات + المفتاح العام.
   المفتاح ده عام ومش سر — المفتاح الخاص بيبقى في السيرفر بس. */
const PUSH_VAPID = 'BD4gsRPBbPZwlLG3-m7oCqjpiF3ryZgV2ZLsTDpvvDdNZ4a-rCoQxDpuS15YqhFBSq1e74M49FbUon42zXXVb4o';
/* سجل الاشتراكات: الجهاز بيبعت اشتراكه على صندوق بريد صغير، والمرسل بيقراه
   من غير حساب ولا توكن. العنوان بيتقرا من push-sink.json عشان يتغيّر من غير نشر. */
const PUSH_SINK_FALLBACK = 'https://ntfy.sh/skina-push-643aa5f597f6';
const PUSH_DEVICE_KEY = 'qatra.device';
let pushSinkUrl = '';

function pushSink() {
    return pushSinkUrl || PUSH_SINK_FALLBACK;
}

async function loadPushSink() {
    try {
        const res = await fetch('./push-sink.json', { cache: 'no-store' });
        if (!res.ok) return;
        const cfg = await res.json();
        if (cfg && typeof cfg.sink === 'string' && /^https:\/\//.test(cfg.sink)) pushSinkUrl = cfg.sink;
    } catch (e) {}
}

const TASBIH = [
    { value: 'subhan', label: 'سبحان الله' },
    { value: 'hamd', label: 'الحمد لله' },
    { value: 'akbar', label: 'الله أكبر' },
    { value: 'tahlil', label: 'لا إله إلا الله' },
    { value: 'istighfar', label: 'أستغفر الله' },
    { value: 'hawla', label: 'لا حول ولا قوة إلا بالله' },
    { value: 'bihamdih', label: 'سبحان الله وبحمده' },
    { value: 'baqiyat', label: 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر' },
    { value: 'salawat', label: 'اللهم صلِّ على محمد' },
    { value: 'tawhid', label: 'لا إله إلا الله وحده لا شريك له' },
    { value: 'tawakkul', label: 'حسبي الله ونعم الوكيل' },
    { value: 'ghufran', label: 'اللهم اغفر لي وارحمني' },
];

const MORNING = [
    { id: 'm1', text: 'أصبحنا وأصبح الملك لله، والحمد لله', target: 1 },
    { id: 'm2', text: 'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور', target: 1 },
    { id: 'm3', text: 'سبحان الله وبحمده', target: 100 },
    { id: 'm4', text: 'أستغفر الله وأتوب إليه', target: 100 },
];
const EVENING = [
    { id: 'e1', text: 'أمسينا وأمسى الملك لله، والحمد لله', target: 1 },
    { id: 'e2', text: 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير', target: 1 },
    { id: 'e3', text: 'سبحان الله وبحمده', target: 100 },
    { id: 'e4', text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', target: 10 },
];
const SLEEP = [
    { id: 'n1', text: 'باسمك اللهم أموت وأحيا', target: 1 },
    { id: 'n2', text: 'اللهم قني عذابك يوم تبعث عبادك', target: 3 },
    { id: 'n3', text: 'سبحان الله والحمد لله والله أكبر', target: 33 },
];
const WAKE = [
    { id: 'w1', text: 'الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور', target: 1 },
    { id: 'w2', text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', target: 1 },
    { id: 'w3', text: 'أستغفر الله وأتوب إليه', target: 10 },
];
const POST_PRAYER = [
    { id: 'pp1', text: 'سبحان الله', target: 33 },
    { id: 'pp2', text: 'الحمد لله', target: 33 },
    { id: 'pp3', text: 'الله أكبر', target: 34 },
];
const SALAH_SEQ = [
    { id: 'ps1', text: 'أَسْتَغْفِرُ اللهَ', times: 3, ref: 'رواه مسلم 591' },
    { id: 'ps2', text: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', times: 1, ref: 'رواه مسلم 591' },
    { id: 'pp1', text: 'سُبْحَانَ اللهِ', times: 33, ref: 'رواه البخاري 843' },
    { id: 'pp2', text: 'الْحَمْدُ لِلَّهِ', times: 33, ref: 'رواه البخاري 843' },
    { id: 'pp3', text: 'اللهُ أَكْبَرُ', times: 34, ref: 'رواه البخاري 843' },
    { id: 'ps4', text: 'آيَةُ الْكُرْسِيّ', times: 1, ref: 'سورة البقرة 255 — تُقرأ بعد كل صلاة مكتوبة', verse: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ' },
    { id: 'ps3', text: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', times: 1, ref: 'رواه مسلم 597' },
];
const TASHAHHUD = [
    { id: 't1', text: 'اللهم صل على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد', target: 1 },
    { id: 't2', text: 'اللهم إني أعوذ بك من عذاب القبر، ومن عذاب جهنم، ومن فتنة المحيا والممات، ومن فتنة المسيح الدجال', target: 1 },
    { id: 't3', text: 'اللهم إني ظلمت نفسي ظلما كثيرا، ولا يغفر الذنوب إلا أنت، فاغفر لي مغفرة من عندك وارحمني', target: 1 },
];
const ISTIFTAH = [
    { id: 'i1', text: 'سبحانك اللهم وبحمدك، وتبارك اسمك، وتعالى جدك، ولا إله غيرك', target: 1 },
    { id: 'i2', text: 'اللهم باعد بيني وبين خطاياي كما باعدت بين المشرق والمغرب', target: 1 },
];
const RUKU = [
    { id: 'r1', text: 'سبحان ربي العظيم', target: 3 },
    { id: 'r2', text: 'سبحانك اللهم ربنا وبحمدك، اللهم اغفر لي', target: 3 },
];
const SUJUD = [
    { id: 's1', text: 'سبحان ربي الأعلى', target: 3 },
    { id: 's2', text: 'اللهم اغفر لي ذنبي كله، دقه وجله، وأوله وآخره، وعلانيته وسره', target: 1 },
];
const ADHKAR_SETS = {
    wake: { label: 'أذكار الاستيقاظ', icon: 'sunrise', items: WAKE },
    morning: { label: 'أذكار الصباح', icon: 'sun', items: MORNING },
    evening: { label: 'أذكار المساء', icon: 'moon', items: EVENING },
    sleep: { label: 'أذكار قبل النوم', icon: 'bed', items: SLEEP },
    post: { label: 'أذكار بعد الصلاة', icon: 'mosque', items: POST_PRAYER },
    tashahhud: { label: 'أذكار بعد التشهد', icon: 'hands', items: TASHAHHUD },
    istiftah: { label: 'دعاء الاستفتاح', icon: 'book', items: ISTIFTAH },
    ruku: { label: 'الدعاء عند الركوع', icon: 'bow', items: RUKU },
    sujud: { label: 'الدعاء عند السجود', icon: 'sujud', items: SUJUD },
};

const VERSES = [
    { text: 'فإن مع العسر يسرا', source: 'الشرح 5' },
    { text: 'واذكر ربك إذا نسيت', source: 'الكهف 24' },
    { text: 'إن الله مع الصابرين', source: 'البقرة 153' },
    { text: 'ومن يتوكل على الله فهو حسبه', source: 'الطلاق 3' },
    { text: 'ألا بذكر الله تطمئن القلوب', source: 'الرعد 28' },
    { text: 'فاذكروني أذكركم', source: 'البقرة 152' },
    { text: 'وهو معكم أين ما كنتم', source: 'الحديد 4' },
];
const HADITHS = [
    { text: 'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى', source: 'متفق عليه' },
    { text: 'الدين النصيحة', source: 'رواه مسلم' },
    { text: 'من كان يؤمن بالله واليوم الآخر فليقل خيرا أو ليصمت', source: 'متفق عليه' },
    { text: 'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه', source: 'متفق عليه' },
    { text: 'الطهور شطر الإيمان', source: 'رواه مسلم' },
    { text: 'اتق الله حيثما كنت، وأتبع السيئة الحسنة تمحها، وخالق الناس بخلق حسن', source: 'رواه الترمذي' },
];

/* ---------- ٣ب) نصائح دينية: آيات وأحاديث بنصها ومصدرها ---------- */
const TIPS = [
    { kind: 'ayah', text: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', ref: 'البقرة 152' },
    { kind: 'ayah', text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', ref: 'الرعد 28' },
    { kind: 'ayah', text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا', ref: 'الشرح 5' },
    { kind: 'ayah', text: 'وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنْتُمُ الْأَعْلَوْنَ إِنْ كُنْتُمْ مُؤْمِنِينَ', ref: 'آل عمران 139' },
    { kind: 'ayah', text: 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنْكَرِ', ref: 'العنكبوت 45' },
    { kind: 'ayah', text: 'وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', ref: 'الطلاق 3' },
    { kind: 'ayah', text: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', ref: 'البقرة 286' },
    { kind: 'ayah', text: 'لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ref: 'إبراهيم 7' },
    { kind: 'ayah', text: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', ref: 'البقرة 153' },
    { kind: 'hadith', text: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', ref: 'متفق عليه — البخاري 1، مسلم 1907' },
    { kind: 'hadith', text: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلاَّ عِزًّا', ref: 'رواه مسلم 2588' },
    { kind: 'hadith', text: 'وَمَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُت', ref: 'متفق عليه — البخاري 6018، مسلم 47' },
    { kind: 'hadith', text: 'وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَة', ref: 'متفق عليه — البخاري 2989، مسلم 1009' },
    { kind: 'hadith', text: 'الدِّينُ النَّصِيحَة', ref: 'رواه مسلم 55' },
    { kind: 'naseeha', text: 'خد عادة واحدة صغيرة والتزمها كل يوم، أحسن من خطة كبيرة بتوقف بعد أسبوع.', ref: 'نصيحة — مش حديث' },
    { kind: 'naseeha', text: 'لو فاتك وردك، ارجع له في نفس اليوم بأقل حاجة تقدر عليها، ومتسيبهوش لبكرة.', ref: 'نصيحة — مش حديث' },
    { kind: 'naseeha', text: 'قبل ما تبدأ أي عمل، جدّد النية لله. النية بتغيّر قيمة العمل كله.', ref: 'نصيحة — مش حديث' }
];

const SEASONS = {
    rajab: { id: 'rajab', name: 'رجب', theme: 'الزرع', line: 'رجب موسم الزرع: كل ذكر بذرة، والإناء بيشربها.', wird: { id: 's-rajab', text: 'أستغفر الله وأتوب إليه', target: 100 } },
    shaban: { id: 'shaban', name: 'شعبان', theme: 'السقي', line: 'شعبان موسم السقي: الإناء بيتملي شوية كل يوم.', wird: { id: 's-shaban', text: 'لا إله إلا الله', target: 100 } },
    ramadan: { id: 'ramadan', name: 'رمضان', theme: 'الحصاد', line: 'رمضان موسم الحصاد: الختمة والتراويح.', wird: { id: 's-ramadan', text: 'سبحان الله وبحمده', target: 100 } },
};
const OFF_SEASON = { id: 'off', name: 'بين المواسم', theme: '', line: 'رجب الزرع، شعبان السقي، رمضان الحصاد. كل موسم ليه واجهته وورده.' };

const STAGES = [
    { at: 0, name: 'الإناء فاضي' },
    { at: 10, name: 'قطرة' },
    { at: 50, name: 'بلل' },
    { at: 150, name: 'ربع الإناء' },
    { at: 400, name: 'نص الإناء' },
    { at: 1000, name: 'إناء مليان' },
];

/* ---------- ٢) حساب مواقيت الصلاة (بدون إنترنت وبدون API) ---------- */
/* طريقة الهيئة المصرية العامة للمساحة: الفجر 19.5°، العشاء 17.5°. */
const PRAYERS = [
    { key: 'fajr', name: 'الفجر', short: 'ف' },
    { key: 'sunrise', name: 'الشروق', short: 'ش' },
    { key: 'dhuhr', name: 'الظهر', short: 'ظ' },
    { key: 'asr', name: 'العصر', short: 'ع' },
    { key: 'maghrib', name: 'المغرب', short: 'م' },
    { key: 'isha', name: 'العشاء', short: 'ش' },
];
const PRAYER_ONLY = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const D2R = Math.PI / 180;

const fix = (v, base) => v - base * Math.floor(v / base);

function julian(year, month, day) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd) {
    const d = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * d, 360);
    const q = fix(280.459 + 0.98564736 * d, 360);
    const l = fix(q + 1.915 * Math.sin(g * D2R) + 0.02 * Math.sin(2 * g * D2R), 360);
    const e = 23.439 - 0.00000036 * d;
    const ra = fix(Math.atan2(Math.cos(e * D2R) * Math.sin(l * D2R), Math.cos(l * D2R)) / D2R, 360) / 15;
    return { declination: Math.asin(Math.sin(e * D2R) * Math.sin(l * D2R)) / D2R, equation: q / 15 - ra };
}

function prayerTimes(date, lat, lng) {
    const tz = -date.getTimezoneOffset() / 60;
    const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
    const sun = sunPosition(jd);
    const dhuhr = 12 + tz - lng / 15 - sun.equation;
    const latR = lat * D2R;
    const declR = sun.declination * D2R;
    const span = (angle) => {
        const x = (-Math.sin(angle * D2R) - Math.sin(declR) * Math.sin(latR)) / (Math.cos(declR) * Math.cos(latR));
        return Math.acos(Math.max(-1, Math.min(1, x))) / D2R / 15;
    };
    const asrAngle = -Math.atan(1 / (1 + Math.tan(Math.abs(latR - declR)))) / D2R;
    const raw = {
        fajr: dhuhr - span(19.5),
        sunrise: dhuhr - span(0.833),
        dhuhr: dhuhr,
        asr: dhuhr + span(asrAngle),
        maghrib: dhuhr + span(0.833),
        isha: dhuhr + span(17.5),
    };
    const out = {};
    Object.keys(raw).forEach((key) => {
        out[key] = Math.ceil(fix(raw[key], 24) * 60);
    });
    return out;
}

function formatTime(minutes) {
    const total = ((minutes % 1440) + 1440) % 1440;
    const hours24 = Math.floor(total / 60);
    const mins = total % 60;
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return hours12 + ':' + String(mins).padStart(2, '0') + ' ' + (hours24 < 12 ? 'ص' : 'م');
}

function nextPrayer(now, lat, lng) {
    const today = prayerTimes(now, lat, lng);
    const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    for (let i = 0; i < PRAYER_ONLY.length; i++) {
        const key = PRAYER_ONLY[i];
        if (today[key] > nowMinutes) {
            const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
            at.setMinutes(today[key]);
            return { key: key, name: PRAYERS.find((p) => p.key === key).name, minutes: today[key], tomorrow: false, at: at };
        }
    }
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrow = prayerTimes(t, lat, lng);
    const at = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 0, 0, 0);
    at.setMinutes(tomorrow.fajr);
    return { key: 'fajr', name: 'الفجر', minutes: tomorrow.fajr, tomorrow: true, at: at };
}

function countdownLabel(ms) {
    if (ms <= 0) return 'الأذان دلوقتي';
    const totalMinutes = Math.ceil(ms / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours > 0 && mins > 0) return 'باقي ' + hours + ' س ' + mins + ' د';
    if (hours > 0) return 'باقي ' + hours + ' س';
    return 'باقي ' + mins + ' د';
}

function todayLabel(date) {
    try {
        const g = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
        const h = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long' }).format(date);
        return g + ' · ' + h;
    } catch (e) {
        return '';
    }
}

function hijriParts(date) {
    try {
        const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
        const read = (type) => Number((parts.find((p) => p.type === type) || { value: '0' }).value);
        return { year: read('year'), month: read('month'), day: read('day') };
    } catch (e) {
        return { year: 0, month: 0, day: 0 };
    }
}

function daysToNextHijriMonth(date) {
    const month = hijriParts(date).month;
    if (!month) return 0;
    for (let step = 1; step <= 40; step++) {
        const probe = new Date(date.getFullYear(), date.getMonth(), date.getDate() + step);
        if (hijriParts(probe).month !== month) return step;
    }
    return 0;
}

/* ---------- ٣) الختمة ---------- */
const JUZ_PER_KHATMA = 30;
const PAGES_PER_JUZ = 20;

function dayIndexOf(startDay, today) {
    if (!startDay) return 0;
    const start = new Date(startDay + 'T00:00:00');
    const now = new Date(today + 'T00:00:00');
    if (isNaN(start.getTime()) || isNaN(now.getTime())) return 0;
    return Math.max(0, Math.round((now.getTime() - start.getTime()) / 86400000));
}

function juzForDay(index, perMonth) {
    const list = [];
    for (let step = 0; step < perMonth; step++) list.push(((index * perMonth + step) % JUZ_PER_KHATMA) + 1);
    return list;
}

function juzLabel(list) {
    if (!list.length) return '';
    if (list.length === 1) return 'الجزء ' + list[0];
    return 'الأجزاء ' + list.slice(0, -1).join(' و ') + ' و ' + list[list.length - 1];
}

function finishLabel(startDay, perMonth) {
    if (!startDay || perMonth <= 0) return '';
    const start = new Date(startDay + 'T00:00:00');
    if (isNaN(start.getTime())) return '';
    const finish = new Date(start.getTime());
    finish.setDate(finish.getDate() + JUZ_PER_KHATMA - 1);
    try {
        return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(finish);
    } catch (e) {
        return '';
    }
}

/* ---------- ٣ب) القبلة والتقويم: حسابات مساعدة ---------- */
const KAABA = { lat: 21.4225, lng: 39.8262 };
const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

function qiblaBearing(lat, lng) {
    const dLng = (KAABA.lng - lng) * D2R;
    const la1 = lat * D2R;
    const la2 = KAABA.lat * D2R;
    const y = Math.sin(dLng) * Math.cos(la2);
    const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLng);
    return (Math.atan2(y, x) / D2R + 360) % 360;
}

function distanceKm(lat, lng) {
    const R = 6371;
    const dLat = (KAABA.lat - lat) * D2R;
    const dLng = (KAABA.lng - lng) * D2R;
    const a = Math.pow(Math.sin(dLat / 2), 2)
        + Math.cos(lat * D2R) * Math.cos(KAABA.lat * D2R) * Math.pow(Math.sin(dLng / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(a));
}

function hijriLabel(date) {
    const parts = hijriParts(date);
    if (!parts.year) return '';
    return parts.day + ' ' + (HIJRI_MONTHS[parts.month - 1] || '') + ' ' + parts.year;
}

function hijriToGregorian(hy, hm, hd) {
    const epoch = Date.UTC(622, 6, 19);
    const days = (hy - 1) * 354.36707 + (hm - 1) * 29.5305882 + (hd - 1);
    let guess = new Date(epoch + days * 86400000);
    for (let i = 0; i < 14; i++) {
        const parts = hijriParts(guess);
        if (!parts.year) break;
        const diff = (parts.year - hy) * 354.367 + (parts.month - hm) * 29.5306 + (parts.day - hd);
        if (Math.abs(diff) < 0.5) break;
        guess = new Date(guess.getTime() - Math.round(diff) * 86400000);
    }
    return guess;
}

/* ---------- ٣ج) بوابة تاب المالك ---------- */
/* بتوحّد الرقم: تشيل المسافات والشرطات و+20 و0020 والصفر اللي في الأول */
function normalizePhone(value) {
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.indexOf('00') === 0) digits = digits.slice(2);
    if (digits.indexOf('20') === 0 && digits.length > 10) digits = digits.slice(2);
    if (digits.charAt(0) === '0') digits = digits.slice(1);
    return digits;
}

let adminUnlocked = false;
let adminChecked = '';
let adminPending = false;   /* فيه فحص أدمن شغال دلوقتي (crypto.subtle غير متزامن) */
let adminDeepLink = false;  /* حد طلب #admin */
let gateOpen = false;       /* بوابة الإدارة اتفتحت بلينك #admin (للمشرف) */

function clearAdminHash() {
    adminDeepLink = false;
    try {
        if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    } catch (e) {}
}

/* #admin بيفتح الإدارة لو صاحب الجهاز هو الأدمن، وغير كده بيرجع للرئيسية بهدوء */
function openAdminDeepLink() {
    adminDeepLink = true;
    if (!state.user) {
        tab = 'today';
        clearAdminHash();
        render();
        return;
    }
    if (isAdmin()) {
        tab = 'owner';
        render();
        window.scrollTo(0, 0);
        return;
    }
    /* مش صاحب التطبيق: بنفتح بوابة الرقم السري — المشرف بيدخل كوده من هنا */
    gateOpen = true;
    adminPending = false;
    tab = 'owner';
    render();
    window.scrollTo(0, 0);
}

/* بوابة الإدارة: شرطين مع بعض — الجهاز يكون بتاع صاحب التطبيق (uid)،
   والرقم السري يتكتب صح. الرقم نفسه مش موجود في الكود، بس بصمة SHA-256 له. */
const ADMIN_PIN_HASH = '510266f4e7d1fc91c2b32aa5ab0b83d2aee979e047dd643ca2e6c85ae5438281';
/* كود المشرف: بيفتح لوحة الإدارة على جهاز المشرف من غير ما حد يعرف رقم صاحب
   التطبيق. زي الرقم السري، المخزّن هنا بصمة SHA-256 بس — الكود نفسه مش في الكود. */
const SUPERVISOR_HASH = '1bd91b087f853481b2feec4c71bb70476d229d0067d708bdd370a36df3d38e7b';
let adminPinOk = false;
let adminPin = '';
let adminPinErr = false;
let adminPinHint = false;
let supervisorMode = false;

function isAdmin() {
    /* كلمة السر لوحدها كفاية — على أي جهاز (طلب يوسف: ٢٠٠٧ تفتح كل حاجة) */
    return adminPinOk === true;
}

function isSupervisor() {
    return supervisorMode === true;
}

function canAdmin() {
    return isAdmin() || isSupervisor();
}

async function sha256Hex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
    }).join('');
}

async function verifyAdminPin() {
    const pin = adminPin;
    let owner = false;
    let supervisor = false;
    try {
        if (pin.length === 4) owner = (await sha256Hex('sakina-admin-v1:' + pin)) === ADMIN_PIN_HASH;
    } catch (e) {}
    if (owner) {
        adminPin = '';
        adminPinOk = true;
        adminPinErr = false;
        adminPinHint = false;
        supervisorMode = false;
        adminStats = { state: 'idle' };
        render();
        return;
    }
    if (supervisor) {
        adminPin = '';
        adminPinErr = false;
        adminPinHint = false;
        supervisorMode = true;
        tab = 'owner';
        loadSupervisorStats();
        render();
        return;
    }
    adminPin = '';
    adminPinErr = true;
    adminPinHint = false;
    render();
}

function adminPinView() {
    const dotCount = 4;
    const dots = [];
    for (let i = 0; i < dotCount; i++) {
        dots.push('<span class="pin-dot' + (i < adminPin.length ? ' on' : '') + '"></span>');
    }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'del'].map(function (k) {
        if (k === 'x') return '<span></span>';
        if (k === 'del') return '<button class="pin-key ghost" data-act="pin-del" aria-label="امسح">⌫</button>';
        return '<button class="pin-key" data-act="pin-key" data-d="' + k + '">' + k + '</button>';
    }).join('');
    return '<div class="head"><h1>الإدارة</h1><span class="sub">مقفولة</span></div>'
        + '<section class="card pin-card"><div class="card-head"><span class="label">اكتب الرقم السري</span>'
        + (adminPinErr ? '<span class="badge warn">الرقم غلط</span>' : '')
        + '</div>'
        + '<div class="pin-dots">' + dots.join('') + '</div>'
        + '<div class="pin-pad">' + keys + '</div>'
        + '</section>';
}

function currentUid() {
    try {
        if (window.firebase && firebase.auth && firebase.auth().currentUser) {
            return firebase.auth().currentUser.uid || '';
        }
    } catch (e) {}
    return '';
}

function checkAdmin() {
    /* الفحص على الحساب المسجّل دخوله فعلاً (توكن فايربيز) مش على أي حاجة محلية */
    const nextUid = currentUid();
    if (nextUid === adminChecked) return;
    adminChecked = nextUid;
    adminPending = false;
    const next = isAdminUid(nextUid);
    if (next !== adminUnlocked) {
        adminUnlocked = next;
        if (!next && tab === 'owner' && !gateOpen && !adminPinOk) { tab = 'today'; clearAdminHash(); }
        render();
    } else if (!next && tab === 'owner' && !gateOpen && !adminPinOk) {
        tab = 'today';
        clearAdminHash();
        render();
    }
}

/* ---------- ٤) الحالة والحسابات ---------- */
const STATE_KEY = 'qatra.state.v1';

const DEFAULT_STATE = {
    user: null,
    prayed: {},
    sadaqa: {},
    days: {},
    total: 0,
    city: DEFAULT_CITY,
    remind: 10,
    target: 33,
    dhikr: 'subhan',
    count: 0,
    adhkar: {},
    adhkarDay: '',
    perMonth: 1,
    khatmaStart: '',
    khatmaDone: {},
    prayerRemind: {},
    adhanSound: false,
    checkin: {},
};

function latn(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[\u0660-\u0669]/g, function (digit) {
        return String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
    });
}

function dateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

let lastDayKey = dateKey(new Date());

/* لو التطبيق فاتح لآخر اليوم: نصفر العدادات اليومية ونبدّل النصائح لوحدنا. */
function ensureDay() {
    const todayK = dateKey(new Date());
    if (todayK === lastDayKey) return false;
    lastDayKey = todayK;
    const prefix = todayK + '|';
    Object.keys(state.adhkar || {}).forEach(function (key) {
        if (key.indexOf(prefix) !== 0) delete state.adhkar[key];
    });
    state.adhkarDay = todayK;
    state = Object.assign({}, state);
    saveLocal();
    return true;
}

function streakOf(days) {
    const cursor = new Date();
    let streak = 0;
    if (!days[dateKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
    while (days[dateKey(cursor)]) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

function dayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

function stageOf(total) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i++) if (total >= STAGES[i].at) index = i;
    const current = STAGES[index];
    const next = STAGES[index + 1];
    return {
        index: index,
        name: current.name,
        next: next ? next.name : null,
        remaining: next ? next.at - total : 0,
        progress: next ? Math.max(0, Math.min(1, (total - current.at) / (next.at - current.at))) : 1,
    };
}

function seasonFor(date) {
    const month = hijriParts(date).month;
    if (month === 7) return { season: SEASONS.rajab, daysLeft: daysToNextHijriMonth(date), nextName: 'شعبان' };
    if (month === 8) return { season: SEASONS.shaban, daysLeft: daysToNextHijriMonth(date), nextName: 'رمضان' };
    if (month === 9) return { season: SEASONS.ramadan, daysLeft: 0, nextName: '' };
    if (month === 6) return { season: OFF_SEASON, daysLeft: daysToNextHijriMonth(date), nextName: 'رجب' };
    return { season: OFF_SEASON, daysLeft: 0, nextName: '' };
}

function keepRecent(map, days) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const from = dateKey(cutoff);
    const kept = {};
    Object.keys(map).forEach((key) => {
        if (key >= from) kept[key] = map[key];
    });
    return kept;
}

function bump(state, amount) {
    const step = amount || 1;
    const today = dateKey(new Date());
    const days = Object.assign({}, state.days);
    days[today] = (days[today] || 0) + step;
    return Object.assign({}, state, { days: keepRecent(days, 60), total: state.total + step });
}

function togglePrayed(state, prayer) {
    const today = dateKey(new Date());
    const current = state.prayed[today] || [];
    const next = current.indexOf(prayer) >= 0 ? current.filter((item) => item !== prayer) : current.concat([prayer]);
    const prayed = Object.assign({}, state.prayed);
    prayed[today] = next;
    return Object.assign({}, state, { prayed: keepRecent(prayed, 60) });
}

function bumpSadaqa(state, delta) {
    const today = dateKey(new Date());
    const sadaqa = Object.assign({}, state.sadaqa);
    sadaqa[today] = Math.max(0, (sadaqa[today] || 0) + delta);
    return Object.assign({}, state, { sadaqa: keepRecent(sadaqa, 60) });
}

function prettyDate(key) {
    const date = new Date(key + 'T00:00:00');
    if (isNaN(date.getTime())) return key;
    try {
        return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    } catch (e) {
        return key;
    }
}

/* المدينة ثابتة على بلصفورة لكل حد — مفيش اختيار ولا طريقة لتغييرها */
const FIXED_CITY = 'balsfoura';

function cityOf() {
    return CITIES.find((city) => city.id === FIXED_CITY) || CITIES[0];
}

function todayVerses() {
    const index = dayOfYear(new Date());
    return { verse: VERSES[index % VERSES.length], hadith: HADITHS[index % HADITHS.length] };
}

/* ---------- ٥) التخزين: الجهاز + فايربيز (لو الكود اتحط) ---------- */
const FIREBASE = window.QATRA_FIREBASE || {};
const HAS_FIREBASE = typeof FIREBASE.databaseURL === 'string'
    && /^https?:\/\//.test(FIREBASE.databaseURL)
    && FIREBASE.databaseURL.indexOf('PASTE') === -1
    && typeof window.firebase !== 'undefined';

const UID_KEY = 'qatra.uid';
let state = loadLocal();
let uid = localStorage.getItem(UID_KEY) || '';
let dbRef = null;
let pushTimer = null;
let syncState = HAS_FIREBASE ? 'connecting' : 'local';
let syncMessage = '';

function loadLocal() {
    try {
        const raw = localStorage.getItem(STATE_KEY);
        if (!raw) return Object.assign({}, DEFAULT_STATE);
        const parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULT_STATE, parsed);
    } catch (e) {
        return Object.assign({}, DEFAULT_STATE);
    }
}

function saveLocal() {
    try {
        localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {
        /* التخزين مقفول في وضع التصفح الخاص — التطبيق بيكمل شغال في الذاكرة */
    }
}

function persist() {
    state.updatedAt = Date.now();
    saveLocal();
    if (typeof schedulePushSync === 'function') schedulePushSync();
    if (dbRef) {
        clearTimeout(pushTimer);
        pushTimer = setTimeout(pushRemote, 700);
    }
}

function pushRemote() {
    if (!dbRef) return;
    dbRef.set({
        name: (state.user && state.user.name) || '',
        phone: (state.user && state.user.phone) || '',
        state: state,
        updatedAt: state.updatedAt || Date.now(),
    }).catch(function () {
        syncState = 'error';
        syncMessage = 'مش قادر يكتب في قاعدة البيانات. اتأكد إن Anonymous مفعّل في Authentication وإن القواعد (Rules) زي الملف.';
        render();
    });
}

function initFirebase() {
    if (!HAS_FIREBASE) return;
    try {
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE);
        const db = firebase.database();
        const bind = function (id) {
            uid = id;
            try { localStorage.setItem(UID_KEY, uid); } catch (e) {}
            dbRef = db.ref('users/' + uid);
            pushRtdbSeen();
            dbRef.on('value', function (snap) {
                const remote = snap.val();
                syncState = 'online';
                if (!remote || !remote.state) {
                    pushRemote();
                    return;
                }
                const remoteAt = remote.updatedAt || 0;
                if (remoteAt > (state.updatedAt || 0)) {
                    state = Object.assign({}, DEFAULT_STATE, remote.state);
                    state.updatedAt = remoteAt;
                    saveLocal();
                }
                render();
            }, function () {
                syncState = 'error';
                syncMessage = 'مش قادر يقرأ من قاعدة البيانات. اتأكد إن Anonymous مفعّل وإن القواعد مظبوطة.';
                render();
            });
        };
        if (firebase.auth) {
            firebase.auth().onAuthStateChanged(function (user) {
                if (user) { bind(user.uid); checkAdmin(); }
                else {
                    firebase.auth().signInAnonymously().catch(function () {
                        bind(uid || ('u-' + Math.random().toString(36).slice(2, 10)));
                    });
                }
            });
        } else {
            bind(uid || ('u-' + Math.random().toString(36).slice(2, 10)));
        }
    } catch (e) {
        syncState = 'error';
    }
}

/* ---------- ٦) مشهد الوعاء والخرز (SVG) ---------- */
const STRING_P0 = { x: 8, y: 16 };
const STRING_P1 = { x: 160, y: 40 };
const STRING_P2 = { x: 312, y: 16 };

function stringPoint(t) {
    const u = 1 - t;
    return {
        x: u * u * STRING_P0.x + 2 * u * t * STRING_P1.x + t * t * STRING_P2.x,
        y: u * u * STRING_P0.y + 2 * u * t * STRING_P1.y + t * t * STRING_P2.y,
    };
}

const PILE_ROWS = [{ capacity: 9, y: 124 }, { capacity: 6, y: 116.5 }];
const PILE_TOTAL = 15;

function pilePositions(count) {
    const spots = [];
    let left = count;
    PILE_ROWS.forEach(function (row) {
        const take = Math.max(0, Math.min(row.capacity, left));
        left -= take;
        const startX = 160 - ((take - 1) * 9) / 2;
        for (let i = 0; i < take; i++) spots.push({ cx: startX + i * 9, cy: row.y });
    });
    return spots;
}

function beadScene(total, target, progress, pulse) {
    const filled = Math.round(Math.max(0, Math.min(1, progress)) * PILE_TOTAL);
    let stringBeads = '';
    for (let i = 0; i < 15; i++) {
        const bead = stringPoint(0.05 + (i * 0.9) / 14);
        stringBeads += '<circle cx="' + bead.x.toFixed(1) + '" cy="' + bead.y.toFixed(1) + '" r="3.4" fill="url(#q-gold)" opacity="' + (0.78 + 0.18 * Math.sin(i * 1.7)).toFixed(2) + '"/>';
    }
    let pile = '';
    pilePositions(filled).forEach(function (bead) {
        pile += '<circle cx="' + bead.cx.toFixed(1) + '" cy="' + bead.cy + '" r="3.9" fill="url(#q-gold)"/>';
    });
    const falling = pulse
        ? '<g class="falling-bead"><circle cx="160" cy="42" r="5.2" fill="url(#q-gold)"/></g>'
        : '';
    return '<svg class="beads" viewBox="0 0 320 154" role="img" aria-label="' + total + ' ذكر، الهدف ' + target + '">'
        + '<defs>'
        + '<linearGradient id="q-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f9e7b6"/><stop offset="45%" stop-color="#dcb058"/><stop offset="100%" stop-color="#a87c28"/></linearGradient>'
        + '<linearGradient id="q-gold-soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0d79a"/><stop offset="100%" stop-color="#b8892f"/></linearGradient>'
        + '<radialGradient id="q-glass" cx="0.38" cy="0.28" r="0.85"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="45%" stop-color="#ffe9bf" stop-opacity="0.07"/><stop offset="100%" stop-color="#1c0409" stop-opacity="0.35"/></radialGradient>'
        + '<linearGradient id="q-string" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#a87c28" stop-opacity="0.15"/><stop offset="50%" stop-color="#f0d79a" stop-opacity="0.9"/><stop offset="100%" stop-color="#a87c28" stop-opacity="0.15"/></linearGradient>'
        + '<radialGradient id="q-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stop-color="#f0d79a" stop-opacity="0.22"/><stop offset="100%" stop-color="#f0d79a" stop-opacity="0"/></radialGradient>'
        + '</defs>'
        + '<path d="M8 16 Q160 40 312 16" fill="none" stroke="url(#q-string)" stroke-width="1.4"/>'
        + stringBeads
        + falling
        + '<ellipse cx="160" cy="90" rx="74" ry="62" fill="url(#q-glow)"/>'
        + '<path d="M116 48 C104 80, 108 126, 160 132 C212 126, 216 80, 204 48 Z" fill="url(#q-glass)" stroke="url(#q-gold-soft)" stroke-width="2.8"/>'
        + '<path d="M128 62 C121 86, 125 112, 139 124" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="3.4" stroke-linecap="round"/>'
        + pile
        + '<circle cx="160" cy="86" r="27" fill="#1c0409" fill-opacity="0.62"/>'
        + '<circle cx="160" cy="86" r="27" fill="none" stroke="url(#q-gold-soft)" stroke-width="1.5" opacity="0.75"/>'
        + '<text x="160" y="92" text-anchor="middle" font-size="36" font-weight="700" fill="#f9e7b6">' + total + '</text>'
        + '<text x="160" y="108" text-anchor="middle" font-size="11" fill="#e6c88c" opacity="0.85">من ' + target + '</text>'
        + '<ellipse cx="160" cy="48" rx="44" ry="8" fill="none" stroke="url(#q-gold-soft)" stroke-width="2.8"/>'
        + '<ellipse cx="160" cy="48" rx="44" ry="8" fill="#2b060e" fill-opacity="0.28"/>'
        + '<path d="M130 130 L190 130 L182 146 L138 146 Z" fill="url(#q-gold)" opacity="0.94"/>'
        + '<ellipse cx="160" cy="146" rx="22" ry="4" fill="#a87c28" opacity="0.45"/>'
        + '</svg>';
}

/* ---------- ٧) أجزاء الواجهة المشتركة ---------- */
function syncNote() {
    if (!HAS_FIREBASE) return 'النسخة دي بتحفظ على الجهاز بس — حط كود فايربيز في index.html عشان تتزامن.';
    if (syncState === 'error') return syncMessage || 'المزامنة واقفة دلوقتي.';
    if (syncState === 'online') return 'المزامنة شغالة — بياناتك محفوظة على الجهاز وفي قاعدة البيانات.';
    return 'بتتصل بقاعدة البيانات…';
}

function syncShort() {
    if (!HAS_FIREBASE) return 'على الجهاز';
    if (syncState === 'error') return 'مشكلة مزامنة';
    if (syncState === 'online') return 'متزامن';
    return 'بيتصل…';
}

function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
}

const TAB_ICONS = {
    kids: '<path d="M12 3.6l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8Z"/>',
    today: '<path d="M3 10.6 12 3.4l9 7.2"/><path d="M5.6 9.6V20h12.8V9.6"/><path d="M10 20v-4.6h4V20"/>',
    tasbih: '<circle cx="6.2" cy="15.2" r="1.9"/><circle cx="10.6" cy="12.4" r="1.9"/><circle cx="15" cy="9.6" r="1.9"/><circle cx="18.8" cy="6.6" r="1.9"/><path d="M4.4 18.8c2.2 1.6 4.6 1.8 7 .8"/>',
    adhkar: '<path d="M12 6.6C10.3 5.4 8 4.9 4.6 5.1v13c3.4-.2 5.6.3 7.4 1.5 1.8-1.2 4-1.7 7.4-1.5v-13C16 4.9 13.7 5.4 12 6.6Z"/><path d="M12 6.6v13"/>',
    quran: '<path d="M4 5.6h5.6a2.4 2.4 0 0 1 2.4 2.4v11.6a2.4 2.4 0 0 0-2.4-1.4H4Z"/><path d="M20 5.6h-5.6A2.4 2.4 0 0 0 12 8v11.6a2.4 2.4 0 0 1 2.4-1.4H20Z"/>',
    qibla: '<circle cx="12" cy="12" r="8.4"/><path d="M12 12l3.4-3.9"/><circle cx="12" cy="12" r="1.3"/>',
    calendar: '<rect x="3.6" y="5.2" width="16.8" height="15" rx="2.6"/><path d="M3.6 10.2h16.8"/><path d="M8.2 3.4v3.4M15.8 3.4v3.4"/>',
    khatma: '<path d="M4 7.4h6.6v12.2H4Z"/><path d="M13.4 7.4H20v12.2h-6.6Z"/><path d="M10.6 7.4 4 5.2M13.4 7.4 20 5.2"/>',
    salah: '<path d="M4.4 19.4h15.2"/><path d="M6.6 19.4c0-3 2.4-5.4 5.4-5.4s5.4 2.4 5.4 5.4"/><path d="M12 3.4v5.2"/><circle cx="12" cy="10.6" r="1.9"/>',
    tips: '<path d="M12 3.6a5.4 5.4 0 0 1 3.2 9.7c-.6.5-.9 1.1-.9 1.7v.6H9.7v-.6c0-.6-.3-1.2-.9-1.7A5.4 5.4 0 0 1 12 3.6Z"/><path d="M10 18.6h4"/><path d="M10.6 21h2.8"/>',
    profile: '<circle cx="12" cy="8.4" r="3.3"/><path d="M5.6 19.6c0-3.4 2.9-5.8 6.4-5.8s6.4 2.4 6.4 5.8"/>',
    recovery: '<path d="M12 20.4S5 16.2 5 10.9A3.9 3.9 0 0 1 12 8.4a3.9 3.9 0 0 1 7 2.5c0 5.3-7 9.5-7 9.5Z"/>',
    owner: '<circle cx="12" cy="8.6" r="3.4"/><path d="M5.4 20c0-3.5 3-6 6.6-6s6.6 2.5 6.6 6"/>',
    about: '<circle cx="12" cy="12" r="8.6"/><path d="M12 10.8v6"/><circle cx="12" cy="7.6" r=".9"/>',
    dua: '<path d="M8.4 20.2c-1.9 0-3.2-1.4-3.2-3.2 0-1.3.7-2.2.7-3.5 0-1-.5-1.6-.5-2.7 0-1.4 1.1-2.4 2.5-2.4.9 0 1.5.4 2 .9V5.6a1.7 1.7 0 0 1 3.4 0v5.6"/><path d="M13.3 11.2V4.9a1.6 1.6 0 0 1 3.2 0v7.2"/><path d="M16.5 12.1V8.6a1.6 1.6 0 0 1 3.2 0v6.1c0 3.1-2.3 5.5-5.4 5.5Z"/>',
};


/* المتصفح جوه تطبيقات تانية (فيسبوك/انستجرام/واتساب/تليجرام) مش بيثبّت التطبيق،
   فبنطلّع زرار يفتح الصفحة في كروم نفسه. */
function inAppBrowser() {
    const ua = String((navigator && navigator.userAgent) || '');
    if (/;\s*wv[);]/i.test(ua)) return true;
    return /(FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|Snapchat|TikTok|musical_ly|BytedanceWebview|MicroMessenger|WhatsApp|TelegramBot|Telegram|GSA\/)/i.test(ua);
}

function openInChrome() {
    let left = false;
    const onHide = function () { left = true; };
    try { document.addEventListener('visibilitychange', onHide, { once: true }); } catch (e) {}
    try { window.location.href = 'intent://' + siteHost() + '#Intent;scheme=https;package=com.android.chrome;end'; } catch (e) {}
    setTimeout(function () {
        try { document.removeEventListener('visibilitychange', onHide); } catch (e) {}
        if (left) return;
        flash = 'مش قادر أفتح كروم لوحده. دوس على ⋮ اللي فوق واختار «فتح في المتصفح» أو «Open in browser».';
        render();
    }, 1600);
}

/* آيفون: التثبيت مش من زرار، لازم من سفاري: مشاركة ← إضافة إلى الشاشة الرئيسية */
function isIOS() {
    const ua = String((navigator && navigator.userAgent) || '');
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
}

function isIOSSafari() {
    const ua = String((navigator && navigator.userAgent) || '');
    return isIOS() && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram/.test(ua);
}

function iosVersion() {
    const m = String((navigator && navigator.userAgent) || '').match(/OS (\d+)[_.](\d+)/);
    return m ? Number(m[1]) + Number(m[2]) / 10 : 0;
}

function isStandalone() {
    try {
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
        if (navigator.standalone === true) return true;
    } catch (e) {}
    return false;
}

let iosHelp = '';

function iosHelpCard() {
    if (!iosHelp) return '';
    if (iosHelp === 'steps') {
        return '<section class="card"><div class="card-head"><span class="label">تثبيت على الآيفون</span><span class="badge">من سفاري</span></div>'
            + '<ol class="recovery-steps">'
            + '<li>اتأكد إنك فاتح اللينك في <b>سفاري</b> (مش كروم ولا من جوه تطبيق).</li>'
            + '<li>دوس على زرار <b>المشاركة</b> اللي تحت في النص (مربع وفيه سهم طالع).</li>'
            + '<li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>'
            + '<li>دوس <b>«إضافة»</b> فوق على اليمين.</li>'
            + '</ol>'
            + '<div class="chips"><button class="btn ghost small" data-act="ios-close">تمام</button></div></section>';
    }
    return '<section class="card"><div class="card-head"><span class="label">التثبيت على الآيفون</span><span class="badge">سفاري بس</span></div>'
        + '<p class="muted">على الآيفون التثبيت مابيشتغلش غير من <b>سفاري</b> — لا من كروم ولا من متصفح جوه تطبيق. انسخ اللينك وافتحه في سفاري، وبعدها: مشاركة ← «إضافة إلى الشاشة الرئيسية» ← «إضافة».</p>'
        + '<div class="chips"><button class="btn gold small" data-act="copy-link">انسخ اللينك</button>'
        + '<button class="btn ghost small" data-act="ios-close">تمام</button></div></section>';
}

/* زرار التثبيت: بيختفي لو التطبيق مفتوح مثبّت أصلًا */
function installRow() {
    let installed = false;
    try {
        installed = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    } catch (e) {}
    if (installed) return '';
    if (isIOS()) {
        return isIOSSafari()
            ? '<button class="btn gold small install-row" data-act="ios-steps">⤓ تثبيت التطبيق على الشاشة</button>'
            : '<button class="btn gold small install-row" data-act="ios-safari">افتح في سفاري للتثبيت</button>';
    }
    if (inAppBrowser()) return '<button class="btn gold small install-row" data-act="open-chrome">افتح في كروم</button>';
    return '<button class="btn ghost small install-row" data-act="install">⤓ تثبيت التطبيق على الشاشة</button>';
}

function shareRow() {
    return '<button class="btn ghost small install-row" data-act="share">شارك التطبيق مع أصحابك</button>';
}

async function shareApp() {
    const url = siteUrl();
    const text = 'سَكينة — مواقيت الصلاة والأذكار، وبتفكّرك وقت الأذان.';
    try {
        if (navigator.share) {
            await navigator.share({ title: APP_NAME, text: text, url: url });
            return;
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return;
    }
    try {
        await navigator.clipboard.writeText(url);
        flash = 'اتنسخ اللينك — ابعته لأصحابك.';
    } catch (e) {
        flash = 'لينك التطبيق: ' + url;
    }
    render();
}

function hero(stateNow) {
    const season = seasonFor(new Date());
    const stage = stageOf(stateNow.total);
    const today = dateKey(new Date());
    const prayedToday = stateNow.prayed[today] || [];
    const streak = streakOf(stateNow.days);
    const target = stage.next ? stateNow.total + stage.remaining : Math.max(stateNow.total, 1);
    const progress = 1 - Math.exp(-stateNow.total / 220);
    const dots = PRAYER_ONLY.map(function (key) {
        const prayer = PRAYERS.find(function (p) { return p.key === key; });
        const on = prayedToday.indexOf(key) >= 0;
        return '<span class="dot' + (on ? ' on' : '') + '">' + prayer.short + '</span>';
    }).join('');
    return '<section class="hero">'
        + '<div class="hero-top">'
        + '<span class="season">موسم ' + esc(season.season.name) + (season.season.theme ? ' · ' + esc(season.season.theme) : '') + '</span>'
        + '<span class="season-next">' + (season.daysLeft && season.nextName ? 'باقي ' + season.daysLeft + ' يوم على ' + esc(season.nextName) : '') + '</span>'
        + '</div>'
        + beadScene(stateNow.total, target, progress, pulse)
        + '<div class="hero-row"><div class="hero-info">'
        + '<span class="stage">' + esc(stage.name) + '</span>'
        + '<span class="streak">' + (streak ? streak + ' يوم ورا بعض' : 'لسه مفيش ستريك') + '</span>'
        + '<div class="bar"><i style="width:' + Math.round(stage.progress * 100) + '%"></i></div>'
        + '<span class="hero-left">' + (stage.next ? 'باقي ' + stage.remaining + ' ذكر ويوصل ' + esc(stage.next) : 'الإناء مليان، ربنا يتقبل') + '</span>'
        + '</div><div class="dots">' + dots + '</div></div>'
        + '</section>';
}

/* ---------- ٨) شاشة التسجيل ---------- */
function signupView() {
    const season = seasonFor(new Date());
    return '<div class="head"><h1>' + esc(APP_NAME) + '</h1><span class="sub">مواقيت، سبحة، أذكار، وختمة — في مكان واحد.</span></div>'
        + '<section class="hero" style="text-align:center">'
        + beadScene(0, 10, 0, 0)
        + '<h2 style="position:relative;margin:4px 0 6px;font-size:24px;color:#f9e7b6">أهلاً بيك في ' + esc(APP_NAME) + '</h2>'
        + '<p style="position:relative;margin:0;font-size:13.5px;color:rgba(243,227,200,0.74);line-height:1.75">سجّل اسمك، ونبدأ إناءك في موسم ' + esc(season.season.name) + '.</p>'
        + '</section>'
        + '<section class="card">'
        + '<div class="card-head"><span class="label">التسجيل</span></div>'
        + '<div class="field"><label for="f-name">الاسم</label><input id="f-name" type="text" autocomplete="name" placeholder="اسمك"></div>'
        + '<p class="error hidden" id="f-error"></p>'
        + '<button class="btn primary wide" data-act="signup">يلا نبدأ</button>'
        + '<p class="muted">اسمك وبس — مفيش رقم تليفون ولا إيميل. بياناتك بتتحفظ على جهازك' + (HAS_FIREBASE ? ' وبتتزامن مع حسابك المجهول' : '') + '.</p>'
        + '</section>';
}

/* ---------- ٩) شاشة اليوم ---------- */
/* ترحيب ثابت باسم صاحبه — بيفضل فوق في كل فتحة */
function offlineBar() {
    if (typeof navigator === 'undefined' || navigator.onLine !== false) return '';
    return '<div class="card tight" style="border-color:var(--gold-deep)"><div class="card-head">'
        + '<span class="label">مفيش نت دلوقتي</span><span class="badge">شغال</span></div>'
        + '<p class="muted">المواقيت والأذكار والسبحة والقرآن شغالين. الإشعارات هتوصل لما النت يرجع.</p></div>';
}

function greetingLine() {
    const name = String((state.user && state.user.name) || '').trim();
    return '<p class="greet">' + (name ? 'أهلاً يا ' + esc(name) : 'أهلاً بيك') + '</p>';
}

/* أسئلة المتابعة: مش استجواب، مجرد سؤال صادق وبنسمعه */
const CHECKIN_REASONS = [
    { id: 'forgot', label: 'نسيت' },
    { id: 'busy', label: 'كنت مشغول' },
    { id: 'focus', label: 'مكنتش مركز' },
    { id: 'place', label: 'مش لاقي مكان' },
    { id: 'tired', label: 'تعبان' },
    { id: 'other', label: 'سبب تاني' },
];
let askWhy = null;
let askReply = null;

/* رد قصير على كل سبب: بيسلّم على العذر ويحوّله لخطوة صغيرة */
const CHECKIN_REPLY = {
    forgot: {
        text: 'النسيان بيحصل، ومش بنحاسبك عليه. اللي بيفرق إنك تعمل حاجة دلوقتي مش تستنى بكرة.',
        hint: 'خلي إشعار الأذان شغال، وأول ما تسمعه قوم على طول قبل ما الشغل يسحبك.',
    },
    busy: {
        text: 'الشغل بيسحب، بس الصلاة مابتاخدش خمس دقايق من يومك.',
        hint: 'لما يجي الأذان وانت في نص حاجة، قول «بعد ده بالظبط» وخلّص حاجة واحدة وبعدها قوم.',
    },
    focus: {
        text: 'مكنتش مركز — وده طبيعي لما تكون مستعجل ومش متوضّي.',
        hint: 'ركعتين بهدوء أحسن من ساعة بسرعة. ابدأ بالفاتحة بس وخلّي بالك منها.',
    },
    place: {
        text: 'مش لاقي مكان؟ أي بقعة نضيفة بتكفي.',
        hint: 'سجادة صغيرة في الشنطة، أو طرف الشارع بعيد عن الزحمة — مش محتاج مسجد.',
    },
    tired: {
        text: 'التعب حقيقي ومش بنحاسبك عليه.',
        hint: 'قوم اتوضى الأول — الوضوء لوحده بيصحّي، وبعدها الركعتين بيبقوا أسهل.',
    },
    other: {
        text: 'مهما كان السبب، الباب مفتوح دلوقتي.',
        hint: 'مش محتاج تكون جاهز ١٠٠٪ — ابدأ وكمّل، والباقي بييجي لوحده.',
    },
};

function checkinOf(day, key) {
    return (state.checkin || {})[day + '|' + key] || null;
}

function setCheckin(day, key, value) {
    const map = Object.assign({}, state.checkin || {});
    map[day + '|' + key] = value;
    state = Object.assign({}, state, { checkin: keepRecent(map, 60) });
}

function passedLabel(minutes) {
    if (minutes < 60) return 'فاتت من ' + minutes + ' دقيقة';
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return 'فاتت من ساعة';
    if (hours === 2) return 'فاتت من ساعتين';
    return 'فاتت من ' + hours + ' ساعات';
}

function askBlock(stateNow, now, times) {
    const today = dateKey(now);
    const prayedToday = stateNow.prayed[today] || [];
    /* من أول صلاة لآخرها: بعد ما يجاوب عن واحدة، اللي بعدها بتظهر في نفس المكان */
    for (let i = 0; i < PRAYER_ONLY.length; i++) {
        const key = PRAYER_ONLY[i];
        const at = times[key];
        const passed = now.getHours() * 60 + now.getMinutes() - at;
        if (passed < 15 || passed > 480) continue;
        const rec = checkinOf(today, key);
        const showingWhy = !!(askWhy && askWhy.day === today && askWhy.key === key);
        const showingReply = !!(askReply && askReply.day === today && askReply.key === key);
        if (rec && rec.a && !showingWhy && !showingReply) continue;
        if (!rec && prayedToday.indexOf(key) >= 0) continue;
        const prayer = PRAYERS.find(function (p) { return p.key === key; });

        if (askReply && askReply.day === today && askReply.key === key) {
            const reply = CHECKIN_REPLY[askReply.why] || CHECKIN_REPLY.other;
            const reason = CHECKIN_REASONS.find(function (r) { return r.id === askReply.why; });
            return '<section class="card checkin">'
                + '<div class="card-head"><span class="label">' + prayer.name + ' · ' + formatTime(at) + '</span>'
                + '<span class="badge">' + esc(reason ? reason.label : 'لسه') + '</span></div>'
                + '<p class="verse" style="font-size:15.5px">' + esc(reply.text) + '</p>'
                + '<p class="muted">' + esc(reply.hint) + '</p>'
                + '<div class="chips"><button class="btn gold" data-act="ask" data-key="' + key + '" data-answer="done">هصليها دلوقتي</button>'
                + '<button class="btn ghost small" data-act="ask" data-key="' + key + '" data-answer="close">تمام</button></div>'
                + '</section>';
        }
        if (askWhy && askWhy.day === today && askWhy.key === key) {
            return '<section class="card checkin">'
                + '<div class="card-head"><span class="label">' + prayer.name + ' · ' + formatTime(at) + '</span></div>'
                + '<h2>ولا يهمك… إيه اللي خلّاك تأجلها؟</h2>'
                + '<p class="muted">مش بنحاسبك — عايزين نعرف إيه اللي بيوقفك عشان نسهّلها عليك.</p>'
                + '<div class="chips">'
                + CHECKIN_REASONS.map(function (r) {
                    return '<button class="chip" data-act="ask" data-key="' + key + '" data-answer="why" data-value="' + r.id + '">' + r.label + '</button>';
                }).join('')
                + '</div>'
                + '<button class="btn ghost small" data-act="ask" data-key="' + key + '" data-answer="why" data-value="skip">أقول بعدين</button>'
                + '</section>';
        }

        return '<section class="card checkin">'
            + '<div class="card-head"><span class="label">' + prayer.name + ' · ' + formatTime(at) + '</span></div>'
            + '<h2>قول الصراحة… صليت ولا لأ؟</h2>'
            + '<p class="muted">' + passedLabel(passed) + '. بينك وبين نفسك بس — مفيش حد شايف.</p>'
            + '<div class="chips"><button class="btn gold" data-act="ask" data-key="' + key + '" data-answer="yes">صليت الحمد لله</button>'
            + '<button class="btn ghost" data-act="ask" data-key="' + key + '" data-answer="no">لسه</button></div>'
            + '</section>';
    }
    return '';
}

/* ---------- ٩ب) السنن اللي بتتنسى ----------
   كل سنة ليها سويتش لوحدها وتنبيه واحد بس في اليوم، في وقت محسوب من نفس كود
   مواقيت الصلاة (مش وقت ثابت في الكود). مفيش تكرار ولا تنبيه بالليل. */
const SUNNAH = [
    { key: 'witr', name: 'الوتر', when: 'قبل النوم', hint: 'ركعة تختم بيها يومك' },
    { key: 'duha', name: 'الضحى', when: 'بعد الشروق', hint: 'ركعتين أول النهار' },
    { key: 'rawatib', name: 'الرواتب', when: 'قبل الظهر', hint: 'أربع قبل الظهر' },
];

function sunnahPref(key) {
    return (state.sunnah || {})[key] !== false;
}

/* المواعيد بتتحسب من نفس prayerTimes اللي التطبيق بيستخدمها */
function sunnahTimes(now) {
    const city = cityOf(state);
    const t = prayerTimes(now, city.lat, city.lng);
    const wrap = function (m) { return ((Math.round(m) % 1440) + 1440) % 1440; };
    /* الوتر: بعد العشاء بساعتين على الأقل، ومش قبل ١٠:٣٠ ومش بعد ١١:٣٠ — عشان مايجيش في نص الليل */
    const witr = Math.min(Math.max(t.isha + 120, 22 * 60 + 30), 23 * 60 + 30);
    return {
        witr: wrap(witr),
        duha: wrap(t.sunrise + 150),
        rawatib: wrap(t.dhuhr - 20),
    };
}

function sunnahCard() {
    const times = sunnahTimes(new Date());
    const rows = SUNNAH.map(function (item) {
        const on = sunnahPref(item.key);
        return '<div class="prayer-row">'
            + '<div><div class="prayer-name">' + item.name + '</div>'
            + '<div class="prayer-time">' + formatTime(times[item.key]) + ' · ' + item.when + '</div></div>'
            + '<div class="prayer-actions">'
            + '<button class="chip" data-act="sunnah" data-key="' + item.key + '" aria-pressed="' + (on ? 'true' : 'false')
            + '" style="' + (on ? 'color:var(--gold-deep);font-weight:700' : 'opacity:.65') + '">'
            + (on ? 'مفعّل' : 'مقفول') + '</button>'
            + '</div></div>';
    }).join('');
    return '<section class="card"><div class="card-head"><span class="label">السنن اللي بتتنسى</span>'
        + '<span class="muted">تنبيه واحد في اليوم</span></div>'
        + rows
        + '<p class="muted">اللي بيحافظ على السنن الرواتب بيتبني له بيت في الجنة — مرة واحدة وخلاص، من غير زن.</p>'
        + '</section>';
}

function todayView() {
    const now = new Date();
    const city = cityOf(state);
    const times = prayerTimes(now, city.lat, city.lng);
    const next = nextPrayer(now, city.lat, city.lng);
    const today = dateKey(now);
    const prayedToday = state.prayed[today] || [];
    const left = next.at.getTime() - now.getTime();
    const verse = todayVerses();

    const prayerRows = PRAYERS.map(function (prayer) {
        const isPrayer = prayer.key !== 'sunrise';
        const on = prayedToday.indexOf(prayer.key) >= 0;
        const remindOn = (state.prayerRemind || {})[prayer.key] !== false;
        const bell = isPrayer
            ? '<button class="bell' + (remindOn ? ' on' : '') + '" data-act="prem" data-key="' + prayer.key + '" aria-label="تنبيه ' + prayer.name + '">' + bellIcon(remindOn) + '</button>'
            : '';
        return '<div class="prayer-row">'
            + '<div><div class="prayer-name">' + prayer.name + '</div><div class="prayer-time">' + formatTime(times[prayer.key]) + '</div></div>'
            + '<div class="prayer-actions">' + bell
            + (isPrayer
                ? '<button class="check' + (on ? ' on' : '') + '" data-act="pray" data-key="' + prayer.key + '" aria-label="' + prayer.name + (on ? ': صلّيتها' : ': سجّلها') + '">✓</button>'
                : '<span class="check static" aria-hidden="true"></span>')
            + '</div></div>';
    }).join('');


    return '<div class="head">'
        + '<h1 class="app-title" data-act="tab" data-tab="profile" data-longpress="admin" role="button" tabindex="0" aria-label="الإعدادات">' + esc(APP_NAME) + '</h1>'
        + '<span class="sub">' + esc(todayLabel(now)) + '</span>'
        + '</div>'
        + offlineBar()
        + greetingLine()
        + installRow()
        + shareRow()
        + iosHelpCard()
        + (notifyEnabledHere() ? '' : pushPromptCard())
        + hero(state)
        + '<div class="card tight"><div class="card-head"><span class="label">' + (next.tomorrow ? 'فجر بكرة' : 'الصلاة الجاية') + '</span><span class="muted">' + esc(city.name) + '</span></div>'
        + '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px">'
        + '<h2 style="font-size:21px">' + next.name + '</h2>'
        + '<span style="font-size:30px;font-weight:700;color:var(--gold-deep)">' + formatTime(next.minutes) + '</span>'
        + '</div>'
        + '<p class="muted">' + countdownLabel(left) + '</p>'
        + '<button class="btn primary wide" data-act="praynow">صلّ الآن</button></div>'
        + askBlock(state, now, times)
        + '<section class="card"><div class="card-head"><span class="label">صلوات النهاردة</span><span class="badge">' + prayedToday.length + ' من 5</span></div>'
        + prayerRows
        + '</section>'
        + sunnahCard()
        + sectionsGrid()
        + '<section class="card"><div class="card-head"><span class="label">عدّاد الصدقة</span><span class="muted">النهاردة ' + (state.sadaqa[today] || 0) + ' مرة</span></div>'
        + '<div class="chips"><button class="btn gold small" data-act="sadaqa" data-delta="1">+ صدقة</button><button class="btn ghost small" data-act="sadaqa" data-delta="-1">رجّع</button></div></section>'
        + '<section class="card"><div class="card-head"><span class="label">آية اليوم</span></div>'
        + '<p class="verse">' + esc(verse.verse.text) + '</p><span class="source">' + esc(verse.verse.source) + '</span>'
        + '<div style="height:1px;background:var(--hairline)"></div>'
        + '<div class="card-head"><span class="label">حديث اليوم</span></div>'
        + '<p class="verse" style="font-size:16px">' + esc(verse.hadith.text) + '</p><span class="source">' + esc(verse.hadith.source) + '</span></section>';
}

/* ---------- ١٠) شاشة السبحة ---------- */
/* ---------- ٩أ) التعافي: قسم العفة — بياناته على الجهاز بس، ومش بيتزامن ---------- */
const RECOVERY_KEY = 'qatra.recovery.v1';
const RECOVERY_VERSION = 2;
const SACRED_MONTHS = [1, 7, 11, 12]; /* محرم، رجب، ذو القعدة، ذو الحجة */
const RECOVERY_AYAT = [
    { text: 'قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ ۚ ذَٰلِكَ أَزْكَىٰ لَهُمْ ۗ إِنَّ اللَّهَ خَبِيرٌ بِمَا يَصْنَعُونَ', source: 'سورة النور ٣٠' },
    { text: 'وَالَّذِينَ هُمْ لِفُرُوجِهِمْ حَافِظُونَ ۝ إِلَّا عَلَىٰ أَزْوَاجِهِمْ أَوْ مَا مَلَكَتْ أَيْمَانُهُمْ فَإِنَّهُمْ غَيْرُ مَلُومِينَ', source: 'سورة المؤمنون ٥-٦' },
    { text: 'وَلَا تَقْرَبُوا الزِّنَىٰ ۖ إِنَّهُ كَانَ فَاحِشَةً وَسَاءَ سَبِيلًا', source: 'سورة الإسراء ٣٢' },
    { text: 'يُرِيدُ اللَّهُ أَن يُخَفِّفَ عَنكُمْ ۚ وَخُلِقَ الْإِنسَانُ ضَعِيفًا', source: 'سورة النساء ٢٨' },
];
const RECOVERY_HADITHS = [
    { text: 'يا مَعْشَرَ الشباب، مَن استطاع منكم الباءةَ فليتزوَّج، فإنه أغضُّ للبصر وأحصنُ للفرج، ومن لم يستطع فعليه بالصوم فإنه له وِجاء', source: 'متفق عليه — البخاري ٥٠٦٥، مسلم ١٤٠٠' },
    { text: 'ثلاثةٌ حقٌّ على الله عَونُهم: المُجاهد في سبيل الله، والمُكاتب الذي يريد الأداء، والنَّاكح الذي يريد العفاف', source: 'الترمذي ١٦٥٤ — حسن' },
    { text: 'ما تركتُ بعدي فتنةً أضرَّ على الرجال من النساء', source: 'متفق عليه — البخاري ٥٠٩٠، مسلم ٢٧٤٠' },
];
const RECOVERY_STEPS = [
    'اقفل الطريق من أوله: شيل التطبيقات والحسابات اللي بتوصلك للمحفزات، ومتسيبش لنفسك باب مفتوح.',
    'املأ الفراغ: رياضة، شغل، قراية، قعدة مع أصحاب. الفراغ هو الخطر الحقيقي مش الشهوة.',
    'صوم الاثنين والخميس، ولو مش قادر صوم أي يوم — الصوم بيكسر الشهوة زي ما الحديث قال.',
    'لما الفكرة تيجي: قوم من مكانك فورًا، اتوضى، واخرج من الأوضة. غيّر المكان يتغير الحال.',
    'نام بدري وحط الموبايل بعيد عن السرير. أغلب اللي بيحصل بيحصل في آخر الليل.',
    'ادعي وقت الضعف: «اللهم إني أعوذ بك من منكرات الأخلاق والأعمال والأهواء» — الترمذي ٣٥٩١.',
];
const SACRED_AYAH = { text: 'إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ ۚ فَلَا تَظْلِمُوا فِيهِنَّ أَنفُسَكُمْ', source: 'سورة التوبة ٣٦' };

/* محتوى اليوم: بيتغيّر لوحده كل يوم من تاريخ الجهاز، وفي الشهر الحر بنستخدم النسخة الأشدد */
const RECOVERY_AYAT_SACRED = [
    SACRED_AYAH,
    { text: 'قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ ۚ ذَٰلِكَ أَزْكَىٰ لَهُمْ ۗ إِنَّ اللَّهَ خَبِيرٌ بِمَا يَصْنَعُونَ', source: 'سورة النور ٣٠' },
    { text: 'وَالَّذِينَ هُمْ لِفُرُوجِهِمْ حَافِظُونَ ۝ إِلَّا عَلَىٰ أَزْوَاجِهِمْ أَوْ مَا مَلَكَتْ أَيْمَانُهُمْ فَإِنَّهُمْ غَيْرُ مَلُومِينَ', source: 'سورة المؤمنون ٥-٦' },
    { text: 'وَلَا تَقْرَبُوا الزِّنَىٰ ۖ إِنَّهُ كَانَ فَاحِشَةً وَسَاءَ سَبِيلًا', source: 'سورة الإسراء ٣٢' },
];
const RECOVERY_HADITHS_SACRED = [
    { text: 'الزمانُ قد استدارَ كهيئتِه يومَ خلق اللهُ السماواتِ والأرض، السنةُ اثنا عشرَ شهرًا، منها أربعةٌ حُرُم', source: 'البخاري ٤٦٦٢' },
    { text: 'أفضلُ الصيامِ بعد رمضان شهرُ اللهِ المحرَّم', source: 'مسلم ١١٦٣' },
    { text: 'يا مَعْشَرَ الشباب، مَن استطاع منكم الباءةَ فليتزوَّج، فإنه أغضُّ للبصر وأحصنُ للفرج، ومن لم يستطع فعليه بالصوم فإنه له وِجاء', source: 'متفق عليه — البخاري ٥٠٦٥، مسلم ١٤٠٠' },
    { text: 'ثلاثةٌ حقٌّ على الله عَونُهم: المُجاهد في سبيل الله، والمُكاتب الذي يريد الأداء، والنَّاكح الذي يريد العفاف', source: 'الترمذي ١٦٥٤ — حسن' },
];
const RECOVERY_TIPS = [
    'شيل التطبيق اللي بيوصلك للمحفزات من غير ما تفكر — القرار بيتاخد مرة واحدة، مش كل مرة.',
    'املا الفراغ بحاجة بتشغل إيدك: جيم، شغل، أو مشوار مع صاحبك. الفراغ هو الخطر مش الشهوة.',
    'صوم النهاردة لو تقدر — الصوم بيكسر الشهوة أكتر من أي حاجة تانية.',
    'نام بدري وحط الموبايل بعيد عن السرير. أغلب اللي بيحصل بيحصل آخر الليل.',
    'لما الفكرة تيجي، غيّر المكان على طول: قوم، اتوضى، واطلع من الأوضة.',
    'قلل السوشيال ميديا اللي بتفتح الباب — الفيديو اللي بيبدأ عادي بيخلص مش عادي.',
    'اتكلم مع حد تثق فيه. اللي بيتقال بيخف، واللي بيتخبى بيكبر.',
    'اكتب في ورقة إيه اللي بتضعف قدامه بالظبط وإيه اللي بيحصل بعدين، واقراها المرة الجاية.',
    'اشرب مية ونام كفاية؛ التعب وقلة النوم بيضاعفوا الشهوة.',
    'متقارنش نفسك بحد. الطريق ده مش مسابقة، وكل واحد بيبدأ من مكان مختلف.',
    'خد يومك ساعة بساعة، ومتحاولش تخطط لسنة — خطط لبكرة.',
    'احفظ آية أو دعاء تقوله أول ما الفكرة تيجي؛ الكلام بيشغل العقل عن اللي بعده.',
    'قلل القعدة لوحدك في أوضة مقفولة، خصوصًا آخر الليل.',
    'لو وقعت، متسيبش اليوم كله. قوم، اتوضى، وصلي — الرجوع في نفس اليوم أقوى من الاستسلام.',
];
/* الابتعاد عن المحرمات: آية/حديث كل يوم + نصيحة قصيرة، بيدوروا لوحدهم */
const RECOVERY_HARAM = [
    { text: 'وَلَا يَغْتَب بَّعْضُكُم بَعْضًا ۚ أَيُحِبُّ أَحَدُكُمْ أَن يَأْكُلَ لَحْمَ أَخِيهِ مَيْتًا فَكَرِهْتُمُوهُ', source: 'سورة الحجرات ١٢' },
    { text: 'وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا', source: 'سورة البقرة ٢٧٥' },
    { text: 'وَاجْتَنِبُوا قَوْلَ الزُّورِ', source: 'سورة الحج ٣٠' },
    { text: 'وَلَا تَحْسَبَنَّ اللَّهَ غَافِلًا عَمَّا يَعْمَلُ الظَّالِمُونَ ۚ إِنَّمَا يُؤَخِّرُهُمْ لِيَوْمٍ تَشْخَصُ فِيهِ الْأَبْصَارُ', source: 'سورة إبراهيم ٤٢' },
    { text: 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا', source: 'سورة الإسراء ٢٣' },
    { text: 'وَلَا تَتَمَنَّوْا مَا فَضَّلَ اللَّهُ بِهِ بَعْضَكُمْ عَلَىٰ بَعْضٍ', source: 'سورة النساء ٣٢' },
    { text: 'إِنَّهُ لَا يُحِبُّ الْمُسْتَكْبِرِينَ', source: 'سورة النحل ٢٣' },
    { text: 'يَا أَيُّهَا النَّاسُ كُلُوا مِمَّا فِي الْأَرْضِ حَلَالًا طَيِّبًا وَلَا تَتَّبِعُوا خُطُوَاتِ الشَّيْطَانِ', source: 'سورة البقرة ١٦٨' },
    { text: 'وَلَا تُصَعِّرْ خَدَّكَ لِلنَّاسِ وَلَا تَمْشِ فِي الْأَرْضِ مَرَحًا', source: 'سورة لقمان ١٨' },
    { text: 'إنَّ الصِّدْقَ يَهْدِي إلى البِرِّ، وإنَّ البِرَّ يَهْدِي إلى الجَنَّةِ، وإنَّ الكَذِبَ يَهْدِي إلى الفُجُورِ', source: 'متفق عليه — البخاري ٦٠٩٤، مسلم ٢٦٠٧' },
    { text: 'لا يَدْخُلُ الجَنَّةَ مَن كانَ في قَلْبِهِ مِثْقالُ ذَرَّةٍ مِن كِبْرٍ', source: 'مسلم ٩١' },
    { text: 'المُسْلِمُ مَن سَلِمَ المُسْلِمُونَ مِن لِسانِهِ ويَدِهِ', source: 'متفق عليه — البخاري ١٠، مسلم ٤٠' },
];
const RECOVERY_HARAM_TIPS = [
    'ابدأ بالباب اللي إنت عارفه كويس — مش محتاج تغيّر حياتك النهاردة، محتاج تقفل باب واحد.',
    'لو الحاجة بتخاف حد يشوفها، دي إشارة كفاية إنها مش من الطريق الصح.',
    'مش كل حرام بيبان كبير؛ أغلبها بيبدأ نظرة أو كلمة أو دقيقة زيادة.',
    'الكلام في الناس أسهل ذنب بيرجع عليك وأنت مش واخد بالك — جرّب يوم كامل من غير غيبة.',
    'الفلوس الحرام مش بس ربا: حاجة مش من حقك، شغل مغشوش، أو حق حد مأخوذ.',
    'قبل ما تزعل من حد، اسأل نفسك: هو ده اللي نفسي حد يعمله معايا؟',
    'الحسد بيحرق صاحبه الأول — حوله لدعوة، والدعوة بتغيّر اللي جواك.',
    'سيب مكان الحرام قبل ما الفكرة تكبر؛ البعد المكاني أسهل من المقاومة.',
    'لو وقعت في حاجة، متسيبش اليوم كله وتقول «أنا خلاص»؛ قوم واتوضى وكمّل.',
    'قلل اللي بيعرّضك: قناة، حساب، صحبة بتسحبك. مش محتاج خصام، محتاج مسافة.',
    'خد قرار واحد صغير كل يوم، وبعد شهر هتلاقي طريق كامل اتغيّر.',
    'الستر حاجة تانية: لما تغلط، متحكيهوش لحد عشان تحس إنك أخف — بينك وبين ربنا أحسن.',
];
const HARAM_DOORS = ['غيبة ونميمة', 'كذب ولو هزار', 'حسد ومقارنة', 'فلوس مش حلال', 'عقوق', 'كبر ورياء'];

const RECOVERY_TIPS_SACRED = [
    'في الشهر الحر الهدف يوم بيوم: مفيش «مرة واحدة بس».',
    'زوّد صومك في الشهر الحر — يومين في الأسبوع على الأقل.',
    'اقفل كل باب بيوصلك للمحفزات النهاردة، مش بكرة.',
    'لو الفكرة جت، قوم على طول وصلي ركعتين — الشهر الحر مش وقت تهاون.',
    'راجع يومك قبل ما تنام: إيه اللي قرّبك من الحاجة دي، وإيه اللي هتعمله بكرة.',
    'ادعي في سجودك: «اللهم إني أعوذ بك من منكرات الأخلاق والأعمال والأهواء».',
    'ابعد عن السهر والقعدة لوحدك في الشهر الحر تحديدًا.',
    'لو وقعت، متستمرش: قوم في نفس الساعة وارجع للطريق — الرجوع في الشهر الحر أحسن من الاستمرار.',
];

/* رقم اليوم من تاريخ الجهاز — بيتغيّر عند ١٢ بالليل من غير سيرفر */
function recoveryDay(date) {
    const start = new Date(2020, 0, 1);
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const number = Math.round((day.getTime() - start.getTime()) / 86400000);
    return number < 0 ? 0 : number;
}

function recoveryPick(list, seed, offset) {
    return list[(seed + offset) % list.length];
}

let recovery = loadRecovery();

function loadRecovery() {
    try {
        const raw = localStorage.getItem(RECOVERY_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        /* v2: القسم بيظهر افتراضيًا لكل الناس. اللي كان مخفيه بيتفتح مرة واحدة
           عند أول تحميل للنسخة دي، وبعد كده الزرار شغال عادي لو حب يخبيه تاني. */
        if (parsed && parsed.v !== RECOVERY_VERSION) {
            return { hidden: false, days: parsed.days || {}, v: RECOVERY_VERSION };
        }
        return { hidden: false, days: (parsed && parsed.days) || {}, v: RECOVERY_VERSION };
    } catch (e) {
        return { hidden: false, days: {}, v: RECOVERY_VERSION };
    }
}

/* التخزين هنا على الجهاز بس — مش بيدخل state ولا persist ولا فايربيز */
function saveRecovery() {
    try { localStorage.setItem(RECOVERY_KEY, JSON.stringify({ hidden: false, days: recovery.days || {}, v: RECOVERY_VERSION })); } catch (e) {}
}

function sacredNow() {
    const parts = hijriParts(new Date());
    const month = parts.month || 0;
    return {
        sacred: SACRED_MONTHS.indexOf(month) >= 0,
        month: month,
        name: HIJRI_MONTHS[month - 1] || '',
        day: parts.day,
        year: parts.year,
    };
}

function recoveryView() {
    const info = sacredNow();
    const today = dateKey(new Date());
    const doneToday = !!recovery.days[today];
    const streak = streakOf(recovery.days);
    const total = Object.keys(recovery.days).length;
    const seed = recoveryDay(new Date());
    const sacred = info.sacred;
    const ayah = recoveryPick(sacred ? RECOVERY_AYAT_SACRED : RECOVERY_AYAT, seed, 0);
    const hadith = recoveryPick(sacred ? RECOVERY_HADITHS_SACRED : RECOVERY_HADITHS, seed, 1);
    const tip = recoveryPick(sacred ? RECOVERY_TIPS_SACRED : RECOVERY_TIPS, seed, 2);
    const haram = recoveryPick(RECOVERY_HARAM, seed, 3);
    const haramTip = recoveryPick(RECOVERY_HARAM_TIPS, seed, 4);
    const head = '<div class="head"><button class="back" data-act="tab" data-tab="today">‹ رجوع</button>'
        + '<h1>التعافي</h1><span class="sub">عفة وستر · خطوة كل يوم</span></div>';
    const strip = sacred
        ? '<div class="sacred-strip">شهر حر · ' + esc(info.name) + ' ' + esc(String(info.year)) + ' — ثوابه أعظم، والهدف فيه أشد: التزام يوم بيوم</div>'
        : '';
    const todayCard = '<section class="card today-card' + (sacred ? ' sacred' : '') + '">'
        + '<div class="card-head"><span class="label">النهاردة</span><span class="badge">' + esc(String(info.day)) + ' ' + esc(info.name) + '</span></div>'
        + strip
        + '<div class="card-head"><span class="label">آية اليوم</span></div>'
        + '<p class="verse" style="font-size:16px">' + esc(ayah.text) + '</p><span class="source">' + esc(ayah.source) + '</span>'
        + '<div style="height:1px;background:var(--hairline);margin:14px 0"></div>'
        + '<div class="card-head"><span class="label">حديث اليوم</span></div>'
        + '<p class="verse" style="font-size:15px">' + esc(hadith.text) + '</p><span class="source">' + esc(hadith.source) + '</span>'
        + '<div style="height:1px;background:var(--hairline);margin:14px 0"></div>'
        + '<div class="card-head"><span class="label">نصيحة اليوم</span></div>'
        + '<p class="verse" style="font-size:15px">' + esc(tip) + '</p>'
        + (sacred ? '' : '<p class="muted">الأشهر الحرم: محرم ورجب وذو القعدة وذو الحجة — بنشدّد فيها الهدف لوحدها، والقسم بيغيّر نسخته لوحده أول ما الشهر يتغيّر.</p>')
        + '</section>';
    const haramCard = '<section class="card"><div class="card-head"><span class="label">ابعد عن المحرمات</span>'
        + '<span class="badge">باب كل يوم</span></div>'
        + '<p class="verse" style="font-size:15px">' + esc(haram.text) + '</p><span class="source">' + esc(haram.source) + '</span>'
        + '<div style="height:1px;background:var(--hairline);margin:14px 0"></div>'
        + '<div class="card-head"><span class="label">نصيحة اليوم</span></div>'
        + '<p class="verse" style="font-size:15px">' + esc(haramTip) + '</p>'
        + '<div style="height:1px;background:var(--hairline);margin:14px 0"></div>'
        + '<div class="card-head"><span class="label">أبواب سهلة نتغافل عنها</span></div>'
        + '<div class="chips">' + HARAM_DOORS.map(function (door) {
            return '<span class="chip">' + esc(door) + '</span>';
        }).join('') + '</div>'
        + '<p class="muted">مش قائمة حصر، ومش بنحاسب حد — بس كل باب بتقفله بيفرّق.</p>'
        + '</section>';
    const counter = '<section class="card"><div class="card-head"><span class="label">عدّاد الأيام</span>'
        + '<span class="badge">' + (sacred ? 'هدف الشهر الحر: يوم بيوم' : 'هدفك: اللي تقدر عليه') + '</span></div>'
        + '<div class="recovery-count"><b>' + esc(latn(streak)) + '</b><span>يوم متواصل</span></div>'
        + '<p class="muted">' + (total ? 'إجمالي ' + esc(latn(total)) + ' يوم سجّلتها' : 'لسه مفيش أيام مسجّلة — أول يوم بيبدأ بدوسة') + '</p>'
        + '<div class="chips">'
        + (doneToday
            ? '<button class="btn gold small" data-act="recovery-undo">✓ عدّيتها النهاردة — رجّع</button>'
            : '<button class="btn primary wide" data-act="recovery-done">عدّيت النهاردة</button>')
        + '</div></section>';
    const ayat = RECOVERY_AYAT.map(function (item) {
        return '<div style="margin-bottom:12px"><p class="verse" style="font-size:16px">' + esc(item.text) + '</p>'
            + '<span class="source">' + esc(item.source) + '</span></div>';
    }).join('<div style="height:1px;background:var(--hairline)"></div>');
    const hadiths = RECOVERY_HADITHS.map(function (item) {
        return '<div style="margin-bottom:12px"><p class="verse" style="font-size:15px">' + esc(item.text) + '</p>'
            + '<span class="source">' + esc(item.source) + '</span></div>';
    }).join('<div style="height:1px;background:var(--hairline)"></div>');
    const steps = '<ol class="recovery-steps">' + RECOVERY_STEPS.map(function (item) {
        return '<li>' + esc(item) + '</li>';
    }).join('') + '</ol>';
    return head + todayCard + haramCard + counter
        + '<section class="card"><div class="card-head"><span class="label">آيات العفة</span></div>' + ayat + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">أحاديث</span></div>' + hadiths + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">خطوات عملية</span></div>' + steps + '</section>'
        + '<p class="muted">كل اللي في القسم ده محفوظ على موبايلك بس — مش بيتزامن مع السيرفر ولا بيظهر لأي حد.</p>';
}

/* ---------- ٩ب) شبكة الأقسام (بدل شريط التابات) ---------- */
const SECTIONS = [
    { id: 'kids', name: 'تعلّم الصلاة', meta: 'وضوء وصلاة خطوة بخطوة، ونجوم', wide: true },
    { id: 'salah', name: 'أذكار بعد الصلاة', meta: 'تسبيح وآية الكرسي', wide: true },
    { id: 'tasbih', name: 'السبحة', meta: '٣٣ قطرة والوعاء' },
    { id: 'adhkar', name: 'الأذكار', meta: 'وردك اليومي' },
    { id: 'quran', name: 'القرآن', meta: '١١٤ سورة وتلاوة' },
    { id: 'qibla', name: 'القبلة', meta: 'اتجاه الكعبة' },
    { id: 'calendar', name: 'التقويم', meta: 'هجري وميلادي' },
    { id: 'khatma', name: 'الختمة', meta: 'خطة الورد' },
    { id: 'tips', name: 'نصائح', meta: 'آيات وأحاديث' },
    { id: 'recovery', name: 'التعافي', meta: 'عفة وستر' },
    { id: 'dua', name: 'أدعية', meta: 'مأثورة بمصادرها' },
    { id: 'about', name: 'عن التطبيق', meta: 'نبذة ومشاركة' },
];

/* ---------- بار التنقل السفلي (موبايل) ---------- */
const NAV_TABS = [
    { id: 'today', name: 'الرئيسية' },
    { id: 'adhkar', name: 'الأذكار' },
    { id: 'quran', name: 'القرآن' },
    { id: 'khatma', name: 'الختمة' },
    { id: 'profile', name: 'الملف' }
];

function navBar() {
    return '<nav class="nav-bar" aria-label="التنقل السريع">' + NAV_TABS.map(function (item) {
        const on = item.id === tab;
        return '<button class="nav-item' + (on ? ' on' : '') + '" data-act="tab" data-tab="' + item.id + '"'
            + (on ? ' aria-current="page"' : '') + '>'
            + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TAB_ICONS[item.id] || '') + '</svg>'
            + '<span>' + item.name + '</span></button>';
    }).join('') + '</nav>';
}

function sectionsGrid() {
    /* الملف والإدارة مش كروت في الشبكة: الملف بيتفتح من عنوان التطبيق فوق، والإدارة من #admin */
    const items = SECTIONS;
    const prog = salahProgress();
    const percent = Math.round((prog.done / prog.total) * 100);
    return '<div class="grid">' + items.map(function (item) {
        const extra = item.id === 'salah'
            ? '<span class="grid-prog"><span class="mini-bar"><i style="width:' + percent + '%"></i></span><span class="grid-prog-n">' + latn(prog.done) + '/' + latn(prog.total) + '</span></span>'
            : item.id === 'kids'
                ? '<span class="grid-prog"><span class="grid-prog-n">' + kidsStar() + latn(state.kids && state.kids.list ? kidsStars(kidsKid()) : 0) + '/' + latn(KIDS_TOTAL) + '</span></span>'
                : '';
        return '<button class="grid-card' + (item.wide ? ' wide' : '') + '" data-act="tab" data-tab="' + item.id + '">'
            + '<span class="grid-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TAB_ICONS[item.id] || '') + '</svg></span>'
            + '<span class="grid-name">' + item.name + '</span>'
            + '<span class="grid-meta">' + item.meta + '</span>'
            + extra
            + '<span class="grid-chev">‹</span>'
            + '</button>';
    }).join('') + '</div>';
}

/* ---------- ٩ج-٢) كارت تطبيق أندرويد ----------
   بيظهر لمستخدم أندرويد بس، وجوّه المتصفح مش وهوه مثبّت أو جوه تطبيق الأندرويد. */
/* رابط التطبيق ثابت مايتغيرش: sakina.apk بيتحدّث بنفس الاسم مع كل نسخة،
   فالرابط اللي بيتبعت للناس بيفضل شغال وبيجيب آخر نسخة. */
const ANDROID_APK = 'sakina.apk';

function androidCard() {
    const ua = String((navigator && navigator.userAgent) || '');
    if (!/Android/i.test(ua)) return '';
    if (window.SakinaNative) return '';
    if (navigator.standalone === true) return '';
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return '';
    const action = inAppBrowser()
        ? '<button class="btn gold small" data-act="open-chrome">افتح في كروم الأول</button>'
        : '<a class="btn gold small" style="text-decoration:none" href="' + ANDROID_APK + '" download>نزّل التطبيق</a>';
    return '<section class="card"><div class="card-head"><span class="label">تطبيق أندرويد</span>'
        + '<span class="badge">2.1.1</span></div>'
        + '<p class="muted">إشعارات الصلاة بتوصل والتطبيق مقفول — زي أي تطبيق على الموبايل. المتصفح لوحده مش بيعمل كده.</p>'
        + '<div class="chips">' + action + '</div>'
        + '<p class="muted">مش من جوجل بلاي، فهيطلب منك تسمح بالتثبيت مرة واحدة. التطبيق والمتصفح منفصلين، فبيبدأ من جديد.</p>'
        + '</section>';
}

/* ---------- ٩ج) شاشة الملف: بياناتك والإعدادات ---------- */
function profileView() {
    const me = state.user || { name: '', phone: '' };
    return '<div class="head"><h1>الملف</h1><span class="sub">' + esc(me.name) + '</span></div>'
        + '<section class="card"><div class="card-head"><span class="label">المدينة</span><span class="badge">' + esc(cityOf().name) + '</span></div>'
        + '<p class="muted">مواقيت الصلاة محسوبة على بلصفورة، سوهاج — ثابتة في التطبيق.</p>'
        + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">أذان الحرم المكي</span>'
        + '<button class="chip' + (state.adhanSound ? ' active' : '') + '" data-act="adhan-toggle">' + (state.adhanSound ? 'لوحده' : 'مقفول') + '</button></div>'
        + '<div class="chips"><button class="btn gold small" data-act="adhan-play">▶ شغّل</button>'
        + '<button class="btn ghost small" data-act="adhan-stop">■ وقف</button></div></section>'
        + (pushReady()
            ? pushCard()
            : '')
        + androidCard()
        + '<section class="card tight"><div class="card-head"><span class="label">التطبيق</span><span class="badge">' + syncShort() + '</span></div>'
        + '<div class="chips">' + (inAppBrowser()
            ? '<button class="btn gold small" data-act="open-chrome">افتح في كروم</button>'
            : '<button class="btn gold small" data-act="install">ثبّت على الشاشة</button>')
        + (pushReady() ? '<button class="btn ghost small" data-act="notify">فعّل الإشعارات</button>' : '')
        + '<button class="btn ghost small" data-act="wipe">امسح بياناتي</button></div></section>';
}

/* ---------- ١٠) شاشة السبحة: ٣٣ قطرة على حبل، والوعاء تحتها ---------- */
const ROUND = 33;
let dropAnim = null;
let roundFlash = 0;

function dropPos(t) {
    return { x: 12 + 296 * t, y: 22 + 70 * t * (1 - t) };
}

function pilePoint(index) {
    const rows = [7, 6, 5, 5, 4, 3, 3];
    let left = index;
    let row = 0;
    while (row < rows.length - 1 && left >= rows[row]) {
        left -= rows[row];
        row += 1;
    }
    const count = rows[row];
    return { x: 160 - ((count - 1) * 10.6) / 2 + left * 10.6, y: 205 - row * 9.6 };
}

const DROP_PATH = 'M0 -7.4 C3.1 -2.6 5 0.4 5 2.9 A5 5 0 1 1 -5 2.9 C-5 0.4 -3.1 -2.6 0 -7.4 Z';

function dropShape(x, y) {
    return '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')">'
        + '<path d="' + DROP_PATH + '" fill="url(#t-gold)" stroke="rgba(249,231,182,0.45)" stroke-width="0.6"/></g>';
}

function tasbihScene() {
    const inRound = (state.count || 0) % ROUND;
    const flying = dropAnim && Date.now() - dropAnim.at < 760;
    const flash = roundFlash && Date.now() - roundFlash < 1700;
    let shown = flying ? dropAnim.prevShown : inRound;
    if (flash) shown = ROUND;

    const pending = Math.max(0, ROUND - shown);
    let drops = '';
    for (let k = 0; k < pending; k++) {
        const point = dropPos((k + 0.5) / pending);
        if (flying && k === 0) {
            const to = pilePoint(shown);
            drops += '<g transform="translate(' + point.x.toFixed(1) + ',' + point.y.toFixed(1) + ')">'
                + '<g class="droplet-fly" style="--dx:' + (to.x - point.x).toFixed(1) + 'px;--dy:' + (to.y - point.y).toFixed(1) + 'px">'
                + '<path d="' + DROP_PATH + '" fill="url(#t-gold)"/></g></g>';
        } else {
            drops += dropShape(point.x, point.y);
        }
    }

    let beads = '';
    for (let i = 0; i < shown; i++) {
        const bead = pilePoint(i);
        beads += '<circle cx="' + bead.x.toFixed(1) + '" cy="' + bead.y.toFixed(1) + '" r="4.3" fill="url(#t-gold)"/>';
    }

    return '<svg viewBox="0 0 320 250" role="img" aria-label="حبل فيه ' + pending + ' قطرة، والوعاء فيه ' + shown + '">'
        + '<defs>'
        + '<linearGradient id="t-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f9e7b6"/><stop offset="45%" stop-color="#dcb058"/><stop offset="100%" stop-color="#a87c28"/></linearGradient>'
        + '<linearGradient id="t-gold-soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0d79a"/><stop offset="100%" stop-color="#b8892f"/></linearGradient>'
        + '<linearGradient id="t-string" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#a87c28" stop-opacity="0.2"/><stop offset="50%" stop-color="#f0d79a" stop-opacity="0.9"/><stop offset="100%" stop-color="#a87c28" stop-opacity="0.2"/></linearGradient>'
        + '<radialGradient id="t-glass" cx="0.38" cy="0.24" r="0.85"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.24"/><stop offset="45%" stop-color="#ffe9bf" stop-opacity="0.08"/><stop offset="100%" stop-color="#1c0409" stop-opacity="0.4"/></radialGradient>'
        + '<radialGradient id="t-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stop-color="#f0d79a" stop-opacity="0.22"/><stop offset="100%" stop-color="#f0d79a" stop-opacity="0"/></radialGradient>'
        + '</defs>'
        + '<path d="M12 22 Q160 92 308 22" fill="none" stroke="url(#t-string)" stroke-width="1.4"/>'
        + drops
        + '<ellipse cx="160" cy="172" rx="78" ry="52" fill="url(#t-glow)"/>'
        + '<path d="M116 128 C104 160, 108 206, 160 212 C212 206, 216 160, 204 128 Z" fill="url(#t-glass)" stroke="url(#t-gold-soft)" stroke-width="2.8"/>'
        + '<path d="M128 142 C121 166, 125 192, 139 204" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="3.4" stroke-linecap="round"/>'
        + beads
        + '<ellipse cx="160" cy="128" rx="44" ry="8" fill="#2b060e" fill-opacity="0.32"/>'
        + '<ellipse cx="160" cy="128" rx="44" ry="8" fill="none" stroke="url(#t-gold-soft)" stroke-width="2.8"/>'
        + '<path d="M130 210 L190 210 L182 226 L138 226 Z" fill="url(#t-gold)" opacity="0.94"/>'
        + '<ellipse cx="160" cy="226" rx="22" ry="4" fill="#a87c28" opacity="0.45"/>'
        + '</svg>';
}

/* ---------- السبحة بالصوت ----------
   المسار الأول: جسر أصلي في تطبيق أندرويد (window.SakinaVoice) — بيبعت نص اللي
   اتسمع و«hit» جاهزة، والصفحة هي اللي بتعدّ وتدير الجولات.
   المسار التاني: Web Speech API في المتصفح — بيحتاج نت.
   لو مفيش ولا واحد، الكارت بيختفي خلاص ومفيش زرار بيعمل حاجة. */
let voice = { mode: 'none', listening: false, permission: 'prompt', engine: '', err: '', heard: '', hits: 0, wantOn: false, lastUtt: '', paused: false };
let voiceRec = null;

function voiceBridge() {
    try {
        if (typeof window === 'undefined' || !window.SakinaVoice) return null;
        const b = window.SakinaVoice;
        if (typeof b.start !== 'function') return null;
        /* الجسر بيقول بنفسه لو الجهاز بيدعم */
        if (typeof b.isSupported === 'function') {
            try {
                const sup = b.isSupported();
                if (sup === false || sup === 'false') return null;
                if (typeof sup === 'string' && sup.charAt(0) === '{') {
                    const obj = JSON.parse(sup);
                    if (obj && obj.supported === false) return null;
                }
            } catch (e) {}
        }
        if (typeof window.SakinaVoiceSupported === 'boolean' && window.SakinaVoiceSupported === false) return null;
        return b;
    } catch (e) {}
    return null;
}

function voiceWebSR() {
    try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR) return SR;
    } catch (e) {}
    return null;
}

function voiceMode() {
    if (voiceBridge()) return 'native';
    if (voiceWebSR() && navigator.onLine !== false) return 'web';
    return 'none';
}

/* مطابقة: بنشيل التشكيل والهمزات ونقارن */
function voiceNorm(text) {
    return plainArabic(text)
        .replace(/[إأآا]/g, 'ا')
        .replace(/[ىي]/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^\u0621-\u064a\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function voiceCurrentPhrase() {
    const item = TASBIH.find(function (x) { return x.value === state.dhikr; }) || TASBIH[0];
    return voiceNorm(item.label);
}

function voiceMatched(text) {
    const said = voiceNorm(text);
    const want = voiceCurrentPhrase();
    if (!said || !want) return false;
    if (said.indexOf(want) >= 0) return true;
    /* «سبحان الله وبحمده» لازم تتطابق مع اللي هو مختاره، لكن لو قال جزء من
       الذكر الطويل بنقبله برضه لو أول كلمتين متطابقتين */
    const head = want.split(' ').slice(0, 2).join(' ');
    return head.length > 5 && said.indexOf(head) >= 0;
}

function voiceOnResult(text) {
    if (!text) return;
    voice.heard = String(text).slice(0, 80);
    if (voiceMatched(text)) {
        voice.hits++;
        tapTasbih();
    } else {
        render();
    }
}

/* كل الجملة المسموعة ليها رقم utt واحد: البريدج بيبعت partial كذا مرة
   بنفس الرقم وبعدهم result بنفس الرقم كمان. عشان كده بنعدّ مرة واحدة بس
   لأول hit:true في كل utt جديد، وأي حاجة تانية بنفس الرقم بتتطنّش. */
function voiceCountOnce(d) {
    const utt = d && d.utt !== undefined && d.utt !== null ? String(d.utt) : '';
    if (utt) {
        if (utt === voice.lastUtt) return false;
        voice.lastUtt = utt;
        return true;
    }
    /* جسر قديم مابيبعتش utt: بنعدّ على النتيجة النهائية بس */
    return d && d.type === 'result';
}

function voiceHandle(detail) {
    try {
        const d = detail || {};
        if (d.type === 'status') {
            voice.listening = !!d.listening;
            if (d.engine) voice.engine = String(d.engine);
        } else if (d.type === 'result' || d.type === 'partial') {
            if (d.text) voice.heard = String(d.text).slice(0, 80);
            if (d.hit === true) {
                if (voiceCountOnce(d)) voiceOnResult(d.text || '');
                else render();
            } else {
                render();
            }
        } else if (d.type === 'permission') {
            voice.permission = String(d.permission || 'prompt');
            if (voice.permission !== 'granted') voice.wantOn = false;
        } else if (d.type === 'error') {
            voice.err = String(d.code || 'error');
            if (d.code === 'no-permission' || d.code === 'permission') voice.wantOn = false;
        } else if (d.type === 'stopped') {
            voice.listening = false;
            /* التطبيق بيوقف السماع لما يروح للخلفية (عشان الميكروفون مايفضلش
               شغال في جيب حد). لو هو كان سايبه شغال، بنرجّعه لما يرجع. */
            if (String(d.reason || '') === 'pause') voice.paused = true;
            else if (String(d.reason || '') === 'user') voice.wantOn = false;
        }
        render();
    } catch (e) {}
}

if (typeof window !== 'undefined' && !window.__voiceHooked) {
    window.__voiceHooked = true;
    document.addEventListener('sakina-voice', function (event) { voiceHandle(event.detail); });
    window.SakinaVoiceOnEvent = function (detail) { voiceHandle(detail); };
}

function voiceStart(fromUser) {
    voice.mode = voiceMode();
    if (voice.mode === 'none') return;
    if (fromUser) voice.wantOn = true;
    voice.err = '';
    if (voice.mode === 'native') {
        try {
            const bridge = voiceBridge();
            try {
                const st = JSON.parse(bridge.status() || '{}');
                if (st && st.permission) voice.permission = String(st.permission);
                if (st && st.engine) voice.engine = String(st.engine);
            } catch (e) {}
            if (voice.permission === 'prompt' && typeof bridge.requestPermission === 'function') {
                try { bridge.requestPermission(); } catch (e) {}
            }
            const res = JSON.parse(bridge.start() || '{}');
            voice.listening = !!res.started;
            if (!res.started) voice.err = String(res.reason || 'unsupported');
        } catch (e) { voice.err = 'bridge'; }
        render();
        return;
    }
    /* مسار المتصفح */
    const SR = voiceWebSR();
    if (!SR) return;
    try {
        if (!voiceRec) {
            voiceRec = new SR();
            voiceRec.lang = 'ar-EG';
            voiceRec.continuous = true;
            voiceRec.interimResults = true;
            voiceRec.onresult = function (event) {
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const res = event.results[i];
                    const text = res[0] && res[0].transcript ? res[0].transcript : '';
                    if (res.isFinal) voiceOnResult(text);
                    else { voice.heard = String(text).slice(0, 80); render(); }
                }
            };
            voiceRec.onerror = function (event) {
                voice.err = String(event.error || 'error');
                if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                    voice.permission = 'denied';
                    voice.wantOn = false;
                    voice.listening = false;
                }
                render();
            };
            voiceRec.onend = function () {
                voice.listening = false;
                /* المستخدم سايبه شغال وإحنا لسه في شاشة السبحة؟ نكمّل */
                if (voice.wantOn && tab === 'tasbih' && navigator.onLine !== false) {
                    try { voiceRec.start(); voice.listening = true; } catch (e) {}
                }
                render();
            };
        }
        voiceRec.start();
        voice.listening = true;
    } catch (e) {
        voice.err = 'start';
        voice.listening = false;
    }
    render();
}

function voiceStop(fromUser) {
    if (fromUser) { voice.wantOn = false; voice.paused = false; }
    try {
        if (voice.mode === 'native' && voiceBridge()) {
            voiceBridge().stop();
        } else if (voiceRec) {
            voiceRec.stop();
        }
    } catch (e) {}
    voice.listening = false;
    render();
}

function voiceCard() {
    const mode = voiceMode();
    if (mode === 'none') return '';
    voice.mode = mode;
    const on = voice.listening;
    const line = voice.err
        ? (voice.err === 'no-match' ? 'مسمعتش الذكر. قرّب الميكروفون واتكلم عادي.'
            : voice.err === 'network' ? 'العدّ بالصوت محتاج نت في المتصفح.'
                : voice.err === 'no-permission' || voice.err === 'not-allowed' || voice.permission === 'denied'
                    ? 'الميكروفون مقفول. اسمح له من إعدادات المتصفح أو التليفون.'
                    : 'العدّ بالصوت واقف دلوقتي.')
        : on
            ? (voice.heard ? 'سمعت: ' + esc(voice.heard) : 'بيسمع… قول «' + esc((TASBIH.find(function (x) { return x.value === state.dhikr; }) || TASBIH[0]).label) + '»')
            : 'تقدر تعدّ بصوتك من غير ما تلمس الشاشة.';
    return '<section class="card tight"><div class="card-head"><span class="label">العدّ بالصوت</span>'
        + '<span class="badge">' + (mode === 'native' ? 'التطبيق' : 'المتصفح') + '</span></div>'
        + '<p class="muted">' + line + '</p>'
        + '<div class="chips"><button class="btn ' + (on ? 'ghost' : 'gold') + ' small" data-act="voice-toggle">'
        + (on ? '■ وقف السماع' : '▶ اسمعني وأنا بعدّ') + '</button></div>'
        + '<p class="muted">' + (mode === 'web' ? 'في المتصفح ده محتاج نت. جوّه تطبيق أندرويد بيشتغل من غير نت.' : '') + '</p>'
        + '</section>';
}

function tapTasbih() {
    const before = (state.count || 0) % ROUND;
    dropAnim = { idx: before, prevShown: before, at: Date.now() };
    state.count = (state.count || 0) + 1;
    if (state.count % ROUND === 0) {
        roundFlash = Date.now();
        setTimeout(function () { roundFlash = 0; render(); }, 1750);
    }
    setTimeout(function () { dropAnim = null; render(); }, 700);
    const day = dateKey(new Date());
    const key = day + '|d-' + (state.dhikr || 'subhan');
    state.adhkar[key] = (state.adhkar[key] || 0) + 1;
    state = bump(state, 1);
    pulse = Date.now();
    persist();
    render();
}

function tasbihView() {
    const dhikr = TASBIH.find(function (item) { return item.value === state.dhikr; }) || TASBIH[0];
    const today = dateKey(new Date());
    const todayForDhikr = state.adhkar[today + '|d-' + dhikr.value] || 0;
    const inRound = (state.count || 0) % ROUND;
    const rounds = Math.floor((state.count || 0) / ROUND) + 1;
    const flash = roundFlash && Date.now() - roundFlash < 1700;
    return '<div class="head"><h1>السبحة</h1><span class="sub">دوس على القطرة تنزل في الوعاء</span></div>'
        + '<section class="card tight"><div class="chips">' + TASBIH.map(function (item) {
            return '<button class="chip' + (state.dhikr === item.value ? ' active' : '') + '" data-act="dhikr" data-value="' + item.value + '">' + item.label + '</button>';
        }).join('') + '</div></section>'
        + '<section class="card scene"><button class="tasbih-scene" data-act="tap" aria-label="' + dhikr.label + '، الوعاء فيه ' + inRound + ' من ' + ROUND + '">'
        + tasbihScene()
        + '<span class="scene-num">' + (flash ? ROUND : inRound) + '</span>'
        + '<span class="scene-hint">' + (flash ? 'الجولة خلصت، ربنا يتقبل' : 'من ' + ROUND + ' · الجولة ' + rounds) + '</span>'
        + '</button></section>'
        + '<section class="card tight"><div class="stat-row">'
        + '<div><b>' + todayForDhikr + '</b><span>النهاردة</span></div>'
        + '<div><b>' + state.total + '</b><span>إجمالي الذكر</span></div>'
        + '<div><b>' + (streakOf(state.days) || 0) + '</b><span>أيام ورا بعض</span></div>'
        + '</div>'
        + '<div class="chips"><button class="btn ghost small" data-act="reset">صفّر العدّاد</button></div></section>'
        + voiceCard();
}

/* ---------- ١١) شاشة الأذكار ---------- */
const ADHKAR_ICONS = {
    sunrise: '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 4v3"/><path d="M5.6 8.6l1.8 1.8"/><path d="M18.4 8.6l-1.8 1.8"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    bed: '<path d="M3 18V8"/><path d="M3 14h18v4"/><path d="M3 11h9a4 4 0 0 1 4 4"/>',
    mosque: '<path d="M12 3c3 2.6 4.5 4.4 4.5 6.3A4.5 4.5 0 0 1 12 13.8a4.5 4.5 0 0 1-4.5-4.5C7.5 7.4 9 5.6 12 3Z"/><path d="M4 21v-6h16v6"/><path d="M9.5 21v-3.2h5V21"/>',
    hands: '<path d="M7 20c-1.4-2.2-2-4.4-2-6.6V9.4a1.6 1.6 0 0 1 3.2 0V12"/><path d="M17 20c1.4-2.2 2-4.4 2-6.6V9.4a1.6 1.6 0 0 0-3.2 0V12"/><path d="M9 20h6"/>',
    book: '<path d="M12 6.5C10.2 5.3 8 4.8 4.5 5v13c3.5-.2 5.7.3 7.5 1.5 1.8-1.2 4-1.7 7.5-1.5V5C16 4.8 13.8 5.3 12 6.5Z"/><path d="M12 6.5v13"/>',
    bow: '<circle cx="12" cy="6" r="2.2"/><path d="M12 8.4V13l5 4"/><path d="M12 13l-4 3"/>',
    sujud: '<circle cx="7" cy="9" r="2"/><path d="M9 11c2 1.6 4.6 2.4 7.6 2.4H20"/><path d="M4 18h16"/>',
};

function icon(kind, cls) {
    const body = ADHKAR_ICONS[kind] || ADHKAR_ICONS.sun;
    return '<svg viewBox="0 0 24 24" class="' + (cls || 'ic') + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
}

function bellIcon(on) {
    return '<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        + '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.4 2.3H4.6L6 16.5Z"/>'
        + '<path d="M10 21a2 2 0 0 0 4 0"/>'
        + (on ? '' : '<line x1="4" y1="4" x2="20" y2="20"/>')
        + '</svg>';
}

function setProgress(set, day) {
    let done = 0;
    set.items.forEach(function (item) {
        if ((state.adhkar[day + '|' + item.id] || 0) >= item.target) done += 1;
    });
    return { done: done, total: set.items.length };
}

function adhkarListView(today) {
    let doneAll = 0;
    let totalAll = 0;
    const rows = Object.keys(ADHKAR_SETS).map(function (key) {
        const set = ADHKAR_SETS[key];
        const prog = setProgress(set, today);
        doneAll += prog.done;
        totalAll += prog.total;
        const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
        return '<button class="set-row" data-act="adhkar-open" data-set="' + key + '">'
            + '<span class="set-icon">' + icon(set.icon) + '</span>'
            + '<span class="set-body">'
            + '<span class="set-name">' + esc(set.label) + '</span>'
            + '<span class="set-meta">قراءة اليوم ' + prog.done + '/' + prog.total + '</span>'
            + '<span class="mini-bar"><i style="width:' + pct + '%"></i></span>'
            + '</span>'
            + '<span class="set-chev">‹</span>'
            + '</button>';
    }).join('');
    const pctAll = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;
    return '<div class="head"><h1>الأذكار</h1><span class="sub">قراءة اليوم ' + doneAll + ' من ' + totalAll + '</span></div>'
        + '<section class="card tight"><div class="card-head"><span class="label">إنجاز النهاردة</span><span class="badge">' + pctAll + '%</span></div>'
        + '<div class="bar"><i style="width:' + Math.max(pctAll, 2) + '%"></i></div>'
        + '<p class="muted">' + (pctAll === 0
            ? 'لسه مابدأتش — أول مجموعة بتاخد دقيقة واحدة بس.'
            : 'كمّل اللي فاضل، والباقي بييجي مع الوقت.') + '</p></section>'
        + '<section class="card"><div class="card-head"><span class="label">المجموعات</span><span class="badge">' + Object.keys(ADHKAR_SETS).length + ' مجموعات</span></div>'
        + '<div class="set-list">' + rows + '</div></section>';
}

function adhkarView() {
    const today = dateKey(new Date());
    const set = ADHKAR_SETS[adhkarSet];
    if (!set) return adhkarListView(today);
    const prog = setProgress(set, today);
    const items = set.items.map(function (item) {
        const count = state.adhkar[today + '|' + item.id] || 0;
        const done = count >= item.target;
        const percent = Math.min(100, Math.round((count / item.target) * 100));
        return '<div class="dhikr"><div class="dhikr-text">' + esc(item.text) + '</div>'
            + '<div class="dhikr-foot"><span class="dhikr-count">' + Math.min(count, item.target) + '/' + item.target + '</span>'
            + '<div class="mini-bar"><i style="width:' + percent + '%"></i></div>'
            + '<button class="btn ' + (done ? 'ghost' : 'gold') + ' small" data-act="adhkar" data-id="' + item.id + '">' + (done ? 'خلص ✓' : 'اذكر') + '</button></div></div>';
    }).join('');
    const finished = prog.total > 0 && prog.done >= prog.total;
    const shareCard = finished
        ? '<section class="card share-card"><div class="card-head"><span class="label">خلصت ' + esc(set.label) + '</span>'
          + '<span class="badge">تم ✓</span></div>'
          + '<p class="verse" style="font-size:15.5px">ربنا يتقبل. تحب تشاركها مع أصحابك؟</p>'
          + '<div class="chips"><button class="btn gold small" data-act="share-card" data-label="' + esc(set.label) + '">صوّرها وشاركها</button></div>'
          + '</section>'
        : '';
    return '<div class="head"><button class="back" data-act="adhkar-back">‹ كل الأذكار</button>'
        + '<h1>' + esc(set.label) + '</h1><span class="sub">قراءة اليوم ' + prog.done + '/' + prog.total + '</span></div>'
        + '<section class="card">' + items + '</section>'
        + shareCard;
}

/* ---------- ١١أ-٤) عن التطبيق ---------- */
const ABOUT_LINES = [
    'مواقيت الصلاة والأذان، أذكار الصباح والمساء وقبل النوم، سبحة، ورد يومي من القرآن، ختمة، اتجاه القبلة، وأدعية مأثورة.',
    'بيوصلك إشعار وقت كل صلاة، وينفع تحطه على شاشة تليفونك زي أي تطبيق.',
    'برعاية سنتر سيجما التعليمي.',
    'تصميم يزيد أحمد.',
];

function aboutView() {
    const url = siteUrl();
    return '<div class="head"><h1>عن التطبيق</h1><span class="sub">' + esc(APP_NAME) + '</span></div>'
        + '<section class="card about-card">'
        + '<p class="about-title">' + esc(APP_NAME) + ' — رفيقك في الصلاة والذكر.</p>'
        + ABOUT_LINES.map(function (line) {
            const credit = line.indexOf('تصميم') === 0 ? ' credit' : '';
            return '<p class="about-line' + credit + '">' + esc(line) + '</p>';
        }).join('')
        + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">اللينك</span></div>'
        + '<p class="about-url">' + esc(url) + '</p>'
        + '<div class="chips"><button class="btn gold small" data-act="share">شارك التطبيق</button>'
        + '<button class="btn ghost small" data-act="copy-link">انسخ اللينك</button></div>'
        + '</section>';
}

/* ---------- ١١أ-٣) أدعية مأثورة ---------- */
const DUAS = [
    { id: 'travel', title: 'دعاء السفر', text: 'الله أكبر، الله أكبر، الله أكبر. سبحان الذي سخّر لنا هذا وما كنا له مقرنين، وإنا إلى ربنا لمنقلبون. اللهم إنا نسألك في سفرنا هذا البرّ والتقوى، ومن العمل ما ترضى. اللهم هوّن علينا سفرنا هذا واطوِ عنّا بُعده. اللهم أنت الصاحب في السفر، والخليفة في الأهل.', source: 'رواه مسلم (١٣٤٢)' },
    { id: 'mosque-in', title: 'دعاء دخول المسجد', text: 'اللهم افتح لي أبواب رحمتك.', source: 'رواه مسلم (٧١٣)' },
    { id: 'mosque-out', title: 'دعاء الخروج من المسجد', text: 'اللهم إني أسألك من فضلك.', source: 'رواه مسلم (٧١٣)' },
    { id: 'parents', title: 'دعاء للوالدين', text: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا.', source: 'سورة الإسراء، الآية ٢٤' },
    { id: 'rizq', title: 'دعاء الرزق', text: 'اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمّن سواك.', source: 'رواه الترمذي (٣٥٦٣)' },
    { id: 'sadness', title: 'دعاء الهمّ والحزن', text: 'اللهم إني عبدك، ابن عبدك، ابن أمتك، ناصيتي بيدك، ماضٍ فيّ حكمك، عدلٌ فيّ قضاؤك. أسألك بكل اسم سمّيت به نفسك، أو أنزلته في كتابك، أو علّمته أحدًا من خلقك، أن تجعل القرآن ربيع قلبي، ونور صدري، وجلاء حزني، وذهاب همّي.', source: 'رواه أحمد (٣٧١٢)، وصححه الألباني' },
    { id: 'healing', title: 'دعاء الشفاء', text: 'اللهم ربّ الناس، أذهِب البأس، اشفِ أنت الشافي، لا شافي إلا أنت.', source: 'رواه البخاري (٥٦٧٥)' },
    { id: 'distress', title: 'دعاء الكرب', text: 'لا إله إلا الله العظيم الحليم، لا إله إلا الله ربّ العرش العظيم، لا إله إلا الله ربّ السماوات وربّ الأرض، وربّ العرش الكريم.', source: 'رواه البخاري (٦٣٤٥)' },
    { id: 'worry', title: 'دعاء الاستخارة', text: 'اللهم إني أستخيرك بعلمك، وأستقدرك بقدرتك، وأسألك من فضلك العظيم، فإنك تقدر ولا أقدر، وتعلم ولا أعلم، وأنت علّام الغيوب.', source: 'رواه البخاري (١١٦٦)' },
];

let duaOpen = '';

function duaView() {
    if (duaOpen) {
        const dua = DUAS.find(function (d) { return d.id === duaOpen; });
        if (!dua) { duaOpen = ''; return duaView(); }
        return '<div class="head"><button class="back" data-act="dua-back">‹ كل الأدعية</button>'
            + '<h1>' + esc(dua.title) + '</h1></div>'
            + '<section class="card"><p class="verse" style="font-size:17px;line-height:2.1">' + esc(dua.text) + '</p>'
            + '<p class="muted" style="margin-top:10px">' + esc(dua.source) + '</p></section>';
    }
    const rows = DUAS.map(function (dua) {
        return '<button class="dua-row" data-act="dua-open" data-id="' + dua.id + '">'
            + '<span class="dua-title">' + esc(dua.title) + '</span>'
            + '<span class="dua-prev">' + esc(dua.text.slice(0, 46)) + '…</span>'
            + '<span class="grid-chev">‹</span></button>';
    }).join('');
    return '<div class="head"><h1>أدعية</h1><span class="sub">مأثورة بمصادرها</span></div>'
        + '<section class="card">' + rows + '</section>';
}

/* ---------- ١١أ-٢) صورة مشاركة بهوية التطبيق ---------- */

/* عنوان الموقع الحقيقي — بيتحسب من الصفحة نفسها (المجلد اللي فيه الشرطة الأخيرة)
   عشان يشتغل على الجذر وعلى /sakina/ وعلى أي دومين من غير ما نكتبه بالإيد. */
function sitePath() {
    try {
        const path = String(window.location.pathname || '/').replace(/[^/]*$/, '');
        return path || '/';
    } catch (e) {
        return '/';
    }
}

function siteUrl() {
    try { return window.location.origin + sitePath(); } catch (e) { return 'https://sakina-prayer.github.io/sakina/'; }
}

function siteHost() {
    try { return window.location.host + sitePath(); } catch (e) { return 'sakina-prayer.github.io/sakina/'; }
}

const SHARE_URL = siteHost();

function shareCardCanvas(label, when) {
    const W = 1080, H = 1350;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#3d161b');
    g.addColorStop(0.55, '#2a1013');
    g.addColorStop(1, '#1a0b0e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const halo = ctx.createRadialGradient(W / 2, H * 0.36, 30, W / 2, H * 0.36, 560);
    halo.addColorStop(0, 'rgba(211,169,79,.22)');
    halo.addColorStop(1, 'rgba(211,169,79,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    /* خيط الذكر: قوس ذهبي وفيه خرز */
    ctx.strokeStyle = 'rgba(211,169,79,.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(90, 300);
    ctx.quadraticCurveTo(W / 2, 200, W - 90, 300);
    ctx.stroke();
    for (let i = 0; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        const x = u * u * 90 + 2 * u * t * (W / 2) + t * t * (W - 90);
        const y = u * u * 300 + 2 * u * t * 200 + t * t * 300;
        ctx.beginPath();
        ctx.arc(x, y, i === 6 ? 13 : 8, 0, Math.PI * 2);
        ctx.fillStyle = i === 6 ? '#f0d79a' : 'rgba(211,169,79,.75)';
        ctx.fill();
    }

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f0d79a';
    ctx.font = '700 150px "Segoe UI", "Noto Kufi Arabic", "Cairo", Tahoma, sans-serif';
    ctx.fillText(APP_NAME, W / 2, H * 0.46);

    ctx.fillStyle = 'rgba(243,227,200,.86)';
    ctx.font = '600 54px "Segoe UI", "Noto Kufi Arabic", "Cairo", Tahoma, sans-serif';
    ctx.fillText('خلصت ' + label, W / 2, H * 0.55);

    ctx.fillStyle = 'rgba(243,227,200,.55)';
    ctx.font = '400 38px "Segoe UI", "Noto Kufi Arabic", "Cairo", Tahoma, sans-serif';
    ctx.fillText(when, W / 2, H * 0.61);

    ctx.strokeStyle = 'rgba(211,169,79,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 90, H * 0.66);
    ctx.lineTo(W / 2 + 90, H * 0.66);
    ctx.stroke();

    /* اللينك لاتيني — بنرسمه باتجاه LTR عشان مايتقلبش في وسط النص العربي */
    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#d3a94f';
    ctx.font = '600 40px "Segoe UI", "Noto Kufi Arabic", "Cairo", Tahoma, sans-serif';
    ctx.fillText(SHARE_URL, W / 2, H * 0.80);
    ctx.restore();
    ctx.direction = 'rtl';

    ctx.fillStyle = 'rgba(243,227,200,.45)';
    ctx.font = '400 32px "Segoe UI", "Noto Kufi Arabic", "Cairo", Tahoma, sans-serif';
    ctx.fillText('مواقيت الصلاة والأذكار', W / 2, H * 0.86);
    return c;
}

async function shareAdhkarCard(label) {
    try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (e) {}
    const when = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    const canvas = shareCardCanvas(label || 'الأذكار', when);
    const blob = await new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
    if (!blob) { flash = 'مش قادر أجهّز الصورة.'; render(); return; }
    const file = new File([blob], 'sakina.png', { type: 'image/png' });
    try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: APP_NAME, text: 'سَكينة — مواقيت وأذكار' });
            return;
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return;
    }
    try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sakina.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        flash = 'الصورة نزلت — تقدر تحطها ستوري.';
    } catch (e) {
        flash = 'مش قادر أحفظ الصورة.';
    }
    render();
}

/* ---------- ١١ب) نصائح دينية (بتتغير كل يوم لوحدها) ---------- */
let tipsFilter = 'all';
let tipsAll = false;

function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function dayNumber() {
    const now = new Date();
    return Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
}

/* نفس الاختيار لكل الناس في نفس اليوم، وبيتغير لوحده عند ١٢ بالليل. */
function dailyTips() {
    const want = { ayah: 3, hadith: 2, naseeha: 1 };
    const seed = dayNumber();
    const out = [];
    ['ayah', 'hadith', 'naseeha'].forEach(function (kind, gi) {
        const pool = TIPS.filter(function (tip) { return tip.kind === kind; });
        if (!pool.length) return;
        const rnd = mulberry32(seed * 97 + gi * 31 + 7);
        const order = pool.map(function (_, i) { return i; });
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(rnd() * (i + 1));
            const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
        }
        order.slice(0, Math.min(want[kind], pool.length)).forEach(function (i) { out.push(pool[i]); });
    });
    return out;
}

function tipsView() {
    const kinds = [
        { id: 'all', label: 'الكل' },
        { id: 'ayah', label: 'آيات' },
        { id: 'hadith', label: 'أحاديث' },
        { id: 'naseeha', label: 'نصائح' },
    ];
    const labelOf = { ayah: 'آية', hadith: 'حديث', naseeha: 'نصيحة' };
    const todaySet = dailyTips();
    const source = tipsAll ? TIPS : todaySet;
    const items = source.filter(function (tip) { return tipsFilter === 'all' || tip.kind === tipsFilter; });
    const cards = items.map(function (tip) {
        return '<div class="tip ' + tip.kind + '">'
            + '<span class="tip-kind">' + labelOf[tip.kind] + '</span>'
            + '<p class="tip-text">' + esc(tip.text) + '</p>'
            + '<span class="tip-ref">' + esc(tip.ref) + '</span></div>';
    }).join('');
    const sub = tipsAll
        ? 'كل النصائح · ' + TIPS.length + ' بمصادرها'
        : 'نصائح النهاردة · بتتغير لوحدها كل يوم ١٢ بالليل';
    return '<div class="head"><h1>نصائح دينية</h1><span class="sub">' + sub + '</span></div>'
        + '<section class="card tight"><div class="chips">' + kinds.map(function (kind) {
            return '<button class="chip' + (tipsFilter === kind.id ? ' active' : '') + '" data-act="tips-filter" data-kind="' + kind.id + '">' + kind.label + '</button>';
        }).join('') + '</div></section>'
        + '<section class="card">' + (cards || '<p class="muted">مفيش في التصنيف ده نهاردة.</p>') + '</section>'
        + '<section class="card tight"><button class="btn ghost wide" data-act="tips-all">'
        + (tipsAll ? 'رجّع نصائح النهاردة' : 'شوف كل الـ' + TIPS.length + ' نصيحة') + '</button></section>';
}

/* ---------- ١١ج) أذكار بعد الصلاة ---------- */
function salahCounts() {
    const today = dateKey(new Date());
    return SALAH_SEQ.map(function (item) {
        return Math.min(state.adhkar[today + '|' + item.id] || 0, item.times);
    });
}

function salahProgress() {
    const counts = salahCounts();
    const done = SALAH_SEQ.filter(function (item, i) { return counts[i] >= item.times; }).length;
    return { done: done, total: SALAH_SEQ.length };
}

function salahView() {
    const counts = salahCounts();
    const prog = salahProgress();
    const rows = SALAH_SEQ.map(function (item, i) {
        const count = counts[i];
        const done = count >= item.times;
        const percent = Math.min(100, Math.round((count / item.times) * 100));
        return '<div class="salah-row' + (done ? ' done' : '') + '">'
            + '<div class="salah-text">' + esc(item.text) + '</div>'
            + (item.verse ? '<p class="salah-verse">' + esc(item.verse) + '</p>' : '')
            + '<div class="salah-foot">'
            + '<span class="salah-count" dir="ltr">' + latn(count) + '/' + latn(item.times) + '</span>'
            + '<div class="mini-bar"><i style="width:' + percent + '%"></i></div>'
            + '<button class="btn ' + (done ? 'ghost' : 'gold') + ' small" data-act="salah" data-id="' + item.id + '">' + (done ? 'خلص ✓' : 'اذكر') + '</button>'
            + '</div>'
            + '<span class="tip-ref">' + esc(item.ref) + '</span></div>';
    }).join('');
    return '<div class="head"><h1>أذكار بعد الصلاة</h1><span class="sub">' + latn(prog.done) + ' من ' + latn(prog.total) + ' · بتبدأ من الأول كل يوم ١٢ بالليل</span></div>'
        + '<section class="card">' + rows + '</section>'
        + '<section class="card tight"><button class="btn ghost wide" data-act="salah-reset">ابدأ من الأول</button></section>';
}

/* ---------- ١٢) شاشة الختمة ---------- */
function khatmaView() {
    const today = dateKey(new Date());
    const start = state.khatmaStart || '';
    const perMonth = state.perMonth;
    const index = dayIndexOf(start, today);
    const juzList = perMonth > 0 && start ? juzForDay(index, perMonth) : [];
    const doneCount = Object.keys(state.khatmaDone || {}).filter(function (key) { return state.khatmaDone[key]; }).length;
    const percent = Math.min(100, Math.round((doneCount / JUZ_PER_KHATMA) * 100));
    const todayCard = juzList.length
        ? '<section class="card"><div class="card-head"><span class="label">ورد النهاردة</span><span class="badge">' + juzList.length + ' جزء</span></div>'
            + '<h2>' + esc(juzLabel(juzList)) + '</h2>'
            + '<p class="muted">حوالي ' + (juzList.length * PAGES_PER_JUZ) + ' صفحة · اليوم ' + (index + 1) + ' من الخطة</p>'
            + '<div class="chips">' + juzList.map(function (juz) {
                const done = state.khatmaDone && state.khatmaDone[juz];
                return '<button class="btn ' + (done ? 'ghost' : 'gold') + ' small" data-act="juzdone" data-juz="' + juz + '">' + (done ? 'الجزء ' + juz + ' خلص ✓' : 'خلصت الجزء ' + juz) + '</button>';
            }).join('') + '</div></section>'
        : '<section class="card"><div class="card-head"><span class="label">ورد النهاردة</span></div>'
            + '<p class="muted">اختار ختمة كام مرة في الشهر، والتطبيق هيقسّم عليك الورد لوحده.</p>'
            + '<button class="btn gold" data-act="startkhatma">ابدأ من النهاردة</button></section>';
    return '<div class="head"><h1>الختمة</h1><span class="sub">وردك من القرآن، مقسوم على أيام الشهر.</span></div>'
        + '<section class="card"><div class="card-head"><span class="label">عايز تختم كام مرة في الشهر؟</span></div><div class="chips">'
        + [0, 1, 2, 3].map(function (value) {
            return '<button class="chip' + (perMonth === value ? ' active' : '') + '" data-act="permonth" data-value="' + value + '">' + (value === 0 ? 'مقفول' : value === 1 ? 'مرة' : value === 2 ? 'مرتين' : 'تلاتة') + '</button>';
        }).join('') + '</div></section>'
        + todayCard
        + '<section class="card"><div class="card-head"><span class="label">الخطة</span><span class="badge">' + doneCount + ' من ' + JUZ_PER_KHATMA + ' جزء</span></div>'
        + '<div class="bar" style="background:rgba(36,26,23,0.08)"><i style="width:' + percent + '%"></i></div>'
        + '<p class="muted">' + (start ? 'بدأت ' + prettyDate(start) + (finishLabel(start, perMonth) ? ' · بتخلص ' + finishLabel(start, perMonth) : '') : 'لسه مبدأتش') + '</p>'
        + '</section>';
}

/* ---------- ١٣) شاشة المالك ---------- */
let adminStats = { state: 'idle' };
let adminSection = 'devices';

function loadAdminStats() {
    if (!isAdmin() || !HAS_FIREBASE || !window.firebase || !firebase.database) return;
    adminStats = { state: 'loading' };
    firebase.database().ref('push').once('value').then(function (snap) {
        const val = snap.val() || {};
        /* بنعدّ الأجهزة اللي فعّلت الإشعارات فعلًا: توكن موجود + التطبيق فتح عليها.
           الأجهزة اللي لسه مافتحتش أو قافلة الإشعارات مش بتتحسب. */
        let on = 0, today = 0;
        const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
        const list = [];
        Object.keys(val).forEach(function (k) {
            const rec = val[k] || {};
            const hasToken = !!(rec.subscription && rec.subscription.endpoint);
            if (hasToken && !rec.disabled && rec.seen) on++;
            if ((rec.seenAt || 0) >= dayAgo) today++;
            list.push({
                uid: k,
                name: (rec.name || '').trim(),
                on: hasToken && !rec.disabled,
                seen: !!rec.seen,
                seenAt: rec.seenAt || 0,
                savedAt: rec.savedAt || 0,
                nameAt: rec.nameAt || 0,
                city: rec.city || ''
            });
        });
        list.sort(function (a, b) { return (b.nameAt || b.savedAt || b.seenAt) - (a.nameAt || a.savedAt || a.seenAt); });
        adminStats = { state: 'ok', on: on, today: today, at: Date.now(), list: list };
        render();
    }).catch(function () {
        adminStats = { state: 'error' };
        render();
    });
}

function adminStatsCard() {
    if (!isAdmin()) return '';
    let body = '';
    if (adminStats.state === 'loading' || adminStats.state === 'idle') {
        body = '<p class="muted">بقرأ الأجهزة…</p>';
    } else if (adminStats.state === 'error') {
        /* فايربيز مش بيرجّع القايمة (القراءة مقفولة على العملاء) — منسيبش الشاشة فاضية:
           بنعرض أرقام الأجهزة من صندوق الإشعارات بدالها. */
        const d = supervisorStats;
        if (d.state === 'idle') { setTimeout(loadSupervisorStats, 0); }
        const rows = d.state === 'ok' ? ''
            + '<div class="prayer-row"><span class="prayer-name">أجهزة فتحت التطبيق (١٢ ساعة)</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + d.devices + '</span></div>'
            + '<div class="prayer-row"><span class="prayer-name">أجهزة عليها إشعارات</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + d.subs + '</span></div>'
            + (d.last ? '<p class="muted">آخر نشاط: ' + fmtWhen(d.last) + '</p>' : '')
            : '<p class="muted">بقرأ الأجهزة…</p>';
        body = '<p class="muted">قايمة الأسماء مش متاحة من هنا دلوقتي — دي أرقام الأجهزة من السجل.</p>' + rows;
    } else {
        const rows = [
            { label: 'أجهزة مسجّلة', value: adminStats.on },
            { label: 'فتحوا التطبيق النهاردة', value: adminStats.today },
        ].map(function (row) {
            return '<div class="prayer-row"><span class="prayer-name">' + row.label + '</span>'
                + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + row.value + '</span></div>';
        }).join('');
        const list = adminStats.list || [];
        const people = list.length
            ? '<div class="card-head" style="margin-top:14px"><span class="label">المسجّلين (' + latn(list.length) + ')</span></div>'
                + list.map(function (u) {
                    const st = u.on ? 'إشعارات شغالة' : 'إشعارات مقفولة';
                    const when = fmtDay(u.nameAt || u.savedAt || u.seenAt);
                    return '<div class="admin-person">'
                        + '<span class="admin-person-name">' + esc(u.name || 'بدون اسم') + '</span>'
                        + '<span class="admin-person-meta">' + st + (when ? ' · ' + when : '') + '</span></div>';
                }).join('')
            : '<p class="muted">لسه مفيش حد مسجّل.</p>';
        body = rows + people;
    }
    return '<section class="card"><div class="card-head"><span class="label">الأجهزة</span>'
        + '<button class="chip" data-act="stats-refresh">تحديث</button></div>' + body
        + (adminStats.state === 'ok' ? '<p class="muted">العدد ده للأجهزة اللي فعّلت الإشعارات بس.</p>' : '')
        + '</section>';
}

/* ---------- ١٣أ-١ب) قايمة المسجّلين ----------
   بتقرا users كلها مرة واحدة. قواعد فايربيز بتسمح بالقراءة الكاملة
   لـuid واحد بس (جهاز صاحب المشروع). أي جهاز تاني بياخد permission_denied،
   والشاشة بتعرض الـuid بتاعه عشان يتبعت ويتضاف في القواعد.

   حالة الإشعارات: من push/<uid> لو قراءته مسموحة للجهاز ده، وإلا من سجل
   صندوق الإشعارات (ntfy) اللي الإرسال بيقرا منه — بالربط على خانة uid.
   الصندوق بيحتفظ بآخر ١٢ ساعة بس، فاللي مسجّل قبل كده ومجدّدش في الفترة دي
   بيظهر «مش معروفة». مفيش أي كتابة هنا: كله قراءة. */
const PEOPLE_PAGE_SIZE = 25;
const PUSH_LOG_SINKS = [
    'https://ntfy.sh/skina-push-643aa5f597f6/json?poll=1&since=12h',
    'https://ntfy.envs.net/skina-push-643aa5f597f6/json?poll=1&since=12h'
];
let peopleState = { state: 'idle', list: [], page: 0, pushOk: true, logOk: false };

function fmtJoined(value) {
    if (!value) return '';
    const ms = typeof value === 'number' ? value : Date.parse(String(value));
    if (!ms || isNaN(ms)) return '';
    try {
        return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(ms));
    } catch (e) { return ''; }
}

function fmtAgo(ms) {
    if (!ms) return '';
    const diff = Date.now() - ms;
    if (diff < 0) return '';
    if (diff < 3600000) {
        const m = Math.max(1, Math.round(diff / 60000));
        return 'قبل ' + (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : latn(m) + ' دقيقة');
    }
    if (diff < 86400000) {
        const h = Math.round(diff / 3600000);
        return 'قبل ' + (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? latn(h) + ' ساعات' : latn(h) + ' ساعة');
    }
    const d = Math.round(diff / 86400000);
    return 'قبل ' + (d === 1 ? 'يوم' : d === 2 ? 'يومين' : d <= 10 ? latn(d) + ' أيام' : latn(d) + ' يوم');
}

/* سجل صندوق الإشعارات: بنجمع آخر رسالة لكل uid من الصندوقين */
function loadPushLog() {
    return Promise.all(PUSH_LOG_SINKS.map(function (url) {
        return fetch(url, { cache: 'no-store' }).then(function (res) {
            return res.ok ? res.text() : '';
        }).catch(function () { return ''; });
    })).then(function (texts) {
        const byUid = {};
        let any = false;
        texts.forEach(function (text) {
            String(text || '').split('\n').forEach(function (line) {
                if (!line.trim()) return;
                let row;
                try { row = JSON.parse(line); } catch (e) { return; }
                if (!row || row.event !== 'message') return;
                let obj;
                try { obj = JSON.parse(row.message || ''); } catch (e) { return; }
                if (!obj || !obj.uid) return;
                any = true;
                const at = Number(obj.savedAt || 0) || (row.time ? row.time * 1000 : 0);
                const on = !!(obj.subscription && obj.subscription.endpoint);
                const prev = byUid[obj.uid];
                if (!prev || at >= prev.at) byUid[obj.uid] = { on: on, at: at };
            });
        });
        return { ok: any, byUid: byUid };
    }).catch(function () { return { ok: false, byUid: {} }; });
}

function peopleLoad() {
    if (!isAdmin() || !HAS_FIREBASE || !window.firebase || !firebase.database) {
        peopleState = { state: 'off', list: [], page: 0, pushOk: true, logOk: false };
        render();
        return;
    }
    if (peopleState.state === 'loading') return;
    peopleState = { state: 'loading', list: [], page: peopleState.page || 0, pushOk: true, logOk: false };
    render();
    const db = firebase.database();
    /* push قراءة مستقلة: لو اتقفلت، بنرجع لسجل الصندوق */
    const pushJob = db.ref('push').once('value').then(function (snap) {
        return { ok: true, val: snap.val() || {} };
    }).catch(function () {
        return { ok: false, val: {} };
    });
    Promise.all([db.ref('users').once('value'), pushJob, loadPushLog()]).then(function (res) {
        const usersVal = (res[0] && res[0].val()) || {};
        const push = res[1] || { ok: false, val: {} };
        const log = res[2] || { ok: false, byUid: {} };
        let ghostCount = 0;
        const list = Object.keys(usersVal).map(function (key) {
            const rec = usersVal[key] || {};
            const st = rec.state || {};
            const me = st.user || {};
            const joined = me.joinedAt || rec.joinedAt || rec.createdAt || '';
            const name = String(rec.name || me.name || '').trim();
            /* الأجهزة اللي فتحت التطبيق ولسه ما سجّلتش بيكتب لها التطبيق نود فاضي
               (من غير اسم ومن غير تاريخ تسجيل) — دي مش مسجّلين ومش بتتحسب */
            if (!name && !joined) { ghostCount++; return null; }
            const p = push.val[key] || null;
            let notif = null;
            let notifAt = 0;
            let notifFrom = '';
            if (p) {
                notif = !!(p.subscription && p.subscription.endpoint) && !p.disabled;
                notifAt = Number(p.savedAt || 0);
                notifFrom = 'fb';
            } else if (log.byUid[key]) {
                notif = !!log.byUid[key].on;
                notifAt = log.byUid[key].at;
                notifFrom = 'log';
            }
            return {
                uid: key,
                name: name,
                joined: joined,
                joinedMs: joined ? (Date.parse(String(joined)) || 0) : 0,
                updatedMs: Number(rec.updatedAt || 0),
                notif: notif,
                notifAt: notifAt,
                notifFrom: notifFrom
            };
        });
        const people = list.filter(function (u) { return u !== null; });
        /* الأحدث الأول: تاريخ التسجيل، ولو مش متسجّل نرجع لآخر نشاط */
        people.sort(function (a, b) { return (b.joinedMs || b.updatedMs) - (a.joinedMs || a.updatedMs); });
        const pages = Math.max(1, Math.ceil(people.length / PEOPLE_PAGE_SIZE));
        peopleState = {
            state: 'ok',
            list: people,
            ghosts: ghostCount,
            page: Math.min(peopleState.page || 0, pages - 1),
            pushOk: push.ok,
            logOk: log.ok
        };
        render();
    }).catch(function () {
        peopleState = { state: 'error', list: [], page: 0, pushOk: false, logOk: false };
        render();
    });
}

function peopleUidCard() {
    const who = currentUid();
    const mine = isAdminUid(who);
    return '<section class="card"><div class="card-head"><span class="label">UID الجهاز ده</span>'
        + '<span class="badge' + (mine ? '' : ' warn') + '">' + (mine ? 'جهاز صاحب المشروع' : 'مش جهاز صاحب المشروع') + '</span></div>'
        + '<p class="muted" style="direction:ltr;text-align:left;font-size:12.5px;word-break:break-all">' + esc(who || 'مفيش حساب متصل') + '</p>'
        + '<p class="muted">قواعد فايربيز بتسمح بقراءة الأسماء للأجهزة المعتمدة بس. لو القايمة مش بتفتح، ابعت الـuid اللي فوق ده.</p></section>';
}

function peopleCard() {
    if (!isAdmin()) return '';
    if (peopleState.state === 'idle') setTimeout(peopleLoad, 0);
    let body = '';
    if (peopleState.state === 'idle' || peopleState.state === 'loading') {
        body = '<p class="muted">بقرأ الأسماء…</p>';
    } else if (peopleState.state === 'off') {
        body = '<p class="muted">القايمة بتحتاج اتصال بقاعدة البيانات.</p>';
    } else if (peopleState.state === 'error') {
        body = '<p class="muted">مش قادر أقرا قايمة المسجّلين من الجهاز ده.</p>'
            + '<p class="muted">القراءة الكاملة للأسماء مسموحة لجهاز صاحب المشروع بس. ابعت الـuid اللي تحت عشان يتضاف في القواعد.</p>';
    } else {
        const list = peopleState.list || [];
        const total = list.length;
        const onCount = list.filter(function (u) { return u.notif === true; }).length;
        const unknownCount = list.filter(function (u) { return u.notif === null; }).length;
        const pages = Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE));
        const page = Math.min(peopleState.page || 0, pages - 1);
        const start = page * PEOPLE_PAGE_SIZE;
        const slice = list.slice(start, start + PEOPLE_PAGE_SIZE);
        const rows = slice.length ? slice.map(function (u, i) {
            let badge = '';
            if (u.notif === null) {
                badge = '<span class="badge">إشعارات مش معروفة</span>';
            } else if (u.notif) {
                badge = '<span class="badge" style="background:rgba(46,125,82,.12);color:#2e7d52">إشعارات مفعّلة</span>';
            } else {
                badge = '<span class="badge" style="background:rgba(36,26,23,.07);color:#8a7460">إشعارات مقفولة</span>';
            }
            const when = u.joined ? 'سجّل ' + fmtJoined(u.joined) : 'تاريخ التسجيل مش متسجّل';
            const fresh = (u.notif && u.notifFrom === 'log' && u.notifAt) ? ' · ' + fmtAgo(u.notifAt) : '';
            return '<div class="admin-person">'
                + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">'
                + '<span class="admin-person-name">' + latn(start + i + 1) + '. ' + esc(u.name || 'بدون اسم') + '</span>'
                + badge + '</div>'
                + '<span class="admin-person-meta">' + esc(when + fresh) + '</span></div>';
        }).join('') : '<p class="muted">لسه مفيش حد مسجّل.</p>';
        const pager = pages > 1 ? '<div class="chips" style="justify-content:space-between;align-items:center;margin-top:12px">'
            + '<button class="btn ghost small" data-act="people-page" data-page="' + (page - 1) + '"' + (page <= 0 ? ' disabled' : '') + '>‹ الأحدث</button>'
            + '<span class="muted">صفحة ' + latn(page + 1) + ' من ' + latn(pages) + '</span>'
            + '<button class="btn ghost small" data-act="people-page" data-page="' + (page + 1) + '"' + (page >= pages - 1 ? ' disabled' : '') + '>الأقدم ›</button>'
            + '</div>' : '';
        let note = '';
        if (!peopleState.pushOk && peopleState.logOk) {
            note = 'حالة الإشعارات من سجل صندوق الإشعارات (آخر ١٢ ساعة) — اللي مجدّدش اشتراكه في الفترة دي بيظهر «مش معروفة».';
        } else if (!peopleState.pushOk && !peopleState.logOk) {
            note = 'سجل الإشعارات مش متاح من الجهاز ده — حالة الإشعارات مش ظاهرة.';
        }
        body = '<div class="prayer-row"><span class="prayer-name">عدد المسجّلين</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + latn(total) + '</span></div>'
            + '<div class="prayer-row"><span class="prayer-name">إشعاراتهم شغالة</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + latn(onCount) + '</span></div>'
            + rows + pager
            + (note ? '<p class="muted">' + note + '</p>' : '')
            + (peopleState.ghosts ? '<p class="muted">وفي ' + latn(peopleState.ghosts) + ' أجهزة فتحوا التطبيق ولسه ما سجّلوش — مش محسوبين في العدد.</p>' : '')
            + (unknownCount ? '<p class="muted">و' + latn(unknownCount) + ' من غير حالة معروفة.</p>' : '');
    }
    return '<section class="card"><div class="card-head"><span class="label">المسجّلين</span>'
        + '<button class="chip" data-act="people-refresh">تحديث</button></div>' + body + '</section>'
        + peopleUidCard();
}

let pushDiag = { state: 'idle' };

function fmtDay(ms) {
    if (!ms) return '';
    try {
        return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
    } catch (e) { return ''; }
}

function fmtWhen(ms) {
    if (!ms) return '—';
    try {
        return new Date(ms).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
    } catch (e) { return '—'; }
}

async function loadPushDiag() {
    const out = { state: 'ok' };
    out.perm = (typeof Notification !== 'undefined') ? Notification.permission : 'none';
    try {
        const keys = await caches.keys();
        const vers = keys.filter(function (k) { return /^sakina-v[0-9]+$/.test(k); }).sort();
        out.sw = vers.length ? vers[vers.length - 1] : 'مفيش';
    } catch (e) { out.sw = '؟'; }
    try {
        const cache = await caches.open('sakina-diag');
        const read = async function (k) {
            const r = await cache.match('/__diag/' + k);
            if (!r) return null;
            try { return await r.json(); } catch (e) { return null; }
        };
        out.push = await read('push');
        out.shown = await read('shown');
        out.err = await read('showError');
    } catch (e) {}
    try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        out.endpoint = sub ? String(sub.endpoint).slice(-10) : 'مفيش اشتراك';
    } catch (e) { out.endpoint = '؟'; }
    pushDiag = out;
    render();
}

async function resubscribePush() {
    flash = 'بجدّد الاشتراك…';
    render();
    try {
        const reg = await navigator.serviceWorker.ready;
        const old = await reg.pushManager.getSubscription();
        if (old) await old.unsubscribe();
        const fresh = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToBytes(PUSH_VAPID),
        });
        const saved = await pushSinkSave(fresh);
        flash = (saved && saved._saved) ? 'تمام — الاشتراك اتجدد واتسجل.' : 'اتجدد بس مش اتسجل عند السيرفر.';
    } catch (e) {
        flash = 'مش قادر أجدّد الاشتراك.';
    }
    loadPushDiag();
}

/* إصلاح ذاتي للاشتراك: لو الـSW عمره ما استقبل إشعار (يعني اشتراكه بقى
   ميت عند جوجل — جوجل بتقبل الرسالة ٢٠١ وما بتوصلش)، بنعمل اشتراك جديد
   مرة واحدة، ونبعت القديم والجديد للسجل. مش بنسأل حد يضغط حاجة. */
async function healPushOnce() {
    try {
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
        const KEY = 'qatra.healPushAt';
        const last = Number(localStorage.getItem(KEY) || 0);
        if (Date.now() - last < 20 * 60 * 1000) return;
        let pushAt = 0;
        try {
            const cache = await caches.open('sakina-diag');
            const r = await cache.match('/__diag/push');
            if (r) { try { pushAt = (await r.json()).at || 0; } catch (e) {} }
        } catch (e) {}
        if (pushAt && Date.now() - pushAt < 24 * 3600 * 1000) return;
        if (!navigator.serviceWorker || !navigator.serviceWorker.ready) return;
        localStorage.setItem(KEY, String(Date.now()));
        /* الـSW هو اللي بيعمل الدوران (هو المسؤول الوحيد عن الاشتراك) */
        const reg = await navigator.serviceWorker.ready;
        const worker = reg.active || navigator.serviceWorker.controller;
        if (worker) {
            worker.postMessage({ type: 'rotate-push' });
        }
    } catch (e) {}
}

/* تقرير تشخيص بيتبعت لوحده مع كل فتحة للتطبيق: بنعرف منه إذا كان الإشعار
   وصل للـSW وهو مقفول، واتعرض ولا لأ — من غير ما حد يفتح شاشة أو يبعت حاجة. */
async function reportDiagOnce() {
    try {
        const KEY = 'qatra.diagReportAt';
        const last = Number(localStorage.getItem(KEY) || 0);
        if (Date.now() - last < 10 * 60 * 1000) return;
        localStorage.setItem(KEY, String(Date.now()));
        const d = { k: 'diag' };
        try { d.perm = (typeof Notification !== 'undefined') ? Notification.permission : 'none'; } catch (e) {}
        try {
            const keys = await caches.keys();
            const vers = keys.filter(function (k) { return /^sakina-v[0-9]+$/.test(k); }).sort();
            d.sw = vers.length ? vers[vers.length - 1] : 'none';
        } catch (e) {}
        try {
            const cache = await caches.open('sakina-diag');
            const read = async function (k) {
                const r = await cache.match('/__diag/' + k);
                if (!r) return null;
                try { return await r.json(); } catch (e) { return null; }
            };
            const push = await read('push');
            const shown = await read('shown');
            const stale = await read('stale');
            const err = await read('showError');
            if (push) { d.pushAt = push.at || 0; d.pushTitle = String(push.title || '').slice(0, 40); }
            if (shown) { d.shownAt = shown.at || 0; }
            if (stale) { d.staleAt = stale.at || 0; d.staleTitle = String(stale.title || '').slice(0, 40); }
            if (err) { d.errAt = err.at || 0; d.errMsg = String(err.msg || '').slice(0, 80); }
        } catch (e) {}
        try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            d.hasSub = !!sub;
            if (sub) {
                const ep = String(sub.endpoint || '');
                d.epTail = ep.slice(-10);
                d.epHost = ep.split('/')[2] || '';
            }
            d.scope = reg.scope;
            d.swState = reg.active ? reg.active.state : '';
        } catch (e) {}
        try {
            d.standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        } catch (e) {}
        d.device = pushDeviceId();
        d.now = Date.now();
        d.tz = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })();
        pushSinkPost(d);
    } catch (e) {}
}

function pushDiagCard() {
    if (!isAdmin()) return '';
    const d = pushDiag;
    if (d.state === 'idle') { setTimeout(loadPushDiag, 0); }
    const rows = d.state === 'ok' ? [
        { label: 'إذن الإشعارات', value: d.perm },
        { label: 'نسخة الكاش', value: d.sw },
        { label: 'آخر إشعار وصل للـSW', value: d.push ? fmtWhen(d.push.at) : 'ولا واحد' },
        { label: 'آخر إشعار اتعرض', value: d.shown ? fmtWhen(d.shown.at) : 'ولا واحد' },
        { label: 'آخر خطأ عرض', value: d.err ? (d.err.msg || 'خطأ') : 'مفيش' },
        { label: 'آخر ١٠ حروف من التوكن', value: d.endpoint },
    ].map(function (row) {
        return '<div class="prayer-row"><span class="prayer-name">' + row.label + '</span>'
            + '<span class="prayer-time" style="font-size:13.5px;color:var(--ink);font-weight:600;direction:ltr">' + esc(String(row.value)) + '</span></div>';
    }).join('') : '<p class="muted">بقرأ…</p>';
    return '<section class="card"><div class="card-head"><span class="label">تشخيص الإشعارات</span>'
        + '<button class="chip" data-act="diag-refresh">تحديث</button></div>' + rows
        + '<div class="chips" style="margin-top:10px"><button class="btn ghost small" data-act="resubscribe">أعد تسجيل الإشعارات</button></div>'
        + '</section>';
}

let supervisorStats = { state: 'idle' };

/* المشرف بيقرا من صندوق الإشعارات (نفس العنوان اللي في push-sink.json):
   عدد الأجهزة اللي فتحت التطبيق، وعدد الاشتراكات. الأسماء في فايربيز ومقفولة
   على جهاز صاحب التطبيق. */
async function loadSupervisorStats() {
    supervisorStats = { state: 'loading' };
    render();
    try {
        /* بنقرا من الصندوقين: الأجهزة بتسجّل في الاحتياطي أكتر، والقاري من واحد
           بس كان بيقول صفر وده كان بيضلّل. */
        const urls = ['https://ntfy.sh/skina-push-643aa5f597f6/json?poll=1&since=12h',
                      'https://ntfy.envs.net/skina-push-643aa5f597f6/json?poll=1&since=12h'];
        const seen = {};
        const subs = {};
        let last = 0;
        let ok = 0;
        for (let u = 0; u < urls.length; u++) {
            try {
                const res = await fetch(urls[u], { cache: 'no-store' });
                if (!res.ok) continue;
                const text = await res.text();
                ok++;
                text.split('\n').forEach(function (line) {
                    if (!line.trim()) return;
                    let row;
                    try { row = JSON.parse(line); } catch (e) { return; }
                    if (row.event !== 'message') return;
                    let obj;
                    try { obj = JSON.parse(row.message || ''); } catch (e) { return; }
                    if (obj.seen && obj.device) seen[obj.device] = Math.max(seen[obj.device] || 0, obj.at || 0);
                    if (obj.subscription && obj.device) subs[obj.device] = Math.max(subs[obj.device] || 0, obj.savedAt || 0);
                    if (obj.seen || obj.subscription) last = Math.max(last, row.time || 0);
                });
            } catch (e) {}
        }
        if (!ok) throw new Error('no sink');
        supervisorStats = { state: 'ok', devices: Object.keys(seen).length, subs: Object.keys(subs).length, last: last * 1000 };
    } catch (e) {
        supervisorStats = { state: 'error' };
    }
    render();
}

function supervisorView() {
    const d = supervisorStats;
    let body;
    if (d.state === 'loading' || d.state === 'idle') {
        body = '<p class="muted">بقرأ الأجهزة…</p>';
    } else if (d.state === 'error') {
        body = '<p class="muted">مش قادر أوصل للسجل دلوقتي.</p>';
    } else {
        body = (d.devices || d.subs) ? ''
            + '<div class="prayer-row"><span class="prayer-name">أجهزة فتحت التطبيق (١٢ ساعة)</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + d.devices + '</span></div>'
            + '<div class="prayer-row"><span class="prayer-name">أجهزة عليها إشعارات</span>'
            + '<span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + d.subs + '</span></div>'
            + (d.last ? '<p class="muted">آخر نشاط: ' + fmtWhen(d.last) + '</p>' : '')
            : '<p class="muted">مفيش أجهزة سجّلت نشاط في آخر ١٢ ساعة.</p>';
    }
    return '<div class="head"><h1>الإدارة</h1><span class="sub">إحصائيات</span></div>'
        + '<section class="card"><div class="card-head"><span class="label">إحصائيات التطبيق</span>'
        + '<button class="chip" data-act="sup-refresh">تحديث</button></div>' + body
        + '<p class="muted">أرقام عامة عن التطبيق — مفيش أسماء ولا بيانات شخصية لأي حد.</p></section>';
}

/* ---------- ١٣أ-٢) جدولة إشعار من الإدارة ----------
   النص بيتبعت زي ما هو. الأمر بيتكتب في صندوق الإشعارات (نفس صندوق الاشتراكات)،
   والمرسل بيقراه ويسجّله عنده في ملف دائم ويرسله في وقته بالظبط.
   يعني الجدولة مش معلّقة على الجهاز ده ولا على التطبيق مفتوح. */
let schedState = { state: 'idle', items: [] };
let schedDraft = { text: '', date: '', time: '' };
let schedNote = '';
const SCHED_LOCAL_KEY = 'qatra.sched.v1';

function schedLocal() {
    try {
        const raw = localStorage.getItem(SCHED_LOCAL_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
}
function schedLocalSave(arr) {
    try { localStorage.setItem(SCHED_LOCAL_KEY, JSON.stringify(arr.slice(-40))); } catch (e) {}
}
function schedId() {
    return 'sc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}
function schedWhen(ms) {
    try {
        return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
            weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
        }).format(new Date(ms));
    } catch (e) {
        const d = new Date(ms);
        return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    }
}

/* بنقرا آخر «حالة» كتبها المرسل في الصندوقين */
async function loadSchedState() {
    schedState = { state: 'loading', items: schedState.items || [] };
    render();
    const urls = [pushSink() + '/json?poll=1&since=12h', SINK_BACKUP + '/json?poll=1&since=12h'];
    let best = null;
    for (let i = 0; i < urls.length; i++) {
        try {
            const res = await fetch(urls[i], { cache: 'no-store' });
            const text = await res.text();
            text.split('\n').forEach(function (line) {
                if (!line.trim()) return;
                let row;
                try { row = JSON.parse(line); } catch (e) { return; }
                if (row.event !== 'message') return;
                let obj;
                try { obj = JSON.parse(row.message || ''); } catch (e) { return; }
                if (!obj || !obj.schedState || !Array.isArray(obj.schedState)) return;
                const at = Number(obj.at || (row.time || 0) * 1000) || 0;
                if (!best || at >= best.at) best = { at: at, items: obj.schedState };
            });
        } catch (e) {}
    }
    const known = {};
    (best ? best.items : []).forEach(function (it) { if (it && it.id) known[it.id] = true; });
    /* بنمسح من القايمة المحلية أي حاجة عدّى وقتها بنص ساعة أو المرسل شالها */
    const keep = schedLocal().filter(function (it) {
        return it && it.id && !known[it.id] && Number(it.at) > Date.now() - 30 * 60 * 1000;
    });
    if (keep.length !== schedLocal().length) schedLocalSave(keep);
    const local = keep
        .map(function (it) { return { id: it.id, text: it.text, at: it.at, status: 'queued' }; });
    schedState = { state: best ? 'ok' : 'error', items: (best ? best.items : []).concat(local) };
    render();
}

async function schedAdd() {
    const text = String(schedDraft.text || '').trim();
    const date = String(schedDraft.date || '').trim();
    const time = String(schedDraft.time || '').trim();
    if (!text) { schedNote = 'اكتب نص الإشعار الأول.'; render(); return; }
    if (!date || !time) { schedNote = 'حدّد اليوم والساعة.'; render(); return; }
    const at = new Date(date + 'T' + time + ':00').getTime();
    if (!isFinite(at)) { schedNote = 'التاريخ مش مفهوم.'; render(); return; }
    if (at < Date.now() + 30000) { schedNote = 'الوقت ده عدّى. اختار وقت جاي.'; render(); return; }
    const id = schedId();
    const item = { id: id, text: text.slice(0, 400), at: at };
    pushSinkPost({ schedAdd: item, device: pushDeviceId(), at: Date.now() });
    schedQueuePush('add', item);
    const arr = schedLocal();
    arr.push(item);
    schedLocalSave(arr);
    schedDraft = { text: '', date: '', time: '' };
    schedNote = 'اتسجلت: ' + schedWhen(at) + '. هتتبعت لوحدها.';
    schedState.items = (schedState.items || []).concat([{ id: id, text: item.text, at: at, status: 'queued' }]);
    render();
}

/* لو النت وقع وقت الإرسال، الأمر بيتحفظ ويتبعت لوحده أول ما يرجع */
function schedQueuePush(kind, payload) {
    try {
        const key = 'qatra.schedQueue.v1';
        const raw = localStorage.getItem(key);
        const arr = raw ? JSON.parse(raw) : [];
        arr.push({ kind: kind, payload: payload, at: Date.now() });
        localStorage.setItem(key, JSON.stringify(arr.slice(-40)));
    } catch (e) {}
}

function schedFlush() {
    let arr = [];
    try {
        const raw = localStorage.getItem('qatra.schedQueue.v1');
        arr = raw ? JSON.parse(raw) : [];
    } catch (e) { return; }
    if (!arr.length) return;
    const rest = [];
    arr.forEach(function (item) {
        if (item.kind === 'add' && item.payload) pushSinkPost({ schedAdd: item.payload, device: pushDeviceId(), at: Date.now() });
        else if (item.kind === 'cancel' && item.payload) pushSinkPost({ schedCancel: { id: item.payload }, device: pushDeviceId(), at: Date.now() });
        else rest.push(item);
    });
    try { localStorage.setItem('qatra.schedQueue.v1', JSON.stringify(rest)); } catch (e) {}
}

async function schedCancel(id) {
    pushSinkPost({ schedCancel: { id: id }, device: pushDeviceId(), at: Date.now() });
    schedQueuePush('cancel', id);
    schedLocalSave(schedLocal().filter(function (it) { return it.id !== id; }));
    schedState.items = (schedState.items || []).filter(function (it) { return it.id !== id; });
    schedNote = 'اتلغت.';
    render();
}

function schedCard() {
    const items = (schedState.items || []).filter(function (it) { return it && it.status !== 'canceled'; })
        .sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    const rows = items.length ? items.map(function (it) {
        const st = it.status === 'sent' ? '<span class="badge">اتبعت</span>'
            : it.status === 'failed' ? '<span class="badge warn">فشل</span>'
            : '<span class="badge warn">مستني</span>';
        return '<div class="admin-person" style="align-items:flex-start">'
            + '<div style="flex:1"><div class="admin-person-name">' + esc(String(it.text || '')) + '</div>'
            + '<span class="admin-person-meta">' + esc(schedWhen(it.at)) + '</span></div>'
            + st
            + (it.status === 'sent' ? '' : '<button class="chip" data-act="sched-cancel" data-id="' + esc(it.id) + '">إلغاء</button>')
            + '</div>';
    }).join('') : '<p class="muted">مفيش إشعارات مجدولة.</p>';
    const busy = schedState.state === 'loading';
    return '<section class="card"><div class="card-head"><span class="label">جدولة إشعار</span>'
        + '<button class="chip" data-act="sched-refresh">' + (busy ? '…' : 'تحديث') + '</button></div>'
        + '<textarea id="sched-text" data-sched="text" rows="2" maxlength="400" placeholder="نص الإشعار"'
        + ' style="width:100%;margin-bottom:8px">' + esc(schedDraft.text) + '</textarea>'
        + '<div class="chips" style="gap:8px;margin-bottom:8px;align-items:flex-end">'
        + '<label style="flex:1;display:block"><span class="muted" style="font-size:12px">اليوم</span>'
        + '<input type="date" lang="ar-EG" data-sched="date" value="' + esc(schedDraft.date) + '" style="width:100%"></label>'
        + '<label style="flex:1;display:block"><span class="muted" style="font-size:12px">الساعة</span>'
        + '<input type="time" lang="ar-EG" data-sched="time" value="' + esc(schedDraft.time) + '" style="width:100%"></label>'
        + '</div>'
        + '<div class="chips"><button class="btn gold small" data-act="sched-add">جدول الإشعار</button></div>'
        + (schedNote ? '<p class="muted">' + esc(schedNote) + '</p>' : '')
        + '<div style="margin-top:12px">' + rows + '</div>'
        + '<p class="muted">الإشعار بيتبعت لكل الأجهزة اللي مفعّلة، في الوقت اللي تحدده، من غير ما التطبيق يبقى مفتوح.</p>'
        + '</section>';
}

document.addEventListener('input', function (event) {
    const t = event.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-sched')) return;
    schedDraft[t.getAttribute('data-sched')] = String(t.value || '');
});
document.addEventListener('change', function (event) {
    const t = event.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-sched')) return;
    schedDraft[t.getAttribute('data-sched')] = String(t.value || '');
});

function ownerView() {
    const totalSadaqa = Object.keys(state.sadaqa || {}).reduce(function (sum, key) { return sum + state.sadaqa[key]; }, 0);
    const activeDays = Object.keys(state.days || {}).length;
    const doneJuz = Object.keys(state.khatmaDone || {}).filter(function (key) { return state.khatmaDone[key]; }).length;
    const khatmas = Math.floor(doneJuz / JUZ_PER_KHATMA);
    const rows = [
        { label: 'إجمالي الذكر', value: state.total },
        { label: 'أطول سلسلة', value: streakOf(state.days) + ' يوم' },
        { label: 'أيام فيها ذكر', value: activeDays },
        { label: 'أجزاء خلصت', value: doneJuz + ' من 30' },
        { label: 'ختمات كاملة', value: khatmas },
        { label: 'صدقات', value: totalSadaqa },
    ].map(function (row) {
        return '<div class="prayer-row"><span class="prayer-name">' + row.label + '</span><span class="prayer-time" style="font-size:15px;color:var(--ink);font-weight:600">' + row.value + '</span></div>';
    }).join('');
    const me = state.user || { name: '', phone: '' };
    /* الإدارة بقت أقسام: زرار لكل قسم، والمختار بس اللي بيفتح. مفيش حاجة اتشالت. */
    const full = adminPinOk || adminUnlocked;
    const secs = [
        { key: 'devices', name: 'الأجهزة' },
        { key: 'people', name: 'المسجّلين' },
        { key: 'notify', name: 'الإشعارات' },
        { key: 'sched', name: 'الجدولة', only: full },
        { key: 'tools', name: 'الأدوات' },
    ].filter(function (x) { return x.only !== false; });
    if (!secs.some(function (x) { return x.key === adminSection; })) adminSection = 'devices';
    const tabs = '<div class="chips admin-tabs">' + secs.map(function (x) {
        const on = x.key === adminSection;
        return '<button class="chip' + (on ? ' on' : '') + '" data-act="admin-sec" data-sec="' + x.key + '"'
            + ' style="' + (on ? 'background:var(--gold-soft,#f6ead2);color:var(--gold-deep);font-weight:700' : '') + '">'
            + x.name + '</button>';
    }).join('') + '</div>';

    let body = '';
    if (adminSection === 'people') {
        body = peopleCard();
    } else if (adminSection === 'devices') {
        body = adminStatsCard()
            + '<section class="card"><div class="card-head"><span class="label">إحصائياتك</span></div>' + rows + '</section>';
    } else if (adminSection === 'notify') {
        body = pushDiagCard();
    } else if (adminSection === 'sched') {
        body = schedCard();
    } else {
        body = '<section class="card"><div class="card-head"><span class="label">الأدوات</span></div>'
            + '<div class="chips" style="flex-wrap:wrap;gap:8px">'
            + '<button class="btn ghost small" data-act="resubscribe">أعد تسجيل الإشعارات</button>'
            + '<button class="btn ghost small" data-act="stats-refresh">حدّث الإحصائيات</button>'
            + '<button class="btn ghost small" data-act="sup-refresh">اقرأ الأجهزة من السجل</button>'
            + '</div>'
            + '<p class="muted">كل حاجة زي ما هي — الأقسام بس اتلمّت في زراير فوق.</p></section>';
    }
    return '<div class="head"><h1>الإدارة</h1><span class="sub">' + esc(me.name) + '</span></div>'
        + tabs
        + body;
}

/* ---------- ١٣ب) شاشة التقويم ---------- */
let calCursor = '';
let calSel = '';

function calMonthStart() {
    if (calCursor) {
        const bits = calCursor.split('-');
        return new Date(Number(bits[0]), Number(bits[1]) - 1, 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
}

function calendarView() {
    const first = calMonthStart();
    const year = first.getFullYear();
    const month = first.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const lead = new Date(year, month, 1).getDay();
    const todayK = dateKey(new Date());
    const selK = calSel || todayK;
    const selDate = new Date(selK + 'T00:00:00');
    const city = cityOf(state);
    const times = prayerTimes(selDate, city.lat, city.lng);
    const selHijri = hijriParts(selDate);
    let gMonth = '';
    try {
        gMonth = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' }).format(first);
    } catch (e) {
        gMonth = (month + 1) + '/' + year;
    }
    const hMid = hijriParts(new Date(year, month, 15));
    const weekdays = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="cal-empty"></span>';
    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const key = dateKey(date);
        const h = hijriParts(date);
        const cls = 'cal-cell' + (key === selK ? ' sel' : '') + (key === todayK ? ' today' : '');
        cells += '<button class="' + cls + '" data-act="cal-day" data-key="' + key + '"><b>' + d + '</b><i>' + latn(h.day) + '</i></button>';
    }

    const prayerRows = PRAYERS.map(function (prayer) {
        return '<div class="prayer-row"><div><div class="prayer-name">' + prayer.name + '</div></div>'
            + '<div class="prayer-time">' + formatTime(times[prayer.key]) + '</div></div>';
    }).join('');

    const hYear = selHijri.year || 1447;
    const yearOptions = [hYear - 1, hYear, hYear + 1, hYear + 2].map(function (y) {
        return '<option value="' + y + '"' + (y === hYear ? ' selected' : '') + '>' + y + '</option>';
    }).join('');
    const monthOptions = HIJRI_MONTHS.map(function (name, index) {
        return '<option value="' + (index + 1) + '"' + (index + 1 === selHijri.month ? ' selected' : '') + '>' + name + '</option>';
    }).join('');
    let dayOptions = '';
    for (let d = 1; d <= 30; d++) {
        dayOptions += '<option value="' + d + '"' + (d === selHijri.day ? ' selected' : '') + '>' + d + '</option>';
    }

    return '<div class="head"><h1>التقويم</h1><span class="sub">' + esc(hijriLabel(selDate)) + '</span></div>'
        + '<section class="card">'
        + '<div class="cal-head"><button class="cal-nav" data-act="cal-prev" aria-label="الشهر اللي فات">›</button>'
        + '<div class="cal-title"><b>' + esc(gMonth) + '</b><span>' + esc(HIJRI_MONTHS[hMid.month - 1] || '') + ' · ' + hMid.year + '</span></div>'
        + '<button class="cal-nav" data-act="cal-next" aria-label="الشهر الجاي">‹</button></div>'
        + '<div class="cal-week">' + weekdays.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>'
        + '<div class="cal-grid">' + cells + '</div>'
        + '<div class="cal-sel"><span>' + esc(prettyDate(selK)) + '</span><span class="badge">' + esc(hijriLabel(selDate)) + '</span></div>'
        + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">مواقيت الصلاة</span><span class="muted">' + esc(city.name) + '</span></div>'
        + prayerRows + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">محوّل التاريخ</span></div>'
        + '<div class="field"><label for="conv-g">تاريخ ميلادي</label><input id="conv-g" type="date" value="' + selK + '"></div>'
        + '<button class="btn gold small" data-act="conv-g">حوّل الميلادي</button>'
        + '<div class="conv-row"><select id="conv-hd" aria-label="يوم هجري">' + dayOptions + '</select>'
        + '<select id="conv-hm" aria-label="شهر هجري">' + monthOptions + '</select>'
        + '<select id="conv-hy" aria-label="سنة هجرية">' + yearOptions + '</select></div>'
        + '<button class="btn gold small" data-act="conv-h">حوّل الهجري</button>'
        + '<div class="conv-out"><span>ميلادي: <b>' + esc(prettyDate(selK)) + '</b></span><span>هجري: <b>' + esc(hijriLabel(selDate)) + '</b></span></div>'
        + '</section>';
}

/* ---------- ١٣ج) شاشة القبلة ---------- */
let qiblaHeading = null;
let qiblaListening = false;

function onOrientation(event) {
    let heading = null;
    if (typeof event.webkitCompassHeading === 'number') heading = event.webkitCompassHeading;
    else if (typeof event.alpha === 'number') heading = (360 - event.alpha) % 360;
    if (heading === null) return;
    qiblaHeading = heading;
    const city = cityOf(state);
    const bearing = qiblaBearing(city.lat, city.lng);
    const needle = document.getElementById('qibla-needle');
    if (needle) needle.setAttribute('transform', 'rotate(' + ((bearing - heading + 360) % 360).toFixed(1) + ' 100 100)');
    const deg = document.getElementById('qibla-deg');
    if (deg) deg.textContent = Math.round(heading) + '°';
}

function startCompass() {
    const attach = function () {
        if (!qiblaListening) {
            window.addEventListener('deviceorientationabsolute', onOrientation, true);
            window.addEventListener('deviceorientation', onOrientation, true);
            qiblaListening = true;
        }
    };
    if (typeof DeviceOrientationEvent === 'undefined') {
        flash = 'الجهاز أو المتصفح ده مفيهوش بوصلة. استخدم زاوية القبلة من الشمال بالبوصلة العادية.';
        render();
        return;
    }
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (result) {
            if (result === 'granted') {
                attach();
                flash = 'البوصلة شغالة — حط الموبايل أفقي ولف ببطء.';
            } else {
                flash = 'الإذن مرفوض. تقدر تفتحه من إعدادات المتصفح.';
            }
            render();
        }).catch(function () {
            flash = 'مش قادر أشغّل البوصلة على الجهاز ده.';
            render();
        });
        return;
    }
    attach();
    flash = 'البوصلة شغالة — حط الموبايل أفقي ولف ببطء.';
    render();
}

function qiblaView() {
    const city = cityOf(state);
    const bearing = qiblaBearing(city.lat, city.lng);
    const dist = Math.round(distanceKm(city.lat, city.lng));
    const hasHeading = qiblaHeading !== null;
    const rotation = hasHeading ? (bearing - qiblaHeading + 360) % 360 : bearing;
    let ticks = '';
    for (let i = 0; i < 72; i++) {
        const long = i % 6 === 0;
        ticks += '<line x1="100" y1="' + (long ? 11 : 14) + '" x2="100" y2="' + (long ? 21 : 18) + '" transform="rotate(' + (i * 5) + ' 100 100)"/>';
    }
    return '<div class="head"><h1>القبلة</h1><span class="sub">اتجاه الكعبة من ' + esc(city.name) + '</span></div>'
        + '<section class="card compass-card">'
        + '<div class="compass-wrap"><svg viewBox="0 0 200 200" class="compass" role="img" aria-label="بوصلة القبلة">'
        + '<circle cx="100" cy="100" r="96" class="c-ring"/>'
        + '<circle cx="100" cy="100" r="84" class="c-ring-2"/>'
        + '<g class="c-ticks">' + ticks + '</g>'
        + '<text x="100" y="42" class="c-letter">ش</text>'
        + '<text x="100" y="170" class="c-letter">ج</text>'
        + '<text x="168" y="107" class="c-letter">ق</text>'
        + '<text x="32" y="107" class="c-letter">غ</text>'
        + '<g id="qibla-needle" transform="rotate(' + rotation.toFixed(1) + ' 100 100)">'
        + '<polygon points="100,24 93,100 107,100" class="c-needle"/>'
        + '<circle cx="100" cy="29" r="6.5" class="c-kaaba"/>'
        + '</g>'
        + '<circle cx="100" cy="100" r="7" class="c-hub"/>'
        + '</svg></div>'
        + '<div class="compass-stats">'
        + '<div><b>' + Math.round(bearing) + '°</b><span>زاوية القبلة</span></div>'
        + '<div><b>' + dist + ' كم</b><span>المسافة لمكة</span></div>'
        + '<div><b id="qibla-deg">' + (hasHeading ? Math.round(qiblaHeading) + '°' : '—') + '</b><span>اتجاه الجهاز</span></div>'
        + '</div>'
        + (hasHeading
            ? '<p class="muted">لف الموبايل ببطء لحد ما السهم الذهبي يبقى لفوق، وبعدها ابقى في نفس الاتجاه.</p>'
            : '<button class="btn gold wide" data-act="qibla-on">شغّل البوصلة</button>'
                + '<p class="muted">مش لاقي بوصلة؟ القبلة على ' + Math.round(bearing) + '° من الشمال.</p>')
        + '</section>';
}

/* ---------- ١٣د) شاشة صلّ الآن ---------- */
function prayNowView() {
    const now = new Date();
    const city = cityOf(state);
    const next = nextPrayer(now, city.lat, city.lng);
    const left = next.at.getTime() - now.getTime();
    return '<div class="fullscreen" role="dialog" aria-label="صلّ الآن">'
        + '<div class="fs-top"><span class="fs-city">' + esc(city.name) + '</span>'
        + '<button class="fs-x" data-act="praynow-close" aria-label="إغلاق">✕</button></div>'
        + '<div class="fs-body">'
        + '<span class="fs-label">' + (next.tomorrow ? 'فجر بكرة' : 'الصلاة الجاية') + '</span>'
        + '<h1 class="fs-name">' + next.name + '</h1>'
        + '<div class="fs-time">' + formatTime(next.minutes) + '</div>'
        + '<div class="fs-count">' + countdownLabel(left) + '</div>'
        + '</div>'
        + '<div class="fs-actions"><button class="btn gold wide" data-act="praynow-done" data-key="' + next.key + '">صلّيت</button>'
        + '<button class="btn ghost wide" data-act="praynow-close">إغلاق</button></div>'
        + '</div>';
}

/* ---------- ١٣هـ) القرآن: النص محفوظ جوّه التطبيق (quran.json) والتلاوة من islamic.network ----------
   قبل كده كان النص بيتجاب من api.alquran.cloud سورة سورة، والـAPI ده بيحدد الطلبات
   بـ12 طلب في الثانية لكل IP ويرجّع 429 «API rate limit exceeded» من غير بيانات،
   فأغلب السور كانت بتفشل. النص دلوقتي جزء من التطبيق نفسه: بيفتح فورًا، بيشتغل
   من غير إنترنت، ومفيش أي طلب شبكة غير صوت التلاوة. */
const QURAN_DATA = 'quran.json';
const QURAN_AUDIO_128 = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/';
const QURAN_AUDIO_64 = 'https://cdn.islamic.network/quran/audio/64/ar.alafasy/';
let quranMode = 'surah';
let quranData = null;
let quranLoad = 'idle'; /* idle | loading | ready | failed */
let quranTries = 0;
let quranError = '';
let quranOpen = null;
let quranPlaying = 0;
/* تنزيل صوت السورة/الجزء للاستماع من غير نت */
let quranDl = { state: 'idle', done: 0, total: 0, label: '' };
const AUDIO_CACHE = 'sakina-audio-v1';
const AUDIO_AVG_KB = 110;   /* متوسط حجم الآية على 64 كيلوبت */

function audioUrl(n, tier) {
    return (tier === 128 ? QURAN_AUDIO_128 : QURAN_AUDIO_64) + n + '.mp3';
}

function audioSizeMb(count) {
    return Math.max(1, Math.round((count * AUDIO_AVG_KB) / 1024));
}

/* بنختار الملف المحفوظ لو موجود، وإلا الافتراضي */
async function pickAudioUrl(n) {
    try {
        const cache = await caches.open(AUDIO_CACHE);
        const hi = audioUrl(n, 128);
        if (await cache.match(hi)) return hi;
        const lo = audioUrl(n, 64);
        if (await cache.match(lo)) return lo;
    } catch (e) {}
    return audioUrl(n, quranAudioTier);
}

async function downloadAudio(list, label) {
    if (quranDl.state === 'running') return;
    quranDl = { state: 'running', done: 0, total: list.length, label: label };
    render();
    let cache = null;
    try { cache = await caches.open(AUDIO_CACHE); } catch (e) {
        quranDl = { state: 'error', done: 0, total: list.length, label: label };
        render();
        return;
    }
    let failed = 0;
    for (let i = 0; i < list.length; i++) {
        const url = audioUrl(list[i].n, 64);
        let hit = null;
        try { hit = await cache.match(url); } catch (e) {}
        if (!hit) {
            try {
                /* ملفات الصوت على CDN تاني، فبنطلبها no-cors: الرد «معتم» بس ينفع
                   يتخزن ويتشغّل منه من غير نت. (fetch العادي بيرفض بـCORS.) */
                const res = await fetch(url, { mode: 'no-cors' });
                if (res && (res.type === 'opaque' || res.ok)) await cache.put(url, res.clone());
                else failed++;
            } catch (e) { failed++; }
        }
        quranDl.done = i + 1;
        if (quranDl.done % 5 === 0 || quranDl.done === quranDl.total) render();
    }
    quranDl = { state: failed ? 'partial' : 'done', done: quranDl.total, total: list.length, label: label, failed: failed };
    render();
}

/* كمّل من حيث وقفت */
function quranSaveSpot(item) {
    try {
        localStorage.setItem('qatra.quran.spot', JSON.stringify({
            surah: item.surah, surahName: item.surahName, ayah: item.n, numberInSurah: item.numberInSurah, at: Date.now()
        }));
    } catch (e) {}
}

function quranSpot() {
    try {
        const raw = localStorage.getItem('qatra.quran.spot');
        const v = raw ? JSON.parse(raw) : null;
        return v && v.surah ? v : null;
    } catch (e) { return null; }
}

function quranSpotCard() {
    const spot = quranSpot();
    if (!spot || !quranData) return '';
    return '<section class="card tight"><div class="card-head"><span class="label">كمّل من حيث وقفت</span></div>'
        + '<button class="set-row" data-act="quran-open" data-n="' + spot.surah + '">'
        + '<span class="set-icon surah-num">' + spot.surah + '</span>'
        + '<span class="set-body"><span class="set-name">' + esc(spot.surahName || '') + '</span>'
        + '<span class="set-meta">الآية ' + spot.numberInSurah + '</span></span>'
        + '<span class="set-chev">‹</span></button></section>';
}
let quranAudio = null;
let quranAudioTier = 128;
let quranAudioNote = '';
let quranFilter = '';

/* تحميل نص القرآن مرة واحدة (ملف جوّه الموقع، والـservice worker بيحفظه) */
function loadQuran() {
    if (quranLoad === 'loading' || quranLoad === 'ready') return;
    quranLoad = 'loading';
    quranError = '';
    quranTries += 1;
    let timer = null;
    let controller = null;
    const options = {};
    try {
        if (typeof AbortController === 'function') {
            controller = new AbortController();
            options.signal = controller.signal;
            timer = setTimeout(function () { try { controller.abort(); } catch (e) {} }, 25000);
        }
    } catch (e) {}
    fetch(QURAN_DATA, options).then(function (response) {
        if (!response || !response.ok) throw new Error('http ' + (response ? response.status : '0'));
        return response.json();
    }).then(function (data) {
        if (!data || !data.surahs || !data.surahs.length) throw new Error('empty');
        if (timer) clearTimeout(timer);
        quranData = data;
        quranLoad = 'ready';
        try { localStorage.removeItem('qatra.quran.surahs'); } catch (e) {}
        render();
    }).catch(function () {
        if (timer) clearTimeout(timer);
        /* محاولة تانية لوحدها قبل ما نطلع خطأ — أول تحميل بيبقى أبطأ من اللي بعده */
        if (quranTries < 2) {
            quranLoad = 'idle';
            setTimeout(function () { loadQuran(); }, 800);
            return;
        }
        quranLoad = 'failed';
        quranError = 'مش قادر أفتح نص القرآن. اتأكد من الإنترنت وجرّب تاني.';
        render();
    });
}

function surahByNumber(number) {
    if (!quranData) return null;
    for (let i = 0; i < quranData.surahs.length; i++) if (quranData.surahs[i].n === number) return quranData.surahs[i];
    return null;
}

/* رقم أول آية في السورة في المصحف كله — بيستخدمه مشغّل التلاوة */
function surahOffset(number) {
    if (!quranData) return 1;
    let first = 1;
    for (let i = 0; i < quranData.surahs.length; i++) {
        if (quranData.surahs[i].n === number) return first;
        first += quranData.surahs[i].c;
    }
    return 1;
}

function audioEl() {
    if (!quranAudio) {
        quranAudio = new Audio();
        quranAudio.preload = 'none';
        quranAudio.addEventListener('ended', function () {
            const list = quranOpen ? quranOpen.ayahs : [];
            let index = -1;
            for (let i = 0; i < list.length; i++) if (list[i].n === quranPlaying) index = i;
            if (index >= 0 && index + 1 < list.length) playAyah(list[index + 1].n);
            else {
                quranPlaying = 0;
                render();
            }
        });
        /* لو جودة 128 مش راضية تتحمّل، بنجرب 64 مرة واحدة، وبعدها بنقول للمستخدم */
        quranAudio.addEventListener('error', function () {
            if (!quranPlaying) return;
            if (quranAudioTier === 128) {
                quranAudioTier = 64;
                playAyah(quranPlaying, true);
                return;
            }
            quranAudioNote = 'التلاوة مش راضية تتحمّل. اتأكد من الإنترنت وجرّب تاني.';
            quranPlaying = 0;
            render();
        });
    }
    return quranAudio;
}

function playAyah(globalNumber, keepTier) {
    if (!keepTier) quranAudioTier = 128;
    quranPlaying = globalNumber;
    quranAudioNote = '';
    const audio = audioEl();
    const list = quranOpen ? quranOpen.ayahs : [];
    for (let i = 0; i < list.length; i++) {
        if (list[i].n === globalNumber) { quranSaveSpot(list[i]); break; }
    }
    pickAudioUrl(globalNumber).then(function (url) {
        audio.src = url;
        const started = audio.play();
        if (started && started.catch) {
            started.catch(function () {
                quranAudioNote = 'المتصفح منع التشغيل. دوس زرار التشغيل تاني.';
                quranPlaying = 0;
                render();
            });
        }
        /* ننزّل لآية التشغيل عشان المستخدم يتابع بعينه */
        setTimeout(function () {
            const el = document.querySelector('.ayah.playing');
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 120);
    });
    render();
}

function stopAyah() {
    if (quranAudio) {
        try { quranAudio.pause(); } catch (e) {}
    }
    quranPlaying = 0;
    render();
}

function openSurah(number) {
    const surah = surahByNumber(number);
    if (!surah) {
        quranError = 'مش قادر أفتح السورة. جرّب تاني.';
        quranLoad = quranData ? 'ready' : 'failed';
        render();
        return;
    }
    stopAyah();
    quranAudioNote = '';
    const first = surahOffset(number);
    quranOpen = {
        title: surah.name,
        sub: surah.c + ' آية · ' + (surah.t === 'm' ? 'مدنية' : 'مكية'),
        kind: 'surah',
        number: surah.n,
        ayahs: surah.a.map(function (pair, index) {
            return { n: first + index, text: pair[0], numberInSurah: index + 1, juz: pair[1], surahName: surah.name };
        }),
    };
    render();
    window.scrollTo(0, 0);
}

function openJuz(number) {
    if (!quranData) return;
    stopAyah();
    quranAudioNote = '';
    const list = [];
    let global = 1;
    quranData.surahs.forEach(function (surah) {
        surah.a.forEach(function (pair, index) {
            if (pair[1] === number) {
                list.push({ n: global, text: pair[0], numberInSurah: index + 1, juz: pair[1], surahName: surah.name });
            }
            global += 1;
        });
    });
    if (!list.length) {
        quranError = 'مش قادر أفتح الجزء. جرّب تاني.';
        render();
        return;
    }
    quranOpen = {
        title: 'الجزء ' + number,
        sub: list.length + ' آية · من ' + list[0].surahName + ' إلى ' + list[list.length - 1].surahName,
        kind: 'juz',
        number: number,
        ayahs: list,
    };
    render();
    window.scrollTo(0, 0);
}

function quranReader() {
    const list = quranOpen;
    const playing = quranPlaying;
    const ayahs = list.ayahs.map(function (item) {
        const on = item.n === playing;
        return '<div class="ayah' + (on ? ' playing' : '') + '">'
            + '<div class="ayah-head"><span class="ayah-n">' + item.numberInSurah + '</span>'
            + '<span class="ayah-src">' + esc(item.surahName) + ' · جزء ' + item.juz + '</span>'
            + '<button class="ayah-play' + (on ? ' on' : '') + '" data-act="ayah" data-n="' + item.n + '" aria-label="تلاوة الآية">' + (on ? '⏸' : '▶') + '</button></div>'
            + '<p class="ayah-text">' + esc(item.text) + '</p></div>';
    }).join('');
    const note = quranAudioNote
        ? '<p class="muted">' + esc(quranAudioNote) + '</p>'
        : '<p class="muted">التلاوة بصوت مشاري العفاسي، آية آية، من غير ما تحتاج تحمّل حاجة.</p>';
    const dl = quranDl;
    const dlLine = dl.state === 'running'
        ? '<p class="muted">بننزّل ' + esc(dl.label) + ' — ' + dl.done + ' من ' + dl.total + '</p>'
        : dl.state === 'done'
            ? '<p class="muted">اتنزّل ' + esc(dl.label) + ' — هيشتغل من غير نت.</p>'
            : dl.state === 'partial'
                ? '<p class="muted">اتنزّل معظم ' + esc(dl.label) + ' (' + (dl.total - (dl.failed || 0)) + ' من ' + dl.total + '). الباقي محتاج نت.</p>'
                : dl.state === 'error'
                    ? '<p class="muted">مش قادر أنزّل دلوقتي. جرّب تاني والنت شغال.</p>'
                    : '';
    const dlBtn = dl.state === 'running'
        ? ''
        : '<button class="btn ghost small" data-act="quran-download">⤓ نزّل ' + (list.kind === 'juz' ? 'الجزء' : 'السورة') + ' (≈' + audioSizeMb(list.ayahs.length) + ' ميجا)</button>';
    return '<div class="head"><button class="back" data-act="quran-back">‹ القرآن</button>'
        + '<h1>' + esc(list.title) + '</h1><span class="sub">' + esc(list.sub) + '</span></div>'
        + '<section class="card tight quran-bar"><div class="chips">'
        + '<button class="btn gold small" data-act="quran-playall">▶ شغّل من الأول</button>'
        + '<button class="btn ghost small" data-act="quran-stop">■ وقف</button>'
        + dlBtn
        + '</div>' + dlLine + note + '</section>'
        + '<section class="card quran-body">' + ayahs + '</section>';
}

/* البحث في السور بيتجاهل التشكيل والهمزات، عشان «الكهف» تلاقي «سُورَةُ الكَهۡفِ» */
function plainArabic(text) {
    return String(text || '')
        .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u08d3-\u08ff]/g, '')
        .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064a')
        .replace(/\u0629/g, '\u0647')
        .replace(/\s+/g, ' ')
        .trim();
}

function quranRows() {
    const surahs = quranData ? quranData.surahs : [];
    const needle = plainArabic(quranFilter);
    const rows = surahs.filter(function (surah) {
        if (!needle) return true;
        return plainArabic(surah.name).indexOf(needle) >= 0 || String(surah.n) === quranFilter;
    }).map(function (surah) {
        return '<button class="set-row" data-act="quran-open" data-n="' + surah.n + '">'
            + '<span class="set-icon surah-num">' + surah.n + '</span>'
            + '<span class="set-body"><span class="set-name">' + esc(surah.name) + '</span>'
            + '<span class="set-meta">' + surah.c + ' آية · ' + (surah.t === 'm' ? 'مدنية' : 'مكية') + '</span></span>'
            + '<span class="set-chev">‹</span></button>';
    }).join('');
    return rows || '<p class="muted">مفيش سورة بالاسم ده.</p>';
}

function quranView() {
    if (quranOpen) return quranReader();
    if (quranLoad === 'idle') loadQuran();
    const head = '<div class="head"><h1>القرآن</h1><span class="sub">114 سورة · نص عثماني وتلاوة</span></div>';
    if (quranLoad === 'loading') return head + '<section class="card"><p class="muted">بيحمّل…</p></section>';
    if (quranLoad === 'failed') {
        return head + '<section class="card"><p class="muted">' + esc(quranError || 'مش قادر أفتح نص القرآن. جرّب تاني.') + '</p>'
            + '<button class="btn gold small" data-act="quran-reload">جرّب تاني</button></section>';
    }
    const searchBox = quranMode === 'surah'
        ? '<div class="field"><input id="q-search" type="search" placeholder="دوّر على سورة بالاسم أو الرقم" aria-label="بحث في السور" value="' + esc(quranFilter) + '"></div>'
        : '';
    const modes = '<section class="card tight quran-bar"><div class="chips">'
        + '<button class="chip' + (quranMode === 'surah' ? ' active' : '') + '" data-act="quran-mode" data-mode="surah">سور</button>'
        + '<button class="chip' + (quranMode === 'juz' ? ' active' : '') + '" data-act="quran-mode" data-mode="juz">أجزاء</button>'
        + '</div>' + searchBox + '</section>';
    if (quranMode === 'juz') {
        let chips = '';
        for (let i = 1; i <= 30; i++) chips += '<button class="chip" data-act="quran-juz" data-n="' + i + '">' + i + '</button>';
        return head + modes + '<section class="card"><div class="card-head"><span class="label">اختار الجزء</span></div><div class="chips">' + chips + '</div></section>';
    }
    return head + modes
        + quranSpotCard()
        + '<section class="card"><div class="set-list" id="q-list">' + quranRows() + '</div></section>'
        + '<p class="muted">النص العثماني من مشروع تنزيل · التلاوة: مشاري العفاسي</p>';
}

/* ---------- ١٣و) صوت الأذان ---------- */
const ADHAN_SEQ = [
    { f: 440, d: 0.55 }, { f: 523, d: 0.45 }, { f: 587, d: 0.75 }, { f: 523, d: 0.5 }, { f: 440, d: 0.9 },
    { f: 392, d: 0.45 }, { f: 440, d: 0.45 }, { f: 523, d: 0.6 }, { f: 587, d: 0.9 }, { f: 523, d: 0.5 }, { f: 440, d: 1.3 },
    { f: 440, d: 0.45 }, { f: 494, d: 0.45 }, { f: 523, d: 0.6 }, { f: 494, d: 0.45 }, { f: 440, d: 0.8 },
    { f: 392, d: 0.5 }, { f: 349, d: 0.6 }, { f: 392, d: 0.5 }, { f: 440, d: 1.6 },
];
let adhanCtx = null;
let adhanOn = false;

/* صوت الأذان: تسجيل من المسجد الحرام (adhan.mp3) مع نغمة بديلة لو الملف مش قادر يشتغل */
const ADHAN_SRC = 'adhan.mp3';
let adhanAudio = null;

function adhanEl() {
    if (!adhanAudio) {
        adhanAudio = new Audio(ADHAN_SRC);
        adhanAudio.preload = 'auto';
        adhanAudio.addEventListener('ended', function () {
            adhanOn = false;
            render();
        });
        adhanAudio.addEventListener('error', function () {
            adhanAudio = null;
        });
    }
    return adhanAudio;
}

function playAdhan() {
    try {
        const audio = adhanEl();
        audio.currentTime = 0;
        const started = audio.play();
        if (started && started.catch) {
            started.catch(function () {
                playAdhanTone();
            });
        }
    } catch (e) {
        playAdhanTone();
    }
    adhanOn = true;
    render();
}

function stopAdhan() {
    if (adhanAudio) {
        try {
            adhanAudio.pause();
            adhanAudio.currentTime = 0;
        } catch (e) {}
    }
    stopAdhanTone();
    adhanOn = false;
    render();
}

function playAdhanTone() {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) {
            flash = 'المتصفح ده مش بيدعم تشغيل الصوت.';
            render();
            return;
        }
        stopAdhan();
        adhanCtx = new Ctx();
        const ctx = adhanCtx;
        let t = ctx.currentTime + 0.15;
        ADHAN_SEQ.forEach(function (note) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            filter.type = 'lowpass';
            filter.frequency.value = 1700;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(note.f, t);
            lfo.frequency.value = 5.4;
            lfoGain.gain.value = 3.2;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(0.2, t + 0.08);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + note.d);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            lfo.start(t);
            osc.stop(t + note.d + 0.05);
            lfo.stop(t + note.d + 0.05);
            t += note.d + 0.06;
        });
        adhanOn = true;
        setTimeout(function () {
            if (adhanCtx === ctx) {
                adhanOn = false;
                render();
            }
        }, (t - ctx.currentTime + 0.3) * 1000);
    } catch (e) {
        adhanOn = false;
        flash = 'مش قادر أشغّل الصوت على الجهاز ده.';
    }
    render();
}

function stopAdhanTone() {
    if (adhanCtx) {
        try { adhanCtx.close(); } catch (e) {}
        adhanCtx = null;
    }
    adhanOn = false;
}

const ADHAN_KEY = 'qatra.adhan';

function checkAdhan() {
    if (!state.user || !state.adhanSound) return;
    const now = new Date();
    const city = cityOf(state);
    const times = prayerTimes(now, city.lat, city.lng);
    const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    let store = {};
    try { store = JSON.parse(localStorage.getItem(ADHAN_KEY) || '{}'); } catch (e) {}
    for (let i = 0; i < PRAYER_ONLY.length; i++) {
        const key = PRAYER_ONLY[i];
        const at = times[key];
        const marker = dateKey(now) + '|' + key;
        if (minutes >= at && minutes - at <= 2 && !store[marker] && (state.prayerRemind || {})[key] !== false) {
            store[marker] = 1;
            try { localStorage.setItem(ADHAN_KEY, JSON.stringify(store)); } catch (e) {}
            playAdhan();
            notify('الأذان دلوقتي', 'أذان ' + (PRAYERS.find(function (p) { return p.key === key; }) || {}).name + ' — ' + city.name);
        }
    }
}

/* ---------- ١٣ز) إشعارات الخلفية (Web Push عبر Cloudflare Worker) ---------- */
const PUSH_STATE_KEY = 'qatra.push';

function pushReady() {
    return !!PUSH_VAPID
        && typeof navigator !== 'undefined'
        && 'serviceWorker' in navigator
        && 'PushManager' in window;
}

/* الإشعارات مفعّلة دايمًا: مفيش زرار إيقاف ولا حالة «مقفولة» */
function pushOn() {
    return true;
}

function urlBase64ToBytes(base64) {
    const padded = String(base64).replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (String(base64).length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function pushBody(subscription) {
    const city = cityOf(state);
    const prayers = {};
    PRAYER_ONLY.forEach(function (key) {
        prayers[key] = (state.prayerRemind || {})[key] !== false;
    });
    let tz = 'Africa/Cairo';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
    return {
        subscription: typeof subscription.toJSON === 'function' ? subscription.toJSON() : subscription,
        lat: city.lat,
        lng: city.lng,
        city: city.name,
        tz: tz,
        prayers: prayers,
        remindBefore: 0,
        sunnah: {
            witr: sunnahPref('witr'),
            duha: sunnahPref('duha'),
            rawatib: sunnahPref('rawatib'),
        },
        adhkar: adhkarPref(),
        kahf: kahfPref(),
        fasting: fastingPref(),
        events: eventsPref(),
    };
}

function postJson(url, data) {
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
}

function pushDeviceId() {
    let id = '';
    try { id = localStorage.getItem(PUSH_DEVICE_KEY) || ''; } catch (e) {}
    if (!id) {
        id = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        try { localStorage.setItem(PUSH_DEVICE_KEY, id); } catch (e) {}
    }
    return id;
}

function pushSinkPayload(subscription) {
    const body = pushBody(subscription);
    body.device = pushDeviceId();
    body.uid = uid || '';
    body.v = 1;
    body.savedAt = Date.now();
    return body;
}

/* إرسال بسيط من غير رد (no-cors): الصندوق بيرجّع رد مش مقروء، ومش محتاجينه */
const SINK_BACKUP = 'https://ntfy.envs.net/skina-push-643aa5f597f6';
function pushSinkPost(payload) {
    const body = JSON.stringify(payload);
    const one = function (url) {
        return fetch(url, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: body,
        }).catch(function () {});
    };
    const main = pushSink();
    const jobs = [one(main)];
    if (main !== SINK_BACKUP) jobs.push(one(SINK_BACKUP));
    return Promise.all(jobs);
}

/* فايربيز: كل جهاز بيكتب اشتراكه على نوده هو push/<uid> — الكتابة مسموحة
   لصاحب النود بس، والقراءة للسيرفر بس. ده المصدر الدائم للاشتراكات. */
async function pushRtdbSave(payload) {
    try {
        if (!HAS_FIREBASE || !window.firebase || !firebase.database) return false;
        const who = currentUid();
        if (!who) return false;
        await firebase.database().ref('push/' + who).set(payload);
        /* اسم صاحبه بيتكتب جنبه عشان الإدارة تعرض أسماء مش أرقام */
        const nm = (state.user && state.user.name) ? String(state.user.name).trim().slice(0, 60) : '';
        if (nm) {
            try { await firebase.database().ref('push/' + who).update({ name: nm, nameAt: Date.now() }); } catch (e) {}
        }
        return true;
    } catch (e) {
        return false;
    }
}

/* بصمة وجود: بتتكتب بـupdate عشان ماتمسحش اشتراك موجود */
/* بصمة وجود خفيفة للسجل: بتخلّينا نعدّ الأجهزة اللي فتحت التطبيق من غير أسماء
   ولا أي بيانات شخصية. مش أكتر من مرة كل ٢٠ دقيقة لكل جهاز. */
function pushSinkSeen() {
    try {
        const KEY = 'qatra.seenPingAt';
        const last = Number(localStorage.getItem(KEY) || 0);
        if (Date.now() - last < 20 * 60 * 1000) return;
        localStorage.setItem(KEY, String(Date.now()));
        let tz = 'Africa/Cairo';
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
        pushSinkPost({ seen: 1, device: pushDeviceId(), tz: tz, city: cityOf(state).name, v: 1, at: Date.now() });
    } catch (e) {}
}

async function pushRtdbSeen() {
    pushSinkSeen();
    try {
        if (!HAS_FIREBASE || !window.firebase || !firebase.database) return;
        const who = currentUid();
        if (!who) return;
        let tz = 'Africa/Cairo';
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
        await firebase.database().ref('push/' + who).update({
            seen: true,
            seenAt: Date.now(),
            tz: tz,
            city: cityOf(state).name,
        });
    } catch (e) {}
}

/* إيقاف الإشعارات: بنعلّم النود إنه مقفول بدل ما نمسحه، عشان يفضل محسوب */
async function pushRtdbOff() {
    try {
        if (!HAS_FIREBASE || !window.firebase || !firebase.database) return;
        const who = currentUid();
        if (!who) return;
        await firebase.database().ref('push/' + who).update({
            disabled: true, savedAt: Date.now(), subscription: null,
        });
    } catch (e) {}
}

async function pushSinkSave(subscription) {
    const payload = pushSinkPayload(subscription);
    const viaRtdb = await pushRtdbSave(payload);
    const viaSink = await pushSinkPost(payload).then(function () { return true; }).catch(function () { return false; });
    payload._saved = viaRtdb || viaSink;
    return payload;
}

/* بنعيد نرسل نفس الاشتراك بعد تغيير أي تفضيل، عشان السيرفر يعرف الجديد فورًا */
async function pushRepref() {
    try {
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
        if (!navigator.serviceWorker) return;
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (!sub) return;
        await pushSinkSave(sub);
    } catch (e) {}
}

async function pushSinkDelete() {
    try {
        await pushSinkPost({ device: pushDeviceId(), disabled: true, savedAt: Date.now() });
    } catch (e) {}
}

async function enablePush() {
    if (!pushReady()) {
        flash = 'إشعارات الخلفية لسه مش متاحة — محتاجة السيرفر يتنشر الأول.';
        render();
        return;
    }
    if (!('Notification' in window)) {
        flash = 'المتصفح ده مش بيدعم الإشعارات.';
        render();
        return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
        flash = 'الإشعارات مرفوضة. تقدر تفتحها من إعدادات المتصفح.';
        render();
        return;
    }
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToBytes(PUSH_VAPID),
        });
        const saved = await pushSinkSave(subscription);
        if (!saved._saved) throw new Error('no-store');
        localStorage.setItem(PUSH_STATE_KEY, 'on');
        flash = 'تمام — الإشعارات اتفعّلت.';
    } catch (e) {
        flash = 'مش قادر أشغّل إشعارات الخلفية على الجهاز ده.';
    }
    render();
}

/* أذكار الصباح والمساء مفعّلة افتراضيًا — بتتقفل بس لو المستخدم قفلها بنفسه */
function kahfPref() {
    return state.kahfNotify !== false;
}

function fastingPref() {
    return state.fastingNotify !== false;
}

function eventsPref() {
    return state.eventsNotify !== false;
}

async function setNotifyFlag(name, on, onMsg, offMsg) {
    state[name] = !!on;
    persist();
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await pushSinkSave(subscription);
    } catch (e) {}
    flash = on ? onMsg : offMsg;
    render();
}

async function setKahfNotify(on) {
    state.kahfNotify = !!on;
    persist();
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await pushSinkSave(subscription);
    } catch (e) {}
    flash = on ? 'هنفكّرك بسورة الكهف كل جمعة.' : 'تذكير سورة الكهف اتقفل.';
    render();
}

function adhkarPref() {
    const p = state.adhkarNotify || {};
    return {
        morning: p.morning !== false,
        evening: p.evening !== false,
    };
}

async function setAdhkarAll(on) {
    state.adhkarNotify = { morning: !!on, evening: !!on };
    persist();
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await pushSinkSave(subscription);
    } catch (e) {}
    flash = on ? 'هنفكّرك بأذكار الصباح والمساء.' : 'تذكير الأذكار اتقفل.';
    render();
}

async function setAdhkarNotify(kind, on) {
    const next = Object.assign({ morning: false, evening: false }, state.adhkarNotify || {});
    next[kind] = !!on;
    state.adhkarNotify = next;
    persist();
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await pushSinkSave(subscription);
    } catch (e) {}
    flash = on
        ? (kind === 'morning' ? 'هنفكّرك بأذكار الصباح بعد الفجر.' : 'هنفكّرك بأذكار المساء بعد العصر.')
        : 'التذكير اتقفل.';
    render();
}

async function disablePush() {
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            await subscription.unsubscribe();
        }
        await pushRtdbOff();
        await pushSinkDelete().catch(function () {});
    } catch (e) {}
    localStorage.removeItem(PUSH_STATE_KEY);
    flash = 'إشعارات الخلفية اتوقفت.';
    render();
}

/* لو الاشتراك القديم كان على مسار تاني (بعد تغيير اللينك)، بنعمل اشتراك جديد
   على السكوب الحالي عشان الإشعار يلاقي service worker يستقبله. */
function subscriptionMatchesKey(sub) {
    /* الاشتراك مربوط بمفتاح VAPID اللي اتعمل بيه. لو المفتاح اتغيّر، لازم اشتراك جديد
       وإلا جوجل بيقبل الإرسال وبيرفضه الجهاز في صمت. */
    try {
        const key = sub && sub.options ? sub.options.applicationServerKey : null;
        /* مش مقروء ≠ مختلف: منلغيش اشتراك شغال بالشك */
        if (!key || !key.byteLength) return true;
        const a = new Uint8Array(key);
        const b = urlBase64ToBytes(PUSH_VAPID);
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return false; }
        return true;
    } catch (e) { return false; }
}

async function ensurePushSubscription() {
    if (!pushReady()) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try { await loadPushSink(); } catch (e) {}
    try {
        const registration = await navigator.serviceWorker.ready;
        let existing = await registration.pushManager.getSubscription();
        if (existing && !subscriptionMatchesKey(existing)) {
            try { await existing.unsubscribe(); } catch (e) {}
            existing = null;
        }
        if (!existing) {
            existing = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToBytes(PUSH_VAPID),
            });
        }
        await pushSinkSave(existing);
    } catch (e) {}
}

/* زرار تجربة: بيعرض إشعار من غير سيرفر — بيفرّق بين مشكلة إذن ومشكلة توصيل */
async function testNotification() {
    try {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification('تجربة من سَكينة', {
            body: 'لو شفت الإشعار ده، يبقى الجهاز بيسمح بالإشعارات.',
            icon: 'icon-192.png',
            badge: 'icon-192.png',
            lang: 'ar',
            dir: 'rtl',
            tag: 'skina-test',
        });
        flash = 'بعتنا إشعار تجربة على الجهاز.';
    } catch (e) {
        flash = 'مش قادر أعرض إشعار على الجهاز ده.';
    }
    render();
}

let pushSyncTimer = null;

function schedulePushSync() {
    if (!pushReady() || !pushOn()) return;
    clearTimeout(pushSyncTimer);
    pushSyncTimer = setTimeout(function () {
        navigator.serviceWorker.ready.then(function (registration) {
            return registration.pushManager.getSubscription();
        }).then(function (subscription) {
            if (!subscription) return;
            /* مافيش داعي نبعته تاني إلا لو الاشتراك نفسه اتغير، أو عدّت ٦ ساعات.
               من غير الشرط ده، كل ضغطة في التطبيق كانت بتبعت اشتراك للسجل. */
            const tail = String(subscription.endpoint || '').slice(-10);
            const lastTail = localStorage.getItem('qatra.pushSavedTail') || '';
            const lastAt = Number(localStorage.getItem('qatra.pushSavedAt') || 0);
            if (tail === lastTail && Date.now() - lastAt < 6 * 3600 * 1000) return;
            try {
                localStorage.setItem('qatra.pushSavedTail', tail);
                localStorage.setItem('qatra.pushSavedAt', String(Date.now()));
            } catch (e) {}
            return pushSinkSave(subscription);
        }).catch(function () {});
    }, 2500);
}

/* رسومات وضع تعليم الصلاة: SVG بسيط بنفس ألوان التطبيق (نبيتي وذهبي). */
const KIDS_WATER = '#8fb9c9';
const KIDS_INK = '#470d19';
const KIDS_INK_2 = '#6a1626';
const KIDS_GOLD = '#d3a94f';
const KIDS_GOLD_LIGHT = '#f0d79a';
const KIDS_CREAM = '#fff6e4';
const KIDS_RING = '#eddfc2';

/* قطرة ميّة */
function kidsDrop(x, y, s) {
    const k = s || 1;
    return `<g transform="translate(${x} ${y}) scale(${k})">`
        + `<path d="M0 -8.5C3.4 -3 5.6 0 5.6 2.8A5.6 5.6 0 1 1 -5.6 2.8C-5.6 0 -3.4 -3 0 -8.5Z" fill="${KIDS_WATER}"/>`
        + `<path d="M-1.6 -1.2a3 3 0 0 0 0 4.2" stroke="#ffffff" stroke-opacity=".65" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
        + `</g>`;
}

/* راس الطفل: دايرة نبيتي + طاقية ذهبية */
function kidsHead(cx, cy, r) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${KIDS_INK}"/>`
        + `<path d="M${cx - r} ${cy}a${r} ${r} 0 0 1 ${r * 2} 0Z" fill="${KIDS_GOLD}"/>`;
}

/* الأرض اللي الواقف عليها */
const KIDS_FLOOR = `<path d="M28 118h104" stroke="${KIDS_RING}" stroke-width="4" stroke-linecap="round"/>`;

const KIDS_ART = {
    /* ---------- الوضوء ---------- */
    niyyah: `<circle cx="80" cy="80" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + `<path d="M80 112c-16-11-26-20-26-30a13 13 0 0 1 26-6 13 13 0 0 1 26 6c0 10-10 19-26 30Z" fill="${KIDS_INK}"/>`
        + `<path d="M80 46l4.4 9 9.9 1.4-7.2 7 1.7 9.9L80 68.6 71.2 73.3l1.7-9.9-7.2-7 9.9-1.4Z" fill="${KIDS_GOLD}"/>`
        + `<path d="M112 56l1.9 4.6 4.6 1.9-4.6 1.9-1.9 4.6-1.9-4.6-4.6-1.9 4.6-1.9Z" fill="${KIDS_GOLD_LIGHT}"/>`
        + `<path d="M47 62l1.6 3.8 3.8 1.6-3.8 1.6L47 72.8l-1.6-3.8-3.8-1.6 3.8-1.6Z" fill="${KIDS_GOLD_LIGHT}"/>`,

    hands: `<circle cx="80" cy="86" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + `<g fill="${KIDS_INK}">`
        + `<rect x="40" y="84" width="32" height="28" rx="13"/>`
        + `<rect x="43" y="64" width="7.4" height="24" rx="3.7"/>`
        + `<rect x="52" y="60" width="7.4" height="28" rx="3.7"/>`
        + `<rect x="61" y="63" width="7.4" height="25" rx="3.7"/>`
        + `<rect x="70" y="70" width="6.4" height="18" rx="3.2"/>`
        + `</g>`
        + `<g fill="${KIDS_INK}" transform="translate(160,0) scale(-1,1)">`
        + `<rect x="40" y="84" width="32" height="28" rx="13"/>`
        + `<rect x="43" y="64" width="7.4" height="24" rx="3.7"/>`
        + `<rect x="52" y="60" width="7.4" height="28" rx="3.7"/>`
        + `<rect x="61" y="63" width="7.4" height="25" rx="3.7"/>`
        + `<rect x="70" y="70" width="6.4" height="18" rx="3.2"/>`
        + `</g>`
        + kidsDrop(74, 44, 1.1) + kidsDrop(90, 50, 0.8) + kidsDrop(58, 50, 0.8),

    mouth: `<circle cx="80" cy="84" r="46" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + kidsHead(80, 86, 34)
        + `<circle cx="68" cy="90" r="3.8" fill="${KIDS_CREAM}"/>`
        + `<circle cx="92" cy="90" r="3.8" fill="${KIDS_CREAM}"/>`
        + `<ellipse cx="80" cy="107" rx="14" ry="9.5" fill="${KIDS_CREAM}"/>`
        + `<ellipse cx="80" cy="107" rx="10" ry="6" fill="${KIDS_WATER}"/>`
        + `<circle cx="74" cy="105" r="1.7" fill="#ffffff" fill-opacity=".8"/>`
        + `<circle cx="84" cy="109" r="1.3" fill="#ffffff" fill-opacity=".8"/>`
        + `<circle cx="112" cy="54" r="3.2" fill="${KIDS_WATER}"/>`
        + kidsDrop(116, 34, 0.75),

    nose: `<circle cx="80" cy="84" r="46" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + kidsHead(80, 86, 34)
        + `<circle cx="66" cy="90" r="3.8" fill="${KIDS_CREAM}"/>`
        + `<circle cx="94" cy="90" r="3.8" fill="${KIDS_CREAM}"/>`
        + `<path d="M82 86v12q0 6 6 6h4" stroke="${KIDS_CREAM}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<circle cx="92" cy="106" r="3.4" fill="${KIDS_WATER}"/>`
        + `<path d="M124 72q-9 5-13 12" stroke="${KIDS_WATER}" stroke-width="4" fill="none" stroke-linecap="round"/>`
        + `<path d="M128 88q-8 4-11 9" stroke="${KIDS_WATER}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
        + kidsDrop(126, 56, 0.7),

    face: `<circle cx="80" cy="92" r="44" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + kidsHead(80, 96, 30)
        + `<circle cx="70" cy="100" r="3.4" fill="${KIDS_CREAM}"/>`
        + `<circle cx="90" cy="100" r="3.4" fill="${KIDS_CREAM}"/>`
        + `<path d="M73 112q7 5 14 0" stroke="${KIDS_CREAM}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
        + `<g transform="translate(118 30) rotate(26)">`
        + `<path d="M-7 -11v-5h14v5" stroke="${KIDS_GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`
        + `<path d="M-11 -11h22l-2.6 18a8.4 8.4 0 0 1-16.8 0Z" fill="${KIDS_GOLD}"/>`
        + `<path d="M11 -4q9 3 9 12" stroke="${KIDS_GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`
        + `</g>`
        + `<path d="M103 47q-11 7-17 20" stroke="${KIDS_WATER}" stroke-width="7" fill="none" stroke-linecap="round"/>`
        + `<path d="M96 66q-3 4-4 7" stroke="${KIDS_WATER}" stroke-width="5" fill="none" stroke-linecap="round"/>`
        + kidsDrop(58, 70, 0.62) + kidsDrop(50, 96, 0.5),
    arms: `<circle cx="80" cy="84" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + `<path d="M64 40v34" stroke="${KIDS_INK}" stroke-width="19" stroke-linecap="round"/>`
        + `<path d="M64 74q0 24 22 30" stroke="${KIDS_INK}" stroke-width="19" stroke-linecap="round" fill="none"/>`
        + `<circle cx="66" cy="76" r="5" fill="${KIDS_GOLD}"/>`
        + `<path d="M90 104q10 2 14-2" stroke="${KIDS_INK}" stroke-width="14" stroke-linecap="round"/>`
        + `<path d="M104 44q-6 10-6 18" stroke="${KIDS_WATER}" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M118 54q-5 8-5 14" stroke="${KIDS_WATER}" stroke-width="4.4" stroke-linecap="round"/>`
        + kidsDrop(112, 84, 0.8),

    head: `<circle cx="80" cy="88" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + kidsHead(80, 100, 28)
        + `<circle cx="50" cy="100" r="7.4" fill="${KIDS_INK}"/><circle cx="50" cy="100" r="3" fill="${KIDS_GOLD}"/>`
        + `<circle cx="110" cy="100" r="7.4" fill="${KIDS_INK}"/><circle cx="110" cy="100" r="3" fill="${KIDS_GOLD}"/>`
        + `<g transform="rotate(-7 80 62)">`
        + `<rect x="50" y="48" width="60" height="27" rx="13.5" fill="${KIDS_INK_2}"/>`
        + `<path d="M64 48v-8M76 48v-9M88 48v-9M100 48v-8" stroke="${KIDS_INK_2}" stroke-width="6.4" stroke-linecap="round"/>`
        + `</g>`
        + `<path d="M22 74l-7 5 7 5" stroke="${KIDS_GOLD}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M138 74l7 5-7 5" stroke="${KIDS_GOLD}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        + kidsDrop(64, 126, 0.6) + kidsDrop(100, 126, 0.6),

    feet: `<circle cx="80" cy="84" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + `<g fill="${KIDS_INK}">`
        + `<ellipse cx="62" cy="94" rx="11" ry="19"/>`
        + `<circle cx="51" cy="66" r="3.6"/><circle cx="58" cy="60" r="4"/><circle cx="66" cy="59" r="3.6"/><circle cx="73" cy="63" r="3"/>`
        + `</g>`
        + `<g fill="${KIDS_INK}" transform="translate(160,0) scale(-1,1)">`
        + `<ellipse cx="62" cy="94" rx="11" ry="19"/>`
        + `<circle cx="51" cy="66" r="3.6"/><circle cx="58" cy="60" r="4"/><circle cx="66" cy="59" r="3.6"/><circle cx="73" cy="63" r="3"/>`
        + `</g>`
        + `<path d="M80 32q-4 10-4 16" stroke="${KIDS_WATER}" stroke-width="4.6" stroke-linecap="round"/>`
        + kidsDrop(64, 34, 0.62) + kidsDrop(96, 34, 0.62),

    dua: `<circle cx="80" cy="84" r="48" fill="${KIDS_CREAM}" stroke="${KIDS_RING}" stroke-width="2"/>`
        + `<g fill="${KIDS_INK}"><rect x="50" y="62" width="7.4" height="18" rx="3.7"/><rect x="61" y="55" width="7.4" height="24" rx="3.7"/><rect x="72" y="52" width="7.4" height="27" rx="3.7"/><rect x="83" y="55" width="7.4" height="24" rx="3.7"/><rect x="94" y="62" width="7.4" height="18" rx="3.7"/></g>`
        + `<path d="M44 98q0-32 36-32t36 32q-36 13-72 0Z" fill="${KIDS_INK}"/>`
        + `<path d="M44 98q0-32 36-32t36 32" stroke="${KIDS_GOLD}" stroke-width="3" fill="none"/>`
        + `<path d="M128 40l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2Z" fill="${KIDS_GOLD}"/>`
        + `<path d="M32 46l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8Z" fill="${KIDS_GOLD_LIGHT}"/>`,

    /* ---------- الصلاة ---------- */
    stand: KIDS_FLOOR
        + kidsHead(80, 40, 12)
        + `<path d="M80 52v36" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M80 62l-11 22M80 62l11 22" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M80 88l-9 26M80 88l9 26" stroke="${KIDS_INK}" stroke-width="9" stroke-linecap="round"/>`,

    takbir: KIDS_FLOOR
        + kidsHead(80, 40, 12)
        + `<path d="M80 52v34" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M80 62l-16-6-4-14M80 62l16-6 4-14" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<circle cx="60" cy="42" r="4.8" fill="${KIDS_INK}"/><circle cx="100" cy="42" r="4.8" fill="${KIDS_INK}"/>`
        + `<path d="M80 86l-9 26M80 86l9 26" stroke="${KIDS_INK}" stroke-width="9" stroke-linecap="round"/>`
        + `<path d="M116 44q-4 10-4 16" stroke="${KIDS_GOLD_LIGHT}" stroke-width="4" stroke-linecap="round"/>`,

    qiyam: KIDS_FLOOR
        + kidsHead(80, 40, 12)
        + `<path d="M80 52v36" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M80 60l-10 18M80 60l10 18" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M72 80h16" stroke="${KIDS_INK}" stroke-width="10" stroke-linecap="round"/>`
        + `<path d="M80 88l-9 26M80 88l9 26" stroke="${KIDS_INK}" stroke-width="9" stroke-linecap="round"/>`
        + `<path d="M112 62l2 4.4 4.4 2-4.4 2-2 4.4-2-4.4-4.4-2 4.4-2Z" fill="${KIDS_GOLD_LIGHT}"/>`,

    ruku: KIDS_FLOOR
        + kidsHead(112, 66, 11)
        + `<path d="M56 86l48-18" stroke="${KIDS_INK}" stroke-width="14" stroke-linecap="round"/>`
        + `<path d="M104 70l-14 18" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M56 86v30" stroke="${KIDS_INK}" stroke-width="10" stroke-linecap="round"/>`
        + `<circle cx="64" cy="106" r="4.4" fill="${KIDS_INK}"/>`
        + `<circle cx="76" cy="102" r="4.4" fill="${KIDS_INK}"/>`,

    rise: KIDS_FLOOR
        + kidsHead(80, 44, 12)
        + `<path d="M80 56v32" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M80 64l-10 20M80 64l10 20" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M80 88l-9 26M80 88l9 26" stroke="${KIDS_INK}" stroke-width="9" stroke-linecap="round"/>`
        + `<path d="M116 92V60m0 0l-6 8m6-8l6 8" stroke="${KIDS_GOLD}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,

    sujud: KIDS_FLOOR
        + kidsHead(104, 98, 11)
        + `<path d="M56 88l44 10" stroke="${KIDS_INK}" stroke-width="14" stroke-linecap="round"/>`
        + `<path d="M56 88v24" stroke="${KIDS_INK}" stroke-width="10" stroke-linecap="round"/>`
        + `<path d="M74 96l12 16" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M86 112h18" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M40 116h6M50 116h6" stroke="${KIDS_GOLD}" stroke-width="3" stroke-linecap="round"/>`,

    sit: KIDS_FLOOR
        + kidsHead(72, 52, 12)
        + `<path d="M72 64v26" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M72 74l-12 16" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M72 90l26 12" stroke="${KIDS_INK}" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M98 102l-12 8" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M72 90l-8 20" stroke="${KIDS_INK}" stroke-width="12" stroke-linecap="round"/>`,

    sujud2: KIDS_FLOOR
        + kidsHead(104, 98, 11)
        + `<path d="M56 88l44 10" stroke="${KIDS_INK}" stroke-width="14" stroke-linecap="round"/>`
        + `<path d="M56 88v24" stroke="${KIDS_INK}" stroke-width="10" stroke-linecap="round"/>`
        + `<path d="M74 96l12 16" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M86 112h18" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<circle cx="128" cy="36" r="15" fill="${KIDS_GOLD}"/>`
        + `<text x="128" y="42" text-anchor="middle" font-size="17" font-weight="700" fill="${KIDS_INK}">٢</text>`,

    tashahhud: KIDS_FLOOR
        + kidsHead(72, 52, 12)
        + `<path d="M72 64v26" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M72 74l-12 16" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M72 74l12 14" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M84 88v-14" stroke="${KIDS_INK}" stroke-width="7" stroke-linecap="round"/>`
        + `<circle cx="84" cy="70" r="4.6" fill="${KIDS_GOLD}"/>`
        + `<path d="M72 90l26 12" stroke="${KIDS_INK}" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M98 102l-12 8" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`,

    tasleem: KIDS_FLOOR
        + kidsHead(80, 54, 12)
        + `<path d="M80 66v24" stroke="${KIDS_INK}" stroke-width="13" stroke-linecap="round"/>`
        + `<path d="M80 74l-11 16M80 74l11 16" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M80 90l26 12" stroke="${KIDS_INK}" stroke-width="12" stroke-linecap="round"/>`
        + `<path d="M106 102l-12 8" stroke="${KIDS_INK}" stroke-width="8" stroke-linecap="round"/>`
        + `<path d="M112 60q9 0 13 6" stroke="${KIDS_GOLD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
        + `<path d="M116 76q6 0 9 4" stroke="${KIDS_GOLD_LIGHT}" stroke-width="3" fill="none" stroke-linecap="round"/>`
};


const KIDS_WUDU = [
    { id: 'w1', art: 'niyyah', title: 'النية والتسمية',
      text: 'قبل ما تبدأ، نوّي في قلبك إنك بتتوضأ لله. وقول: بسم الله.',
      tip: 'النية مكانها القلب، مش بالصوت.' },
    { id: 'w2', art: 'hands', title: 'اغسل كفّيك',
      text: 'اغسل إيديك الاتنين ٣ مرات قبل ما تحطهم في الميّة.',
      tip: 'ابدأ باليمين.' },
    { id: 'w3', art: 'mouth', title: 'المضمضة',
      text: 'خد ميّة في بقك، حرّكها ٣ مرات، وبعدين ارميها.' },
    { id: 'w4', art: 'nose', title: 'الاستنشاق',
      text: 'اسحب ميّة في مناخيرك براحة ٣ مرات، وبعدين نضّفها.',
      tip: 'من غير مبالغة عشان ماتوجعكش.' },
    { id: 'w5', art: 'face', title: 'اغسل وشك',
      text: 'اغسل وشك كله ٣ مرات: من أول الشعر لحد تحت الدقن، ومن الودن للودن.' },
    { id: 'w6', art: 'arms', title: 'اغسل إيديك للكوع',
      text: 'اغسل إيدك اليمين مع الكوع ٣ مرات، وبعدها الشمال ٣ مرات.' },
    { id: 'w7', art: 'head', title: 'امسح راسك وودانك',
      text: 'امسح راسك كله بإيديك المبلولة مرة واحدة، وبعدها امسح ودانك من جوه.' },
    { id: 'w8', art: 'feet', title: 'اغسل رجليك للكعب',
      text: 'اغسل رجلك اليمين مع الكعب ٣ مرات، وبعدها الشمال.',
      tip: 'خلّي الميّة تدخل بين صوابعك.' },
    { id: 'w9', art: 'dua', title: 'الدعاء بعد الوضوء',
      text: 'أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله. اللهم اجعلني من التوابين واجعلني من المتطهرين.',
      ref: 'رواه مسلم ٢٣٤' }
];

const KIDS_SALAH = [
    { id: 's1', art: 'stand', title: 'استعد للصلاة',
      text: 'اتأكد إنك متوضّي، واستقبل القبلة، واقف عدل، ونوّي في قلبك إنك هتصلي.',
      tip: 'النية في القلب، مش بالصوت.' },
    { id: 's2', art: 'takbir', title: 'تكبيرة الإحرام',
      text: 'ارفع إيديك لحد كتفيك وقول:', dhikr: 'الله أكبر' },
    { id: 's3', art: 'qiyam', title: 'اقرأ الفاتحة',
      text: 'حط إيدك اليمين على الشمال، واقرأ سورة الفاتحة، وبعدها سورة قصيرة.',
      tip: 'السورة القصيرة في أول ركعتين بس.' },
    { id: 's4', art: 'ruku', title: 'اركع',
      text: 'اركع وحط إيديك على ركبك، وخلّي ضهرك مستقيم، وقول ٣ مرات:', dhikr: 'سبحان ربي العظيم' },
    { id: 's5', art: 'rise', title: 'ارفع من الركوع',
      text: 'ارفع واقف تاني وقول:', dhikr: 'سمع الله لمن حمده، ربنا ولك الحمد' },
    { id: 's6', art: 'sujud', title: 'اسجد',
      text: 'اسجد على الجبهة والأنف والكفين والركبتين وأطراف القدمين، وقول ٣ مرات:', dhikr: 'سبحان ربي الأعلى' },
    { id: 's7', art: 'sit', title: 'اقعد بين السجدتين',
      text: 'اقعد شوية وقول:', dhikr: 'رب اغفر لي' },
    { id: 's8', art: 'sujud2', title: 'السجدة التانية',
      text: 'اسجد تاني زي الأول، وبعدها تقوم للركعة اللي بعدها.' },
    { id: 's9', art: 'tashahhud', title: 'التشهد',
      text: 'في آخر الصلاة اقعد، واقرأ التحيات، وبعدها الصلاة الإبراهيمية.',
      dhikr: 'التحيات لله والصلوات والطيبات، السلام عليك أيها النبي ورحمة الله وبركاته، السلام علينا وعلى عباد الله الصالحين، أشهد أن لا إله إلا الله وأشهد أن محمدًا عبده ورسوله.',
      ref: 'رواه مسلم ٤٠٢',
      more: {
          label: 'وبعدها الصلاة الإبراهيمية',
          text: 'اللهم صل على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، وبارك على محمد وعلى آل محمد، كما باركت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.',
          ref: 'رواه البخاري ٣٣٧٠'
      } },
    { id: 's10', art: 'tasleem', title: 'التسليم',
      text: 'لفّ راسك يمين وقول: السلام عليكم ورحمة الله، وبعدها شمال. كده الصلاة خلصت.',
      dhikr: 'السلام عليكم ورحمة الله' }
];

const KIDS_RAKAAT = [
    { name: 'الفجر', count: '٢' },
    { name: 'الظهر', count: '٤' },
    { name: 'العصر', count: '٤' },
    { name: 'المغرب', count: '٣' },
    { name: 'العشاء', count: '٤' }
];


/* ---------- ٢٠) وضع تعليم الصلاة للعيال ----------
   خطوات الوضوء والصلاة بالرسومات، ونجمة على كل خطوة، والتقدم محفوظ لكل ولد
   عشان يرجع يكمّل من حيث وقف. الحالة كلها جوه state.kids فبتتزامن مع باقي التطبيق. */
let kidsTrack = '';        /* '' = شاشة العيال، 'wudu' أو 'salah' = جوه الخطوات */
let kidsStep = 0;          /* رقم الخطوة المفتوحة */
let kidsNaming = false;    /* بيكتب اسم الولد */
let kidsConfirm = false;   /* بيتأكد إنه عايز يمسح التقدم */
let kidsCelebrate = '';    /* الخطوة اللي لسه واخدة نجمة */

const KIDS_TOTAL = KIDS_WUDU.length + KIDS_SALAH.length;

function kidsSvg(key, cls) {
    return '<svg class="kids-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 160 160" aria-hidden="true">'
        + (KIDS_ART[key] || '') + '</svg>';
}

function kidsBlankKid(name) {
    return { id: 'kid-' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100), name: name || '', wudu: {}, salah: {} };
}

function kidsStore() {
    if (!state.kids || !Array.isArray(state.kids.list) || !state.kids.list.length) {
        const first = kidsBlankKid('');
        state.kids = { list: [first], active: first.id };
    }
    const store = state.kids;
    store.list.forEach(function (kid) {
        kid.wudu = kid.wudu || {};
        kid.salah = kid.salah || {};
    });
    if (!store.list.some(function (kid) { return kid.id === store.active; })) store.active = store.list[0].id;
    return store;
}

function kidsKid() {
    const store = kidsStore();
    return store.list.find(function (kid) { return kid.id === store.active; }) || store.list[0];
}

function kidsStars(kid) {
    return Object.keys(kid.wudu || {}).length + Object.keys(kid.salah || {}).length;
}

function kidsList(track) {
    return track === 'wudu' ? KIDS_WUDU : KIDS_SALAH;
}

function kidsLabel(track) {
    return track === 'wudu' ? 'الوضوء' : 'الصلاة';
}

function kidsDone(kid, track) {
    return kid[track] || {};
}

function kidsDoneCount(kid, track) {
    const done = kidsDone(kid, track);
    return kidsList(track).filter(function (step) { return done[step.id]; }).length;
}

/* أول خطوة لسه ماتعملتش — دي اللي بنرجع لها لما يفتح تاني */
function kidsResume(kid, track) {
    const list = kidsList(track);
    const done = kidsDone(kid, track);
    for (let i = 0; i < list.length; i++) if (!done[list[i].id]) return i;
    return list.length;
}

/* نجمة مرسومة، مش إيموجي: بتطلع نفس الشكل على كل جهاز */
function kidsStar(cls) {
    return '<svg class="kids-star' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">'
        + '<path d="M12 2.4l2.9 6 6.6.9-4.8 4.7 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.3l6.6-.9Z" fill="currentColor"/></svg>';
}

function kidsStarRow(stars) {
    let out = '<div class="kids-stars" aria-hidden="true">';
    for (let i = 0; i < KIDS_TOTAL; i++) out += '<span class="kids-st' + (i < stars ? ' on' : '') + '">' + kidsStar() + '</span>';
    return out + '</div>';
}

function kidsTrackCard(kid, track) {
    const list = kidsList(track);
    const doneCount = kidsDoneCount(kid, track);
    const complete = doneCount === list.length;
    const percent = Math.round((doneCount / list.length) * 100);
    const at = kidsResume(kid, track);
    const label = complete ? 'راجع الخطوات ✓'
        : doneCount ? 'كمّل من خطوة ' + latn(at + 1)
            : 'يلا نبدأ';
    return '<section class="card kids-track' + (complete ? ' is-done' : '') + '">'
        + '<div class="kids-track-top">'
        + '<span class="kids-thumb">' + kidsSvg(list[0].art) + '</span>'
        + '<div class="kids-track-info">'
        + '<h2>' + kidsLabel(track) + '</h2>'
        + '<span class="kids-meta">خلصت ' + latn(doneCount) + ' من ' + latn(list.length) + ' خطوات</span>'
        + '<div class="bar"><i style="width:' + percent + '%"></i></div>'
        + '</div></div>'
        + '<button class="btn ' + (complete ? 'ghost' : 'gold') + ' wide" data-act="kids-open" data-track="' + track + '">' + label + '</button>'
        + '</section>';
}

function kidsView() {
    const store = kidsStore();
    const kid = kidsKid();
    const stars = kidsStars(kid);
    const percent = Math.round((stars / KIDS_TOTAL) * 100);
    const name = kid.name || 'ولد ' + latn(store.list.indexOf(kid) + 1);
    const who = store.list.map(function (item, index) {
        return '<button class="chip kids-chip' + (item.id === kid.id ? ' on' : '') + '" data-act="kids-pick" data-id="' + item.id + '">'
            + esc(item.name || 'ولد ' + latn(index + 1)) + '</button>';
    }).join('') + '<button class="chip kids-chip kids-add" data-act="kids-add">+ ولد جديد</button>';
    const naming = kidsNaming
        ? '<div class="kids-name-row"><input id="kids-name" class="kids-input" type="text" maxlength="14" placeholder="اسمه إيه؟" value="' + esc(kid.name) + '" autocomplete="off" enterkeyhint="done">'
        + '<button class="btn gold small" data-act="kids-name-save">تمام</button></div>'
        : '<div class="kids-name-row"><span class="kids-who-line">بيلعب دلوقتي: <b>' + esc(name) + '</b></span>'
        + '<button class="btn ghost small" data-act="kids-rename">غيّر الاسم</button></div>';
    const line = stars === 0
        ? 'أول نجمة على أول خطوة. يلا نبدأ!'
        : stars >= KIDS_TOTAL
            ? 'جمعت كل النجوم يا ' + name + '!'
            : 'شغل حلو يا ' + name + '، فاضل ' + latn(KIDS_TOTAL - stars) + ' نجمة.';
    const reset = kidsConfirm
        ? '<div class="kids-name-row"><span class="kids-who-line">هتمسح نجوم ' + esc(name) + ' كلها؟</span>'
        + '<button class="btn gold small" data-act="kids-reset-yes">امسح</button>'
        + '<button class="btn ghost small" data-act="kids-reset-no">لأ</button></div>'
        : '<button class="btn ghost small" data-act="kids-reset">امسح التقدم وابدأ من الأول</button>';
    return '<div class="head"><h1>تعلّم الصلاة</h1><span class="sub">وضوء وصلاة خطوة خطوة، ونجمة على كل خطوة.</span></div>'
        + '<section class="card kids-hero">'
        + '<div class="kids-hero-num">' + latn(stars) + '<span>من ' + latn(KIDS_TOTAL) + '</span></div>'
        + kidsStarRow(stars)
        + '<p class="kids-hero-line">' + esc(line) + '</p>'
        + '<div class="bar kids-bar"><i style="width:' + percent + '%"></i></div>'
        + '</section>'
        + '<section class="card kids-who">'
        + '<div class="card-head"><span class="label">مين بيلعب؟</span></div>'
        + '<div class="chips">' + who + '</div>'
        + naming
        + '</section>'
        + kidsTrackCard(kid, 'wudu')
        + kidsTrackCard(kid, 'salah')
        + '<section class="card kids-rak">'
        + '<div class="card-head"><span class="label">كل صلاة كام ركعة؟</span></div>'
        + '<div class="kids-rak-row">' + KIDS_RAKAAT.map(function (item) {
            return '<span class="kids-rak-item"><b>' + item.count + '</b>' + item.name + '</span>';
        }).join('') + '</div>'
        + '</section>'
        + '<section class="card tight kids-parent">'
        + '<div class="card-head"><span class="label">للماما وبابا</span></div>'
        + '<p class="muted">النجوم والتقدم بيتحفظوا على الجهاز، والولد بيرجع يكمّل من أول خطوة ماخلصهاش.</p>'
        + reset
        + '</section>';
}

function kidsStepView() {
    const kid = kidsKid();
    const list = kidsList(kidsTrack);
    if (kidsStep >= list.length) return kidsWinView(kid, list);
    if (kidsStep < 0) kidsStep = 0;
    const step = list[kidsStep];
    const done = kidsDone(kid, kidsTrack);
    const got = !!done[step.id];
    const dots = list.map(function (item, index) {
        return '<span class="kids-dot' + (done[item.id] ? ' on' : '') + (index === kidsStep ? ' now' : '') + '"></span>';
    }).join('');
    const dhikr = step.dhikr ? '<div class="kids-dhikr">' + esc(step.dhikr) + '</div>' : '';
    const more = step.more
        ? '<span class="kids-sub">' + esc(step.more.label) + '</span>'
            + '<div class="kids-dhikr">' + esc(step.more.text) + '</div>'
            + (step.more.ref ? '<span class="tip-ref">' + esc(step.more.ref) + '</span>' : '')
        : '';
    const tip = step.tip ? '<p class="kids-tip"><b>نصيحة:</b> ' + esc(step.tip) + '</p>' : '';
    const ref = step.ref ? '<span class="tip-ref">' + esc(step.ref) + '</span>' : '';
    /* لو الخطوة فيها جزئين، مصدر كل جزء ييجي تحته هو، مش تحت الجزء التاني */
    const refTop = step.more ? ref : '';
    const pop = kidsCelebrate === step.id ? '<span class="kids-pop" dir="ltr">+1' + kidsStar() + '</span>' : '';
    const next = kidsStep < list.length - 1;
    const mainBtn = got
        ? (next
            ? '<button class="btn gold wide" data-act="kids-next">اللي بعدها ›</button>'
            : '<button class="btn gold wide" data-act="kids-next">شوف النتيجة' + kidsStar() + '</button>')
        : '<button class="btn gold wide" data-act="kids-done">خلصت الخطوة' + kidsStar() + '</button>';
    return '<div class="head"><h1>' + kidsLabel(kidsTrack) + '</h1><span class="sub">خطوة ' + latn(kidsStep + 1) + ' من ' + latn(list.length) + '</span></div>'
        + '<div class="kids-dots-row"><div class="kids-dots">' + dots + '</div>'
        + '<span class="kids-count">' + kidsStar() + latn(kidsDoneCount(kid, kidsTrack)) + '</span></div>'
        + '<section class="card kids-step">'
        + '<div class="kids-art">' + pop + kidsSvg(step.art) + '</div>'
        + '<h2>' + esc(step.title) + '</h2>'
        + '<p class="kids-text">' + esc(step.text) + '</p>'
        + dhikr
        + refTop
        + more
        + tip
        + (step.more ? '' : ref)
        + '<div class="chips kids-nav">'
        + (kidsStep > 0 ? '<button class="btn ghost small" data-act="kids-prev">السابق</button>' : '')
        + (got ? '<span class="kids-got">الخطوة دي خلصت' + kidsStar() + '</span>' : '')
        + '</div>'
        + mainBtn
        + '</section>';
}

function kidsWinView(kid, list) {
    const name = kid.name || 'ولد ' + latn(kidsStore().list.indexOf(kid) + 1);
    const stars = kidsStars(kid);
    const track = kidsTrack;
    const all = stars >= KIDS_TOTAL;
    const nextTrack = track === 'wudu' ? '<button class="btn gold wide" data-act="kids-open" data-track="salah">يلا نصلي ›</button>' : '';
    return '<section class="card kids-win">'
        + '<div class="kids-win-badge">' + kidsStar() + '</div>'
        + '<h2>مبروك يا ' + esc(name) + '!</h2>'
        + '<p>' + (all ? 'خلصت الوضوء والصلاة، وجمعت كل النجوم.' : 'خلصت خطوات ' + kidsLabel(track) + ' كلها، وخدت ' + latn(list.length) + ' نجوم.') + '</p>'
        + kidsStarRow(stars)
        + '<span class="kids-meta">' + latn(stars) + ' من ' + latn(KIDS_TOTAL) + ' نجمة</span>'
        + nextTrack
        + '<button class="btn ghost wide" data-act="kids-review">راجع من الأول</button>'
        + '</section>';
}

function kidsSaveName() {
    const field = document.getElementById('kids-name');
    if (!field) return;
    kidsKid().name = String(field.value || '').trim().slice(0, 14);
    kidsNaming = false;
    persist();
    render();
}

/* زرار «تم» في كيبورد الموبايل يحفظ الاسم برضه */
document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter') return;
    const field = event.target;
    if (!field || field.id !== 'kids-name') return;
    event.preventDefault();
    kidsSaveName();
});

function kidsAction(el, act) {
    const kid = kidsKid();
    if (act === 'kids-open') {
        kidsTrack = el.getAttribute('data-track') === 'salah' ? 'salah' : 'wudu';
        kidsStep = kidsResume(kid, kidsTrack);
        kidsCelebrate = '';
        kidsNaming = false;
        kidsConfirm = false;
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'kids-home') {
        kidsTrack = '';
        kidsStep = 0;
        kidsCelebrate = '';
        flash = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'kids-done') {
        const list = kidsList(kidsTrack);
        const step = list[kidsStep];
        if (!step) return;
        kid[kidsTrack] = kid[kidsTrack] || {};
        if (!kid[kidsTrack][step.id]) {
            kid[kidsTrack][step.id] = Date.now();
            kidsCelebrate = step.id;
            state = Object.assign({}, state);
            persist();
        }
        render();
        return;
    }
    if (act === 'kids-next') {
        kidsStep += 1;
        kidsCelebrate = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'kids-prev') {
        kidsStep = Math.max(0, kidsStep - 1);
        kidsCelebrate = '';
        render();
        return;
    }
    if (act === 'kids-review') {
        kidsStep = 0;
        kidsCelebrate = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'kids-pick') {
        const id = el.getAttribute('data-id');
        kidsStore().active = id;
        kidsNaming = false;
        kidsConfirm = false;
        persist();
        render();
        return;
    }
    if (act === 'kids-add') {
        const store = kidsStore();
        if (store.list.length >= 6) { flash = '٦ أولاد كفاية للجهاز الواحد.'; render(); return; }
        const fresh = kidsBlankKid('');
        store.list.push(fresh);
        store.active = fresh.id;
        kidsNaming = true;
        kidsConfirm = false;
        persist();
        render();
        setTimeout(function () {
            const field = document.getElementById('kids-name');
            if (field) field.focus();
        }, 60);
        return;
    }
    if (act === 'kids-rename') {
        kidsNaming = true;
        render();
        setTimeout(function () {
            const field = document.getElementById('kids-name');
            if (field) { field.focus(); field.select(); }
        }, 60);
        return;
    }
    if (act === 'kids-name-save') {
        kidsSaveName();
        return;
    }
    if (act === 'kids-reset') {
        kidsConfirm = true;
        render();
        return;
    }
    if (act === 'kids-reset-no') {
        kidsConfirm = false;
        render();
        return;
    }
    if (act === 'kids-reset-yes') {
        kid.wudu = {};
        kid.salah = {};
        kidsConfirm = false;
        kidsStep = 0;
        kidsCelebrate = '';
        persist();
        render();
        return;
    }
}

/* ---------- ١٤) الرسم ---------- */
const appEl = document.getElementById('app');
let tab = 'today';
try {
    const requestedTab = new URLSearchParams(location.search).get('tab');
    if (requestedTab && ['today', 'kids', 'salah', 'tasbih', 'adhkar', 'tips', 'quran', 'qibla', 'calendar', 'khatma', 'profile', 'owner'].indexOf(requestedTab) >= 0) tab = requestedTab;
} catch (e) {}
try {
    if (String(location.hash || '').toLowerCase() === '#admin') {
        tab = 'owner';
        adminDeepLink = true;
    }
} catch (e) {}
if (tab === 'owner') {
    if (!state.user) tab = 'today';
    else if (!isAdmin()) { gateOpen = true; adminPending = false; }
}
try {
    const startTab = tab;
    history.replaceState({ tab: 'today' }, '');
    if (startTab !== 'today') history.pushState({ tab: startTab }, '');
} catch (e) {}
let adhkarSet = 'list';
let prayNow = false;
let pulse = 0;
let flash = '';

function render() {
    if (!appEl) return;
    ensureDay();
    if (tab !== 'kids') { kidsTrack = ''; kidsCelebrate = ''; }
    if (state.user) checkAdmin();
    if (tab === 'owner' && !adminPinOk && !adminUnlocked && !adminPending && !supervisorMode && !gateOpen) { tab = 'today'; clearAdminHash(); }
    if (tab !== 'owner' && (adminPinOk || adminPin || adminPinErr || supervisorMode || gateOpen)) {
        /* الخروج من الإدارة يقفلها تاني */
        adminPinOk = false;
        adminPin = '';
        adminPinErr = false;
        supervisorMode = false;
        gateOpen = false;
    }
if (tab === 'owner' && isAdmin() && adminStats.state === 'idle') setTimeout(loadAdminStats, 0);
/* قايمة الإشعارات المجدولة بتتقرا أول ما تفتح الإدارة */
if (tab === 'owner' && (adminPinOk || adminUnlocked) && schedState.state === 'idle') setTimeout(loadSchedState, 0);
    if (state.user && state.needsPush && tab !== 'profile' && tab !== 'owner') {
        /* تليفونه هو مايتحبسش أبدًا */
        if (isAdminUid(currentUid())) {
            state.needsPush = false;
            try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) {}
            persist();
        } else {
            appEl.innerHTML = gateView();
            return;
        }
    }
    if (state.user && !onboardDone() && tab !== 'profile' && tab !== 'owner') {
        appEl.innerHTML = onboardView();
        return;
    }

    if (state.user && prayNow) {
        appEl.innerHTML = prayNowView();
        pulse = 0;
        return;
    }
    const body = !state.user ? signupView()
        : tab === 'kids' ? (kidsTrack ? kidsStepView() : kidsView())
        : tab === 'tasbih' ? tasbihView()
            : tab === 'adhkar' ? adhkarView()
                : tab === 'salah' ? salahView()
                : tab === 'tips' ? tipsView()
                : tab === 'quran' ? quranView()
                    : tab === 'recovery' ? recoveryView()
                : tab === 'qibla' ? qiblaView()
                    : tab === 'calendar' ? calendarView()
                        : tab === 'about' ? aboutView()
                : tab === 'dua' ? duaView()
                : tab === 'khatma' ? khatmaView()
                            : tab === 'profile' ? profileView()
                                : (tab === 'owner' && (adminUnlocked || supervisorMode || gateOpen || adminPinOk)) ? (isAdmin() ? ownerView() : adminPinView())
                                    : todayView();
    const kidsInner = tab === 'kids' && kidsTrack;
    const back = state.user && tab !== 'today'
        ? '<div class="sheet-bar"><button class="back" data-act="' + (kidsInner ? 'kids-home' : 'home') + '">‹ ' + (kidsInner ? 'تعلّم الصلاة' : 'كل الأقسام') + '</button></div>'
        : '';
    const bottomNav = (state.user && tab !== 'owner') ? navBar() : '';
    appEl.innerHTML = (flash ? '<div class="note">' + esc(flash) + '</div>' : '') + back + body + bottomNav;
    pulse = 0;
    /* السماع بيشتغل بس وهو في شاشة السبحة، وبيقف أول ما يخرج منها */
    try {
        if (tab !== 'tasbih' && voice.listening) voiceStop(false);
        else if (tab === 'tasbih' && voice.wantOn && !voice.listening) {
            setTimeout(function () {
                if (tab === 'tasbih' && voice.wantOn && !voice.listening) voiceStart(false);
            }, 0);
        }
    } catch (e) {}
}

/* ---------- ١٥) الأحداث ---------- */
function digitsOnly(value) {
    return String(value || '').replace(/\D/g, '');
}

function handleSignup() {
    const nameInput = document.getElementById('f-name');
    const errorEl = document.getElementById('f-error');
    const name = (nameInput && nameInput.value || '').trim();
    const fail = function (message) {
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        }
    };
    if (name.length < 2) return fail('اكتب اسمك الأول.');
    const isNewUser = !state.user;
    /* الاسم بس — مفيش رقم تليفون. اللي سجّل قبل كده بيفضل رقمه متخزن عنده ومش بنمسحه */
    state.user = { name: name, joinedAt: new Date().toISOString() };
    /* بوابة الإشعارات بتتفتح للمسجّل الجديد بس — اللي مسجّل قبل كده مش بيتقفل عليه */
    if (isNewUser) state.needsPush = true;
    persist();
    render();
}

/* الضغطة المطولة على اسم التطبيق (حوالي ثانية): مدخل الإدارة لأي حد،
   بس مابيفتحش غير بكلمة سر. الدوسة العادية مالهاش علاقة بالبوابة. */
let lpTimer = null;
let lpFired = false;
let lpStart = null;

/* بوابة الإدارة: الضغط المطول على اسم التطبيق بيفتحها لأي حد — بس مابتفتحش
   غير بالرقم السري (صاحب التطبيق على جهازه) أو كود المشرف (على أي جهاز). */
function openAdminGate() {
    adminPinOk = false;
    adminPin = '';
    adminPinErr = false;
    adminPinHint = false;
    supervisorMode = false;
    adminPending = false;
    gateOpen = true;
    tab = 'owner';
    render();
    window.scrollTo(0, 0);
}

function openAdminFromLongPress() {
    openAdminGate();
}

document.addEventListener('pointerdown', function (event) {
    const el = event.target.closest('[data-longpress="admin"]');
    if (!el) return;
    lpFired = false;
    lpStart = { x: event.clientX, y: event.clientY };
    clearTimeout(lpTimer);
    lpTimer = setTimeout(function () {
        lpTimer = null;
        lpFired = true;
        openAdminFromLongPress(0);
        setTimeout(function () { lpFired = false; }, 700);
    }, 800);
}, true);

document.addEventListener('pointermove', function (event) {
    if (!lpTimer || !lpStart) return;
    if (Math.abs(event.clientX - lpStart.x) > 12 || Math.abs(event.clientY - lpStart.y) > 12) {
        clearTimeout(lpTimer);
        lpTimer = null;
    }
}, true);

['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
    document.addEventListener(name, function () {
        clearTimeout(lpTimer);
        lpTimer = null;
    }, true);
});

/* لو الضغطة المطولة اشتغلت، بنمنع الضغطة العادية اللي بعدها (فتح الإعدادات) */
document.addEventListener('click', function (event) {
    if (lpFired) {
        lpFired = false;
        event.preventDefault();
        event.stopPropagation();
    }
}, true);

document.addEventListener('contextmenu', function (event) {
    if (event.target.closest('[data-longpress="admin"]')) event.preventDefault();
}, true);

document.addEventListener('click', function (event) {
    const el = event.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    const today = dateKey(new Date());

    if (act.indexOf('kids-') === 0) {
        kidsAction(el, act);
        return;
    }

    if (act === 'signup') {
        handleSignup();
        return;
    }
    if (act === 'home') {
        const st = history.state || {};
        if (st.tab && st.tab !== 'today') {
            try { history.back(); return; } catch (e) {}
        }
        tab = 'today';
        adhkarSet = 'list';
        flash = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'tips-filter') {
        tipsFilter = el.getAttribute('data-kind') || 'all';
        render();
        return;
    }
    if (act === 'tab') {
        const next = el.getAttribute('data-tab');
        if (!next || next === tab) return;
        tab = next;
        flash = '';
        render();
        window.scrollTo(0, 0);
        try { history.pushState({ tab: next }, ''); } catch (e) {}
        return;
    }
    if (act === 'tap') {
        tapTasbih();
        return;
    }
    if (act === 'voice-toggle') {
        if (voice.listening) voiceStop(true); else voiceStart(true);
        return;
    }
    if (act === 'reset') {
        state.count = 0;
        persist();
        render();
        return;
    }
    if (act === 'dhikr') {
        state.dhikr = el.getAttribute('data-value');
        state.count = 0;
        persist();
        render();
        return;
    }
    if (act === 'target') {
        state.target = Number(el.getAttribute('data-value'));
        persist();
        render();
        return;
    }
    if (act === 'pray') {
        state = togglePrayed(state, el.getAttribute('data-key'));
        persist();
        render();
        return;
    }
    if (act === 'ask') {
        const key = el.getAttribute('data-key');
        const answer = el.getAttribute('data-answer');
        if (answer === 'yes') {
            if ((state.prayed[today] || []).indexOf(key) < 0) state = togglePrayed(state, key);
            setCheckin(today, key, { a: 'yes', t: Date.now() });
            askWhy = null;
            flash = 'الله يثبتك يا صاحبي.';
        } else if (answer === 'no') {
            /* مش بنسجّل الرد غير لما يختار سبب أو يقفل — عشان الكارت يفضل ظاهر */
            askWhy = { day: today, key: key };
            askReply = null;
            flash = 'ولا يهمك، عادي.';
        } else if (answer === 'done') {
            if ((state.prayed[today] || []).indexOf(key) < 0) state = togglePrayed(state, key);
            setCheckin(today, key, { a: 'yes', t: Date.now(), late: true });
            askWhy = null;
            askReply = null;
            flash = 'الله يقبل.';
        } else if (answer === 'close') {
            const prev = checkinOf(today, key) || {};
            setCheckin(today, key, Object.assign({ a: 'no' }, prev, { closed: true, t: Date.now() }));
            askReply = null;
            askWhy = null;
            flash = '';
        } else {
            const why = el.getAttribute('data-value');
            const rec = Object.assign({ a: 'no' }, checkinOf(today, key) || {});
            if (why && why !== 'skip') rec.why = why;
            rec.t = Date.now();
            setCheckin(today, key, rec);
            if (why && why !== 'skip') {
                askWhy = null;
                askReply = { day: today, key: key, why: why };
            } else {
                askWhy = null;
                askReply = null;
            }
            flash = '';
        }
        persist();
        render();
        return;
    }
    if (act === 'pp') {
        const id = el.getAttribute('data-id');
        const item = POST_PRAYER.find(function (entry) { return entry.id === id; });
        const key = today + '|' + id;
        const current = state.adhkar[key] || 0;
        if (current < item.target) {
            state.adhkar[key] = current + 1;
            state = bump(state, 1);
            pulse = Date.now();
        }
        persist();
        render();
        return;
    }
    if (act === 'salah') {
        const id = el.getAttribute('data-id');
        const item = SALAH_SEQ.find(function (entry) { return entry.id === id; });
        if (!item) return;
        const key = today + '|' + id;
        const current = state.adhkar[key] || 0;
        if (current < item.times) {
            state.adhkar[key] = current + 1;
            state = bump(state, 1);
            pulse = Date.now();
        }
        persist();
        render();
        return;
    }
    if (act === 'salah-reset') {
        const prefix = today + '|';
        SALAH_SEQ.forEach(function (item) { delete state.adhkar[prefix + item.id]; });
        persist();
        render();
        return;
    }
    if (act === 'tips-all') {
        tipsAll = !tipsAll;
        render();
        return;
    }
    if (act === 'sadaqa') {
        state = bumpSadaqa(state, Number(el.getAttribute('data-delta')));
        persist();
        render();
        return;
    }
    if (act === 'adhkar-tab') {
        adhkarSet = el.getAttribute('data-set');
        render();
        return;
    }
    if (act === 'adhkar') {
        const id = el.getAttribute('data-id');
        const set = ADHKAR_SETS[adhkarSet] || ADHKAR_SETS.morning;
        const item = set.items.find(function (entry) { return entry.id === id; });
        const key = today + '|' + id;
        const current = state.adhkar[key] || 0;
        if (item && current < item.target) {
            state.adhkar[key] = current + 1;
            state = bump(state, 1);
            pulse = Date.now();
        }
        persist();
        render();
        return;
    }
    if (act === 'permonth') {
        const value = Number(el.getAttribute('data-value'));
        state.perMonth = value;
        if (value > 0 && !state.khatmaStart) state.khatmaStart = today;
        persist();
        render();
        return;
    }
    if (act === 'startkhatma') {
        state.khatmaStart = today;
        if (!state.perMonth) state.perMonth = 1;
        persist();
        render();
        return;
    }
    if (act === 'juzdone') {
        const juz = Number(el.getAttribute('data-juz'));
        state.khatmaDone = Object.assign({}, state.khatmaDone || {});
        state.khatmaDone[juz] = state.khatmaDone[juz] ? 0 : 1;
        persist();
        render();
        return;
    }

    if (act === 'adhkar-open') {
        adhkarSet = el.getAttribute('data-set');
        flash = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'adhkar-back') {
        adhkarSet = 'list';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'prem') {
        const prayerKey = el.getAttribute('data-key');
        const map = Object.assign({}, state.prayerRemind || {});
        map[prayerKey] = map[prayerKey] === false;
        state.prayerRemind = map;
        persist();
        if (map[prayerKey] && 'Notification' in window && Notification.permission !== 'granted') {
            if (Notification.permission === 'denied') {
                flash = NOTIFY_BLOCKED;
                render();
                return;
            }
            Notification.requestPermission().then(function (permission) {
                flash = permission === 'granted'
                    ? 'تمام — الإشعارات اتفعّلت.'
                    : NOTIFY_BLOCKED;
                render();
            });
            render();
            return;
        }
        render();
        return;
    }
    if (act === 'sunnah') {
        const sunnahKey = el.getAttribute('data-key');
        const map = Object.assign({}, state.sunnah || {});
        map[sunnahKey] = map[sunnahKey] === false;
        state.sunnah = map;
        persist();
        if (map[sunnahKey] && 'Notification' in window && Notification.permission !== 'granted') {
            if (Notification.permission === 'denied') {
                flash = NOTIFY_BLOCKED;
                render();
                return;
            }
            Notification.requestPermission().then(function (permission) {
                flash = permission === 'granted' ? 'تمام — التنبيه اتفعّل.' : NOTIFY_BLOCKED;
                pushRepref();
                render();
            });
            render();
            return;
        }
        flash = map[sunnahKey] ? 'تمام — هنفكّرك بيها مرة واحدة في اليوم.' : 'التنبيه اتقفل.';
        pushRepref();
        render();
        return;
    }
    if (act === 'praynow') {
        prayNow = true;
        render();
        return;
    }
    if (act === 'praynow-close') {
        prayNow = false;
        render();
        return;
    }
    if (act === 'praynow-done') {
        const prayerKey = el.getAttribute('data-key');
        const list = state.prayed[today] || [];
        if (list.indexOf(prayerKey) < 0) state = togglePrayed(state, prayerKey);
        prayNow = false;
        persist();
        render();
        return;
    }
    if (act === 'cal-prev' || act === 'cal-next') {
        const base = calMonthStart();
        const step = act === 'cal-next' ? 1 : -1;
        const moved = new Date(base.getFullYear(), base.getMonth() + step, 1);
        calCursor = moved.getFullYear() + '-' + String(moved.getMonth() + 1).padStart(2, '0');
        render();
        return;
    }
    if (act === 'cal-day') {
        calSel = el.getAttribute('data-key');
        render();
        return;
    }
    if (act === 'conv-g') {
        const input = document.getElementById('conv-g');
        if (input && input.value) {
            const picked = new Date(input.value + 'T00:00:00');
            calSel = input.value;
            calCursor = picked.getFullYear() + '-' + String(picked.getMonth() + 1).padStart(2, '0');
            render();
        }
        return;
    }
    if (act === 'conv-h') {
        const hd = Number((document.getElementById('conv-hd') || {}).value || 1);
        const hm = Number((document.getElementById('conv-hm') || {}).value || 1);
        const hy = Number((document.getElementById('conv-hy') || {}).value || 1447);
        const converted = hijriToGregorian(hy, hm, hd);
        calSel = dateKey(converted);
        calCursor = converted.getFullYear() + '-' + String(converted.getMonth() + 1).padStart(2, '0');
        render();
        return;
    }
    if (act === 'quran-mode') {
        quranMode = el.getAttribute('data-mode');
        render();
        return;
    }
    if (act === 'quran-open') {
        openSurah(Number(el.getAttribute('data-n')));
        return;
    }
    if (act === 'quran-juz') {
        openJuz(Number(el.getAttribute('data-n')));
        return;
    }
    if (act === 'quran-back') {
        stopAyah();
        quranOpen = null;
        quranError = '';
        quranAudioNote = '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'quran-download') {
        if (quranOpen) downloadAudio(quranOpen.ayahs, quranOpen.title);
        return;
    }
    if (act === 'quran-reload') {
        quranLoad = 'idle';
        quranTries = 0;
        quranError = '';
        render();
        return;
    }
    if (act === 'quran-find') {
        const input = document.getElementById('q-search');
        quranFilter = input ? input.value.trim() : '';
        render();
        return;
    }
    if (act === 'quran-playall') {
        if (quranOpen && quranOpen.ayahs.length) playAyah(quranOpen.ayahs[0].n);
        return;
    }
    if (act === 'quran-stop') {
        stopAyah();
        return;
    }
    if (act === 'ayah') {
        const number = Number(el.getAttribute('data-n'));
        if (quranPlaying === number) stopAyah();
        else playAyah(number);
        return;
    }
    if (act === 'recovery-done') {
        recovery.days[dateKey(new Date())] = 1;
        saveRecovery();
        render();
        return;
    }
    if (act === 'recovery-undo') {
        delete recovery.days[dateKey(new Date())];
        saveRecovery();
        render();
        return;
    }
    if (act === 'recovery-legacy-hide') {
        const st = history.state || {};
        if (st.tab && st.tab !== 'today') {
            try { history.back(); return; } catch (e) {}
        }
        tab = 'today';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'gate-on') {
        gateStart();
        return;
    }
    if (act === 'gate-retry') {
        gateStart();
        return;
    }
    if (act === 'gate-skip') {
        finishGate();
        return;
    }
    if (act === 'onboard-push') {
        try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) {}
        pushAskDone();
        pushPrompt = false;
        enablePush();
        return;
    }
    if (act === 'onboard-skip') {
        finishOnboard();
        return;
    }
    if (act === 'push-yes') {
        pushPrompt = false;
        pushAskDone();
        enablePush();
        return;
    }
    if (act === 'push-later') {
        pushPrompt = false;
        pushAskDone();
        render();
        return;
    }
    if (act === 'native-perm') {
        askNativeNotifications();
        return;
    }
    if (act === 'native-ok') {
        try { localStorage.setItem('qatra.nativeAsked', '1'); } catch (e) {}
        flash = 'تمام.';
        render();
        return;
    }
    if (act === 'push-on') {
        enablePush();
        return;
    }
    if (act === 'push-test') {
        testNotification();
        return;
    }
    if (act === 'share') {
        shareApp();
        return;
    }
    if (act === 'dua-open') {
        duaOpen = el.getAttribute('data-id') || '';
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (act === 'dua-back') {
        duaOpen = '';
        render();
        return;
    }
    if (act === 'share-card') {
        shareAdhkarCard(el.getAttribute('data-label'));
        return;
    }
    if (act === 'kahf-toggle') {
        setKahfNotify(!kahfPref());
        return;
    }
    if (act === 'fasting-toggle') {
        setNotifyFlag('fastingNotify', !fastingPref(), 'هنفكّرك بصيام الاثنين والخميس والأيام البيض.', 'تذكير الصيام اتقفل.');
        return;
    }
    if (act === 'events-toggle') {
        setNotifyFlag('eventsNotify', !eventsPref(), 'هنفكّرك بالمناسبات قبلها بيوم.', 'تنبيه المناسبات اتقفل.');
        return;
    }
    if (act === 'adhkar-toggle') {
        const prefs = adhkarPref();
        setAdhkarAll(!(prefs.morning && prefs.evening));
        return;
    }
    if (act === 'pin-key') {
        if (adminPin.length < 4) {
            adminPin += el.getAttribute('data-d');
            adminPinErr = false;
            adminPinHint = false;
        }
        if (adminPin.length === 4) verifyAdminPin();
        else render();
        return;
    }
    if (act === 'pin-del') {
        adminPin = adminPin.slice(0, -1);
        adminPinErr = false;
        adminPinHint = false;
        render();
        return;
    }
    if (act === 'admin-sec') {
        adminSection = el.getAttribute('data-sec') || 'devices';
        render();
        return;
    }
    if (act === 'people-refresh') {
        peopleState = { state: 'idle', list: [], page: 0, pushOk: true, logOk: false };
        render();
        return;
    }
    if (act === 'people-page') {
        const next = Number(el.getAttribute('data-page'));
        if (!isNaN(next) && next >= 0) {
            peopleState.page = next;
            render();
            window.scrollTo(0, 0);
        }
        return;
    }
    if (act === 'sched-add') {
        schedAdd();
        return;
    }
    if (act === 'sched-cancel') {
        schedCancel(el.getAttribute('data-id') || '');
        return;
    }
    if (act === 'sched-refresh') {
        loadSchedState();
        return;
    }
    if (act === 'sup-refresh') {
        loadSupervisorStats();
        return;
    }
    if (act === 'diag-refresh') {
        pushDiag = { state: 'idle' };
        render();
        return;
    }
    if (act === 'resubscribe') {
        resubscribePush();
        return;
    }
    if (act === 'stats-refresh') {
        adminStats = { state: 'idle' };
        render();
        return;
    }
    if (act === 'adhan-play') {
        playAdhan();
        return;
    }
    if (act === 'adhan-stop') {
        stopAdhan();
        render();
        return;
    }
    if (act === 'adhan-toggle') {
        state.adhanSound = !state.adhanSound;
        persist();
        render();
        return;
    }
    if (act === 'qibla-on') {
        startCompass();
        return;
    }
    if (act === 'install') {
        askInstall();
        return;
    }
    if (act === 'ios-steps') {
        iosHelp = 'steps';
        render();
        return;
    }
    if (act === 'ios-safari') {
        iosHelp = 'safari';
        render();
        return;
    }
    if (act === 'ios-close') {
        iosHelp = '';
        render();
        return;
    }
    if (act === 'copy-link') {
        const url = siteUrl();
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(function () { flash = 'اللينك اتنسخ — افتحه في سفاري.'; render(); });
                return;
            }
        } catch (e) {}
        flash = 'اللينك: ' + url;
        render();
        return;
    }
    if (act === 'open-chrome') {
        openInChrome();
        return;
    }
    if (act === 'notify') {
        askNotifications();
        return;
    }
    if (act === 'wipe') {
        if (window.confirm('هتمسح كل حاجة على الجهاز: الاسم والرقم والصلوات والأذكار. متأكد؟')) {
            state = Object.assign({}, DEFAULT_STATE);
            state.updatedAt = Date.now();
            saveLocal();
            recovery = { hidden: false, days: {} };
            try { localStorage.removeItem(RECOVERY_KEY); } catch (e) {}
            if (dbRef) dbRef.remove().catch(function () {});
            render();
        }
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !state.user) {
        const active = document.activeElement;
        if (active && active.id === 'f-name') handleSignup();
    }
});

/* ---------- ١٦) PWA: التثبيت والإشعارات ---------- */
let deferredPrompt = null;
let swRegistration = null;

window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
});

function askInstall() {
    if (inAppBrowser()) {
        openInChrome();
        return;
    }
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt = null;
        return;
    }
    flash = 'لو الزرار مش شغال: من متصفح الموبايل افتح القائمة (⋮) واختار «إضافة إلى الشاشة الرئيسية». على الآيفون: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية».';
    render();
}

const NOTIFY_BLOCKED = 'الإشعارات مقفولة للموقع ده. من المتصفح: الإعدادات ← إعدادات الموقع ← الإشعارات ← سماح، وبعدها ارجع للتطبيق.';

function notifyGranted() {
    return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

function notifyStateLabel() {
    if (typeof Notification === 'undefined') return 'المتصفح مش بيدعمها';
    const state = Notification.permission;
    if (state === 'granted') return 'مسموحة';
    if (state === 'denied') return 'مقفولة';
    return 'مش متفعلة';
}

/* بيطلب الإذن مرة واحدة بس؛ المتصفح هو اللي بيحفظ الحالة بعد كده */
function askNotifyOnce(afterGranted) {
    if (typeof Notification === 'undefined') {
        flash = 'المتصفح ده مش بيدعم الإشعارات.';
        render();
        return;
    }
    if (Notification.permission === 'granted') {
        flash = afterGranted || 'الإشعارات متفعلة بالفعل.';
        render();
        return;
    }
    if (Notification.permission === 'denied') {
        flash = NOTIFY_BLOCKED;
        render();
        return;
    }
    Notification.requestPermission().then(function (permission) {
        flash = permission === 'granted'
            ? (afterGranted || 'الإشعارات اتفعّلت.')
            : NOTIFY_BLOCKED;
        render();
    });
}

function askNotifications() {
    if (!('Notification' in window)) {
        flash = 'المتصفح ده مش بيدعم الإشعارات.';
        render();
        return;
    }
    /* المتصفح هو اللي بيحفظ الإذن، فبنقرا حالته قبل ما نطلب تاني — الطلب بيظهر مرة واحدة بس */
    if (Notification.permission === 'granted') {
        flash = 'الإشعارات متفعلة بالفعل — هتوصلك وانت فاتح التطبيق.';
        render();
        return;
    }
    if (Notification.permission === 'denied') {
        flash = NOTIFY_BLOCKED;
        render();
        return;
    }
    Notification.requestPermission().then(function (permission) {
        if (permission === 'granted') {
            /* الإذن لوحده مش كفاية: لازم اشتراك push عشان الإشعار يوصل */
            if (pushReady() && !pushOn()) { enablePush(); return; }
            flash = 'الإشعارات اتفعّلت.';
            notify('الإشعارات شغالة ✓', 'الإشعارات اتفعّلت على الجهاز ده.');
        } else if (permission === 'denied') {
            flash = NOTIFY_BLOCKED;
        } else {
            flash = 'لسه مفيش إذن إشعارات. من غير إذن مش هقدر أنبّهك — دوس «فعّل الإشعارات» تاني واسمح.';
        }
        render();
    });
}

function notify(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (swRegistration && swRegistration.showNotification) {
        swRegistration.showNotification(title, { body: body, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'ar', dir: 'rtl' });
    } else {
        try { new Notification(title, { body: body, icon: 'icon-192.png' }); } catch (e) {}
    }
}

const NOTIFIED_KEY = 'qatra.notified';

/* تنبيه «قبل الأذان» اتشال خلاص: مفيش أي تذكير غير إشعار وقت الصلاة نفسه */
function checkReminders() {
    return;
}

/* ---------- ١٦ب) بحث السور وهو بيكتب ---------- */
document.addEventListener('input', function (event) {
    if (!event.target || event.target.id !== 'q-search') return;
    quranFilter = String(event.target.value || '').trim();
    const box = document.getElementById('q-list');
    if (box) box.innerHTML = quranRows();
});

window.addEventListener('online', function () {
    schedFlush();
    render();
});
window.addEventListener('offline', function () { render(); });

window.addEventListener('hashchange', function () {
    if (String(location.hash || '').toLowerCase() !== '#admin') return;
    openAdminDeepLink();
});

/* زرار الرجوع بتاع الموبايل: قسم ← الرئيسية، ومن الرئيسية يخرج من التطبيق. */
window.addEventListener('popstate', function (event) {
    const st = event.state || {};
    let next = st.tab || 'today';
    if (next === 'owner' && !canAdmin()) next = 'today';

    tab = next;
    if (next !== 'kids') { kidsTrack = ''; kidsCelebrate = ''; }
    if (next === 'today') { adhkarSet = 'list'; tipsAll = false; }
    flash = '';
    render();
    window.scrollTo(0, 0);
});

/* ---------- ١٦ب) الرد على إشعار الأذان: «صليت» أو «بعدين» ---------- */
function markFromNotification(type, prayer) {
    if (PRAYER_ONLY.indexOf(prayer) < 0) return;
    const day = dateKey(new Date());
    if (type === 'prayed') {
        if ((state.prayed[day] || []).indexOf(prayer) < 0) state = togglePrayed(state, prayer);
        setCheckin(day, prayer, { a: 'yes', src: 'notif', t: Date.now() });
        flash = 'تم — سجّلناها ليك.';
        askWhy = null;
    } else {
        setCheckin(day, prayer, { a: 'no', src: 'notif', t: Date.now() });
        askWhy = { day: day, key: prayer };
    }
    persist();
    render();
}

try {
    const params = new URLSearchParams(location.search);
    const fromPrayed = params.get('prayed');
    const fromLater = params.get('later');
    if (fromPrayed) markFromNotification('prayed', fromPrayed);
    else if (fromLater) markFromNotification('later', fromLater);
    if (fromPrayed || fromLater) {
        try { history.replaceState(null, '', location.pathname); } catch (e) {}
    }
} catch (e) {}

if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
    navigator.serviceWorker.addEventListener('message', function (event) {
        const data = (event && event.data) || {};
        if (data.type === 'prayed' || data.type === 'later') markFromNotification(data.type, data.prayer);
    });
}

/* كارت الإشعارات: مفيش إيقاف — بس حالة + زرار تفعيل لو الإذن لسه مش متاخد */
function pushCard() {
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    /* الآيفون: الإشعارات محتاجة iOS 16.4+ والتطبيق مضاف للشاشة الرئيسية */
    if (isIOS()) {
        if (iosVersion() && iosVersion() < 16.4) {
            return '<section class="card"><div class="card-head"><span class="label">إشعارات الأذان</span>'
                + '<span class="badge">محتاجة تحديث</span></div>'
                + '<p class="muted">إشعارات الويب على الآيفون محتاجة iOS 16.4 أو أحدث. حدّث النظام من الإعدادات ← عام ← تحديث البرنامج، وبعدها ارجع افتح التطبيق.</p>'
                + '<div class="chips"><button class="btn ghost small" data-act="push-test">جرّب إشعار</button></div></section>';
        }
        if (!isStandalone()) {
            return '<section class="card"><div class="card-head"><span class="label">إشعارات الأذان</span>'
                + '<span class="badge">بعد التثبيت</span></div>'
                + '<p class="muted">على الآيفون الإشعارات بتشتغل بعد ما تضيف التطبيق للشاشة الرئيسية: سفاري ← مشاركة ← «إضافة إلى الشاشة الرئيسية»، وبعدها افتحه من الأيقونة ودوس «فعّل الإشعارات».</p>'
                + '<div class="chips"><button class="btn gold small" data-act="ios-steps">إزاي أثبّته</button>'
                + '<button class="btn ghost small" data-act="push-test">جرّب إشعار</button></div></section>';
        }
    }
    let badge = 'شغالة';
    let line = 'بيوصلك وقت كل صلاة';
    let button = '';
    if (perm === 'denied') {
        badge = 'الإشعارات مقفولة';
        line = 'الإشعارات متقفلة من المتصفح، فمش هيوصلك تنبيه أذان. عشان تفتحها: إعدادات كروم ← إعدادات المواقع ← الإشعارات ← اسمح لـ ' + siteHost() + '، وبعدها ارجع افتح التطبيق.';
    } else if (perm !== 'granted') {
        badge = 'محتاجة تفعيل';
        line = 'دوسة واحدة منك وخلاص — بعدها الإشعار بيوصلك وقت كل صلاة.';
        button = '<button class="btn gold small" data-act="push-on">فعّل الإشعارات</button>';
    }
    const prefs = adhkarPref();
    const allOn = prefs.morning && prefs.evening;
    const adhkarRow = perm === 'granted'
        ? '<div class="switch-row">'
          + '<div class="switch-text"><div class="switch-title">أذكار الصباح والمساء</div>'
          + '<div class="switch-sub">تذكير بعد الفجر وبعد العصر</div></div>'
          + '<button class="switch' + (allOn ? ' on' : '') + '" data-act="adhkar-toggle" role="switch"'
          + ' aria-checked="' + (allOn ? 'true' : 'false') + '" aria-label="تذكير أذكار الصباح والمساء"><i></i></button>'
          + '</div>'
          + '<div class="switch-row"><div class="switch-text"><div class="switch-title">سورة الكهف كل جمعة</div>'
          + '<div class="switch-sub">تذكير صباح الجمعة</div></div>'
          + '<button class="switch' + (kahfPref() ? ' on' : '') + '" data-act="kahf-toggle" role="switch"'
          + ' aria-checked="' + (kahfPref() ? 'true' : 'false') + '" aria-label="تذكير سورة الكهف"><i></i></button></div>'
          + '<div class="switch-row"><div class="switch-text"><div class="switch-title">تذكير الصيام</div>'
          + '<div class="switch-sub">الاثنين والخميس والأيام البيض</div></div>'
          + '<button class="switch' + (fastingPref() ? ' on' : '') + '" data-act="fasting-toggle" role="switch"'
          + ' aria-checked="' + (fastingPref() ? 'true' : 'false') + '" aria-label="تذكير الصيام"><i></i></button></div>'
          + '<div class="switch-row"><div class="switch-text"><div class="switch-title">المناسبات الدينية</div>'
          + '<div class="switch-sub">رمضان، عاشوراء، العشر، ليلة القدر</div></div>'
          + '<button class="switch' + (eventsPref() ? ' on' : '') + '" data-act="events-toggle" role="switch"'
          + ' aria-checked="' + (eventsPref() ? 'true' : 'false') + '" aria-label="تنبيه المناسبات"><i></i></button></div>'
        : '';
    return '<section class="card"><div class="card-head"><span class="label">إشعارات الأذان</span>'
        + '<span class="badge' + (perm === 'denied' ? ' warn' : '') + '">' + badge + '</span></div>'
        + '<p class="muted">' + line + '</p>'
        + '<div class="chips">' + button
        + '<button class="btn ghost small" data-act="push-test">جرّب إشعار</button></div>'
        + adhkarRow + '</section>';
}

/* ---------- ١٦هـ) أول مرة: ترحيب + الإشعارات ---------- */
const ONBOARD_KEY = 'qatra.onboard.done';

function onboardDone() {
    try { return localStorage.getItem(ONBOARD_KEY) === '1'; } catch (e) { return true; }
}

function finishOnboard() {
    try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) {}
    pushPrompt = false;
    render();
}

function onboardView() {
    const name = (state.user && state.user.name) || '';
    /* الآيفون: الإشعارات مش هتشتغل قبل التثبيت، فبنقولها له بصراحة بدل زرار مش هينفع */
    const iosBlocked = isIOS() && !isStandalone();
    const action = iosBlocked
        ? '<button class="btn gold wide" data-act="ios-steps">إزاي أثبّته على الشاشة</button>'
        : '<button class="btn gold wide" data-act="onboard-push">فعّل الإشعارات</button>';
    return '<div class="head"><h1 class="app-title" data-longpress="admin" role="button" tabindex="0">' + esc(APP_NAME) + '</h1>'
        + '<span class="sub">خطوة واحدة قبل ما نبدأ</span></div>'
        + '<section class="card"><div class="card-head"><span class="label">أهلاً' + (name ? ' يا ' + esc(name) : ' بيك') + '</span></div>'
        + '<p class="verse" style="font-size:16px">ربنا يباركلك في يومك، ويجعله خطوة أقرب.</p>'
        + '<p class="muted">مواقيت الصلاة هتتحسب على مدينتك، والأذكار والسبحة جاهزين.</p>'
        + '</section>'
        + '<section class="card"><div class="card-head"><span class="label">تنبيه الأذان</span><span class="badge">آخر خطوة</span></div>'
        + '<p class="verse" style="font-size:15.5px">بيوصلك وقت كل صلاة.</p>'
        + '<p class="muted">' + (iosBlocked
            ? 'على الآيفون الإشعارات بتشتغل بعد ما تضيف التطبيق للشاشة الرئيسية.'
            : 'المتصفح هيسألك مرة واحدة بس، ولو قلت لأ مش هيوقف حاجة — تقدر تفعّلها بعدين من الإعدادات.') + '</p>'
        + '<div class="chips">' + action + '</div>'
        + '<button class="btn ghost wide" data-act="onboard-skip" style="margin-top:8px">مش دلوقتي، كمّل من غير إشعارات</button>'
        + '</section>';
}

/* ---------- ١٦و) بوابة الإشعارات: إجبارية للمسجّل الجديد ---------- */
let gateBusy = false;
let gateErr = '';

function canPushHere() {
    if (!pushReady() || typeof Notification === 'undefined') return false;
    if (isIOS() && !isStandalone()) return false;
    return true;
}

function finishGate() {
    state.needsPush = false;
    try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) {}
    pushAskDone();
    pushPrompt = false;
    persist();
    render();
    window.scrollTo(0, 0);
}

function gateView() {
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    const name = (state.user && state.user.name) || '';
    const head = '<div class="head"><h1 class="app-title" data-longpress="admin" role="button" tabindex="0">' + esc(APP_NAME) + '</h1>'
        + '<span class="sub">خطوة أخيرة قبل ما نبدأ</span></div>';

    /* متصفح مش بيدعم إشعارات الويب (أو آيفون لسه مش مثبّت): مش بنحبس حد على حاجة مش في إيده */
    if (!canPushHere()) {
        return head + '<section class="card"><div class="card-head"><span class="label">تنبيه الأذان</span>'
            + '<span class="badge">مش متاح هنا</span></div>'
            + '<p class="verse" style="font-size:15.5px">المتصفح ده مش بيدعم إشعارات الويب.</p>'
            + '<p class="muted">' + (isIOS() && !isStandalone()
                ? 'على الآيفون الإشعارات بتشتغل بعد إضافة التطبيق للشاشة الرئيسية من سفاري. تقدر تكمّل دلوقتي وتفعّلها بعدين.'
                : 'تقدر تكمّل عادي، وتفعّل الإشعارات بعدين من الإعدادات على متصفح بيدعمها.') + '</p>'
            + '<button class="btn gold wide" data-act="gate-skip">كمّل</button></section>';
    }

    if (perm === 'denied') {
        return head + '<section class="card"><div class="card-head"><span class="label">الإشعارات مقفولة</span>'
            + '<span class="badge warn">لازم تتفعّل</span></div>'
            + '<p class="verse" style="font-size:15.5px">' + (name ? esc(name) + '، ' : '') + 'التطبيق محتاج إذن الإشعارات عشان يفتح.</p>'
            + '<p class="muted">المتصفح رفض الإذن قبل كده، فمش هيسألك تاني لوحده. افتحها كده:</p>'
            + '<ol class="gate-steps">'
            + '<li>دوس على علامة القفل 🔒 جنب عنوان الموقع فوق.</li>'
            + '<li>اختار «الإشعارات» وخليها «سماح».</li>'
            + '<li>ارجع للتطبيق — هيكمّل لوحده على طول.</li>'
            + '</ol>'
            + '<div class="chips"><button class="btn gold small" data-act="gate-retry">جرّب تاني</button></div>'
            + '<p class="muted">الشاشة دي هتكمّل لوحدها أول ما الإذن يتفتح.</p></section>';
    }

    const busyLine = gateBusy
        ? '<p class="muted">بنجهّز الإشعارات…</p>'
        : (gateErr ? '<p class="error">' + esc(gateErr) + '</p>' : '');
    return head + '<section class="card"><div class="card-head"><span class="label">تنبيه الأذان</span>'
        + '<span class="badge">لازم تتفعّل</span></div>'
        + '<p class="verse" style="font-size:15.5px">' + (name ? esc(name) + '، ' : '') + 'خطوة واحدة وندخل.</p>'
        + '<p class="muted">هنبعتلك إشعار وقت كل صلاة. المتصفح هيسألك مرة واحدة بس.</p>'
        + '<button class="btn gold wide" data-act="gate-on">' + (gateBusy ? '…' : 'فعّل الإشعارات') + '</button>'
        + busyLine
        + '</section>';
}

async function gateSubscribe() {
    gateBusy = true;
    gateErr = '';
    render();
    try {
        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToBytes(PUSH_VAPID),
            });
        }
        const saved = await pushSinkSave(subscription);
        if (!saved || !saved._saved) throw new Error('not-saved');
        gateBusy = false;
        finishGate();
        flash = 'تمام — الإشعارات اتفعّلت.';
    } catch (e) {
        gateBusy = false;
        gateErr = 'مش قادر أسجّل الإشعارات. جرّب تاني.';
        render();
    }
}

async function gateStart() {
    if (gateBusy) return;
    gateErr = '';
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        gateSubscribe();
        return;
    }
    gateBusy = true;
    render();
    let perm = 'denied';
    try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; }
    gateBusy = false;
    if (perm === 'granted') gateSubscribe();
    else render();
}

/* أول ما الإذن يتفتح من إعدادات المتصفح، الصفحة تلاحظ وتكمّل لوحدها */
function watchGatePermission() {
    try {
        if (!navigator.permissions || !navigator.permissions.query) return;
        navigator.permissions.query({ name: 'notifications' }).then(function (st) {
            st.onchange = function () {
                if (!state.needsPush) return;
                if (typeof Notification !== 'undefined' && Notification.permission === 'granted') gateSubscribe();
                else render();
            };
        }).catch(function () {});
    } catch (e) {}
}

document.addEventListener('visibilitychange', function () {
    if (!state.needsPush || document.visibilityState !== 'visible') return;
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') gateSubscribe();
    else render();
});

/* ---------- ١٦ج) شاشة الإقلاع ---------- */
let bootHidden = false;

function hideBoot() {
    if (bootHidden) return;
    bootHidden = true;
    const el = document.getElementById('boot');
    if (!el) return;
    el.classList.add('hide');
    setTimeout(function () {
        el.classList.add('gone');
        if (el.parentNode) el.parentNode.removeChild(el);
    }, 360);
}

/* ---------- ١٦د) طلب الإشعارات مع أول لمسة ---------- */
const PUSH_ASKED_KEY = 'qatra.push.asked';
let pushPrompt = false;

function pushAskAnswered() {
    try { return !!localStorage.getItem(PUSH_ASKED_KEY); } catch (e) { return true; }
}

function pushAskDone() {
    try { localStorage.setItem(PUSH_ASKED_KEY, '1'); } catch (e) {}
}

function shouldOfferPush() {
    if (pushAskAnswered()) return false;
    if (!pushReady() || typeof Notification === 'undefined') return false;
    return Notification.permission === 'default';
}

/* حالة إذن الإشعارات جوّه تطبيق أندرويد (WebView): true مسموح، false مرفوض،
   null مش عارفين (نسخة أقدم من التطبيق ما بتقولش). */
function nativeNotifyState() {
    if (!window.SakinaNative) return null;
    try {
        if (typeof window.SakinaNative.checkSelfPermission === 'function') {
            const v = window.SakinaNative.checkSelfPermission();
            if (v === true || v === false) return v;
            if (typeof v === 'string') {
                if (/granted|allowed|true/i.test(v)) return true;
                if (/denied|false/i.test(v)) return false;
            }
        }
    } catch (e) {}
    try {
        if (typeof window.SakinaNative.canScheduleExactAlarms === 'function') {
            const v = window.SakinaNative.canScheduleExactAlarms();
            if (v === true || v === false) return v;
        }
    } catch (e) {}
    return null;
}

/* الإشعارات بتتحسب مفعّلة بس لما يبقى فيه اشتراك حقيقي محفوظ، أو تطبيق أندرويد
   والإذن بتاعه مفتوح فعلًا. كارت التفعيل بيفضل يظهر لحد ما يتفعّل. */
function notifyEnabledHere() {
    if (window.SakinaNative) {
        const st = nativeNotifyState();
        if (st === true) return true;
        if (st === false) return false;
        /* مش عارفين: بنسأل مرة واحدة بس وبعدها منزنّش على حد */
        try { return localStorage.getItem('qatra.nativeAsked') === '1'; } catch (e) { return false; }
    }
    try {
        if (localStorage.getItem(PUSH_STATE_KEY) === 'on') return true;
    } catch (e) {}
    return false;
}

/* زر «اسمح بالإشعارات» جوّه تطبيق أندرويد */
function askNativeNotifications() {
    try {
        if (window.SakinaNative && typeof window.SakinaNative.askPermission === 'function') {
            window.SakinaNative.askPermission();
        } else if (window.SakinaNative && typeof window.SakinaNative.requestPermissions === 'function') {
            window.SakinaNative.requestPermissions();
        }
    } catch (e) {}
    try { localStorage.setItem('qatra.nativeAsked', '1'); } catch (e) {}
    flash = 'لو الإشعارات لسه مقفولة: إعدادات التليفون ← التطبيقات ← سَكينة ← الإشعارات ← اسمح.';
    render();
}

function pushPromptCard() {
    /* جوّه تطبيق أندرويد: الإشعارات محلية وبيتحكم فيها إذن النظام، مش إذن الموقع */
    if (window.SakinaNative) {
        return '<section class="card tight notify-prompt">'
            + '<div class="card-head"><span class="label">إشعارات الأذان</span><span class="badge warn">محتاجة تفعيل</span></div>'
            + '<p class="muted">إشعارات الأذان جوّه التطبيق محتاجة إذن الإشعارات من أندرويد. لو مش بتوصلك، دوس الزرار واسمح.</p>'
            + '<div class="chips"><button class="btn gold small" data-act="native-perm">اسمح بالإشعارات</button>'
            + '<button class="btn ghost small" data-act="native-ok">الإشعارات شغالة عندي</button></div>'
            + '</section>';
    }
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    const android = /Android/i.test(String((navigator && navigator.userAgent) || ''));
    const apkLink = '<a class="btn ghost small" style="text-decoration:none" href="' + ANDROID_APK + '" download>نزّل تطبيق أندرويد</a>';
    let body, action;
    if (canPushHere() && perm === 'default') {
        body = 'هنبعتلك إشعار في وقت كل صلاة.';
        action = '<button class="btn gold small" data-act="push-yes">فعّل الإشعارات</button>';
    } else if (canPushHere() && perm === 'denied') {
        body = 'الإشعارات مقفولة من إعدادات الموقع. دوس على علامة القفل جنب العنوان وخلي «الإشعارات» سماح.';
        action = '<button class="btn gold small" data-act="notify">جرّب تاني</button>';
    } else {
        body = (isIOS() && !isStandalone())
            ? 'على الآيفون الإشعارات بتشتغل بعد ما تضيف التطبيق للشاشة الرئيسية من سفاري.'
            : 'المتصفح ده مش بيدعم إشعارات الويب.';
        action = android ? apkLink : '';
    }
    const androidLine = (android && canPushHere())
        ? '<p class="muted">وعايزها توصل والتطبيق مقفول؟ ' + apkLink + '</p>'
        : '';
    return '<section class="card tight notify-prompt">'
        + '<div class="card-head"><span class="label">إشعار عند كل صلاة</span><span class="badge">مقفول</span></div>'
        + '<p class="muted">' + body + '</p>'
        + '<div class="chips">' + action + '</div>'
        + androidLine
        + '</section>';
}

document.addEventListener('pointerdown', function onFirstTouch() {
    document.removeEventListener('pointerdown', onFirstTouch, true);
    if (!shouldOfferPush()) return;
    pushPrompt = true;
    /* بنستنى اللمسة نفسها تخلص الأول، وبعدين نعرض الكارت */
    setTimeout(function () { render(); }, 400);
}, true);

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (event) {
        const d = event.data || {};
        if (d.type === 'push-arrived' && tab === 'owner' && isAdmin()) loadPushDiag();
    });
}

/* ---------- ١٧) التشغيل ---------- */
initFirebase();
watchGatePermission();
render();
hideBoot();
reportDiagOnce();
loadPushSink();
ensurePushSubscription();

/* لو الـservice worker اتحدّث والتطبيق مفتوح، بنعمل تحديث للصفحة مرة واحدة
   عشان النسخة الجديدة تشتغل من غير ما حد يقفل التطبيق ويفتحه. */
if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
    const hadController = !!navigator.serviceWorker.controller;
    let swReloaded = false;
    try { swReloaded = sessionStorage.getItem('qatra.swReload') === '1'; } catch (e) {}
    navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController || swReloaded) return;
        swReloaded = true;
        try { sessionStorage.setItem('qatra.swReload', '1'); } catch (e) {}
        location.reload();
    });
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function (registration) {
        swRegistration = registration;
        /* جيت هاب بيخلي sw.js في كاش المتصفح ١٠ دقايق، فمن غير كده أي نشر
           ممكن يقعد مخفي لحد ما الكاش يفرّغ لوحده. update() بيتخطى الكاش. */
        try { registration.update(); } catch (e) {}
    }).catch(function () {
        /* الملف بيشتغل عادي من غير service worker */
    });
}

/* لو كان فيه أوامر جدولة اتكتبت والتطبيق أوفلاين، بتتبعت أول ما يفتح والنت موجود */
setTimeout(function () {
    if (typeof navigator === 'undefined' || navigator.onLine !== false) schedFlush();
}, 4000);

setInterval(function () {
    if (ensureDay()) render();
}, 15000);

document.addEventListener('visibilitychange', function () {
    /* كل مرة التطبيق يرجع للمقدمة: نشوف لو فيه نسخة جديدة على السيرفر */
    if (document.visibilityState === 'visible' && voice.wantOn && voice.paused && tab === 'tasbih') {
        voice.paused = false;
        setTimeout(function () { if (tab === 'tasbih' && voice.wantOn && !voice.listening) voiceStart(false); }, 300);
    }
    if (document.visibilityState === 'visible' && navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        try {
            navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update(); }).catch(function () {});
        } catch (e) {}
    }
    if (ensureDay()) render();
});

setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    checkReminders();
    checkAdhan();
    if (state.user && tab === 'today') render();
}, 30000);
