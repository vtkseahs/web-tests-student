# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

В проекте 12 тестов. Два сценария практики находятся в `tests/practice`, пять тестов публикации объявлений в `tests/create` и пять тестов избранного в `tests/favorites`.

## Подготовка

Для запуска нужны [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads).

```bash
git clone https://github.com/vtkseahs/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
cp -n .env.example .env
```

Для проверки профиля и сценариев с объявлениями укажите email и пароль учебного аккаунта Testboard в `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` в локальном `.env`.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

При падении Playwright сохраняет снимок экрана и trace в `test-results`. Чтобы посмотреть шаги теста, откройте его в HTML-отчёте и нажмите на Trace.

## Первая практика

Тест пустой формы входа перенесён в [tests/practice/login.spec.js](tests/practice/login.spec.js). Он проверяет сообщения «Email обязателен» и «Пароль обязателен».

### Объяснение падения теста

Для проверки работы отчёта заменила ожидаемый текст ошибки email на «Неверный email». Тест упал на проверке email, в отчёте Expected показал текст, который ожидал тест, а Received фактический текст со страницы, «Email обязателен». Проверка пароля в этом запуске не выполнилась, потому что тест остановился на первой неуспешной проверке.

## Сохранение работы

Перед коммитом проверьте `git status` и `git diff --cached`. Локальный `.env`, пароли, токены, сессии и результаты запусков должны оставаться вне Git. Для сдачи нужны ссылка на форк и SHA проверенного коммита в ветке `main`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)

## Практика по архитектуре

В `tests/practice/login.spec.js` два теста: ошибки пустой формы входа и email в профиле после входа через API. Для второго теста укажите `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` в локальном `.env`.

```bash
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'
npm test -- tests/practice --repeat-each=3
```

## Лабораторная работа

В `tests/create` пять тестов публикации объявлений, в `tests/favorites` пять тестов гостевого избранного.

Тест публикации заполняет форму и прикладывает `assets/test-photo.png`. Для избранного фикстура создаёт объявления через API учебного аккаунта, а в браузере тест работает гостем. После каждого теста фикстура удаляет его объявления, сверяя ID, владельца и уникальное название.

Команды запускают один тест по названию, три повтора лабораторной и весь проект. Последняя команда открывает отчёт о последнем запуске.

```bash
npx playwright test tests/create -g 'публикация объявления и поиск в каталоге'
npx playwright test tests/create tests/favorites --repeat-each=3
npx playwright test
npx playwright show-report
```
