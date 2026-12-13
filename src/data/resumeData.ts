export type Locale = 'en' | 'fa';

export interface LocalizedText {
  en: string;
  fa: string;
}

export interface MetricItem {
  value: string;
  label: LocalizedText;
  context: LocalizedText;
}

export type PublicationType = 'journal' | 'conference' | 'preprint';

export interface PublicationItem {
  id: string;
  number: string;
  type: PublicationType;
  authors: string;
  date: LocalizedText;
  year: number;
  title: string;
  venue: string;
  venueLocation?: LocalizedText;
  highlight?: LocalizedText;
  summary: LocalizedText;
  bibtex: string;
}

export type ProjectCategory = 'research' | 'vision' | 'nlp' | 'speech' | 'mlops';

export interface ProjectItem {
  id: string;
  category: ProjectCategory;
  featured?: boolean;
  title: LocalizedText;
  subtitle: LocalizedText;
  year: string;
  metric?: LocalizedText;
  summary: LocalizedText;
  highlights: {
    en: string[];
    fa: string[];
  };
  technologies: string[];
  repoName?: string;
  githubUrl: string;
}

export interface ExperienceItem {
  id: string;
  organization: LocalizedText;
  role: LocalizedText;
  period: LocalizedText;
  location: LocalizedText;
  category: 'industry' | 'academic' | 'service';
  bullets: {
    en: string[];
    fa: string[];
  };
}

export interface EducationItem {
  id: string;
  institution: LocalizedText;
  degree: LocalizedText;
  period: string;
  location: LocalizedText;
  thesis?: LocalizedText;
  notes: {
    en: string[];
    fa: string[];
  };
}

export interface SkillGroup {
  id: string;
  title: LocalizedText;
  items: string[];
}

export const CV_PDF_URL = './assets/aistudio/CV_Eyvazi___2026__4__be765751.pdf';
export const CV_DOWNLOAD_FILENAME = 'Hossein_Eyvazi_CV_2026.pdf';
export const PORTRAIT_URL = './assets/aistudio/image_c6153a50.png';

export const PROFILE = {
  name: {
    en: 'Hossein Eyvazi',
    fa: 'حسین عیوضی',
  },
  role: {
    en: 'Data Scientist & AI/ML Researcher',
    fa: 'دانشمند داده و پژوهشگر هوش مصنوعی',
  },
  location: {
    en: 'Tehran, Iran',
    fa: 'تهران، ایران',
  },
  militaryService: {
    en: 'Military Service: Completed',
    fa: 'وضعیت خدمت سربازی: پایان خدمت',
  },
  birthYear: '1998',
  email: 'hossein.eyvazi98@gmail.com',
  academicEmail: 'eyvazi_hoseyn@modares.ac.ir',
  phone: '+98 918 677 4942',
  githubHandle: 'HosseinEyvazi',
  githubUrl: 'https://github.com/HosseinEyvazi',
  scholarUrl: 'https://scholar.google.com/citations?user=LX31xwcAAAAJ&hl=en',
  heroKicker: {
    en: 'Data Scientist at Neor · MSc Data Mining, Tarbiat Modares University',
    fa: 'دانشمند داده در نئور · کارشناسی ارشد داده‌کاوی، دانشگاه تربیت مدرس',
  },
  heroHeadline: {
    en: 'Hossein Eyvazi',
    fa: 'حسین عیوضی',
  },
  heroSubtitle: {
    en: 'Data Scientist & Published AI Researcher',
    fa: 'دانشمند داده و پژوهشگر هوش مصنوعی',
  },
  heroSummary: {
    en: 'Data Scientist and AI researcher building production machine learning systems, RAG workflows, and scalable data pipelines—paired with peer-reviewed research across clustering, optimization, computer vision, and speech AI.',
    fa: 'دانشمند داده و پژوهشگر هوش مصنوعی با تمرکز بر طراحی سامانه‌های عملیاتی یادگیری ماشین، خطوط لوله RAG و مهندسی داده؛ همراه با پژوهش‌های علمی منتشرشده در حوزه‌های یادگیری ماشین، بهینه‌سازی، بینایی ماشین و هوش صوتی.',
  },
};

export const METRICS: MetricItem[] = [
  {
    value: '+15%',
    label: {
      en: 'Clustering Accuracy Gain',
      fa: 'بهبود دقت خوشه‌بندی',
    },
    context: {
      en: 'MOGA-DBSCAN · Top Paper MLKD 2024',
      fa: 'MOGA-DBSCAN · مقاله برتر MLKD 2024',
    },
  },
  {
    value: '8',
    label: {
      en: 'Research Publications',
      fa: 'مقاله و پیش‌انتشار علمی',
    },
    context: {
      en: '3 Journals · 4 Conferences · 1 Preprint',
      fa: '۳ ژورنال · ۴ کنفرانس · ۱ پیش‌انتشار',
    },
  },
  {
    value: '7',
    label: {
      en: 'Open-Source ML Booklets',
      fa: 'مخزن آموزشی متن‌باز AI/ML',
    },
    context: {
      en: 'DL · CV · NLP · Voice AI · Data Mastery',
      fa: 'یادگیری عمیق · بینایی · NLP · هوش صوتی',
    },
  },
  {
    value: '<50ms',
    label: {
      en: 'ML Inference Latency',
      fa: 'تأخیر سرویس‌دهی مدل',
    },
    context: {
      en: 'FastAPI · Docker · GitHub Actions CI/CD',
      fa: 'FastAPI · Docker · پایپ‌لاین CI/CD',
    },
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'gothic-2026',
    number: '01',
    type: 'preprint',
    authors: 'Kharazi, A. M. & Eyvazi, H.',
    date: { en: 'May 2026', fa: 'اردیبهشت ۱۴۰۵ (May 2026)' },
    year: 2026,
    title: 'GOTHIC: Graph-Overclustered Transformer-based Hierarchical Integrated Clustering',
    venue: 'Zenodo Preprint',
    summary: {
      en: 'Introduces a graph-overclustered transformer architecture that integrates hierarchical representations for complex multi-scale clustering structures.',
      fa: 'معرفی معماری مبتنی بر گراف و ترنسفورمر با خوشه‌بندی سلسله‌مراتبی یکپارچه برای کشف ساختارهای پیچیده و چندمقیاسی در داده‌ها.',
    },
    bibtex: `@misc{kharazi2026gothic,
  author       = {Kharazi, A. M. and Eyvazi, Hossein},
  title        = {GOTHIC: Graph-Overclustered Transformer-based Hierarchical Integrated Clustering},
  year         = {2026},
  month        = may,
  publisher    = {Zenodo},
  note         = {Preprint}
}`,
  },
  {
    id: 'hyemst-2026',
    number: '02',
    type: 'journal',
    authors: 'Eyvazi, H., Badzohreh, S. M., & Kharazi, A. M.',
    date: { en: '2026', fa: '۲۰۲۶' },
    year: 2026,
    title: 'HyEMST: A Novel Hybrid Ellipsoidal Framework for Robust Clustering via Maximum Spanning Trees',
    venue: 'Journal of Mathematical Modeling',
    summary: {
      en: 'Combines ellipsoidal neighborhood geometry with Maximum Spanning Tree partitioning to isolate non-spherical, varying-density clusters reliably.',
      fa: 'ترکیب هندسه همسایگی بیضی‌گون با افراز درخت پوشای بیشینه (MST) برای تفکیک پایدار خوشه‌های غیرکروی و با چگالی نامتوازن.',
    },
    bibtex: `@article{eyvazi2026hyemst,
  author  = {Eyvazi, Hossein and Badzohreh, S. M. and Kharazi, A. M.},
  title   = {HyEMST: A Novel Hybrid Ellipsoidal Framework for Robust Clustering via Maximum Spanning Trees},
  journal = {Journal of Mathematical Modeling},
  year    = {2026}
}`,
  },
  {
    id: 'velvetflow-2025',
    number: '03',
    type: 'journal',
    authors: 'Eyvazi, H., Badzohreh, M., & Shahrokhi, S. A.',
    date: { en: 'August 2025', fa: 'مرداد ۱۴۰۴ (Aug 2025)' },
    year: 2025,
    title: 'VelvetFlow: An Engineering Pipeline for Robust Multi-density Clustering',
    venue: 'Journal of Discrete Mathematics and Its Applications',
    summary: {
      en: 'Presents VelvetFlow, an end-to-end mathematical and engineering pipeline calibrated to preserve fine cluster boundaries across heterogeneous density regions.',
      fa: 'ارائه پایپ‌لاین مهندسی و ریاضی VelvetFlow برای حفظ مرزهای دقیق خوشه‌ها در فضاهایی با نواحی چگالی ناهمگون.',
    },
    bibtex: `@article{eyvazi2025velvetflow,
  author  = {Eyvazi, Hossein and Badzohreh, M. and Shahrokhi, S. A.},
  title   = {VelvetFlow: An Engineering Pipeline for Robust Multi-density Clustering},
  journal = {Journal of Discrete Mathematics and Its Applications},
  year    = {2025},
  month   = aug
}`,
  },
  {
    id: 'accelerated-dbscan-2025',
    number: '04',
    type: 'journal',
    authors: 'Eyvazi, H. & Rajaei, A.',
    date: { en: 'June 2025', fa: 'خرداد ۱۴۰۴ (Jun 2025)' },
    year: 2025,
    title: 'Accelerated DBSCAN via Parallel, Density-Aware Multi-objective Genetic Optimization',
    venue: 'Journal of Mathematical Modelling',
    summary: {
      en: 'Accelerates evolutionary DBSCAN hyperparameter search via parallel evaluation and density-aware fitness objectives on high-dimensional benchmarks.',
      fa: 'تسریع بهینه‌سازی فراپارامترهای DBSCAN از طریق ارزیابی موازی و توابع هدف آگاه از چگالی در مجموعه‌داده‌های با ابعاد بالا.',
    },
    bibtex: `@article{eyvazi2025accelerated,
  author  = {Eyvazi, Hossein and Rajaei, A.},
  title   = {Accelerated DBSCAN via Parallel, Density-Aware Multi-objective Genetic Optimization},
  journal = {Journal of Mathematical Modelling},
  year    = {2025},
  month   = jun
}`,
  },
  {
    id: 'voronoi-moga-2025',
    number: '05',
    type: 'conference',
    authors: 'Eyvazi, H. & Rajaei, A.',
    date: { en: 'March 2025', fa: 'اسفند ۱۴۰۳ (Mar 2025)' },
    year: 2025,
    title: 'An Improved MOGA-DBSCAN with Voronoi-Derived Epsilon for Robust Clustering',
    venue: 'International Conference on "Artificial Intelligence in the Age of Digital Transformation"',
    venueLocation: { en: 'Georgia', fa: 'گرجستان' },
    summary: {
      en: 'Derives adaptive epsilon bounds directly from Voronoi tessellation geometry to shrink the evolutionary search space and stabilize cluster discovery.',
      fa: 'استخراج کران‌های تطبیقی اپسیلون از مفروضات هندسی ورونوی (Voronoi) برای کوچک‌سازی فضای جستجوی ژنتیک و پایداری خوشه‌بندی.',
    },
    bibtex: `@inproceedings{eyvazi2025voronoi,
  author    = {Eyvazi, Hossein and Rajaei, A.},
  title     = {An Improved MOGA-DBSCAN with Voronoi-Derived Epsilon for Robust Clustering},
  booktitle = {International Conference on Artificial Intelligence in the Age of Digital Transformation},
  address   = {Georgia},
  year      = {2025},
  month     = mar
}`,
  },
  {
    id: 'survey-ml-disease-2025',
    number: '06',
    type: 'conference',
    authors: 'Eyvazi, H. & Rajaei, A.',
    date: { en: 'March 2025', fa: 'اسفند ۱۴۰۳ (Mar 2025)' },
    year: 2025,
    title: 'A Survey of Machine Learning Techniques for Disease Detection, Prognosis, and Drug Response Analysis',
    venue: '1st International Conference on Artificial Intelligence in the Era of Digital Transformation',
    venueLocation: { en: 'Georgia', fa: 'گرجستان' },
    summary: {
      en: 'Systematically compares classical ML, ensemble models, and deep neural networks across clinical detection, prognosis modeling, and pharmacogenomic drug response tasks.',
      fa: 'بررسی جامع و تطبیقی روش‌های یادگیری ماشین کلاسیک، مدل‌های ترکیبی و شبکه‌های عمیق در تشخیص بیماری، پیش‌آگهی و تحلیل پاسخ به دارو.',
    },
    bibtex: `@inproceedings{eyvazi2025survey,
  author    = {Eyvazi, Hossein and Rajaei, A.},
  title     = {A Survey of Machine Learning Techniques for Disease Detection, Prognosis, and Drug Response Analysis},
  booktitle = {1st International Conference on Artificial Intelligence in the Era of Digital Transformation},
  address   = {Georgia},
  year      = {2025},
  month     = mar
}`,
  },
  {
    id: 'mdbscan-plus-2025',
    number: '07',
    type: 'conference',
    authors: 'Eyvazi, H. & Rajaei, A.',
    date: { en: 'February 2025', fa: 'بهمن ۱۴۰۳ (Feb 2025)' },
    year: 2025,
    title: 'MDBSCAN+: Enhancing MDBSCAN for Outlier Detection',
    venue: '5th International Conference of New Achievements in IT, Computer Science, Security, Network and AI',
    summary: {
      en: 'Extends MDBSCAN with refined local density contrast scoring to separate true anomalies from sparse boundary clusters.',
      fa: 'توسعه الگوریتم MDBSCAN با معیار تفکیک چگالی محلی برای جداسازی دقیق داده‌های پرت واقعی از نقاط مرزی کم‌تراکم.',
    },
    bibtex: `@inproceedings{eyvazi2025mdbscan,
  author    = {Eyvazi, Hossein and Rajaei, A.},
  title     = {MDBSCAN+: Enhancing MDBSCAN for Outlier Detection},
  booktitle = {5th International Conference of New Achievements in Information Technology, Computer Science, Security, Network and Artificial Intelligence},
  year      = {2025},
  month     = feb
}`,
  },
  {
    id: 'moga-dbscan-mlkd-2024',
    number: '08',
    type: 'conference',
    authors: 'Eyvazi, H. & Rajaei, A.',
    date: { en: 'December 2024', fa: 'آذر ۱۴۰۳ (Dec 2024)' },
    year: 2024,
    title: 'Enhanced MOGA-DBSCAN: Improving Clustering Quality with a Density-Adjusted Outlier Index',
    venue: 'Machine Learning and Knowledge Discovery (MLKD 2024)',
    venueLocation: { en: 'Tehran', fa: 'تهران' },
    highlight: {
      en: 'Top Paper Selection',
      fa: 'مقاله برتر کنفرانس',
    },
    summary: {
      en: 'Selected as one of the top papers at MLKD 2024; introduces a density-adjusted outlier index paired with multi-objective genetic optimization achieving ~15% higher clustering accuracy on benchmark datasets.',
      fa: 'انتخاب‌شده به‌عنوان یکی از مقالات برتر کنفرانس MLKD 2024؛ معرفی شاخص پرت تعدیل‌شده با چگالی و بهینه‌سازی ژنتیک چندهدفه با حدود ۱۵٪ بهبود دقت روی دیتاست‌های معیار.',
    },
    bibtex: `@inproceedings{eyvazi2024enhanced,
  author    = {Eyvazi, Hossein and Rajaei, A.},
  title     = {Enhanced MOGA-DBSCAN: Improving Clustering Quality with a Density-Adjusted Outlier Index},
  booktitle = {Machine Learning and Knowledge Discovery (MLKD 2024)},
  address   = {Tehran},
  year      = {2024},
  month     = dec,
  note      = {Selected as one of the top papers of the conference}
}`,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'moga-dbscan',
    category: 'research',
    featured: true,
    title: {
      en: 'Density-Adjusted MOGA-DBSCAN',
      fa: 'الگوریتم خوشه‌بندی MOGA-DBSCAN تعدیل‌شده با چگالی',
    },
    subtitle: {
      en: 'MSc Thesis & Published Clustering Research',
      fa: 'پایان‌نامه ارشد و پژوهش منتشرشده خوشه‌بندی',
    },
    year: '2024–2025',
    metric: {
      en: '+15% Benchmark Accuracy · Top Paper MLKD 2024',
      fa: '+۱۵٪ بهبود دقت معیار · مقاله برتر MLKD 2024',
    },
    summary: {
      en: 'A novel evolutionary clustering algorithm unifying Multi-Objective Genetic Algorithms with DBSCAN through a density-adjusted outlier index and Voronoi-based search space pruning.',
      fa: 'الگوریتم نوین خوشه‌بندی ترکیبی از الگوریتم ژنتیک چندهدفه (MOGA) و DBSCAN با شاخص پرت تعدیل‌شده بر اساس چگالی و بهینه‌سازی فضای جستجو با دیاگرام ورونوی.',
    },
    highlights: {
      en: [
        'Engineered a Density-Adjusted Outlier Index that penalizes noise fragmentation across multi-density manifolds.',
        'Reduced hyperparameter search overhead using Voronoi-derived epsilon bounds for faster Pareto convergence.',
        'Improved clustering accuracy by ~15% across benchmark datasets and published in MLKD 2024 (Top Paper) and Journal of Mathematical Modelling.',
      ],
      fa: [
        'طراحی شاخص داده‌های پرت تعدیل‌شده با چگالی جهت جلوگیری از تکه‌تکه شدن خوشه‌ها در داده‌های با چگالی ناهمگون.',
        'کاهش فضای جستجوی فراپارامترها با استخراج هوشمند حدود اپسیلون از طریق تقسیم‌بندی ورونوی (Voronoi).',
        'دستیابی به حدود ۱۵٪ بهبود دقت در دیتاست‌های معیار و انتشار در کنفرانس MLKD 2024 (مقاله برتر) و ژورنال مدل‌سازی ریاضی.',
      ],
    },
    technologies: ['Python', 'NumPy', 'Scikit-learn', 'Matplotlib', 'Genetic Algorithms', 'Voronoi'],
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'vision-ai',
    category: 'vision',
    featured: true,
    title: {
      en: 'Applied Deep Learning for Computer Vision',
      fa: 'یادگیری عمیق کاربردی در بینایی ماشین',
    },
    subtitle: {
      en: 'Vision-AI-Booklet · Segmentation & Real-Time Pose',
      fa: 'Vision-AI-Booklet · سگمنتیشن و تخمین وضعیت لحظه‌ای',
    },
    year: '2024–2025',
    metric: {
      en: 'U-Net from Scratch · Real-Time MediaPipe Counter',
      fa: 'پیاده‌سازی U-Net از صفر · شمارشگر لحظه‌ای MediaPipe',
    },
    summary: {
      en: 'End-to-end computer vision implementations spanning custom U-Net semantic segmentation on Oxford-IIIT Pets, real-time MediaPipe pose angle tracking, OCR pipelines, and Vision Transformer tutorials.',
      fa: 'پیاده‌سازی کامل پروژه‌های بینایی ماشین شامل معماری U-Net از صفر برای بخش‌بندی معنایی، شمارشگر لحظه‌ای حرکت جلو بازو با MediaPipe و آموزش‌های OCR و Vision Transformers.',
    },
    highlights: {
      en: [
        'Implemented U-Net architecture from scratch in TensorFlow/Keras for semantic segmentation on the Oxford-IIIT Pet Dataset with a full preprocessing pipeline.',
        'Built a real-time bicep curl counter with MediaPipe pose estimation, computing joint angles inside a deterministic finite state machine.',
        'Authored structured technical booklets on OCR pipelines, image preprocessing, CNNs, and Vision Transformers.',
      ],
      fa: [
        'پیاده‌سازی معماری U-Net از صفر با TensorFlow/Keras برای بخش‌بندی معنایی روی دیتاست Oxford-IIIT Pet همراه با خط لوله پیش‌پردازش.',
        'ساخت شمارشگر لحظه‌ای تمرین ورزشی با تخمین مفاصل MediaPipe و ماشین حالت مبتنی بر محاسبه زوایای مفاصل.',
        'تألیف جزوه فنی جامع درباره خطوط لوله OCR، پیش‌پردازش تصویر، شبکه‌های CNN و Vision Transformers.',
      ],
    },
    technologies: ['Python', 'TensorFlow', 'Keras', 'MediaPipe', 'OpenCV', 'NumPy'],
    repoName: 'Vision-AI-Booklet',
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'mlops-fastapi',
    category: 'mlops',
    title: {
      en: 'ML Model Deployment with FastAPI & Docker',
      fa: 'استقرار مدل یادگیری ماشین با FastAPI و Docker',
    },
    subtitle: {
      en: 'Production Inference Service & CI/CD Pipeline',
      fa: 'سرویس استنتاج پرسرعت و پایپ‌لاین CI/CD',
    },
    year: '2025',
    metric: {
      en: '<50ms REST Inference · Automated GitHub Actions',
      fa: 'تأخیر زیر ۵۰ میلی‌ثانیه · تست و دیپلوی خودکار',
    },
    summary: {
      en: 'Containerized clustering model serving architecture delivering sub-50ms RESTful predictions via FastAPI, Docker Compose, and automated GitHub Actions CI/CD testing.',
      fa: 'معماری کانتینری‌شده برای سرویس‌دهی الگوریتم خوشه‌بندی با API مبتنی بر FastAPI با تأخیر کمتر از ۵۰ میلی‌ثانیه و استقرار خودکار با Docker و GitHub Actions.',
    },
    highlights: {
      en: [
        'Containerized clustering algorithms using Docker and Docker Compose for deterministic, reproducible deployments.',
        'Built a typed FastAPI REST interface serving real-time clustering predictions under 50ms latency.',
        'Automated test verification and release workflows using GitHub Actions CI/CD.',
      ],
      fa: [
        'کانتینری‌سازی کامل الگوریتم خوشه‌بندی با Docker و Docker Compose جهت اجرای تکرارپذیر.',
        'توسعه RESTful API با FastAPI برای پاسخ‌دهی به درخواست‌های پیش‌بینی با تأخیر کمتر از ۵۰ میلی‌ثانیه.',
        'راه‌اندازی پایپ‌لاین CI/CD در GitHub Actions برای اجرای خودکار تست‌ها و استقرار.',
      ],
    },
    technologies: ['Python', 'FastAPI', 'Docker', 'Docker Compose', 'GitHub Actions'],
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'voice-ai',
    category: 'speech',
    title: {
      en: 'Voice AI & Audio Processing Toolkit',
      fa: 'جعبه ابزار هوش صوتی و پردازش گفتار',
    },
    subtitle: {
      en: 'Voice-AI-Booklet · STT, TTS & Zero-Shot Cloning',
      fa: 'Voice-AI-Booklet · تبدیل گفتار، سنتز و شبیه‌سازی صدا',
    },
    year: '2024–2025',
    metric: {
      en: 'SAVEE Emotion Classifier · Coqui-TTS Voice Cloning',
      fa: 'تحلیل احساس صوتی SAVEE · کلونینگ صدا با Coqui-TTS',
    },
    summary: {
      en: 'End-to-end speech AI toolkit featuring SAVEE Mel-spectrogram emotion recognition, Hugging Face STT/TTS pipelines, zero-shot voice cloning via Coqui-TTS, and audio augmentation guides.',
      fa: 'مجموعه کامل پردازش صدا شامل مدل تشخیص احساس گفتار روی دیتاست SAVEE با Mel Spectrogram، خطوط لوله STT/TTS در Hugging Face و کلونینگ صدای Zero-Shot با Coqui-TTS.',
    },
    highlights: {
      en: [
        'Trained a neural audio sentiment classifier on the SAVEE dataset using Mel spectrogram features extracted via Librosa.',
        'Implemented end-to-end Speech-to-Text (STT) and Text-to-Speech (TTS) workflows with Hugging Face models and zero-shot voice cloning using Coqui-TTS.',
        'Authored hands-on guides covering Waveforms, Spectrograms, MFCCs, pitch shifting, and noise injection augmentation.',
      ],
      fa: [
        'آموزش شبکه عصبی تحلیل احساس صدا روی دیتاست SAVEE با استخراج ویژگی‌های Mel Spectrogram توسط Librosa.',
        'پیاده‌سازی کامل خطوط لوله STT و TTS با مدل‌های Hugging Face و کلونینگ صدای بدون آموزش مجدد با Coqui-TTS.',
        'تدوین راهنماهای عملی مهندسی ویژگی صدا (شکل موج، اسپکتروگرام، MFCC) و تکنیک‌های افزایش داده صوتی.',
      ],
    },
    technologies: ['Python', 'Librosa', 'Hugging Face', 'Coqui-TTS', 'Scikit-learn'],
    repoName: 'Voice-AI-Booklet',
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'nlp-toolkit',
    category: 'nlp',
    title: {
      en: 'Natural Language Processing Toolkit',
      fa: 'جعبه ابزار پردازش زبان طبیعی (NLP)',
    },
    subtitle: {
      en: 'Classical IR to Modern Transformers (BERT & GPT)',
      fa: 'از روش‌های کلاسیک تا ترنسفورمرهای BERT و GPT',
    },
    year: '2024–2025',
    summary: {
      en: 'Structured NLP engineering repository covering tokenization, lemmatization, POS tagging, NER, TF-IDF/BoW baselines, and fine-tuned BERT/GPT sentiment and classification models.',
      fa: 'مجموعه جامع پروژه‌ها و آموزش‌های NLP شامل توکنایزیشن، ریشه‌یابی، برچسب‌گذاری POS، استخراج موجودیت‌ها (NER)، روش‌های کلاسیک TF-IDF و مدل‌های مدرن BERT و GPT.',
    },
    highlights: {
      en: [
        'Covered core linguistic preprocessing pipelines: tokenization, stemming, lemmatization, POS tagging, and Named Entity Recognition.',
        'Benchmarked classical Bag-of-Words and TF-IDF pipelines against modern BERT and GPT transformer classifiers.',
        'Packaged reproducible Jupyter notebooks on real-world text classification and sentiment datasets.',
      ],
      fa: [
        'پیاده‌سازی گام‌به‌گام پردازش متن شامل توکن‌سازی، ریشه‌یابی، POS Tagging و تشخیص موجودیت نام‌دار (NER).',
        'مقایسه عملی روش‌های کلاسیک (Bag-of-Words و TF-IDF) با مدل‌های ترنسفورمر BERT و GPT در تحلیل احساسات.',
        'ارائه نوت‌بوک‌های قابل تکرار روی مجموعه‌داده‌های واقعی طبقه‌بندی متن.',
      ],
    },
    technologies: ['Python', 'Hugging Face', 'spaCy', 'NLTK', 'Scikit-learn'],
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'tutorial-series',
    category: 'research',
    title: {
      en: 'Comprehensive AI/ML Open-Source Series',
      fa: 'مجموعه ۷ مخزن متن‌باز آموزشی هوش مصنوعی',
    },
    subtitle: {
      en: '7 Open-Source Repositories · Full ML Curriculum',
      fa: '۷ مخزن گیتهاب · پوشش کامل چرخه یادگیری ماشین',
    },
    year: '2024–Present',
    metric: {
      en: '7 Repositories · Theory + Production Code',
      fa: '۷ مخزن مستقل · تئوری ریاضی + کدنویسی عملی',
    },
    summary: {
      en: 'Maintains seven structured open-source educational repositories spanning Deep Learning, Vision-AI-Booklet, NLP, Voice-AI-Booklet, Supervised Learning, Unsupervised Learning, and Data Mastery.',
      fa: 'توسعه و نگهداری ۷ مخزن آموزشی متن‌باز در گیتهاب شامل یادگیری عمیق، بینایی ماشین، NLP، هوش صوتی، یادگیری با نظارت، بدون نظارت و تسلط بر داده.',
    },
    highlights: {
      en: [
        'Covers the entire AI/ML pipeline across 7 repositories: Deep Learning, Vision-AI-Booklet, NLP, Voice-AI-Booklet, Supervised Learning, Unsupervised Learning, and Data Mastery.',
        'Pairs formal mathematical derivations (Regression, Trees, Random Forests, SVM, K-Means, DBSCAN, PCA) with clean, runnable code and visual diagnostics.',
        'Emphasizes reproducible engineering practices with TensorFlow, PyTorch, Scikit-learn, Hugging Face, OpenCV, and Librosa.',
      ],
      fa: [
        'پوشش کامل مسیر AI/ML در ۷ مخزن: یادگیری عمیق، بینایی ماشین، NLP، هوش صوتی، یادگیری با نظارت، بدون نظارت و Data Mastery.',
        'ترکیب توضیحات دقیق ریاضی الگوریتم‌ها (رگرسیون، درخت تصمیم، SVM، K-Means، DBSCAN، PCA) با پیاده‌سازی عملی و مصورسازی عملکرد.',
        'تمرکز بر استانداردهای مهندسی و کدنویسی تمیز در Jupyter Notebooks.',
      ],
    },
    technologies: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'Hugging Face', 'OpenCV', 'Jupyter'],
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
  {
    id: 'data-mastery',
    category: 'mlops',
    title: {
      en: 'Data Mastery: EDA & Statistical Analysis',
      fa: 'تسلط بر داده: تحلیل اکتشافی و استنباط آماری',
    },
    subtitle: {
      en: 'Statistical Testing & Exploratory Visual Pipelines',
      fa: 'آزمون‌های آماری و مصورسازی داده‌های کلان',
    },
    year: '2024',
    summary: {
      en: 'Exploratory data analysis studies across global population trends, economic indicators, and demographic datasets demonstrating rigorous data cleaning, hypothesis testing, and interactive visuals.',
      fa: 'تحلیل اکتشافی و آماری جامع روی داده‌های جمعیت جهان، شاخص‌های اقتصادی و دموگرافیک همراه با پاک‌سازی داده، مهندسی ویژگی، آزمون فرض آماری و نمودارهای تعاملی.',
    },
    highlights: {
      en: [
        'Analyzed multi-decade population, economic, and demographic datasets to surface structural correlations and distributional shifts.',
        'Demonstrated disciplined cleaning, missing-data strategy, feature engineering, and parametric/non-parametric statistical testing.',
        'Built publication-grade visual narratives using Plotly, Seaborn, and Matplotlib.',
      ],
      fa: [
        'تحلیل روندهای جمعیتی، اقتصادی و دموگرافیک برای کشف همبستگی‌ها و الگوهای ساختاری داده.',
        'پیاده‌سازی استانداردهای پاک‌سازی داده، مدیریت داده‌های گمشده، مهندسی ویژگی و آزمون‌های آماری.',
        'طراحی مصورسازی‌های دقیق و قابل ارائه با Plotly، Seaborn و Matplotlib.',
      ],
    },
    technologies: ['Pandas', 'NumPy', 'Plotly', 'Seaborn', 'Matplotlib', 'Jupyter'],
    githubUrl: 'https://github.com/HosseinEyvazi',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'iust-siml-lab',
    organization: {
      en: 'Iran University of Science and Technology (IUST) — SIML Lab',
      fa: 'دانشگاه علم و صنعت ایران — آزمایشگاه SIML Lab',
    },
    role: { en: 'Laboratory Assistant', fa: 'دستیار آزمایشگاه پژوهشی (Lab Assistant)' },
    period: { en: 'Nov 2026 – Present', fa: 'آبان ۱۴۰۵ – تاکنون' },
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    category: 'academic',
    bullets: {
      en: [
        'Collaborate on machine learning and data mining research projects within the SIML Lab at Iran University of Science and Technology.',
        'Support experimental design, Python-based model prototyping, and benchmark evaluation alongside faculty and graduate researchers.',
        'Contribute to reproducible codebases, technical documentation, and peer-reviewed research preparation.',
      ],
      fa: [
        'همکاری در پروژه‌های پژوهشی یادگیری ماشین و داده‌کاوی در آزمایشگاه SIML Lab دانشگاه علم و صنعت ایران.',
        'مشارکت در طراحی آزمایش‌ها، پیاده‌سازی مدل‌ها با پایتون و ارزیابی معیارها در کنار اساتید و پژوهشگران آزمایشگاه.',
        'مشارکت در توسعه کدهای تکرارپذیر، مستندسازی فنی و آماده‌سازی مقالات علمی.',
      ],
    },
  },
  {
    id: 'neor',
    organization: { en: 'Neor', fa: 'نئور (Neor)' },
    role: { en: 'Data Scientist', fa: 'دانشمند داده (Data Scientist)' },
    period: { en: 'Mar 2026 – Present', fa: 'اسفند ۱۴۰۴ – تاکنون' },
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    category: 'industry',
    bullets: {
      en: [
        'Develop data-driven ML and statistical modeling solutions tailored to core business and product objectives.',
        'Design and implement Retrieval-Augmented Generation (RAG) pipelines—document preprocessing, embeddings, vector retrieval, prompt engineering, and response optimization.',
        'Build and maintain data ingestion and transformation workflows using Apache NiFi and Python engineering stacks.',
        'Lead preprocessing, feature engineering, model evaluation, and cross-functional collaboration for scalable AI products.',
      ],
      fa: [
        'توسعه راهکارهای داده‌محور مبتنی بر یادگیری ماشین و تحلیل آماری متناسب با نیازهای محصول و کسب‌وکار.',
        'طراحی و پیاده‌سازی خطوط لوله RAG شامل پیش‌پردازش اسناد، تولید Embedding، بازیابی برداری، طراحی پرامپت و بهینه‌سازی پاسخ‌های LLM.',
        'مشارکت در مهندسی داده از طریق پیاده‌سازی و نگهداری جریان‌های دریافت و تبدیل داده با Apache NiFi.',
        'اجرای کامل چرخه پیش‌پردازش، مهندسی ویژگی، ارزیابی مدل و همکاری بین‌تیمی برای محصولات هوش مصنوعی مقیاس‌پذیر.',
      ],
    },
  },
  {
    id: 'ijece-reviewer',
    organization: {
      en: 'Iranian Journal of Electrical and Computer Engineering (IJECE)',
      fa: 'مجله مهندسی برق و کامپیوتر ایران (IJECE)',
    },
    role: { en: 'Peer Reviewer', fa: 'داور علمی مقالات (Reviewer)' },
    period: { en: 'Mar 2026 – Present', fa: 'اسفند ۱۴۰۴ – تاکنون' },
    location: { en: 'Iran', fa: 'ایران' },
    category: 'service',
    bullets: {
      en: [
        'Serve as peer reviewer for submitted manuscripts across electrical engineering, computer engineering, AI, and data-driven research.',
        'Evaluate technical rigor, novelty, clarity, methodological soundness, and practical significance to support editorial decisions.',
      ],
      fa: [
        'داوری مقالات ارسالی در حوزه‌های مهندسی برق، مهندسی کامپیوتر، هوش مصنوعی و پژوهش‌های داده‌محور.',
        'ارزیابی کیفیت فنی، نوآوری، شفافیت علمی، استحکام روش‌شناسی و ارائه بازخورد سازنده جهت ارتقای مقالات.',
      ],
    },
  },
  {
    id: 'tmu-lab',
    organization: {
      en: 'Tarbiat Modares University',
      fa: 'دانشگاه تربیت مدرس',
    },
    role: { en: 'Laboratory Assistant', fa: 'دستیار آزمایشگاه پژوهشی' },
    period: { en: 'Oct 2024 – Oct 2025', fa: 'مهر ۱۴۰۳ – مهر ۱۴۰۴' },
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    category: 'academic',
    bullets: {
      en: [
        'Conducted graduate-level research in data mining and machine learning focused on clustering algorithms, predictive modeling, and high-dimensional analysis.',
        'Performed statistical modeling and experimentation with Pandas, NumPy, and Scikit-learn alongside faculty and researchers.',
        'Co-authored peer-reviewed research papers, technical reports, and academic documentation.',
      ],
      fa: [
        'انجام پژوهش در حوزه داده‌کاوی و یادگیری ماشین با تمرکز بر الگوریتم‌های خوشه‌بندی، مدل‌سازی پیش‌بین و داده‌های با ابعاد بالا.',
        'اجرای آزمایش‌های آماری و آموزش مدل‌ها با Pandas، NumPy و Scikit-learn با همکاری اساتید و پژوهشگران تحصیلات تکمیلی.',
        'مشارکت در نگارش مقالات علمی، گزارش‌های فنی و مستندات پژوهشی.',
      ],
    },
  },
  {
    id: 'tmu-ta',
    organization: {
      en: 'Tarbiat Modares University',
      fa: 'دانشگاه تربیت مدرس',
    },
    role: { en: 'Teaching Assistant', fa: 'دستیار آموزشی (TA)' },
    period: { en: 'Sep 2024 – Sep 2025', fa: 'شهریور ۱۴۰۳ – شهریور ۱۴۰۴' },
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    category: 'academic',
    bullets: {
      en: [
        'Assisted faculty in delivering lectures and seminars in Data Mining and Machine Learning.',
        'Led practical laboratory sessions implementing ML algorithms and debugging Python workflows.',
        'Designed and graded technical assignments while mentoring students during office hours.',
      ],
      fa: [
        'همکاری با اساتید در برگزاری کلاس‌ها و سمینارهای تخصصی داده‌کاوی و یادگیری ماشین.',
        'هدایت جلسات عملی آزمایشگاه برای پیاده‌سازی الگوریتم‌های یادگیری ماشین و رفع اشکال کدهای پایتون.',
        'طراحی و ارزیابی تمرین‌های تخصصی و راهنمایی دانشجویان در ساعات مشاوره.',
      ],
    },
  },
  {
    id: 'mydigipay',
    organization: { en: 'MyDigiPay', fa: 'دیجی‌پی (MyDigiPay)' },
    role: { en: 'Test Automation Engineer', fa: 'مهندس اتوماسیون تست' },
    period: { en: 'Jul 2024 – Feb 2026', fa: 'تیر ۱۴۰۳ – بهمن ۱۴۰۴' },
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    category: 'industry',
    bullets: {
      en: [
        'Architected automated testing frameworks for mission-critical financial APIs using Robot Framework and Python.',
        'Built functional, reliability, and performance validation suites that expanded coverage and reduced production defects.',
        'Partnered with backend engineering teams to reproduce, document, and resolve defects across microservices.',
      ],
      fa: [
        'طراحی و پیاده‌سازی فریم‌ورک‌های تست خودکار برای APIهای حساس مالی با استفاده از Robot Framework و Python.',
        'توسعه مجموعه‌های تست عملکردی، پایداری و کارایی برای افزایش پوشش تست و کاهش خطاهای محیط عملیاتی.',
        'همکاری نزدیک با تیم‌های توسعه جهت شناسایی، مستندسازی و رفع باگ‌ها در سرویس‌های متعدد.',
      ],
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'tmu-msc',
    institution: {
      en: 'Tarbiat Modares University',
      fa: 'دانشگاه تربیت مدرس',
    },
    degree: {
      en: 'MSc in Computer Science (Data Mining)',
      fa: 'کارشناسی ارشد علوم کامپیوتر (گرایش داده‌کاوی)',
    },
    period: '2022–2025',
    location: { en: 'Tehran, Iran', fa: 'تهران، ایران' },
    thesis: {
      en: 'Enhanced MOGA-DBSCAN: Improving Clustering Quality through Density-Adjusted Outlier Index and Voronoi-Based Search Space Optimization',
      fa: 'بهبود کیفیت خوشه‌بندی در MOGA-DBSCAN از طریق شاخص پرت تعدیل‌شده با چگالی و بهینه‌سازی فضای جستجو مبتنی بر ورونوی',
    },
    notes: {
      en: [
        'Achieved ~15% clustering accuracy gain on benchmark datasets; findings published in MLKD 2024 (Top Paper) and Journal of Mathematical Modelling.',
        'Academic Email: eyvazi_hoseyn@modares.ac.ir',
      ],
      fa: [
        'دستیابی به حدود ۱۵٪ بهبود دقت خوشه‌بندی در دیتاست‌های معیار و انتشار نتایج در کنفرانس MLKD 2024 (مقاله برتر) و ژورنال مدل‌سازی ریاضی.',
        'ایمیل دانشگاهی: eyvazi_hoseyn@modares.ac.ir',
      ],
    },
  },
  {
    id: 'mahallat-bsc',
    institution: {
      en: 'State University of Mahallat',
      fa: 'دانشگاه دولتی محلات',
    },
    degree: {
      en: 'BSc in Computer Science',
      fa: 'کارشناسی علوم کامپیوتر',
    },
    period: '2018–2022',
    location: { en: 'Mahallat, Iran', fa: 'محلات، ایران' },
    notes: {
      en: ['1st ranked student'],
      fa: ['دانشجوی رتبه اول'],
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    title: { en: 'Programming Languages', fa: 'زبان‌های برنامه‌نویسی' },
    items: ['Python (Expert)', 'JavaScript (Intermediate)', 'SQL'],
  },
  {
    id: 'ml-core',
    title: { en: 'Data Science & Classical ML', fa: 'علم داده و یادگیری ماشین' },
    items: [
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'XGBoost',
      'LightGBM',
      'DBSCAN & Genetic Algorithms',
      'Matplotlib / Seaborn / Plotly',
    ],
  },
  {
    id: 'dl-nlp',
    title: { en: 'Deep Learning, NLP & RAG', fa: 'یادگیری عمیق، NLP و RAG' },
    items: [
      'PyTorch',
      'TensorFlow & Keras',
      'Hugging Face Transformers',
      'RAG Pipelines & Vector Retrieval',
      'BERT / GPT',
      'spaCy & NLTK',
    ],
  },
  {
    id: 'vision-speech',
    title: { en: 'Computer Vision & Speech AI', fa: 'بینایی ماشین و هوش صوتی' },
    items: [
      'U-Net Segmentation',
      'YOLO & Vision Transformers',
      'MediaPipe Pose Estimation',
      'OpenCV & OCR',
      'Librosa (MFCCs / Spectrograms)',
      'Coqui-TTS / STT / Voice Cloning',
    ],
  },
  {
    id: 'mlops',
    title: { en: 'Data Engineering, MLOps & QA', fa: 'مهندسی داده، MLOps و تست' },
    items: [
      'Apache NiFi',
      'FastAPI',
      'Docker & Compose',
      'MLflow & Weights & Biases',
      'Git & GitHub Actions',
      'Robot Framework & API Testing',
    ],
  },
];

export const CERTIFICATE = {
  title: { en: 'Advanced React', fa: 'ری‌اکت پیشرفته (Advanced React)' },
  issuer: 'Coursera',
  verificationCode: 'M7E6MNLZZRQM',
  verificationUrl: 'https://www.coursera.org/account/accomplishments/verify/M7E6MNLZZRQM',
};

export const SPOKEN_LANGUAGES = [
  {
    name: { en: 'Persian', fa: 'فارسی' },
    level: { en: 'Native', fa: 'زبان مادری' },
  },
  {
    name: { en: 'English', fa: 'انگلیسی' },
    level: {
      en: 'Professional Working Proficiency (Technical Reading & Writing)',
      fa: 'تسلط حرفه‌ای کاری (مطالعه و نگارش مقالات فنی)',
    },
  },
  {
    name: { en: 'Turkish', fa: 'ترکی' },
    level: { en: 'Conversational', fa: 'مکالمه' },
  },
];

export const UI_COPY = {
  nav: {
    publications: { en: 'Publications', fa: 'مقالات' },
    projects: { en: 'Projects', fa: 'پروژه‌ها' },
    experience: { en: 'Experience', fa: 'سوابق' },
    skills: { en: 'Skills', fa: 'مهارت‌ها' },
    contact: { en: 'Contact', fa: 'تماس' },
    downloadCv: { en: 'Download CV', fa: 'دانلود رزومه' },
    menu: { en: 'Menu', fa: 'منو' },
  },
  hero: {
    downloadCvPdf: { en: 'Download CV (PDF)', fa: 'دانلود فایل رزومه (PDF)' },
    viewGithub: { en: 'GitHub', fa: 'گیتهاب' },
    viewScholar: { en: 'Google Scholar', fa: 'گوگل اسکالر' },
    getInTouch: { en: 'Contact', fa: 'ارتباط مستقیم' },
  },
  sections: {
    publicationsIndex: { en: '01. Publications & Research', fa: '۰۱. مقالات و دستاوردهای پژوهشی' },
    publicationsDesc: {
      en: 'Peer-reviewed journal articles, international conference papers, and preprints across machine learning, clustering, evolutionary optimization, and applied AI.',
      fa: 'مقالات منتشرشده در ژورنال‌های علمی، کنفرانس‌های بین‌المللی و پیش‌انتشارها در حوزه‌های یادگیری ماشین، خوشه‌بندی، بهینه‌سازی تکاملی و هوش مصنوعی کاربردی.',
    },
    projectsIndex: { en: '02. Selected Projects & Open Source', fa: '۰۲. پروژه‌های شاخص و مخازن متن‌باز' },
    projectsDesc: {
      en: 'Applied AI engineering across clustering research, computer vision, NLP, speech AI, production FastAPI deployment, and seven open-source educational booklets.',
      fa: 'پروژه‌های کاربردی هوش مصنوعی در خوشه‌بندی، بینایی ماشین، پردازش زبان طبیعی، هوش صوتی، استقرار مدل با FastAPI و هفت مخزن آموزشی متن‌باز.',
    },
    experienceIndex: { en: '02. Experience, Service & Education', fa: '۰۲. سوابق شغلی، داوری علمی و تحصیلات' },
    experienceDesc: {
      en: 'Industry data science, RAG & data engineering, academic research and teaching at Tarbiat Modares University, and peer review for IJECE.',
      fa: 'تجربه صنعتی در علم داده و سامانه‌های RAG، پژوهش و تدریس در دانشگاه تربیت مدرس و داوری علمی در مجله IJECE.',
    },
    skillsIndex: { en: '03. Technical Stack & Credentials', fa: '۰۳. مهارت‌های فنی، گواهی‌نامه و زبان‌ها' },
    contactIndex: { en: '04. Contact & Deployment', fa: '۰۴. راه‌های ارتباطی' },
    contactHeading: {
      en: 'Open to AI research collaborations and high-impact data science roles.',
      fa: 'آماده همکاری در پژوهش‌های هوش مصنوعی و موقعیت‌های تخصصی علم داده.',
    },
  },
  filters: {
    all: { en: 'All', fa: 'همه' },
    journal: { en: 'Journals', fa: 'ژورنال‌ها' },
    conference: { en: 'Conferences', fa: 'کنفرانس‌ها' },
    preprint: { en: 'Preprints', fa: 'پیش‌انتشارها' },
    research: { en: 'Research & ML', fa: 'پژوهش و ML' },
    vision: { en: 'Computer Vision', fa: 'بینایی ماشین' },
    nlp: { en: 'NLP', fa: 'پردازش زبان' },
    speech: { en: 'Speech AI', fa: 'هوش صوتی' },
    mlops: { en: 'MLOps & Data', fa: 'MLOps و داده' },
  },
  actions: {
    copyBibtex: { en: 'Copy BibTeX', fa: 'کپی BibTeX' },
    copiedBibtex: { en: 'BibTeX copied to clipboard', fa: 'استناد BibTeX در حافظه کپی شد' },
    copiedEmail: { en: 'Copied to clipboard', fa: 'در حافظه کپی شد' },
    details: { en: 'Read abstract', fa: 'خلاصه پژوهش' },
    hideDetails: { en: 'Hide abstract', fa: 'بستن خلاصه' },
    inspectProject: { en: 'Inspect architecture', fa: 'مشاهده جزئیات' },
    close: { en: 'Close', fa: 'بستن' },
    openGithub: { en: 'View on GitHub', fa: 'مشاهده در گیتهاب' },
    verifyCertificate: { en: 'Verify credential', fa: 'استعلام گواهی‌نامه' },
    copy: { en: 'Copy', fa: 'کپی' },
    careerColumn: { en: 'Career & Academic Service', fa: 'سوابق شغلی و داوری علمی' },
    industryColumn: { en: 'Industry Experience', fa: 'سوابق شغلی (غیرآکادمیک)' },
    academicColumn: { en: 'Academic & Research Experience', fa: 'سوابق آکادمیک و پژوهشی' },
    educationColumn: { en: 'Education', fa: 'تحصیلات دانشگاهی' },
    thesisLabel: { en: 'MSc Thesis', fa: 'عنوان پایان‌نامه ارشد' },
    certificatesLabel: { en: 'Certificate', fa: 'گواهی‌نامه' },
    languagesLabel: { en: 'Languages', fa: 'زبان‌ها' },
  },
};
