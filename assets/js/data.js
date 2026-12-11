/* Демо-каталог TexStudio. 15 груп — реальні (texstudio.com.ua); підкатегорії, товари, ціни й атрибути — заглушки. */
var TS = window.TS = window.TS || {};
(function () {
  const L = TS.lang || 'ua';
  const pickL = v => (Array.isArray(v) ? v[{ ua: 0, ru: 1, en: 2 }[L]] : v);
  TS.L = pickL;
  TS.colors = [
    ['pudra', ['Пудра', 'Пудра', 'Powder'], '#E9B7AE'], ['tilesnyi', ['Тілесний', 'Телесный', 'Nude'], '#D9A98C'],
    ['moloko', ['Молочний', 'Молочный', 'Milk'], '#F3EADB'], ['bilyi', ['Білий', 'Белый', 'White'], '#FBFBF8'],
    ['chornyi', ['Чорний', 'Чёрный', 'Black'], '#1E1A1D'], ['kava', ['Кава з молоком', 'Кофе с молоком', 'Latte'], '#A88468'],
    ['malyna', ['Малиновий', 'Малиновый', 'Raspberry'], '#C2185B'], ['bordo', ['Бордо', 'Бордо', 'Burgundy'], '#6D1B2F'],
    ['blakytnyi', ['Блакитний', 'Голубой', 'Sky blue'], '#8EC5E6'], ['shavlia', ['Шавлія', 'Шалфей', 'Sage'], '#9DB39A'],
    ['lavanda', ['Лаванда', 'Лаванда', 'Lavender'], '#B7A6D6'], ['grafit', ['Графіт', 'Графит', 'Graphite'], '#4A4F57'],
    ['neon', ['Неон-рожевий', 'Неон-розовый', 'Neon pink'], '#FF4F9A'], ['smaragd', ['Смарагд', 'Изумруд', 'Emerald'], '#1F7A63']
  ].map(([key, n, hex]) => ({ key, name: pickL(n), hex }));
  const U = { m: ['м', 'м', 'm'], pc: ['шт', 'шт', 'pcs'], pack: ['уп', 'уп', 'pack'], pair: ['пара', 'пара', 'pair'] };
  const A = { width: ['Ширина', 'Ширина', 'Width'], size: ['Розмір', 'Размер', 'Size'], thick: ['Товщина', 'Толщина', 'Thickness'], origin: ['Країна', 'Страна', 'Country'], brand: ['Виробник', 'Производитель', 'Brand'] };
  const C = (key, n, kind, unit, attr, subs, base, note) => ({ key, name: pickL(n), note: note ? pickL(note) : '', kind, unit: pickL(U[unit]), unitKey: unit, attr: attr ? { key: attr[0], label: pickL(A[attr[1]]) } : null, subs: subs.map(([k, nm]) => ({ key: k, name: pickL(nm) })), base });
  TS.categories = [
    C('merezhyvo', ['Мереживо', 'Кружево', 'Lace'], 'lace', 'm', ['origin', 'origin'], [['elastychne', ['Мереживо еластичне', 'Кружево эластичное', 'Stretch lace']], ['neelastychne', ['Мереживо нееластичне', 'Кружево неэластичное', 'Rigid lace']], ['galun', ['Мереживо-галун', 'Кружево-галун', 'Lace trim']], ['vii', ['Мереживо «вії»', 'Кружево «ресничка»', 'Eyelash lace']]], [95, 70, 48, 160]),
    C('gumka', ['Гумка та еластична тасьма', 'Резинка и эластичная тесьма', 'Elastics & stretch tape'], 'elastic', 'm', ['width', 'width'], [['bretel', ['Бретель', 'Бретель', 'Strap elastic']], ['obrobna', ['Гумка обробна', 'Резинка отделочная', 'Trim elastic']], ['beika', ['Бейка', 'Бейка', 'Binding']], ['stanova', ['Гумка станова', 'Резинка поясная', 'Waistband elastic']]], [15, 14, 12, 22], ['бретель, обробка, бейка', 'бретель, отделка, бейка', 'straps, trims, binding']),
    C('furnitura', ['Білизняна фурнітура', 'Бельевая фурнитура', 'Lingerie hardware'], 'hardware', 'pc', ['width', 'size'], [['rehuliatory', ['Регулятор', 'Регулятор', 'Slider']], ['kiltsia', ['Кільце', 'Кольцо', 'Ring']], ['zastibky', ['Застібка-гачок', 'Застёжка-крючок', 'Hook & eye']], ['hachky', ['Гачок для бретелі', 'Крючок для бретели', 'Strap hook']]], [4, 3, 9, 3]),
    C('zalyshky', ['Залишки зі знижками', 'Остатки со скидками', 'Remnants on sale'], 'remnant', 'm', null, [['merezhyvo', ['Залишок мережива', 'Остаток кружева', 'Lace remnant']], ['sitka', ['Залишок сітки', 'Остаток сетки', 'Mesh remnant']], ['gumka', ['Залишок бретелі', 'Остаток бретели', 'Strap remnant']]], [60, 70, 9]),
    C('tunelna', ['Тунельна тасьма', 'Тоннельная тесьма', 'Channeling tape'], 'tunnel', 'm', ['width', 'width'], [['spaiana', ['Тасьма спаяна', 'Тесьма спаянная', 'Bonded tape']], ['tkana', ['Тасьма ткана', 'Тесьма тканая', 'Woven tape']]], [25, 28]),
    C('mikrofibra', ['Мікрофібра і біфлекс', 'Микрофибра и бифлекс', 'Microfiber & biflex'], 'fabric', 'm', ['origin', 'origin'], [['mikrofibra', ['Мікрофібра', 'Микрофибра', 'Microfiber']], ['bifleks', ['Біфлекс', 'Бифлекс', 'Biflex']]], [390, 420]),
    C('trykotazh', ['Трикотаж', 'Трикотаж', 'Jersey'], 'fabric', 'm', ['origin', 'origin'], [['bavovna', ['Трикотаж бавовняний', 'Трикотаж хлопковый', 'Cotton jersey']], ['viskoza', ['Трикотаж віскоза', 'Трикотаж вискоза', 'Viscose jersey']], ['modal', ['Трикотаж модал', 'Трикотаж модал', 'Modal jersey']]], [310, 360, 380]),
    C('sitka', ['Сітка еластична і нееластична', 'Сетка эластичная и неэластичная', 'Stretch & rigid mesh'], 'mesh', 'm', ['origin', 'origin'], [['elastychna', ['Сітка еластична', 'Сетка эластичная', 'Stretch mesh']], ['neelastychna', ['Сітка нееластична', 'Сетка неэластичная', 'Rigid mesh']], ['dublieryn', ['Сітка-дублерин', 'Сетка-дублерин', 'Fusible mesh']]], [280, 190, 140]),
    C('golky', ['Голки Organ і Schmetz', 'Иглы Organ и Schmetz', 'Organ & Schmetz needles'], 'needles', 'pack', ['brand', 'brand'], [['stretch', ['Голки стрейч', 'Иглы стрейч', 'Stretch needles']], ['jersey', ['Голки Jersey', 'Иглы Jersey', 'Jersey needles']], ['overlok', ['Голки для оверлока', 'Иглы для оверлока', 'Overlock needles']]], [145, 210, 230]),
    C('porolon', ['Білизняний поролон', 'Бельевой поролон', 'Lingerie foam'], 'foam', 'm', ['width', 'thick'], [['speiser', ['Поролон спейсер', 'Поролон спейсер', 'Spacer foam']], ['formovanyi', ['Поролон формований', 'Поролон формованный', 'Moulded foam']]], [260, 310]),
    C('bantyky', ['Бантики пришивні', 'Бантики пришивные', 'Sew-on bows'], 'bow', 'pc', null, [['atlasni', ['Бантики атласні', 'Бантики атласные', 'Satin bows']], ['z-dekorom', ['Бантики з декором', 'Бантики с декором', 'Decorated bows']]], [3, 6]),
    C('nabory', ['Набори для пошиття білизни', 'Наборы для пошива белья', 'Lingerie sewing kits'], 'kit', 'pc', null, [['komplekty', ['Набір: комплект білизни', 'Набор: комплект белья', 'Kit: lingerie set']], ['kupalnyky', ['Набір: купальник', 'Набор: купальник', 'Kit: swimsuit']]], [480, 560]),
    C('chashky', ['Поролонові чашки', 'Поролоновые чашки', 'Foam cups'], 'cups', 'pair', ['size', 'size'], [['push-up', ['Чашки пуш-ап', 'Чашки пуш-ап', 'Push-up cups']], ['tonki', ['Чашки тонкі', 'Чашки тонкие', 'Thin cups']], ['vkladyshi', ['Чашки-вкладиші', 'Чашки-вкладыши', 'Cup inserts']]], [95, 85, 51], ['пуш-ап і тонкі', 'пуш-ап и тонкие', 'push-up and thin']),
    C('nytky', ['Нитки', 'Нитки', 'Threads'], 'thread', 'pc', null, [['armovani', ['Нитки армовані', 'Нитки армированные', 'Core-spun thread']], ['tekstur', ['Нитки текстуровані', 'Нитки текстурированные', 'Textured thread']]], [55, 65]),
    C('vykriiky', ['Викрійки для білизни', 'Выкройки для белья', 'Lingerie patterns'], 'pattern', 'pc', ['size', 'size'], [['bralety', ['Викрійка бралета', 'Выкройка бралета', 'Bralette pattern']], ['biustgaltery', ['Викрійка бюстгальтера', 'Выкройка бюстгальтера', 'Bra pattern']], ['trusyky', ['Викрійка трусиків', 'Выкройка трусиков', 'Briefs pattern']], ['kupalnyky', ['Викрійка купальника', 'Выкройка купальника', 'Swimsuit pattern']]], [100, 100, 50, 50])
  ];
  const colorKeys = TS.colors.map(c => c.key);
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const origins = [['Італія', 'Италия', 'Italy'], ['Франція', 'Франция', 'France'], ['Тайвань', 'Тайвань', 'Taiwan'], ['Латвія', 'Латвия', 'Latvia'], ['Туреччина', 'Турция', 'Turkey'], ['Китай', 'Китай', 'China']];
  const mm = L === 'en' ? 'mm' : 'мм', cm = L === 'en' ? 'cm' : 'см';
  const attrVals = {
    width: { gumka: [8, 10, 12, 15, 20].map(v => v + ' ' + mm), tunelna: [8, 10, 12].map(v => v + ' ' + mm), furnitura: [8, 10, 12, 15].map(v => v + ' ' + mm), porolon: [2, 3, 5].map(v => v + ' ' + mm) },
    origin: origins, brand: ['Organ', 'Schmetz'],
    size: { chashky: ['70B', '75B', '75C', '80B', '80C', '85C'], vykriiky: ['XS', 'S', 'M', 'L', 'XL'] }
  };
  const D = {
    lace: [18, 15, 22, 4, 12].map(v => v + ' ' + cm), remnant: ['1,2 ' + (L === 'en' ? 'm' : 'м'), '0,9 ' + (L === 'en' ? 'm' : 'м'), '3 ' + (L === 'en' ? 'm' : 'м')],
    mesh: [['матова', 'матовая', 'matte'], ['блискуча', 'блестящая', 'glossy'], ['в горошок', 'в горошек', 'polka dot']],
    fabric: [['матова', 'матовая', 'matte'], ['блискуча', 'блестящая', 'glossy'], ['в рубчик', 'в рубчик', 'ribbed']],
    elastic: [['матова', 'матовая', 'matte'], ['з рюшами', 'с рюшами', 'ruffled'], ['з пікотом', 'с пико', 'picot'], ['блискуча', 'блестящая', 'glossy']],
    hardware: [['металевий', 'металлический', 'metal'], ['пластиковий', 'пластиковый', 'plastic'], ['з покриттям', 'с покрытием', 'coated']],
    cups: [['круглі', 'круглые', 'round'], ['балконет', 'балконет', 'balconette'], ['бандо', 'бандо', 'bandeau']],
    pattern: ['', ['класика', 'классика', 'classic']], thread: ['5000 yd', '2500 yd'], bow: ['1,5 ' + cm, '2 ' + cm], kit: ['', ['базовий', 'базовый', 'basic']],
    foam: ['', ['щільний', 'плотный', 'dense']], tunnel: ['', ['м\'яка', 'мягкая', 'soft']], needles: ['']
  };
  const perSub = { merezhyvo: 4, gumka: 4, furnitura: 3, sitka: 3, chashky: 3, vykriiky: 2, golky: 2 };
  // Відріз фіксованої довжини (м) для метражних груп — демо-значення
  const CUT = { merezhyvo: [1, 3, 5], gumka: [5, 10, 25], zalyshky: [1.2, 0.9, 3], tunelna: [5, 10], mikrofibra: [0.5, 1], trykotazh: [0.5, 1], sitka: [0.5, 1, 3], porolon: [0.5, 1] };
  TS.products = [];
  let n = 0;
  TS.categories.forEach((cat, ci) => {
    cat.subs.forEach((sub, si) => {
      const count = perSub[cat.key] || 2;
      for (let i = 0; i < count; i++) {
        n++;
        let attr = null;
        if (cat.attr) { const v = attrVals[cat.attr.key]; attr = pickL(Array.isArray(v) ? pick(v) : pick(v[cat.key])); }
        const single = ['pattern', 'needles', 'kit'].includes(cat.kind);
        const start = Math.floor(rnd() * colorKeys.length);
        const cc = single ? 1 : 2 + Math.floor(rnd() * 6);
        const colors = Array.from({ length: cc }, (_, k) => colorKeys[(start + k * 3) % colorKeys.length]);
        const base = cat.base[si] || cat.base[0];
        const price = Math.max(2, Math.round(base * (0.85 + rnd() * 0.4)));
        let suffix = '';
        if (cat.attr && cat.attr.key === 'brand') suffix = ' ' + attr + ' №' + pick(['70', '75', '80', '90']);
        else if (cat.attr && cat.attr.key !== 'origin') suffix = ' ' + attr;
        const dl = D[cat.kind] || [''];
        const model = pickL(dl[(i + si) % dl.length]);
        TS.products.push({
          id: 'p' + n, sku: String(3000 + ci * 137 + si * 23 + i * 7).padStart(5, '0'),
          cat: cat.key, sub: sub.key, kind: cat.kind,
          name: `${sub.name}${suffix} ${model}`.replace(/\s+/g, ' ').trim(),
          price, old: cat.key === 'zalyshky' ? Math.round(price * 1.6) : null,
          unit: cat.unit, metric: cat.unitKey === 'm',
          // довжина відрізу (1 шт) у метрах — заглушки; на бекенді це поле товару в адмінці
          len: cat.unitKey === 'm' ? (CUT[cat.key] || [1])[(i + si) % (CUT[cat.key] || [1]).length] : null,
          colors, attr,
          isNew: rnd() > 0.75, top: rnd() > 0.7, stock: rnd() > 0.12, added: n
        });
      }
    });
  });
  TS.catByKey = Object.fromEntries(TS.categories.map(c => [c.key, c]));
  TS.colorByKey = Object.fromEntries(TS.colors.map(c => [c.key, c]));
})();
