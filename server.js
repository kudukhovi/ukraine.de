const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Статические файлы: CSS, JS, изображения
app.use(express.static(path.join(__dirname, 'public')));

// Истории. Точки на карте ведут на /articles/<slug>.
// Чтобы добавить историю, добавьте запись сюда и создайте
// файл views/articles/<slug>.ejs.
const articles = [
  { slug: 'article-1', title: 'Дарія' },
  { slug: 'article-2', title: 'Ілля' },
  { slug: 'article-3', title: 'Лариса' },
  { slug: 'article-4', title: 'Олена' },
  { slug: 'article-5', title: 'Дмитро' },
];

// Данные для вертикальной диаграммы (Eurostat, временная защита в Германии)
const statsData = [
  { label: '2022', value: 936375, display: '936 375' },
  { label: '2023', value: 1251245, display: '1 251 245' },
  { label: '2024', value: 1161450, display: '1 161 450' },
  { label: '2025', value: 1250620, display: '1 250 620' },
  { label: 'Травень 2026', value: 1283270, display: '1 283 270' },
];
const maxValue = Math.max.apply(null, statsData.map((item) => item.value));
const stats = statsData.map((item) => ({
  ...item,
  pct: ((item.value / maxValue) * 100).toFixed(2),
}));

// Главная страница
app.get('/', (req, res) => {
  res.render('index', { title: 'Головна', active: 'home', articles, stats });
});

// Страницы историй (точки на карте ведут сюда).
// Отдельной страницы-списка /articles больше нет.
articles.forEach((article) => {
  app.get(`/articles/${article.slug}`, (req, res) => {
    res.render(`articles/${article.slug}`, {
      title: article.title,
      active: 'stories',
      articles,
    });
  });
});

// Гід
app.get('/guide', (req, res) => {
  res.render('guide', { title: 'Гід', active: 'guide', articles });
});

// Стара адреса /info веде на /guide
app.get('/info', (req, res) => {
  res.redirect(301, '/guide');
});

// О проекте
app.get('/about', (req, res) => {
  res.render('about', { title: 'Про проєкт', active: 'about', articles });
});

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Сторінку не знайдено', active: '', articles });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});
