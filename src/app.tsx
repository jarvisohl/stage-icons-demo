import { useState, useEffect, useRef, useMemo, useCallback, Image, useGrokTheme } from "grok/canvas";
import type { CSSProperties, ChangeEvent, PointerEvent as RPointerEvent, KeyboardEvent as RKeyboardEvent, ReactNode } from "grok/canvas";

type Lang = "en" | "ar";
type Stream = "lobby" | "live" | "holding" | "ended";
type Mark = "stage" | "drift" | "couture";
type Sheet = "none" | "ticket" | "recover";
type PayPhase = "idle" | "confirming" | "declined";
type AttStatus = "paid" | "comped" | "revoked";

interface Ev {
  id: string; mark: Mark; en: string; ar: string; tagEn: string; tagAr: string;
  price: number; bg: string; accent: string; hi: string; lo: string; ink: string;
  beam2: string; start: string; sample: boolean;
}

const LOGO = "asset:stage-icons-logo-trimmed.png";

const PRESETS: Ev[] = [
  { id: "stage", mark: "stage", en: "Stage Icons Live", ar: "ستيج آيكونز لايف", tagEn: "One night. One stage. Live from Riyadh.", tagAr: "ليلة واحدة. مسرح واحد. بث مباشر من الرياض.", price: 149, bg: "#050507", accent: "#F5B81B", hi: "#FFD45C", lo: "#B88108", ink: "#09090B", beam2: "#FFFFFF", start: "2026-12-25T21:00:00+03:00", sample: false },
  { id: "drift", mark: "drift", en: "Diriyah Drift Nights", ar: "دريفت الدرعية", tagEn: "Sample event · Night runs under the lights of Diriyah.", tagAr: "فعالية تجريبية · جولات ليلية تحت أضواء الدرعية.", price: 99, bg: "#040812", accent: "#00E5FF", hi: "#7DF3FF", lo: "#0091B8", ink: "#031018", beam2: "#3B82F6", start: "2027-01-08T21:00:00+03:00", sample: true },
  { id: "couture", mark: "couture", en: "Riyadh Couture Live", ar: "كوتور لايف", tagEn: "Sample event · The season's runway, streamed live.", tagAr: "فعالية تجريبية · عرض أزياء الموسم مباشرة.", price: 199, bg: "#0B0508", accent: "#F0B6A2", hi: "#FCD7CA", lo: "#B87662", ink: "#16070B", beam2: "#DC143C", start: "2027-01-15T20:00:00+03:00", sample: true },
];

const SWATCHES = ["#F5B81B", "#00E5FF", "#F0B6A2", "#A855F7", "#22C55E", "#F43F5E"];

const en = {
  demo: "Demo · example data", sample: "Sample event",
  attendee: "Attendee", admin: "Admin Studio",
  event: "Event", liveRoom: "Live Room", pass: "My ticket",
  startsIn: "Starts in", inclVat: "incl. VAT",
  haveTicket: "Already have a ticket?",
  getTicket: "Get ticket", joinLive: "Live now · Join", showEnded: "Show ended", thanks: "Thanks for watching",
  whatYouGet: "What you get",
  g1: "Live in HD 1080p60", g1d: "Low-latency stream, tuned for mobile networks.",
  g2: "Watch on 1 device at a time", g2d: "Switch devices anytime — we always ask before moving playback.",
  g3: "Arabic & English · Live only, no replay", g3d: "Switch language anytime. The show is live only.",
  faq: "FAQ",
  faqQ: ["How do I get in on the night?", "Can I watch on two devices?", "What if I lose my access link?"],
  faqA: ["Your access link arrives by email or SMS right after payment. Open it and tap Enter Live Room.", "One device at a time. If you open the stream elsewhere, you'll be asked before playback moves.", "Tap \"Already have a ticket?\", enter your email or phone, and we'll send the link again."],
  step1: "Your ticket", email: "Email", phone: "Phone", emailPh: "you@example.com", phonePh: "5X XXX XXXX",
  nameOpt: "Name (optional)", namePh: "Name on ticket", continueNeo: "Continue to Neoleap",
  needContact: "Enter your email or phone to continue.",
  recoverTitle: "Restore your ticket", recoverBody: "Enter the email or phone you used to buy. We'll send your access link.",
  sendOpen: "Send & Open Access Link", sentTo: "Access link sent to", opening: "Opening your ticket…",
  checkout: "Neoleap checkout", demoMode: "Demo", approve: "Approve", decline: "Decline",
  orderSummary: "Order summary", ticketLine: "Live ticket", vatLine: "Includes 15% VAT", netLine: "Price before VAT", total: "Total",
  payWith: "Pay with", pay: "Pay", confirming: "Confirming with your bank…",
  declined: "Your bank declined this payment. No money was taken.", tryAnother: "Pick a different method below, or set the demo outcome to Approve.",
  noCard: "Demo checkout — no card details are requested and no money is taken.",
  vip: "VIP LIVE ACCESS", admit: "ADMIT ONE · LIVE", holder: "Holder", dateTime: "Date & time", ticketId: "Ticket ID",
  frontRow: "Your front row", unlocked: "UNLOCKED",
  enterRoom: "Enter Live Room", waitLobby: "Wait in the lobby", addCal: "Add to Calendar", calAdded: "Added to calendar (demo)",
  receiptTo: "Receipt sent to", dragHint: "Drag the pass to tilt it",
  live: "LIVE", lobby: "Lobby", holding: "Holding", ended: "Ended",
  tapSound: "Tap for sound", soundOn: "Sound on",
  doorsOpen: "Doors open in", doorsNote: "The stream starts automatically",
  backSoon: "We'll be right back", backSoonSub: "Technical break · the show resumes automatically",
  wrap: "That's a wrap", wrapSub: "Thanks for watching",
  quality: "Quality", viewers: "watching",
  bannerDismiss: "Dismiss banner",
  simSecond: "Simulate 2nd device", needHelp: "Need help?", simulateBuffer: "Simulate buffering",
  slowNet: "Your connection is slow · switching to 480p",
  askTitle: "You're watching on another device. Watch here instead?", watchHere: "Watch here", cancel: "Cancel",
  movedTitle: "Playback moved to another device", movedBody: "Only one device can watch at a time.", watchInstead: "Watch here instead",
  helpTitle: "Need help?",
  helpRows: ["Sound not working", "Video stuck", "Switch device", "Contact support"],
  helpFix: ["Tap the player, then tap the sound pill. Check your phone's silent switch and volume.", "A thin line along the bottom of the player means it's buffering. Wait a few seconds or pick a lower quality.", "Use \"Simulate 2nd device\" to see how moving playback between devices works.", "Support is available in the demo via the event organiser's help channel."],
  telemetry: "ON AIR", offAir: "OFF AIR", watching: "watching", ingest: "SRT Ingest", neoReady: "Neoleap · Demo mode",
  eventsBranding: "Events & branding", locked: "Branding locked while on air", unlockedB: "Branding unlocked", unlockEdit: "Unlock to edit", relock: "Lock",
  accentOverride: "Accent override", contrast: "Contrast", aaPass: "WCAG AA pass", aaFail: "Below AA",
  titleEn: "Title (EN)", titleAr: "Title (AR)", priceLbl: "Price",
  logoNote: "Stage Icons logo: dark backgrounds only",
  switchboard: "Switchboard", holdHint: "Press and hold 1.2 s to confirm",
  goLive: "GO LIVE", holdingSlate: "HOLDING SLATE", endShow: "END SHOW", lobbyBtn: "Lobby",
  endType: "To end the show, type the event name:", endConfirm: "Confirm End Show",
  bannerTitle: "Live banner broadcast", bPresets: ["Starting in 5 min", "Intermission · back in 5 min"], clearBanner: "Clear banner",
  bannerPh: "Custom banner text", sendBanner: "Send banner", onAirBanner: "On air", noBanner: "No banner on air",
  ingestCard: "Ingest health", bitrate: "Bitrate", dropped: "Dropped frames", rtt: "RTT", keyframe: "Last keyframe",
  primary: "Primary · SRT", backup: "Backup · RTMPS", healthy: "Healthy", standby: "Standby", offline: "No signal", demoTelemetry: "Demo telemetry",
  neoTitle: "Neoleap readiness", notSet: "Not set · demo",
  attendees: "Attendees (sample)", comp: "Comp", revoke: "Revoke", resetDev: "Reset device", addComp: "Add comp",
  paidS: "Paid", compedS: "Comped", revokedS: "Revoked", noDevice: "No device",
  resetDemo: "Reset demo",
  riyadh: "Riyadh",
  close: "Close", back: "Back",
  confirmDemo: "Confirm demo code", demoCodeNote: "Demo code shown for this preview — nothing to type.",
  stillConfirming: "Still confirming…", stillConfirmingSub: "We'll send your ticket if it goes through. You won't be charged twice.",
  tryAnotherBtn: "Try another method",
  fewLeft: "Few left", soldOut: "Sold out", notifyMe: "Notify me", notifyDone: "We'll let you know (demo)",
  ticketBarState: "Ticket bar state (demo)", saleOpen: "On sale", timeoutOpt: "Timeout",
  bannerEnTab: "English", bannerArTab: "العربية", bannerOtherMissing: "Add the other language too",
  contrastOn: ["black on accent", "white on accent"],
  mute: "Mute",
};
type Copy = typeof en;
const ar: Copy = {
  demo: "عرض تجريبي · بيانات مثال", sample: "فعالية تجريبية",
  attendee: "تجربة الحاضر", admin: "استوديو الإدارة",
  event: "الفعالية", liveRoom: "البث المباشر", pass: "تذكرتي",
  startsIn: "يبدأ خلال", inclVat: "شامل الضريبة",
  haveTicket: "عندك تذكرة؟",
  getTicket: "احصل على تذكرتك", joinLive: "مباشر الآن · انضم", showEnded: "انتهى العرض", thanks: "شكراً لمشاهدتكم",
  whatYouGet: "ماذا ستحصل عليه",
  g1: "بث مباشر بجودة HD 1080p60", g1d: "بث منخفض التأخير ومناسب لشبكات الجوال.",
  g2: "المشاهدة على جهاز واحد في كل مرة", g2d: "بدّل الأجهزة متى شئت — نسألك دائماً قبل نقل التشغيل.",
  g3: "العربية والإنجليزية · بث مباشر فقط بدون إعادة", g3d: "بدّل اللغة في أي وقت. العرض مباشر فقط.",
  faq: "الأسئلة الشائعة",
  faqQ: ["كيف أدخل ليلة العرض؟", "هل يمكنني المشاهدة على جهازين؟", "ماذا لو فقدت رابط الدخول؟"],
  faqA: ["يصلك رابط الدخول عبر البريد أو الرسائل بعد الدفع مباشرة. افتحه واضغط دخول البث المباشر.", "جهاز واحد في كل مرة. إذا فتحت البث على جهاز آخر سنسألك قبل نقل التشغيل.", "اضغط \"عندك تذكرة؟\" وأدخل بريدك أو رقم جوالك وسنرسل الرابط مرة أخرى."],
  step1: "تذكرتك", email: "البريد الإلكتروني", phone: "الجوال", emailPh: "you@example.com", phonePh: "5X XXX XXXX",
  nameOpt: "الاسم (اختياري)", namePh: "الاسم على التذكرة", continueNeo: "المتابعة إلى نيوليب",
  needContact: "أدخل بريدك الإلكتروني أو رقم جوالك للمتابعة.",
  recoverTitle: "استعادة تذكرتك", recoverBody: "أدخل البريد أو رقم الجوال الذي اشتريت به وسنرسل لك رابط الدخول.",
  sendOpen: "إرسال وفتح رابط الدخول", sentTo: "تم إرسال رابط الدخول إلى", opening: "جارٍ فتح تذكرتك…",
  checkout: "الدفع عبر نيوليب", demoMode: "تجريبي", approve: "موافقة", decline: "رفض",
  orderSummary: "ملخص الطلب", ticketLine: "تذكرة البث المباشر", vatLine: "شامل ضريبة القيمة المضافة 15%", netLine: "السعر قبل الضريبة", total: "الإجمالي",
  payWith: "الدفع بواسطة", pay: "ادفع", confirming: "جارٍ التأكيد مع البنك…",
  declined: "رفض البنك هذه العملية. لم يتم خصم أي مبلغ.", tryAnother: "اختر طريقة أخرى أو غيّر نتيجة العرض إلى موافقة.",
  noCard: "دفع تجريبي — لا تُطلب بيانات البطاقة ولا يتم خصم أي مبلغ.",
  vip: "دخول VIP مباشر", admit: "دخول لشخص واحد · مباشر", holder: "الحامل", dateTime: "التاريخ والوقت", ticketId: "رقم التذكرة",
  frontRow: "مقعدك في الصف الأول", unlocked: "مفعّلة",
  enterRoom: "دخول البث المباشر", waitLobby: "الانتظار في صالة الدخول", addCal: "أضف إلى التقويم", calAdded: "أُضيفت إلى التقويم (تجريبي)",
  receiptTo: "تم إرسال الإيصال إلى", dragHint: "اسحب التذكرة لإمالتها",
  live: "مباشر", lobby: "صالة الدخول", holding: "انتظار", ended: "انتهى",
  tapSound: "اضغط لتشغيل الصوت", soundOn: "الصوت مفعّل",
  doorsOpen: "تفتح الأبواب خلال", doorsNote: "يبدأ البث تلقائياً",
  backSoon: "سنعود حالاً", backSoonSub: "توقف تقني · يُستأنف العرض تلقائياً",
  wrap: "انتهى العرض", wrapSub: "شكراً للمشاهدة",
  quality: "الجودة", viewers: "مشاهد",
  bannerDismiss: "إغلاق التنبيه",
  simSecond: "محاكاة جهاز ثانٍ", needHelp: "تحتاج مساعدة؟", simulateBuffer: "محاكاة التحميل",
  slowNet: "اتصالك بطيء · جارٍ التحويل إلى 480p",
  askTitle: "أنت تشاهد على جهاز آخر. هل تريد المشاهدة هنا بدلاً منه؟", watchHere: "المشاهدة هنا", cancel: "إلغاء",
  movedTitle: "تم نقل التشغيل إلى جهاز آخر", movedBody: "يمكن المشاهدة على جهاز واحد فقط في كل مرة.", watchInstead: "المشاهدة هنا بدلاً منه",
  helpTitle: "تحتاج مساعدة؟",
  helpRows: ["الصوت لا يعمل", "الفيديو متوقف", "تبديل الجهاز", "التواصل مع الدعم"],
  helpFix: ["اضغط على المشغّل ثم اضغط زر الصوت. تحقق من مفتاح الصامت ومستوى الصوت في جوالك.", "الخط الرفيع أسفل المشغّل يعني أن البث قيد التحميل. انتظر ثوانٍ أو اختر جودة أقل.", "استخدم \"محاكاة جهاز ثانٍ\" لترى كيف ينتقل التشغيل بين الأجهزة.", "الدعم متاح في العرض التجريبي عبر قناة مساعدة منظّم الفعالية."],
  telemetry: "على الهواء", offAir: "خارج الهواء", watching: "يشاهدون", ingest: "استقبال SRT", neoReady: "نيوليب · وضع تجريبي",
  eventsBranding: "الفعاليات والهوية", locked: "الهوية مقفلة أثناء البث", unlockedB: "الهوية مفتوحة للتعديل", unlockEdit: "فتح للتعديل", relock: "قفل",
  accentOverride: "تغيير اللون الأساسي", contrast: "التباين", aaPass: "مطابق WCAG AA", aaFail: "أقل من AA",
  titleEn: "العنوان (إنجليزي)", titleAr: "العنوان (عربي)", priceLbl: "السعر",
  logoNote: "شعار ستيج آيكونز: للخلفيات الداكنة فقط",
  switchboard: "لوحة التحكم بالبث", holdHint: "اضغط مطولاً 1.2 ثانية للتأكيد",
  goLive: "بدء البث", holdingSlate: "شاشة الانتظار", endShow: "إنهاء العرض", lobbyBtn: "صالة الدخول",
  endType: "لإنهاء العرض، اكتب اسم الفعالية:", endConfirm: "تأكيد إنهاء العرض",
  bannerTitle: "بث تنبيه للمشاهدين", bPresets: ["يبدأ خلال 5 دقائق", "استراحة · نعود خلال 5 دقائق"], clearBanner: "مسح التنبيه",
  bannerPh: "نص تنبيه مخصص", sendBanner: "إرسال التنبيه", onAirBanner: "معروض الآن", noBanner: "لا يوجد تنبيه معروض",
  ingestCard: "حالة الاستقبال", bitrate: "معدل البت", dropped: "الإطارات المفقودة", rtt: "زمن الاستجابة", keyframe: "آخر إطار رئيسي",
  primary: "رئيسي · SRT", backup: "احتياطي · RTMPS", healthy: "سليم", standby: "جاهز", offline: "لا توجد إشارة", demoTelemetry: "قياسات تجريبية",
  neoTitle: "جاهزية نيوليب", notSet: "غير مضبوط · تجريبي",
  attendees: "الحاضرون (عينة)", comp: "مجانية", revoke: "إلغاء", resetDev: "إعادة ضبط الجهاز", addComp: "إضافة مجانية",
  paidS: "مدفوع", compedS: "مجانية", revokedS: "ملغاة", noDevice: "لا يوجد جهاز",
  resetDemo: "إعادة ضبط العرض",
  riyadh: "الرياض",
  close: "إغلاق", back: "رجوع",
  confirmDemo: "تأكيد الرمز التجريبي", demoCodeNote: "رمز تجريبي معروض لهذه المعاينة — لا حاجة للكتابة.",
  stillConfirming: "جاري التأكيد…", stillConfirmingSub: "سنرسل تذكرتك إذا تمت العملية. لن يتم خصم المبلغ مرتين.",
  tryAnotherBtn: "جرّب طريقة أخرى",
  fewLeft: "تبقّى القليل", soldOut: "نفدت التذاكر", notifyMe: "أبلغني", notifyDone: "سنبلغك عند التوفر (تجريبي)",
  ticketBarState: "حالة شريط التذاكر (تجريبي)", saleOpen: "متاح للبيع", timeoutOpt: "مهلة",
  bannerEnTab: "English", bannerArTab: "العربية", bannerOtherMissing: "أضف اللغة الأخرى أيضاً",
  contrastOn: ["أسود على اللون الأساسي", "أبيض على اللون الأساسي"],
  mute: "كتم الصوت",
};

function rgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function isHex(hex: string): boolean { return /^#?[0-9a-f]{6}$/i.test(hex.trim()); }
function rgba(hex: string, a: number): string { const c = rgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
function lum(hex: string): number {
  const f = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const c = rgb(hex);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function contrast(a: string, b: string): number { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
function inkOn(accent: string): string { return contrast(accent, "#09090B") >= contrast(accent, "#FFFFFF") ? "#09090B" : "#FFFFFF"; }
function lighten(hex: string, amt: number): string { const c = rgb(hex); const m = (v: number) => Math.round(v + (255 - v) * amt).toString(16).padStart(2, "0"); return "#" + m(c[0]) + m(c[1]) + m(c[2]); }
function darken(hex: string, amt: number): string { const c = rgb(hex); const m = (v: number) => Math.round(v * (1 - amt)).toString(16).padStart(2, "0"); return "#" + m(c[0]) + m(c[1]) + m(c[2]); }
function Riyal() {
  return (
    <svg width="0.9em" height="0.9em" viewBox="0 0 1124.14 1256.39" fill="currentColor" aria-hidden="true" focusable="false" style={{ verticalAlign: "-0.1em", display: "inline-block", direction: "ltr" }}>
      <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z" />
      <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z" />
    </svg>
  );
}
function price(n: number): ReactNode {
  return <><Riyal />{" "}{n.toFixed(n % 1 === 0 ? 0 : 2)}</>;
}

function MethodMark({ id }: { id: string }) {
  if (id === "apple") return (
    <svg width={62} height={26} viewBox="20 26 126 64" aria-label="Apple Pay" role="img" style={{ direction: "ltr", display: "block" }}>
      <path fill="#FFFFFF" d="M45.1862,35.64053c1.41724-1.77266,2.37897-4.15282,2.12532-6.58506c-2.07464,0.10316-4.60634,1.36871-6.07207,3.14276 c-1.31607,1.5192-2.4809,3.99902-2.17723,6.3293C41.39111,38.72954,43.71785,37.36345,45.1862,35.64053" />
      <path fill="#FFFFFF" d="M47.28506,38.98252c-3.38211-0.20146-6.25773,1.91951-7.87286,1.91951c-1.61602,0-4.08931-1.81799-6.76438-1.76899 c-3.48177,0.05114-6.71245,2.01976-8.4793,5.15079c-3.63411,6.2636-0.95904,15.55471,2.57494,20.65606 c1.71618,2.5238,3.78447,5.30269,6.50976,5.20287c2.57494-0.10104,3.58421-1.66732,6.71416-1.66732 c3.12765,0,4.03679,1.66732,6.76252,1.61681c2.82665-0.05054,4.59381-2.52506,6.30997-5.05132 c1.96878-2.877,2.77473-5.65498,2.82542-5.80748c-0.0507-0.05051-5.45058-2.12204-5.50065-8.33358 c-0.05098-5.20101,4.23951-7.6749,4.44144-7.82832C52.3832,39.4881,48.5975,39.08404,47.28506,38.98252" />
      <path fill="#FFFFFF" d="M76.73385,31.94381c7.35096,0,12.4697,5.06708,12.4697,12.44437c0,7.40363-5.22407,12.49704-12.65403,12.49704h-8.13892 v12.94318h-5.88037v-37.8846H76.73385z M68.41059,51.9493h6.74732c5.11975,0,8.0336-2.75636,8.0336-7.53479 c0-4.77792-2.91385-7.50845-8.00727-7.50845h-6.77365V51.9493z" />
      <path fill="#FFFFFF" d="M90.73997,61.97864c0-4.8311,3.70182-7.79761,10.26583-8.16526l7.56061-0.44614v-2.12639 c0-3.07185-2.07423-4.90959-5.53905-4.90959c-3.28251,0-5.33041,1.57492-5.82871,4.04313h-5.35574 c0.31499-4.98859,4.56777-8.66407,11.3941-8.66407c6.69466,0,10.97377,3.54432,10.97377,9.08388v19.03421h-5.43472v-4.54194 h-0.13065c-1.60125,3.07185-5.09341,5.01441-8.71623,5.01441C94.52078,70.30088,90.73997,66.94038,90.73997,61.97864z M108.56641,59.4846v-2.17905l-6.8,0.41981c-3.38683,0.23649-5.30306,1.73291-5.30306,4.09579 c0,2.41504,1.99523,3.99046,5.04075,3.99046C105.46823,65.81161,108.56641,63.08108,108.56641,59.4846z" />
      <path fill="#FFFFFF" d="M119.34167,79.9889v-4.5946c0.4193,0.10483,1.36425,0.10483,1.83723,0.10483c2.6252,0,4.04313-1.10245,4.90908-3.9378 c0-0.05267,0.49931-1.68025,0.49931-1.70658l-9.97616-27.64562h6.14268l6.98432,22.47371h0.10432l6.98433-22.47371h5.9857 l-10.34483,29.06304c-2.36186,6.69517-5.0924,8.84789-10.81577,8.84789C121.17891,80.12006,119.76098,80.06739,119.34167,79.9889 z" />
    </svg>
  );
  if (id === "mada") return (
    <svg width={78} height={26} viewBox="103 366 799 269" aria-label="mada" role="img" style={{ direction: "ltr", display: "block" }}>
      <path fill="#84BD00" d="M440.902 520.902H104.102V633.102H440.902V520.902Z" />
      <path fill="#00A3E0" d="M440.902 367.801H104.102V480.101H440.902V367.801Z" />
      <path fill="#FFFFFF" d="M777.7 610.3L776.2 610.6C771 611.6 769.1 612 765.3 612C756.5 612 746.1 607.5 746.1 586.3C746.1 575.4 747.9 560.9 764.3 560.9H764.4C767.2 561.1 770.4 561.4 776.4 563.2L777.7 563.6V610.3ZM780.4 504.6L777.7 505.1V544.3L775.3 543.6L774.6 543.4C771.9 542.6 765.7 540.8 759.7 540.8C726.9 540.8 720 565.6 720 586.4C720 614.9 736 631.3 763.9 631.3C775.7 631.3 784.4 630.1 793.2 627.2C801.3 624.6 804.2 620.9 804.2 613V500.5C796.4 501.9 788.3 503.3 780.4 504.6Z" />
      <path fill="#FFFFFF" d="M875.203 611.001L873.803 611.401L868.803 612.701C864.103 613.901 859.903 614.601 856.703 614.601C849.003 614.601 844.403 610.801 844.403 604.301C844.403 600.101 846.303 593.001 858.903 593.001H875.203V611.001ZM863.703 540.301C853.603 540.301 843.203 542.101 830.303 546.101L821.903 548.601L824.703 567.601L832.903 564.901C841.503 562.101 852.203 560.301 860.203 560.301C863.803 560.301 874.803 560.301 874.803 572.201V577.401H859.503C831.603 577.401 818.703 586.301 818.703 605.401C818.703 621.701 830.603 631.501 850.603 631.501C856.803 631.501 865.403 630.301 872.803 628.501L873.203 628.401L873.603 628.501L876.103 628.901C883.903 630.301 892.003 631.701 899.903 633.201V570.801C899.903 550.601 887.703 540.301 863.703 540.301Z" />
      <path fill="#FFFFFF" d="M680.902 611.001L679.502 611.401L674.502 612.701C669.802 613.901 665.702 614.601 662.402 614.601C654.702 614.601 650.102 610.801 650.102 604.301C650.102 600.101 652.002 593.001 664.502 593.001H680.802V611.001H680.902ZM669.502 540.301C659.302 540.301 649.002 542.101 636.102 546.101L627.702 548.601L630.502 567.601L638.702 564.901C647.302 562.101 658.002 560.301 666.002 560.301C669.602 560.301 680.602 560.301 680.602 572.201V577.401H665.302C637.402 577.401 624.402 586.301 624.402 605.401C624.402 621.701 636.302 631.501 656.402 631.501C662.602 631.501 671.202 630.301 678.602 628.501L679.002 628.401L679.402 628.501L681.802 628.901C689.702 630.301 697.702 631.701 705.602 633.301V570.901C705.702 550.501 693.502 540.301 669.502 540.301Z" />
      <path fill="#FFFFFF" d="M575.601 540.502C562.901 540.502 552.401 544.702 548.501 546.502L547.501 547.002L546.601 546.302C541.201 542.402 533.301 540.402 522.301 540.402C512.601 540.402 503.501 541.802 493.601 544.702C485.101 547.302 481.801 551.402 481.801 559.102V630.402H508.401V564.502L509.701 564.102C515.101 562.302 518.301 562.002 521.401 562.002C529.101 562.002 533.001 566.102 533.001 574.102V630.502H559.201V573.002C559.201 569.602 558.501 567.602 558.401 567.202L557.501 565.502L559.301 564.702C563.301 562.902 567.701 562.002 572.301 562.002C577.601 562.002 583.901 564.102 583.901 574.102V630.502H610.001V571.502C610.001 550.602 598.801 540.502 575.601 540.502Z" />
      <path fill="#FFFFFF" d="M855.6 441.001C851.7 441.001 845.2 440.601 840.1 439.601L838.6 439.301V400.801C838.6 397.601 838 395.601 837.9 395.301L837.1 393.701L838.8 393.001C839.2 392.801 839.6 392.701 840.1 392.501L840.4 392.301C841 392.101 841.6 391.901 842.2 391.701C842.5 391.601 842.7 391.501 842.9 391.501C848.8 389.901 854.2 390.101 856.6 389.901H856.7C873 389.901 874.9 404.401 874.9 415.301C874.8 436.501 864.3 441.001 855.6 441.001ZM855.5 367.801C855.3 367.801 855 367.801 854.8 367.801C839.5 367.801 823.8 372.001 818.2 380.201C815.2 384.201 813.5 389.201 813.4 395.101V434.801C813.4 438.201 812.7 439.501 812.6 439.801L811.7 441.501H763.4V413.901H763.3C762.7 384.801 745.5 368.801 720.6 368.801H717.7H696.3C695.3 375.901 694.5 380.901 693.5 388.001H717.7C730.4 388.001 737.1 398.801 737.1 415.401V443.201L735.4 442.301C735.1 442.201 733 441.501 729.7 441.501H687.9C687.1 446.801 686.1 453.701 685 460.601H813.5C817.9 459.701 823 458.901 827.4 458.201C833.9 461.401 846 463.101 854.3 463.101C882.2 463.101 900.3 444.401 900.3 415.601C900.2 387.101 882.7 368.401 855.5 367.801Z" />
      <path fill="#FFFFFF" d="M630.201 472.302H631.401C659.301 472.302 672.301 463.102 672.301 440.402C672.301 424.102 660.401 411.102 640.401 411.102H614.701C607.001 411.102 602.401 406.702 602.401 399.302C602.401 394.302 604.301 388.102 616.901 388.102H673.101C674.301 380.802 674.901 376.202 676.001 368.902H617.601C590.401 368.902 576.701 380.302 576.701 399.302C576.701 418.102 588.601 427.902 608.601 427.902H634.301C642.001 427.902 646.601 434.002 646.601 440.402C646.601 444.602 644.701 453.302 632.201 453.302H627.901L545.601 453.102H530.601C517.901 453.102 509.001 445.902 509.001 429.202V417.702C509.001 400.302 515.901 389.502 530.601 389.502H555.001C556.101 382.102 556.801 377.402 557.801 370.402H527.401H524.501C499.601 370.402 482.401 387.102 481.801 416.202V417.302V429.202C482.401 458.302 499.601 472.202 524.501 472.202H527.401H548.801L593.401 472.302H620.001H630.201Z" />
    </svg>
  );
  if (id === "visa") return (
    <svg width={56} height={19} viewBox="0 0 1000 324.68" aria-label="Visa" role="img" style={{ direction: "ltr", display: "block" }}>
      <path fill="#FFFFFF" d="m651.19.5c-70.93,0-134.32,36.77-134.32,104.69,0,77.9,112.42,83.28,112.42,122.42,0,16.48-18.88,31.23-51.14,31.23-45.77,0-79.98-20.61-79.98-20.61l-14.64,68.55s39.41,17.41,91.73,17.41c77.55,0,138.58-38.57,138.58-107.66,0-82.32-112.89-87.54-112.89-123.86,0-12.91,15.5-27.05,47.66-27.05,36.29,0,65.89,14.99,65.89,14.99l14.33-66.2S696.61.5,651.18.5h0ZM2.22,5.5L.5,15.49s29.84,5.46,56.72,16.36c34.61,12.49,37.07,19.77,42.9,42.35l63.51,244.83h85.14L379.93,5.5h-84.94l-84.28,213.17-34.39-180.7c-3.15-20.68-19.13-32.48-38.68-32.48,0,0-135.41,0-135.41,0Zm411.87,0l-66.63,313.53h81L494.85,5.5h-80.76Zm451.76,0c-19.53,0-29.88,10.46-37.47,28.73l-118.67,284.8h84.94l16.43-47.47h103.48l9.99,47.47h74.95L934.12,5.5h-68.27Zm11.05,84.71l25.18,117.65h-67.45l42.28-117.65h0Z" />
    </svg>
  );
  return (
    <svg width={40} height={25} viewBox="0 0 40 25" aria-label="Mastercard" role="img" style={{ direction: "ltr", display: "block" }}><circle cx={13} cy={12.5} r={11} fill="#EB001B" /><circle cx={27} cy={12.5} r={11} fill="#F79E1B" fillOpacity={0.9} /></svg>
  );
}

function pad(n: number): string { return String(n).padStart(2, "0"); }

function DriftMark({ accent, h }: { accent: string; h: number }) {
  return (
    <svg height={h} viewBox="0 0 210 48" style={{ display: "block", maxWidth: "100%", direction: "ltr" }} role="img" aria-label="Diriyah Drift Nights">
      <path d="M4 6 L20 24 L4 42" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 6 L36 24 L20 42" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      <path d="M36 6 L52 24 L36 42" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
      <text x={62} y={24} fill="#FFFFFF" fontSize={17} fontWeight={800} letterSpacing={2.5} fontStyle="italic">DIRIYAH</text>
      <text x={62} y={41} fill={accent} fontSize={11} fontWeight={700} letterSpacing={4.5}>DRIFT NIGHTS</text>
    </svg>
  );
}
function CoutureMark({ accent, h }: { accent: string; h: number }) {
  return (
    <svg height={h} viewBox="0 0 210 48" style={{ display: "block", maxWidth: "100%", direction: "ltr" }} role="img" aria-label="Riyadh Couture Live">
      <path d="M26 3 L47 24 L26 45 L5 24 Z" fill="none" stroke={accent} strokeWidth={2} />
      <path d="M26 11 L39 24 L26 37 L13 24 Z" fill="none" stroke={accent} strokeWidth={1} opacity={0.6} />
      <text x={26} y={29} fill="#FFFFFF" fontSize={13} fontWeight={600} textAnchor="middle" letterSpacing={1}>RC</text>
      <text x={58} y={24} fill="#FFFFFF" fontSize={16} fontWeight={600} letterSpacing={4}>RIYADH</text>
      <text x={58} y={41} fill={accent} fontSize={11} fontWeight={600} letterSpacing={3}>COUTURE LIVE</text>
    </svg>
  );
}
function Logo({ ev, h, big }: { ev: Ev; h: number; big?: boolean }) {
  if (ev.mark === "stage") {
    const w = Math.round(h * (1159 / 417));
    return (
      <div style={{ height: h, width: w, maxWidth: "100%", mixBlendMode: "lighten", flexShrink: 0, display: "flex", alignItems: "center" }}>
        <Image src={LOGO} alt="Stage Icons logo" fit="contain" width="100%" ratio="1159/417" />
      </div>
    );
  }
  if (ev.mark === "drift") return <DriftMark accent={ev.accent} h={big ? h : h * 0.9} />;
  return <CoutureMark accent={ev.accent} h={big ? h : h * 0.9} />;
}

function Stage({ ev, mode, lang }: { ev: Ev; mode: Stream; lang: Lang }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cfg = useRef({ ev, mode, lang });
  cfg.current = { ev, mode, lang };
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const t0 = performance.now();
    const motes = Array.from({ length: 45 }, (_, i) => ({ x: ((i * 97) % 100) / 100, y: ((i * 53) % 100) / 100, r: 0.6 + ((i * 7) % 10) / 8, s: 0.3 + ((i * 13) % 10) / 14, p: i * 0.7 }));
    const peaks = new Array(28).fill(0);
    const flashes = Array.from({ length: 9 }, (_, i) => ({ x: (i * 0.113 + 0.05) % 1, ph: i * 1.37 }));
    const draw = (now: number) => {
      const { ev: e, mode: m } = cfg.current;
      const rect = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, Math.round(rect.width * dpr));
      const H = Math.max(1, Math.round(rect.height * dpr));
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      const t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width, h = rect.height;
      const horizon = h * 0.62;
      // 1. arena depth + horizon glow
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#000000");
      bg.addColorStop(0.6, e.bg);
      bg.addColorStop(1, "#000000");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const live = m === "live";
      const glowA = live ? 0.55 : m === "lobby" ? 0.28 : 0.18;
      const hg = ctx.createRadialGradient(w / 2, horizon, 0, w / 2, horizon, w * 0.7);
      hg.addColorStop(0, rgba(e.accent, glowA));
      hg.addColorStop(0.45, rgba(e.lo, glowA * 0.35));
      hg.addColorStop(1, rgba(e.accent, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);

      if (live) {
        // 2. sweeping volumetric cones
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++) {
          const ox = w * (0.14 + i * 0.24);
          const sway = Math.sin(t * (0.45 + i * 0.08) + i * 1.6);
          const tx = w * 0.5 + sway * w * 0.38;
          const col = i % 2 === 0 ? e.accent : e.beam2;
          const g = ctx.createLinearGradient(ox, 0, tx, horizon + h * 0.1);
          g.addColorStop(0, rgba(col, 0.55));
          g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(ox - w * 0.012, 0);
          ctx.lineTo(ox + w * 0.012, 0);
          ctx.lineTo(tx + w * 0.13, horizon + h * 0.12);
          ctx.lineTo(tx - w * 0.13, horizon + h * 0.12);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      }

      // stage floor
      const fl = ctx.createLinearGradient(0, horizon, 0, h);
      fl.addColorStop(0, rgba(e.accent, live ? 0.22 : 0.08));
      fl.addColorStop(1, "rgba(0,0,0,0.95)");
      ctx.fillStyle = fl;
      ctx.fillRect(0, horizon, w, h - horizon);

      if (live) {
        // 3. truss rig
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1;
        const ty = h * 0.07;
        ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w, ty); ctx.moveTo(0, ty + 7); ctx.lineTo(w, ty + 7); ctx.stroke();
        for (let x = 0; x < w; x += 14) { ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + 7, ty + 7); ctx.lineTo(x + 14, ty); ctx.stroke(); }
        for (let i = 0; i < 4; i++) { const ox = w * (0.14 + i * 0.24); ctx.fillStyle = i % 2 ? e.beam2 : e.hi; ctx.beginPath(); ctx.arc(ox, ty + 9, 3, 0, Math.PI * 2); ctx.fill(); }

        // equalizer with peak caps + reflection
        const bars = 28;
        const bw = w / bars;
        const base = horizon + (h - horizon) * 0.42;
        for (let i = 0; i < bars; i++) {
          const v = Math.abs(Math.sin(t * 3.1 + i * 0.55) * 0.6 + Math.sin(t * 1.7 + i * 0.23) * 0.4);
          const bh = (0.15 + v * 0.85) * (h - horizon) * 0.36;
          peaks[i] = Math.max(bh, peaks[i] - 0.6 * dpr * 0.5);
          const g = ctx.createLinearGradient(0, base - bh, 0, base);
          g.addColorStop(0, e.hi);
          g.addColorStop(1, rgba(e.accent, 0.55));
          ctx.fillStyle = g;
          ctx.fillRect(i * bw + bw * 0.22, base - bh, bw * 0.56, bh);
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.fillRect(i * bw + bw * 0.22, base - peaks[i] - 3, bw * 0.56, 1.5);
          const rg = ctx.createLinearGradient(0, base, 0, base + bh * 0.6);
          rg.addColorStop(0, rgba(e.accent, 0.22));
          rg.addColorStop(1, rgba(e.accent, 0));
          ctx.fillStyle = rg;
          ctx.fillRect(i * bw + bw * 0.22, base + 1, bw * 0.56, bh * 0.6);
        }

        // performer silhouette
        ctx.fillStyle = "rgba(0,0,0,0.9)";
        const cx = w * 0.5, pb = horizon + (h - horizon) * 0.62, s = h * 0.3;
        ctx.beginPath(); ctx.arc(cx, pb - s * 0.92, s * 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.15, pb - s * 0.76); ctx.lineTo(cx + s * 0.15, pb - s * 0.76);
        ctx.lineTo(cx + s * 0.2, pb); ctx.lineTo(cx - s * 0.2, pb); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.9)"; ctx.lineWidth = s * 0.065; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.13, pb - s * 0.7); ctx.lineTo(cx - s * 0.32, pb - s * 0.98 - Math.sin(t * 2.2) * s * 0.06);
        ctx.moveTo(cx + s * 0.13, pb - s * 0.7); ctx.lineTo(cx + s * 0.29, pb - s * 0.42 + Math.sin(t * 1.6) * s * 0.04);
        ctx.stroke();
      }

      // 4. dust motes + crowd wave + flashes
      if (m !== "ended") {
        for (const mo of motes) {
          const y = ((mo.y - t * 0.015 * mo.s) % 1 + 1) % 1;
          const x = mo.x + Math.sin(t * 0.4 + mo.p) * 0.015;
          ctx.fillStyle = rgba(e.hi, 0.18 + 0.18 * Math.sin(t + mo.p));
          ctx.beginPath(); ctx.arc(x * w, y * h, mo.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (live) {
        ctx.fillStyle = "rgba(0,0,0,0.96)";
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) {
          const wave = Math.sin(x * 0.035 + t * 1.4) * 3 + Math.sin(x * 0.09 - t * 0.8) * 2;
          const head = Math.sin(x * 0.21) * 2.5;
          ctx.lineTo(x, h * 0.9 + wave + head);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        for (const f of flashes) {
          const k = (t * 0.9 + f.ph) % 3.2;
          if (k < 0.12) {
            const a = 1 - k / 0.12;
            ctx.fillStyle = "rgba(255,255,255," + (0.9 * a).toFixed(3) + ")";
            ctx.fillRect(f.x * w, h * 0.9 - 2, 2, 2);
          }
        }
      }

      // branded slates for non-live states
      if (!live) {
        const breathe = 0.5 + 0.5 * Math.sin(t * 1.2);
        if (m === "holding") {
          ctx.strokeStyle = rgba(e.accent, 0.1 + 0.08 * breathe);
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(w / 2, h * 0.42, h * (0.2 + i * 0.09), 0, Math.PI * 2); ctx.stroke(); }
        }
      }

      // 5. vignette
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.75)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} aria-label="Demo concert stage visual" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

function Odometer({ text, size }: { text: string; size: number }) {
  const H = Math.round(size * 1.25);
  return (
    <span dir="ltr" style={{ display: "inline-flex", height: H, overflow: "hidden", fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: size, lineHeight: H + "px" }}>
      {text.split("").map((ch, i) => {
        if (!/[0-9]/.test(ch)) return <span key={i} style={{ display: "inline-block" }}>{ch}</span>;
        const d = parseInt(ch, 10);
        return (
          <span key={i} style={{ display: "inline-block", height: H, overflow: "hidden", width: "0.62em", textAlign: "center" }}>
            <span style={{ display: "block", transform: "translateY(" + (-d * H) + "px)", transition: "transform 520ms cubic-bezier(.2,.8,.2,1)" }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n} style={{ display: "block", height: H }}>{n}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function QrArt({ seed, color }: { seed: string; color: string }) {
  const N = 21;
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const cells: ReactNode[] = [];
  const finder = (x: number, y: number) => x < 7 && y < 7 || x >= N - 7 && y < 7 || x < 7 && y >= N - 7;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (finder(x, y)) continue;
    if (rnd() > 0.52) cells.push(<rect key={x + "-" + y} x={x} y={y} width={1} height={1} fill={color} />);
  }
  const f = (x: number, y: number) => (
    <g key={"f" + x + y}>
      <rect x={x} y={y} width={7} height={7} fill={color} />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#F6EFE2" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill={color} />
    </g>
  );
  return (
    <svg viewBox={"-1 -1 " + (N + 2) + " " + (N + 2)} width={74} height={74} role="img" aria-label="Decorative ticket code" shapeRendering="crispEdges">
      {cells}{f(0, 0)}{f(N - 7, 0)}{f(0, N - 7)}
    </svg>
  );
}

function Icon({ name, color }: { name: string; color: string }) {
  const p: Record<string, ReactNode> = {
    hd: <><rect x={3} y={5} width={18} height={14} rx={3} /><path d="M7 9v6M11 9v6M7 12h4M14 9h2a3 3 0 0 1 0 6h-2z" /></>,
    device: <><rect x={7} y={2} width={10} height={20} rx={2.5} /><path d="M11 18h2" /></>,
    lang: <><circle cx={12} cy={12} r={9} /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    sound: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16 9a4 4 0 0 1 0 6" /></>,
    muted: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 9l5 6M22 9l-5 6" /></>,
    video: <><rect x={3} y={6} width={13} height={12} rx={2} /><path d="M16 10l5-3v10l-5-3" /></>,
    swap: <><path d="M4 8h13l-3-3M20 16H7l3 3" /></>,
    support: <><path d="M4 13a8 8 0 0 1 16 0" /><rect x={3} y={13} width={4} height={6} rx={1.5} /><rect x={17} y={13} width={4} height={6} rx={1.5} /></>,
  };
  return <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
}

interface Att { name: string; contact: string; status: AttStatus; device: string }
const SAMPLE_ATT: Att[] = [
  { name: "Sample Attendee 1", contact: "guest1@example.com", status: "paid", device: "iPhone · Safari" },
  { name: "Sample Attendee 2", contact: "guest2@example.com", status: "paid", device: "Android · Chrome" },
  { name: "Sample Attendee 3", contact: "+966 5X XXX 0103", status: "comped", device: "Laptop · Chrome" },
  { name: "Sample Attendee 4", contact: "guest4@example.com", status: "paid", device: "iPad · Safari" },
];
const BANNER_PRESETS = [{ en: "Starting in 5 min", ar: "يبدأ خلال 5 دقائق" }, { en: "Intermission · back in 5 min", ar: "استراحة · نعود خلال 5 دقائق" }];
const NEO_KEYS = ["NEOLEAP_TRANPORTAL_ID", "NEOLEAP_TRANPORTAL_PASSWORD", "NEOLEAP_RESOURCE_KEY", "NEOLEAP_BASE_URL", "NEOLEAP_IV"];
const METHODS = ["apple", "mada", "visa", "mc"];

function HoldTile({ label, sub, tone, active, onConfirm, disabled, rtl }: { label: string; sub: string; tone: "red" | "amber" | "outline"; active: boolean; onConfirm: () => void; disabled?: boolean; rtl: boolean }) {
  const [prog, setProg] = useState(0);
  const [thunk, setThunk] = useState(false);
  const start = useRef(0);
  const raf = useRef(0);
  const stop = useCallback(() => { cancelAnimationFrame(raf.current); setProg(0); }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const begin = () => {
    if (disabled) return;
    start.current = performance.now();
    const tick = (n: number) => {
      const p = Math.min(1, (n - start.current) / 1200);
      setProg(p);
      if (p >= 1) {
        setProg(0);
        setThunk(true);
        window.setTimeout(() => setThunk(false), 220);
        onConfirm();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const base: CSSProperties = tone === "red"
    ? { background: active ? "#C8102E" : "rgba(255,45,85,0.14)", color: active ? "#FFFFFF" : "#FF6B85", border: "1px solid " + (active ? "#C8102E" : "rgba(255,45,85,0.5)") }
    : tone === "amber"
      ? { background: active ? "#F5B81B" : "rgba(245,184,27,0.12)", color: active ? "#09090B" : "#F5C542", border: "1px solid " + (active ? "#F5B81B" : "rgba(245,184,27,0.5)") }
      : { background: active ? "rgba(255,255,255,0.1)" : "transparent", color: "#F7F7FA", border: "1px solid rgba(255,255,255,0.35)" };
  return (
    <button
      disabled={disabled}
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e: RKeyboardEvent<HTMLButtonElement>) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); begin(); } }}
      onKeyUp={stop}
      style={{ ...base, position: "relative", overflow: "hidden", minHeight: 72, borderRadius: 14, fontWeight: 800, fontSize: 15, letterSpacing: rtl ? 0 : 0.6, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.45 : 1, touchAction: "manipulation", userSelect: "none", transform: thunk ? "scale(0.96)" : "scale(1)", transition: "transform 180ms cubic-bezier(.2,.8,.2,1)", display: "grid", placeItems: "center", padding: "10px 8px", width: "100%" }}
    >
      <span style={{ position: "absolute", insetInlineStart: 0, bottom: 0, height: 3, width: (prog * 100) + "%", background: tone === "amber" && active ? "#09090B" : "#FFFFFF", pointerEvents: "none" }} />
      <span style={{ position: "relative", display: "grid", gap: 2 }}>
        <span>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.8, letterSpacing: 0 }}>{sub}</span>
      </span>
    </button>
  );
}

export default function App() {
  const theme = useGrokTheme();
  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<"attendee" | "admin">("attendee");
  const [screen, setScreen] = useState<"event" | "room" | "pass">("event");
  const [events, setEvents] = useState<Ev[]>(PRESETS);
  const [activeId, setActiveId] = useState("stage");
  const [stream, setStream] = useState<Stream>("lobby");
  const [sheet, setSheet] = useState<Sheet>("none");
  const [step, setStep] = useState<1 | 2>(1);
  const [contactKind, setContactKind] = useState<"email" | "phone">("email");
  const [contact, setContact] = useState("");
  const [holder, setHolder] = useState("");
  const [contactErr, setContactErr] = useState(false);
  const [recoverSent, setRecoverSent] = useState(false);
  const [saleState, setSaleState] = useState<"sale" | "few" | "soldout">("sale");
  const [notifyDone, setNotifyDone] = useState(false);
  const [stillConfirming, setStillConfirming] = useState(false);
  const [bannerTab, setBannerTab] = useState<Lang>("en");
  const sheetPanelRef = useRef<HTMLDivElement>(null);
  const devicePanelRef = useRef<HTMLDivElement>(null);
  const helpPanelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [method, setMethod] = useState("apple");
  const [outcome, setOutcome] = useState<"approve" | "decline" | "timeout">("approve");
  const [payPhase, setPayPhase] = useState<PayPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [shake, setShake] = useState(false);
  const [paid, setPaid] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [calAdded, setCalAdded] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [viewers, setViewers] = useState(104300);
  const [hud, setHud] = useState(true);
  const [hudTick, setHudTick] = useState(0);
  const [soundAsked, setSoundAsked] = useState(true);
  const [muted, setMuted] = useState(true);
  const [quality, setQuality] = useState("Auto");
  const [qOpen, setQOpen] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [banner, setBanner] = useState<{ en: string; ar: string } | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [bannerDraft, setBannerDraft] = useState<{ en: string; ar: string }>({ en: "", ar: "" });
  const [handoff, setHandoff] = useState<"none" | "ask" | "moved">("none");
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpRow, setHelpRow] = useState<number | null>(null);
  const [brandUnlocked, setBrandUnlocked] = useState(false);
  const [endAsk, setEndAsk] = useState(false);
  const [endTyped, setEndTyped] = useState("");
  const [unlockedBrandNote, setUnlockedBrandNote] = useState(false);
  const [atts, setAtts] = useState<Att[]>(SAMPLE_ATT);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  const L = lang === "ar" ? ar : en;
  const rtl = lang === "ar";
  const ev = events.find((e) => e.id === activeId) ?? events[0];
  const ink = inkOn(ev.accent);
  const title = rtl ? ev.ar : ev.en;
  const font = theme.font.family;
  const mono = theme.font.mono;
  const onAir = stream === "live" || stream === "holding";
  const brandLocked = onAir && !brandUnlocked;
  const lhDisplay = rtl ? 1.45 : 1.02;
  const lhBody = rtl ? 1.65 : 1.5;
  const ls = rtl ? 0 : undefined;

  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    const id = window.setInterval(() => setViewers((v) => Math.max(98000, Math.min(112000, v + Math.round((Math.random() - 0.45) * 900)))), 2000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (!hud || qOpen) return;
    const id = window.setTimeout(() => setHud(false), 3500);
    return () => window.clearTimeout(id);
  }, [hud, hudTick, qOpen]);
  useEffect(() => {
    if (payPhase !== "confirming") return;
    setProgress(0);
    setStillConfirming(false);
    const t0 = performance.now();
    let raf = 0;
    const dur = outcome === "timeout" ? 8000 : 1800;
    const tick = (n: number) => {
      const el = n - t0;
      const p = outcome === "timeout" ? Math.min(0.92, el / 1800 * 0.92) : Math.min(1, el / dur);
      setProgress(p);
      if (outcome === "timeout" && el >= 3000) setStillConfirming(true);
      if (el < dur) { raf = requestAnimationFrame(tick); return; }
      if (outcome === "timeout") { setPayPhase("idle"); setStillConfirming(false); return; }
      if (outcome === "approve") {
        setPayPhase("idle");
        setPaid(true);
        setSheet("none");
        setBlackout(true);
        window.setTimeout(() => { setBlackout(false); setScreen("pass"); setMode("attendee"); }, 160);
      } else {
        setPayPhase("declined");
        setShake(true);
        window.setTimeout(() => setShake(false), 450);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [payPhase, outcome]);
  useEffect(() => {
    if (!buffering) return;
    const id = window.setTimeout(() => setBuffering(false), 2600);
    return () => window.clearTimeout(id);
  }, [buffering]);

  const startDate = new Date(ev.start);
  const locale = rtl ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB";
  const dateLine = startDate.toLocaleString(locale, { timeZone: "Asia/Riyadh", weekday: "short", day: "numeric", month: "short" }) + " · " + startDate.toLocaleString(locale, { timeZone: "Asia/Riyadh", hour: "numeric", minute: "2-digit" }) + " " + L.riyadh;
  const cd = useMemo(() => {
    const d = Math.max(0, new Date(ev.start).getTime() - now);
    const s = Math.floor(d / 1000);
    return Math.floor(s / 86400) + "d " + pad(Math.floor((s % 86400) / 3600)) + ":" + pad(Math.floor((s % 3600) / 60)) + ":" + pad(s % 60);
  }, [ev.start, now]);
  const doors = useMemo(() => {
    const s = Math.max(0, Math.floor((new Date(ev.start).getTime() - now) / 1000));
    const dd = Math.floor(s / 86400);
    return (dd > 0 ? dd + "d " : "") + pad(Math.floor((s % 86400) / 3600)) + ":" + pad(Math.floor((s % 3600) / 60)) + ":" + pad(s % 60);
  }, [ev.start, now]);
  const viewersText = (viewers / 1000).toFixed(1) + "K";
  const maskedContact = (() => {
    const c = contact.trim();
    if (!c) return rtl ? "بريدك" : "your inbox";
    if (contactKind === "email" && c.includes("@")) { const [u, d] = c.split("@"); return u.slice(0, 1) + "•••@" + d; }
    return "+966 •• ••• " + c.replace(/\D/g, "").slice(-2).padStart(2, "•");
  })();
  const ticketId = (ev.mark === "stage" ? "SI" : ev.mark === "drift" ? "DD" : "RC") + "-8492-LIVE";

  const update = (patch: Partial<Ev>) => setEvents((list) => list.map((e) => (e.id === ev.id ? { ...e, ...patch } : e)));
  const setAccent = (hex: string) => { const h = hex.startsWith("#") ? hex : "#" + hex; update({ accent: h, hi: lighten(h, 0.35), lo: darken(h, 0.3), ink: inkOn(h) }); };
  const pickEvent = (id: string) => { setActiveId(id); setPaid(false); setScreen("event"); setBanner(null); setHandoff("none"); setEndAsk(false); setBrandUnlocked(false); setCalAdded(false); };

  const dialogKey = sheet !== "none" ? "sheet" : handoff === "ask" ? "device" : helpOpen ? "help" : "";
  const confirmingRef = useRef(false);
  confirmingRef.current = payPhase === "confirming" && sheet === "ticket";
  useEffect(() => {
    if (!dialogKey) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const panel = () => (dialogKey === "sheet" ? sheetPanelRef.current : dialogKey === "device" ? devicePanelRef.current : helpPanelRef.current);
    const focusables = () => {
      const p = panel();
      if (!p) return [] as HTMLElement[];
      return Array.from(p.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null || el === document.activeElement);
    };
    const t = window.setTimeout(() => { const p = panel(); const f = focusables(); (f[0] ?? p)?.focus(); }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirmingRef.current) return;
        if (dialogKey === "sheet") setSheet("none");
        else if (dialogKey === "device") setHandoff("none");
        else setHelpOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) { e.preventDefault(); panel()?.focus(); return; }
      const first = f[0], last = f[f.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const p = panel();
      if (e.shiftKey && (active === first || !p?.contains(active))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || !p?.contains(active))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      const o = openerRef.current;
      if (o && typeof o.focus === "function" && document.contains(o)) o.focus();
    };
  }, [dialogKey]);

  const bumpHud = () => { setHud((h) => !h); setHudTick((t) => t + 1); setQOpen(false); };

  // ---------- styles
  const pageBg = mode === "admin" ? "#0B0C11" : ev.bg;
  const root: CSSProperties = { minHeight: "100vh", background: mode === "admin" ? "#0B0C11" : "#000000", color: "#F7F7FA", fontFamily: font, direction: rtl ? "rtl" : "ltr", overflowX: "hidden", letterSpacing: ls };
  const frame: CSSProperties = { position: "relative", width: "100%", maxWidth: 440, margin: "0 auto", minHeight: "100vh", background: pageBg, overflowX: "hidden", boxSizing: "border-box", boxShadow: "0 0 0 1px rgba(255,255,255,0.06)", transition: "background 250ms ease" };
  const hair = "1px solid rgba(255,255,255,0.09)";
  const cardS: CSSProperties = { background: "#0E0E12", border: hair, borderRadius: 14, padding: 16, boxSizing: "border-box" };
  const adminCard: CSSProperties = { background: "#13151E", border: hair, borderRadius: 14, padding: 14, boxSizing: "border-box", minWidth: 0 };
  const metal = "linear-gradient(135deg, " + ev.lo + " 0%, " + ev.accent + " 38%, " + ev.hi + " 55%, " + ev.accent + " 72%, " + ev.lo + " 100%)";
  const cta = (full = true): CSSProperties => ({ minHeight: 52, width: full ? "100%" : undefined, borderRadius: 999, border: "none", background: metal, color: ink, fontWeight: 800, fontSize: 16, padding: "10px 22px", cursor: "pointer", fontFamily: font, letterSpacing: ls, boxShadow: "0 6px 24px " + rgba(ev.accent, 0.28) });
  const ghost = (full = true): CSSProperties => ({ minHeight: 48, width: full ? "100%" : undefined, borderRadius: 999, border: "1px solid rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.04)", color: "#F7F7FA", fontWeight: 600, fontSize: 15, padding: "8px 16px", cursor: "pointer", fontFamily: font, letterSpacing: ls });
  const inputS: CSSProperties = { width: "100%", minHeight: 52, borderRadius: 12, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "#F7F7FA", padding: "10px 14px", fontSize: 16, boxSizing: "border-box", fontFamily: font, outline: "none", minWidth: 0 };
  const sec: CSSProperties = { color: "#A4A4B5", fontSize: 13, lineHeight: lhBody };
  const hDisplay: CSSProperties = { fontSize: 40, lineHeight: lhDisplay, fontWeight: 800, fontStyle: rtl ? "normal" : "italic", textTransform: rtl ? "none" : "uppercase", margin: 0, letterSpacing: rtl ? 0 : -0.5, color: "#F7F7FA", overflowWrap: "anywhere" };
  const labelS: CSSProperties = { display: "block", fontSize: 13, color: "#A4A4B5", marginBottom: 6 };

  const langPill = (
    <div dir="ltr" style={{ display: "inline-flex", alignItems: "center", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 999, padding: 3, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)" }}>
      {(["en", "ar"] as Lang[]).map((l, i) => (
        <span key={l} style={{ display: "inline-flex", alignItems: "center" }}>
          {i === 1 ? <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, padding: "0 1px" }}>|</span> : null}
          <button onClick={() => setLang(l)} aria-pressed={lang === l} style={{ minHeight: 40, minWidth: 44, borderRadius: 999, border: "none", background: lang === l ? ev.accent : "transparent", color: lang === l ? ink : "#F7F7FA", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: font }}>{l === "en" ? "EN" : "ع"}</button>
        </span>
      ))}
    </div>
  );

  const modeBar = (
    <div style={{ position: "sticky", top: 0, zIndex: 30, padding: "calc(8px + env(safe-area-inset-top, 0px)) 12px 8px", background: "linear-gradient(180deg, rgba(0,0,0,0.85), rgba(0,0,0,0))", pointerEvents: "none" }}>
      <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999, background: "rgba(14,14,18,0.92)", border: hair, pointerEvents: "auto", backdropFilter: "blur(12px)" }}>
        {(["attendee", "admin"] as const).map((m) => {
          const on = mode === m;
          return <button key={m} onClick={() => { setMode(m); setSheet("none"); }} aria-pressed={on} style={{ flex: 1, minHeight: 48, borderRadius: 999, border: "none", background: on ? "#F7F7FA" : "transparent", color: on ? "#09090B" : "#A4A4B5", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: font, letterSpacing: ls }}>{m === "attendee" ? L.attendee : L.admin}</button>;
        })}
      </div>
      {mode === "attendee" ? (
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 8, pointerEvents: "auto" }}>
          {(["event", "room", ...(paid ? ["pass"] : [])] as ("event" | "room" | "pass")[]).map((s) => {
            const on = screen === s;
            return <button key={s} onClick={() => setScreen(s)} aria-pressed={on} style={{ minHeight: 48, padding: "4px 14px", borderRadius: 999, border: on ? "1px solid " + ev.accent : hair, background: on ? rgba(ev.accent, 0.16) : "rgba(14,14,18,0.8)", color: on ? ev.hi : "#A4A4B5", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: font, letterSpacing: ls }}>{s === "event" ? L.event : s === "room" ? L.liveRoom : L.pass}</button>;
          })}
        </div>
      ) : null}
    </div>
  );

  const contactFields = (onEnter?: () => void) => (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 4, padding: 4, borderRadius: 12, background: "rgba(255,255,255,0.05)", border: hair }}>
        {(["email", "phone"] as const).map((k) => (
          <button key={k} onClick={() => { setContactKind(k); setContact(""); setContactErr(false); }} style={{ flex: 1, minHeight: 44, borderRadius: 9, border: "none", background: contactKind === k ? "rgba(255,255,255,0.12)" : "transparent", color: contactKind === k ? "#F7F7FA" : "#A4A4B5", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: font }}>{k === "email" ? L.email : L.phone + " (+966)"}</button>
        ))}
      </div>
      {contactKind === "email" ? (
        <input dir="ltr" type="email" inputMode="email" autoComplete="email" style={{ ...inputS, textAlign: rtl ? "right" : "left" }} placeholder={L.emailPh} value={contact} onChange={(e: ChangeEvent<HTMLInputElement>) => { setContact(e.target.value); setContactErr(false); }} onKeyDown={(e: RKeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter" && onEnter) onEnter(); }} />
      ) : (
        <div dir="ltr" style={{ display: "flex", alignItems: "stretch", borderRadius: 12, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", overflow: "hidden" }}>
          <span style={{ display: "grid", placeItems: "center", padding: "0 14px", color: "#A4A4B5", fontWeight: 700, borderInlineEnd: hair, fontVariantNumeric: "tabular-nums" }}>+966</span>
          <input type="tel" inputMode="tel" autoComplete="tel" style={{ ...inputS, border: "none", background: "transparent", textAlign: "left" }} placeholder={L.phonePh} value={contact} onChange={(e: ChangeEvent<HTMLInputElement>) => { setContact(e.target.value); setContactErr(false); }} onKeyDown={(e: RKeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter" && onEnter) onEnter(); }} />
        </div>
      )}
      {contactErr ? <div style={{ color: "#FF8A8A", fontSize: 13 }}>{L.needContact}</div> : null}
    </div>
  );

  // ---------- Screen 1: Event
  const barState = stream === "live" || stream === "holding" ? "live" : stream === "ended" ? "ended" : saleState;
  const eventScreen = (
    <div style={{ paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))" }}>
      <div style={{ position: "relative", minHeight: "min(78vh, 640px)", display: "flex", flexDirection: "column", overflow: "hidden", marginTop: -104 }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 70% at 50% -10%, " + rgba(ev.accent, 0.42) + " 0%, " + rgba(ev.lo, 0.16) + " 38%, " + rgba(ev.bg, 0) + " 70%)" }} />
        <div style={{ position: "absolute", top: -40, insetInlineStart: "-20%", width: "55%", height: "120%", background: "linear-gradient(180deg, " + rgba(ev.hi, 0.22) + ", " + rgba(ev.accent, 0) + ")", transform: "rotate(18deg)", filter: "blur(6px)" }} />
        <div style={{ position: "absolute", top: -40, insetInlineEnd: "-20%", width: "55%", height: "120%", background: "linear-gradient(180deg, " + rgba(ev.beam2, 0.14) + ", " + rgba(ev.beam2, 0) + ")", transform: "rotate(-18deg)", filter: "blur(6px)" }} />
        <div style={{ position: "absolute", insetInline: 0, bottom: 0, height: "45%", background: "linear-gradient(180deg, rgba(0,0,0,0), " + ev.bg + ")" }} />
        <div style={{ position: "relative", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, padding: "112px 16px 0" }}>
          {langPill}
        </div>
        <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "24px 20px 20px", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: rtl ? "flex-start" : "flex-start", marginBottom: 4 }}>
            <Logo ev={ev} h={ev.mark === "stage" ? 96 : 72} big />
          </div>
          <h1 style={hDisplay}>{title}</h1>
          <div style={{ color: "#A4A4B5", fontSize: 15, lineHeight: lhBody }}>{rtl ? ev.tagAr : ev.tagEn}</div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}><bdi>{dateLine}</bdi></span>
            <span dir="ltr" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, border: "1px solid " + rgba(ev.accent, 0.45), background: rgba(ev.accent, 0.1), color: ev.hi, fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {stream === "live" ? <><span style={{ width: 8, height: 8, borderRadius: 999, background: "#FF2D55", animation: "si-pulse 1.2s ease-in-out infinite" }} />{L.live}</> : stream === "ended" ? L.showEnded : <><span style={{ direction: rtl ? "rtl" : "ltr" }}>{L.startsIn}</span> {cd}</>}
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, border: hair, color: "#A4A4B5" }}>{L.demo}</span>
            {ev.sample ? <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, border: hair, color: "#A4A4B5" }}>{L.sample}</span> : null}
          </div>
        </div>
      </div>

      <div style={{ padding: "8px 16px 0", display: "grid", gap: 16 }}>
        <section style={cardS}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 12px", lineHeight: rtl ? 1.45 : 1.3 }}>{L.whatYouGet}</h2>
          {[["hd", L.g1, L.g1d], ["device", L.g2, L.g2d], ["lang", L.g3, L.g3d]].map(([ic, a, b], i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderTop: i ? hair : "none" }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", background: rgba(ev.accent, 0.12), flexShrink: 0 }}><Icon name={ic} color={ev.accent} /></span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 600, fontSize: 15, lineHeight: lhBody }}>{a}</span>
                <span style={{ display: "block", ...sec }}>{b}</span>
              </span>
            </div>
          ))}
        </section>
        <section style={cardS}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 4px", lineHeight: rtl ? 1.45 : 1.3 }}>{L.faq}</h2>
          {L.faqQ.map((q, i) => {
            const open = faqOpen === i;
            return (
              <div key={i} style={{ borderTop: i ? hair : "none" }}>
                <button onClick={() => setFaqOpen(open ? null : i)} aria-expanded={open} style={{ width: "100%", minHeight: 52, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "none", border: "none", color: "#F7F7FA", fontSize: 15, fontWeight: 600, textAlign: rtl ? "right" : "left", cursor: "pointer", padding: "8px 0", fontFamily: font, lineHeight: lhBody }}>
                  <span>{q}</span>
                  <span style={{ color: ev.accent, fontSize: 20, transform: open ? "rotate(45deg)" : "none", transition: "transform 220ms cubic-bezier(.2,.8,.2,1)" }}>+</span>
                </button>
                {open ? <p style={{ margin: "0 0 12px", ...sec, fontSize: 14 }}>{L.faqA[i]}</p> : null}
              </div>
            );
          })}
        </section>
        <p style={{ textAlign: "center", ...sec, fontSize: 12, margin: 0 }}>{L.demo}</p>
      </div>

      <div style={{ position: "sticky", bottom: 0, zIndex: 25, background: "#0E0E12", borderTop: hair, padding: "10px 16px calc(10px + env(safe-area-inset-bottom, 0px))", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 17, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}><bdi>{price(ev.price)}</bdi> <span style={{ fontSize: 12, fontWeight: 500, color: "#A4A4B5" }}>· {L.inclVat}</span></div>
          {barState === "few" && !paid ? <div style={{ fontSize: 12, fontWeight: 800, color: ev.accent }}>{L.fewLeft}</div> : null}
          <button onClick={() => { setSheet("recover"); setRecoverSent(false); setContactErr(false); }} style={{ background: "none", border: "none", padding: "6px 0", minHeight: 48, color: ev.hi, fontSize: 13, fontWeight: 600, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3, fontFamily: font }}>{L.haveTicket}</button>
        </div>
        {barState === "ended" ? (
          <div style={{ textAlign: rtl ? "left" : "right" }}>
            <div style={{ fontWeight: 800 }}>{L.showEnded}</div>
            <div style={sec}>{L.thanks}</div>
          </div>
        ) : paid ? (
          <button style={{ ...cta(false), minWidth: 150 }} onClick={() => setScreen("room")}>{L.enterRoom}</button>
        ) : barState === "soldout" ? (
          <button style={{ ...ghost(false), minWidth: 140, opacity: notifyDone ? 0.7 : 1 }} onClick={() => setNotifyDone(true)}>{notifyDone ? "✓ " + L.notifyDone : L.soldOut + " · " + L.notifyMe}</button>
        ) : barState === "live" ? (
          <button style={{ ...cta(false), minWidth: 160, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={() => { setSheet("ticket"); setStep(1); setPayPhase("idle"); }}>
            <span style={{ width: 9, height: 9, borderRadius: 999, background: "#FF2D55", animation: "si-pulse 1.2s ease-in-out infinite" }} />{L.joinLive}
          </button>
        ) : (
          <button style={{ ...cta(false), minWidth: 150 }} onClick={() => { setSheet("ticket"); setStep(1); setPayPhase("idle"); }}>{L.getTicket}</button>
        )}
      </div>
    </div>
  );

  // ---------- Ticket pass
  const onPassDown = (e: RPointerEvent<HTMLDivElement>) => { dragStart.current = { x: e.clientX, y: e.clientY }; setTilt((t) => ({ ...t, active: true })); };
  const onPassMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    setTilt({ x: px, y: py, active: true });
  };
  const onPassUp = () => { dragStart.current = null; setTilt({ x: 0, y: 0, active: false }); };

  const stampColor = ev.mark === "stage" ? "#5A3E00" : darken(ev.lo, 0.45);
  const passScreen = (
    <div style={{ padding: "8px 20px 32px", display: "grid", gap: 16, justifyItems: "center" }}>
      <div style={{ perspective: 900, width: "100%", display: "grid", justifyItems: "center" }}>
        <div
          onPointerDown={onPassDown}
          onPointerMove={onPassMove}
          onPointerUp={onPassUp}
          onPointerLeave={onPassUp}
          onPointerCancel={onPassUp}
          style={{
            position: "relative", width: "min(100%, 300px)", aspectRatio: "3 / 4.6", borderRadius: 22, overflow: "hidden",
            transform: "rotateY(" + (tilt.x * 8).toFixed(2) + "deg) rotateX(" + (-tilt.y * 8).toFixed(2) + "deg) scale(" + (tilt.active ? 1.02 : 1) + ")",
            transition: tilt.active ? "transform 60ms linear" : "transform 420ms cubic-bezier(.2,.8,.2,1)",
            boxShadow: "0 0 0 1.5px " + ev.accent + ", 0 24px 60px rgba(0,0,0,0.6)",
            touchAction: "none", cursor: "grab", animation: "si-rise 520ms cubic-bezier(.2,.9,.3,1.04) both",
            userSelect: "none",
          }}
        >
          <div style={{ position: "absolute", inset: "0 0 42% 0", background: "linear-gradient(145deg, #1A1A22 0%, #0E0E14 45%, #16161D 60%, #0B0B10 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 16 }}>
            <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 2px, rgba(255,255,255,0) 2px 6px)" }} />
            <div style={{ position: "relative" }}><Logo ev={ev} h={ev.mark === "stage" ? 70 : 56} big /></div>
            <span style={{ position: "relative", padding: "5px 12px", borderRadius: 999, border: "1px solid " + ev.accent, color: ev.hi, fontSize: 11, fontWeight: 800, letterSpacing: rtl ? 0 : 1.6 }}>{L.vip}</span>
            <span style={{ position: "relative", color: "#F7F7FA", fontWeight: 700, fontSize: 15, lineHeight: rtl ? 1.45 : 1.2, textAlign: "center" }}>{title}</span>
          </div>
          <div style={{ position: "absolute", inset: "58% 0 0 0", background: "linear-gradient(180deg, #F8F1E3, #EFE3CC)", color: "#14100A", padding: "22px 18px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: rtl ? 0 : 2, color: "#6B5A3A" }}>{L.admit}</div>
            <div style={{ fontSize: 20, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.2, overflowWrap: "anywhere" }}>{holder.trim() || (rtl ? "ضيف" : "Guest")}</div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-end", marginTop: 2 }}>
              <div style={{ display: "grid", gap: 4, fontSize: 12, minWidth: 0 }}>
                <div style={{ display: "grid", gap: 1 }}><span style={{ color: "#6B5A3A" }}>{L.dateTime}</span><bdi style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{dateLine}</bdi></div>
                <div><span style={{ color: "#6B5A3A" }}>{L.ticketId}: </span><bdi dir="ltr" style={{ fontFamily: mono, fontWeight: 700, unicodeBidi: "isolate" }}>{ticketId}</bdi></div>
                <div style={{ fontWeight: 700 }}>{L.frontRow}</div>
              </div>
              <QrArt seed={ticketId + holder} color="#14100A" />
            </div>
          </div>
          {/* perforation + punch cutouts */}
          <div style={{ position: "absolute", top: "58%", insetInline: 18, borderTop: "2px dashed rgba(20,16,10,0.35)", transform: "translateY(-1px)" }} />
          <div style={{ position: "absolute", top: "58%", left: -14, width: 28, height: 28, borderRadius: 999, background: ev.bg, transform: "translateY(-50%)", boxShadow: "inset 0 0 0 1.5px " + ev.accent }} />
          <div style={{ position: "absolute", top: "58%", right: -14, width: 28, height: 28, borderRadius: 999, background: ev.bg, transform: "translateY(-50%)", boxShadow: "inset 0 0 0 1.5px " + ev.accent }} />
          {/* specular sheen */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(115deg, rgba(255,255,255,0) " + (40 + tilt.x * 30) + "%, rgba(255,255,255,0.28) " + (50 + tilt.x * 30) + "%, rgba(255,255,255,0) " + (60 + tilt.x * 30) + "%)", opacity: tilt.active ? 1 : 0.45, transition: "opacity 300ms" }} />
          {/* stamp */}
          <div style={{ position: "absolute", zIndex: 1, top: "47%", insetInlineEnd: 18, transform: "rotate(" + (rtl ? "6deg" : "-6deg") + ")", border: "3px solid " + stampColor, color: stampColor, padding: "4px 10px", borderRadius: 8, fontWeight: 900, fontSize: 16, letterSpacing: rtl ? 0 : 2, background: "rgba(248,241,227,0.92)", animation: (rtl ? "si-stamp-rtl" : "si-stamp") + " 180ms ease-out 520ms both" }}>{L.unlocked}</div>
        </div>
      </div>
      <div style={{ ...sec, fontSize: 12 }}>{L.dragHint}</div>
      <div style={{ width: "100%", display: "grid", gap: 10 }}>
        <button style={cta()} onClick={() => setScreen("room")}>{stream === "lobby" ? L.waitLobby : L.enterRoom}</button>
        <button style={ghost()} onClick={() => setCalAdded(true)}>{calAdded ? "✓ " + L.calAdded : L.addCal}</button>
        <div style={{ textAlign: "center", ...sec }}>✓ {L.receiptTo} <bdi dir="ltr">{maskedContact}</bdi></div>
      </div>
    </div>
  );

  // ---------- Live room
  const stateLabel = stream === "live" ? L.live : stream === "lobby" ? L.lobby : stream === "holding" ? L.holding : L.ended;
  const roomScreen = (
    <div style={{ background: "#000000", minHeight: "calc(100vh - 110px)", overscrollBehavior: "none", paddingBottom: 32 }}>
      <div dir="ltr" onClick={bumpHud} style={{ position: "sticky", top: 0, zIndex: 10, width: "100%", aspectRatio: "16 / 9", background: "#000", overflow: "hidden", cursor: "pointer" }}>
        <Stage ev={ev} mode={stream} lang={lang} />
        {stream !== "live" ? (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 16, background: stream === "lobby" ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.25)" }}>
            <div style={{ textAlign: "center", display: "grid", gap: 8, justifyItems: "center", direction: rtl ? "rtl" : "ltr" }}>
              <Logo ev={ev} h={stream === "lobby" ? 52 : 46} big />
              {stream === "lobby" ? (
                <>
                  <div style={{ fontSize: 12, color: "#A4A4B5", fontWeight: 700 }}>{L.doorsOpen}</div>
                  <div dir="ltr" style={{ fontSize: 34, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: ev.hi, letterSpacing: 1 }}>{doors}</div>
                  <div style={{ fontSize: 12, color: "#A4A4B5" }}>{L.doorsNote}</div>
                </>
              ) : stream === "holding" ? (
                <>
                  <div style={{ fontSize: 22, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.2, animation: "si-breathe 2.4s ease-in-out infinite" }}>{L.backSoon}</div>
                  <div style={{ fontSize: 12, color: "#A4A4B5" }}>{L.backSoonSub}</div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 22, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.2 }}>{L.wrap}</div>
                  <div style={{ fontSize: 12, color: "#A4A4B5" }}>{L.wrapSub}</div>
                </>
              )}
            </div>
          </div>
        ) : null}
        {handoff === "moved" ? (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.92)", display: "grid", placeItems: "center", padding: 16, direction: rtl ? "rtl" : "ltr" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: "center", display: "grid", gap: 10, width: "100%", maxWidth: 320 }}>
              <div style={{ fontSize: 18, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.25 }}>{L.movedTitle}</div>
              <div style={{ fontSize: 13, color: "#A4A4B5" }}>{L.movedBody}</div>
              <button style={cta()} onClick={() => setHandoff("none")}>{L.watchInstead}</button>
            </div>
          </div>
        ) : null}
        {/* HUD */}
        <div style={{ position: "absolute", inset: 0, opacity: hud ? 1 : 0, transition: "opacity 240ms", pointerEvents: hud ? "auto" : "none", direction: rtl ? "rtl" : "ltr" }}>
          <div style={{ position: "absolute", top: 10, insetInlineStart: 10, display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 9px", borderRadius: 6, background: "rgba(0,0,0,0.6)", fontSize: 11, fontWeight: 800, letterSpacing: rtl ? 0 : 0.8 }}>
              <span style={{ width: 7, height: 7, borderRadius: 999, background: stream === "live" ? "#FF2D55" : "#A4A4B5", animation: stream === "live" ? "si-pulse 1.2s ease-in-out infinite" : "none" }} />
              {stateLabel}
            </span>
            <span dir="ltr" style={{ padding: "4px 7px", borderRadius: 6, background: "rgba(0,0,0,0.6)", fontSize: 11, fontWeight: 700, color: "#D4D4DD" }}>1080p60</span>
          </div>
          <div style={{ position: "absolute", top: 8, insetInlineEnd: 8, display: "flex", gap: 6, alignItems: "center" }} onClick={(e) => e.stopPropagation()}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 6, background: "rgba(0,0,0,0.6)" }} aria-live="polite">
              <Odometer text={viewersText} size={13} /><span style={{ fontSize: 11, color: "#D4D4DD" }}>{L.viewers}</span>
            </span>
            <div style={{ position: "relative" }}>
              <button onClick={() => setQOpen(!qOpen)} aria-label={L.quality} style={{ minHeight: 48, minWidth: 48, padding: "2px 12px", borderRadius: 6, border: "none", background: "rgba(0,0,0,0.6)", color: "#F7F7FA", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: font }}>{quality} ▾</button>
              {qOpen ? (
                <div dir="ltr" style={{ position: "absolute", top: 52, right: rtl ? "auto" : 0, left: rtl ? 0 : "auto", background: "#0E0E12", border: hair, borderRadius: 10, padding: 4, display: "grid", minWidth: 96, zIndex: 5 }}>
                  {["Auto", "1080p", "720p", "480p"].map((q) => (
                    <button key={q} onClick={() => { setQuality(q); setQOpen(false); setBuffering(true); setHudTick((t) => t + 1); }} style={{ minHeight: 48, textAlign: "left", padding: "4px 10px", border: "none", borderRadius: 8, background: q === quality ? rgba(ev.accent, 0.18) : "transparent", color: "#F7F7FA", fontSize: 13, cursor: "pointer", fontFamily: font }}>{q}</button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {stream === "live" && soundAsked && handoff !== "moved" ? (
          <button onClick={(e) => { e.stopPropagation(); setSoundAsked(false); setMuted(false); }} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", minHeight: 52, padding: "10px 22px", borderRadius: 999, border: "none", background: ev.accent, color: ink, fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: font, boxShadow: "0 8px 30px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
            <span style={{ direction: rtl ? "rtl" : "ltr", display: "inline-flex", alignItems: "center", gap: 8 }}><Icon name="muted" color={ink} />{L.tapSound}</span>
          </button>
        ) : null}
        {!soundAsked && !muted ? (
          <button onClick={(e) => { e.stopPropagation(); setMuted(true); }} aria-label={L.mute} title={L.soundOn} style={{ position: "absolute", bottom: 8, insetInlineEnd: 8, width: 48, height: 48, borderRadius: 999, border: "none", background: "rgba(0,0,0,0.6)", color: "#FFF", cursor: "pointer", animation: "si-pop 300ms ease-out", display: "grid", placeItems: "center" }}><Icon name="sound" color="#FFFFFF" /></button>
        ) : null}
        {buffering ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, overflow: "hidden", background: "rgba(255,255,255,0.08)" }}><div style={{ position: "absolute", top: 0, bottom: 0, width: "35%", background: "linear-gradient(90deg, transparent, " + ev.accent + ", transparent)", animation: "si-sweep 1.1s linear infinite" }} /></div> : null}
      </div>

      {buffering ? <div style={{ margin: "10px 16px 0", fontSize: 13, color: ev.hi, padding: "8px 12px", borderRadius: 10, background: rgba(ev.accent, 0.1), border: "1px solid " + rgba(ev.accent, 0.3) }}>{L.slowNet}</div> : null}

      {banner && (banner[lang] || banner.en || banner.ar) && !bannerDismissed ? (
        <div style={{ margin: "10px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingBlock: 6, paddingInline: "14px 6px", borderRadius: 10, background: ev.accent, color: ink, fontWeight: 700, fontSize: 14, animation: "si-slide 260ms cubic-bezier(.2,.8,.2,1)" }}>
          <span style={{ lineHeight: lhBody }}>{banner[lang] || banner.en || banner.ar}</span>
          <button aria-label={L.bannerDismiss} onClick={() => setBannerDismissed(true)} style={{ minWidth: 48, minHeight: 48, border: "none", background: "transparent", color: ink, fontSize: 18, cursor: "pointer" }}>×</button>
        </div>
      ) : null}

      <div style={{ padding: "14px 16px 0", display: "grid", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 17, lineHeight: rtl ? 1.45 : 1.25 }}>{title}</div>
            <div style={sec}><bdi>{dateLine}</bdi></div>
          </div>
          <Logo ev={ev} h={30} />
        </div>
        {!paid ? (
          <div style={{ ...cardS, display: "grid", gap: 10 }}>
            <div style={{ fontWeight: 700 }}>{rtl ? "هذه الغرفة لحاملي التذاكر" : "This room is for ticket holders"}</div>
            <button style={cta()} onClick={() => { setScreen("event"); setSheet("ticket"); setStep(1); }}>{L.getTicket}</button>
            <button style={ghost()} onClick={() => { setPaid(true); }}>{rtl ? "فتح بتذكرة تجريبية" : "Unlock with demo ticket"}</button>
          </div>
        ) : null}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={{ ...ghost(false), flex: "1 1 150px" }} onClick={() => setHandoff("ask")}>{L.simSecond}</button>
          <button style={{ ...ghost(false), flex: "1 1 120px" }} onClick={() => { setHelpOpen(true); setHelpRow(null); }}>{L.needHelp}</button>
          <button style={{ ...ghost(false), flex: "1 1 140px" }} onClick={() => setBuffering(true)}>{L.simulateBuffer}</button>
        </div>
        <p style={{ textAlign: "center", ...sec, fontSize: 12, margin: 0 }}>{L.demo}</p>
      </div>
    </div>
  );

  // ---------- Admin
  const monoS: CSSProperties = { fontFamily: mono, fontVariantNumeric: "tabular-nums" };
  const aBtn = (on = false): CSSProperties => ({ minHeight: 44, borderRadius: 10, border: on ? "1px solid #F7F7FA" : hair, background: on ? "#F7F7FA" : "rgba(255,255,255,0.03)", color: on ? "#09090B" : "#F7F7FA", fontWeight: 600, fontSize: 13, padding: "6px 12px", cursor: "pointer", fontFamily: font, letterSpacing: ls });
  const aInput: CSSProperties = { ...inputS, minHeight: 48, background: "#0B0C11" };
  const accContrast = contrast(ev.accent, inkOn(ev.accent));
  const adminScreen = (
    <div className="si-admin" style={{ padding: "4px 12px 32px", display: "grid", gap: 12, gridTemplateColumns: "minmax(0, 1fr)" }}>
      <div dir={rtl ? "rtl" : "ltr"} style={{ ...adminCard, padding: "10px 12px", minWidth: 0, maxWidth: "100%", display: "flex", gap: 12, overflowX: "auto", whiteSpace: "nowrap", ...monoS, fontSize: 12, alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: onAir ? "#FF6B85" : "#A4A4B5", fontWeight: 700 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: onAir ? "#FF2D55" : "#6B7280", animation: onAir ? "si-pulse 1.2s ease-in-out infinite" : "none" }} />{onAir ? L.telemetry : L.offAir}</span>
        <span>{viewersText} {lang === "ar" ? "مشاهد" : "watching"}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{L.ingest} <span style={{ width: 8, height: 8, borderRadius: 999, background: stream === "ended" ? "#6B7280" : "#22C55E" }} /> {stream === "ended" ? "0.0" : "6.2"} Mbps</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: "#F5B81B" }} />{L.neoReady}</span>
      </div>

      <div style={adminCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{L.eventsBranding}</h2>
          <span style={{ fontSize: 11, ...monoS, color: brandLocked ? "#F5C542" : "#A4A4B5" }}>{brandLocked ? "🔒 " + L.locked : L.unlockedB}</span>
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6, scrollSnapType: "x mandatory" }}>
          {events.map((e) => {
            const on = e.id === ev.id;
            return (
              <button key={e.id} onClick={() => pickEvent(e.id)} style={{ flex: "0 0 150px", scrollSnapAlign: "start", minHeight: 112, borderRadius: 12, border: on ? "2px solid " + e.accent : hair, background: e.bg, padding: 10, display: "grid", gap: 8, justifyItems: "center", alignContent: "center", cursor: "pointer", fontFamily: font }}>
                <Logo ev={e} h={e.mark === "stage" ? 38 : 32} />
                <span style={{ color: "#F7F7FA", fontSize: 12, fontWeight: 700, lineHeight: rtl ? 1.45 : 1.2, textAlign: "center" }}>{rtl ? e.ar : e.en}</span>
                <span style={{ color: e.accent, fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}><bdi>{price(e.price)}</bdi>{e.sample ? " · " + L.sample : ""}</span>
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 8 }}>
          <span style={sec}>{brandLocked ? L.locked : ""}</span>
          {onAir ? <button style={aBtn()} onClick={() => setBrandUnlocked(!brandUnlocked)}>{brandUnlocked ? L.relock : L.unlockEdit}</button> : null}
        </div>
        <fieldset disabled={brandLocked} style={{ border: "none", padding: 0, margin: "10px 0 0", opacity: brandLocked ? 0.5 : 1, display: "grid", gap: 10 }}>
          <div>
            <div style={{ ...sec, marginBottom: 6 }}>{L.accentOverride}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {SWATCHES.map((s) => <button key={s} aria-label={s} onClick={() => setAccent(s)} style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: "transparent", display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}><span style={{ width: 30, height: 30, borderRadius: 999, background: s, boxShadow: ev.accent.toLowerCase() === s.toLowerCase() ? "0 0 0 2px #0B0C11, 0 0 0 4px #F7F7FA" : "0 0 0 1px rgba(255,255,255,0.2)" }} /></button>)}
              <input type="color" aria-label={L.accentOverride} value={ev.accent} onChange={(e: ChangeEvent<HTMLInputElement>) => setAccent(e.target.value)} style={{ width: 48, height: 44, border: hair, borderRadius: 10, background: "#0B0C11", padding: 3, cursor: "pointer" }} />
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 12 }}>
              <span style={sec}>{L.contrast} ({inkOn(ev.accent) === "#09090B" ? L.contrastOn[0] : L.contrastOn[1]}): <bdi style={monoS}>{accContrast.toFixed(2)}:1</bdi></span>
              <span style={{ padding: "3px 8px", borderRadius: 999, fontWeight: 700, background: accContrast >= 4.5 ? "rgba(34,197,94,0.16)" : "rgba(245,184,27,0.16)", color: accContrast >= 4.5 ? "#4ADE80" : "#F5C542" }}>{accContrast >= 4.5 ? L.aaPass : L.aaFail}</span>
              <span style={{ padding: "3px 10px", borderRadius: 8, background: ev.accent, color: inkOn(ev.accent), fontWeight: 800 }}>Aa</span>
            </div>
            {ev.mark === "stage" ? <div style={{ ...sec, marginTop: 6, fontSize: 12 }}>{L.logoNote}</div> : null}
          </div>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
            <div><label style={labelS}>{L.titleEn}</label><input dir="ltr" style={{ ...aInput, minWidth: 0 }} value={ev.en} onChange={(e: ChangeEvent<HTMLInputElement>) => update({ en: e.target.value })} /></div>
            <div><label style={labelS}>{L.titleAr}</label><input dir="rtl" style={{ ...aInput, minWidth: 0 }} value={ev.ar} onChange={(e: ChangeEvent<HTMLInputElement>) => update({ ar: e.target.value })} /></div>
          </div>
          <div><label style={labelS}>{L.priceLbl} (<Riyal />)</label><input dir="ltr" type="number" inputMode="decimal" style={{ ...aInput, fontVariantNumeric: "tabular-nums" }} value={String(ev.price)} onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = parseFloat(e.target.value); update({ price: isNaN(v) ? 0 : Math.max(0, v) }); }} /></div>
        </fieldset>
        <div style={{ marginTop: 12, borderRadius: 12, background: ev.bg, border: hair, padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
          <Logo ev={ev} h={36} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16, lineHeight: rtl ? 1.45 : 1.2 }}>{title}</div>
            <div style={{ color: ev.accent, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}><bdi>{price(ev.price)}</bdi> <span style={{ fontSize: 11, color: "#A4A4B5" }}>· {L.inclVat}</span></div>
          </div>
        </div>
      </div>

      <div style={adminCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "2px 8px", marginBottom: 10, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{L.switchboard}</h2>
          <span style={{ ...sec, fontSize: 12, minWidth: 0 }}>{L.holdHint}</span>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <HoldTile rtl={rtl} label={L.goLive} sub={stream === "live" ? "● " + stateLabel : ""} tone="red" active={stream === "live"} onConfirm={() => { setStream("live"); setEndAsk(false); setBrandUnlocked(false); }} />
          <HoldTile rtl={rtl} label={L.holdingSlate} sub={stream === "holding" ? "● " + stateLabel : ""} tone="amber" active={stream === "holding"} onConfirm={() => { setStream("holding"); setEndAsk(false); }} />
          <HoldTile rtl={rtl} label={L.endShow} sub={stream === "ended" ? "● " + stateLabel : ""} tone="outline" active={stream === "ended"} onConfirm={() => { setEndAsk(true); setEndTyped(""); }} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button style={{ ...aBtn(stream === "lobby"), flex: 1 }} onClick={() => { setStream("lobby"); setEndAsk(false); setBrandUnlocked(false); }}>{L.lobbyBtn}</button>
          <button style={{ ...aBtn(), flex: 1 }} onClick={() => { setMode("attendee"); setScreen("room"); }}>{L.liveRoom} <span style={{ display: "inline-block", transform: rtl ? "scaleX(-1)" : "none" }}>→</span></button>
        </div>
        {endAsk ? (
          <div style={{ marginTop: 10, padding: 12, borderRadius: 12, border: "1px solid rgba(255,45,85,0.45)", background: "rgba(255,45,85,0.08)", display: "grid", gap: 8 }}>
            <div style={{ fontSize: 13 }}>{L.endType} <b>{title}</b></div>
            <input style={aInput} value={endTyped} onChange={(e: ChangeEvent<HTMLInputElement>) => setEndTyped(e.target.value)} />
            <div style={{ display: "flex", gap: 8 }}>
              <button disabled={endTyped.trim() !== title.trim()} style={{ ...aBtn(), flex: 1, background: endTyped.trim() === title.trim() ? "#FF2D55" : "rgba(255,255,255,0.03)", color: "#FFFFFF", opacity: endTyped.trim() === title.trim() ? 1 : 0.5 }} onClick={() => { setStream("ended"); setEndAsk(false); setBrandUnlocked(false); }}>{L.endConfirm}</button>
              <button style={{ ...aBtn(), flex: 1 }} onClick={() => setEndAsk(false)}>{L.cancel}</button>
            </div>
          </div>
        ) : null}
      </div>

      <div style={adminCard}>
        <h2 style={{ margin: "0 0 10px", fontSize: 16, fontWeight: 700 }}>{L.ticketBarState}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
          {([["sale", L.saleOpen], ["few", L.fewLeft], ["soldout", L.soldOut]] as ["sale" | "few" | "soldout", string][]).map(([k, l]) => (
            <button key={k} style={aBtn(saleState === k)} onClick={() => { setSaleState(k); setNotifyDone(false); }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={adminCard}>
        <h2 style={{ margin: "0 0 10px", fontSize: 16, fontWeight: 700 }}>{L.bannerTitle}</h2>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          {BANNER_PRESETS.map((b) => <button key={b.en} style={aBtn(bannerDraft.en === b.en && bannerDraft.ar === b.ar)} onClick={() => setBannerDraft({ en: b.en, ar: b.ar })}>{lang === "ar" ? b.ar : b.en}</button>)}
          <button style={aBtn()} onClick={() => { setBanner(null); setBannerDraft({ en: "", ar: "" }); }}>{L.clearBanner}</button>
        </div>
        <div style={{ display: "inline-flex", gap: 3, padding: 3, borderRadius: 10, border: hair, marginBottom: 8 }}>
          {(["en", "ar"] as Lang[]).map((l) => (
            <button key={l} onClick={() => setBannerTab(l)} aria-pressed={bannerTab === l} style={{ ...aBtn(bannerTab === l), minHeight: 40 }}>{l === "en" ? L.bannerEnTab : L.bannerArTab}{bannerDraft[l].trim() ? " ✓" : ""}</button>
          ))}
        </div>
        <input dir={bannerTab === "ar" ? "rtl" : "ltr"} style={{ ...aInput, marginBottom: 8 }} placeholder={L.bannerPh} value={bannerDraft[bannerTab]} onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = e.target.value; setBannerDraft((d) => ({ ...d, [bannerTab]: v })); }} />
        {bannerDraft.en.trim() || bannerDraft.ar.trim() ? (
          <div style={{ display: "grid", gap: 6, marginBottom: 8 }}>
            {bannerDraft.en.trim() ? <div dir="ltr" style={{ padding: "8px 12px", borderRadius: 8, background: ev.accent, color: ink, fontWeight: 700, fontSize: 13, textAlign: "left" }}>{bannerDraft.en}</div> : null}
            {bannerDraft.ar.trim() ? <div dir="rtl" style={{ padding: "8px 12px", borderRadius: 8, background: ev.accent, color: ink, fontWeight: 700, fontSize: 13, textAlign: "right" }}>{bannerDraft.ar}</div> : null}
            {!(bannerDraft.en.trim() && bannerDraft.ar.trim()) ? <div style={{ ...sec, fontSize: 12 }}>{L.bannerOtherMissing}</div> : null}
          </div>
        ) : null}
        <button disabled={!(bannerDraft.en.trim() && bannerDraft.ar.trim())} style={{ ...aBtn(true), width: "100%", opacity: bannerDraft.en.trim() && bannerDraft.ar.trim() ? 1 : 0.5 }} onClick={() => { if (bannerDraft.en.trim() && bannerDraft.ar.trim()) { setBanner({ en: bannerDraft.en.trim(), ar: bannerDraft.ar.trim() }); setBannerDismissed(false); } }}>{L.sendBanner}</button>
        <div style={{ ...sec, marginTop: 8, fontSize: 12 }}>{banner ? L.onAirBanner + ": " + (banner[lang] || banner.en || banner.ar) : L.noBanner}</div>
      </div>

      <div style={adminCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{L.ingestCard}</h2>
          <span style={{ ...sec, fontSize: 11 }}>{L.demoTelemetry}</span>
        </div>
        {[{ n: L.primary, ok: stream !== "ended", s: stream === "ended" ? L.offline : L.healthy }, { n: L.backup, ok: stream !== "ended", s: stream === "ended" ? L.offline : stream === "holding" ? L.healthy : L.standby }].map((x, i) => (
          <div key={x.n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: i ? hair : "none", fontSize: 14 }}>
            <span>{x.n}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 12, color: !x.ok ? "#A4A4B5" : x.s === L.standby ? "#F5C542" : "#4ADE80" }}><span style={{ width: 8, height: 8, borderRadius: 999, background: "currentColor" }} />{x.s}</span>
          </div>
        ))}
        <svg viewBox="0 0 300 48" width="100%" height={48} style={{ display: "block", margin: "8px 0" }} aria-label="Demo bitrate sparkline">
          <polyline fill="none" stroke={ev.accent} strokeWidth={2} points={Array.from({ length: 30 }, (_, i) => i * (300 / 29) + "," + (stream === "ended" ? 44 : 26 - Math.sin(i * 0.7 + now / 4000) * 8 - Math.cos(i * 0.31) * 4)).join(" ")} />
        </svg>
        <div dir="ltr" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6, ...monoS, fontSize: 11 }}>
          {[[L.bitrate, stream === "ended" ? "0.0" : "6.2 Mbps"], [L.dropped, stream === "ended" ? "—" : "0"], [L.rtt, stream === "ended" ? "—" : "38 ms"], [L.keyframe, stream === "ended" ? "—" : "1.9 s"]].map(([k, v]) => (
            <div key={k} style={{ padding: 8, borderRadius: 8, background: "#0B0C11", border: hair }}>
              <div style={{ color: "#A4A4B5", fontFamily: font }}>{k}</div>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={adminCard}>
        <h2 style={{ margin: "0 0 10px", fontSize: 16, fontWeight: 700 }}>{L.neoTitle}</h2>
        <div dir="ltr" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          {["mada", "Apple Pay", "Visa", "Mastercard"].map((m) => <span key={m} style={{ fontSize: 12, padding: "4px 9px", borderRadius: 999, border: hair, display: "inline-flex", gap: 6, alignItems: "center" }}>{m} <span style={{ width: 7, height: 7, borderRadius: 999, background: "#F5B81B" }} /></span>)}
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          {NEO_KEYS.map((k) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "10px 12px", border: hair, borderRadius: 10, flexWrap: "wrap" }}>
              <code dir="ltr" style={{ ...monoS, fontSize: 12, overflowWrap: "anywhere" }}>{k}</code>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: "rgba(245,184,27,0.14)", color: "#F5C542" }}>{L.notSet}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={adminCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{L.attendees}</h2>
          <button style={aBtn()} onClick={() => setAtts((a) => [...a, { name: (lang === "ar" ? "ضيف مجاني " : "Comp guest ") + (a.length + 1), contact: "comp" + (a.length + 1) + "@example.com", status: "comped", device: "—" }])}>+ {L.addComp}</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {atts.map((a, i) => {
            const st = a.status === "paid" ? { t: L.paidS, c: "#4ADE80" } : a.status === "comped" ? { t: L.compedS, c: "#7DD3FC" } : { t: L.revokedS, c: "#FF8A8A" };
            const setS = (status: AttStatus) => setAtts((list) => list.map((x, j) => (j === i ? { ...x, status } : x)));
            return (
              <div key={i} style={{ border: hair, borderRadius: 12, padding: 10, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{a.name}</div>
                    <div dir="ltr" style={{ ...sec, fontSize: 12, textAlign: rtl ? "right" : "left" }}>{a.contact}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: st.c }}>● {st.t}</span>
                </div>
                <div style={{ ...sec, fontSize: 12 }}>{a.device === "—" ? L.noDevice : a.device}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button style={{ ...aBtn(), flex: "1 1 80px" }} onClick={() => setS("comped")}>{L.comp}</button>
                  <button style={{ ...aBtn(), flex: "1 1 80px" }} onClick={() => setS("revoked")}>{L.revoke}</button>
                  <button style={{ ...aBtn(), flex: "1 1 110px" }} onClick={() => setAtts((list) => list.map((x, j) => (j === i ? { ...x, device: "—" } : x)))}>{L.resetDev}</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <button style={{ ...aBtn(), width: "100%" }} onClick={() => { setEvents(PRESETS); setActiveId("stage"); setPaid(false); setStream("lobby"); setBanner(null); setBannerDraft({ en: "", ar: "" }); setSaleState("sale"); setNotifyDone(false); setAtts(SAMPLE_ATT); setScreen("event"); setMode("attendee"); setSoundAsked(true); setMuted(true); setHandoff("none"); setContact(""); setHolder(""); }}>{L.resetDemo}</button>
      <p style={{ textAlign: "center", ...sec, fontSize: 12, margin: 0 }}>{L.demo}</p>
    </div>
  );

  // ---------- Sheets
  const vat = ev.price - ev.price / 1.15;
  const sheetEl = sheet === "none" ? null : (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,0.55)", direction: rtl ? "rtl" : "ltr" }} onClick={() => { if (payPhase !== "confirming") setSheet("none"); }}>
      <div ref={sheetPanelRef} role="dialog" aria-modal="true" aria-labelledby="si-sheet-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} style={{ outline: "none", width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto", background: "#0E0E12", borderRadius: "24px 24px 0 0", border: hair, borderBottom: "none", padding: "10px 18px calc(20px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", animation: (shake ? "si-shake 420ms ease-in-out" : "si-up 320ms cubic-bezier(.2,.8,.2,1)") + " both", color: "#F7F7FA", fontFamily: font }}>
        <div style={{ width: 40, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.25)", margin: "2px auto 12px" }} />
        {sheet === "recover" ? (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 id="si-sheet-title" style={{ margin: 0, fontSize: 20, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.25 }}>{L.recoverTitle}</h2>
              <button aria-label={L.close} onClick={() => setSheet("none")} style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", color: "#A4A4B5", fontSize: 22, cursor: "pointer" }}>×</button>
            </div>
            {!recoverSent ? <p style={{ margin: 0, ...sec, fontSize: 14 }}>{L.recoverBody}</p> : null}
            {!recoverSent ? contactFields() : null}
            {recoverSent ? (
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ padding: 12, borderRadius: 12, background: rgba(ev.accent, 0.12), border: "1px solid " + rgba(ev.accent, 0.4), color: ev.hi, fontWeight: 700 }}>✓ {L.sentTo} <bdi dir="ltr">{maskedContact}</bdi></div>
                <div dir="ltr" style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 6 }} aria-label="Demo code 4 8 2 9 1 0">
                  {["4", "8", "2", "9", "1", "0"].map((d, i) => (
                    <div key={i} style={{ minHeight: 56, borderRadius: 12, border: "1px solid " + rgba(ev.accent, 0.55), background: "rgba(255,255,255,0.04)", display: "grid", placeItems: "center", fontSize: 24, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: "#F7F7FA" }}>{d}</div>
                  ))}
                </div>
                <div style={{ textAlign: "center", ...sec, fontSize: 12 }}>{L.demoCodeNote}</div>
                <button style={cta()} onClick={() => { setRecoverSent(false); setSheet("none"); setPaid(true); setScreen("pass"); }}>{L.confirmDemo}</button>
              </div>
            ) : (
              <button style={cta()} onClick={() => { if (!contact.trim()) { setContactErr(true); return; } setRecoverSent(true); }}>{L.sendOpen}</button>
            )}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {step === 2 ? <button aria-label={L.back} onClick={() => { if (payPhase !== "confirming") { setStep(1); setPayPhase("idle"); setStillConfirming(false); } }} style={{ minWidth: 48, minHeight: 48, border: "none", background: "transparent", color: "#F7F7FA", fontSize: 20, cursor: "pointer", transform: rtl ? "scaleX(-1)" : "none" }}>←</button> : null}
                <h2 id="si-sheet-title" style={{ margin: 0, fontSize: 19, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.25 }}>{step === 1 ? L.step1 : L.checkout}</h2>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ display: "inline-flex", gap: 5 }} aria-label={(rtl ? "الخطوة " : "Step ") + step + (rtl ? " من 2" : " of 2")}>
                  <span style={{ width: step === 1 ? 18 : 7, height: 7, borderRadius: 999, background: step === 1 ? ev.accent : "rgba(255,255,255,0.25)", transition: "width 220ms" }} />
                  <span style={{ width: step === 2 ? 18 : 7, height: 7, borderRadius: 999, background: step === 2 ? ev.accent : "rgba(255,255,255,0.25)", transition: "width 220ms" }} />
                </span>
                <button aria-label={L.close} onClick={() => { if (payPhase !== "confirming") setSheet("none"); }} style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", color: "#A4A4B5", fontSize: 22, cursor: "pointer" }}>×</button>
              </div>
            </div>
            {step === 1 ? (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, border: hair, background: "rgba(255,255,255,0.03)" }}>
                  <Logo ev={ev} h={32} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, lineHeight: rtl ? 1.45 : 1.2 }}>{title}</div>
                    <div style={sec}><bdi>{dateLine}</bdi></div>
                  </div>
                  <div style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}><bdi>{price(ev.price)}</bdi></div>
                </div>
                {contactFields(() => { if (contact.trim()) setStep(2); else setContactErr(true); })}
                <div>
                  <label style={labelS}>{L.nameOpt}</label>
                  <input style={inputS} placeholder={L.namePh} value={holder} onChange={(e: ChangeEvent<HTMLInputElement>) => setHolder(e.target.value)} />
                </div>
                <button style={cta()} onClick={() => { if (!contact.trim()) { setContactErr(true); return; } setStep(2); setPayPhase("idle"); }}>{L.continueNeo}</button>
                <div style={{ textAlign: "center", ...sec, fontSize: 12 }}>{L.demo}</div>
              </>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={sec}>{L.demoMode}:</span>
                  <div style={{ display: "inline-flex", gap: 3, padding: 3, borderRadius: 999, border: hair, background: "rgba(255,255,255,0.04)" }}>
                    {(["approve", "decline", "timeout"] as const).map((o) => (
                      <button key={o} onClick={() => { setOutcome(o); if (payPhase === "declined") setPayPhase("idle"); setStillConfirming(false); }} aria-pressed={outcome === o} style={{ minHeight: 44, padding: "4px 12px", borderRadius: 999, border: "none", background: outcome === o ? (o === "approve" ? ev.accent : o === "decline" ? "#C8102E" : "#F7F7FA") : "transparent", color: outcome === o ? (o === "decline" ? "#FFFFFF" : o === "approve" ? ink : "#09090B") : "#A4A4B5", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: font }}>{o === "approve" ? L.approve : o === "decline" ? L.decline : L.timeoutOpt}</button>
                    ))}
                  </div>
                </div>
                <div style={{ borderRadius: 12, border: hair, overflow: "hidden" }}>
                  <button onClick={() => setSummaryOpen(!summaryOpen)} aria-expanded={summaryOpen} style={{ width: "100%", minHeight: 60, display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: "rgba(255,255,255,0.03)", border: "none", color: "#F7F7FA", cursor: "pointer", fontFamily: font, textAlign: rtl ? "right" : "left" }}>
                    <Logo ev={ev} h={28} />
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontWeight: 700, fontSize: 14, lineHeight: rtl ? 1.45 : 1.2 }}>{title}</span>
                      <span style={{ display: "block", ...sec, fontSize: 12 }}>{L.ticketLine} · {L.inclVat}</span>
                    </span>
                    <span style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}><bdi>{price(ev.price)}</bdi></span>
                    <span style={{ color: "#A4A4B5", transform: summaryOpen ? "rotate(180deg)" : "none", transition: "transform 200ms" }}>⌄</span>
                  </button>
                  {summaryOpen ? (
                    <div style={{ padding: "10px 12px", display: "grid", gap: 6, fontSize: 13, borderTop: hair, fontVariantNumeric: "tabular-nums" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#A4A4B5" }}>{L.netLine}</span><bdi>{price(ev.price / 1.15)}</bdi></div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#A4A4B5" }}>{L.vatLine}</span><bdi>{price(vat)}</bdi></div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}><span>{L.total}</span><bdi>{price(ev.price)}</bdi></div>
                    </div>
                  ) : null}
                </div>
                <div style={labelS}>{L.payWith}</div>
                <div dir="ltr" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: -8 }}>
                  {METHODS.map((m) => {
                    const on = method === m;
                    return (
                      <button key={m} onClick={() => { setMethod(m); if (payPhase === "declined") setPayPhase("idle"); }} aria-pressed={on} disabled={payPhase === "confirming"} style={{ position: "relative", minHeight: 60, borderRadius: 14, border: "none", boxShadow: on ? "0 0 0 2px " + ev.accent : "0 0 0 1px rgba(255,255,255,0.14)", background: m === "apple" ? "#000000" : on ? rgba(ev.accent, 0.1) : "rgba(255,255,255,0.04)", display: "grid", placeItems: "center", cursor: "pointer", transition: "box-shadow 180ms, transform 120ms" }}>
                        <MethodMark id={m} />
                        {on ? <span style={{ position: "absolute", top: 6, right: 8, width: 18, height: 18, borderRadius: 999, background: ev.accent, color: ink, fontSize: 12, fontWeight: 900, display: "grid", placeItems: "center" }}>✓</span> : null}
                      </button>
                    );
                  })}
                </div>
                {payPhase === "declined" ? (
                  <div style={{ padding: 12, borderRadius: 12, background: "rgba(255,45,85,0.1)", border: "1px solid rgba(255,45,85,0.45)" }}>
                    <div style={{ fontWeight: 700, color: "#FF8A9E", lineHeight: lhBody }}>{L.declined}</div>
                    <div style={{ ...sec, marginTop: 4, marginBottom: 10 }}>{L.tryAnother}</div>
                    <button style={ghost()} onClick={() => setPayPhase("idle")}>{L.tryAnotherBtn}</button>
                  </div>
                ) : null}
                {stillConfirming && payPhase === "confirming" ? (
                  <div role="status" style={{ padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.05)", border: hair }}>
                    <div style={{ fontWeight: 700 }}>{L.stillConfirming}</div>
                    <div style={{ ...sec, marginTop: 4 }}>{L.stillConfirmingSub}</div>
                  </div>
                ) : null}
                <button disabled={payPhase === "confirming"} onClick={() => setPayPhase("confirming")} style={{ ...cta(), position: "relative", overflow: "hidden", cursor: payPhase === "confirming" ? "default" : "pointer" }}>
                  {payPhase === "confirming" ? <span style={{ position: "absolute", insetInlineStart: 0, top: 0, bottom: 0, width: (progress * 100).toFixed(1) + "%", background: "rgba(0,0,0,0.22)" }} /> : null}
                  <span style={{ position: "relative" }}>{payPhase === "confirming" ? (stillConfirming ? L.stillConfirming : L.confirming) : <>{L.pay} <bdi>{price(ev.price)}</bdi></>}</span>
                </button>
                <div style={{ textAlign: "center", ...sec, fontSize: 12 }}>{L.noCard}</div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const deviceSheet = handoff === "ask" ? (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,0.55)", direction: rtl ? "rtl" : "ltr" }} onClick={() => setHandoff("none")}>
      <div ref={devicePanelRef} role="dialog" aria-modal="true" aria-labelledby="si-device-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} style={{ outline: "none", width: "100%", maxWidth: 440, background: "#0E0E12", borderRadius: "24px 24px 0 0", border: hair, padding: "10px 18px calc(20px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", animation: "si-up 320ms cubic-bezier(.2,.8,.2,1) both", display: "grid", gap: 12, color: "#F7F7FA" }}>
        <div style={{ width: 40, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.25)", margin: "2px auto 4px" }} />
        <div id="si-device-title" style={{ fontSize: 18, fontWeight: 800, lineHeight: rtl ? 1.45 : 1.3, textAlign: "center" }}>{L.askTitle}</div>
        <button style={cta()} onClick={() => setHandoff("moved")}>{L.watchHere}</button>
        <button style={ghost()} onClick={() => setHandoff("none")}>{L.cancel}</button>
      </div>
    </div>
  ) : null;

  const helpSheet = helpOpen ? (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,0.55)", direction: rtl ? "rtl" : "ltr" }} onClick={() => setHelpOpen(false)}>
      <div ref={helpPanelRef} role="dialog" aria-modal="true" aria-labelledby="si-help-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} style={{ outline: "none", width: "100%", maxWidth: 440, background: "#0E0E12", borderRadius: "24px 24px 0 0", border: hair, padding: "10px 18px calc(20px + env(safe-area-inset-bottom, 0px))", boxSizing: "border-box", animation: "si-up 320ms cubic-bezier(.2,.8,.2,1) both", color: "#F7F7FA" }}>
        <div style={{ width: 40, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.25)", margin: "2px auto 10px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <h2 id="si-help-title" style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{L.helpTitle}</h2>
          <button aria-label={L.close} onClick={() => setHelpOpen(false)} style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", color: "#A4A4B5", fontSize: 22, cursor: "pointer" }}>×</button>
        </div>
        {L.helpRows.map((r, i) => {
          const open = helpRow === i;
          return (
            <div key={i} style={{ borderTop: i ? hair : "none" }}>
              <button onClick={() => { setHelpRow(open ? null : i); if (i === 1) setBuffering(true); }} aria-expanded={open} style={{ width: "100%", minHeight: 56, display: "flex", alignItems: "center", gap: 12, background: "none", border: "none", color: "#F7F7FA", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: font, textAlign: rtl ? "right" : "left" }}>
                <Icon name={["sound", "video", "swap", "support"][i]} color={ev.accent} />
                <span style={{ flex: 1 }}>{r}</span>
                <span style={{ color: "#A4A4B5", transform: (rtl ? "scaleX(-1) " : "") + (open ? "rotate(90deg)" : "none") }}>›</span>
              </button>
              {open ? <p style={{ margin: "0 0 12px", ...sec, fontSize: 14 }}>{L.helpFix[i]}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <div style={root} lang={lang}>
      <style>{`
@keyframes si-pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes si-up{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes si-rise{from{transform:translateY(60px) scale(.96);opacity:0}70%{transform:translateY(-6px) scale(1.01);opacity:1}to{transform:translateY(0) scale(1);opacity:1}}
@keyframes si-stamp{from{transform:rotate(-6deg) scale(1.3);opacity:0}to{transform:rotate(-6deg) scale(1);opacity:1}}
@keyframes si-stamp-rtl{from{transform:rotate(6deg) scale(1.3);opacity:0}to{transform:rotate(6deg) scale(1);opacity:1}}
@keyframes si-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
@keyframes si-sweep{from{left:-35%}to{left:100%}}
@keyframes si-slide{from{transform:translateY(-10px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes si-breathe{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes si-pop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
*{box-sizing:border-box}
.si-admin>*{min-width:0}
.si-admin input{min-width:0}
button:active{transform:scale(.97)}
input::placeholder{color:rgba(164,164,181,.7)}
`}</style>
      <div style={frame}>
        {modeBar}
        {mode === "admin" ? adminScreen : screen === "event" ? eventScreen : screen === "pass" && paid ? passScreen : roomScreen}
      </div>
      {sheetEl}
      {deviceSheet}
      {helpSheet}
      {blackout ? <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 90 }} /> : null}
    </div>
  );
}
