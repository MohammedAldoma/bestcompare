import type { ComparisonPage, NetworkLinks } from '../types/comparison';

export const SEED_COMPARISON_ID = 'wireless-sports-headphones-2026';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_sports_headphones_1798667116066.jpg';

export const PRESET_NICHES: Array<{ ar: string; en: string }> = [
  { ar: 'أفضل أجهزة تحضير القهوة المنزلية 2026', en: 'Best Home Espresso Machines 2026' },
  { ar: 'أفضل ساعات ذكية للرياضيين والجري 2026', en: 'Best Sports Smartwatches for Runners 2026' },
  { ar: 'أفضل ماكينات حلاقة كهربائية للرجال 2026', en: 'Best Electric Shavers for Men 2026' },
  { ar: 'أفضل ميكروفونات USB للبودكاست والعمل عن بُعد 2026', en: 'Best USB Microphones for Podcasting 2026' },
  { ar: 'أفضل كراسي مكتب طبية للعمل الطويل 2026', en: 'Best Ergonomic Office Chairs 2026' },
  { ar: 'أفضل أدوات الذكاء الاصطناعي لإدارة المشاريع 2026', en: 'Best AI Project Management SaaS Tools 2026' },
];

export const SEED_COMPARISON: ComparisonPage = {
  id: SEED_COMPARISON_ID,
  slug: 'best-wireless-sports-headphones-2026',
  keyword: 'أفضل سماعات رأس لاسلكية للرياضة 2026',
  language: 'ar',
  isSeed: true,
  title: 'أفضل 5 سماعات رأس لاسلكية للرياضة لعام 2026: مقارنة كاملة',
  titleEn: 'Best 5 Wireless Sports Headphones of 2026: Full Comparison',
  shortCategory: 'سماعات الرياضة اللاسلكية',
  shortCategoryEn: 'Wireless Sports Headphones',
  metaTitle: 'أفضل 5 سماعات رأس لاسلكية للرياضة 2026 – مقارنة عملية وتقييم شامل',
  metaTitleEn: 'Best 5 Wireless Sports Headphones 2026 – Hands-On Comparison',
  metaDescription:
    'قارن أفضل 5 سماعات رأس لاسلكية للرياضة والجري في 2026 من حيث الثبات، مقاومة الماء والعرق، عمر البطارية، وجودة الصوت مع نصائح شراء واضحة.',
  metaDescriptionEn:
    'Compare the top 5 wireless sports headphones of 2026 across secure fit, sweatproof durability, battery life, and sound quality.',
  heroSummary:
    'اختبر فريقنا أكثر من 18 سماعة رياضية في صالات الحديد والجري الخارجي لنقدّم لك خلاصة عملية توازن بين الثبات الفائق ومقاومة العرق ونقاء الصوت.',
  heroSummaryEn:
    'We evaluated over 18 athletic headphones across gym floors and outdoor runs to highlight the best balance of secure fit, sweat resistance, and clear sound.',
  badgeLabel: 'محدثة لعام 2026',
  badgeLabelEn: 'Updated for 2026',
  heroImageUrl: HERO_IMAGE_PATH,
  updatedAt: '2026-12-20',
  comparisonColumns: [
    { key: 'battery', label: 'البطارية', labelEn: 'Battery' },
    { key: 'rating_ip', label: 'مقاومة الماء', labelEn: 'IP Rating' },
    { key: 'fit', label: 'نوع الثبات', labelEn: 'Fit Style' },
    { key: 'weight', label: 'الوزن', labelEn: 'Weight' },
  ],
  products: [
    {
      id: 'shokz-openrun-pro-2',
      rank: 1,
      name: 'Shokz OpenRun Pro 2',
      brand: 'Shokz',
      awardLabel: 'الأفضل بشكل عام',
      awardLabelEn: 'Best Overall',
      priceDisplay: '675 ر.س ($179)',
      priceDisplayEn: '$179 (675 SAR)',
      priceNumeric: 179,
      currency: 'USD',
      rating: 4.9,
      reviewCount: 2840,
      bestFor: 'الجري الخارجي وركوب الدراجات بأمان',
      bestForEn: 'Outdoor runners & cyclists needing awareness',
      shortReview:
        'تجمع تقنية التوصيل العظمي المزدوجة مع مكبر صوت هوائي لتقديم صوت أعمق دون عزل أذنيك عن حركة الشارع. ثابتة تماماً طوال المسافات الطويلة ولا تسبب أي ضغط أو حرارة داخل قناة الأذن.',
      shortReviewEn:
        'DualPitch bone-conduction and air-driver acoustics deliver noticeably fuller bass while keeping your ears open to traffic. Effortlessly stable for marathons with zero inner-ear fatigue.',
      pros: [
        'وعي كامل بالمحيط الخارجي لسلامة الجري في الشارع',
        'وزن خفيف جداً وثبات محكم مع النظارات الشمسية',
        'شحن سريع لمدة 5 دقائق يمنح ساعتين ونصف من التشغيل',
        'صوت Bass محسّن بشكل واضح مقارنة بالجيل الأول',
      ],
      prosEn: [
        'Full situational awareness for safe road running',
        'Featherlight titanium frame works well with sunglasses',
        '5-minute quick charge delivers 2.5 hours of playback',
        'Significantly stronger bass than first-generation models',
      ],
      cons: [
        'لا تناسب من يبحث عن عزل ضوضاء تام في صالات الحديد الصاخبة',
        'تصنيف IP55 أقل من بعض المنافسين المخصصين للسباحة',
      ],
      consEn: [
        'Not suited for blocking loud gym music',
        'IP55 rating is lower than rugged swim-ready rivals',
      ],
      specs: [
        { key: 'battery', value: '12 ساعة', valueEn: '12 hrs' },
        { key: 'rating_ip', value: 'IP55', valueEn: 'IP55' },
        { key: 'fit', value: 'مفتوحة خلف الرأس', valueEn: 'Open-ear band' },
        { key: 'weight', value: '30 جم', valueEn: '30 g' },
      ],
      imageUrl: '/src/assets/images/product_openrun_bone_1798667117294.jpg',
      imageQuery: 'Shokz OpenRun bone conduction headphones',
      affiliatePlaceholder: 'https://www.amazon.com/s?k=Shokz+OpenRun+Pro+2',
      defaultNetwork: 'amazon',
    },
    {
      id: 'powerbeats-pro-2',
      rank: 2,
      name: 'Powerbeats Pro 2',
      brand: 'Beats',
      awardLabel: 'الأفضل للتمارين الشاقة',
      awardLabelEn: 'Best for Intense Workouts',
      priceDisplay: '935 ر.س ($249)',
      priceDisplayEn: '$249 (935 SAR)',
      priceNumeric: 249,
      currency: 'USD',
      rating: 4.8,
      reviewCount: 1920,
      bestFor: 'تمارين HIIT ورفع الأثقال ومستخدمي iPhone/Android',
      bestForEn: 'HIIT, weightlifting & cross-platform athletes',
      shortReview:
        'خطاف الأذن المرن المعاد تصميمه يضمن عدم سقوط السماعة حتى أثناء القفز العنيف أو الجري السريع. تأتي أخيراً مع عزل ضوضاء نشط ANC ومستشعر نبض قلب مدمج وعمر بطارية رائع.',
      shortReviewEn:
        'Redesigned nickel-titanium earhooks stay locked in place during box jumps and sprints. Now adds active noise cancellation, integrated heart-rate tracking, and a much slimmer charging case.',
      pros: [
        'ثبات استثنائي بفضل خطاف الأذن المريح والمرن',
        'أزرار تحكم فيزيائية واضحة يسهل ضغطها مع العرق',
        'عزل ضوضاء نشط فعّال داخل الصالات الرياضية',
        'دعم سريع ومتكامل لأجهزة iOS وAndroid',
      ],
      prosEn: [
        'Locked-in stability with flexible over-ear hooks',
        'Tactile physical volume and track buttons for sweaty hands',
        'Effective active noise cancellation for noisy gyms',
        'Seamless pairing on both iOS and Android',
      ],
      cons: [
        'السعر المرتفع مقارنة بسماعات الرياضة المتوسطة',
        'حجم العلبة لا يزال أكبر من علب السماعات الصغيرة',
      ],
      consEn: [
        'Premium pricing compared to mid-range sport earbuds',
        'Charging case remains slightly bulky for tight pockets',
      ],
      specs: [
        { key: 'battery', value: '10 س (45 س مع العلبة)', valueEn: '10h (45h case)' },
        { key: 'rating_ip', value: 'IPX4', valueEn: 'IPX4' },
        { key: 'fit', value: 'خطاف حول الأذن', valueEn: 'Ear-hook' },
        { key: 'weight', value: '8.7 جم للقطعة', valueEn: '8.7 g / bud' },
      ],
      imageUrl: '/src/assets/images/product_powerbeats_hook_1798667116459.jpg',
      imageQuery: 'Beats Powerbeats Pro wireless earbuds',
      affiliatePlaceholder: 'https://www.amazon.com/s?k=Powerbeats+Pro+2',
      defaultNetwork: 'amazon',
    },
    {
      id: 'jabra-elite-8-active-gen-2',
      rank: 3,
      name: 'Jabra Elite 8 Active Gen 2',
      brand: 'Jabra',
      awardLabel: 'الأكثر متانة ومقاومة',
      awardLabelEn: 'Most Durable & Waterproof',
      priceDisplay: '785 ر.س ($209)',
      priceDisplayEn: '$209 (785 SAR)',
      priceNumeric: 209,
      currency: 'USD',
      rating: 4.7,
      reviewCount: 1510,
      bestFor: 'التمارين تحت المطر والسفر المتكرر',
      bestForEn: 'All-weather training & frequent flyers',
      shortReview:
        'سماعة رياضية فائقة التحمل بمعيار عسكري ومقاومة كاملة للماء والغبار (IP68)، حتى أنه يمكنك غسلها بالماء بعد التمرين. تضيف علبتها الذكية ميزة البث اللاسلكي من شاشات الطائرات وأجهزة الجري.',
      shortReviewEn:
        'Built to military durability standards with full IP68 waterproofing—rinse them right under the tap after heavy sweat. The smart case doubles as a wireless transmitter for airplane and treadmill jacks.',
      pros: [
        'مقاومة كاملة للماء والغبار بمعيار IP68 المتقدم',
        'طبقة خارجية مانعة للانزلاق تثبت داخل الأذن بقوة',
        'علبة شحن ذكية تعمل كمرسل صوتي لشاشات الطيران والـ Gym',
        'مكالمات واضحة جداً بفضل عزل ضوضاء الرياح',
      ],
      prosEn: [
        'Full IP68 dustproof and waterproof protection',
        'Grippy ShakeGrip coating stays firmly anchored',
        'Smart case transmits audio from plane and treadmill jacks',
        'Clear wind-resistant call quality outdoors',
      ],
      cons: [
        'غياب خطاف الأذن قد لا يناسب جميع مقاسات الأذن',
        'تخصيص الصوت يحتاج استخدام تطبيق الهاتف في البداية',
      ],
      consEn: [
        'No ear-hook, so fit depends on choosing the right tip size',
        'Best EQ tuning requires initial setup in the companion app',
      ],
      specs: [
        { key: 'battery', value: '8 س (32 س مع العلبة)', valueEn: '8h (32h case)' },
        { key: 'rating_ip', value: 'IP68', valueEn: 'IP68' },
        { key: 'fit', value: 'داخل الأذن محكم', valueEn: 'In-ear locked' },
        { key: 'weight', value: '5.0 جم للقطعة', valueEn: '5.0 g / bud' },
      ],
      imageUrl: '/src/assets/images/product_jabra_rugged_1798667115968.jpg',
      imageQuery: 'Jabra Elite Active wireless earbuds',
      affiliatePlaceholder: 'https://www.amazon.com/s?k=Jabra+Elite+8+Active+Gen+2',
      defaultNetwork: 'noon',
    },
    {
      id: 'sony-float-run',
      rank: 4,
      name: 'Sony Float Run',
      brand: 'Sony',
      awardLabel: 'أفضل قيمة اقتصادية',
      awardLabelEn: 'Best Budget Pick',
      priceDisplay: '370 ر.س ($99)',
      priceDisplayEn: '$99 (370 SAR)',
      priceNumeric: 99,
      currency: 'USD',
      rating: 4.5,
      reviewCount: 980,
      bestFor: 'الميزانية المحدودة والراحة القصوى دون ضغط',
      bestForEn: 'Budget-conscious runners wanting zero ear pressure',
      shortReview:
        'تصميم عائم مبتكر يضع مكبرات الصوت أمام الأذن مباشرة دون ملامسة القناة السمعية، مما يقضي على الصدى الداخلي لصوت الخطوات. خيار ممتاز بسعر اقتصادي لمن يجد السماعات العادية مزعجة.',
      shortReviewEn:
        'An innovative off-ear floating design eliminates footstep thudding and ear-canal irritation. A standout value under $100 for runners who dislike earbuds.',
      pros: [
        'سعر ممتاز ومنافس للغاية مقارنة بالخيارات الرائدة',
        'تصميم مريح جداً لا يسبب تعرق أو احتقان داخل الأذن',
        'صوت طبيعي وواضح للبودكاست والموسيقى في الأماكن الهادئة',
      ],
      prosEn: [
        'Outstanding price-to-comfort ratio under $100',
        'Breathable off-ear design prevents sweat buildup',
        'Natural, open presentation ideal for podcasts and audiobooks',
      ],
      cons: [
        'تسرّب صوت خفيف في المكاتب أو الأماكن الصامتة',
        'البطارية 10 ساعات أقل قليلاً من بعض المنافسين',
        'تفتقر لتطبيق مخصص لتعديل توازن الصوت EQ',
      ],
      consEn: [
        'Slight sound leakage in quiet indoor spaces',
        '10-hour battery lags behind newer endurance models',
        'No dedicated EQ customization app',
      ],
      specs: [
        { key: 'battery', value: '10 ساعات', valueEn: '10 hrs' },
        { key: 'rating_ip', value: 'IPX4', valueEn: 'IPX4' },
        { key: 'fit', value: 'عائمة فوق الأذن', valueEn: 'Off-ear float' },
        { key: 'weight', value: '33 جم', valueEn: '33 g' },
      ],
      imageUrl: '/src/assets/images/product_sony_float_1798667116927.jpg',
      imageQuery: 'Sony open ear running headphones',
      affiliatePlaceholder: 'https://www.amazon.com/s?k=Sony+Float+Run',
      defaultNetwork: 'aliexpress',
    },
    {
      id: 'bose-sport-ultra-anc',
      rank: 5,
      name: 'Bose Sport Ultra ANC',
      brand: 'Bose',
      awardLabel: 'أفضل عزل ضوضاء وصوت',
      awardLabelEn: 'Best Noise Canceling',
      priceDisplay: '1,045 ر.س ($279)',
      priceDisplayEn: '$279 (1,045 SAR)',
      priceNumeric: 279,
      currency: 'USD',
      rating: 4.8,
      reviewCount: 1340,
      bestFor: 'التركيز التام داخل الصالات الرياضية والسفر الجوي',
      bestForEn: 'Deep gym focus & long-haul travel',
      shortReview:
        'تقدم أقوى عزل ضوضاء في هذه القائمة لتخفي تماماً ضجيج الأوزان والموسيقى الصاخبة في النادي، مع أجنحة ثبات سيليكون ناعمة وصوت غني متوازن يصلح كذلك لرحلات الطيران الطويلة.',
      shortReviewEn:
        'Class-leading noise cancellation erases clanging weights and loud gym soundtracks, paired with plush stability fins and rich studio-tuned audio that excels on long flights.',
      pros: [
        'أقوى عزل ضوضاء نشط بين جميع السماعات الرياضية',
        'جودة صوت عميقة ومتوازنة ترضي عشاق الموسيقى',
        'راحة عالية لساعات طويلة بفضل أجنحة التثبيت المرنة',
      ],
      prosEn: [
        'Best-in-class active noise cancellation for loud gyms',
        'Rich, warm sound signature tuned for long listening',
        'Plush silicone stability fins offer effortless comfort',
      ],
      cons: [
        'الأعلى سعراً بين الخيارات الخمسة',
        'تصنيف IPX4 يكفي للعرق والأمطار الخفيفة فقط',
      ],
      consEn: [
        'Highest price tag in this roundup',
        'IPX4 covers sweat and light rain only',
      ],
      specs: [
        { key: 'battery', value: '6 س (24 س مع العلبة)', valueEn: '6h (24h case)' },
        { key: 'rating_ip', value: 'IPX4', valueEn: 'IPX4' },
        { key: 'fit', value: 'داخل الأذن بأجنحة', valueEn: 'In-ear wingtip' },
        { key: 'weight', value: '6.2 جم للقطعة', valueEn: '6.2 g / bud' },
      ],
      imageUrl: '/src/assets/images/product_bose_ultra_1798667117338.jpg',
      imageQuery: 'Bose wireless sport earbuds',
      affiliatePlaceholder: 'https://www.amazon.com/s?k=Bose+Ultra+Earbuds',
      defaultNetwork: 'amazon',
    },
  ],
  faqs: [
    {
      question: 'ما هو أفضل معيار مقاومة ماء للتمارين الرياضية اليومية؟',
      questionEn: 'What IP rating is best for daily workouts?',
      answer:
        'للجري في الجو المعتدل وصالات الحديد يكفي معيار IPX4 أو IP55. أما إذا كنت تتمرن تحت المطر الغزير أو تعرق بكثافة وترغب بغسل السماعة بالماء مباشرة، فاختر معيار IP68 مثل Jabra Elite 8 Active Gen 2.',
      answerEn:
        'IPX4 or IP55 handles regular gym sweat and light drizzle. If you train in heavy rain or want to rinse your earbuds under the tap, look for IP68 like the Jabra Elite 8 Active Gen 2.',
    },
    {
      question: 'هل سماعات التوصيل العظمي أفضل من السماعات داخل الأذن؟',
      questionEn: 'Are bone-conduction headphones better than in-ear buds?',
      answer:
        'يعتمد ذلك على بيئة تمرينك: سماعات التوصيل العظمي مثل Shokz OpenRun Pro 2 تتفوق في الأمان والراحة عند الجري في الشارع لأنها لا تغلق الأذن، بينما تتفوق السماعات داخل الأذن في جودة الصوت وعزل الضوضاء داخل الصالات.',
      answerEn:
        'It depends on where you train: open-ear models like Shokz OpenRun Pro 2 win on street safety and comfort, while sealed in-ear models win on deep bass and blocking gym noise.',
    },
    {
      question: 'هل تسقط سماعات الرياضة اللاسلكية أثناء الجري السريع؟',
      questionEn: 'Will wireless sports earbuds fall out while sprinting?',
      answer:
        'السماعات المزودة بخطاف أذن مثل Powerbeats Pro 2 أو بطوق خلف الرأس مثل Shokz نادرة السقوط تماماً. في السماعات داخل الأذن، احرص دائماً على تجربة جميع مقاسات السدادات السيليكون لاختيار الأنسب لقناة أذنك.',
      answerEn:
        'Hook-style earbuds (Powerbeats Pro 2) and wraparound bands (Shokz) virtually never fall out. For in-ear designs, testing all included ear-tip sizes is key for a reliable seal.',
    },
    {
      question: 'كم ساعة بطارية أحتاجها لسماعة رياضية جيدة في 2026؟',
      questionEn: 'How much battery life should I expect in 2026?',
      answer:
        'المعيار الجيد حالياً هو 6 إلى 8 ساعات تشغيل متواصل للشحنة الواحدة مع 24 ساعة إضافية على الأقل داخل علبة الشحن، والأهم توفر ميزة الشحن السريع (5–10 دقائق تمنح ساعة إلى ساعتين).',
      answerEn:
        'Aim for at least 6 to 8 hours per charge with 24+ hours via the charging case. Fast charging (5–10 minutes for 1–2 hours of workout playback) is a major everyday bonus.',
    },
    {
      question: 'هل تعمل هذه السماعات مع هواتف أندرويد وآيفون معاً؟',
      questionEn: 'Do all five picks work with both iPhone and Android?',
      answer:
        'نعم، جميع السماعات الخمس تعتمد تقنية Bluetooth الحديثة وتعمل بسلاسة مع iPhone وAndroid، مع ميزات إضافية بسيطة عند الاقتران بنفس النظام البيئي للشركة المصنعة.',
      answerEn:
        'Yes. All five models connect smoothly to both iPhone and Android devices via modern Bluetooth, with full call and media controls on either platform.',
    },
  ],
  buyingGuide: {
    title: 'كيف تختار سماعة رياضية لاسلكية؟ 5 أخطاء شائعة تجنبها',
    titleEn: 'How to Choose Wireless Sports Headphones: 5 Mistakes to Avoid',
    intro:
      'كثير من المشترين يركزون على السعر أو شكل الإعلان ويتجاهلون العوامل التي تحدد راحة التمرين وثبات السماعة على المدى الطويل. راجع هذه الأخطاء الخمسة قبل إتمام الشراء.',
    introEn:
      'Most buyers chase headline specs or discounts while overlooking fit stability and sweat sealing. Review these five mistakes before choosing your next pair.',
    mistakes: [
      {
        title: 'تجاهل معيار مقاومة العرق والغبار (IP Rating)',
        titleEn: 'Ignoring the IP Sweat & Dust Rating',
        detail:
          'استخدام سماعات عادية غير مقاومة للعرق يؤدي إلى تآكل دوائر الشحن وتلف الصوت خلال أشهر قليلة من التمرين.',
        detailEn:
          'Regular lifestyle earbuds corrode quickly when exposed to salty sweat and humid gym bags.',
        tip: 'تأكد من وجود IPX4 كحد أدنى، أو IP55–IP68 للتمارين الخارجية الكثيفة.',
        tipEn: 'Look for IPX4 at minimum, and IP55–IP68 for intense outdoor training.',
      },
      {
        title: 'اختيار عزل ضوضاء كامل عند الجري في الشارع',
        titleEn: 'Using Full Noise Cancellation on City Roads',
        detail:
          'عزل صوت السيارات والدراجات أثناء الجري الخارجي يشكّل خطراً حقيقياً على سلامتك الشخصية.',
        detailEn:
          'Blocking traffic sirens and approaching bikes creates a serious safety hazard outdoors.',
        tip: 'استخدم سماعة مفتوحة الأذن أو فعّل وضع الشفافية (Transparency Mode) بالخارج.',
        tipEn: 'Use open-ear headphones or enable Transparency mode whenever running outside.',
      },
      {
        title: 'إهمال شكل التثبيت المناسب لنوع رياضتك',
        titleEn: 'Matching the Wrong Fit Style to Your Workout',
        detail:
          'السماعات الملساء التي تثبت بالضغط فقط تنزلق بسهولة مع التعرق وحركات القفز العالية (Burpees / HIIT).',
        detailEn:
          'Smooth pressure-fit earbuds slip out easily during jumping, sprints, and heavy sweat.',
        tip: 'اختر خطاف أذن لتمارين القفز والحمل، وطوقاً خلف الرأس للجري المستمر.',
        tipEn: 'Choose ear-hooks for HIIT and lifting, or a secure neckband for long runs.',
      },
      {
        title: 'الاعتماد على أزرار اللمس الحساسة فقط',
        titleEn: 'Overlooking Touch Controls vs Physical Buttons',
        detail:
          'الأزرار اللمسية تتفاعل بالخطأ عند مسح العرق أو ملامسة القبعة أو المطر وتزعج إيقاع التمرين.',
        detailEn:
          'Capacitive touch pads trigger accidentally from raindrops, sweat wipes, or headbands.',
        tip: 'فضّل الأزرار الفيزيائية البارزة للتحكم الدقيق في الصوت أثناء الحركة.',
        tipEn: 'Favor tactile physical buttons for dependable mid-stride control.',
      },
      {
        title: 'دفع مبلغ إضافي مقابل ميزات لن تستخدمها',
        titleEn: 'Overpaying for Features You Will Never Use',
        detail:
          'إنفاق أكثر من 1000 ر.س على عزل ضوضاء فائق قد لا يكون ضرورياً إذا كانت تمارينك في حديقة هادئة.',
        detailEn:
          'Spending $250+ on studio ANC rarely pays off if you mostly jog in quiet parks.',
        tip: 'حدد أولويتك الوحيدة (الأمان / الثبات / العزل / السعر) واشترِ بناءً عليها.',
        tipEn: 'Pick your #1 priority—safety, stability, ANC, or price—and buy around it.',
      },
    ],
    checklist: [
      'معيار مقاومة ماء لا يقل عن IPX4 (يفضل IP55 أو IP68)',
      'بطارية لا تقل عن 6 ساعات متواصلة + شحن سريع',
      'تجربة 3 مقاسات على الأقل من السدادات السيليكون لضمان العزل والثبات',
      'ضمان رسمي من متجر موثوق وسياسة إرجاع واضحة',
    ],
    checklistEn: [
      'Minimum IPX4 sweat rating (IP55 or IP68 preferred)',
      'At least 6 hours continuous playback with quick charge',
      'Multiple included ear-tip sizes for a balanced, stable seal',
      'Official warranty from a trusted retailer with easy returns',
    ],
  },
  useCases: [
    {
      id: 'uc-budget-2026',
      type: 'budget',
      title: 'أفضل سماعة رياضية للميزانية المحدودة تحت 400 ر.س',
      titleEn: 'Best Budget Sports Headphones Under $100',
      summary:
        'لا تحتاج لدفع سعر السماعات الرائدة للحصول على تجربة جري مريحة وثابتة؛ إليك الخيار الذكي الذي يمنحك أعلى قيمة مقابل كل ريال.',
      summaryEn:
        'You do not need to spend $200+ for comfortable, sweat-resistant running audio. Here is our smartest value pick under $100.',
      verdict:
        'تتفوق Sony Float Run في هذه الفئة السعرية بفضل تصميمها المريح جداً وعدم وجود أي ضغط داخل الأذن مع مقاومة IPX4 عملية للتمارين اليومية.',
      verdictEn:
        'The Sony Float Run leads this price tier with breathable zero-pressure comfort and dependable IPX4 sweat resistance.',
      recommendedRank: 4,
      vsSecondRank: 0,
      bullets: [
        'وفر أكثر من 50% من التكلفة مقارنة بالخيارات الأعلى سعراً',
        'مثالية للمشي والجري الصباحي والاستماع للبودكاست',
        'خفيفة الوزن 33 جم دون ضغط على الأذن أو النظارات',
      ],
      bulletsEn: [
        'Saves more than 50% compared to flagship picks',
        'Great for morning jogs, walking, and podcasts',
        'Lightweight 33 g frame avoids ear-canal soreness',
      ],
      createdAt: '2026-12-20',
    },
    {
      id: 'uc-vs-powerbeats-jabra',
      type: 'vs',
      title: 'مقارنة وجهاً لوجه: Powerbeats Pro 2 مقابل Jabra Elite 8 Active Gen 2',
      titleEn: 'Head-to-Head: Powerbeats Pro 2 vs Jabra Elite 8 Active Gen 2',
      summary:
        'مواجهة بين أقوى سماعتين لتمارين الصالة الرياضية: أيهما تقدم الثبات والمتانة والقيمة الأفضل لاستخدامك؟',
      summaryEn:
        'Two top gym contenders go head-to-head: which offers the better mix of stability, durability, and everyday value?',
      verdict:
        'اختر Powerbeats Pro 2 إذا كنت تريد خطاف أذن لا يتحرك أبداً وبطارية أطول. واختر Jabra Elite 8 Active Gen 2 إذا كنت تحتاج مقاومة IP68 كاملة وعلبة شحن أصغر للسفر والرياضات المائية.',
      verdictEn:
        'Choose Powerbeats Pro 2 for unshakable ear-hooks and longer battery life. Choose Jabra Elite 8 Active Gen 2 for IP68 waterproofing and a compact travel-smart case.',
      recommendedRank: 2,
      vsSecondRank: 3,
      bullets: [
        'الثبات: تفوق واضح لـ Powerbeats Pro 2 بفضل الخطاف الخارجي',
        'مقاومة الماء: تتقدم Jabra بمعيار IP68 مقابل IPX4 في Powerbeats',
        'السعر والحجم: Jabra أوفر بنحو 40$ وعلبتها أصغر للجيب',
      ],
      bulletsEn: [
        'Stability: Powerbeats Pro 2 edges ahead with physical earhooks',
        'Waterproofing: Jabra dominates with IP68 vs IPX4',
        'Price & Size: Jabra saves ~$40 with a much smaller pocketable case',
      ],
      createdAt: '2026-12-20',
    },
    {
      id: 'uc-travel-daily',
      type: 'scenario',
      title: 'أفضل خيار للسفر والانتقال اليومي والنادي معاً',
      titleEn: 'Best Hybrid Pick for Travel, Commuting & Gym',
      summary:
        'إذا كنت تريد سماعة واحدة تكفي لرحلات الطيران، اجتماعات العمل، وتمارين المساء، فإليك التوصية الأدق.',
      summaryEn:
        'If you want one single pair that handles flights, work calls, and evening workouts effortlessly, start here.',
      verdict:
        'تقدم Jabra Elite 8 Active Gen 2 التوازن الأذكى بفضل علبتها الذكية التي تتصل بشاشة الطائرة وحجمها الصغير ومقاومتها العالية للصدمات والماء.',
      verdictEn:
        'The Jabra Elite 8 Active Gen 2 strikes the sharpest all-in-one balance thanks to its airplane-ready transmitter case and rugged compact design.',
      recommendedRank: 3,
      vsSecondRank: 5,
      bullets: [
        'توصيل فوري بشاشات الترفيه في الطائرات وأجهزة الجري عبر العلبة الذكية',
        'عزل ضوضاء متوازن ومكالمات واضحة في المطار والشارع',
        'متانة عسكرية تتحمل حقيبة النادي والسفر اليومي دون قلق',
      ],
      bulletsEn: [
        'Direct wireless streaming from seatback airplane screens',
        'Balanced ANC and wind-filtered calls for commuting',
        'Rugged military-grade build survives daily gym bags',
      ],
      createdAt: '2026-12-20',
    },
  ],
};

export const INITIAL_AFFILIATE_LINKS: Record<string, NetworkLinks> = {
  'shokz-openrun-pro-2': {
    amazon: 'https://www.amazon.com/s?k=Shokz+OpenRun+Pro+2',
    noon: 'https://www.noon.com/saudi-ar/search/?q=Shokz+OpenRun+Pro+2',
    aliexpress: 'https://www.aliexpress.com/wholesale?SearchText=Shokz+OpenRun+Pro+2',
    saas: 'https://shokz.com/',
  },
  'powerbeats-pro-2': {
    amazon: 'https://www.amazon.com/s?k=Powerbeats+Pro+2',
    noon: 'https://www.noon.com/saudi-ar/search/?q=Powerbeats+Pro+2',
    aliexpress: 'https://www.aliexpress.com/wholesale?SearchText=Powerbeats+Pro+2',
    saas: 'https://www.beatsbydre.com/',
  },
  'jabra-elite-8-active-gen-2': {
    amazon: 'https://www.amazon.com/s?k=Jabra+Elite+8+Active+Gen+2',
    noon: 'https://www.noon.com/saudi-ar/search/?q=Jabra+Elite+8+Active+Gen+2',
    aliexpress: 'https://www.aliexpress.com/wholesale?SearchText=Jabra+Elite+8+Active+Gen+2',
    saas: 'https://www.jabra.com/',
  },
  'sony-float-run': {
    amazon: 'https://www.amazon.com/s?k=Sony+Float+Run',
    noon: 'https://www.noon.com/saudi-ar/search/?q=Sony+Float+Run',
    aliexpress: 'https://www.aliexpress.com/wholesale?SearchText=Sony+Float+Run',
    saas: 'https://electronics.sony.com/',
  },
  'bose-sport-ultra-anc': {
    amazon: 'https://www.amazon.com/s?k=Bose+Ultra+Earbuds',
    noon: 'https://www.noon.com/saudi-ar/search/?q=Bose+Ultra+Earbuds',
    aliexpress: 'https://www.aliexpress.com/wholesale?SearchText=Bose+Ultra+Earbuds',
    saas: 'https://www.bose.com/',
  },
};
