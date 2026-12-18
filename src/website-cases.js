// Re-enable the card, case page and published media together.
export const publishIfcc = false;

const ifccCase = {
  "/cases/ifcc": {
    id: "ifcc",
    title: "МФКЦ",
    headline: "Сайт Международного финансового центра",
    url: "https://ifcc.by/ru/",
    domain: "ifcc.by",
    logo: "/assets/ifcc-logo.svg",
    summary: "Интерактивная презентация комплекса с навигацией по башням и панорамным обзором 360°",
    description: "МФКЦ — комплекс из пяти башен с офисами, бизнес-апартаментами и общественными пространствами в Minsk World. На сайте можно изучить башни, посмотреть, что есть рядом, на интерактивной карте, осмотреть город в панораме 360° и оставить заявку.",
    role: "Спроектировала UX/UI и выстроила повествование сайта от первого впечатления к действию. Продумала, как через выбор башен, карту и панораму 360° посетитель постепенно знакомится с комплексом, а затем может перейти к заявке.",
    gallery: [
      { file: "ifcc-story.png", preview: "case-gallery/ifcc-story.webp", width: 1080, height: 1350, alt: "Обложка From Scale to Story с мобильной версией сайта МФКЦ" },
      { file: "ifcc-towers-map.png", preview: "case-gallery/ifcc-towers-map.webp", width: 1620, height: 2025, alt: "Мобильные экраны башни Венера и интерактивной карты" },
      { file: "ifcc-cover.png", preview: "case-gallery/ifcc-cover.webp", width: 1620, height: 2025, alt: "Панорама 360° с вертолётной площадки на экране планшета" },
      { file: "ifcc-enquiry.png", preview: "case-gallery/ifcc-enquiry.webp", width: 1620, height: 2025, alt: "Форма заявки на планшете и телефоне" },
    ],
  },
};

export const websiteCases = {
  ...(publishIfcc ? ifccCase : {}),
  "/cases/dana-mall": {
    id: "dana",
    title: "Dana Mall",
    headline: "Редизайн сайта Dana Mall",
    url: "https://dana-mall.com/",
    domain: "dana-mall.com",
    logo: "/assets/dana-mall-logo.png",
    logoWidth: 280,
    logoHeight: 42,
    summary: "Сайт торгового центра для планирования визита и навигации внутри ТЦ",
    description: "Магазины, рестораны, события и карта торгового центра собраны вокруг задач посетителя: решить, куда пойти, и найти нужное место уже в Dana Mall.",
    role: "Единственный дизайнер проекта. Провела исследование, пересобрала структуру сайта, спроектировала ключевые страницы и интерактивную карту, сопровождала разработку.",
    gallery: [
      { file: "dana-mockup-winter.png", preview: "case-gallery/dana-mockup-winter.webp", width: 1672, height: 941,
        screen: "/assets/dana-screen.png", previewScreen: "/assets/case-gallery/dana-screen.webp", alt: "Сайт Dana Mall в мокапе монитора" },
      { file: "dana-map-phone.png", preview: "case-gallery/dana-map-phone.webp", width: 1121, height: 1403, alt: "Интерактивная карта Dana Mall на экране телефона" },
      { file: "dana-tablets.png", preview: "case-gallery/dana-tablets.webp", width: 3708, height: 2700, alt: "Кинотеатр, новости и акции Dana Mall на планшетах" },
      { file: "dana-responsive-v3.png", preview: "case-gallery/dana-responsive-v3.webp", width: 2160, height: 2700, alt: "Новости и каталог магазинов Dana Mall на планшете и телефоне" },
    ],
  },
  "/cases/sopen-park": {
    id: "sopen",
    title: "Sopen Park",
    headline: "Сайт жилого комплекса Sopen Park",
    url: "https://sopenpark.rs/",
    domain: "sopenpark.rs",
    logo: "/assets/sopen-park-logo.svg",
    logoWidth: 138,
    logoHeight: 62,
    summary: "Визуальный выбор квартир и поиск по параметрам для жилого комплекса в Нише",
    description: "Сайт знакомит с комплексом в Сербии и помогает перейти к выбору квартиры. Можно изучить здание и планы этажей или сузить подборку с помощью фильтров.",
    role: "UX/UI-дизайн. Проектирование сценария выбора квартиры, фильтров и просмотра планировок.",
    gallery: [
      { file: "sopen-mockup-clean.png", preview: "case-gallery/sopen-mockup-clean.webp", width: 1586, height: 992, alt: "Сайт Sopen Park в мокапе" },
      { file: "sopen-card.webp", width: 900, height: 789, alt: "Экраны выбора квартиры в Sopen Park" },
    ],
  },
};
