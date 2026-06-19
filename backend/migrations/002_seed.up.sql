-- Категории
INSERT INTO categories (name, slug, icon_url, sort_order) VALUES
    ('Столы',      'tables',      '/icons/tables.svg',      1),
    ('Стулья',     'chairs',      '/icons/chairs.svg',      2),
    ('Посуда',     'tableware',   '/icons/tableware.svg',   3),
    ('Текстиль',   'textile',     '/icons/textile.svg',     4),
    ('Декор',      'decor',       '/icons/decor.svg',       5),
    ('Освещение',  'lighting',    '/icons/lighting.svg',    6),
    ('Фотозоны',   'photozones',  '/icons/photozones.svg',  7)
ON CONFLICT (slug) DO NOTHING;

-- Столы
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (1, 'Банкетный стол 180×90', 'Прямоугольный стол из массива берёзы. Вмещает до 8 гостей. Высота 75 см, покрытие — лак.', 2500, 20, true, true,  ARRAY['/images/table-banquet-1.jpg', '/images/table-banquet-2.jpg']),
    (1, 'Круглый стол 150 см',   'Классический круглый стол на одной ножке. Идеален для небольших банкетных залов.',           3200, 12, true, true,  ARRAY['/images/table-round-1.jpg']),
    (1, 'Фуршетный стол 200×60', 'Высокий стол для фуршетов. Оснащён полкой снизу для посуды.',                               1800, 15, true, false, ARRAY['/images/table-buffet-1.jpg']),
    (1, 'Детский стол 80×60',    'Небольшой стол для детских зон. Высота 55 см, безопасные скруглённые углы.',                 1200, 8,  true, false, ARRAY['/images/table-kids-1.jpg']),
    (1, 'Стол-трансформер',      'Раздвижной стол 120–200 см. Регулируется под нужный размер помещения.',                     3500, 6,  true, true,  ARRAY['/images/table-transform-1.jpg']);

-- Стулья
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (2, 'Банкетный стул Тиффани',    'Металлический стул с мягким сиденьем. Доступен в белом и золотом цвете.',                   350, 150, true, true,  ARRAY['/images/chair-tiffany-1.jpg', '/images/chair-tiffany-2.jpg']),
    (2, 'Кресло Кьявари',            'Классическое итальянское кресло из берёзы. Подходит для торжественных мероприятий.',        450, 80,  true, true,  ARRAY['/images/chair-chiavari-1.jpg']),
    (2, 'Барный стул',               'Высокий стул для фуршетных столов и барных стоек. Высота 75 см.',                          500, 40,  true, false, ARRAY['/images/chair-bar-1.jpg']),
    (2, 'Детский стул',              'Стул для детей от 3 до 10 лет. Высота 35 см, пластик с мягкой подушкой.',                  200, 30,  true, false, ARRAY['/images/chair-kids-1.jpg']),
    (2, 'Пуф круглый',               'Мягкий пуф диаметром 45 см. Велюровая обивка, цвет на выбор.',                            600, 20,  true, false, ARRAY['/images/chair-pouf-1.jpg']);

-- Посуда
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (3, 'Тарелка обеденная 26 см',  'Белая фарфоровая тарелка. Продаётся комплектами по 10 штук.',                              150, 500, true, true,  ARRAY['/images/plate-main-1.jpg']),
    (3, 'Бокал для вина',           'Хрустальный бокал 350 мл. Комплект из 6 штук.',                                            200, 300, true, true,  ARRAY['/images/glass-wine-1.jpg']),
    (3, 'Фужер для шампанского',    'Флейт из хрусталя 180 мл. Комплект из 6 штук.',                                            180, 250, true, true,  ARRAY['/images/glass-champagne-1.jpg']),
    (3, 'Столовые приборы (набор)', 'Набор: вилка, нож, ложка, десертная ложка. Нержавеющая сталь, матовая полировка.',         250, 400, true, false, ARRAY['/images/cutlery-1.jpg']),
    (3, 'Салатник 22 см',           'Глубокий салатник из белого фарфора для сервировки.',                                       120, 200, true, false, ARRAY['/images/bowl-salad-1.jpg']),
    (3, 'Кофейная пара',            'Чашка 150 мл + блюдце. Белый фарфор с золотым кантом.',                                    100, 180, true, false, ARRAY['/images/cup-coffee-1.jpg']);

-- Текстиль
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (4, 'Скатерть банкетная 180×90',  'Хлопковая скатерть белого цвета. Размер подходит к банкетному столу 180×90.',            600, 50,  true, true,  ARRAY['/images/tablecloth-banquet-1.jpg']),
    (4, 'Чехол на стул Тиффани',      'Съёмный чехол из атласа. Закрывает спинку и сиденье. Цвет: белый, айвори.',             120, 150, true, false, ARRAY['/images/cover-chair-1.jpg']),
    (4, 'Дорожка на стол (раннер)',    'Тканевая дорожка 30×180 см. Золотой и серебряный варианты.',                            250, 60,  true, true,  ARRAY['/images/runner-1.jpg']),
    (4, 'Салфетка тканевая',          'Льняная салфетка 40×40 см. Набор из 10 штук.',                                           300, 200, true, false, ARRAY['/images/napkin-1.jpg']),
    (4, 'Фотостена из ткани',         'Фоновая ткань 3×2 м для фотозон. Цвета: белый, пудровый, шалфей.',                     1500, 10,  true, false, ARRAY['/images/backdrop-fabric-1.jpg']);

-- Декор
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (5, 'Свечи в подсвечниках (набор 5)', 'Пять подсвечников разной высоты с белыми свечами. Золотой металл.',                  800, 30,  true, true,  ARRAY['/images/candles-set-1.jpg']),
    (5, 'Флористическая арка',            'Металлическая арка 2×2 м. Возможна аренда с цветочным декором.',                   3500, 5,   true, true,  ARRAY['/images/arch-floral-1.jpg', '/images/arch-floral-2.jpg']),
    (5, 'Шары латексные (набор 20 шт)',   'Латексные шары диаметром 30 см. Цвет по выбору.',                                   500, 100, true, false, ARRAY['/images/balloons-1.jpg']),
    (5, 'Деревянные буквы (высота 50 см)','Фанерные буквы для надписей. Высота 50 см, белый или натуральный цвет.',             400, 40,  true, false, ARRAY['/images/letters-wood-1.jpg']),
    (5, 'Вазы стеклянные (комплект 3)',   'Три вазы разной высоты (20/30/40 см). Прозрачное стекло.',                           600, 25,  true, true,  ARRAY['/images/vases-set-1.jpg']),
    (5, 'Фоторамки "Love" из дерева',     'Комплект из 5 рамок в форме сердца и букв L-O-V-E.',                                700, 15,  true, false, ARRAY['/images/frames-love-1.jpg']);

-- Освещение
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (6, 'Гирлянда-шторка 3×2 м',    'Тёплые LED-огни 300 ламп. Подключается к розетке 220В.',                                 1200, 20,  true, true,  ARRAY['/images/lights-curtain-1.jpg']),
    (6, 'Напольный торшер',          'Торшер высотой 160 см, плафон из тканого абажура. Мощность 60 Вт.',                      900, 12,  true, false, ARRAY['/images/lamp-floor-1.jpg']),
    (6, 'Шар дискотечный 30 см',     'Зеркальный шар для вечеринок. В комплекте с вращающим моторчиком.',                     1800, 8,   true, false, ARRAY['/images/discoball-1.jpg']),
    (6, 'LED-буквы LOVE (высота 70)', 'Светящиеся буквы для свадебных декораций. Тёплый белый свет.',                         4500, 4,   true, true,  ARRAY['/images/led-love-1.jpg', '/images/led-love-2.jpg']),
    (6, 'Гирлянда "лампочки" 10 м',  'Винтажные лампочки Эдисона 25 штук. Длина провода 10 м.',                              1500, 15,  true, true,  ARRAY['/images/lights-bulbs-1.jpg']);

-- Фотозоны
INSERT INTO products (category_id, name, description, price_per_day, stock, is_active, is_popular, images) VALUES
    (7, 'Цветочная стена 2×2 м',     'Панель из искусственных цветов на каркасе. Белые и пастельные оттенки.',                5000, 6,   true, true,  ARRAY['/images/photozone-flowers-1.jpg', '/images/photozone-flowers-2.jpg']),
    (7, 'Фотобудка самообслуживания','Автоматическая фотобудка. Распечатка снимков за 15 сек. Мгновенная загрузка в облако.', 15000, 2,  true, true,  ARRAY['/images/photobooth-1.jpg']),
    (7, 'Паперворк-арка с цветами',  'Объёмная арка из бумажных цветов ручной работы. Размер 1.8×1.8 м.',                   4200, 4,   true, false, ARRAY['/images/photozone-paperwork-1.jpg']),
    (7, 'Неоновая вывеска (надпись)', 'Неоновый знак на заказ — логотип или фраза до 20 символов. Розовый или белый.',        6000, 3,   true, true,  ARRAY['/images/neon-sign-1.jpg']);

-- Администратор (пароль устанавливается из env при первом запуске через код)
-- Запись-заглушка: реальный хэш вставляется приложением при старте
INSERT INTO admins (username, password_hash) VALUES
    ('admin', '$2a$12$placeholder_will_be_replaced_by_app_on_startup')
ON CONFLICT (username) DO NOTHING;
