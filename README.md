# ArcForgeLab

[Открыть портфолио](https://arcforgelab.ru/en/) · [Профиль на GitHub](https://github.com/arcforgelab)

В этой ветке хранится версия двуязычного портфолио на Next.js и TypeScript. Главная страница объединяет проекты, услуги, навыки, клиентов и контакты. Для работ есть отдельная страница `/work`.

## Запуск

Установите Node.js и npm, затем выполните в корне проекта

```sh
npm ci
npm run dev
```

Откройте [localhost:3000](http://localhost:3000). Команда `npm run lint` запускает ESLint, `npm run build` создаёт сборку, `npm start` запускает собранное приложение.

## Обновление портфолио

- [Содержимое разделов](src/data/content.ts) и [локализация](src/data/i18n.ts).
- [Секции главной страницы](src/components/sections) и [страница работ](src/app/work/page.tsx).
- [Общие элементы интерфейса](src/components/ui) и [стили](src/app/globals.css).

После правки текста проверьте обе языковые версии, карточки проектов и мобильное меню.
