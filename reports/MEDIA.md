# Медиа и шрифты

Предметные иллюстрации на сайте помечены как визуальная концепция. Интерактивная модель имплантата выполнена процедурной геометрией в `components/implant-scene.tsx`. Сцена использует локально заданные материалы и источники света. Внешних моделей, панорам и текстур нет.

| Файлы | Происхождение |
| --- | --- |
| `public/visual/implant.webp`, `implant-mobile.webp` | Встроенный OpenAI ImageGen, постер имплантата |
| `public/visual/implantation.webp`, `prosthetics.webp`, `orthodontics.webp` | Встроенный OpenAI ImageGen, три фрагмента предметной композиции |
| `public/visual/technology.webp` | Встроенный OpenAI ImageGen, оптическая линза |
| `public/visual/ct.webp`, `scanner.webp` | Встроенный OpenAI ImageGen, два фрагмента предметной композиции |
| `public/visual/clinic-emblem.webp`, `public/visual/clinic-mark.webp`, `app/favicon.ico` | Знак, предоставленный клиникой. Из исходного JPEG подготовлены обрезанные версии для сайта и вкладки браузера. |
| `public/visual/clinic-smile.webp` | Встроенный OpenAI ImageGen, портрет вымышленного человека для первого экрана. |
| Manrope, PT Serif | SIL Open Font License 1.1, тексты в `licenses` |
| Значки Lucide | ISC, текст в `licenses` |

Медиа подготовлены специально для проекта. Перед внешней публикацией клиника утверждает использование концептуальных изображений или заменяет их своими материалами. Метка карты с подтверждённым адресом взята из карточки организации. [Яндекс Карты](https://yandex.com/maps/org/tri_dantista_plyus/52212421735/)

## Промпты ImageGen

### Постер имплантата

> Use case: product-mockup. Create a square website hero photograph for an editorial premium dental clinic in Derbent. One single realistic dental implant suspended with three clearly aligned vertically separated components at a modest diagonal ascending to the right: sculpted glossy ivory molar crown on top showing natural grooves and lobes, short brushed titanium angled abutment in middle, tapered silver titanium implant screw with fine realistic threads below. Tilt whole assembly 25 degrees clockwise, all centered slightly right with breathing space, medium close-up object fills 73% height. Deep rich blue studio backdrop #102C48 with diffuse hazy desaturated blue pool of light, gentle vignette, brighter studio highlights on the ceramic and brushed metal. Beautiful luxury watch campaign product lighting, 3D physically realistic, bright well defined object. No text, no illustration lines, no logos, no hands, no extra objects. Website-ready.

### Направления

> Product-mockup, a wide horizontal contact sheet of three perfectly equal vertical panels touching, each with one independent split-croppable premium dentistry editorial still life. LEFT third: titanium dental implant with ceramic crown on icy powder blue surface in close-up. MIDDLE third: pristine photoreal ivory ceramic crowns in a row on warm grey stone with window light. RIGHT third: transparent clear orthodontic aligner on desaturated steel-blue matte glass with soft shadows. Keep each object entirely inside its own third and centered horizontally within that third. Refined European medical journal advertising photography, real physical materials, alternating palette, no graphics, no typography, no labels, no people, no borders.

### Оптика

> Wide 3:2 luxury editorial abstract dentistry technology still life. Close-up of a generic precision optical lens, milled cylindrical titanium housing and dark blue medical glass plates on a deep blue-black laboratory studio background. Geometrical concentric metallic rings and some faint reflections, placed center with generous margins. Dim rich navy atmosphere with bright steel blue edge lighting. Photoreal material, useful as website visual for diagnostics and optics. This is an abstract photograph about technology, not a real brand/model of equipment or X-ray, no logos, no diagrams, no words, no people.

### КТ и сканер

> A wide horizontal diptych product-mockup of two independent photoreal dark navy dental technology editorial still lifes, 2 equal outer halves separated only by a crop boundary without graphic lines. LEFT: symbolic three-dimensional tomography, layered relief map of a generic ceramic human jaw teaching model viewed at a three-quarter angle, subtle blue light passing through transparent rectangular scan planes, restrained clinical studio style. RIGHT: a generic unbranded slim charcoal-gray intraoral scan wand with a firm rounded rectangular scanner head and a small black optical window resting diagonally against glass on a dark navy worktop, edge lit. Both objects fully confined within their own half, centered, dark studio material and selective silver-blue highlights like precision optical product photography. These are conceptual and do not represent real patients or any named device. No letters, people, logos, bright neon, or drawn labels.


### Портрет для первого экрана

> Photorealistic editorial portrait for the hero of a premium dental clinic website. A fictional adult woman with chestnut-brown shoulder-length hair and genuinely warm, natural smile, dark brown eyes, healthy natural teeth and subtle skin texture. Face and shoulder portrait chest-up, leaning slightly toward camera, one hand resting naturally near jaw (not obscuring smile), pale blue smart casual blouse. Dark ink-navy plain studio background with a subtle luminous blue gradient, restrained natural lighting, approachable calm expression. Landscape 4:3 composition with face centered in the middle safe area for responsive crop, no words, no logo, no watermark, no frame. Create an original subject and composition, not a likeness of any existing portrait. No clinical equipment, no exaggerated whiteness, no before/after framing.
