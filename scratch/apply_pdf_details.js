/**
 * Injects the real project details extracted from the brochures in /pdf
 * into data/projects.json and data/projects-data.js.
 * Run: node scratch/apply_pdf_details.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

global.window = {};
require(path.join(ROOT, 'data/projects-data.js'));
const DATA = window.PROJECTS_DATA;

// ---------- helpers ----------
const img = (id, f) => `img/${id}/brochure/${f}.webp`;
const plan = (id, p) => img(id, `plan-p${String(p).padStart(2, '0')}`);
const R = (label, count) => ({ label, count });

/** apartment */
function apt(id, o) {
  return {
    code: o.code, name: o.name || `نموذج ${o.code}`, type: 'apartment', typeLabel: 'شقة',
    group: o.group || 'الدور المتكرر', position: o.position || '', floors: o.floors || '',
    area: o.area, price: o.price || null,
    bedrooms: o.bed, bathrooms: o.bath, balconies: o.balc || 0,
    rooms: o.rooms || [], image: plan(id, o.p)
  };
}
/** annex / penthouse with private roof */
function annex(id, o) {
  return {
    code: o.code, name: o.name || `ملحق ${o.code}`, type: 'annex', typeLabel: 'ملحق علوي',
    group: o.group || 'دور الملحق', position: o.position || '', floors: o.floors || '',
    builtArea: o.built, roofArea: o.roof, totalArea: o.total || +(o.built + o.roof).toFixed(2),
    price: o.price || null,
    bedrooms: o.bed, bathrooms: o.bath, balconies: o.balc || 0,
    rooms: o.rooms || [], image: plan(id, o.p)
  };
}

const W = {
  structure: (y = '15 سنة') => ({ title: 'الهيكل الخرساني', period: y, desc: 'ضمان على سلامة الهيكل الخرساني والأساسات والأعمدة' }),
  fittings: { title: 'القواطع والأفياش', period: '25 سنة', desc: 'ضمان على القواطع الكهربائية والأفياش والمفاتيح' },
  elevator: (y = '5 سنوات') => ({ title: 'ماكينة المصعد', period: y, desc: 'ضمان على ماكينة المصعد مع الصيانة' }),
  plumbing: { title: 'تأسيس أعمال السباكة والكهرباء', period: 'سنتان', desc: 'ضمان على تأسيس تمديدات السباكة والكهرباء' },
  owners: (y = 'سنة') => ({ title: 'اتحاد الملاك', period: y, desc: 'إدارة وتشغيل اتحاد الملاك وصيانة الأجزاء المشتركة' })
};
const STD_WARRANTIES = [W.structure(), W.fittings, W.elevator(), W.plumbing, W.owners()];

const S = {
  parking: { name: 'موقف خاص', desc: 'موقف سيارة خاص لكل وحدة', icon: 'parking' },
  smart: { name: 'دخول ذكي', desc: 'أقفال دخول ذكية للوحدات والمدخل', icon: 'smart' },
  meter: { name: 'عداد كهرباء مستقل', desc: 'عداد كهرباء مستقل لكل وحدة', icon: 'meter' },
  audio: { name: 'أنظمة صوتية وأنظمة مراقبة', desc: 'أنظمة صوتية وكاميرات مراقبة للمبنى', icon: 'camera' },
  tanks: { name: 'خزانات سفلية وعلوية مستقلة', desc: 'خزان مياه سفلي وعلوي مستقل لكل وحدة', icon: 'water' }
};
const STD_SERVICES = [S.parking, S.smart, S.meter, S.audio, S.tanks];

const FILES = {
  '248': 'بـــروشور مشروع 248 الزهراء.pdf',
  darwazah262: 'رســـــــوخ 262 دروازة حي الشرفية.pdf',
  '258': 'رســــوخ  ٢٥٨ مشرفة.pdf',
  '247': 'رســـوخ 247 الزهـــراء.pdf',
  '251': 'رســوخ  ٢٥١ مشرفة.pdf',
  '259': 'رســوخ 259 الـروضة.pdf',
  '261': 'رســوخ 261 الزهراء.pdf',
  '269': 'رسوخ 269 حي الحمراء.pdf',
  residence: 'رسوخ ريزنديس.pdf'
};

// ---------- per-project details (from the brochures) ----------
const P = {};

/* ===== 247 – الزهراء ===== */
P['247'] = {
  district: 'حي الزهراء',
  overview: 'عمارة سكنية فاخرة في حي الزهراء بجدة بجوار جامع، تضم أربعة نماذج شقق في الدور المتكرر (شقتان أماميتان وشقتان خلفيتان) بمساحات بين 155 و159 م²، وملحق علوي (17) بمساحة إجمالية 315 م² مع سطح مستقل وسكاي لايت. واجهات حديثة بإضاءة معمارية، وقرب مباشر من طريق الأمير سلطان ويووك جدة وسوق الشاطئ.',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 247'], ['render-p14-1', 'الواجهة الليلية بالإضاءة المعمارية'], ['render-p03-1', 'مجسم ثلاثي الأبعاد لمخطط الشقة']],
  typicalPlans: [[4, 'مخطط الدور المتكرر (A - B - C - D)'], [9, 'مخطط دور الملحق']],
  locationImage: plan('247', 13),
  services: [...STD_SERVICES, { name: 'غرفة سائق', desc: 'غرفة سائق مخصصة', icon: 'driver' }],
  landmarks: [
    ['بجانب جامع', 'مباشرة', 'الجامع ملاصق للمشروع'],
    ['طريق الأمير سلطان', '2 دقيقة', ''], ['يووك جدة (YOC)', '3 دقائق', ''], ['سوق الشاطئ', '4 دقائق', ''],
    ['طريق الملك عبدالعزيز', '6 دقائق', ''], ['طريق المدينة', '7 دقائق', ''], ['الواجهة البحرية', '8 دقائق', ''],
    ['مجمع مدارس', 'قريب', 'بالقرب من مجمع مدارس'], ['الخدمات والحدائق العامة', 'قريب', '']
  ],
  warranties: STD_WARRANTIES,
  units: [
    apt('247', { code: 'A', name: 'شقة أمامية - نموذج A', position: 'أمامية على الشارع', area: 155, price: 920000, bed: 4, bath: 4, balc: 2, rooms: ['صالة طعام مفتوحة على المعيشة', 'غرفة نوم رئيسية', 'مطبخ', 'غرفة خادمة خاصة', 'مخزن وغسيل'], p: 5 }),
    apt('247', { code: 'B', name: 'شقة خلفية - نموذج B', position: 'خلفية', area: 159, price: 870000, bed: 4, bath: 4, balc: 4, rooms: ['صالة طعام مفتوحة على المعيشة', 'غرفة نوم رئيسية', 'مطبخ', 'غرفة خادمة خاصة'], p: 6 }),
    apt('247', { code: 'C', name: 'شقة خلفية - نموذج C', position: 'خلفية', area: 159, price: 870000, bed: 4, bath: 4, balc: 4, rooms: ['صالة طعام مفتوحة على المعيشة', 'غرفة نوم رئيسية', 'مطبخ', 'غرفة خادمة خاصة'], p: 7 }),
    apt('247', { code: 'D', name: 'شقة أمامية - نموذج D', position: 'أمامية على الشارع', area: 159, price: 920000, bed: 4, bath: 4, balc: 2, rooms: ['صالة طعام مفتوحة على المعيشة', 'غرفة نوم رئيسية', 'مطبخ', 'غرفة خادمة خاصة'], p: 8 }),
    annex('247', { code: '17', built: 270, roof: 45, total: 315, price: 1600000, bed: 6, bath: 5, balc: 5, rooms: ['منطقة طعام + سكاي لايت', 'مجلس', 'صالة معيشة', 'مطبخ', 'غرفة خادمة خاصة', 'سطح مستقل'], p: 10 })
  ]
};

/* ===== 248 – الزهراء ===== */
const r248 = ['مجلس', 'صالة معيشة', 'غرفة طعام', 'غرفة عاملة'];
const r248b = ['صالة معيشة', 'غرفة طعام', 'غرفة عاملة'];
P['248'] = {
  district: 'حي الزهراء',
  overview: 'عمارة سكنية في حي الزهراء بجدة بواجهة حجرية وخضراء معاصرة، تضم أربعة نماذج شقق في الدور المتكرر (A-B-C-D) بمساحات من 138.47 إلى 143.58 م² بثلاث غرف نوم وأربع دورات مياه، إضافة إلى ملحقين علويين (17 و18) بمساحة بناء 240.34 م² وسطح خاص 45.60 م².',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 248'], ['render-p13-1', 'منظور الواجهة والمدخل']],
  typicalPlans: [[3, 'مخطط الدور المتكرر (A - B - C - D)'], [8, 'مخطط دور الملحق (17 - 18)']],
  locationImage: plan('248', 12),
  services: STD_SERVICES,
  landmarks: [
    ['طريق الأمير سلطان', '2 دقيقة', ''], ['يووك جدة (YOC)', '3 دقائق', ''], ['سوق الشاطئ', '3 دقائق', ''],
    ['طريق الملك عبدالعزيز', '3 دقائق', ''], ['الخدمات والحدائق العامة', 'قريب', ''], ['مجمع مدارس', 'قريب', '']
  ],
  warranties: STD_WARRANTIES,
  units: [
    apt('248', { code: 'A', position: 'أمامية على شارع (جنوبية غربية)', area: 143.58, bed: 3, bath: 4, balc: 1, rooms: r248, p: 4 }),
    apt('248', { code: 'B', position: 'خلفية (جنوبية شرقية)', area: 138.47, bed: 3, bath: 4, balc: 1, rooms: r248b, p: 5 }),
    apt('248', { code: 'C', position: 'خلفية (شمالية شرقية)', area: 138.47, bed: 3, bath: 4, balc: 1, rooms: r248b, p: 6 }),
    apt('248', { code: 'D', position: 'أمامية على شارع (شمالية غربية)', area: 143.58, bed: 3, bath: 4, balc: 1, rooms: r248, p: 7 }),
    annex('248', { code: '17', position: 'على شارع (جنوبي شرقي)', built: 240.34, roof: 45.60, bed: 4, bath: 5, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'غرفة ملابس', 'غرفة عاملة', 'سطح خاص'], p: 9 }),
    annex('248', { code: '18', position: 'أمامية على شارع (شمالي شرقي)', built: 240.34, roof: 45.60, bed: 4, bath: 5, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'غرفة ملابس', 'غرفة عاملة', 'سطح خاص'], p: 10 })
  ]
};

/* ===== 251 – مشرفة ===== */
P['251'] = {
  district: 'حي مشرفة',
  overview: 'عمارة سكنية في حي مشرفة بجدة بتصميم معماري عصري وبلكونات واسعة، تضم ثلاثة نماذج شقق في الدور المتكرر بمساحات من 92.12 إلى 110.77 م²، وملحقين علويين بسطح خاص. خيار عملي للعائلات الصغيرة والمستثمرين بأسعار تبدأ من 370,000 ريال.',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 251'], ['render-p11-1', 'منظور الواجهة الجانبية'], ['render-p02-1', 'تفاصيل الهوية على الواجهة']],
  typicalPlans: [[3, 'مخطط الدور المتكرر (A - B - C)'], [7, 'مخطط دور الملحق (A - B)']],
  services: STD_SERVICES,
  // as printed in the brochure (elevator machine 15 years)
  warranties: [W.structure(), W.fittings, W.elevator('15 سنة'), W.plumbing, W.owners()],
  units: [
    apt('251', { code: 'A', position: 'أمامية على شارعين', area: 92.12, price: 390000, bed: 2, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 4 }),
    apt('251', { code: 'B', position: 'خلفية على شارع', area: 96.17, price: 370000, bed: 2, bath: 3, balc: 2, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 5 }),
    apt('251', { code: 'C', position: 'أمامية على شارع', area: 110.77, price: 390000, bed: 2, bath: 2, balc: 3, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 6 }),
    annex('251', { code: 'A', position: 'أمامية على شارعين', built: 110.55, roof: 33.35, price: 700000, bed: 2, bath: 3, balc: 2, rooms: ['صالة معيشة', 'سطح خاص'], p: 8 }),
    annex('251', { code: 'B', position: 'أمامية على شارع', built: 131.55, roof: 32.37, price: 790000, bed: 3, bath: 3, balc: 3, rooms: ['صالة معيشة', 'غرفة عاملة', 'سطح خاص'], p: 9 })
  ]
};

/* ===== 258 – مشرفة ===== */
P['258'] = {
  district: 'حي مشرفة',
  overview: 'عمارة سكنية في حي مشرفة بجدة بواجهة بيضاء عصرية ولمسات ذهبية، تضم أربعة نماذج شقق متنوعة من استوديو بغرفة واحدة (57.27 م²) حتى شقة بثلاث غرف (126 م²)، وملحقين علويين بمساحة بناء 149 م² تقريباً مع سطح خاص. أسعار تبدأ من 290,000 ريال.',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 258'], ['render-p12-1', 'منظور الواجهة والمدخل'], ['render-p02-1', 'بهو المدخل الرخامي']],
  typicalPlans: [[3, 'مخطط الدور المتكرر (A - B - C - D)'], [8, 'مخطط دور الملحق (A - B)']],
  services: STD_SERVICES,
  warranties: STD_WARRANTIES,
  units: [
    apt('258', { code: 'A', position: 'أمامية على شارعين', area: 83.53, price: 360000, bed: 1, bath: 2, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 4 }),
    apt('258', { code: 'B', position: 'أمامية على شارع', area: 101.42, price: 420000, bed: 2, bath: 2, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 5 }),
    apt('258', { code: 'C', position: 'داخلية', area: 126, price: 490000, bed: 3, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 6 }),
    apt('258', { code: 'D', position: 'أمامية على شارع', area: 57.27, price: 290000, bed: 1, bath: 1, balc: 0, rooms: ['صالة معيشة', 'مطبخ'], p: 7 }),
    annex('258', { code: 'A', built: 149.45, roof: 39.13, price: 730000, bed: 3, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 9 }),
    annex('258', { code: 'B', built: 149.15, roof: 38.53, price: 730000, bed: 3, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'غرفة طعام', 'غرفة سائق', 'سطح خاص'], p: 10 })
  ]
};

/* ===== 259 – الروضة ===== */
const r259 = ['مجلس', 'صالة معيشة', 'غرفة عاملة', 'مدخلين'];
P['259'] = {
  district: 'حي الروضة',
  overview: 'عمارة سكنية في حي الروضة بجدة بواجهة زجاجية وإضاءة معمارية ذهبية، تضم شقتين واسعتين في الدور المتكرر بمساحة 169 م² بثلاث غرف وخمس دورات مياه ومدخلين مستقلين، وملحقين علويين بمساحة بناء 129.37 م² وسطح خاص 39.80 م².',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 259'], ['render-p02-1', 'المدخل وصناديق البريد']],
  typicalPlans: [[3, 'مخطط الدور المتكرر (A - B)'], [6, 'مخطط دور الملحق (A - B)']],
  services: STD_SERVICES,
  landmarks: [['طريق الأمير سلطان', '2 دقيقة', ''], ['طريق الملك عبدالعزيز', '3 دقائق', ''], ['سوق الشاطئ', '3 دقائق', ''], ['الخدمات والحدائق العامة', 'قريب', '']],
  warranties: STD_WARRANTIES,
  units: [
    apt('259', { code: 'A', position: 'أمامية على شارع', area: 169.23, bed: 3, bath: 5, balc: 2, rooms: r259, p: 4 }),
    apt('259', { code: 'B', position: 'أمامية على شارع', area: 169.28, bed: 3, bath: 5, balc: 2, rooms: r259, p: 5 }),
    annex('259', { code: 'A', built: 129.37, roof: 39.80, bed: 3, bath: 3, rooms: ['مجلس', 'مخزن', 'سطح خاص'], p: 7 }),
    annex('259', { code: 'B', built: 129.37, roof: 39.80, bed: 3, bath: 3, rooms: ['مجلس', 'مخزن', 'سطح خاص'], p: 8 })
  ]
};

/* ===== 261 – الزهراء ===== */
P['261'] = {
  district: 'حي الزهراء',
  street: 'على شارع 12م',
  overview: 'عمارة سكنية في حي الزهراء بجدة على شارع 12م، تضم أربعة نماذج شقق في الدور المتكرر بمساحة 140-142 م² بثلاث غرف وأربع دورات مياه وغرفة خادمة، وملحقين علويين فسيحين بمساحة بناء 240.34 م² مع سطح خاص وغرفة سائق.',
  renders: [['render-p01-1', 'الواجهة الرئيسية لرسوخ 261'], ['render-p02-1', 'بهو المدخل وصناديق البريد']],
  typicalPlans: [[3, 'مخطط الدور المتكرر (A - B - C - D)'], [8, 'مخطط دور الملحق (A - B)']],
  services: STD_SERVICES,
  warranties: STD_WARRANTIES,
  units: [
    apt('261', { code: 'A', position: 'أمامية على شارع', area: 142.58, price: 830000, bed: 3, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'غرفة خادمة'], p: 4 }),
    apt('261', { code: 'B', position: 'داخلية', area: 140.61, price: 750000, bed: 3, bath: 4, balc: 0, rooms: ['صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة خادمة'], p: 5 }),
    apt('261', { code: 'C', position: 'داخلية', area: 140.61, price: 750000, bed: 3, bath: 4, balc: 0, rooms: ['صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة خادمة'], p: 6 }),
    apt('261', { code: 'D', position: 'أمامية على شارع', area: 142.58, price: 830000, bed: 3, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'غرفة خادمة'], p: 7 }),
    annex('261', { code: 'A', built: 240.34, roof: 45.60, price: 1500000, bed: 4, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'غرفة ملابس', 'غرفة خادمة', 'غرفة سائق', 'سطح خاص'], p: 9 }),
    annex('261', { code: 'B', built: 240.34, roof: 45.60, price: 1500000, bed: 3, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة سائق', 'سطح خاص'], p: 10 })
  ]
};

/* ===== 269 – الحمراء ===== */
P['269'] = {
  district: 'حي الحمراء',
  overview: 'مشروع سكني بعمارة واحدة فقط، صُمم ليمنحك خصوصية أكبر وتجربة سكنية أكثر هدوءاً ورقياً. وحدات بمساحات متنوعة وتصاميم عصرية تلائم أسلوب حياتك، مع جودة بناء وموقع يضع كل احتياجاتك بالقرب منك — على بعد 8 دقائق فقط من الواجهة البحرية في حي الحمراء بجدة.',
  renders: [['render-p01-1', 'المنظور الخارجي لرسوخ 269']],
  typicalPlans: [[5, 'مخطط الدور الأرضي']],
  locationImage: plan('269', 3),
  services: [
    { name: 'سمارت هوم متكامل', desc: 'نظام منزل ذكي متكامل (ضمان الوكيل سنتان)', icon: 'smart' },
    { name: 'كوالين إلكترونية', desc: 'أقفال إلكترونية للأبواب (ضمان الوكيل سنتان)', icon: 'lock' },
    { name: 'أدوات صحية GROHE', desc: 'كراسي دورات المياه والسيفونات من GROHE', icon: 'water' },
    { name: 'أفياش ليجراند الفرنسية', desc: 'أفياش ومفاتيح Legrand بضمان 25 سنة', icon: 'meter' },
    { name: 'إضاءة Liper الألمانية', desc: 'إضاءة Liper Lighting بضمان 5 سنوات', icon: 'light' },
    { name: 'أبواب شركة نمار', desc: 'أبواب داخلية من شركة نمار بضمان 10 سنوات', icon: 'door' }
  ],
  landmarks: [['الواجهة البحرية', '8 دقائق', 'كورنيش جدة'], ['مطار الملك عبدالعزيز الدولي', '19 دقيقة', ''], ['الداون تاون (البلد)', '23 دقيقة', 'جدة التاريخية']],
  warranties: [
    { title: 'التأمين على الهيكل الإنشائي', period: '15 سنة', desc: 'تأمين التعاونية على الهيكل الإنشائي' },
    { title: 'الأفياش والمفاتيح', period: '25 سنة', desc: 'ليجراند الفرنسية — ضمان الوكيل' },
    { title: 'الإضاءة', period: '5 سنوات', desc: 'Liper Lighting الألمانية — ضمان الوكيل' },
    { title: 'تأسيس أعمال السباكة والكهرباء', period: 'سنتان', desc: 'ضمان على تأسيس التمديدات' },
    { title: 'سمارت هوم متكامل', period: 'سنتان', desc: 'ضمان الوكيل' },
    { title: 'الأبواب', period: '10 سنوات', desc: 'شركة نمار — ضمان الوكيل' },
    { title: 'كراسي دورات المياه والسيفونات', period: '10 سنوات', desc: 'GROHE — ضمان الوكيل' },
    { title: 'ماكينة المصعد', period: '5 سنوات', desc: 'ضمان الوكيل' },
    { title: 'غطاس الخزان', period: 'سنتان', desc: 'ضمان الوكيل' },
    { title: 'الكوالين الإلكترونية', period: 'سنتان', desc: 'ضمان الوكيل' },
    { title: 'العزل', period: '10 سنوات', desc: 'ضمان الوكيل' },
    { title: 'اتحاد الملاك', period: 'سنة', desc: 'إدارة وتشغيل اتحاد الملاك' }
  ],
  units: [
    apt('269', { code: 'A', group: 'الدور الأول', floors: 'الدور الأول فقط', position: 'شمالي غربي (على شارعين)', area: 103.34, bed: 1, bath: 2, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 6 }),
    apt('269', { code: 'B', group: 'الدور الأول', floors: 'الدور الأول فقط', position: 'جنوبي شرقي (شارع)', area: 91.35, bed: 2, bath: 2, rooms: ['صالة معيشة', 'مطبخ'], p: 7 }),
    apt('269', { code: 'C', group: 'الدور الأول', floors: 'الدور الأول فقط', position: 'شمالي شرقي (على شارع)', area: 88.48, bed: 1, bath: 2, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 8 }),
    apt('269', { code: 'A', group: 'الأدوار 2 - 3 - 4', floors: 'الدور 2 - 3 - 4', position: 'شمالي غربي (على شارع)', area: 165.95, bed: 3, bath: 4, rooms: ['مجلس', 'صالة معيشة', 'مخزن', 'مطبخ'], p: 9 }),
    apt('269', { code: 'B', group: 'الأدوار 2 - 3 - 4', floors: 'الدور 2 - 3 - 4', position: 'جنوبي غربي (على شارعين)', area: 119.95, bed: 2, bath: 3, rooms: ['مجلس', 'صالة معيشة', 'مطبخ'], p: 10 }),
    annex('269', { code: '', name: 'الملحق العلوي', group: 'الملحق', position: 'شمالي شرقي (على شارعين)', built: 176.80, roof: 98.90, bed: 3, bath: 4, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة سائق', 'سطح خاص'], p: 11 })
  ]
};

/* ===== دروازة 262 – الشرفية ===== */
const D = 'darwazah262';
const b = n => `المبنى ${n}`;
P[D] = {
  district: 'حي الشرفية',
  subtitle: 'مجمع سكني من أربعة مباني بمرافق متكاملة — حيث تلتقي الجودة بالتفاصيل',
  overview: 'دروازة — مجمع سكني متكامل في حي الشرفية بجدة يضم أربعة مباني، ووحدات متنوعة بين شقق من غرفتين وثلاث غرف وملاحق علوية بأسطح خاصة. صُمم كل تفصيل لراحتك: لاند سكيب، منطقة ألعاب للأطفال، ونادٍ رياضي للرجال وآخر للنساء، مع منظومة منزل ذكي متكاملة تشمل التحكم الصوتي عبر Alexa.',
  renders: [['render-p01-1', 'واجهة دروازة الرئيسية'], ['render-p01-2', 'اللاند سكيب والممرات الخضراء'], ['render-p06-1', 'منطقة ألعاب الأطفال'], ['render-p06-3', 'النادي الرياضي للرجال'], ['render-p06-4', 'النادي الرياضي للنساء'], ['render-p08-2', 'تصميم داخلي لصالة المعيشة']],
  amenities: [['لاند سكيب', 'render-p01-2'], ['منطقة ألعاب', 'render-p06-1'], ['نادي رياضي رجالي', 'render-p06-3'], ['نادي رياضي نسائي', 'render-p06-4']],
  services: [...STD_SERVICES,
    { name: 'شاشة إنتركم وسمارت بانل', desc: 'Intercom screen & Smart Panel', icon: 'panel' },
    { name: 'تحكم ذكي بالتكييف', desc: 'Smart air conditioning control', icon: 'ac' },
    { name: 'مفاتيح إنارة ذكية', desc: 'Smart lighting switches', icon: 'light' },
    { name: 'تحكم صوتي عبر Alexa', desc: 'Voice control via Alexa', icon: 'sound' }],
  warranties: [W.owners('5 سنوات'), W.structure(), W.fittings, W.elevator(), W.plumbing],
  units: [
    apt(D, { code: 'A', group: b(1), position: 'جنوبي غربي (على شارعين)', area: 124.24, price: 560000, bed: 2, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'غرفة عاملة'], p: 10 }),
    apt(D, { code: 'B', group: b(1), position: 'جنوبي شرقي (على شارع)', area: 92.61, price: 410000, bed: 2, bath: 2, rooms: ['صالة معيشة', 'مطبخ'], p: 11 }),
    apt(D, { code: 'C', group: b(1), position: 'شمالي شرقي (على شارع)', area: 90.94, price: 410000, bed: 2, bath: 2, rooms: ['صالة معيشة', 'مطبخ'], p: 12 }),
    apt(D, { code: 'D', group: b(1), position: 'شمالي غربي (على شارعين)', area: 125.39, price: 560000, bed: 2, bath: 4, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'غرفة عاملة'], p: 13 }),
    annex(D, { code: 'A', group: b(1), position: 'على شارعين', built: 155.63, roof: 64.12, price: 800000, bed: 3, bath: 4, rooms: ['صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 14 }),
    annex(D, { code: 'B', group: b(1), position: 'على شارعين', built: 154.89, roof: 64.32, price: 800000, bed: 4, bath: 4, rooms: ['صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 15 }),
    apt(D, { code: 'A', group: b(2), position: 'جنوبي شرقي (على شارع)', area: 126.45, price: 570000, bed: 2, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'مدخلين'], p: 17 }),
    apt(D, { code: 'B', group: b(2), position: 'جنوبي غربي (على شارع)', area: 126.45, price: 570000, bed: 2, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'مدخلين'], p: 18 }),
    annex(D, { code: '', name: 'ملحق المبنى 2', group: b(2), position: 'شمالي (على شارع)', built: 179.23, roof: 78.45, price: 1000000, bed: 3, bath: 4, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 19 }),
    apt(D, { code: 'A', group: b(3), position: 'شمالي غربي (على شارعين)', area: 199.56, price: 710000, bed: 3, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ'], p: 21 }),
    apt(D, { code: 'B', group: b(3), position: 'جنوبي شرقي (على شارعين)', area: 226.29, price: 780000, bed: 3, bath: 5, balc: 2, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة'], p: 22 }),
    annex(D, { code: 'A', group: b(3), position: 'شمالي غربي (على شارعين)', built: 140.87, roof: 58.72, price: 750000, bed: 3, bath: 3, balc: 2, rooms: ['صالة معيشة', 'مطبخ', 'غرفة سائق', 'سطح خاص'], p: 23 }),
    annex(D, { code: 'B', group: b(3), position: 'جنوبي غربي (على شارعين)', built: 167.66, roof: 58.78, price: 850000, bed: 3, bath: 4, balc: 1, rooms: ['صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 24 }),
    apt(D, { code: 'A', group: b(4), position: 'شمالي غربي (على شارع)', area: 125.1, price: 570000, bed: 2, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'مدخلين'], p: 26 }),
    apt(D, { code: 'B', group: b(4), position: 'شمالي شرقي (على شارع)', area: 116.08, price: 560000, bed: 2, bath: 3, balc: 1, rooms: ['مجلس', 'صالة معيشة', 'مطبخ', 'مدخلين'], p: 27 }),
    annex(D, { code: '', name: 'ملحق المبنى 4', group: b(4), position: 'جنوبي (على شارع)', built: 174.94, roof: 76.11, price: 1000000, bed: 3, bath: 4, rooms: ['مجلس', 'صالة معيشة', 'غرفة طعام', 'مطبخ', 'غرفة عاملة', 'غرفة سائق', 'سطح خاص'], p: 28 })
  ]
};

/* ===== ريزيدنس ===== */
const X = 'residence';
const rApt = ['صالة معيشة', 'مطبخ', 'غرفة عاملة'];
const rAnx = ['صالة معيشة', 'مطبخ', 'غرفة عاملة', 'غرفة ملابس', 'سطح خاص', 'سكاي لايت'];
const m = n => `مبنى ${n}`;
P[X] = {
  subtitle: 'مجتمع سكني متكامل من خمسة مباني بحديقة مركزية ومرافق حيوية',
  overview: 'مشروع ريزيدنس مجتمع متكامل يضم خمسة مباني متنوعة (A - B - C - D - F)، ووحدات مصممة لتناسب احتياجات الجميع من شقق بأربع غرف حتى ملاحق علوية بسبع غرف وأسطح خاصة. تتميز جميع الوحدات بإطلالات على مرافق الحي أو الحديقة المركزية للمشروع، ويوفر المشروع مجموعة من المرافق الحيوية لتعزيز جودة الحياة: نادٍ رياضي، لاونج، لاند سكيب ومنطقة ألعاب.',
  renders: [['render-p01-1', 'المنظور الخارجي لمشروع ريزيدنس'], ['render-p02-1', 'الفناء الداخلي والحديقة المركزية'], ['render-p04-1', 'تصميم داخلي لصالة الاستقبال'], ['render-p05-1', 'النادي الرياضي'], ['render-p05-2', 'اللاونج'], ['render-p05-3', 'منطقة ألعاب الأطفال'], ['render-p05-4', 'اللاند سكيب بين المباني'], ['render-p38-1', 'تصميم داخلي لصالة المعيشة']],
  amenities: [['نادي رياضي', 'render-p05-1'], ['لاونج', 'render-p05-2'], ['منطقة ألعاب', 'render-p05-3'], ['لاند سكيب', 'render-p05-4']],
  typicalPlans: [[3, 'المخطط العام للمشروع'], [6, 'المخطط المتكرر لمبنى A'], [12, 'المخطط المتكرر لمبنى B'], [19, 'المخطط المتكرر لمبنى C'], [25, 'المخطط المتكرر لمبنى D'], [31, 'المخطط المتكرر لمبنى F']],
  locationImage: plan(X, 37),
  services: [...STD_SERVICES, { name: 'أنظمة حريق', desc: 'أنظمة إنذار وإطفاء حريق', icon: 'fire' }, { name: 'طفاية حريق', desc: 'طفايات حريق في كل دور', icon: 'fire' }],
  landmarks: [['طريق الملك عبدالله', 'قريب', ''], ['طريق السبعين', 'قريب', ''], ['السلام مول', 'قريب', ''], ['الأندلس مول', 'قريب', ''], ['قطار الحرمين', 'قريب', ''], ['جامعة الملك عبدالعزيز', 'قريب', '']],
  warranties: STD_WARRANTIES,
  units: [
    apt(X, { code: 'A-1', group: m('A'), position: 'على شارعين وحديقة', area: 205.7, bed: 4, bath: 4, balc: 1, rooms: [...rApt, 'غرفة طعام'], p: 7 }),
    apt(X, { code: 'A-2', group: m('A'), position: 'على شارع', area: 202.95, bed: 4, bath: 4, balc: 2, rooms: [...rApt, 'غرفة طعام'], p: 8 }),
    apt(X, { code: 'A-3', group: m('A'), position: 'على شارع وحديقة ولاند سكيب', area: 219.47, bed: 4, bath: 5, balc: 3, rooms: [...rApt, 'غرفة طعام'], p: 9 }),
    annex(X, { code: 'A-1', group: m('A'), position: 'على شارعين وحديقة', built: 267.22, roof: 40.09, bed: 5, bath: 5, rooms: [...rAnx, 'غرفة طعام'], p: 10 }),
    annex(X, { code: 'A-2', group: m('A'), position: 'على شارع ولاند سكيب', built: 274.99, roof: 40.09, bed: 5, bath: 5, balc: 4, rooms: rAnx, p: 11 }),
    apt(X, { code: 'B-1', group: m('B'), floors: 'الأدوار 1 - 3 - 5 - 7', position: 'على شارع ولاند سكيب', area: 266.93, bed: 7, bath: 5, balc: 5, rooms: [...rApt, 'غرفة ملابس'], p: 13 }),
    apt(X, { code: 'B-2', group: m('B'), floors: 'الأدوار 1 - 3 - 5 - 7', position: 'على شارع ولاند سكيب', area: 266.93, bed: 7, bath: 5, balc: 5, rooms: [...rApt, 'غرفة ملابس'], p: 14 }),
    apt(X, { code: 'B-3', group: m('B'), floors: 'الأدوار 2 - 4 - 6 - 8', position: 'على شارع ولاند سكيب', area: 266.93, bed: 7, bath: 5, balc: 5, rooms: [...rApt, 'غرفة ملابس'], p: 15 }),
    apt(X, { code: 'B-4', group: m('B'), floors: 'الأدوار 2 - 4 - 6 - 8', position: 'على شارع ولاند سكيب', area: 266.93, bed: 7, bath: 5, balc: 5, rooms: [...rApt, 'غرفة ملابس'], p: 16 }),
    annex(X, { code: 'B-1', group: m('B'), position: 'على شارع ولاند سكيب', built: 232.11, roof: 34.2, bed: 6, bath: 5, balc: 4, rooms: rAnx, p: 17 }),
    annex(X, { code: 'B-2', group: m('B'), position: 'على شارع ولاند سكيب', built: 232.11, roof: 34.2, bed: 6, bath: 5, balc: 4, rooms: rAnx, p: 18 }),
    apt(X, { code: 'C-1', group: m('C'), position: 'على شارع ولاند سكيب', area: 219.47, bed: 5, bath: 5, balc: 3, rooms: rApt, p: 20 }),
    apt(X, { code: 'C-2', group: m('C'), position: 'على شارع', area: 202.95, bed: 5, bath: 4, balc: 2, rooms: rApt, p: 21 }),
    apt(X, { code: 'C-3', group: m('C'), position: 'على شارعين', area: 205.70, bed: 5, bath: 4, balc: 1, rooms: rApt, p: 22 }),
    annex(X, { code: 'C-1', group: m('C'), position: 'على شارعين', built: 267.22, roof: 40.09, bed: 6, bath: 5, rooms: rAnx, p: 23 }),
    annex(X, { code: 'C-2', group: m('C'), position: 'على شارع ولاند سكيب', built: 274.99, roof: 40.09, bed: 6, bath: 5, balc: 4, rooms: rAnx, p: 24 }),
    apt(X, { code: 'D-1', group: m('D'), position: 'على شارع ولاند سكيب', area: 254.7, bed: 6, bath: 5, balc: 2, rooms: rApt, p: 26 }),
    apt(X, { code: 'D-2', group: m('D'), position: 'على لاند سكيب', area: 280.46, bed: 5, bath: 5, balc: 3, rooms: rApt, p: 27 }),
    apt(X, { code: 'D-3', group: m('D'), position: 'على شارع وحديقة', area: 223.63, bed: 6, bath: 5, balc: 1, rooms: rApt, p: 28 }),
    annex(X, { code: 'D-1', group: m('D'), position: 'على شارع وحديقة ولاند سكيب', built: 263.52, roof: 97.57, bed: 7, bath: 5, balc: 3, rooms: ['صالة معيشة', 'مطبخ', 'غرفة عاملة', 'سطح خاص', 'سكاي لايت'], p: 29 }),
    annex(X, { code: 'D-2', group: m('D'), position: 'على شارع وحديقة ولاند سكيب', built: 344.79, roof: 103.97, bed: 7, bath: 6, rooms: rAnx, p: 30 }),
    apt(X, { code: 'F-1', group: m('F'), position: 'على شارع', area: 223.63, bed: 6, bath: 5, balc: 1, rooms: rApt, p: 32 }),
    apt(X, { code: 'F-2', group: m('F'), position: 'على لاند سكيب', area: 280.46, bed: 5, bath: 5, balc: 3, rooms: rApt, p: 33 }),
    apt(X, { code: 'F-3', group: m('F'), position: 'على شارع ولاند سكيب', area: 254.7, bed: 6, bath: 5, balc: 2, rooms: rApt, p: 34 }),
    annex(X, { code: 'F-1', group: m('F'), position: 'على شارع ولاند سكيب وحديقة', built: 344.79, roof: 103.97, bed: 7, bath: 6, rooms: rAnx, p: 35 }),
    annex(X, { code: 'F-2', group: m('F'), position: 'على شارع ولاند سكيب وحديقة', built: 263.52, roof: 97.57, bed: 7, bath: 5, balc: 3, rooms: ['صالة معيشة', 'مطبخ', 'غرفة عاملة', 'سطح خاص', 'سكاي لايت'], p: 36 })
  ]
};

// Short accurate subtitles (shown on the hero and the home-page cards)
const SUBTITLES = {
  '247': 'عمارة سكنية بجوار جامع — شقق 155-159 م² بأربع غرف وملحق علوي بسطح مستقل',
  '248': 'شقق عائلية بثلاث غرف نوم (138-144 م²) وملحقان علويان بسطح خاص',
  '251': 'شقق عملية من غرفتين (92-111 م²) وملاحق علوية بسطح خاص',
  '258': 'شقق متنوعة من غرفة حتى ثلاث غرف (57-126 م²) وملاحق علوية بسطح خاص',
  '259': 'شقق واسعة 169 م² بمدخلين مستقلين وملاحق علوية بسطح خاص',
  '261': 'شقق ثلاث غرف مع غرفة خادمة (140-143 م²) وملاحق 240 م² بسطح خاص',
  '269': 'عمارة سكنية واحدة لخصوصية أكبر — شقق من غرفة حتى ثلاث غرف وملحق بسطح خاص'
};
for (const [id, s] of Object.entries(SUBTITLES)) if (P[id] && !P[id].subtitle) P[id].subtitle = s;

// ---------- merge ----------
const fmt = n => Number(n).toLocaleString('en-US');
for (const [id, d] of Object.entries(P)) {
  const p = DATA[id];
  if (!p) { console.warn('missing project', id); continue; }

  if (d.district) p.location = { ...(p.location || {}), city: 'جدة', district: d.district };
  if (d.street) p.location.street = d.street; else delete p.location.street;
  if (d.subtitle) p.subtitle = d.subtitle;
  p.overview = d.overview;

  // gallery: brochure renders first, then the existing photos (deduped)
  const renders = (d.renders || []).map(([f, caption]) => ({ url: img(id, f), caption }));
  const existing = (p.gallery || []).filter(g => !g.url.includes('/brochure/') && !g.url.startsWith('img/projects/interior') && !g.url.startsWith('img/projects/circle'));
  p.gallery = [...renders, ...existing];

  p.units = d.units;
  p.typicalPlans = (d.typicalPlans || []).map(([pg, name]) => ({ name, image: plan(id, pg) }));
  if (d.locationImage) p.locationImage = d.locationImage; else delete p.locationImage;
  p.amenities = (d.amenities || []).map(([name, f]) => ({ name, image: img(id, f) }));
  p.features = d.services;
  p.warranties = d.warranties;
  if (d.landmarks) p.nearbyLandmarks = d.landmarks.map(([name, time, desc]) => ({ name, time, desc }));
  p.brochurePdf = `pdf/${FILES[id]}`;

  // derived summary specs
  const apts = d.units.filter(u => u.type === 'apartment');
  const annexes = d.units.filter(u => u.type === 'annex');
  const areas = [...apts.map(u => u.area), ...annexes.map(u => u.builtArea)];
  const prices = d.units.map(u => u.price).filter(Boolean);
  const beds = d.units.map(u => u.bedrooms);
  p.summary = {
    modelsCount: d.units.length,
    apartmentModels: apts.length,
    annexModels: annexes.length,
    areaRange: `${fmt(Math.min(...areas))} - ${fmt(Math.max(...areas))} م²`,
    bedroomsRange: Math.min(...beds) === Math.max(...beds) ? `${Math.min(...beds)}` : `${Math.min(...beds)} - ${Math.max(...beds)}`,
    priceFrom: prices.length ? Math.min(...prices) : null,
    priceTo: prices.length ? Math.max(...prices) : null
  };

  // remove the old generic/fabricated blocks that the brochures replace
  delete p.model;
  delete p.floorPlans;
  delete p.specs;
}

// ---------- write ----------
const json = JSON.stringify(DATA, null, 2);
fs.writeFileSync(path.join(ROOT, 'data/projects.json'), json + '\n', 'utf8');
fs.writeFileSync(path.join(ROOT, 'data/projects-data.js'),
  '// Auto-generated comprehensive projects dataset for Rosokh Real Estate\nwindow.PROJECTS_DATA = ' + json + ';\n', 'utf8');
console.log('Updated:', Object.keys(P).join(', '));
