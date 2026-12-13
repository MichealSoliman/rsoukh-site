/**
 * SEO configuration for the static page generator (tools/build-seo.js).
 * All facts here come from data/projects-data.js or the project brochures (pdf/).
 * Do NOT add prices, areas or landmarks that are not in those sources.
 */
module.exports = {
  SITE: 'https://www.rsoukh.com',
  BRAND: 'رسوخ العمرانية',
  BRAND_EN: 'RSOUKH Real Estate',
  PHONE: '920035338',
  PHONE_INTL: '+966920035338',
  EMAIL: 'info@rosohk.com',
  WHATSAPP: '966920035338',
  GBP_URL: 'https://maps.app.goo.gl/hL41ZK9FU5DQ7nVm8',
  HQ_GEO: { lat: 21.5976166, lng: 39.1214385 },
  SOCIAL: [
    'https://www.facebook.com/rsoukh.rs/',
    'https://www.instagram.com/rsoukh_rs/',
    'https://x.com/RSOUKH_RS',
    'https://www.tiktok.com/@rsoukh_rs',
    'https://www.snapchat.com/@rsoukh_rs',
    'https://www.youtube.com/@%D8%B1%D8%B3%D9%88%D8%AE%D9%85%D8%B7%D9%88%D8%B1%D9%88%D9%86%D8%B9%D9%85%D8%B1%D8%A7%D9%86%D9%8A%D9%88%D9%86'
  ],
  LASTMOD: '2026-12-13',

  // Projects with no brochure source: their street / specs in projects-data.js are unverified, so not repeated in static SEO text.
  UNVERIFIED: ['elite'],

  // Project ids that live in each district page. Order = display order.
  // landmarksFrom: projects whose "nearby landmarks" were checked against their brochure.
  DISTRICTS: [
    {
      slug: 'darb-al-haramain',
      name: 'مخطط درب الحرمين',
      inName: 'في مخطط درب الحرمين',
      kwPrefix: 'مخطط درب الحرمين',
      primary: 'apartments',
      roofPage: true,
      projects: ['riwaq', 'residence', '235'],
      landmarksFrom: ['235', 'riwaq', 'residence'],
      near: ['al-zahra', 'al-sharafiyah'],
      intro: [
        'مخطط درب الحرمين مخطط سكني في حي الفيحاء بجدة، وتطوّر فيه رسوخ العمرانية ثلاثة مشاريع: مجمع رِواق، ومجتمع رسوخ ريزيدنس، ومشروع رسوخ 235.',
        'تتنوع الوحدات هنا أكثر من أي حي آخر في مشاريعنا: شقق من غرفتين حتى سبع غرف، وملاحق علوية بأسطح خاصة تصل مساحتها الإجمالية إلى أكثر من 400 م²، مع مرافق مشتركة في رِواق وريزيدنس مثل النادي الرياضي واللاونج ومنطقة ألعاب الأطفال واللاند سكيب.',
        'ومن مميزات الموقع قربه من محطة قطار الحرمين وجامعة الملك عبدالعزيز والسلام مول والأندلس مول وطريق السبعين، بحسب بروشورات المشاريع.'
      ]
    },
    {
      slug: 'al-zahra',
      name: 'حي الزهراء',
      inName: 'في حي الزهراء',
      kwPrefix: 'بحي الزهراء',
      primary: 'apartments',
      roofPage: true,
      projects: ['247', '248', '261'],
      landmarksFrom: ['247', '248'],
      near: ['al-hamra', 'mushrifa', 'al-rawdah'],
      intro: [
        'في حي الزهراء شمال جدة ثلاثة مشاريع من رسوخ العمرانية: رسوخ 247 ورسوخ 248 ورسوخ 261.',
        'الطابع الغالب على وحدات الزهراء هو الشقق العائلية بثلاث وأربع غرف بمساحات بين 138 و159 م² تقريباً، مع ملاحق علوية فسيحة بأسطح خاصة، بعضها بغرفة خادمة أو غرفة سائق.',
        'ويتميز موقع مشاريعنا في الزهراء بقربه من طريق الأمير سلطان ويووك جدة وسوق الشاطئ وطريق الملك عبدالعزيز، وعلى بعد دقائق من الواجهة البحرية.'
      ]
    },
    {
      slug: 'al-sharafiyah',
      name: 'حي الشرفية',
      inName: 'في حي الشرفية',
      kwPrefix: 'بحي الشرفية',
      primary: 'apartments',
      roofPage: true,
      projects: ['257', 'darwazah262'],
      landmarksFrom: ['257'],
      near: ['mushrifa', 'darb-al-haramain'],
      intro: [
        'حي الشرفية من الأحياء السكنية في قلب جدة، وتطوّر فيه رسوخ العمرانية مشروعين: رسوخ تاور 257، ومجمع دروازة 262.',
        'رسوخ تاور 257 مكوّن من مبنيين على ثلاثة شوارع بالقرب من جامع الملك سعود، أما دروازة 262 فمجمع من أربعة مباني بمرافق مشتركة (لاند سكيب، منطقة ألعاب، نادٍ رياضي للرجال وآخر للنساء) ومنظومة منزل ذكي تشمل التحكم الصوتي عبر Alexa.',
        'وتتوفر في المشروعين شقق من غرفتين حتى خمس غرف، وملاحق علوية بمدخلين وأسطح خاصة وسكاي لايت.'
      ]
    },
    {
      slug: 'al-hamra',
      name: 'حي الحمراء',
      inName: 'في حي الحمراء',
      kwPrefix: 'بحي الحمراء',
      primary: 'apartments',
      roofPage: false,
      projects: ['269', 'elite'],
      landmarksFrom: ['269'],
      near: ['al-zahra', 'al-rawdah'],
      intro: [
        'في حي الحمراء بجدة يطوّر رسوخ العمرانية مشروعين: رسوخ 269 ورسوخ إيليت.',
        'رسوخ 269 مشروع بعمارة واحدة فقط صُمم لخصوصية أكبر، ويضم شقق من غرفة واحدة حتى ثلاث غرف وملحقاً علوياً بسطح خاص، على بعد 8 دقائق من الواجهة البحرية. كما يضم الحي مشروع رسوخ إيليت.'
      ]
    },
    {
      slug: 'mushrifa',
      name: 'حي مشرفة',
      inName: 'في حي مشرفة',
      kwPrefix: 'بحي مشرفة',
      primary: 'roof',
      roofPage: false,
      projects: ['258', '251'],
      landmarksFrom: [],
      near: ['al-zahra', 'al-sharafiyah'],
      intro: [
        'في حي مشرفة بجدة تطوّر رسوخ العمرانية مشروعين: رسوخ 258 ورسوخ 251.',
        'في المشروعين ملاحق علوية بأسطح خاصة إلى جانب شقق عملية من غرفة واحدة حتى ثلاث غرف، وأسعار النماذج منشورة في بروشورات المشروعين.'
      ]
    },
    {
      slug: 'al-rawdah',
      name: 'حي الروضة',
      inName: 'في حي الروضة',
      kwPrefix: 'بحي الروضة',
      primary: 'roof',
      roofPage: false,
      projects: ['259'],
      landmarksFrom: ['259'],
      near: ['al-zahra', 'al-hamra'],
      intro: [
        'في حي الروضة بجدة مشروع رسوخ 259: عمارة سكنية بواجهة زجاجية وإضاءة معمارية.',
        'يضم المشروع ملحقين علويين بسطح خاص، وشقتين واسعتين في الدور المتكرر بمساحة 169 م² بمدخلين مستقلين، وموقعه قريب من طريق الأمير سلطان وطريق الملك عبدالعزيز وسوق الشاطئ.'
      ]
    }
  ],

  // Existing hand-written pages: SEO head block managed by the build script.
  PAGES: [
    { file: 'index.html', url: '/', title: 'رسوخ العمرانية | شقق وملاحق تمليك للبيع في جدة', desc: 'رسوخ العمرانية مطوّر عقاري في جدة: شقق تمليك وملاحق علوية بسطح خاص في الحمراء والشرفية والزهراء ومشرفة والروضة ومخطط درب الحرمين، بمخططات وصور حقيقية.', image: 'img/projects/card-riwaq.webp', home: true },
    { file: 'about/index.html', url: '/about/', title: 'من نحن | رسوخ العمرانية – تطوير عقاري في جدة', desc: 'رسوخ العمرانية إحدى شركات رسوخ القابضة، تقدم حلولاً عقارية شاملة في جدة: التطوير والبيع والاستثمار وإدارة العقارات. تعرف على رؤيتنا ورسالتنا وقيمنا.', image: 'img/projects/card-residence.webp' },
    { file: 'services/index.html', url: '/services/', title: 'خدماتنا العقارية | رسوخ العمرانية', desc: 'خدمات رسوخ العمرانية في جدة: التطوير العقاري، إدارة المشاريع والإشراف الهندسي، التسويق والمبيعات، التصميم المعماري، وإدارة الأصول وتشغيل المرافق.', image: 'img/projects/card-257.webp' },
    { file: 'service-development/index.html', url: '/service-development/', title: 'التطوير العقاري والاستثمار | رسوخ العمرانية', desc: 'خدمة التطوير العقاري والاستثمار من رسوخ العمرانية في جدة: دراسة الفرص، تطوير المجمعات السكنية، والإشراف حتى التسليم.', image: 'img/projects/card-riwaq.webp' },
    { file: 'service-project-management/index.html', url: '/service-project-management/', title: 'إدارة المشاريع والإشراف الهندسي | رسوخ العمرانية', desc: 'إدارة المشاريع والإشراف الهندسي من رسوخ العمرانية في جدة: تخطيط، رقابة جودة، وإدارة جداول التنفيذ.', image: 'img/projects/card-257.webp' },
    { file: 'service-sales-marketing/index.html', url: '/service-sales-marketing/', title: 'التسويق والمبيعات العقارية | رسوخ العمرانية', desc: 'خدمات التسويق والمبيعات العقارية من رسوخ العمرانية في جدة للمشاريع السكنية.', image: 'img/projects/card-247.webp' },
    { file: 'service-architectural-design/index.html', url: '/service-architectural-design/', title: 'التصميم المعماري والديكور الداخلي | رسوخ العمرانية', desc: 'خدمات التصميم المعماري والديكور الداخلي من رسوخ العمرانية في جدة.', image: 'img/projects/card-248.webp' },
    { file: 'service-facility-management/index.html', url: '/service-facility-management/', title: 'إدارة الأصول وتشغيل المرافق | رسوخ العمرانية', desc: 'إدارة الأصول وتشغيل المرافق واتحاد الملاك من رسوخ العمرانية في جدة.', image: 'img/projects/card-258.webp' },
    { file: 'contact/index.html', url: '/contact/', title: 'تواصل معنا | رسوخ العمرانية – جدة', desc: 'تواصل مع رسوخ العمرانية في جدة عبر الهاتف 920035338 أو واتساب أو البريد، أو زر مقرنا الرئيسي. احجز معاينة لأي من مشاريعنا.', image: 'img/projects/card-riwaq.webp' },
    { file: 'blog/index.html', url: '/blog/', title: 'أخبار رسوخ | رسوخ العمرانية', desc: 'آخر أخبار رسوخ العمرانية: الشراكات والاتفاقيات، الإنجازات، ومبادرات المسؤولية المجتمعية.', image: 'img/news/cityscape-fund.webp' },
    { file: 'blog/news-mosque-restoration.html', url: '/blog/news-mosque-restoration.html', article: '2026-02-24', image: 'img/news/mosque-restoration.webp' },
    { file: 'blog/news-cityscape-fund.html', url: '/blog/news-cityscape-fund.html', article: '2025-11-20', image: 'img/news/cityscape-fund.webp' },
    { file: 'blog/news-alkhuraiji-agreement.html', url: '/blog/news-alkhuraiji-agreement.html', article: '2025-09-01', image: 'img/news/alkhuraiji-agreement.webp' },
    { file: 'blog/news-first-grade-classification.html', url: '/blog/news-first-grade-classification.html', article: '2025-04-07', image: 'img/news/first-grade-classification.webp' },
    { file: 'blog/news-future-stars-2024.html', url: '/blog/news-future-stars-2024.html', article: '2024-12-31', image: 'img/news/future-stars-1.webp' },
    // Duplicate template page: keep out of the index, point to the real page.
    { file: 'service-single/index.html', url: '/service-development/', noindex: true, title: 'التطوير العقاري والاستثمار | رسوخ العمرانية' }
  ]
};
