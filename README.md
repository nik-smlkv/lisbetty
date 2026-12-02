# Портфолио Елизаветы Грибовской

React 19 + Vite 6. Для публикации нужна сборка: исходный `index.html` с `/src/main.jsx` нельзя отдавать как готовый сайт.

## Локальный запуск и проверка

Требуется Node.js 22.

```sh
npm ci
npm run dev
```

Сайт по умолчанию использует путь `/lisbetty/`, как на GitHub Pages.

```sh
npm run build
npm run preview
```

Откройте `http://localhost:4173/lisbetty/`. Готовый сайт находится в `dist/client`.
Проверьте главную, `/lisbetty/cv/` и `/lisbetty/cases/smart-home/registration/`,
в том числе прямое открытие и обновление страницы.

Параметр `PAGES_BASE` задаёт путь и для Vite, и для подготовки ресурсов и вложенных страниц.
Для размещения в корне домена можно использовать `PAGES_BASE=/ npm run build`
и `PAGES_BASE=/ npm run preview`.

## Публикация на GitHub Pages

1. В [Settings → Pages](https://github.com/nik-smlkv/lisbetty/settings/pages),
   в разделе **Build and deployment → Source**, выберите **GitHub Actions**.
   Режим **Deploy from a branch** публикует исходники без Vite и приводит к белому экрану.
2. После согласованного push в `main` workflow **Deploy portfolio to GitHub Pages**
   установит зависимости через `npm ci`, выполнит `npm run build` и опубликует только `dist/client`.
   Вручную его также можно запустить через **Actions → Run workflow**.
3. Дождитесь успешного завершения workflow и откройте
   [nik-smlkv.github.io/lisbetty](https://nik-smlkv.github.io/lisbetty/).

В Actions путь определяется из настройки Pages автоматически. Локально используется `/lisbetty/`.
Подготовка сборки добавляет этот префикс к ресурсам из данных, создаёт `.nojekyll`,
`404.html` и отдельный `index.html` для каждого маршрута — кейсы и CV можно открывать напрямую.

Если workflow останавливается на **Configure Pages** с `Get Pages site failed`,
проверьте включение Pages и выбранный источник **GitHub Actions**. До сборки такой запуск не дошёл.

Папки `node_modules` и `dist` не нужно добавлять в Git.
