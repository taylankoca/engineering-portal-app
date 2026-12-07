import type { Locale } from "@/i18n/translations";

/**
 * Kullanıcının gördüğü yayın günlüğü.
 * Yeni bir değişikliği dizinin sonuna ekleyin.
 * Numara, bir önceki yayının son basamağını bir artırır: 1.0.35 ise yenisi 1.0.36.
 * Metin dört dilde de değişikliğin anlamına göre yazılır; commit cümlesi kopyalanmaz.
 * Sayfa listeyi yayın numarasına (id) göre büyükten küçüğe sıralar. Tarih sırayı değiştirmez.
 */
export type ReleaseNote = {
  id: string;
  date: string;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  suggestedBy?: string | null;
};

const note = (
  id: string,
  date: string,
  title: Record<Locale, string>,
  body: Record<Locale, string>,
  suggestedBy?: string | null
): ReleaseNote => ({ id, date, title, body, suggestedBy: suggestedBy || null });

export const releases: ReleaseNote[] = [
  note(
    "1.0.0",
    "2026-09-24",
    {
      tr: "Görev tarihleri ve yetkisi",
      en: "Task dates and who may change them",
      ru: "Даты задач и право их менять",
      ur: "کام کی تاریخیں اور تبدیلی کا حق",
    },
    {
      tr: "Görevde başlangıç ve bitiş görünüyor. Başlangıç saati boş bırakılabiliyor. Görevi yöneticiler ve görevin sahibi değiştirebiliyor. Proje yöneticisi, satırdaki işaret kapalı olsa da kendi projesindeki görevleri yönetebiliyor.",
      en: "A task shows a start and an end. The start time can be left empty. Managers and the person assigned to the task can change it. A project manager can manage tasks in their own project even when a row flag is off.",
      ru: "У задачи видны начало и конец. Время начала можно не указывать. Менять задачу могут руководители и её исполнитель. Руководитель проекта управляет задачами своего проекта, даже если флаг в строке выключен.",
      ur: "کام پر شروع اور اختتام نظر آتا ہے۔ شروع کا وقت خالی چھوڑا جا سکتا ہے۔ منتظم اور جس شخص کو کام دیا گیا ہے وہ اسے بدل سکتے ہیں۔ منصوبے کا منتظم اپنے منصوبے کے کام سنبھال سکتا ہے، چاہے قطار کا نشان بند ہو۔",
    }
  ),
  note(
    "1.0.1",
    "2026-09-24",
    {
      tr: "Çalışma kayıtlarını süzme",
      en: "Filtering work logs",
      ru: "Фильтр журнала работ",
      ur: "کام کے ریکارڈ چھاننا",
    },
    {
      tr: "Çalışma kayıtları tarihe ve kişiye göre süzülüp bu görünüm dışa aktarılabiliyor. Proje yöneticisi, yönettiği projelerin kayıtlarını da aynı listede görüyor.",
      en: "Work logs can be filtered by date and person, and that view can be exported. A project manager also sees the logs of the projects they manage in the same list.",
      ru: "Журнал работ фильтруется по дате и человеку, и этот вид можно выгрузить. Руководитель проекта видит в том же списке записи проектов, которыми руководит.",
      ur: "کام کے ریکارڈ تاریخ اور شخص کے حساب سے چھانے جا سکتے ہیں اور یہ منظر برآمد کیا جا سکتا ہے۔ منصوبے کا منتظم اپنے منصوبوں کے ریکارڈ بھی اسی فہرست میں دیکھتا ہے۔",
    }
  ),
  note(
    "1.0.2",
    "2026-09-24",
    {
      tr: "Genel dosyalar ve proje dosyaları",
      en: "Company files and project files",
      ru: "Общие файлы и файлы проекта",
      ur: "عام فائلیں اور منصوبے کی فائلیں",
    },
    {
      tr: "Dosyalar ikiye ayrıldı. Şirkete ait Genel Dosyalar üstte, her projenin dosyaları onun altında duruyor.",
      en: "Files are split in two. Company-wide General Files sit above the files of each project.",
      ru: "Файлы разделены на две части. Общие файлы компании стоят выше файлов каждого проекта.",
      ur: "فائلیں دو حصوں میں ہیں۔ کمپنی کی عام فائلیں اوپر ہیں، ہر منصوبے کی فائلیں ان کے نیچے۔",
    }
  ),
  note(
    "1.0.3",
    "2026-09-24",
    {
      tr: "Araç rezervasyonları takvimde",
      en: "Vehicle bookings on the calendar",
      ru: "Брони автомобилей в календаре",
      ur: "گاڑیوں کی بکنگ کیلنڈر پر",
    },
    {
      tr: "Araç rezervasyonları, ana takvimle aynı ay ızgarasında görünüyor.",
      en: "Vehicle bookings appear on the same month grid as the main calendar.",
      ru: "Брони автомобилей стоят на той же сетке месяца, что и основной календарь.",
      ur: "گاڑیوں کی بکنگ اسی ماہ کے خانوں میں نظر آتی ہے جس میں مرکزی کیلنڈر ہے۔",
    }
  ),
  note(
    "1.0.4",
    "2026-09-24",
    {
      tr: "Tek konum listesi",
      en: "One location list",
      ru: "Один список мест",
      ur: "مقاموں کی ایک فہرست",
    },
    {
      tr: "İşe girişte ve ayarlarda aynı konum listesi kullanılıyor.",
      en: "Onboarding and settings use the same location list.",
      ru: "При первом входе и в настройках используется один и тот же список мест.",
      ur: "اندراج اور ترتیبات میں مقاموں کی ایک ہی فہرست استعمال ہوتی ہے۔",
    }
  ),
  note(
    "1.0.5",
    "2026-09-25",
    {
      tr: "Formlar ve başvurular menüde",
      en: "Forms and submissions in the menu",
      ru: "Формы и заявки в меню",
      ur: "فہرست میں فارم اور درخواستیں",
    },
    {
      tr: "Formlar ve başvurular, kenar menüde projelerin hemen altında.",
      en: "Forms and submissions sit in the side menu directly under projects.",
      ru: "Формы и заявки стоят в боковом меню сразу под проектами.",
      ur: "فارم اور درخواستیں سائیڈ فہرست میں منصوبوں کے بالکل نیچے ہیں۔",
    }
  ),
  note(
    "1.0.6",
    "2026-09-25",
    {
      tr: "Envanter listesi",
      en: "Inventory list",
      ru: "Список имущества",
      ur: "انوینٹری کی فہرست",
    },
    {
      tr: "Envanter, kaydın sahibinin konumuna göre süzülüyor ve bu görünüm dışa aktarılabiliyor. Kayıtlar alt alta satır halinde. Düzenleme yönetim ve bilgi teknolojileri gruplarında.",
      en: "Inventory filters by the record owner's location, and that view can be exported. Records are stacked rows. Editing is limited to the management and information technology groups.",
      ru: "Имущество фильтруется по месту владельца записи, и этот вид можно выгрузить. Записи идут строками одна под другой. Править могут группы руководства и информационных технологий.",
      ur: "انوینٹری ریکارڈ کے مالک کے مقام سے چھانٹی جاتی ہے اور یہ منظر برآمد ہو سکتا ہے۔ ریکارڈ قطاروں میں نیچے تک ہیں۔ ترمیم انتظام اور انفارمیشن ٹیکنالوجی گروپوں تک محدود ہے۔",
    }
  ),
  note(
    "1.0.7",
    "2026-09-25",
    {
      tr: "Taşeron sözleşmesi",
      en: "Subcontractor contracts",
      ru: "Договоры субподрядчика",
      ur: "ذیلی ٹھیکیدار کا معاہدہ",
    },
    {
      tr: "Bir projenin taşeronuna notuyla birlikte sözleşme dosyası eklenebiliyor. Dosya tek kullanımlık bağlantıyla iniyor.",
      en: "A contract file, with a note, can be attached to a project's subcontractor. The file is downloaded through a one-time link.",
      ru: "К субподрядчику проекта можно приложить файл договора с примечанием. Файл скачивается по одноразовой ссылке.",
      ur: "منصوبے کے ذیلی ٹھیکیدار کے ساتھ نوٹ سمیت معاہدے کی فائل جوڑی جا سکتی ہے۔ فائل ایک بار کے ربط سے اترتی ہے۔",
    }
  ),
  note(
    "1.0.8",
    "2026-09-25",
    {
      tr: "Birim yönetimi",
      en: "Unit management",
      ru: "Управление подразделениями",
      ur: "یونٹ کا انتظام",
    },
    {
      tr: "Birim yönetimi sekmesi yalnızca yöneticilere açık.",
      en: "The unit management tab is open only to managers.",
      ru: "Вкладка управления подразделениями открыта только руководителям.",
      ur: "یونٹ کے انتظام کا ٹیب صرف منتظمین کے لیے کھلا ہے۔",
    }
  ),
  note(
    "1.0.9",
    "2026-09-25",
    {
      tr: "Dosyalar uygulama üzerinden",
      en: "Files through the application",
      ru: "Файлы через приложение",
      ur: "فائلیں ایپ کے ذریعے",
    },
    {
      tr: "Form çıktısı imza satırlı bir PDF olarak iniyor. Diğer dosyalar da uygulama üzerinden açılıyor. Tarayıcı API adresine doğrudan gitmiyor.",
      en: "A form comes down as a PDF with a signature line. Other files also open through the application. The browser does not call the API address directly.",
      ru: "Форма скачивается как PDF со строкой для подписи. Остальные файлы тоже открываются через приложение. Браузер не обращается к адресу API напрямую.",
      ur: "فارم دستخط کی سطر والے PDF کے طور پر اترتا ہے۔ باقی فائلیں بھی ایپ کے ذریعے کھلتی ہیں۔ براؤزر API کے پتے پر سیدھا نہیں جاتا۔",
    }
  ),
  note(
    "1.0.10",
    "2026-09-25",
    {
      tr: "Araçlar menüsü",
      en: "Vehicles menu",
      ru: "Меню автомобилей",
      ur: "گاڑیوں کا مینو",
    },
    {
      tr: "Araçlar menüsü, yönetim izni olmayan kişide görünmüyor.",
      en: "The vehicles menu stays hidden unless the person has the management permission.",
      ru: "Меню автомобилей скрыто, если у человека нет права руководства.",
      ur: "گاڑیوں کا مینو اس شخص کو نظر نہیں آتا جس کے پاس انتظام کی اجازت نہیں۔",
    }
  ),
  note(
    "1.0.11",
    "2026-09-28",
    {
      tr: "Giriş ve karşılama",
      en: "Sign-in and welcome",
      ru: "Вход и приветствие",
      ur: "داخلہ اور خوش آمدید",
    },
    {
      tr: "Giriş ekranında yeni şifre için yöneticiden istenmesi yazıyor. Karşılama ad ve soyadla başlıyor. Şifre sıfırlama e-postası portalın giriş sayfasına gidiyor.",
      en: "The sign-in screen says to ask an administrator for a new password. The welcome uses the person's first and last name. The password email points at the portal sign-in page.",
      ru: "На экране входа написано просить новый пароль у администратора. Приветствие начинается с имени и фамилии. Письмо о пароле ведёт на страницу входа портала.",
      ur: "داخلے کی سکرین پر لکھا ہے کہ نیا پاس ورڈ منتظم سے مانگیں۔ خوش آمدید نام اور خاندانی نام سے شروع ہوتی ہے۔ پاس ورڈ کا ای میل پورٹل کے داخلے کے صفحے پر جاتا ہے۔",
    }
  ),
  note(
    "1.0.12",
    "2026-09-28",
    {
      tr: "Bütün aktif kişiler",
      en: "Every active person",
      ru: "Все активные люди",
      ur: "تمام فعال افراد",
    },
    {
      tr: "Kişiler listesi bütün aktif kullanıcıları gösteriyor.",
      en: "The people list shows every active user.",
      ru: "Список людей показывает всех активных пользователей.",
      ur: "افراد کی فہرست تمام فعال صارفین دکھاتی ہے۔",
    }
  ),
  note(
    "1.0.13",
    "2026-09-29",
    {
      tr: "Dahili hat",
      en: "Phone extension",
      ru: "Внутренний номер",
      ur: "اندرونی نمبر",
    },
    {
      tr: "Dahili telefon numarası işe girişte ve ayarlarda girilebiliyor, kişi kartında görünüyor.",
      en: "An internal phone extension can be entered during onboarding and in settings, and it shows on the person card.",
      ru: "Внутренний номер можно указать при первом входе и в настройках, и он виден на карточке человека.",
      ur: "اندرونی نمبر اندراج اور ترتیبات میں لکھا جا سکتا ہے اور شخص کے کارڈ پر نظر آتا ہے۔",
    }
  ),
  note(
    "1.0.14",
    "2026-09-29",
    {
      tr: "Beş proje durumu",
      en: "Five project statuses",
      ru: "Пять статусов проекта",
      ur: "منصوبے کی پانچ حالتیں",
    },
    {
      tr: "Proje durumları beşe indi: taslak, devam ediyor, denetim sürüyor, tamamlandı, arşiv. Liste varsayılan olarak arşivi gizler. Master plan türü eklendi. Denetimi süren işler aktif proje sayısına dahildir. Her durum seçilen dilde ve kendi rengiyle görünür.",
      en: "Project statuses are five: draft, in progress, supervision continues, completed, and archive. The list hides archive unless you ask for it. Master plan was added as a type. Work still under supervision counts as active. Each status appears in the selected language and in its own colour.",
      ru: "Статусов проекта пять: черновик, в работе, надзор продолжается, завершён и архив. Список по умолчанию скрывает архив. Добавлен тип «мастер-план». Работы под надзором входят в число активных. Каждый статус виден на выбранном языке и своим цветом.",
      ur: "منصوبے کی حالتیں پانچ ہیں: مسودہ، جاری، نگرانی جاری، مکمل، اور محفوظ شدہ۔ فہرست محفوظ شدہ کو خود نہیں دکھاتی۔ ماسٹر پلان کی قسم شامل ہوئی۔ نگرانی میں کام فعال شمار میں آتا ہے۔ ہر حالت منتخب زبان میں اور اپنے رنگ میں نظر آتی ہے۔",
    }
  ),
  note(
    "1.0.15",
    "2026-09-29",
    {
      tr: "Yazışma düzenleme ve tarih süzgeci",
      en: "Correspondence editing and date filters",
      ru: "Правка переписки и фильтр по дате",
      ur: "خط و کتابت کی ترمیم اور تاریخ کا چھاننا",
    },
    {
      tr: "Yazışmayı yalnızca yönetim grubu düzenleyebiliyor. Ekli dosya yeni sekmede açılıyor. Liste mektup tarihine veya belge tarihine göre süzülüyor.",
      en: "Only the management group can edit correspondence. An attached file opens in a new tab. The list filters by the letter date or the document date.",
      ru: "Переписку правит только группа руководства. Вложенный файл открывается в новой вкладке. Список фильтруется по дате письма или дате документа.",
      ur: "خط و کتابت صرف انتظامی گروپ بدل سکتا ہے۔ منسلک فائل نئی ٹیب میں کھلتی ہے۔ فہرست خط کی تاریخ یا دستاویز کی تاریخ سے چھانٹی جاتی ہے۔",
    }
  ),
  note(
    "1.0.16",
    "2026-09-29",
    {
      tr: "Takvim görünümleri ve toplantı",
      en: "Calendar views and meetings",
      ru: "Виды календаря и встречи",
      ur: "کیلنڈر کے مناظر اور میٹنگ",
    },
    {
      tr: "Takvimde gün, ay ve yıl görünümü var. Kenarda küçük bir takvim duruyor. Toplantı yeri Zoom ise bağlantı görünüyor. Toplantı formu yönetimi bilgilendiriyor ve kendi takvim katmanına düşüyor.",
      en: "The calendar has day, month, and year views, with a small calendar at the side. A Zoom link shows only when the meeting place is Zoom. The meeting form notifies management and lands on its own calendar layer.",
      ru: "В календаре есть виды дня, месяца и года, сбоку маленький календарь. Ссылка Zoom видна, только если место встречи — Zoom. Форма встречи уведомляет руководство и попадает на свой слой календаря.",
      ur: "کیلنڈر میں دن، مہینہ اور سال کے مناظر ہیں، کنارے پر چھوٹا کیلنڈر ہے۔ Zoom کا ربط صرف اس وقت نظر آتا ہے جب میٹنگ کی جگہ Zoom ہو۔ میٹنگ فارم انتظام کو بتاتا ہے اور اپنی کیلنڈر تہہ پر آتا ہے۔",
    }
  ),
  note(
    "1.0.17",
    "2026-09-29",
    {
      tr: "Seçilen dil kayıtlara da işliyor",
      en: "The selected language reaches the records",
      ru: "Выбранный язык доходит до записей",
      ur: "منتخب زبان ریکارڈوں تک پہنچتی ہے",
    },
    {
      tr: "Seçilen dil form başlıklarına, takvim katmanlarına ve yazışma türlerine de uygulanıyor. Türkçe kaynak metin olarak duruyor.",
      en: "The selected language also applies to form titles, calendar layers, and correspondence types. Turkish remains the source text.",
      ru: "Выбранный язык применяется и к заголовкам форм, слоям календаря и видам переписки. Турецкий остаётся исходным текстом.",
      ur: "منتخب زبان فارم کے عنوانوں، کیلنڈر کی تہوں اور خط و کتابت کی اقسام پر بھی لگتی ہے۔ ترکی ماخذ متن رہتا ہے۔",
    }
  ),
  note(
    "1.0.18",
    "2026-09-29",
    {
      tr: "Daraltılan menü ve geri bildirim",
      en: "A collapsible menu and feedback",
      ru: "Сворачиваемое меню и отзыв",
      ur: "سمٹنے والا مینو اور رائے",
    },
    {
      tr: "Kenar çubuğu daraltılınca sayfa genişliği kullanılıyor. Buradan gönderilen geri bildirim yazılım sahibine iletiliyor.",
      en: "Collapsing the sidebar lets the page use the width. Feedback sent from there goes to the software owner.",
      ru: "Когда боковая панель свёрнута, страница занимает ширину. Отзыв оттуда уходит владельцу программы.",
      ur: "سائیڈ بار سمٹنے پر صفحہ چوڑائی استعمال کرتا ہے۔ وہاں سے بھیجی گئی رائے سافٹ ویئر کے مالک تک جاتی ہے۔",
    }
  ),
  note(
    "1.0.19",
    "2026-09-29",
    {
      tr: "Yönetimin gördüğü kayıtlar ve üyelikler",
      en: "What management can see, and memberships",
      ru: "Что видит руководство, и членства",
      ur: "انتظام کیا دیکھتا ہے، اور رکنیتیں",
    },
    {
      tr: "Yönetim grubu bütün projeleri ve kayıtlarını görebiliyor. Grup, birim ve izin formlarında üyeler eklenebiliyor. Kullanıcı tanımlanırken proje üyeliği de atanabiliyor.",
      en: "The management group can see every project and its records. Members can be added on the group, unit, and permission forms. A project membership can be set while a user is being defined.",
      ru: "Группа руководства видит все проекты и их записи. Участников можно добавлять в формах группы, подразделения и права. Членство в проекте задаётся при создании пользователя.",
      ur: "انتظامی گروپ تمام منصوبے اور ان کے ریکارڈ دیکھ سکتا ہے۔ گروپ، یونٹ اور اجازت کے فارموں میں اراکین شامل ہو سکتے ہیں۔ صارف بناتے وقت منصوبے کی رکنیت بھی دی جا سکتی ہے۔",
    }
  ),
  note(
    "1.0.20",
    "2026-09-30",
    {
      tr: "Organizasyon şeması",
      en: "Organisation chart",
      ru: "Схема организации",
      ur: "تنظیم کا خاکہ",
    },
    {
      tr: "Şema aşağı doğru büyüyen bir ağaç. Kişiler kutunun içinde alt alta. Birimler dosya sistemi gibi bir çizgiyle bağlı. Genişlik en fazla dört büyük kutu. Yakınlaştırma sol üstte.",
      en: "The chart grows downward as a tree. People stack inside each box. Units connect with a file-tree line. The width stays within four large boxes. Zoom sits at the top left.",
      ru: "Схема растёт вниз как дерево. Люди стоят в рамке друг под другом. Подразделения соединены линией, как в дереве файлов. Ширина не больше четырёх крупных рамок. Масштаб слева сверху.",
      ur: "خاکہ نیچے کی طرف درخت کی طرح بڑھتا ہے۔ افراد خانے کے اندر نیچے تک ہیں۔ یونٹ فائل ٹری کی لکیر سے جڑے ہیں۔ چوڑائی زیادہ سے زیادہ چار بڑے خانے۔ بڑا چھوٹا کرنا بائیں اوپر ہے۔",
    }
  ),
  note(
    "1.0.21",
    "2026-09-30",
    {
      tr: "Gruplanmış menü ve proje süzgeci",
      en: "Grouped menu and project filters",
      ru: "Группы меню и фильтр проектов",
      ur: "گروپ شدہ مینو اور منصوبے کا چھاننا",
    },
    {
      tr: "Menü iş, insanlar ve kayıtlar başlıkları altında toplandı. Daraltınca ikon şeridi duruyor. Proje süzgeçleri tek dokunuşla seçiliyor. Üye kaydı silinmiş bir kişi proje listesinin açılmasını engellemiyor.",
      en: "The menu is grouped under work, people, and records. When it collapses, the icon rail stays. Project filters are one tap. A missing member record no longer stops the project list from opening.",
      ru: "Меню собрано под заголовками «работа», «люди» и «записи». В свёрнутом виде остаётся полоса значков. Фильтры проекта выбираются одним нажатием. Отсутствующая запись участника больше не мешает открыть список проектов.",
      ur: "مینو کام، افراد اور ریکارڈ کے عنوانوں میں جمع ہے۔ سمٹنے پر آئیکن کی پٹی رہتی ہے۔ منصوبے کے چھاننے ایک چھونے سے چنتے ہیں۔ غائب رکن کا ریکارڈ منصوبوں کی فہرست کھلنے سے نہیں روکتا۔",
    }
  ),
  note(
    "1.0.22",
    "2026-09-30",
    {
      tr: "Kayıt belgeleri ayarlarda",
      en: "Onboarding documents in settings",
      ru: "Документы первого входа в настройках",
      ur: "اندراج کی دستاویزات ترتیبات میں",
    },
    {
      tr: "İşe girişte yüklenen belgeler ayarlar bölümünden de görülüp güncellenebiliyor.",
      en: "Documents uploaded during onboarding can also be viewed and updated from settings.",
      ru: "Документы, загруженные при первом входе, можно смотреть и обновлять в настройках.",
      ur: "اندراج کے وقت لگی دستاویزات ترتیبات سے بھی دیکھی اور بدلی جا سکتی ہیں۔",
    }
  ),
  note(
    "1.0.23",
    "2026-09-30",
    {
      tr: "Bildirim sayfası",
      en: "Notifications page",
      ru: "Страница уведомлений",
      ur: "اطلاعات کا صفحہ",
    },
    {
      tr: "Bildirimlerin kendi sayfası var. Dahil olunan projelerdeki değişiklikler, form onayı, yönetimden atanan görev ve görevin bitmesi başlık ve açıklamayla, tarih ve saatle görünüyor.",
      en: "Notifications have their own page. Changes in projects you belong to, an approved form, a task assigned by management, and a finished task each show a title, a text, and the date and time.",
      ru: "У уведомлений своя страница. Изменения в ваших проектах, одобренная форма, задача от руководства и завершённая задача приходят с заголовком, текстом, датой и временем.",
      ur: "اطلاعات کا اپنا صفحہ ہے۔ جن منصوبوں میں آپ ہیں ان کی تبدیلی، منظور فارم، انتظام کی طرف سے دیا گیا کام اور مکمل ہوا کام عنوان، متن، تاریخ اور وقت کے ساتھ نظر آتا ہے۔",
    }
  ),
  note(
    "1.0.24",
    "2026-09-30",
    {
      tr: "İş programı sekmesi",
      en: "Work programme tab",
      ru: "Вкладка программы работ",
      ur: "کام کے پروگرام کا ٹیب",
    },
    {
      tr: "Proje sekmesinin adı İş Programı. İş kalemleri, pursantaj, tarihler ve süreler bu sekmede. Tutar sütunu listede görünmüyor.",
      en: "The project tab is named Work Programme. Work items, weights, dates, and durations sit on this tab. The amount column is not on the list.",
      ru: "Вкладка проекта называется «Программа работ». Пункты, доли, даты и сроки стоят на ней. Столбца суммы в списке нет.",
      ur: "منصوبے کے ٹیب کا نام کام کا پروگرام ہے۔ کام کی اقساط، وزن، تاریخیں اور مدتیں اسی ٹیب پر ہیں۔ رقم کا کالم فہرست میں نہیں۔",
    }
  ),
  note(
    "1.0.25",
    "2026-09-30",
    {
      tr: "Oturum için grup ve birim görünümü",
      en: "A session view of groups and units",
      ru: "Вид групп и подразделений на сеанс",
      ur: "سیشن کے لیے گروپ اور یونٹ کا منظر",
    },
    {
      tr: "Sağ üst menüde gruplar ve birimler tikle görünüyor. Tiki kaldırmak üyeliği silmez. Yalnız bu oturumda, o gruba veya birime dahil değilmiş gibi bakılır. Tiki geri koyunca kendi görünümüne dönülür.",
      en: "The menu at the top right lists your groups and units with ticks. Clearing a tick does not remove the membership. For this session only, the portal behaves as if you were not in that group or unit. Tick it again to return to your own view.",
      ru: "В меню справа сверху группы и подразделения отмечены галочками. Снятие галочки не удаляет членство. Только в этом сеансе портал выглядит так, будто вас нет в этой группе или подразделении. Верните галочку, чтобы увидеть свой обычный вид.",
      ur: "دائیں اوپر کے مینو میں گروپ اور یونٹ نشان کے ساتھ ہیں۔ نشان ہٹانا رکنیت نہیں مٹاتا۔ صرف اس سیشن میں پورٹل ایسا چلتا ہے جیسے آپ اس گروپ یا یونٹ میں نہ ہوں۔ نشان واپس لگانے سے اپنا منظر لوٹ آتا ہے۔",
    }
  ),
  note(
    "1.0.26",
    "2026-10-01",
    {
      tr: "İş programı kendi kaydında",
      en: "The work programme keeps its own records",
      ru: "Программа работ хранит свои записи",
      ur: "کام کا پروگرام اپنے ریکارڈ میں",
    },
    {
      tr: "İş programı görev listesinden ayrıldı. Her kalemde başlangıç, idareye sunuluş ve onay tarihi için bir de gerçekleşme tarihi var. İdareden dönüş ve yeniden gönderim aynı kalemin altında not olarak duruyor. Yeniden gönderim onay süresini ve onay tarihini güncelleyebiliyor.",
      en: "The work programme is separate from the task list. Each item has an actual date beside the planned start, the submission to the authority, and the approval date. A return from the authority and a resubmission are notes under the same item. A resubmission can set a new approval period and approval date.",
      ru: "Программа работ отделена от списка задач. У пункта рядом с плановым началом, подачей в ведомство и датой утверждения есть дата факта. Возврат из ведомства и повторная подача — заметки под тем же пунктом. Повторная подача может задать новый срок и дату утверждения.",
      ur: "کام کا پروگرام کاموں کی فہرست سے الگ ہے۔ ہر قسط میں شروع، ادارے کو بھیجنے اور منظوری کی تاریخ کے ساتھ وقوع کی تاریخ بھی ہے۔ ادارے سے واپسی اور دوبارہ بھیجنا اسی قسط کے نیچے نوٹ ہے۔ دوبارہ بھیجنے سے منظوری کی مدت اور تاریخ نئی ہو سکتی ہے۔",
    }
  ),
  note(
    "1.0.27",
    "2026-10-01",
    {
      tr: "Kişi listesinde ad ve soyad harfi",
      en: "People filtered by first or last name",
      ru: "Люди по первой букве имени или фамилии",
      ur: "افراد نام یا خاندانی نام کے حرف سے",
    },
    {
      tr: "Kişiler listesinde bir harf seçilince hem adın hem soyadın baş harfi o harf olanlar geliyor.",
      en: "Choosing a letter in the people list matches the first letter of the first name or the last name.",
      ru: "Буква в списке людей совпадает с первой буквой имени или фамилии.",
      ur: "افراد کی فہرست میں حرف چننے پر نام یا خاندانی نام کا پہلا حرف اس حرف سے ملتا ہے۔",
    }
  ),
  note(
    "1.0.28",
    "2026-10-01",
    {
      tr: "Hakkında sayfası",
      en: "About page",
      ru: "Страница «О программе»",
      ur: "تعارف کا صفحہ",
    },
    {
      tr: "Sağ üst menüde, çıkışın üstünde Hakkında açıldı. Her değişiklik bir yayın numarası taşıyor. Liste yeniden eskiye. Sağ üstten tarihe göre süzülüyor. Geri bildirime cevap verirken yayın numarasını ve bu adresi kullanabilirsiniz. Üstte çalışan uygulamanın yayın numarası ve commit'i ile eklentilerin sürüm ve commit numaraları duruyor.",
      en: "About opened in the top-right menu, above sign out. Each change has a release number. The list runs from newest to oldest and filters by date at the top right. When you answer feedback, use the release number and this address. The top shows the live application release and commit, and the version and commit of each plugin.",
      ru: "«О программе» открылось в меню справа сверху, над выходом. У каждого изменения свой номер выпуска. Список идёт от новых к старым и фильтруется по дате справа сверху. В ответе на отзыв укажите номер выпуска и этот адрес. Сверху видны номер выпуска и коммит приложения, а также версия и коммит каждого плагина.",
      ur: "دائیں اوپر کے مینو میں، خروج کے اوپر تعارف کھلا۔ ہر تبدیلی کا اشاعت نمبر ہے۔ فہرست نئی سے پرانی ہے۔ دائیں اوپر سے تاریخ چھانٹی جاتی ہے۔ رائے کا جواب دیتے وقت اشاعت نمبر اور یہ پتہ لکھیں۔ اوپر چلتی ایپ کا اشاعت نمبر اور کمیٹ، اور ہر پلگ اِن کا نسخہ اور کمیٹ ہے۔",
    }
  ),
  note(
    "1.0.29",
    "2026-10-01",
    {
      tr: "Yetkiler ayrı pencerede",
      en: "Permissions in their own window",
      ru: "Права в отдельном окне",
      ur: "اختیارات الگ کھڑکی میں",
    },
    {
      tr: "Sağ üst menü dört satır: Ayarlar, Yetkiler, Hakkında, Çıkış Yap. Grup ve birim tikleri menünün içinde durmuyor. Yetkiler satırı bunları bir pencerede açıyor. Penceredeki açıklama, tikin yalnız bu oturum için olduğunu ve üyeliğin silinmediğini anlatıyor.",
      en: "The top-right menu is four lines: Settings, Permissions, About, and Sign out. Group and unit ticks no longer sit inside the menu. The Permissions line opens them in a window. The text there explains that a tick lasts only for this session and does not remove the membership.",
      ru: "Меню справа сверху из четырёх строк: Настройки, Права, О программе, Выйти. Галочки групп и подразделений больше не стоят в самом меню. Строка «Права» открывает их в окне. Текст там объясняет, что галочка действует только в этом сеансе и членство не удаляет.",
      ur: "دائیں اوپر کا مینو چار سطریں: ترتیبات، اختیارات، تعارف، خروج۔ گروپ اور یونٹ کے نشان مینو کے اندر نہیں رہے۔ اختیارات کی سطر انہیں ایک کھڑکی میں کھولتی ہے۔ وہاں لکھا ہے کہ نشان صرف اس سیشن کے لیے ہے اور رکنیت نہیں مٹتی۔",
    }
  ),
  note(
    "1.0.30",
    "2026-10-01",
    {
      tr: "Versiyon adı ve öneren kişi",
      en: "The page is called Version, and a release can name who suggested it",
      ru: "Страница называется «Версия», у выпуска может быть автор идеи",
      ur: "صفحے کا نام ورژن، اور تجویز کرنے والے کا نام",
    },
    {
      tr: "Sayfanın adı Hakkında yerine Versiyon oldu. Menü Ayarlar, Yetkiler, Versiyon, Çıkış Yap. Bir değişikliği öneren kişi varsa adı yayının yanında görünür. Kişi ve metin, October CMS yönetiminden Kullanıcı Yönetimi içindeki Versiyonlar kaydından düzenlenir.",
      en: "The page is named Version instead of About. The menu is Settings, Permissions, Version, and Sign out. When someone suggested a change, their name appears beside that release. The person and the text are edited in the October CMS backend, under User Management, on the Versions record.",
      ru: "Страница называется «Версия», а не «О программе». Меню: Настройки, Права, Версия, Выйти. Если изменение кто-то предложил, его имя стоит рядом с выпуском. Человека и текст правят в бэкенде October CMS, в разделе управления пользователями, в записи «Версии».",
      ur: "صفحے کا نام تعارف کی جگہ ورژن ہے۔ مینو ترتیبات، اختیارات، ورژن، خروج ہے۔ اگر کسی نے تبدیلی تجویز کی ہو تو اس کا نام اشاعت کے ساتھ نظر آتا ہے۔ شخص اور متن October CMS کے انتظام سے، صارف کے انتظام میں ورژن کے ریکارڈ سے بدلے جاتے ہیں۔",
    }
  ),
  note(
    "1.0.31",
    "2026-10-01",
    {
      tr: "Bildirimler doğru kişiye gidiyor",
      en: "Notifications reach the right people",
      ru: "Уведомления доходят до нужных людей",
      ur: "اطلاعات درست لوگوں تک پہنچتی ہیں",
    },
    {
      tr: "Formlar, formdaki taraflara göre işler. Genel gönderir, Yönetim onaylar, Yazman biten formu görür. Dosya ve puantaj yalnız proje yöneticisine gider. İş programında idareden dönüş, yeniden gönderim ve onay tarihi değişince proje üyelerine düşer. Bir gruba veya birime eklenen kişiye haber gider. Bekleyen işler zil listesinde öndedir.",
      en: "Forms follow the parties written on the form. Genel submits, Yönetim approves, and Yazman sees the finished form. Files and work logs go only to the project admins. A return from the authority, a resubmit, or a changed approval date on the work programme reaches the project members. A person added to a group or a unit is told. Waiting items sit first in the bell.",
      ru: "Формы идут по сторонам, записанным в самой форме. Genel отправляет, Yönetim согласовывает, Yazman видит готовую форму. Файлы и учёт времени получают только администраторы проекта. Возврат от заказчика, повторная отправка и смена даты согласования в графике работ доходят до участников проекта. Человеку, которого добавили в группу или подразделение, приходит сообщение. Ожидающие дела стоят первыми в колокольчике.",
      ur: "فارم ان فریقوں کے مطابق چلتے ہیں جو فارم پر لکھے ہیں۔ Genel بھیجتا ہے، Yönetim منظوری دیتی ہے، اور Yazman مکمل فارم دیکھتا ہے۔ فائلیں اور کام کا اندراج صرف منصوبے کے منتظمین کو جاتا ہے۔ کام کے پروگرام میں ادارے سے واپسی، دوبارہ بھیجنا، یا منظوری کی تاریخ بدلنے پر منصوبے کے اراکین کو اطلاع ملتی ہے۔ جس شخص کو کسی گروپ یا یونٹ میں شامل کیا جائے اسے خبر ملتی ہے۔ منتظر کام گھنٹی کی فہرست میں پہلے آتے ہیں۔",
    }
  ),
  note(
    "1.0.32",
    "2026-10-01",
    {
      tr: "Taşeronları Yönetim düzenler",
      en: "Yönetim edits subcontractors",
      ru: "Ташероны правит группа Yönetim",
      ur: "ذیلی ٹھیکیداروں میں تبدیلی Yönetim کرتی ہے",
    },
    {
      tr: "Rehbere taşeron eklemek, kaydı düzenlemek ve silmek Yönetim grubuna açıktır. Projeye bağlamak, projeden çıkarmak ve sözleşme dosyası ekleyip silmek de aynı gruba açıktır. Diğer kullanıcılar taşeronları ve sözleşmeleri yalnızca görür.",
      en: "Adding a subcontractor to the directory, editing the record, and deleting it are open to the Yönetim group. Linking one to a project, removing that link, and adding or deleting a contract file belong to the same group. Everyone else can only view subcontractors and their contracts.",
      ru: "Добавлять ташерона в справочник, править запись и удалять её может группа Yönetim. Привязка к проекту, снятие привязки и добавление или удаление файла договора тоже доступны только этой группе. Остальные только смотрят ташеронов и договоры.",
      ur: "ڈائریکٹری میں ذیلی ٹھیکیدار شامل کرنا، ریکارڈ بدلنا اور مٹانا Yönetim گروپ کے لیے کھلا ہے۔ منصوبے سے جوڑنا، نکالنا، اور معاہدے کی فائل لگانا یا مٹانا بھی اسی گروپ کے لیے ہے۔ باقی صارف صرف ذیلی ٹھیکیدار اور معاہدے دیکھ سکتے ہیں۔",
    },
    "Özgür Canıbek"
  ),
  note(
    "1.0.33",
    "2026-10-01",
    {
      tr: "Versiyon listesi sabit sırada",
      en: "The version list keeps a fixed order",
      ru: "Список версий в фиксированном порядке",
      ur: "ورژن کی فہرست مقررہ ترتیب میں",
    },
    {
      tr: "Versiyon sayfası yayınları yayın numarasına göre büyükten küçüğe dizer. Bir kaydı düzenlemek sırayı kaydırmaz.",
      en: "The Version page lists releases from the highest number to the lowest. Editing a record does not move its place in the list.",
      ru: "Страница «Версия» выстраивает выпуски от большего номера к меньшему. Правка записи не сдвигает её место в списке.",
      ur: "ورژن کا صفحہ اشاعتوں کو بڑے نمبر سے چھوٹے کی طرف لگاتا ہے۔ ریکارڈ بدلنا فہرست میں اس کی جگہ نہیں ہٹاتا۔",
    }
  ),
  note(
    "1.0.34",
    "2026-10-02",
    {
      tr: "Bildirim yalnız ilgili kişiye gider",
      en: "A notification goes only to the person it concerns",
      ru: "Уведомление получает только тот, кого оно касается",
      ur: "اطلاع صرف متعلقہ شخص کو جاتی ہے",
    },
    {
      tr: "Görev ataması, tamamlama, silme ve yorum yalnızca görev sahibine veya bahsedilen kişiye düşer. Projeye ekleme ve çıkarma yalnız o kişiye gider. Proje durumu ve iş programı değişiklikleri proje yöneticilerine gider. Formlar yine onaycıya, yazara ve Yazman’a düşer. Projedeki herkese aynı haber gitmez.",
      en: "Task assignment, completion, deletion, and comments reach only the assignee or the person mentioned. Being added to or removed from a project notifies only that person. Project status and work-programme changes go to the project admins. Forms still reach the approver, the submitter, and Yazman. The whole project no longer gets the same news.",
      ru: "Назначение, завершение, удаление задачи и комментарии приходят только исполнителю или упомянутому. Добавление в проект и исключение из него уведомляют только этого человека. Смена статуса проекта и правки графика работ идут администраторам проекта. Формы по-прежнему доходят до согласующего, автора и Yazman. Всем участникам проекта одно и то же сообщение больше не уходит.",
      ur: "کام سونپنا، مکمل کرنا، مٹانا اور تبصرے صرف کام والے یا جن کا ذکر ہو انہیں پہنچتے ہیں۔ منصوبے میں شامل یا نکالے جانے پر صرف اسی شخص کو اطلاع ملتی ہے۔ منصوبے کی حالت اور کام کے پروگرام کی تبدیلیاں منصوبے کے منتظمین کو جاتی ہیں۔ فارم پھر بھی منظوری دینے والے، بھیجنے والے اور Yazman تک پہنچتے ہیں۔ پورے منصوبے کو ایک ہی خبر نہیں جاتی۔",
    }
  ),
  note(
    "1.0.35",
    "2026-10-02",
    {
      tr: "Tarih alanında yıl hazır geliyor",
      en: "The year is ready in date fields",
      ru: "В поле даты год уже готов",
      ur: "تاریخ کے خانے میں سال تیار آتا ہے",
    },
    {
      tr: "Form, görev, iş programı, puantaj ve yazışma gibi güncel tarihlerde alan boşken tıklanınca içinde bulunulan yıl hazır gelir. Doğum günü ve işe giriş tarihi aynı kalır.",
      en: "In current dates on forms, tasks, the work programme, work logs, and correspondence, clicking an empty field brings the year you are in. Date of birth and employment start stay as they were.",
      ru: "В актуальных датах на формах, задачах, графике работ, учёте времени и переписке при нажатии на пустое поле подставляется текущий год. Дата рождения и дата выхода на работу не меняются.",
      ur: "فارم، کام، کام کے پروگرام، کام کے اندراج اور خط و کتابت جیسی موجودہ تاریخوں میں خالی خانے پر کلک کرنے سے موجودہ سال تیار آتا ہے۔ پیدائش اور ملازمت کی تاریخ ویسی ہی رہتی ہے۔",
    },
    "Özgür Canıbek"
  ),
  note(
    "1.0.36",
    "2026-10-02",
    {
      tr: "Çalışma günü 9 saat",
      en: "A workday is 9 hours",
      ru: "Рабочий день — 9 часов",
      ur: "کام کا دن 9 گھنٹے ہے",
    },
    {
      tr: "Çalışma kaydında bir gün 9 saat kabul edilir. Eski 8 saatlik fazla mesai yazısı kalktı; yerine günün 9 saat olduğu yazıyor.",
      en: "In a work log, one day counts as 9 hours. The old note about overtime after 8 hours is gone; the text now says a day is 9 hours.",
      ru: "В учёте работ один день считается за 9 часов. Старая надпись про сверхурочные после 8 часов убрана; теперь написано, что день равен 9 часам.",
      ur: "کام کے اندراج میں ایک دن 9 گھنٹے گنا جاتا ہے۔ 8 گھنٹے کے بعد اضافی وقت والا پرانا متن ہٹا دیا گیا؛ اب لکھا ہے کہ دن 9 گھنٹے کا ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.37",
    "2026-10-02",
    {
      tr: "Kişi kendi envanterini düzenler",
      en: "People edit their own inventory",
      ru: "Человек правит своё имущество",
      ur: "شخص اپنی انوینٹری خود درست کرتا ہے",
    },
    {
      tr: "Envanter ve ayarlar sayfalarında kişi kendine bağlı demirbaşları ekleyip düzenleyebilir. Açıklama uzun metin olarak girilir ve eşit aralıklı yazı tipiyle görünür.",
      en: "On the inventory and settings pages, a person can add and edit the assets linked to them. The description takes a long text and is shown in a monospace font.",
      ru: "На страницах имущества и настроек человек может добавлять и править закреплённые за ним активы. Описание вводится длинным текстом и показывается моноширинным шрифтом.",
      ur: "انوینٹری اور ترتیبات کے صفحات پر شخص اپنے سے جڑے اثاثے شامل اور درست کر سکتا ہے۔ وضاحت لمبی تحریر میں لکھی جاتی ہے اور یکساں فاصلے والے فونٹ میں دکھتی ہے۔",
    },
    "Özgür Canıbek"
  ),
  note(
    "1.0.38",
    "2026-10-02",
    {
      tr: "Bilgi İşlem de taşeron yönetir",
      en: "IT also manages subcontractors",
      ru: "ИТ тоже управляет субподрядчиками",
      ur: "انفارمیشن ٹیکنالوجی بھی ذیلی ٹھیکیدار سنبھالتی ہے",
    },
    {
      tr: "Rehbere taşeron eklemek, düzenlemek, silmek; projeye bağlamak, çıkarmak ve sözleşme dosyası ekleyip silmek Yönetim ile Bilgi İşlem gruplarına açıktır. Diğer kullanıcılar yalnızca görür.",
      en: "Adding, editing, and deleting a directory subcontractor; linking one to a project, removing that link, and adding or deleting a contract file are open to the Yönetim and Bilgi İşlem groups. Everyone else can only view them.",
      ru: "Добавление, правка и удаление субподрядчика в справочнике; привязка к проекту, снятие связи и добавление или удаление файла договора открыты группам Yönetim и Bilgi İşlem. Остальные только смотрят.",
      ur: "ڈائریکٹری میں ذیلی ٹھیکیدار شامل کرنا، درست کرنا، مٹانا؛ منصوبے سے جوڑنا، نکالنا اور معاہدہ فائل شامل یا مٹانا Yönetim اور Bilgi İşlem گروپوں کے لیے کھلا ہے۔ باقی صرف دیکھ سکتے ہیں۔",
    },
    "Özgür Canıbek"
  ),
  note(
    "1.0.39",
    "2026-10-02",
    {
      tr: "Envanterde kişi filtresi",
      en: "Person filter on inventory",
      ru: "Фильтр по человеку в имуществе",
      ur: "انوینٹری میں شخص کا فلٹر",
    },
    {
      tr: "Yönetim ve Bilgi İşlem tüm envanteri görürken konumun yanında kişiye göre de süzebilir.",
      en: "When Yönetim and Bilgi İşlem see all inventory, they can also filter by person next to location.",
      ru: "Когда Yönetim и Bilgi İşlem видят всё имущество, рядом с местом можно сфильтровать и по человеку.",
      ur: "جب Yönetim اور Bilgi İşlem تمام انوینٹری دیکھتے ہیں تو مقام کے ساتھ شخص سے بھی چھان سکتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.40",
    "2026-10-02",
    {
      tr: "Toplantıda daha uzun süre",
      en: "Longer meeting durations",
      ru: "Более долгие встречи",
      ur: "لمبی میٹنگ مدتیں",
    },
    {
      tr: "Toplantı formunda süre artık 180 dakika ile sınırlı değil. Saatlik seçenekler uzadı; yarım gün ve tüm gün eklendi. Tüm gün seçilince takvimde gün boyu görünür.",
      en: "Meeting duration is no longer capped at 180 minutes. Longer hourly choices are there, plus half day and full day. Full day shows as all-day on the calendar.",
      ru: "Длительность встречи больше не ограничена 180 минутами. Есть более длинные часовые варианты, а также полдня и весь день. Весь день на календаре идёт как целый день.",
      ur: "میٹنگ کی مدت اب 180 منٹ تک محدود نہیں۔ لمبے گھنٹہ وار انتخاب ہیں؛ آدھا دن اور پورا دن بھی ہیں۔ پورا دن کیلنڈر پر پورے دن کے طور پر دکھتا ہے۔",
    },
    "Mustafa Yıldızhan"
  ),
  note(
    "1.0.41",
    "2026-10-02",
    {
      tr: "Proje üyeleri dosya yükleyebilir",
      en: "Project members can upload files",
      ru: "Участники проекта могут загружать файлы",
      ur: "پروجیکٹ ممبر فائلیں اپ لوڈ کر سکتے ہیں",
    },
    {
      tr: "Proje üyeleri projeye dosya yükleyebilir. Kendi yüklediği dosyaları ve sürümlerini düzenleyip silebilir. PDF, görsel ve metin dosyaları indirmeden görüntülenir; diğerleri indirilir.",
      en: "Project members can upload files to the project. They can edit and delete files and versions they uploaded. PDF, image, and text files open for viewing without download; others download.",
      ru: "Участники проекта могут загружать файлы в проект. Можно править и удалять свои файлы и версии. PDF, изображения и текст открываются без скачивания; остальные скачиваются.",
      ur: "پروجیکٹ ممبر پروجیکٹ میں فائلیں اپ لوڈ کر سکتے ہیں۔ اپنی اپ لوڈ کردہ فائلیں اور ورژن ترمیم/حذف کر سکتے ہیں۔ PDF، تصویر اور متن بغیر ڈاؤن لوڈ دیکھے جا سکتے ہیں؛ باقی ڈاؤن لوڈ ہوتے ہیں۔",
    }
  ),
  note(
    "1.0.42",
    "2026-10-02",
    {
      tr: "Yazışmalara renkli etiket",
      en: "Colored tags on correspondence",
      ru: "Цветные метки на переписке",
      ur: "خط و کتابت پر رنگین ٹیگز",
    },
    {
      tr: "Yazışmalara Acil cevaplanacak, Cevap bekliyor, Cevaplandı, Bilgi amaçlı, Önemli, İncelenecek, Takipte, Yönetime iletildi ve Arşiv etiketleri yapıştırılabilir. Her etiket ayrı renktedir. Yazışmayı görebilenler (proje yöneticileri, yönetim ve proje üyeleri) etiketleyebilir.",
      en: "Correspondence can be tagged: Needs urgent reply, Awaiting reply, Replied, For information, Important, To review, In follow-up, Sent to management, and Archive. Each tag has its own color. Anyone who can see the letter (project managers, management, and project members) can apply tags.",
      ru: "К письмам можно ставить метки: Срочный ответ, Ждёт ответа, Отвечено, Для сведения, Важно, На проверку, На контроле, Передано руководству и Архив. У каждой метки свой цвет. Ставить метки может каждый, кто видит письмо (руководители проекта, руководство и участники).",
      ur: "خطوط پر ٹیگز لگ سکتے ہیں: فوری جواب درکار، جواب کا انتظار، جواب ہو گیا، صرف اطلاع، اہم، جانچ کے لیے، فالو اپ میں، انتظامیہ کو بھیجا، اور آرکائیو۔ ہر ٹیگ کا الگ رنگ ہے۔ خط دیکھنے والے (پروجیکٹ مینیجر، انتظامیہ اور ممبران) ٹیگ لگا سکتے ہیں۔",
    },
    "Dide Özdikmen"
  ),
  note(
    "1.0.43",
    "2026-10-02",
    {
      tr: "Envanter fotoğrafı ve açıklama",
      en: "Inventory photo and description",
      ru: "Фото и описание имущества",
      ur: "انوینٹری تصویر اور وضاحت",
    },
    {
      tr: "Envanter listesinde fotoğrafa tıklanınca büyütülerek açılır. Açıklama varsayılan olarak kapalıdır; tıklayınca açılır kapanır.",
      en: "On the inventory list, clicking a photo opens it larger. The description stays collapsed by default and expands or collapses on click.",
      ru: "В списке имущества фото по клику открывается крупнее. Описание по умолчанию свёрнуто и раскрывается или скрывается по клику.",
      ur: "انوینٹری فہرست میں تصویر پر کلک سے بڑی کھلتی ہے۔ وضاحت پہلے بند رہتی ہے؛ کلک سے کھلتی اور بند ہوتی ہے۔",
    },
    "Özgür Canıbek"
  ),
  note(
    "1.0.44",
    "2026-10-02",
    {
      tr: "Kişiler listesinde sıra no",
      en: "Row numbers on the people list",
      ru: "Номера строк в списке людей",
      ur: "افراد کی فہرست میں قطار نمبر",
    },
    {
      tr: "Kişiler listesinin en soluna 1’den başlayan sıra numarası eklendi. Numara, listedeki görünüm sırasına göredir.",
      en: "A row number starting at 1 was added on the left of the people list. Numbers follow the order shown in the list.",
      ru: "Слева в списке людей добавлен номер строки с 1. Номера идут в том порядке, в каком список показан.",
      ur: "افراد کی فہرست کے بائیں جانب 1 سے شروع ہونے والا قطار نمبر شامل کیا گیا۔ نمبر فہرست میں دکھائی گئی ترتیب کے مطابق ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.45",
    "2026-10-02",
    {
      tr: "Çalışma kaydı türü dile göre",
      en: "Work log types follow the language",
      ru: "Тип журнала работ на языке интерфейса",
      ur: "کام کے ریکارڈ کی قسم زبان کے مطابق",
    },
    {
      tr: "Çalışma kayıtları listesindeki tür sütunu artık day, hour gibi ham kod yerine seçili dildeki karşılığı gösterir (tam gün, yarım gün, saat).",
      en: "In the work logs list, the type column shows the label in the active language instead of raw codes like day or hour (full day, half day, hours).",
      ru: "В списке журналов работ столбец типа показывает подпись на выбранном языке, а не сырые коды вроде day или hour (полный день, полдня, часы).",
      ur: "کام کے ریکارڈ کی فہرست میں قسم کا کالم اب day یا hour جیسے خام کوڈ کی بجائے منتخب زبان کا لفظ دکھاتا ہے (پورا دن، آدھا دن، گھنٹے)۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.46",
    "2026-10-02",
    {
      tr: "Bayraklı telefon girişi",
      en: "Flagged phone input",
      ru: "Ввод телефона с флагом страны",
      ur: "جھنڈے والا فون اندراج",
    },
    {
      tr: "İş girişinde, ayarlarda ve taşeron formunda telefon alanı solda bayraklı ülke kodu seçiciyle gelir. Türkiye seçiliyken numara +90 XXX XXX XX XX biçimine oturur; başka ülkede serbest yazılır.",
      en: "On onboarding, settings, and the subcontractor form, the phone field has a flag country-code selector on the left. With Turkey selected the number follows +90 XXX XXX XX XX; for other countries it stays free-form.",
      ru: "При онбординге, в настройках и в форме субподрядчика у телефона слева выбор кода страны с флагом. Для Турции номер приводится к +90 XXX XXX XX XX; для других стран ввод свободный.",
      ur: "آن بورڈنگ، ترتیبات اور ذیلی ٹھیکیدار فارم میں فون کے بائیں جھنڈے والا ملک کوڈ انتخاب ہے۔ ترکی پر نمبر +90 XXX XXX XX XX بنتا ہے؛ دیگر ممالک میں آزاد لکھا جاتا ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.47",
    "2026-10-03",
    {
      tr: "Bayraklar artık görünür",
      en: "Flags show correctly",
      ru: "Флаги отображаются правильно",
      ur: "جھنڈے اب درست دکھتے ہیں",
    },
    {
      tr: "Dil seçiminde ve telefon ülke kodunda Windows’ta TR UK gibi harf çıkan emoji bayraklar yerine gerçek bayrak görselleri kullanılıyor.",
      en: "Language and phone country pickers now use real flag images instead of emoji flags that appear as TR or UK letters on Windows.",
      ru: "В выборе языка и кода страны телефона вместо эмодзи-флагов, которые в Windows выглядят как буквы TR или UK, показываются настоящие изображения флагов.",
      ur: "زبان اور فون ملک کوڈ کے انتخاب میں ونڈوز پر TR UK جیسے حروف بننے والے ایموجی جھنڈوں کی بجائے حقیقی جھنڈے کی تصاویر استعمال ہوتی ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.48",
    "2026-10-03",
    {
      tr: "Dosyalarda indir ve görüntüle",
      en: "Download and view on files",
      ru: "Скачать и просмотр в файлах",
      ur: "فائلوں میں ڈاؤن لوڈ اور دیکھنا",
    },
    {
      tr: "Dosyalar sayfasında ve proje dosyaları sekmesinde artık hem İndir hem de İndirmeden görüntüle ayrı ayrı duruyor. PDF, görsel ve metin dosyaları tarayıcıda açılabilir; diğer türler için görüntüleme kapalı kalır, indirme her zaman açıktır.",
      en: "On the Files page and the project Files tab, Download and View without downloading are separate actions. PDF, image, and text files can open in the browser; other types keep view disabled while download stays available.",
      ru: "На странице «Файлы» и во вкладке файлов проекта отдельно есть «Скачать» и «Смотреть без скачивания». PDF, изображения и текст открываются в браузере; для остальных типов просмотр недоступен, скачивание всегда есть.",
      ur: "فائلیں صفحے اور پروجیکٹ فائلیں ٹیب میں اب ڈاؤن لوڈ اور بغیر ڈاؤن لوڈ دیکھنا الگ الگ ہیں۔ PDF، تصویر اور متن براؤزر میں کھل سکتے ہیں؛ دیگر اقسام کے لیے دیکھنا بند رہتا ہے، ڈاؤن لوڈ ہمیشہ دستیاب ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.49",
    "2026-10-05",
    {
      tr: "Sistem logları",
      en: "System logs",
      ru: "Системные журналы",
      ur: "سسٹم لاگز",
    },
    {
      tr: "Bilgi Teknolojileri ve yönetim, tüm API isteklerini Sistem Logları sayfasından izleyebilir. Kayıtlar veritabanına yazılır; kişi, tarih, yol ve metoda göre süzülüp gruplanabilir. Parola ve token alanları logda maskelenir.",
      en: "IT and management can inspect every API request on the System Logs page. Entries are stored in the database and can be filtered or grouped by person, date, path and method. Password and token fields are redacted in the log.",
      ru: "ИТ и руководство могут просматривать все API-запросы на странице «Системные журналы». Записи хранятся в базе и фильтруются или группируются по человеку, дате, пути и методу. Пароли и токены в журнале скрыты.",
      ur: "انفارمیشن ٹیکنالوجی اور انتظامیہ سسٹم لاگز صفحے پر تمام API درخواستیں دیکھ سکتی ہیں۔ اندراجات ڈیٹابیس میں محفوظ ہوتے ہیں اور شخص، تاریخ، راستہ اور طریقہ کے مطابق فلٹر یا گروپ کیے جا سکتے ہیں۔ لاگ میں پاس ورڈ اور ٹوکن چھپائے جاتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.50",
    "2026-10-05",
    {
      tr: "Başvuru PDF’inde indirmeden görüntüle",
      en: "View submission PDF without downloading",
      ru: "Просмотр PDF заявки без скачивания",
      ur: "درخواست PDF بغیر ڈاؤن لوڈ دیکھنا",
    },
    {
      tr: "Başvuru detayında PDF İndir’in yanında İndirmeden Görüntüle de var. Form PDF’i tarayıcıda açılır; indirme ayrı kalır.",
      en: "On the submission detail page, View without downloading sits next to Download PDF. The form PDF opens in the browser; download stays separate.",
      ru: "На странице заявки рядом с «Скачать PDF» есть «Смотреть без скачивания». PDF формы открывается в браузере; скачивание остаётся отдельно.",
      ur: "درخواست کی تفصیل میں PDF ڈاؤن لوڈ کے ساتھ بغیر ڈاؤن لوڈ دیکھنا بھی ہے۔ فارم PDF براؤزر میں کھلتا ہے؛ ڈاؤن لوڈ الگ رہتا ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.51",
    "2026-10-05",
    {
      tr: "İş programında süreç ve takvim durumu",
      en: "Work programme timeline and schedule stance",
      ru: "Ход работ и положение в календаре программы",
      ur: "کام کے پروگرام میں عمل اور کیلنڈر کی حالت",
    },
    {
      tr: "İş programı satırları renklerle ayrılıyor. Sözleşme ile gerçekleşen tarihler ayrı duruyor. İdareden dönüş, yeniden sunuş ve onay adımları modalda eklenip düzenlenebiliyor; her tur yeni sunuluş ve onay tarihi alabiliyor. Bugüne göre takvimin önünde yeşil, gerisinde kırmızı görünüyor.",
      en: "Work programme rows are colour-separated. Contract and occurred dates stay distinct. Authority return, resubmit, and approval steps are added and edited in a modal; each round can set a new submission and approval date. Relative to today, ahead of schedule is green and behind is red.",
      ru: "Строки программы работ различаются цветом. Договорные и фактические даты разделены. Возврат из ведомства, повторная подача и утверждение добавляются и правятся в модальном окне; каждый круг может задать новую дату подачи и утверждения. По отношению к сегодняшнему дню опережение зелёное, отставание красное.",
      ur: "کام کے پروگرام کی قطاریں رنگ سے الگ ہیں۔ معاہدہ اور وقوع کی تاریخیں الگ رہتی ہیں۔ ادارے سے واپسی، دوبارہ پیشکش اور منظوری کے مراحل ماڈل میں شامل اور ترمیم ہوتے ہیں؛ ہر دور نئی پیشکش اور منظوری کی تاریخ لے سکتا ہے۔ آج کے مقابلے میں کیلنڈر سے آگے سبز، پیچھے سرخ دکھائی دیتا ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.52",
    "2026-10-05",
    {
      tr: "Üst aramada kişiler",
      en: "People in the top search",
      ru: "Люди в верхнем поиске",
      ur: "اوپر کی تلاش میں افراد",
    },
    {
      tr: "Üst bardaki arama kişiler bölümünü de gösteriyor. Ad, soyad, unvan, konum, e-posta, telefon ve dahili numara ile kişi bulunuyor; sonuçlar türüne göre gruplanıyor.",
      en: "The top-bar search now shows a People section. Find someone by name, title, location, email, phone or extension; results are grouped by type.",
      ru: "Верхний поиск показывает блок «Люди». Ищите по имени, должности, месту, почте, телефону или внутреннему номеру; результаты сгруппированы по типу.",
      ur: "اوپر کی تلاش اب افراد کا حصہ بھی دکھاتی ہے۔ نام، عہدہ، مقام، ای میل، فون یا داخلی نمبر سے تلاش کریں؛ نتائج قسم کے مطابق گروپ ہوتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.53",
    "2026-10-05",
    {
      tr: "İş programında Başlangıç, Sunuluş, Onay",
      en: "Start, Submission, Approval on the work programme",
      ru: "Начало, подача и утверждение в программе работ",
      ur: "کام کے پروگرام میں آغاز، پیشکش، منظوری",
    },
    {
      tr: "İş programı metinleri Başlangıç, Sunuluş ve Onay diye sadeleştirildi; Fiili yerine Gerçekleşen kullanılıyor. Sol ok ile alt süreçler yazışmalardaki gibi akordeonla açılıyor.",
      en: "Work programme wording is simplified to Start, Submission and Approval; Occurred replaces the old actual label. The left arrow opens subprocesses in an accordion, like correspondence summaries.",
      ru: "В программе работ тексты упрощены до «Начало», «Подача» и «Утверждение»; вместо прежней формулировки используется «Фактически». Левая стрелка открывает подпроцессы аккордеоном, как сводки переписки.",
      ur: "کام کے پروگرام کے الفاظ آغاز، پیشکش اور منظوری پر سادہ کیے گئے؛ سابقہ لفظ کی جگہ وقوع استعمال ہوتی ہے۔ بائیں تیر سے ذیلی عمل خط و کتابت کی طرح ایکارڈین میں کھلتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.54",
    "2026-10-05",
    {
      tr: "Proje şemasında rol adları",
      en: "Role names on the project org chart",
      ru: "Названия ролей на схеме проектов",
      ur: "پروجیکٹ اسکیمہ میں کردار کے نام",
    },
    {
      tr: "Organizasyon şemasının proje görünümünde admin ve member yerine seçili dilde Yönetici ve Üye yazıyor.",
      en: "On the project view of the organisation chart, Manager and Member appear in the active language instead of admin and member.",
      ru: "В проектном виде оргсхемы вместо admin и member показываются «Руководитель» и «Участник» на выбранном языке.",
      ur: "تنظیمی خاکے کی پروجیکٹ نظر میں admin اور member کی جگہ منتخب زبان میں منتظم اور رکن لکھا ہوتا ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.55",
    "2026-10-05",
    {
      tr: "İş programında plandaki, hesaplanan ve gerçekleşen tarihler",
      en: "Planned, calculated and occurred dates on the work programme",
      ru: "Плановые, расчётные и фактические даты в программе работ",
      ur: "کام کے پروگرام میں منصوبہ، حساب شدہ اور وقوع کی تاریخیں",
    },
    {
      tr: "İş programından Süreç sütunu kaldırıldı. Her kalemde Başlangıç, Sunuluş ve Onay için plandaki, hesaplanan ve gerçekleşen tarihler ayrı ayrı görünüyor. Teslim süresi gerçekleşen başlangıca eklenerek sunuluş hesabı yapılıyor; onay süresi sunuluşa eklenerek plandaki onay ana referans olarak sabit kalıyor. Sunuluş erken gerçekleşirse onay süresi aynı kalır, hesaplanan onay tarihi öne çekilir. Gerçekleşme tarihi doluysa o aşama gerçekleşmiş sayılır. Satır düzenleme modalında bu aşamalar ve aradaki süreler sırayla girilir; idare dönüşü ve yeniden sunuş akordeonda kalır.",
      en: "The Timeline column is removed from the work programme. Each row shows planned, calculated and occurred dates for Start, Submission and Approval. Delivery days are added to the occurred start to compute submission; approval days are added to submission so the planned approval stays the fixed main reference. If submission happens early, approval days stay the same and the calculated approval date moves forward. A filled occurred date means that stage has happened. The row editor modal enters these stages and the durations between them in order; authority return and resubmit stay in the accordion.",
      ru: "Колонка «Ход» убрана из программы работ. В каждой строке отдельно видны плановые, расчётные и фактические даты начала, подачи и утверждения. Срок поставки прибавляется к фактическому началу для расчёта подачи; срок утверждения прибавляется к подаче, а плановое утверждение остаётся главным фиксированным ориентиром. Если подача произошла раньше, срок утверждения не меняется, а расчётная дата утверждения сдвигается вперёд. Заполненная фактическая дата означает, что этап выполнен. В модальном окне строки эти этапы и промежутки между ними вводятся по порядку; возврат из ведомства и повторная подача остаются в аккордеоне.",
      ur: "کام کے پروگرام سے عمل کا کالم ہٹا دیا گیا۔ ہر قسط میں آغاز، پیشکش اور منظوری کے لیے منصوبہ، حساب شدہ اور وقوع کی تاریخیں الگ دکھائی دیتی ہیں۔ پیشکش کا حساب وقوع شدہ آغاز پر ترسیل کے دنوں سے ہوتا ہے؛ منظوری کے دن پیشکش پر لگتے ہیں تاکہ منصوبہ منظوری مستحکم مرکزی حوالہ رہے۔ اگر پیشکش جلدی ہو جائے تو منظوری کے دن وہی رہتے ہیں اور حساب شدہ منظوری کی تاریخ آگے آ جاتی ہے۔ وقوع کی تاریخ بھری ہو تو وہ مرحلہ ہو چکا سمجھا جاتا ہے۔ قطار کے ترمیمی ماڈل میں یہ مراحل اور درمیانی مدتیں ترتیب سے بھری جاتی ہیں؛ ادارے سے واپسی اور دوبارہ پیشکش ایکارڈین میں رہتی ہیں۔",
    },
    "Servet Elmacı"
  ),
  note(
    "1.0.56",
    "2026-10-05",
    {
      tr: "Proje listesinde fiziksel ve finansal ilerleme",
      en: "Physical and financial progress on the project list",
      ru: "Физический и финансовый прогресс в списке проектов",
      ur: "پروجیکٹ فہرست میں جسمانی اور مالی پیش رفت",
    },
    {
      tr: "Projeler sayfasında hem kart hem liste görünümünde her projenin fiziksel ilerleme ve finansal ilerleme çubukları görünüyor. Fiziksel çubukta tamamlanan yeşil, devam eden turuncu dilimle gösterilir. Bu ilerleme bilgileri yalnızca Yönetim ve Bilgi Teknolojileri gruplarındaki kullanıcılar ile ilgili projenin yöneticilerine açıktır; diğer kullanıcılar liste ve proje detayında görmez.",
      en: "On the projects page, both the card and list views show each project's physical and financial progress bars. On the physical bar, completed work is green and in-progress work is amber. Progress is visible only to users in the Yönetim and Bilgi Teknolojileri groups and to that project's managers; everyone else does not see it on the list or project detail.",
      ru: "На странице проектов в виде карточек и списке у каждого проекта видны полосы физического и финансового прогресса. На физической полосе завершённое — зелёным, текущее — янтарным. Прогресс видят только участники групп Yönetim и Bilgi Teknolojileri и руководители соответствующего проекта; остальные не видят его ни в списке, ни в карточке проекта.",
      ur: "پروجیکٹس صفحے پر کارڈ اور فہرست دونوں نظروں میں ہر پروجیکٹ کی جسمانی اور مالی پیش رفت کی پٹیاں دکھائی دیتی ہیں۔ جسمانی پٹی میں مکمل سبز اور جاری کام کهربئی ہوتا ہے۔ پیش رفت صرف Yönetim اور Bilgi Teknolojileri گروپوں کے صارفین اور اس پروجیکٹ کے منتظمین کو دکھائی دیتی ہے؛ باقی فہرست یا تفصیل میں نہیں دیکھتے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.57",
    "2026-10-05",
    {
      tr: "Şemada önce yöneticiler",
      en: "Managers first on the org chart",
      ru: "Сначала руководители в схеме",
      ur: "اسکیمہ میں پہلے منتظمین",
    },
    {
      tr: "Organizasyon şemasında Proje Şeması ve Konum Şeması proje gruplarında önce Yönetici, sonra Üye sıralanıyor.",
      en: "On the organisation chart, in Project Schema and Location Schema project groups, Managers are listed before Members.",
      ru: "В схеме организации в группах проектов на вкладках «Проекты» и «Локации» сначала показываются руководители, затем участники.",
      ur: "تنظیمی خاکے میں پروجیکٹ اسکیمہ اور مقام اسکیمہ کی پروجیکٹ گروپوں میں پہلے منتظم، پھر رکن دکھائی دیتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.58",
    "2026-10-05",
    {
      tr: "Konum şeması kayıtlı konuma göre",
      en: "Location chart by registered location",
      ru: "Схема локаций по зарегистрированному месту",
      ur: "مقام اسکیمہ رجسٹرڈ مقام کے مطابق",
    },
    {
      tr: "Organizasyon şemasında Konum Şeması artık kişileri kayıtlı konumlarına göre grupluyor. Projeleri proje konumuna göre gösteren görünüm Proje Konum Şeması adlı ayrı bir sekmeye taşındı.",
      en: "On the organisation chart, Location Chart now groups people by their registered location. The view that groups projects by project location moved to a separate tab named Project Location Chart.",
      ru: "В схеме организации вкладка «Схема локаций» теперь группирует людей по зарегистрированному месту. Вид с группировкой проектов по месту проекта перенесён на отдельную вкладку «Схема локаций проектов».",
      ur: "تنظیمی خاکے میں مقام اسکیمہ اب افراد کو ان کے رجسٹرڈ مقام کے مطابق گروپ کرتی ہے۔ پروجیکٹس کو پروجیکٹ مقام کے مطابق دکھانے والا منظر الگ ٹیب پروجیکٹ مقام اسکیمہ میں منتقل ہو گیا۔",
    }
  ),
  note(
    "1.0.59",
    "2026-10-06",
    {
      tr: "Envanteri yalnız Yönetim ve Bilgi Teknolojileri düzenler",
      en: "Only Yönetim and Bilgi Teknolojileri edit inventory",
      ru: "Имущество правят только Yönetim и Bilgi Teknolojileri",
      ur: "انوینٹری صرف Yönetim اور Bilgi Teknolojileri درست کرتے ہیں",
    },
    {
      tr: "Envanter ve ayarlar sayfalarında genel kullanıcı grubu demirbaş ekleyemez, düzenleyemez veya silemez. Ekleme ve düzenleme yalnızca Yönetim ve Bilgi Teknolojileri gruplarına açıktır; diğerleri kayıtları yalnızca görür.",
      en: "On the inventory and settings pages, the general user group cannot add, edit, or delete assets. Adding and editing are open only to the Yönetim and Bilgi Teknolojileri groups; everyone else can only view the records.",
      ru: "На страницах имущества и настроек группа Genel не может добавлять, править или удалять активы. Добавление и правка открыты только группам Yönetim и Bilgi Teknolojileri; остальные только смотрят записи.",
      ur: "انوینٹری اور ترتیبات کے صفحات پر عام صارف گروپ اثاثہ شامل، درست یا مٹا نہیں سکتا۔ شامل کرنا اور درست کرنا صرف Yönetim اور Bilgi Teknolojileri گروپوں کے لیے کھلا ہے؛ باقی صرف ریکارڈ دیکھتے ہیں۔",
    },
    "Dide Özdikmen"
  ),
  note(
    "1.0.60",
    "2026-10-06",
    {
      tr: "Proje numarası adla birlikte",
      en: "Project number next to the name",
      ru: "Номер проекта рядом с названием",
      ur: "پروجیکٹ نمبر نام کے ساتھ",
    },
    {
      tr: "Alter proje numarası (alter_project_no), proje adının yazıldığı her yerde adın yanında görünüyor: liste, detay, şema, görevler, dosyalar, yazışmalar, çalışma kayıtları ve arama.",
      en: "The Alter project number (alter_project_no) appears beside the project name wherever that name is shown: list, detail, org chart, tasks, files, correspondence, work logs, and search.",
      ru: "Номер проекта Alter (alter_project_no) показывается рядом с названием везде, где оно есть: список, карточка, схема, задачи, файлы, переписка, журнал работ и поиск.",
      ur: "Alter پروجیکٹ نمبر (alter_project_no) جہاں بھی پروجیکٹ کا نام لکھا ہو اس کے ساتھ نظر آتا ہے: فہرست، تفصیل، اسکیمہ، کام، فائلیں، خط و کتابت، کام کے ریکارڈ اور تلاش۔",
    },
    "Dide Özdikmen"
  ),
  note(
    "1.0.61",
    "2026-10-06",
    {
      tr: "Uygulama arayüzü dört dilde",
      en: "App interface in four languages",
      ru: "Интерфейс приложения на четырёх языках",
      ur: "ایپ انٹرفیس چار زبانوں میں",
    },
    {
      tr: "Portal uygulamasındaki sabit arayüz metinleri (menü, buton, toast, boş durum, form ve sekme etiketleri) Türkçe, İngilizce, Rusça ve Urduca dil sözlüğüne bağlandı. Dil değişince tarihler ve ülke adları da seçilen dile uyuyor. Veritabanından gelen içerikler bu yayının dışında.",
      en: "Fixed UI copy in the portal app (menus, buttons, toasts, empty states, form and tab labels) is wired to the Turkish, English, Russian, and Urdu dictionary. Dates and country names follow the selected language. Content that comes from the database is outside this release.",
      ru: "Фиксированные тексты интерфейса портала (меню, кнопки, уведомления, пустые состояния, подписи форм и вкладок) связаны со словарями турецкого, английского, русского и урду. Даты и названия стран следуют выбранному языку. Содержимое из базы данных в этот выпуск не входит.",
      ur: "پورٹل ایپ کے مقررہ انٹرفیس متن (مینو، بٹن، اطلاع، خالی حالت، فارم اور ٹیب لیبل) ترکی، انگریزی، روسی اور اردو لغت سے منسلک ہیں۔ تاریخیں اور ملک کے نام منتخب زبان کے مطابق ہیں۔ ڈیٹابیس سے آنے والا مواد اس اشاعت سے باہر ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.62",
    "2026-10-06",
    {
      tr: "Takvimde hafta görünümü",
      en: "Week view on the calendar",
      ru: "Недельный вид в календаре",
      ur: "کیلنڈر میں ہفتہ منظر",
    },
    {
      tr: "Takvimde Gün, Ay ve Yıl seçeneklerinin arasına Hafta eklendi. Hafta görünümü Pazartesi–Pazar kolonlarında saat ızgarası gösterir; oklarla bir hafta ileri veya geri gidilir.",
      en: "Week was added between Day, Month and Year on the calendar. Week view shows a timed grid across Monday–Sunday columns; the arrows move one week forward or back.",
      ru: "Между «День», «Месяц» и «Год» в календаре добавлена «Неделя». Недельный вид показывает сетку по часам в колонках с понедельника по воскресенье; стрелки переключают неделю вперёд или назад.",
      ur: "کیلنڈر میں دن، مہینہ اور سال کے درمیان ہفتہ شامل ہوا۔ ہفتہ منظر پیر تا اتوار کالموں میں گھنٹہ جال دکھاتا ہے؛ تیر ایک ہفتہ آگے یا پیچھے لے جاتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.63",
    "2026-10-06",
    {
      tr: "Yazışmalar Excel indirilebilir",
      en: "Correspondence can be downloaded as Excel",
      ru: "Переписку можно скачать в Excel",
      ur: "خط و کتابت ایکسل میں ڈاؤن لوڈ ہو سکتی ہے",
    },
    {
      tr: "Yazışmalar sayfasında ve projenin Yazışmalar sekmesinde listedeki tüm yazışmalar Excel olarak indirilebilir. Dosya adları metin olarak yer alır; dosyanın kendisine bağlantı yoktur çünkü indirme zaten geçici bağlantı ile yapılır.",
      en: "On the Correspondence page and the project Correspondence tab, all listed items can be downloaded as Excel. File names appear as text; there is no link to the file itself because downloads already use temporary links.",
      ru: "На странице переписки и во вкладке переписки проекта весь список можно скачать в Excel. Имена файлов идут текстом; ссылки на сами файлы нет, потому что скачивание уже идёт по временным ссылкам.",
      ur: "خط و کتابت صفحے اور پروجیکٹ کی خط و کتابت ٹیب میں فہرست کی تمام اشیاء ایکسل میں ڈاؤن لوڈ ہو سکتی ہیں۔ فائل کے نام متن میں ہوتے ہیں؛ خود فائل کا لنک نہیں کیونکہ ڈاؤن لوڈ پہلے سے عارضی لنک سے ہوتا ہے۔",
    },
    "Dide Özdikmen"
  ),
  note(
    "1.0.64",
    "2026-10-06",
    {
      tr: "Günlük sürüm güncellemesi maili",
      en: "Daily version update email",
      ru: "Ежедневное письмо об обновлениях версий",
      ur: "روزانہ ورژن اپ ڈیٹ ای میل",
    },
    {
      tr: "Her gün 21:02’de (sunucu UTC iken 18:02) o günün sürüm notları, yazışma ve çalışma kaydı özetlerinin gittiği .env alıcılarına mail olarak gönderilir. RELEASE_DAILY_SUMMARY_RECIPIENTS boşsa mevcut yazışma ve çalışma kaydı alıcıları kullanılır.",
      en: "Every day at 21:02 (18:02 when the server is on UTC), that day’s release notes are emailed to the same .env recipients as the correspondence and work-log digests. If RELEASE_DAILY_SUMMARY_RECIPIENTS is empty, the existing correspondence and work-log recipients are used.",
      ru: "Каждый день в 21:02 (18:02, если сервер в UTC) заметки о версиях за этот день уходят тем же получателям из .env, что и сводки переписки и журнала работ. Если RELEASE_DAILY_SUMMARY_RECIPIENTS пуст, берутся текущие получатели переписки и журнала работ.",
      ur: "ہر روز 21:02 پر (سرور UTC ہو تو 18:02) اس دن کے ورژن نوٹس خط و کتابت اور کام کے ریکارڈ خلاصوں والے .env وصول کنندگان کو میل ہوتے ہیں۔ RELEASE_DAILY_SUMMARY_RECIPIENTS خالی ہو تو موجودہ خط و کتابت اور کام کے ریکارڈ وصول کنندگان استعمال ہوتے ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.65",
    "2026-10-07",
    {
      tr: "Yönetim ve BT proje çalışma saatlerini görür",
      en: "Management and IT see project work hours",
      ru: "Руководство и ИТ видят часы по проектам",
      ur: "انتظامیہ اور آئی ٹی پروجیکٹ کام کے گھنٹے دیکھتے ہیں",
    },
    {
      tr: "Yönetim ve Bilgi Teknolojileri grupları, proje çalışma kayıtlarını proje yöneticilerinin gördüğü gibi ekibin tamamı için görür; yalnızca kendi satırlarıyla sınırlı kalmazlar. Çalışma kayıtları listesinde de aynı kapsam geçerlidir.",
      en: "The Yönetim and Bilgi Teknolojileri groups see project work logs for the whole team the same way project managers do; they are not limited to their own rows. The same scope applies on the work-logs list.",
      ru: "Группы Yönetim и Bilgi Teknolojileri видят записи о работе по проекту для всей команды так же, как руководители проекта, а не только свои строки. Тот же охват действует в общем списке журнала работ.",
      ur: "Yönetim اور Bilgi Teknolojileri گروپ پروجیکٹ کے کام کے ریکارڈ پوری ٹیم کے لیے ویسے ہی دیکھتے ہیں جیسے پروجیکٹ مینیجر؛ صرف اپنی قطاریں نہیں۔ کام کے ریکارڈ کی فہرست میں بھی یہی دائرہ ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.66",
    "2026-10-07",
    {
      tr: "Proje yöneticisi taşeron yönetebilir",
      en: "Project managers can manage subcontractors",
      ru: "Руководители проекта управляют субподрядчиками",
      ur: "پروجیکٹ مینیجر ٹھیکے دار سنبھال سکتا ہے",
    },
    {
      tr: "Taşeronları görüntüleme, ekleme ve düzenleme yine proje yöneticilerine açık. Projede bağlama, çıkarma ve sözleşme dosyası da proje yöneticisi ile Yönetim / Bilgi Teknolojileri için çalışır; yanlışlıkla yalnız Yönetim’e kilitlenen yetki düzeltildi.",
      en: "Viewing, adding, and editing subcontractors is open to project managers again. Linking on a project, unlinking, and contract files work for the project manager as well as Yönetim / Bilgi Teknolojileri; the lock that wrongly limited this to Yönetim only is fixed.",
      ru: "Просмотр, добавление и правка субподрядчиков снова открыты руководителям проекта. Привязка к проекту, отвязка и файлы договоров работают для руководителя проекта, а также Yönetim / Bilgi Teknolojileri; ошибочная блокировка только для Yönetim исправлена.",
      ur: "ٹھیکے دار دیکھنا، شامل اور درست کرنا پھر پروجیکٹ مینیجر کے لیے کھلا ہے۔ پروجیکٹ پر جوڑنا، نکالنا اور معاہدہ فائلیں پروجیکٹ مینیجر کے ساتھ Yönetim / Bilgi Teknolojileri کے لیے بھی چلتی ہیں؛ غلطی سے صرف Yönetim تک محدود اجازت ٹھیک ہوئی۔",
    },
    "Hamza Dakman"
  ),
  note(
    "1.0.67",
    "2026-10-07",
    {
      tr: "İş programı teslimleri ve doğum günleri takvimde",
      en: "Work programme deliveries and birthdays on the calendar",
      ru: "Сдачи по программе работ и дни рождения в календаре",
      ur: "کیلنڈر میں کام پروگرام سپردگیاں اور سالگرہیں",
    },
    {
      tr: "Takvimde turuncu renkli İş Programı Teslim katmanı eklendi; etapların planlanan teslim (sunuluş) tarihleri önemli gün olarak görünür. Özel Günler katmanı listenin en altında kalır ve kişilerin doğum günlerini gösterir. Sığmayan kayıtlar tıklanınca modalda açılır; ilgili sayfaya oradan gidilebilir.",
      en: "An orange Work programme delivery layer was added on the calendar; planned stage delivery (submission) dates show as important days. The Special days layer stays at the bottom of the list and shows people’s birthdays. Truncated entries open in a modal on click; related pages are reached from there.",
      ru: "В календаре добавлен оранжевый слой «Сдача по программе работ»; плановые даты сдачи этапов видны как важные дни. Слой «Особые дни» остаётся внизу списка и показывает дни рождения. Обрезанные записи открываются в модальном окне по клику; связанные страницы открываются оттуда.",
      ur: "کیلنڈر میں نارنجی رنگ کی کام پروگرام سپردگی تہ شامل ہوئی؛ مراحل کی منصوبہ بند سپردگی (جمع) تاریخیں اہم دن کے طور پر نظر آتی ہیں۔ خاص دن تہ فہرست کے سب سے نیچے رہتی ہے اور لوگوں کی سالگرہیں دکھاتی ہے۔ نہ سمونے والے اندراجات کلک پر ماڈل میں کھلتے ہیں؛ متعلقہ صفحات وہیں سے کھلتے ہیں۔",
    },
    "Mustafa Yıldızhan"
  ),
  note(
    "1.0.68",
    "2026-10-07",
    {
      tr: "Sol menüde bildirim sayısı",
      en: "Notification count on the left menu",
      ru: "Счётчик уведомлений в левом меню",
      ur: "بائیں مینو میں اطلاع شمار",
    },
    {
      tr: "Okunmamış bildirim sayısı, sağ üstteki zilde olduğu gibi sol menüdeki Bildirimler satırının yanında da görünür.",
      en: "The unread notification count appears next to Notifications in the left menu, the same way it does on the bell at the top right.",
      ru: "Число непрочитанных уведомлений видно рядом с пунктом «Уведомления» в левом меню — так же, как на колокольчике справа сверху.",
      ur: "نہ پڑھی ہوئی اطلاعات کی تعداد دائیں اوپر گھنٹی کی طرح بائیں مینو میں اطلاعات کے ساتھ بھی نظر آتی ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.69",
    "2026-10-07",
    {
      tr: "Form PDF’inde daha küçük yazı ve imza adları",
      en: "Smaller type and signature names on form PDFs",
      ru: "Мельче шрифт и имена в подписях PDF форм",
      ur: "فارم PDF میں چھوٹا متن اور دستخطی نام",
    },
    {
      tr: "Form PDF yazıtipi biraz küçültüldü; içerik tek sayfaya daha kolay sığar. Alt imza alanında Başvuran ve Onaylayan adları yazılır; tarih, görüntülenen veya indirilen günün tarihi olarak otomatik gelir; çıktı imzaya hazırdır.",
      en: "Form PDF type is slightly smaller so the content fits on one page more easily. The signature block at the bottom shows the applicant and approver names; the date is filled automatically with the day the PDF is viewed or downloaded; the printout is ready for signature.",
      ru: "Шрифт PDF формы чуть уменьшен — содержимое легче умещается на одну страницу. В блоке подписи внизу указаны имена заявителя и утверждающего; дата подставляется автоматически — день просмотра или скачивания; лист готов к подписи.",
      ur: "فارم PDF کا خط تھوڑا چھوٹا کیا گیا تاکہ مواد ایک صفحے پر بہتر سمائے۔ نیچے دستخط بلاک میں درخواست گزار اور منظوری دینے والے کے نام لکھے ہوتے ہیں؛ تاریخ PDF دیکھنے یا ڈاؤن لوڈ کے دن کی خود آتی ہے؛ پرنٹ دستخط کے لیے تیار ہے۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.70",
    "2026-10-07",
    {
      tr: "Çalışma kaydı açıklamasında iki satır",
      en: "Two rows for the work-log description",
      ru: "Две строки в описании записи о работе",
      ur: "کام کے ریکارڈ کی وضاحت میں دو سطریں",
    },
    {
      tr: "Proje çalışma kaydı formunda açıklama alanı tek satır yerine en az iki satır görünür; daha uzun metin yazmak kolaylaşır.",
      en: "On the project work-log form, the description field shows at least two rows instead of one line, so longer notes are easier to write.",
      ru: "В форме записи о работе по проекту поле описания показывает не менее двух строк вместо одной — длинные заметки писать проще.",
      ur: "پروجیکٹ کام کے ریکارڈ فارم میں وضاحت کا خانہ ایک سطر کی بجائے کم از کم دو سطریں دکھاتا ہے؛ لمبی نوٹ لکھنا آسان ہوتا ہے۔",
    },
    "Mehtap GÜLER"
  ),
  note(
    "1.0.71",
    "2026-10-07",
    {
      tr: "Taşeron sözleşmesini indirmeden görüntüleme",
      en: "View a subcontractor contract without downloading",
      ru: "Просмотр договора субподрядчика без скачивания",
      ur: "ٹھیکے دار کا معاہدہ بغیر ڈاؤن لوڈ دیکھنا",
    },
    {
      tr: "Proje taşeron sözleşmelerinde, dosya ve form PDF’lerinde olduğu gibi İndirmeden Görüntüle seçeneği vardır. Desteklenen türler tarayıcıda açılır; indirme ayrı kalır.",
      en: "On project subcontractor contracts, View without downloading is available the same way as for files and form PDFs. Supported types open in the browser; download stays separate.",
      ru: "В договорах субподрядчиков проекта есть «Смотреть без скачивания», как у файлов и PDF форм. Поддерживаемые типы открываются в браузере; скачивание остаётся отдельно.",
      ur: "پروجیکٹ ٹھیکے دار معاہدوں میں فائلوں اور فارم PDF کی طرح بغیر ڈاؤن لوڈ دیکھنا بھی ہے۔ معاون اقسام براؤزر میں کھلتی ہیں؛ ڈاؤن لوڈ الگ رہتا ہے۔",
    },
    "Osman DÜĞENCİ"
  ),
  note(
    "1.0.72",
    "2026-10-08",
    {
      tr: "Profil fotoğrafı avatarlarda",
      en: "Profile photos on avatars",
      ru: "Фото профиля на аватарах",
      ur: "اواتار پر پروفائل تصویر",
    },
    {
      tr: "Yüklenmiş profil fotoğrafı, baş harf yerine kişiler listesi, şemalar, proje üyeleri, geçmiş ve sağ üst menü gibi ismin göründüğü avatarlarda gösterilir. Fotoğraf yoksa baş harfler kalır.",
      en: "When a profile photo is uploaded, it appears on avatars wherever the name is shown—people lists, charts, project members, history, and the top-right menu—instead of initials. Initials remain when there is no photo.",
      ru: "Загруженное фото профиля показывается на аватарах везде, где видно имя: списки людей, схемы, участники проекта, история и меню справа сверху — вместо инициалов. Без фото остаются инициалы.",
      ur: "اپ لوڈ شدہ پروفائل تصویر نام والے اواتار پر ابتدائی حروف کی بجائے نظر آتی ہے—افراد کی فہرست، خاکے، پروجیکٹ اراکین، تاریخ اور دائیں اوپر مینو۔ تصویر نہ ہو تو ابتدائی حروف رہتے ہیں۔",
    },
    null
  ),
  note(
    "1.0.73",
    "2026-10-19",
    {
      tr: "Proje detay sekmeleri sola hizalı",
      en: "Project detail tabs left-aligned",
      ru: "Вкладки проекта выровнены влево",
      ur: "پروجیکٹ تفصیل ٹیب بائیں سیدھ میں",
    },
    {
      tr: "Proje detay sayfasındaki sekmeler artık ortada değil, solda hizalı durur.",
      en: "Tabs on the project detail page are left-aligned instead of centered.",
      ru: "Вкладки на странице проекта выровнены по левому краю, а не по центру.",
      ur: "پروجیکٹ تفصیل صفحے پر ٹیب اب درمیان کی بجائے بائیں طرف سیدھ میں ہیں۔",
    },
    "Taylan KOCA"
  ),
  note(
    "1.0.74",
    "2026-10-19",
    {
      tr: "Proje şantiyeleri",
      en: "Project construction sites",
      ru: "Стройплощадки проекта",
      ur: "پروجیکٹ شانتے (سائٹس)",
    },
    {
      tr: "Proje detayında Ekip’in yanında Şantiyeler sekmesi açıldı. Her şantiyenin adı, adresi, lokasyonu ve slug’ı vardır; proje ekibinden kişiler şantiyeye Yönetici veya Üye olarak eklenebilir.",
      en: "A Sites tab sits next to Team on the project detail page. Each site has a name, address, location, and slug; people from the project team can be added as Manager or Member on a site.",
      ru: "Рядом с «Командой» на карточке проекта появилась вкладка «Площадки». У площадки есть название, адрес, локация и slug; участников команды проекта можно назначить менеджером или участником площадки.",
      ur: "پروجیکٹ تفصیل میں ٹیم کے ساتھ شانتے ٹیب کھلا۔ ہر شانتے کا نام، پتہ، مقام اور slug ہے؛ پروجیکٹ ٹیم سے افراد کو شانتے پر منتظم یا رکن بنایا جا سکتا ہے۔",
    },
    "Yiğit Gezer"
  ),
  note(
    "1.0.75",
    "2026-12-07",
    {
      tr: "Giriş sayfasında dil seçimi",
      en: "Language choice on the sign-in page",
      ru: "Выбор языка на странице входа",
      ur: "سائن ان صفحے پر زبان کا انتخاب",
    },
    {
      tr: "Giriş sayfasının sağ üstünden dil seçilebiliyor. İlk açılışta tarayıcının dili kullanılıyor. Rusça ve Urduca çeviriler tamamlandı; menü, bildirim ve onay metinlerinin hepsi seçilen dilde görünüyor.",
      en: "The language can be chosen at the top right of the sign-in page. On first visit the browser language is used. Russian and Urdu translations are complete; menus, notices and confirmations all appear in the chosen language.",
      ru: "Язык можно выбрать в правом верхнем углу страницы входа. При первом открытии используется язык браузера. Русский и урду переведены полностью; меню, уведомления и подтверждения показываются на выбранном языке.",
      ur: "سائن ان صفحے کے اوپر دائیں جانب سے زبان چنی جا سکتی ہے۔ پہلی بار براؤزر کی زبان استعمال ہوتی ہے۔ روسی اور اردو ترجمے مکمل ہیں؛ مینو، اطلاعات اور تصدیقی پیغامات منتخب زبان میں نظر آتے ہیں۔",
    }
  ),
];

export function compareReleaseId(a: string, b: string): number {
  const left = a.split(".").map((part) => Number(part) || 0);
  const right = b.split(".").map((part) => Number(part) || 0);
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const gap = (left[index] || 0) - (right[index] || 0);
    if (gap !== 0) return gap;
  }
  return 0;
}

export function releasesNewestFirst<T extends { id: string; recordId?: number | null }>(list?: T[]): T[] {
  const rows = list || (releases as unknown as T[]);
  return [...rows].sort((a, b) => {
    const byCode = compareReleaseId(b.id, a.id);
    if (byCode !== 0) return byCode;
    return (b.recordId || 0) - (a.recordId || 0);
  });
}

export type RemoteRelease = {
  id?: number | null;
  code: string;
  released_on?: string | null;
  title?: Partial<Record<Locale, string | null>> | null;
  body?: Partial<Record<Locale, string | null>> | null;
  suggested_by?: { id?: number; name?: string | null } | null;
};

export type ShownRelease = ReleaseNote & { suggestedBy: string | null; recordId?: number | null };

function filled(value: string | null | undefined) {
  const text = (value || "").trim();
  return text || null;
}

function applyRemote(note: ReleaseNote, remote?: RemoteRelease): ShownRelease {
  const named = filled(note.suggestedBy);
  if (!remote) return { ...note, suggestedBy: named, recordId: null };
  const title = { ...note.title };
  const body = { ...note.body };
  (["tr", "en", "ru", "ur"] as Locale[]).forEach((locale) => {
    const nextTitle = filled(remote.title?.[locale]);
    const nextBody = filled(remote.body?.[locale]);
    if (nextTitle) title[locale] = nextTitle;
    if (nextBody) body[locale] = nextBody;
  });
  return {
    id: note.id,
    date: filled(remote.released_on) || note.date,
    title,
    body,
    suggestedBy: filled(remote.suggested_by?.name) || named,
    recordId: remote.id ? Number(remote.id) : null,
  };
}

/** Backend kaydı metni ve öneren kişiyi örtüştürür. Yönetimde eklenen yeni yayın da listeye girer. */
export function withRemoteReleases(remote: RemoteRelease[] | null | undefined): ShownRelease[] {
  const rows = remote || [];
  const byCode = new Map(rows.map((row) => [row.code, row]));
  const known = new Set(releases.map((note) => note.id));
  const merged = releases.map((note) => applyRemote(note, byCode.get(note.id)));
  const extras = rows
    .filter((row) => row.code && !known.has(row.code))
    .map((row) => {
      const titleTr = filled(row.title?.tr) || row.code;
      const bodyTr = filled(row.body?.tr) || "";
      return applyRemote(
        {
          id: row.code,
          date: filled(row.released_on) || "",
          title: {
            tr: titleTr,
            en: filled(row.title?.en) || titleTr,
            ru: filled(row.title?.ru) || titleTr,
            ur: filled(row.title?.ur) || titleTr,
          },
          body: {
            tr: bodyTr,
            en: filled(row.body?.en) || bodyTr,
            ru: filled(row.body?.ru) || bodyTr,
            ur: filled(row.body?.ur) || bodyTr,
          },
        },
        row
      );
    });
  return releasesNewestFirst([...merged, ...extras]);
}

export function latestRelease(list: ReleaseNote[] = releases): ReleaseNote {
  return releasesNewestFirst(list)[0];
}
