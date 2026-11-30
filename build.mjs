import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
const data = JSON.parse(await readFile(new URL('business.json', root), 'utf8'));
const category = data.category || 'Автосервис';
const theme = ['blue', 'amber', 'green'].includes(data.theme) ? data.theme : '';
const mapProvider = data.map?.includes('2gis.') ? '2ГИС' : 'Яндекс Карты';
const notice = 'Демо-концепт, не официальный сайт, удалим по первой просьбе';
const escape = value => String(value ?? '').replace(/[&<>"']/g, match => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[match]);
const phone = data.phone?.replace(/[^+\d]/g, '');
const address = [data.city, data.street].filter(Boolean).join(', ');
const sectionList = [
  [data.services?.length, 'services', 'Услуги'],
  [data.photos?.length, 'photos', 'Фото'],
  [data.reviews?.length, 'reviews', 'Отзывы'],
  [address || phone || data.hours?.length || data.map, 'contact', 'Контакты']
];
const link = (url, label, className = 'text-link') => url
  ? `<a class="${className}" href="${escape(url)}">${escape(label)}</a>` : '';
const call = (label, className = 'button') => phone
  ? `<a class="${className}" href="tel:${phone}">${escape(label)}</a>` : '';
const route = (className = 'button button-outline') => data.route
  ? `<a class="${className}" href="${escape(data.route)}">Построить маршрут</a>` : '';
const photo = ({ file, alt }, eager = false) =>
  `<img src="assets/${escape(file)}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
const brand = data.logo
  ? `<img src="assets/${escape(data.logo)}" alt="${escape(data.name)}" width="64" height="44">`
  : escape(data.name);
const reviews = data.reviews ?? [];
const reviewGroups = Array.from({ length: Math.ceil(reviews.length / 3) }, (_, index) =>
  reviews.slice(index * 3, index * 3 + 3));

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#141414">
  <title>${escape(category === data.name ? data.name : category + ' «' + data.name + '»')}${data.city ? ' · ' + escape(data.city) : ''}</title>
  <meta name="description" content="${escape([data.name, address, data.intro].filter(Boolean).join('. '))}">
  <link rel="stylesheet" href="styles.css">
</head>
<body id="top"${theme ? ` class="theme-${theme}"` : ''}>
  <a class="skip-link" href="#main">К содержанию</a>
  <div class="demo">${notice}</div>
  <header class="header">
    <div class="shell header-inner">
      <a class="brand" href="#top">${brand}</a>
      <nav aria-label="Разделы сайта">${sectionList.filter(([show]) => show).map(([, id, label]) =>
        `<a href="#${id}">${label}</a>`).join('')}</nav>
      ${call(data.phone, 'header-phone')}
    </div>
  </header>
  <main id="main">
    <section class="hero${data.hero ? '' : ' hero-plain'}" aria-labelledby="hero-title">
      ${data.hero ? `<div class="hero-image">${photo(data.hero, true)}</div>` : ''}
      <div class="shell hero-inner">
        <p class="eyebrow"><span></span>${escape([category === data.name ? '' : category, data.city].filter(Boolean).join(' · '))}</p>
        <h1 id="hero-title"${data.name.length > 12 ? ' class="hero-title-long"' : ''}>${escape(data.name)}</h1>
        ${data.intro ? `<p class="hero-copy">${escape(data.intro)}</p>` : ''}
        ${address ? `<p class="hero-address">${escape(address)}</p>` : ''}
        <div class="actions">${call('Записаться', 'button button-booking')}${route()}</div>
      </div>
    </section>

    ${data.services?.length ? `<section class="section shell" id="services" aria-labelledby="services-title">
      <div class="section-heading"><h2 id="services-title">Услуги</h2>${call('Уточнить стоимость', 'text-link')}</div>
      <div class="service-grid">
        ${data.services.map(([title, description]) => `<article class="service">
          <span class="service-mark" aria-hidden="true"></span>
          <h3>${escape(title)}</h3>${description ? `<p>${escape(description)}</p>` : ''}
        </article>`).join('')}
      </div>
    </section>` : ''}

    ${data.photos?.length ? `<section class="section photo-section" id="photos" aria-labelledby="photos-title">
      <div class="shell">
        <div class="section-heading"><h2 id="photos-title">Фото сервиса</h2>${link(data.galleryUrl, 'Все фото · ' + mapProvider)}</div>
        <div class="photo-grid">${data.photos.map(item => `<figure>${photo(item)}${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
      </div>
    </section>` : ''}

    ${data.reviews?.length ? `<section class="section shell" id="reviews" aria-labelledby="reviews-title">
      <div class="section-heading"><h2 id="reviews-title">Отзывы</h2>${link(data.reviewsUrl, 'Все отзывы · ' + mapProvider)}</div>
      <div class="review-groups" id="review-groups">
        ${reviewGroups.map(group => `<div class="review-grid">
          ${group.map(([text, topic, source = data.reviewsUrl]) => `<figure class="review">
            <blockquote${source ? ` cite="${escape(source)}"` : ''}><p>«${escape(text)}»</p></blockquote>
            ${topic ? `<figcaption>${escape(topic)}</figcaption>` : ''}
          </figure>`).join('')}
        </div>`).join('')}
      </div>
    </section>` : ''}

    ${sectionList[3][0] ? `<section class="contact" id="contact" aria-labelledby="contact-title">
      <div class="shell contact-grid">
        <div>
          <h2 id="contact-title">Как нас найти</h2>
          ${address ? `<p class="contact-address">${escape(address)}</p>` : ''}
          ${data.hours?.length ? `<dl class="hours">${data.hours.map(([day, time]) => `<div><dt>${escape(day)}</dt><dd>${escape(time)}</dd></div>`).join('')}</dl>` : ''}
          ${call(data.phone, 'contact-phone')}
          <div class="actions">${route('button')}${link(data.map, 'Открыть карточку', 'button button-outline')}</div>
        </div>
        ${data.entrance ? `<figure class="contact-photo">${photo(data.entrance)}<figcaption>${escape(data.entrance.caption)}</figcaption></figure>` : ''}
      </div>
    </section>` : ''}
  </main>
  <footer class="footer"><div class="shell footer-inner">
    <a class="brand" href="#top">${brand}</a>
    ${link(data.map, 'Карточка сервиса · ' + mapProvider)}
  </div></footer>
  ${reviewGroups.length > 1 ? `<script src="reviews.js?v=2" defer></script>` : ''}
</body>
</html>
`;

await mkdir(out, { recursive: true });
await Promise.all([
  cp(fileURLToPath(new URL('assets/', root)), fileURLToPath(new URL('assets/', out)), { recursive: true }),
  cp(fileURLToPath(new URL('styles.css', root)), fileURLToPath(new URL('styles.css', out))),
  cp(fileURLToPath(new URL('reviews.js', root)), fileURLToPath(new URL('reviews.js', out))),
  writeFile(new URL('index.html', out), html),
  writeFile(new URL('robots.txt', out), 'User-agent: *\nDisallow: /\n')
]);
console.log(fileURLToPath(new URL('index.html', out)));
