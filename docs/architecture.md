# Устройство проекта

[Главная](../README.md) · [Порядок работы](../CONTRIBUTING.md) · [Ресурсы](assets.md)

Все пути ниже отсчитываются от [summer](../summer/). Сцену собирает Node.js. Браузер получает готовый код с Three.js, а не отдельные файлы из src.

## Где менять поведение

| Задача | С чего начать |
|---|---|
| Задания, новые точки и декорации | [Формат и пример](tours.md), [каталог](../summer/content/), [проверки](../tests/content.test.mjs) |
| Качество графики, свет, шейдеры | [src/engine](../summer/src/engine/) и [locations/light.mjs](../summer/locations/light.mjs) |
| Геометрия лагеря, домики, озеро и шахты | [src/world](../summer/src/world/), затем правки соответствующей локации |
| Движение и поиск пути | [src/gameplay/navigation.js](../summer/src/gameplay/navigation.js) и [play.js](../summer/src/gameplay/play.js) |
| Карта и подсказки | [src/ui](../summer/src/ui/) и [index.html](../summer/index.html) |
| Окружение, растительность и дорожки | [environment](../summer/environment/) |
| Площадь и объекты отдельных зон | [locations](../summer/locations/) |
| Жители площади, портреты и позы | [characters/plaza.js](../summer/characters/plaza.js), [poses.js](../summer/characters/poses.js) и [portrait.js](../summer/characters/portrait.js) |
| Загрузка статической страницы | [web](../summer/web/) |
| Комната для двоих | [cloud/duo](../summer/cloud/duo/) |
| Общий лагерь, чат и лимиты | [cloud/online](../summer/cloud/online/) |

## Как собирается сцена

1. [src/modules.mjs](../summer/src/modules.mjs) задаёт порядок всех игровых скриптов. Они выполняются в общей области видимости. При добавлении файла в src зарегистрируйте его один раз в списке modules, после необходимых ему определений. Самостоятельные модули с import и export подключаются сборщиком отдельно.
2. [environment/scene.mjs](../summer/environment/scene.mjs) собирает базовую сцену и применяет изменения окружения. Затем [locations/scene.mjs](../summer/locations/scene.mjs) добавляет особенности отдельных зон. Часть изменений ищет точные фрагменты исходного текста. Если после форматирования появляется ошибка Missing, найдите строку из ошибки в обоих слоях и обновите соответствующую замену. Запустите npm test.
3. [pack.mjs](../summer/pack.mjs) добавляет персонажей, начальный вид и проверенные JSON-задания после преобразований исходного текста. [tours.js](../summer/content/tours.js) получает список мест и функцию добавления предмета. Он не зависит от браузера и Three.js. За создание геометрии отвечает [run.js](../summer/src/ui/run.js), за карточку цели и сообщения — [play.js](../summer/src/gameplay/play.js). Для GitHub Pages [сборщик](../scripts/pages.mjs) упаковывает игру в dist/pages.
4. [cloud/build.mjs](../summer/cloud/build.mjs) создаёт файлы для сетевых режимов и манифесты с контрольными суммами. В режиме online используются жители площади и общий модуль аватаров из duo. Сетевые URL внутри сборки могут отличаться от имён исходных каталогов.

## Серверы

Локальный [serve.mjs](../summer/serve.mjs) отдаёт собранную одиночную игру. Сервер комнаты [duo/server.mjs](../summer/cloud/duo/server.mjs) использует WebSocket и загружает файлы из манифеста duo-files.json. В общем лагере [worker.mjs](../summer/cloud/online/worker.mjs) обслуживает /sync, а [quota.mjs](../summer/cloud/online/quota.mjs) учитывает нагрузку. Параметры локального эмулятора и привязка Durable Object описаны в [wrangler.jsonc](../summer/cloud/wrangler.jsonc).

## Проверки

- [project.test.mjs](../tests/project.test.mjs) проверяет список скриптов, синтаксис собранной сцены и файлы звука.
- [outputs.test.mjs](../tests/outputs.test.mjs) проверяет встраивание кода, статическую версию и файлы сетевых режимов по манифестам.
- Сценарии для ручной проверки перечислены в [руководстве для контрибьюторов](../CONTRIBUTING.md). Тесты npm не открывают браузер и не запускают сервер.
