// Arabic text for /ar. Facts, order and links come from portfolio.json; only the wording lives here.
// A new project needs an entry in PROJECTS_AR, or the build stops.
import type { ProjectKind } from '@/lib/portfolio';

export const KIND_LABELS_AR: Record<ProjectKind, string> = {
  group: 'مجموعات المشاريع',
  dashboard: 'لوحات التحكم',
  landing: 'صفحات الهبوط',
};

export const SERVICES_AR = [
  { title: 'لوحات تحكم كبيرة', text: 'لوحات تدير ملايين السجلات، مع جداول كبيرة ومراحل موافقة وصلاحيات دقيقة لكل دور.' },
  { title: 'أنظمة فورية', text: 'محادثة مباشرة وتذاكر دعم عبر WebSocket، مربوطة بأكثر من 10 منصات تعمل فعلياً.' },
  { title: 'حل المشكلات', text: 'أقسم المشكلة إلى أجزاء صغيرة، أجد السبب الحقيقي، ثم أصلحه في مكانه.' },
  { title: 'واجهات عربية ومتعددة اللغات', text: 'العربية والإنجليزية والسورانية والكرمانجية من شيفرة واحدة، بالاتجاهين.' },
  { title: 'من التصميم إلى الإطلاق', text: 'أحول التصميم إلى مكونات متجاوبة قابلة لإعادة الاستخدام، سريعة ومناسبة لمحركات البحث.' },
  { title: 'تطوير متكامل عند الحاجة', text: 'أبني واجهات برمجية باستخدام Node.js وNestJS وPrisma مع PostgreSQL وMySQL وMongoDB.' },
];

/** keyed by the company name in portfolio.json */
export const JOBS_AR: Record<string, { dates: string; points: string[] }> = {
  StarSphere: {
    dates: 'أيلول 2025 – الآن',
    points: [
      'بناء لوحات تحكم وصفحات هبوط متجاوبة لمنصات عملاء الشركة، منها RCCM وريادة وصفحة كروات',
      'بناء لوحة الموظفين وحزمة الويب SDK لنظام الدعم الفني، وهو منصة تواصل فوري مع العملاء',
      'العمل مع المصممين على واجهات دقيقة تعمل على كل المتصفحات والأجهزة',
    ],
  },
  'LightRing Technology': {
    dates: 'تموز 2025 – آب 2025',
    points: [
      'بناء لوحة وزارة التعليم العالي لأكثر من 1.5 مليون سجل وأكثر من 50 دوراً',
      'تطوير مكونات واجهة قابلة لإعادة الاستخدام للوحات الداخلية، منها EPMS',
    ],
  },
  'The Golden Castle': {
    dates: 'شباط 2025 – تموز 2025',
    points: [
      'بناء أرشيف وثائق غرفة تجارة بغداد: أكثر من 85 ألف سجل و8 مستويات صلاحية',
      'تطوير واجهات تفاعلية متجاوبة وتحسين أداء الموقع وظهوره في محركات البحث',
    ],
  },
};

/** keyed by project slug */
export const PROJECTS_AR: Record<string, { title: string; text: string; parts?: string }> = {
  'technical-support-system': { title: 'نظام الدعم الفني', text: 'منصة تواصل فوري مع العملاء: محادثة مباشرة وتذاكر، مربوطة بأكثر من 10 منصات وبأربع لغات.', parts: 'لوحة الموظفين، حزمة الويب SDK، صفحة الهبوط' },
  riyada: { title: 'ريادة', text: 'منصة مديرية ريادة الأعمال: بيانات أكثر من 500 ألف مستخدم وأكثر من 15 مستوى صلاحية.', parts: 'لوحة الإدارة، صفحة الهبوط' },
  ocean: { title: 'Ocean', text: 'مساحة عمل مفتوحة المصدر تعطي أدوات الذكاء الاصطناعي البرمجية المهام والذاكرة والقواعد نفسها، على جهازك.', parts: 'مساحة العمل وسطر الأوامر، تطبيق سطح المكتب، خوادم MCP' },
  'dashboard-entrepreneurship': { title: 'لوحة ريادة الأعمال', text: 'وزارة التعليم العالي: أكثر من 1.5 مليون سجل للطلبة والمشاريع، وأكثر من 50 دوراً.' },
  'archive-documents': { title: 'أرشيف الوثائق', text: 'غرفة تجارة بغداد: أكثر من 85 ألف سجل للمستوردين والمصدرين مع بحث سريع.' },
  'hospital-system': { title: 'نظام المستشفى', text: 'جرد بمسح رمز QR لأكثر من 200 غرفة، مع صلاحيات لأكثر من 15 قسماً.' },
  'tajer-baghdad': { title: 'تاجر بغداد', text: 'بوابة شهادة المنشأ لتجار بغداد، بواجهة عربية من اليمين إلى اليسار.' },
  'epms-dashboard': { title: 'لوحة EPMS', text: 'إدارة مشاريع حاضنة شركات ناشئة: تقديم المشاريع ومراجعتها وخطط العمل.' },
  'dynamic-resume-platform': { title: 'منصة السيرة الذاتية', text: 'صفحة سيرة ذاتية تُملأ من واجهة برمجية، مع لوحة لتعديل المحتوى.' },
  'karwatt-taxi': { title: 'كروات تاكسي', text: 'صفحة هبوط متجاوبة لمنصة تاكسي كهربائي بالكامل.' },
};

/** keyed by the group label in portfolio.json */
export const SKILLS_AR: Record<string, string> = {
  'Front-end': 'الواجهات الأمامية',
  'Back-end': 'الخوادم',
  Databases: 'قواعد البيانات',
  Languages: 'لغات البرمجة',
  'UI Libraries': 'مكتبات الواجهات',
  Localization: 'تعدد اللغات',
  Tools: 'الأدوات',
};
