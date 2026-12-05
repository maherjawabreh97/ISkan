import type { Locale } from "../i18n"

export interface AdminDict {
  brand: string
  login: {
    title: string
    subtitle: string
    username: string
    password: string
    submit: string
    error: string
    rateLimit: string
    blocked: string
    hint: string
    privacyLink: string
  }
  nav: {
    dashboard: string
    properties: string
    submissions: string
    testimonials: string
    users: string
    security: string
    accounts: string
    settings: string
    viewSite: string
    signOut: string
  }
  roles: Record<"admin" | "editor" | "viewer", string>
  common: {
    save: string
    saving: string
    cancel: string
    back: string
    edit: string
    delete: string
    create: string
    actions: string
    confirmDelete: string
    optional: string
    none: string
    status: string
    role: string
    username: string
    name: string
    password: string
    newPassword: string
    leaveBlank: string
    createdAt: string
    signedInAs: string
  }
  dashboard: {
    title: string
    subtitle: string
    totalProperties: string
    forSale: string
    forRent: string
    totalUsers: string
    recent: string
    empty: string
    addProperty: string
    manageProperties: string
    manageUsers: string
    welcome: string
  }
  properties: {
    title: string
    subtitle: string
    add: string
    edit: string
    empty: string
    emptyDesc: string
    image: string
    property: string
    purpose: string
    price: string
    city: string
    featured: string
    yes: string
    no: string
    deleted: string
    saved: string
    citizenship: string
    featuredMark: string
    featuredUnmark: string
    featuredBulkHint: string
  }
  submissions: {
    title: string
    subtitle: string
    statusPending: string
    statusApproved: string
    statusRejected: string
    empty: string
    emptyDesc: string
    contact: string
    phone: string
    email: string
    listing: string
    price: string
    city: string
    type: string
    purpose: string
    photos: string
    videos: string
    address: string
    description: string
    submittedAt: string
    approve: string
    reject: string
    confirmReject: string
    openProperty: string
    details: string
  }
  testimonials: {
    title: string
    subtitle: string
    statusPending: string
    statusApproved: string
    empty: string
    emptyDesc: string
    notFound: string
    review: string
    submittedAt: string
    approve: string
    delete: string
    confirmDelete: string
  }
  form: {
    basicSection: string
    pricingSection: string
    detailsSection: string
    mediaSection: string
    contentSection: string
    amenitiesSection: string
    advertiserSection: string
    advertiserNameAr: string
    advertiserNameEn: string
    advertiserWhatsapp: string
    advertiserPhone: string
    advertiserEmail: string
    locationSection: string
    locationEnable: string
    locationHint: string
    locationPick: string
    locationMyLocation: string
    locationClear: string
    locationLabelPlaceholder: string
    purpose: string
    propertyType: string
    city: string
    price: string
    currency: string
    pricePerMonth: string
    bedrooms: string
    bathrooms: string
    livingRooms: string
    area: string
    netArea: string
    parking: string
    yearBuilt: string
    floor: string
    citizenshipEligible: string
    citizenshipHint: string
    featured: string
    nameAr: string
    nameEn: string
    descriptionAr: string
    descriptionEn: string
    requirementsAr: string
    requirementsEn: string
    floorLabelAr: string
    floorLabelEn: string
    amenities: string
    existingImages: string
    uploadImages: string
    removeImage: string
    imagesHelp: string
    noImages: string
    videoSection: string
    existingVideos: string
    uploadVideos: string
    removeVideo: string
    videosHelp: string
    noVideos: string
  }
  users: {
    title: string
    subtitle: string
    add: string
    edit: string
    empty: string
    lastAdminError: string
    selfError: string
    passwordHint: string
    saved: string
    deleted: string
  }
  security: {
    title: string
    subtitle: string
    policy: string
    bannedTitle: string
    bannedEmpty: string
    eventsTitle: string
    eventsEmpty: string
    ip: string
    reason: string
    bannedAt: string
    expires: string
    permanent: string
    unban: string
    actions: string
    type: string
    when: string
    user: string
    unbanned: string
    reasons: Record<string, string>
    eventTypes: Record<string, string>
  }
  settings: {
    settingsTitle: string
    settingsSubtitle: string
    passwordTitle: string
    passwordIntro: string
    passwordCurrent: string
    passwordNew: string
    passwordConfirm: string
    passwordSave: string
    passwordOk: string
    passwordErrorCurrent: string
    passwordErrorConfirm: string
    passwordErrorShort: string
    passwordErrorWeak: string
    sessionTitle: string
    sessionNote: string
    sessionUser: string
    sessionRole: string
  },
  accounts: {
    title: string
    subtitle: string
    separationNote: string
    tabAccounts: string
    tabRevisions: string
    tabReports: string
    empty: string
    identity: string
    gender: string
    nationality: string
    joined: string
    lastLogin: string
    never: string
    activate: string
    suspend: string
    restore: string
    statusActive: string
    statusPending: string
    statusSuspended: string
    verificationOpen: string
    verificationSends: string
    revisionsTitle: string
    revisionsEmpty: string
    revisionsHint: string
    approve: string
    reject: string
    proposed: string
    reportsTitle: string
    reportsEmpty: string
    reporter: string
    reason: string
    details: string
    target: string
    resolve: string
    listingsOwned: string
    erase: string
    eraseConfirm: string
  }
  errors: {
    forbidden: string
    notFound: string
  }
}

const ar: AdminDict = {
  brand: "لوحة التحكم",
  login: {
    title: "تسجيل دخول المسؤول",
    subtitle: "أدخل بياناتك للوصول إلى لوحة التحكم",
    username: "اسم المستخدم",
    password: "كلمة السر",
    submit: "دخول",
    error: "اسم المستخدم أو كلمة السر غير صحيحة.",
    rateLimit:
      "محاولات دخول كثيرة خاطئة. الرجاء المحاولة بعد بضع دقائق.",
    blocked:
      "تم حظر عنوان IP الخاص بك بسبب محاولات دخول خاطئة متكررة أو نشاط آلي.",
    hint: "بيانات الدخول المحلية من ADMIN_USERNAME و ADMIN_PASSWORD",
    privacyLink: "سياسة الخصوصية",
  },
  nav: {
    dashboard: "نظرة عامة",
    properties: "العقارات",
    submissions: "طلبات الإعلانات",
    testimonials: "التعليقات",
    users: "المستخدمون",
    security: "الحماية",
    settings: "الإعدادات",
    accounts: "حسابات المعلنين",
    viewSite: "عرض الموقع",
    signOut: "خروج",
  },
  roles: {
    admin: "مسؤول",
    editor: "محرّر",
    viewer: "مشاهد",
  },
  common: {
    save: "حفظ",
    saving: "جارٍ الحفظ…",
    cancel: "إلغاء",
    back: "رجوع",
    edit: "تعديل",
    delete: "حذف",
    create: "إضافة",
    actions: "إجراءات",
    confirmDelete: "هل أنت متأكد من الحذف؟ لا يمكن التراجع.",
    optional: "اختياري",
    none: "—",
    status: "الحالة",
    role: "الدور",
    username: "اسم المستخدم",
    name: "الاسم",
    password: "كلمة السر",
    newPassword: "كلمة سر جديدة",
    leaveBlank: "اتركه فارغاً للإبقاء على كلمة السر الحالية",
    createdAt: "تاريخ الإنشاء",
    signedInAs: "مسجّل الدخول باسم",
  },
  dashboard: {
    title: "نظرة عامة",
    subtitle: "ملخص سريع لموقع إسكان",
    totalProperties: "إجمالي العقارات",
    forSale: "للبيع",
    forRent: "للإيجار",
    totalUsers: "المستخدمون",
    recent: "أحدث العقارات",
    empty: "لا توجد عقارات بعد.",
    addProperty: "إضافة عقار",
    manageProperties: "إدارة العقارات",
    manageUsers: "إدارة المستخدمين",
    welcome: "أهلاً بك",
  },
  properties: {
    title: "العقارات",
    subtitle: "أضف وعدّل واستعرض كل الإعلانات",
    add: "إعلان جديد",
    edit: "تعديل العقار",
    empty: "لا توجد عقارات",
    emptyDesc: "ابدأ بإضافة أول إعلان من الزر أعلاه.",
    image: "الصورة",
    property: "العقار",
    purpose: "الغرض",
    price: "السعر",
    city: "المدينة",
    featured: "مميّز",
    yes: "نعم",
    no: "لا",
    deleted: "تم حذف العقار.",
    saved: "تم حفظ العقار.",
    citizenship: "الجنسية",
    featuredMark: "إضافة للمميّز",
    featuredUnmark: "إزالة من المميّز",
    featuredBulkHint:
      "حدّد عقاراً أو أكثر من الجدول ثم اختر إضافة أو إزالة من المميّز. العقارات المميّزة تظهر في قسم «عقارات مميزة» بالصفحة الرئيسية.",
  },
  submissions: {
    title: "طلبات الإعلانات",
    subtitle: "الإعلانات المُرسَلة من الزوار بانتظار المراجعة",
    statusPending: "قيد المراجعة",
    statusApproved: "منشور",
    statusRejected: "مرفوض",
    empty: "لا توجد طلبات",
    emptyDesc:
      "ستظهر هنا الإعلانات التي يرسلها الزوار من صفحة «أضف عقارك».",
    contact: "بيانات المُرسِل",
    phone: "الهاتف",
    email: "البريد الإلكتروني",
    listing: "العقار",
    price: "السعر",
    city: "المنطقة",
    type: "النوع",
    purpose: "الغرض",
    photos: "الصور",
    videos: "الفيديو",
    address: "العنوان",
    description: "الوصف",
    submittedAt: "أُرسل",
    approve: "موافقة ونشر",
    reject: "رفض",
    confirmReject: "رفض هذا الإعلان وحذف صوره؟",
    openProperty: "فتح العقار",
    details: "التفاصيل",
  },
  testimonials: {
    title: "التعليقات",
    subtitle: "تعليقات الزوار بانتظار الموافقة",
    statusPending: "قيد المراجعة",
    statusApproved: "منشور",
    empty: "لا توجد تعليقات",
    emptyDesc:
      "ستظهر هنا التعليقات التي يضيفها الزوار من الصفحة الرئيسية.",
    notFound: "التعليق غير موجود.",
    review: "التعليق",
    submittedAt: "أُضيف",
    approve: "موافقة ونشر",
    delete: "حذف",
    confirmDelete: "حذف هذا التعليق نهائياً؟",
  },
  form: {
    basicSection: "المعلومات الأساسية",
    pricingSection: "السعر والإيجار",
    detailsSection: "التفاصيل",
    mediaSection: "الصور",
    contentSection: "المحتوى",
    amenitiesSection: "الخدمات",
    advertiserSection: "بيانات المعلن",
    advertiserNameAr: "اسم المعلن (عربي)",
    advertiserNameEn: "اسم المعلن (إنجليزي)",
    advertiserWhatsapp: "رقم واتساب المعلن",
    advertiserPhone: "رقم هاتف المعلن",
    advertiserEmail: "بريد المعلن",
    locationSection: "الموقع على الخريطة",
    locationEnable: "تحديد موقع العقار على الخريطة",
    locationHint: "اختياري — اضغط على الخريطة لتحديد الموقع بدقة، أو استخدم زر موقعي الحالي.",
    locationPick: "اضغط على الخريطة لتغيير الموقع",
    locationMyLocation: "استخدم موقعي الحالي",
    locationClear: "إزالة الموقع",
    locationLabelPlaceholder: "وصف مختصر للموقع (اختياري) — مثال: بجانب مركز مول كايا شاهير",
    purpose: "الغرض",
    propertyType: "نوع العقار",
    city: "المدينة",
    price: "السعر",
    currency: "العملة",
    pricePerMonth: "إيجار شهري",
    bedrooms: "عدد الغرف",
    bathrooms: "عدد الحمّامات",
    livingRooms: "عدد الصالات",
    area: "المساحة الإجمالية (م²)",
    netArea: "المساحة الصافية (م²)",
    parking: "مواقف السيارات",
    yearBuilt: "سنة البناء",
    floor: "الطابق",
    citizenshipEligible: "مناسب للجنسية",
    citizenshipHint: "يُستخدم عادةً لعقارات البيع فقط.",
    featured: "عقار مميّز",
    nameAr: "العنوان (عربي)",
    nameEn: "العنوان (إنجليزي)",
    descriptionAr: "الوصف (عربي)",
    descriptionEn: "الوصف (إنجليزي)",
    requirementsAr: "المتطلبات (عربي)",
    requirementsEn: "المتطلبات (إنجليزي)",
    floorLabelAr: "وصف الطابق (عربي)",
    floorLabelEn: "وصف الطابق (إنجليزي)",
    amenities: "الخدمات المتوفرة",
    existingImages: "الصور الحالية",
    uploadImages: "رفع صور الغرف",
    removeImage: "حذف هذه الصورة",
    imagesHelp: "يمكنك اختيار عدة صور (JPG، PNG، WEBP). تُزال بيانات GPS تلقائياً. الحد 8 ميغابايت للصورة.",
    noImages: "لا توجد صور بعد.",
    videoSection: "الفيديو",
    existingVideos: "الفيديوهات الحالية",
    uploadVideos: "ارفع فيديو",
    removeVideo: "إزالة الفيديو",
    videosHelp: "MP4 أو WEBM أو MOV، الحد 50 ميغابايت. أزل بيانات الموقع من الفيديو قبل رفعه.",
    noVideos: "لا توجد فيديوهات بعد.",
  },
  users: {
    title: "المستخدمون والأدوار",
    subtitle: "أضف المستخدمين وحدّد صلاحياتهم",
    add: "مستخدم جديد",
    edit: "تعديل المستخدم",
    empty: "لا يوجد مستخدمون.",
    lastAdminError: "لا يمكن حذف آخر مسؤول.",
    selfError: "لا يمكنك حذف حسابك الحالي.",
    passwordHint: "6 أحرف على الأقل.",
    saved: "تم حفظ المستخدم.",
    deleted: "تم حذف المستخدم.",
  },
  security: {
    title: "الحماية",
    subtitle: "عنوان IP المحظورة وسجل محاولات الدخول",
    policy:
      "يُحظر أي عنوان IP بعد {count} محاولات دخول خاطئة، وتُسجَّل كل المحاولات. يمكنك رفع الحظر يدوياً من هنا.",
    bannedTitle: "عناوين IP المحظورة",
    bannedEmpty: "لا توجد عناوين محظورة حالياً.",
    eventsTitle: "أحدث الأحداث",
    eventsEmpty: "لا توجد أحداث مسجّلة.",
    ip: "عنوان IP",
    reason: "السبب",
    bannedAt: "تاريخ الحظر",
    expires: "ينتهي",
    permanent: "دائم",
    unban: "رفع الحظر",
    actions: "إجراءات",
    type: "النوع",
    when: "الوقت",
    user: "المستخدم",
    unbanned: "تم رفع الحظر.",
    reasons: {
      too_many_failures: "محاولات خاطئة متكررة",
      honeypot: "نشاط آلي (حقل مخفي)",
      captcha: "فشل التحقق الأمني",
      manual: "حظر يدوي",
    },
    eventTypes: {
      login_success: "دخول ناجح",
      login_failure: "محاولة فاشلة",
      ip_banned: "حظر IP",
      ip_unbanned: "رفع حظر",
      bot_blocked: "منع بوت",
      manage_failed: "فشل إدارة إعلان",
      listing_removed: "حذف إعلان بالمعلن",
      account_activated: "تفعيل حساب معلن",
      account_suspended: "إيقاف حساب معلن",
      account_deleted: "حذف حساب معلن",
    },
  },
  settings: {
    settingsTitle: "إعدادات الحساب",
    settingsSubtitle: "غيّر كلمة المرور وتابع حالة جلستك.",
    passwordTitle: "تغيير كلمة المرور",
    passwordIntro: "استخدم كلمة مرور طويلة لا تظهر في أي مكان آخر. لا تشاركها مع أحد.",
    passwordCurrent: "كلمة المرور الحالية",
    passwordNew: "كلمة المرور الجديدة",
    passwordConfirm: "تأكيد كلمة المرور",
    passwordSave: "حفظ كلمة المرور",
    passwordOk: "تم تغيير كلمة المرور.",
    passwordErrorCurrent: "كلمة المرور الحالية غير صحيحة.",
    passwordErrorConfirm: "كلمتا المرور غير متطابقتين.",
    passwordErrorShort: "كلمة المرور قصيرة جداً.",
    passwordErrorWeak: "هذه كلمة مرور شائعة، اختار وحدة أقوى.",
    sessionTitle: "الجلسة الحالية",
    sessionNote: "كلمة المرور محفوظة مشفّرة، والجلسة تنتهي تلقائياً بعد 24 ساعة.",
    sessionUser: "المستخدم",
    sessionRole: "الصلاحية",
  },
  accounts: {
    title: "حسابات المعلنين",
    subtitle:
      "الحسابات المنشأة من الموقع. منفصلة تماماً عن حسابات الأدمن ولا تملك أي صلاحية على اللوحة.",
    separationNote:
      "هالقسم محفوظ بقاعدة بيانات منفصلة (D1) عن حسابات الأدمن (Supabase). ما في أي سكربت بيوصل من حساب معلن للوحة التحكم.",
    tabAccounts: "الحسابات",
    tabRevisions: "طلبات التعديل",
    tabReports: "البلاغات",
    empty: "ما في أي حساب مسجّل بعد.",
    identity: "البريد أو الهاتف",
    gender: "الجنس",
    nationality: "الجنسية",
    joined: "تاريخ التسجيل",
    lastLogin: "آخر دخول",
    never: "لم يسجّل دخول بعد",
    activate: "تفعيل",
    suspend: "إيقاف",
    restore: "إرجاع",
    statusActive: "مفعّل",
    statusPending: "بانتظار التأكيد",
    statusSuspended: "موقوف",
    verificationOpen: "في كود تأكيد مفتوح",
    verificationSends: "رسالة التأكيد",
    revisionsTitle: "طلبات تعديل على إعلانات منشورة",
    revisionsEmpty: "لا توجد طلبات تعديل معلّقة.",
    revisionsHint:
      "يظل الإعلان ظاهراً بحالته الحالية حتى تعتمد التعديل — لن يُنزل الإعلان أثناء المراجعة.",
    approve: "اعتماد التعديل",
    reject: "رفض",
    proposed: "المقترح",
    reportsTitle: "بلاغات المستخدمين",
    reportsEmpty: "لا توجد بلاغات مفتوحة.",
    reporter: "البلاغ عنه",
    reason: "السبب",
    details: "التفاصيل",
    target: "الحساب المُبلّغ عنه",
    resolve: "إغلاق البلاغ",
    listingsOwned: "إعلانات",
    erase: "حذف الحساب",
    eraseConfirm:
      "حذف الحساب نهائياً؟ لن تُحذف إعلاناته المنشورة، لكن سيُلغى ارتباطها بالحساب.",
  },
  errors: {
    forbidden: "ليس لديك صلاحية للوصول إلى هذه الصفحة.",
    notFound: "العنصر غير موجود.",
  },
}

const en: AdminDict = {
  brand: "Dashboard",
  login: {
    title: "Admin sign in",
    subtitle: "Enter your credentials to access the dashboard",
    username: "Username",
    password: "Password",
    submit: "Sign in",
    error: "Invalid username or password.",
    rateLimit:
      "Too many failed sign-in attempts. Please try again in a few minutes.",
    blocked:
      "Your IP address has been blocked due to repeated failed sign-ins or automated activity.",
    hint: "Local sign-in is seeded from ADMIN_USERNAME / ADMIN_PASSWORD",
    privacyLink: "Privacy Policy",
  },
  nav: {
    dashboard: "Overview",
    properties: "Properties",
    submissions: "Listing requests",
    testimonials: "Testimonials",
    users: "Users",
    security: "Security",
    settings: "Settings",
    accounts: "Advertisers",
    viewSite: "View site",
    signOut: "Sign out",
  },
  roles: {
    admin: "Admin",
    editor: "Editor",
    viewer: "Viewer",
  },
  common: {
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    back: "Back",
    edit: "Edit",
    delete: "Delete",
    create: "Add",
    actions: "Actions",
    confirmDelete: "Are you sure? This cannot be undone.",
    optional: "optional",
    none: "—",
    status: "Status",
    role: "Role",
    username: "Username",
    name: "Name",
    password: "Password",
    newPassword: "New password",
    leaveBlank: "Leave blank to keep the current password",
    createdAt: "Created",
    signedInAs: "Signed in as",
  },
  dashboard: {
    title: "Overview",
    subtitle: "A quick summary of Iskan",
    totalProperties: "Total properties",
    forSale: "For sale",
    forRent: "For rent",
    totalUsers: "Users",
    recent: "Latest properties",
    empty: "No properties yet.",
    addProperty: "Add property",
    manageProperties: "Manage properties",
    manageUsers: "Manage users",
    welcome: "Welcome",
  },
  properties: {
    title: "Properties",
    subtitle: "Add, edit and browse all listings",
    add: "New listing",
    edit: "Edit property",
    empty: "No properties",
    emptyDesc: "Start by adding your first listing above.",
    image: "Image",
    property: "Property",
    purpose: "Purpose",
    price: "Price",
    city: "District",
    featured: "Featured",
    yes: "Yes",
    no: "No",
    deleted: "Property deleted.",
    saved: "Property saved.",
    citizenship: "Citizenship",
    featuredMark: "Mark as featured",
    featuredUnmark: "Remove from featured",
    featuredBulkHint:
      "Select one or more listings in the table, then mark or unmark them as featured. Featured listings appear in the homepage featured section.",
  },
  submissions: {
    title: "Listing requests",
    subtitle: "Visitor-submitted listings awaiting review",
    statusPending: "Pending",
    statusApproved: "Published",
    statusRejected: "Rejected",
    empty: "No requests",
    emptyDesc:
      'Listings submitted from the public "List your property" page will appear here.',
    contact: "Sender",
    phone: "Phone",
    email: "Email",
    listing: "Property",
    price: "Price",
    city: "District",
    type: "Type",
    purpose: "Purpose",
    photos: "Photos",
    videos: "Videos",
    address: "Address",
    description: "Description",
    submittedAt: "Submitted",
    approve: "Approve & publish",
    reject: "Reject",
    confirmReject: "Reject this listing and delete its photos?",
    openProperty: "Open property",
    details: "Details",
  },
  testimonials: {
    title: "Testimonials",
    subtitle: "Visitor reviews awaiting approval",
    statusPending: "Pending",
    statusApproved: "Published",
    empty: "No testimonials",
    emptyDesc:
      "Reviews submitted by visitors will appear here.",
    notFound: "Testimonial not found.",
    review: "Review",
    submittedAt: "Submitted",
    approve: "Approve & publish",
    delete: "Delete",
    confirmDelete: "Delete this testimonial permanently?",
  },
  form: {
    basicSection: "Basic information",
    pricingSection: "Price & rent",
    detailsSection: "Details",
    mediaSection: "Images",
    contentSection: "Content",
    amenitiesSection: "Amenities",
    advertiserSection: "Advertiser info",
    advertiserNameAr: "Advertiser name (Arabic)",
    advertiserNameEn: "Advertiser name (English)",
    advertiserWhatsapp: "Advertiser WhatsApp",
    advertiserPhone: "Advertiser phone",
    advertiserEmail: "Advertiser email",
    locationSection: "Map location",
    locationEnable: "Pin this property on the map",
    locationHint:
      "Optional — click the map to place the exact pin, or use your current location.",
    locationPick: "Click the map to move the pin",
    locationMyLocation: "Use my current location",
    locationClear: "Clear location",
    locationLabelPlaceholder: "Short note about the spot (optional)",
    purpose: "Purpose",
    propertyType: "Property type",
    city: "District",
    price: "Price",
    currency: "Currency",
    pricePerMonth: "Monthly rent",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    livingRooms: "Living rooms",
    area: "Total area (m²)",
    netArea: "Net area (m²)",
    parking: "Parking",
    yearBuilt: "Year built",
    floor: "Floor",
    citizenshipEligible: "Citizenship eligible",
    citizenshipHint: "Usually relevant for sale properties only.",
    featured: "Featured property",
    nameAr: "Title (Arabic)",
    nameEn: "Title (English)",
    descriptionAr: "Description (Arabic)",
    descriptionEn: "Description (English)",
    requirementsAr: "Requirements (Arabic)",
    requirementsEn: "Requirements (English)",
    floorLabelAr: "Floor label (Arabic)",
    floorLabelEn: "Floor label (English)",
    amenities: "Amenities",
    existingImages: "Current images",
    uploadImages: "Upload room images",
    removeImage: "Remove this image",
    imagesHelp: "Multiple images allowed (JPG, PNG, WEBP). GPS metadata is removed automatically. Max 8 MB each.",
    noImages: "No images yet.",
    videoSection: "Video",
    existingVideos: "Current videos",
    uploadVideos: "Upload a video",
    removeVideo: "Remove video",
    videosHelp: "MP4, WEBM or MOV, up to 50 MB. Remove location metadata from the video before uploading.",
    noVideos: "No videos yet.",
  },
  users: {
    title: "Users & roles",
    subtitle: "Add users and set their permissions",
    add: "New user",
    edit: "Edit user",
    empty: "No users.",
    lastAdminError: "You cannot delete the last admin.",
    selfError: "You cannot delete your own account.",
    passwordHint: "At least 6 characters.",
    saved: "User saved.",
    deleted: "User deleted.",
  },
  security: {
    title: "Security",
    subtitle: "Banned IP addresses and the sign-in activity log",
    policy:
      "Any IP is banned after {count} failed sign-ins, and every attempt is logged. You can lift a ban manually here.",
    bannedTitle: "Banned IPs",
    bannedEmpty: "No banned addresses right now.",
    eventsTitle: "Recent events",
    eventsEmpty: "No events recorded.",
    ip: "IP address",
    reason: "Reason",
    bannedAt: "Banned at",
    expires: "Expires",
    permanent: "Permanent",
    unban: "Unban",
    actions: "Actions",
    type: "Type",
    when: "When",
    user: "User",
    unbanned: "Ban lifted.",
    reasons: {
      too_many_failures: "Repeated failed sign-ins",
      honeypot: "Automated activity (hidden field)",
      captcha: "Failed security check",
      manual: "Manual ban",
    },
    eventTypes: {
      login_success: "Signed in",
      login_failure: "Failed attempt",
      ip_banned: "IP banned",
      ip_unbanned: "Ban lifted",
      bot_blocked: "Bot blocked",
      manage_failed: "Listing management failed",
      listing_removed: "Listing removed by owner",
      account_activated: "Advertiser activated",
      account_suspended: "Advertiser suspended",
      account_deleted: "Advertiser erased",
    },
  },
  settings: {
    settingsTitle: "Account settings",
    settingsSubtitle: "Change your password and review your session.",
    passwordTitle: "Change password",
    passwordIntro: "Use a long password you do not use anywhere else, and share it with nobody.",
    passwordCurrent: "Current password",
    passwordNew: "New password",
    passwordConfirm: "Confirm new password",
    passwordSave: "Save password",
    passwordOk: "Your password has been changed.",
    passwordErrorCurrent: "Your current password is not correct.",
    passwordErrorConfirm: "The two passwords do not match.",
    passwordErrorShort: "That password is too short.",
    passwordErrorWeak: "That password is too common. Pick a stronger one.",
    sessionTitle: "Current session",
    sessionNote: "Your password is stored encrypted, and the session expires by itself after 24 hours.",
    sessionUser: "Signed in as",
    sessionRole: "Role",
  },
  accounts: {
    title: "Advertiser accounts",
    subtitle:
      "Accounts created from the public site. Completely separate from admin users — they carry no dashboard permission at all.",
    separationNote:
      "These live in a separate database (D1) from the admin users (Supabase). No code path lets a public account reach the dashboard.",
    tabAccounts: "Accounts",
    tabRevisions: "Edit requests",
    tabReports: "Reports",
    empty: "No accounts have registered yet.",
    identity: "Email or phone",
    gender: "Gender",
    nationality: "Nationality",
    joined: "Registered",
    lastLogin: "Last sign-in",
    never: "Never signed in",
    activate: "Activate",
    suspend: "Suspend",
    restore: "Restore",
    statusActive: "Active",
    statusPending: "Awaiting confirmation",
    statusSuspended: "Suspended",
    verificationOpen: "Verification code open",
    verificationSends: "codes sent",
    revisionsTitle: "Edit requests on live listings",
    revisionsEmpty: "No edit requests waiting.",
    revisionsHint:
      "The listing keeps running as it is until you approve — it never goes dark while it is being reviewed.",
    approve: "Approve edit",
    reject: "Reject",
    proposed: "Proposed",
    reportsTitle: "User reports",
    reportsEmpty: "No open reports.",
    reporter: "Reported by",
    reason: "Reason",
    details: "Details",
    target: "Reported account",
    resolve: "Close report",
    listingsOwned: "listings",
    erase: "Delete account",
    eraseConfirm:
      "Erase this account permanently? Its published listings are kept and simply become unowned.",
  },
  errors: {
    forbidden: "You do not have permission to access this page.",
    notFound: "Item not found.",
  },
}

export const adminDictionaries: Record<Locale, AdminDict> = { ar, en }

export const getAdminDict = (locale: Locale): AdminDict =>
  adminDictionaries[locale]
