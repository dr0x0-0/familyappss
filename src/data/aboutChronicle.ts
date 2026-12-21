export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ProjectChronicleItem {
  id: string;
  number: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  category: 'daily' | 'games_edu' | 'utilities' | 'ai_family';
  paletteKey:
    | 'wird'
    | 'letters'
    | 'tabeeri'
    | 'family'
    | 'mystories'
    | 'flash'
    | 'motivation'
    | 'darna'
    | 'calculator';
  paragraphsBeforeBullets: LocalizedText[];
  bulletsHeading?: LocalizedText;
  bullets?: LocalizedText[];
  versions?: { name: string; description: LocalizedText }[];
  paragraphsAfterBullets?: LocalizedText[];
}

export interface NamedPrinciple {
  title: LocalizedText;
  description: LocalizedText;
}

export interface TimelineRecord {
  date: LocalizedText;
  event: LocalizedText;
}

export const DEVELOPER_LETTER = {
  kicker: {
    ar: 'رسالة المطور · يناير 2026',
    en: 'Developer Letter · January 2026',
  },
  title: {
    ar: 'رسالة المطور — المؤسس والمدير التنفيذي Mohammed Elsir',
    en: 'Developer Letter — Founder & Executive Director Mohammed Elsir',
  },
  paragraphs: [
    {
      ar: '«في يناير من عام 2026، وضعنا حجر الأساس لمنظومة Family Apps انطلاقاً من قناعة راسخة: البرمجيات الحقيقية ليست واجهات مزدحمة بالإعلانات أو خوارزميات تراقب سلوك الناس، بل هي مساحات رقمية واضحة وهادئة تخدم الإنسان، تحفظ خصوصيته، وتمنحه تجربة استخدام مريحة ومتقنة.»',
      en: '“In January 2026, we laid the foundation of Family Apps with a clear conviction: real software should never be cluttered interfaces or tracking scripts, but clear, tranquil digital spaces that respect user privacy and deliver refined everyday experiences.”',
    },
    {
      ar: 'منذ اليوم الأول، حرصنا على أن يكون لكل تطبيق ومشروع في المنظومة شخصية مستقلة وهوية متكاملة تجمع بين وضوح اللغة العربية وجمال تفاصيلها، وبين جودة البناء التقني وسلاسة التجربة في كل تفصيلة.',
      en: 'From day one, we worked to ensure that every application and project in the ecosystem carries an independent character and cohesive identity uniting clear Arabic craftsmanship with clean software engineering.',
    },
    {
      ar: 'هذا السجل يوثّق خطوات البناء الحقيقية للمنظومة منذ فكرتها الأولى في يناير 2026، مرورًا بمشاريعها المتنوعة، ووصولًا إلى مركزها الرقمي وهويتها المتجددة.',
      en: 'This chronicle documents the real journey of building the ecosystem from its earliest vision in January 2026, across its diverse projects, through the launch of its official digital home and renewed visual identity.',
    },
  ] as LocalizedText[],
  author: 'Mohammed Elsir',
  role: {
    ar: 'المؤسس والمدير التنفيذي لمنظومة Family Apps',
    en: 'Founder & Executive Director of Family Apps',
  },
};

export const CHRONICLE_HERO = {
  brand: 'FAMILY APPS',
  mainTitle: {
    ar: 'السجل التاريخي الرسمي للمنظومة',
    en: 'Official Historical Chronicle of the Ecosystem',
  },
  subtitle: {
    ar: 'من التأسيس إلى بناء كيان رقمي متكامل',
    en: 'From Founding to Building an Integrated Digital Entity',
  },
  period: {
    ar: 'يناير 2026 – ديسمبر 2026',
    en: 'January 2026 – December 2026',
  },
  sloganAr: 'Family Apps — التقنية بروح العائلة',
  sloganEn: 'Technology with a Family Spirit.',
};

export const INTRO_STATEMENT = {
  title: {
    ar: 'كلمة تعريفية',
    en: 'Introductory Statement',
  },
  paragraphs: [
    {
      ar: 'Family Apps منظومة رقمية مستقلة نشأت من رؤية تهدف إلى بناء بيئة متكاملة تضم تطبيقات وخدمات ومشاريع تقنية متعددة، تتنوع في وظائفها ومجالاتها، وتجمعها هوية واحدة ورؤية تطويرية مشتركة.',
      en: 'Family Apps is an independent digital ecosystem born from a vision aimed at building an integrated environment encompassing multiple technical applications, services, and projects that vary in function and field while sharing one identity and unified development vision.',
    },
    {
      ar: 'لم تنشأ المنظومة لتكون مجرد مجموعة من التطبيقات المنفصلة، بل لتشكل كيانًا تقنيًا قادرًا على احتضان الأفكار، وتحويلها إلى مشاريع رقمية، وتطويرها ضمن إطار موحد.',
      en: 'The ecosystem was not created merely to be a collection of disconnected applications, but to form a technical entity capable of nurturing ideas, transforming them into digital projects, and developing them within a unified framework.',
    },
    {
      ar: 'منذ انطلاقتها في يناير 2026، مرت Family Apps بمراحل متتابعة من التخطيط والتأسيس والتجربة والتطوير، وصولًا إلى إنشاء تطبيقات متعددة، وتأسيس موقع إلكتروني رسمي يمثل هويتها ويعرض أعمالها ومشاريعها.',
      en: 'Since its launch in January 2026, Family Apps progressed through successive phases of planning, founding, experimentation, and development, culminating in multiple applications and an official website representing its identity and showcasing its projects.',
    },
    {
      ar: 'إن تاريخ Family Apps ليس مجرد تسلسل لإصدارات برمجية، بل هو توثيق لرحلة بناء كيان رقمي، بدأت بفكرة، ثم أصبحت مجموعة من المشاريع والمنتجات الرقمية ذات الهوية المستقلة.',
      en: 'The history of Family Apps is not merely a sequence of software releases; it is the documentation of a journey in building a digital entity that began with an idea and grew into a suite of projects and digital products with an independent identity.',
    },
  ] as LocalizedText[],
};

export const CHAPTER_1 = {
  chapterLabel: { ar: 'الفصل الأول', en: 'Chapter One' },
  title: { ar: 'مرحلة التأسيس', en: 'The Founding Phase' },
  subtitle: { ar: 'يناير 2026 — بداية الحكاية', en: 'January 2026 — Beginning of the Story' },
  introParagraphs: [
    {
      ar: 'شهد شهر يناير من عام 2026 التأسيس الأول لمنظومة Family Apps، وهو التاريخ الذي يمثل نقطة البداية الرسمية لمسيرتها.',
      en: 'January 2026 marked the initial founding of the Family Apps ecosystem—the official starting point of its journey.',
    },
    {
      ar: 'كانت الرؤية الأساسية تقوم على إنشاء كيان يجمع عددًا من التطبيقات والخدمات الرقمية تحت اسم واحد، بدلًا من تطوير كل فكرة بصورة منفصلة دون رابط يجمعها.',
      en: 'The core vision centered on creating an entity uniting multiple digital applications and services under one name, rather than developing each idea separately with no unifying bond.',
    },
    {
      ar: 'ومنذ البداية، اتجه التفكير إلى بناء منظومة قابلة للتوسع، بحيث لا ترتبط بمجال تقني واحد، ولا تقتصر على نوع محدد من التطبيقات، بل تستطيع استيعاب مشاريع خدمية وتعليمية وترفيهية وتقنية وغيرها.',
      en: 'From the outset, thinking focused on building a scalable ecosystem not bound to a single technical domain or type of app, capable of embracing service, educational, entertainment, and technical projects alike.',
    },
  ] as LocalizedText[],
  principlesLead: {
    ar: 'كانت فكرة المنظومة تقوم على مجموعة من المبادئ الأساسية:',
    en: 'The ecosystem concept rested upon a set of core foundational principles:',
  },
  principles: [
    { ar: 'إنشاء هوية مستقلة تجمع جميع المشاريع.', en: 'Establishing an independent identity uniting all projects.' },
    { ar: 'تطوير تطبيقات تؤدي وظائف واضحة ومحددة.', en: 'Developing applications that serve clear and well-defined functions.' },
    { ar: 'الاهتمام بتجربة المستخدم وسهولة الاستخدام.', en: 'Prioritizing user experience and ease of use.' },
    { ar: 'بناء مشاريع قابلة للتطوير والتحديث المستمر.', en: 'Building projects designed for continuous development and updates.' },
    { ar: 'توفير منصة رسمية للتعريف بالتطبيقات وإصداراتها.', en: 'Providing an official platform to present applications and their releases.' },
    { ar: 'فتح المجال أمام أفكار جديدة يمكن أن تتحول إلى منتجات مستقبلية.', en: 'Keeping space open for new ideas that can evolve into future products.' },
  ] as LocalizedText[],
  closingParagraphs: [
    {
      ar: 'لم تكن الإمكانيات أو عدد المشاريع في تلك المرحلة هي المعيار الأساسي، بل كانت الأولوية لتأسيس الرؤية وتحديد الاتجاه الذي ستسير فيه المنظومة.',
      en: 'Resources or project counts were not the primary measure at that stage; priority was given to establishing the vision and charting the direction of the ecosystem.',
    },
    {
      ar: 'وهكذا بدأت Family Apps رحلتها في يناير 2026، باعتبارها مشروعًا طويل الأمد، لا مجرد تجربة مؤقتة.',
      en: 'Thus Family Apps began its journey in January 2026 as a long-term endeavor rather than a temporary experiment.',
    },
  ] as LocalizedText[],
};

export const CHAPTER_2 = {
  chapterLabel: { ar: 'الفصل الثاني', en: 'Chapter Two' },
  title: { ar: 'بناء الهوية وتعدد المشاريع', en: 'Building Identity & Project Diversity' },
  subtitle: {
    ar: 'خلال عام 2026 — الانتقال من الفكرة إلى التنفيذ',
    en: 'Throughout 2026 — Moving from Idea to Execution',
  },
  introParagraphs: [
    {
      ar: 'مع تقدم العمل، بدأت الرؤية العامة تتحول إلى مشاريع ذات وظائف مختلفة.',
      en: 'As work progressed, the overarching vision began turning into projects with distinct purposes.',
    },
    {
      ar: 'أصبحت المنظومة تتجه إلى بناء مجموعة من التطبيقات، لكل منها هدف مستقل، مع المحافظة على ارتباطها بالهوية العامة لـ Family Apps.',
      en: 'The ecosystem moved toward building a suite of applications—each with an independent goal while remaining tied to the unified Family Apps identity.',
    },
    {
      ar: 'وشهدت هذه المرحلة ظهور عدد من الأفكار والمشاريع التي شكلت الأساس العملي لتنوع المنظومة.',
      en: 'This phase witnessed the emergence of several ideas and projects forming the practical foundation of the ecosystem’s diversity.',
    },
    {
      ar: 'لم يكن التركيز على كثرة التطبيقات وحدها، بل على تنوع التجارب التي تقدمها؛ فمنها ما يهتم بالجوانب اليومية، ومنها ما يتجه إلى الأدوات المساعدة، ومنها ما يرتبط بالألعاب والتعلم، ومنها ما يستهدف بناء تجربة عائلية خاصة.',
      en: 'The focus was never merely on quantity of apps, but on the diversity of experiences delivered—ranging from daily routines and utility tools to games, learning, and dedicated family experiences.',
    },
    {
      ar: 'وكان من أبرز المشاريع التي ظهرت خلال هذه الرحلة:',
      en: 'Among the most prominent projects that emerged along this journey:',
    },
  ] as LocalizedText[],
  projects: [
    {
      id: 'wird',
      number: '1',
      title: { ar: 'WIRD — وِرد', en: 'WIRD — وِرد' },
      subtitle: { ar: 'التجربة الروحانية اليومية', en: 'The Daily Spiritual Experience' },
      category: 'daily',
      paletteKey: 'wird',
      paragraphsBeforeBullets: [
        {
          ar: 'يمثل WIRD أحد المشاريع التي اتجهت إلى تقديم تجربة يومية هادئة تساعد المستخدم على تنظيم ورده وأذكاره.',
          en: 'WIRD represents one of the projects aimed at offering a tranquil daily experience helping users organize their daily Wird and remembrance.',
        },
        {
          ar: 'جاء المشروع بفكرة بسيطة في ظاهرها، لكنها تحمل اهتمامًا بالتجربة اليومية والهوية البصرية الهادئة، بعيدًا عن التعقيد وكثرة العناصر.',
          en: 'The project began with an outwardly simple concept rooted in care for daily ritual and serene visual identity, free of visual clutter.',
        },
        {
          ar: 'ومع تقدم التطوير، لم يتوقف العمل عند الإصدار الأول، بل امتد إلى تطوير إصدار ثانٍ، ليصبح المشروع أحد الأمثلة على انتقال أفكار المنظومة من النسخ الأولية إلى مراحل أكثر نضجًا.',
          en: 'As development advanced, work expanded beyond the first version into a second edition—exemplifying how ecosystem concepts mature from initial builds into polished stages.',
        },
        {
          ar: 'شهد WIRD تطوير إصدارين:',
          en: 'WIRD went through two distinct development releases:',
        },
      ],
      versions: [
        {
          name: 'WIRD V1',
          description: {
            ar: 'الإصدار الأول الذي وضع الأساس الوظيفي للمشروع.',
            en: 'The initial release establishing the functional foundation of the project.',
          },
        },
        {
          name: 'WIRD V2',
          description: {
            ar: 'مرحلة تطوير متقدمة، اتجهت إلى تحسين التجربة والهوية البصرية، واعتمدت تصورًا بصريًا يحمل اسم «طبيعة وسكينة»، بألوان الزمرد والذهبي والعاجي، مع دعم كامل للواجهة العربية واتجاه الكتابة من اليمين إلى اليسار.',
            en: 'An advanced development stage enhancing UX and visual identity around the "Nature & Serenity" aesthetic—featuring emerald, gold, and ivory palettes with full Arabic RTL interface support.',
          },
        },
      ],
      paragraphsAfterBullets: [
        {
          ar: 'وقد مثّل WIRD نموذجًا مهمًا لاهتمام Family Apps بالتفاصيل البصرية والوظيفية، وعدم الاكتفاء بإنتاج تطبيق يؤدي غرضه الأساسي فقط.',
          en: 'WIRD served as a key example of Family Apps’ commitment to visual and functional refinement rather than settling for bare minimum utility.',
        },
      ],
    },
    {
      id: 'letters-challenge',
      number: '2',
      title: { ar: 'تحدي الأحرف', en: 'Letters Challenge' },
      subtitle: { ar: 'التحدي اللغوي والتفكير السريع', en: 'Linguistic Challenge & Quick Thinking' },
      category: 'games_edu',
      paletteKey: 'letters',
      paragraphsBeforeBullets: [
        {
          ar: 'ظهر مشروع تحدي الأحرف ضمن توجه المنظومة إلى تقديم تجارب تفاعلية تجمع بين الترفيه والتفكير.',
          en: 'Letters Challenge emerged within the ecosystem’s direction toward interactive experiences blending entertainment with sharp thinking.',
        },
        {
          ar: 'تعتمد فكرة المشروع على التحديات اللغوية والإجابة عن المطلوب باستخدام الحروف والكلمات، مع نظام نقاط يميز بين أنواع الإجابات.',
          en: 'Its concept revolves around word challenges and answering prompts with letters and vocabulary, supported by a scoring model distinguishing answer types.',
        },
        {
          ar: 'ومن الجوانب التي تميز بها المشروع اعتماد نظام درجات يتضمن قيمًا مختلفة، منها 10 و5 و3 نقاط، وفق طبيعة الإجابة وقواعد اللعبة.',
          en: 'A notable hallmark of the project is its multi-tier point system—including 10, 5, and 3 points—depending on answer precision and game rules.',
        },
        {
          ar: 'بدأ المشروع بإصدار أول، ليضيف إلى Family Apps اتجاهًا مختلفًا عن التطبيقات الخدمية، وهو اتجاه الألعاب والتجارب التنافسية.',
          en: 'Starting with its initial version, it introduced a distinct direction beyond utility apps into interactive games and competitive challenges.',
        },
      ],
    },
    {
      id: 'tabeeri',
      number: '3',
      title: { ar: "Ta'beeri — تعبيري", en: "Ta'beeri — تعبيري" },
      subtitle: { ar: 'الكتابة والتعبير والتعلم', en: 'Writing, Expression & Learning' },
      category: 'games_edu',
      paletteKey: 'tabeeri',
      paragraphsBeforeBullets: [
        {
          ar: "جاء Ta'beeri بوصفه مشروعًا يتجه إلى مجال التعبير والكتابة والتعلم.",
          en: "Ta'beeri arrived as a project oriented toward expression, writing, and learning.",
        },
        {
          ar: 'ويعكس المشروع جانبًا آخر من تنوع Family Apps؛ إذ لا تقتصر رؤية المنظومة على الأدوات اليومية أو الألعاب، بل تمتد إلى التجارب التي تساعد على التعبير وتطوير المهارات.',
          en: 'The project reflects another facet of Family Apps’ breadth—extending beyond everyday utilities and games into experiences fostering expression and skill growth.',
        },
        {
          ar: 'وفي أكتوبر 2026، كان المشروع ضمن الأعمال التي يجري التحضير لإطلاق إصدارها الأول، بما يعكس انتقاله من مرحلة الفكرة إلى مرحلة التطوير.',
          en: 'In October 2026, the project stood among works preparing for initial v1 launch, marking its transition from concept to active development.',
        },
      ],
    },
    {
      id: 'family-app',
      number: '4',
      title: { ar: 'Family App', en: 'Family App' },
      subtitle: { ar: 'المشروع العائلي المحوري', en: 'The Core Family Project' },
      category: 'ai_family',
      paletteKey: 'family',
      paragraphsBeforeBullets: [
        {
          ar: 'يُعد Family App من المشاريع المحورية في الرؤية العامة للمنظومة.',
          en: 'Family App stands among the flagship pillar projects in the overall vision of the ecosystem.',
        },
        {
          ar: 'تقوم فكرته على إنشاء مساحة رقمية خاصة بالعائلة، تجمع أفرادها ضمن بيئة منظمة، مع الاهتمام بالخصوصية وسهولة التواصل.',
          en: 'Its concept builds a dedicated private digital space for the family, bringing relatives together inside a structured environment emphasizing privacy and effortless communication.',
        },
        {
          ar: 'لم يكن المشروع مجرد تطبيق مراسلة تقليدي، بل تصورًا لبناء مساحة عائلية لها قواعدها وتجربتها الخاصة.',
          en: 'Rather than a generic messaging clone, it envisioned a purpose-built family sanctuary with its own tailored interactions.',
        },
      ],
      bulletsHeading: {
        ar: 'وشملت التوجهات التطويرية للمشروع:',
        en: 'Development directions for the project encompassed:',
      },
      bullets: [
        { ar: 'تسجيل الدخول باستخدام حساب Google.', en: 'Sign-in via Google account.' },
        { ar: 'إضافة أفراد العائلة عن طريق رموز QR.', en: 'Adding family members via QR codes.' },
        { ar: 'التركيز على الخصوصية.', en: 'Strong focus on privacy.' },
        { ar: 'تصميم عربي واضح.', en: 'Clear Arabic-first layout and interface.' },
        { ar: 'اعتماد هوية تجمع الأخضر والبيج الدافئ.', en: 'A signature visual identity combining green and warm beige.' },
        { ar: 'بناء تجربة بسيطة ومناسبة للاستخدام العائلي.', en: 'Crafting a simple, welcoming experience tailored for family use.' },
      ],
      paragraphsAfterBullets: [
        {
          ar: 'ويمثل هذا المشروع أحد التطبيقات الأكثر ارتباطًا بالاسم والفلسفة التي تحملها Family Apps.',
          en: 'This application exemplifies one of the closest embodiments of the Family Apps name and philosophy.',
        },
      ],
    },
    {
      id: 'my-stories',
      number: '5',
      title: { ar: 'My Stories', en: 'My Stories' },
      subtitle: { ar: 'أداة لحفظ الحالات والوسائط المدعومة', en: 'Tool for Saving Supported Stories & Media' },
      category: 'utilities',
      paletteKey: 'mystories',
      paragraphsBeforeBullets: [
        {
          ar: 'اتجه My Stories إلى مجال الأدوات العملية للهواتف الذكية.',
          en: 'My Stories focused on practical everyday smartphone utility tools.',
        },
        {
          ar: 'تقوم فكرته على مساعدة المستخدم في الوصول إلى الحالات والوسائط المدعومة وحفظها، مع الاهتمام بالتوافق مع WhatsApp وWhatsApp Business.',
          en: 'Its goal helps users access and save supported statuses and media, ensuring compatibility with both WhatsApp and WhatsApp Business.',
        },
        {
          ar: 'ويعكس المشروع اهتمام المنظومة بتقديم أدوات صغيرة ومحددة الوظيفة، تعالج احتياجًا عمليًا بطريقة مباشرة.',
          en: 'It reflects the ecosystem’s dedication to focused, purpose-built utilities that solve concrete daily needs cleanly.',
        },
      ],
    },
    {
      id: 'flash',
      number: '6',
      title: { ar: 'FLASH', en: 'FLASH' },
      subtitle: { ar: 'إدارة مساحة الهاتف', en: 'Phone Storage Management' },
      category: 'utilities',
      paletteKey: 'flash',
      paragraphsBeforeBullets: [
        {
          ar: 'ظهر FLASH ضمن المشاريع التقنية التي تهتم بأدوات الهاتف وإدارة التخزين.',
          en: 'FLASH emerged among the technical utility projects focused on device tools and storage organization.',
        },
        {
          ar: 'استهدف المشروع تقديم تجربة تساعد المستخدم على فهم مساحة جهازه وإدارة الملفات والمساحة التخزينية بطريقة منظمة.',
          en: 'The project aimed to help users clearly understand device storage usage and organize files cleanly.',
        },
        {
          ar: 'وحمل المشروع توجهًا بصريًا تقنيًا بهوية زرقاء ذات طابع مستقبلي، تختلف عن الهوية الخضراء العامة للمنظومة، مع بقائه جزءًا من عائلتها.',
          en: 'It adopted a futuristic technical blue visual identity distinct from the ecosystem’s overarching green aesthetic while remaining part of the Family Apps family.',
        },
        {
          ar: 'ويمثل FLASH اتجاهًا نحو تطوير أدوات عملية تجمع بين الوظيفة والوضوح البصري.',
          en: 'FLASH represents a stride toward practical utilities uniting function with visual clarity.',
        },
      ],
    },
    {
      id: 'motivation',
      number: '7',
      title: { ar: 'جرعة تحفيز', en: 'Dose of Motivation (جرعة تحفيز)' },
      subtitle: { ar: 'المحتوى الإيجابي والتحفيز اليومي', en: 'Positive Content & Daily Encouragement' },
      category: 'daily',
      paletteKey: 'motivation',
      paragraphsBeforeBullets: [
        {
          ar: 'جاء مشروع جرعة تحفيز بفكرة تقديم رسائل تحفيزية قصيرة تساعد على نشر التشجيع والإيجابية.',
          en: 'Dose of Motivation introduced short uplifting messages designed to spread encouragement and positivity.',
        },
        {
          ar: 'اتجه المشروع في نسخته الأولى إلى الاعتماد على محتوى وبطاقات ورسائل معدة مسبقًا، بدلًا من جعل الذكاء الاصطناعي جزءًا أساسيًا من التجربة.',
          en: 'Its first edition relied thoughtfully on pre-curated cards, messages, and written content rather than making AI the core driver of the experience.',
        },
        {
          ar: 'وفي 14 نوفمبر 2026، وصل المشروع إلى مرحلة النشر، ليكون ذلك محطة موثقة ضمن مسيرة Family Apps.',
          en: 'On November 14, 2026, the project reached publication—marking a documented milestone in the Family Apps timeline.',
        },
        {
          ar: 'ويمثل نشر جرعة تحفيز انتقال أحد مشاريع المنظومة إلى مرحلة الإتاحة الفعلية، بعد مراحل التخطيط والتطوير.',
          en: 'Publishing Dose of Motivation marked the live release of one of the ecosystem’s projects following planning and engineering.',
        },
      ],
    },
    {
      id: 'darna-ai',
      number: '8',
      title: { ar: 'Darna AI — دارنا AI', en: 'Darna AI — دارنا AI' },
      subtitle: { ar: 'الذكاء الاصطناعي والتعليم', en: 'Artificial Intelligence & Education' },
      category: 'ai_family',
      paletteKey: 'darna',
      paragraphsBeforeBullets: [
        {
          ar: 'يمثل Darna AI اتجاهًا نحو استكشاف إمكانيات الذكاء الاصطناعي في المجال التعليمي.',
          en: 'Darna AI represents an initiative exploring how artificial intelligence can empower education.',
        },
        {
          ar: 'تقوم الفكرة العامة للمشروع على توظيف التقنيات الذكية في تقديم تجربة تعليمية، بما يفتح المجال أمام أدوات أكثر تفاعلًا ومرونة.',
          en: 'Its broad vision leverages smart technologies to build a dynamic, interactive learning experience.',
        },
        {
          ar: 'ويعكس المشروع رغبة Family Apps في متابعة التطورات التقنية الحديثة، وعدم حصر أعمالها في التطبيقات التقليدية.',
          en: 'It reflects Family Apps’ commitment to keeping pace with modern technology rather than confining its portfolio to conventional utilities.',
        },
      ],
    },
    {
      id: 'modern-calculator',
      number: '9',
      title: { ar: 'الحاسب الحديث', en: 'Modern Calculator (الحاسب الحديث)' },
      subtitle: { ar: 'الحسابات الرقمية بأسلوب عصري', en: 'Digital Calculations in a Modern Style' },
      category: 'utilities',
      paletteKey: 'calculator',
      paragraphsBeforeBullets: [
        {
          ar: 'يأتي تطبيق الحاسب الحديث ضمن المنتجات المكتملة في منظومة Family Apps.',
          en: 'Modern Calculator stands among the completed products in the Family Apps ecosystem.',
        },
        {
          ar: 'يمثل المشروع توجهًا نحو تقديم أداة حسابية حديثة تجمع بين الوظيفة الأساسية للحاسبة والتجربة الرقمية المنظمة.',
          en: 'It represents a direction toward a modern calculation tool pairing essential computational accuracy with an organized digital experience.',
        },
        {
          ar: 'وقد وصل التطبيق إلى مرحلة الاكتمال، ليكون إضافة جديدة إلى مجموعة منتجات المنظومة، ويعكس اهتمامها بتطوير الأدوات العملية التي يمكن استخدامها في الحياة اليومية.',
          en: 'Having reached completion, it serves as a reliable addition to the suite, demonstrating dedication to practical tools for everyday use.',
        },
        {
          ar: 'ويحمل المشروع مكانته ضمن التطبيقات المكتملة، وليس ضمن قائمة الأفكار المستقبلية أو المشاريع قيد الدراسة.',
          en: 'This application holds its established place among completed applications—distinct from future concepts or projects under study.',
        },
      ],
    },
  ] as ProjectChronicleItem[],
};

export const CHAPTER_3 = {
  chapterLabel: { ar: 'الفصل الثالث', en: 'Chapter Three' },
  title: { ar: 'توسيع نطاق الأفكار', en: 'Expanding the Scope of Ideas' },
  subtitle: { ar: 'مشاريع إضافية واتجاهات مستقبلية', en: 'Additional Projects & Future Directions' },
  introParagraphs: [
    {
      ar: 'لم تتوقف رحلة Family Apps عند المشاريع الأساسية، بل ظهرت أفكار أخرى تهدف إلى توسيع نطاق المنظومة.',
      en: 'The Family Apps journey did not stop at its initial projects; additional concepts emerged to broaden the ecosystem.',
    },
    {
      ar: 'ومن بين المشاريع والأفكار التي طُرحت خلال مراحل التطوير:',
      en: 'Among the projects and ideas explored across development phases:',
    },
  ] as LocalizedText[],
  concepts: [
    {
      id: 'chess',
      title: { ar: 'مشروع الشطرنج', en: 'Chess Project' },
      description: {
        ar: 'توجه نحو تطوير تجربة لعب ذهنية واستراتيجية.',
        en: 'An initiative toward developing a strategic, mindful board-gaming experience.',
      },
    },
    {
      id: 'ramadan-recipes',
      title: { ar: 'مشروع الوصفات العربية الرمضانية', en: 'Arabic Ramadan Recipes Project' },
      description: {
        ar: 'فكرة تطبيق يقدم محتوى متعلقًا بالوصفات والمطبخ العربي، مع اهتمام بالهوية الثقافية والموسمية.',
        en: 'An app concept offering Arabic culinary and recipe content with rich attention to cultural and seasonal identity.',
      },
    },
    {
      id: 'extra-game',
      title: { ar: 'مشروع لعبة إضافية', en: 'Additional Game Concept' },
      description: {
        ar: 'فكرة لعبة جديدة لم يكن اسمها النهائي أو تصورها الوظيفي قد حُسم في مرحلة طرحها.',
        en: 'A new game idea whose final name and full functional scope were kept open at the concept proposal stage.',
      },
    },
  ],
  closingParagraphs: [
    {
      ar: 'إلى جانب ذلك، استمرت عملية دراسة أفكار تطبيقات أخرى، بما يتناسب مع توجه المنظومة وقدرتها على تطوير مشاريع جديدة.',
      en: 'Alongside these, exploration continued for additional app ideas matching the ecosystem’s focus and development capacity.',
    },
    {
      ar: 'وقد عكست هذه المرحلة تحول Family Apps إلى بيئة تستقبل الأفكار باستمرار، وتدرس إمكانية تحويلها إلى منتجات رقمية.',
      en: 'This phase reflected Family Apps evolving into an environment continuously welcoming new ideas and evaluating their path toward real digital products.',
    },
  ] as LocalizedText[],
};

export const CHAPTER_4 = {
  chapterLabel: { ar: 'الفصل الرابع', en: 'Chapter Four' },
  title: { ar: 'تأسيس المركز الرقمي', en: 'Establishing the Digital Hub' },
  subtitle: { ar: 'أكتوبر 2026 — ولادة الموقع الرسمي', en: 'October 2026 — Birth of the Official Website' },
  introParagraphs: [
    {
      ar: 'مع زيادة عدد المشاريع وتنوعها، ظهرت الحاجة إلى إنشاء مركز رقمي يمثل المنظومة أمام المستخدمين، ويجمع أعمالها في مكان واحد.',
      en: 'As the number and variety of projects grew, the need arose for a unified digital center representing the ecosystem before users and gathering its work in one home.',
    },
    {
      ar: 'لم يعد من المناسب أن تكون التطبيقات متفرقة دون واجهة رسمية توضح علاقتها ببعضها.',
      en: 'It was no longer fitting for applications to remain scattered without an official front illustrating how they connect.',
    },
    {
      ar: 'ومن هنا جاء التوجه إلى إنشاء الموقع الرسمي لـ Family Apps.',
      en: 'From that realization came the initiative to build the official Family Apps website.',
    },
    {
      ar: 'كان الهدف من الموقع أن يكون الواجهة العامة للمنظومة، والمكان الذي يستطيع الزائر من خلاله التعرف على هويتها ومشاريعها وتطبيقاتها.',
      en: 'The website’s purpose was to serve as the public storefront of the ecosystem—a clear place for visitors to discover its identity, projects, and applications.',
    },
  ] as LocalizedText[],
  visionLead: {
    ar: 'وشملت الرؤية الأساسية للموقع:',
    en: 'The core vision for the website included:',
  },
  visionBullets: [
    { ar: 'تقديم تعريف رسمي بالمنظومة.', en: 'Presenting an official introduction to the ecosystem.' },
    { ar: 'عرض التطبيقات والمشاريع.', en: 'Showcasing applications and projects.' },
    { ar: 'إبراز التطبيقات المتاحة.', en: 'Highlighting currently available apps.' },
    { ar: 'توضيح المشاريع التي لا تزال قيد التطوير.', en: 'Clarifying projects still in development.' },
    { ar: 'توفير صفحات تعريفية لكل تطبيق.', en: 'Providing dedicated profile pages for each app.' },
    { ar: 'تقديم مساحة للتحديثات والإعلانات.', en: 'Offering a space for updates and announcements.' },
    { ar: 'بناء تجربة تصفح متناسقة مع هوية Family Apps.', en: 'Delivering a browsing experience consistent with the Family Apps identity.' },
  ] as LocalizedText[],
  closingParagraph: {
    ar: 'مثّل إنشاء الموقع الرسمي انتقالًا مهمًا في تاريخ المنظومة؛ إذ أصبح لـ Family Apps حضور رقمي يجمع مشاريعها ويقدمها للجمهور ضمن تجربة موحدة.',
    en: 'Launching the official site marked a pivotal milestone in the ecosystem’s history—giving Family Apps a unified digital presence for all of its works.',
  },
};

export const CHAPTER_5 = {
  chapterLabel: { ar: 'الفصل الخامس', en: 'Chapter Five' },
  title: { ar: 'تطوير الهوية والتجربة الرقمية', en: 'Evolving Identity & Digital Experience' },
  subtitle: { ar: 'ديسمبر 2026 — الانتقال إلى مستوى جديد', en: 'December 2026 — Advancing to a New Level' },
  introParagraphs: [
    {
      ar: 'شهد ديسمبر 2026 مرحلة جديدة من تطوير الموقع.',
      en: 'December 2026 heralded a fresh wave of website evolution.',
    },
    {
      ar: 'لم يعد الهدف مجرد عرض التطبيقات داخل صفحات منظمة، بل أصبح الاهتمام منصبًا على بناء تجربة رقمية أكثر تميزًا، تجعل زيارة الموقع تجربة متكاملة بحد ذاتها.',
      en: 'The ambition expanded beyond simply listing apps in tidy pages toward building a distinctive digital experience that feels cohesive and rewarding in its own right.',
    },
    {
      ar: 'اتجهت الرؤية إلى تطوير الصفحة الرئيسية، وتحسين طريقة تقديم المشاريع، وإضافة عناصر مرئية وتفاعلية تجعل الموقع أكثر حيوية.',
      en: 'Focus turned toward elevating the homepage, refining project presentation, and enriching interactive visual storytelling.',
    },
  ] as LocalizedText[],
  tracksLead: {
    ar: 'وشملت التوجهات التطويرية:',
    en: 'These development priorities spanned five tracks:',
  },
  tracks: [
    {
      order: { ar: 'أولًا', en: 'First' },
      title: { ar: 'الصفحة الرئيسية', en: 'Homepage Experience' },
      description: {
        ar: 'العمل على تجربة أكثر هدوءًا وأناقة، مع عناصر متحركة وتفاعلات بصرية متناسقة، وإظهار أجزاء جديدة من المحتوى أثناء التصفح.',
        en: 'Cultivating a calmer, more refined homepage with cohesive motion, visual interactions, and progressive reveal while browsing.',
      },
    },
    {
      order: { ar: 'ثانيًا', en: 'Second' },
      title: { ar: 'عرض التطبيقات', en: 'Application Presentation' },
      description: {
        ar: 'تطوير طريقة تقديم المشاريع، بحيث يحصل كل تطبيق على مساحة مناسبة توضح هويته ووظيفته، بدل الاعتماد على عرض متكرر ومتشابه.',
        en: 'Elevating project display so each application commands tailored presentation highlighting its distinct character rather than repetitive templates.',
      },
    },
    {
      order: { ar: 'ثالثًا', en: 'Third' },
      title: { ar: 'المحتوى المرئي', en: 'Visual Media' },
      description: {
        ar: 'التوجه إلى استخدام صور وفيديوهات وأيقونات ومحتوى بصري يخدم التعريف بالمشاريع.',
        en: 'Integrating bespoke imagery, videos, icons, and expressive visual media serving project storytelling.',
      },
    },
    {
      order: { ar: 'رابعًا', en: 'Fourth' },
      title: { ar: 'تجربة التفاعل', en: 'Interactive Polish' },
      description: {
        ar: 'الاهتمام بتفاصيل الحركة والتأثيرات عند التمرير والتفاعل مع العناصر، مع المحافظة على هدوء التصميم وعدم تحويله إلى تجربة مزدحمة.',
        en: 'Crafting deliberate scroll and hover feedback details while preserving visual serenity without crowding the layout.',
      },
    },
    {
      order: { ar: 'خامسًا', en: 'Fifth' },
      title: { ar: 'الهوية البصرية', en: 'Visual Identity' },
      description: {
        ar: 'تعزيز التناسق بين مختلف صفحات الموقع، مع منح كل مشروع مساحة للتعبير عن شخصيته البصرية ضمن الهوية العامة للمنظومة.',
        en: 'Strengthening cross-page visual harmony while giving individual projects room to express their own personality within the ecosystem.',
      },
    },
  ],
  closingParagraph: {
    ar: 'وقد مثلت هذه المرحلة انتقالًا من التركيز على تقديم المعلومات فقط إلى الاهتمام بجودة التجربة التي يحصل عليها زائر الموقع.',
    en: 'This stage signified a shift from pure information display toward crafting memorable quality for every visitor.',
  },
};

export const CHAPTER_6 = {
  chapterLabel: { ar: 'الفصل السادس', en: 'Chapter Six' },
  title: { ar: 'منهج العمل ورؤية التطوير', en: 'Methodology & Development Philosophy' },
  introParagraphs: [
    {
      ar: 'مع تعدد المشاريع، أصبحت الحاجة إلى تنظيم عملية التطوير أكثر أهمية.',
      en: 'As projects multiplied, structured engineering discipline became increasingly essential.',
    },
    {
      ar: 'واتجهت Family Apps إلى اعتماد منهج يقوم على دراسة الأفكار، وتحديد أهداف المشاريع، والعمل على تصميم تجارب مناسبة لكل منتج، ثم تطويرها ومراجعتها وتحسينها.',
      en: 'Family Apps adopted a methodology rooted in studying ideas, defining clear objectives, designing tailored user experiences, and iteratively refining every build.',
    },
  ] as LocalizedText[],
  principlesLead: {
    ar: 'وتقوم فلسفة العمل على عدد من المبادئ:',
    en: 'This work philosophy stands on six principles:',
  },
  principles: [
    {
      title: { ar: 'وضوح الفكرة', en: 'Clarity of Purpose' },
      description: { ar: 'لكل مشروع هدف محدد ووظيفة واضحة.', en: 'Every project has a defined purpose and clear function.' },
    },
    {
      title: { ar: 'استقلالية المنتجات', en: 'Product Independence' },
      description: { ar: 'لكل تطبيق شخصيته واحتياجاته الخاصة.', en: 'Each app possesses its own character and tailored requirements.' },
    },
    {
      title: { ar: 'وحدة الهوية', en: 'Unity of Identity' },
      description: { ar: 'جميع المشاريع تنتمي إلى منظومة واحدة.', en: 'All projects belong harmoniously to a single ecosystem.' },
    },
    {
      title: { ar: 'الاهتمام بالتجربة', en: 'Care for Experience' },
      description: {
        ar: 'لا يقتصر التطوير على الوظائف، بل يشمل التصميم وسهولة الاستخدام.',
        en: 'Development extends beyond mere features to craft, aesthetics, and ease of use.',
      },
    },
    {
      title: { ar: 'التطوير المستمر', en: 'Continuous Evolution' },
      description: {
        ar: 'لا يُنظر إلى إطلاق المنتج باعتباره نهاية العمل، بل بداية مرحلة جديدة من التحسين.',
        en: 'Launching a product is never viewed as an endpoint, but the opening of continuous refinement.',
      },
    },
    {
      title: { ar: 'التنوع والابتكار', en: 'Diversity & Innovation' },
      description: {
        ar: 'تستوعب المنظومة أفكارًا من مجالات مختلفة، وتدرس إمكانية تحويلها إلى منتجات عملية.',
        en: 'The ecosystem welcomes concepts across varied domains and explores turning them into practical products.',
      },
    },
  ] as NamedPrinciple[],
};

export const CHAPTER_7 = {
  chapterLabel: { ar: 'الفصل السابع', en: 'Chapter Seven' },
  title: { ar: 'الإحصاءات والمحطات التنظيمية', en: 'Statistics & Organizational Snapshot' },
  introParagraph: {
    ar: 'خلال عام 2026، ظهرت في السجل التنظيمي للمنظومة إحصاءات تعكس حجم الأعمال التي كانت تحت التطوير والدراسة والنشر.',
    en: 'During 2026, organizational records captured statistics reflecting the volume of work published, in development, and under exploration.',
  },
  statsLead: {
    ar: 'ومن بين الأرقام التي تم توثيقها في إحدى مراحل العام:',
    en: 'Among the figures documented during a stage of that year:',
  },
  stats: [
    { count: '6', label: { ar: 'تطبيقات منشورة.', en: 'Published Applications.' } },
    { count: '5', label: { ar: 'مشاريع قيد التطوير.', en: 'Projects in Development.' } },
    { count: '7', label: { ar: 'مشاريع قيد الدراسة.', en: 'Projects Under Study.' } },
  ],
  closingParagraphs: [
    {
      ar: 'وتعكس هذه الأرقام حجم النشاط الذي وصلت إليه المنظومة في تلك المرحلة، وتوضح أن العمل لم يكن مقتصرًا على المنتجات المتاحة، بل شمل مشاريع مستقبلية وأفكارًا يجري تقييمها وتطويرها.',
      en: 'These numbers demonstrate the breadth of momentum reached at that milestone—extending well beyond currently released products into future concepts and works under active evaluation.',
    },
    {
      ar: 'ومن المهم الإشارة إلى أن هذه الأرقام تمثل لقطة إحصائية تاريخية خلال عام 2026، وليست بالضرورة العدد النهائي أو الحالة الحالية لكل مشروع.',
      en: 'Importantly, these numbers represent a historical snapshot from 2026 rather than necessarily the final count or current live status of each project.',
    },
  ] as LocalizedText[],
};

export const CHAPTER_8 = {
  chapterLabel: { ar: 'الفصل الثامن', en: 'Chapter Eight' },
  title: { ar: 'نهاية عام التأسيس وبداية مرحلة جديدة', en: 'Closing the Founding Year & Entering a New Chapter' },
  subtitle: { ar: 'ديسمبر 2026', en: 'December 2026' },
  paragraphs: [
    {
      ar: 'بحلول ديسمبر 2026، أصبحت Family Apps تمتلك تاريخًا من العمل والمشاريع والتجارب، إضافة إلى موقع رسمي ومجموعة من التطبيقات والمفاهيم الرقمية المتنوعة.',
      en: 'By December 2026, Family Apps had accumulated a documented body of work, projects, and milestones alongside an official website and a diverse collection of digital applications and concepts.',
    },
    {
      ar: 'وكانت المرحلة الجديدة تتجه إلى تعزيز حضور المنظومة على الإنترنت، وتطوير موقعها وتجربة المستخدم، مع الاستمرار في تحسين المنتجات الموجودة وتوسيع مجموعة المشاريع.',
      en: 'The incoming chapter centered on strengthening the ecosystem’s online presence, elevating its website and UX, continuously refining existing apps, and expanding the portfolio.',
    },
    {
      ar: 'لم تكن هذه المحطة إعلانًا عن اكتمال الرحلة، بل كانت انتقالًا إلى مرحلة جديدة من العمل.',
      en: 'This station did not mark the completion of the journey, but the transition into a richer stage of construction.',
    },
    {
      ar: 'فبعد التأسيس، وتكوين المشاريع، وبناء الهوية والموقع، أصبحت الأولوية لتطوير التجربة العامة وتعزيز جودة المنتجات وإظهار هوية المنظومة بصورة احترافية.',
      en: 'Following establishment, project formation, and launching the identity and website, focus turned to elevating overall experience, product craftsmanship, and professional presentation.',
    },
  ] as LocalizedText[],
};

export const OFFICIAL_TIMELINE = {
  title: { ar: 'الخط الزمني الرسمي', en: 'Official Timeline' },
  subtitle: { ar: 'أبرز المحطات التاريخية', en: 'Key Historical Milestones' },
  dateHeader: { ar: 'التاريخ', en: 'Date' },
  eventHeader: { ar: 'الحدث', en: 'Milestone' },
  entries: [
    {
      date: { ar: 'يناير 2026', en: 'January 2026' },
      event: {
        ar: 'التأسيس الرسمي لمنظومة Family Apps وبداية الرؤية العامة.',
        en: 'Official founding of the Family Apps ecosystem and inception of its overarching vision.',
      },
    },
    {
      date: { ar: 'خلال 2026', en: 'Throughout 2026' },
      event: {
        ar: 'ظهور وتطوير مجموعة من التطبيقات والمشاريع الرقمية.',
        en: 'Emergence and development of a suite of digital applications and projects.',
      },
    },
    {
      date: { ar: 'أكتوبر 2026', en: 'October 2026' },
      event: {
        ar: "تقدم مشاريع WIRD V2 وتحدي الأحرف وTa'beeri وFamily App وغيرها.",
        en: "Advancement of WIRD V2, Letters Challenge, Ta'beeri, Family App, and more.",
      },
    },
    {
      date: { ar: '26 أكتوبر 2026', en: 'October 26, 2026' },
      event: {
        ar: 'توثيق الموقع الرسمي ضمن الأعمال المنجزة للمنظومة.',
        en: 'Official website documented among completed works of the ecosystem.',
      },
    },
    {
      date: { ar: '14 نوفمبر 2026', en: 'November 14, 2026' },
      event: {
        ar: 'نشر تطبيق جرعة تحفيز.',
        en: 'Publication of the Dose of Motivation (جرعة تحفيز) application.',
      },
    },
    {
      date: { ar: 'ديسمبر 2026', en: 'December 2026' },
      event: {
        ar: 'تطوير تجربة الموقع وهويته البصرية ومحتواه.',
        en: 'Enhancement of website experience, visual identity, and content.',
      },
    },
    {
      date: { ar: '16 ديسمبر 2026', en: 'December 16, 2026' },
      event: {
        ar: 'توثيق مرحلة جديدة من تطوير الحضور الرقمي للمنظومة.',
        en: 'Documentation of a new phase in developing the ecosystem’s digital presence.',
      },
    },
  ] as TimelineRecord[],
  precisionNote: {
    ar: 'تُذكر الأشهر التي لم تتوفر لها أيام موثقة بصيغتها الشهرية، حفاظًا على دقة السجل التاريخي.',
    en: 'Months without documented specific day dates are recorded by month to preserve historical accuracy.',
  },
};

export const FUTURE_VISION = {
  title: { ar: 'الرؤية المستقبلية', en: 'Future Vision' },
  introParagraphs: [
    {
      ar: 'لا تنظر Family Apps إلى نفسها باعتبارها مشروعًا انتهى بمجرد إنشاء عدد من التطبيقات أو إطلاق موقع إلكتروني.',
      en: 'Family Apps does not view itself as a finished effort simply upon building several applications or launching a website.',
    },
    {
      ar: 'فالمنظومة تقوم على فكرة التطور المستمر، وإضافة مشاريع جديدة، وتحسين المنتجات الموجودة، وتوسيع مجالات عملها.',
      en: 'The ecosystem is founded on continuous growth—adding new projects, elevating existing products, and expanding horizons.',
    },
  ] as LocalizedText[],
  lead: {
    ar: 'وتتمثل الرؤية المستقبلية في:',
    en: 'Its future vision centers on:',
  },
  points: [
    { ar: 'توسيع مجموعة التطبيقات والخدمات الرقمية.', en: 'Expanding the suite of digital applications and services.' },
    { ar: 'تطوير المنتجات الحالية وتحسين جودتها.', en: 'Advancing current products and elevating quality.' },
    { ar: 'تعزيز الموقع الرسمي بوصفه المركز الرئيسي للتعريف بالمنظومة.', en: 'Strengthening the official website as the primary hub presenting the ecosystem.' },
    { ar: 'تحسين تجربة المستخدم في جميع المشاريع.', en: 'Elevating user experience across every project.' },
    { ar: 'بناء منتجات ذات هويات مستقلة ومتكاملة.', en: 'Building products with distinct yet cohesive identities.' },
    { ar: 'دراسة أفكار جديدة وتحويل المناسب منها إلى منتجات فعلية.', en: 'Exploring new ideas and turning fitting concepts into real products.' },
    { ar: 'تعزيز الهوية المستقلة لـ Family Apps وحضورها الرقمي.', en: 'Fortifying the independent identity and digital presence of Family Apps.' },
  ] as LocalizedText[],
};

export const CHRONICLE_CONCLUSION = {
  title: { ar: 'الخاتمة', en: 'Conclusion' },
  paragraphsBeforeBold: [
    {
      ar: 'من يناير 2026 بدأت Family Apps بفكرة تأسيس منظومة رقمية تجمع المشاريع تحت هوية واحدة.',
      en: 'From January 2026, Family Apps started with the idea of building a digital ecosystem uniting projects under one identity.',
    },
    {
      ar: 'ومع مرور الأشهر، تحولت الفكرة إلى مجموعة من التطبيقات، ثم إلى مشاريع متنوعة، ثم إلى موقع رسمي يمثلها ويجمع أعمالها.',
      en: 'As months passed, the vision grew into a collection of applications, diverse projects, and an official home uniting them.',
    },
    {
      ar: 'لقد حمل كل مشروع جانبًا مختلفًا من الرؤية؛ فبعضها اهتم بالتجربة اليومية، وبعضها بالأدوات العملية، وبعضها بالتعلم والترفيه، وبعضها بالتواصل العائلي والذكاء الاصطناعي.',
      en: 'Each project carried a distinct facet of the vision: daily serenity, practical tools, learning and play, family connection, and artificial intelligence.',
    },
    {
      ar: 'ومع اختلاف الوظائف، بقيت جميع هذه المشاريع مرتبطة بفكرة واحدة: بناء بيئة رقمية متكاملة تستطيع احتضان الأفكار وتحويلها إلى تجارب ومنتجات حقيقية.',
      en: 'Despite diverse purposes, every project remained bound to one mission: building an integrated digital environment capable of turning ideas into real experiences and products.',
    },
  ] as LocalizedText[],
  boldStatement: {
    ar: 'Family Apps ليست مجرد منظومة تطبيقات، بل كيان رقمي يجمع الأفكار والمشاريع والتقنية في مكان واحد.',
    en: 'Family Apps is not merely a suite of apps—it is a digital entity bringing ideas, projects, and technology together in one place.',
  },
  closingLine: {
    ar: 'بدأت الرحلة في يناير 2026، وما زالت مسيرة التطوير مستمرة.',
    en: 'The journey began in January 2026, and the path of development continues.',
  },
  signoffSlogan: {
    ar: 'Family Apps — التقنية بروح العائلة.',
    en: 'Family Apps — Technology with a Family Spirit.',
  },
  developerCredit: 'Developed by Mohammed Elsir',
  copyright: '© 2026 Family Apps. All rights reserved.',
};
