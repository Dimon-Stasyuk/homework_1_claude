# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками серіалів: постер, назва, рік прем'єри і рейтинг.
Дані бери з TVmaze API (список серіалів: https://api.tvmaze.com/shows?page=0).
Документація API: https://www.tvmaze.com/api
Стек: Vite + React + TypeScript, стилі через CSS Modules.
Готово, коли на сторінці є сітка з 20 карток (постер, назва, рік, рейтинг). Якщо постера чи рейтингу немає, показується заглушка, а не порожнє місце чи undefined. Поки дані завантажуються, видно індикатор. Якщо запит не вдався (перевірити: тимчасово зіпсувати URL або вимкнути мережу у DevTools), з'являється повідомлення про помилку.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Feature 1: TV show catalog (TVmaze)

##### Context

The repo has only `NOTES.md`. The task is a catalog page with 20 show cards (poster, name, premiere year, rating) from `https://api.tvmaze.com/shows?page=0`. Stack: Vite + React + TypeScript, CSS Modules. Missing poster or rating shows a placeholder. A loading indicator shows while data loads. A failed request shows an error message.

Your decisions:
- App lives in the repo root.
- Show the first 20 items in API order.
- Visible UI text is in Ukrainian.
- Add tests with Vitest + Testing Library.

##### Step 0: Notes

Before any code, add to `NOTES.md` a section `## Feature 1` with subsections `### Prompt` (the prompt, unchanged), `### Plan changes` (in Ukrainian, or `None`), `### Plan` (this plan, every heading three levels lower).

##### Step 1: Scaffold

- `create-vite` refuses or prompts in a non-empty folder. So I run `npm create vite@latest app -- --template react-ts` in the scratchpad, then copy its files into the repo root (`NOTES.md` and `.git` are not touched).
- `npm install`.
- Dev dependencies for tests: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`. I check the installed Vite version and use the matching Vitest major.
- Remove the template demo content (`App.css`, counter, logos in `src/assets`, `public/vite.svg` if unused). Set `<html lang="uk">` and `<title>Каталог серіалів</title>`.
- Add `"test": "vitest run"` to `package.json` scripts.

##### Step 2: Code

Files (all in `src/`):

- `api/tvmaze.ts`
  - Type `TvmazeShow` with only the fields we use: `id`, `name`, `premiered: string | null`, `rating: { average: number | null }`, `image: { medium: string; original: string } | null`.
  - `SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'`.
  - `fetchShows(signal?: AbortSignal): Promise<TvmazeShow[]>`: throws on `!res.ok` (with status) and on network error.
- `lib/show.ts`
  - `toShowCard(show)` → `{ id, name, year: string | null, rating: number | null, posterUrl: string | null }`. Year = first 4 chars of `premiered`, or `null`.
- `hooks/useShows.ts`
  - State: `{ status: 'loading' } | { status: 'error', message } | { status: 'success', shows }`.
  - Fetches once on mount, takes `.slice(0, 20)`, aborts on unmount (ignores `AbortError`, needed for StrictMode double mount).
- `components/ShowCard.tsx` + `ShowCard.module.css`
  - Poster `<img src={image.medium} alt={name} loading="lazy">`. No poster → a grey block with the text «Немає постера».
  - Name, year (no year → «Рік невідомий»), rating (`★ 8.5`; no rating → «Немає рейтингу»).
  - `onError` on `<img>` switches to the same placeholder, so a broken image link is not an empty box.
- `components/ShowGrid.module.css`: CSS grid, `repeat(auto-fill, minmax(180px, 1fr))`.
- `components/Loader.tsx` + module CSS: spinner + text «Завантаження…», `role="status"`.
- `components/ErrorMessage.tsx` + module CSS: «Не вдалося завантажити серіали.» + technical detail, `role="alert"`.
- `App.tsx`: heading «Каталог серіалів», then loader / error / grid by state.
- `index.css`: small global reset only.

##### Step 3: Tests

`src/App.test.tsx` (Vitest, jsdom, `fetch` mocked with `vi.fn`):
1. Shows the loader while the request is pending.
2. Renders exactly 20 cards when the API returns more than 20 shows.
3. Show with `image: null`, `rating.average: null`, `premiered: null` → placeholders are shown; the text `undefined` and `null` is nowhere on the page.
4. `fetch` rejects → error message shown, no loader.
5. `fetch` returns status 500 → error message shown.

`src/lib/show.test.ts`: `toShowCard` maps the year and null fields.

##### Verification

1. `npx tsc -b` (via `npm run build`), `npm run lint` (template ESLint), `npm test`.
2. Browser check with Claude in Chrome on `npm run dev` (localhost):
   - Screenshot of the grid; count cards in the page (expect 20); check that each card has poster, name, year, rating.
   - Confirm placeholders render. The first 20 shows may all have posters and ratings. If so, I say that the placeholders were checked only by tests, not in the browser.
   - Loading state: it is very short. I try to catch it with a screenshot right after reload; if I cannot, I say so (tests cover it).
   - Error state: temporarily change `SHOWS_URL` to a broken host, reload, screenshot the message, then revert the change and confirm with `git diff`. I cannot toggle "Offline" in DevTools through the extension, so the offline case is not checked in the browser.
   - Read the browser console and list every error or warning.
3. Report: what I checked, what I saw, what I did not check.

No commit unless you ask.

### Code review

`/code-review` знайшов 8 зауважень, усі рівня "nit".

1. `src/api/tvmaze.ts:13`: запит не має тайм-ауту. Якщо мережа "зависне", індикатор завантаження крутиться вічно, і повідомлення про помилку не з'являється. Рішення: виправити.
2. `src/hooks/useShows.ts:19`: якщо API поверне не масив, користувач побачить «Деталі: shows.slice is not a function». Рішення: виправити.
3. `src/hooks/useShows.ts:19`: при успішній відповіді немає перевірки `controller.signal.aborted`, а при помилці вона є. Рішення: виправити.
4. `src/components/ShowCard.tsx:20`: екранний диктор читає назву серіалу двічі, з `alt` постера і з заголовка. Рішення: виправити.
5. `src/components/ErrorMessage.tsx:11`: технічні деталі помилки англійською («Failed to fetch», «HTTP 500») в українському інтерфейсі. Рішення: лишити. Це навчальний проєкт, технічні деталі допомагають зрозуміти причину помилки.
6. `src/App.tsx:21`: якщо список порожній, сторінка покаже «0 серіалів» і порожню сітку. Рішення: лишити. Повідомлення «нічого не знайдено» буде у Feature 2 (пошук).
7. `src/components/ShowCard.tsx:10`: стан `imageFailed` не скидається, коли змінюється URL постера. Рішення: лишити. Зараз проблема не відтворюється, бо картки мають ключ `show.id`.
8. `NOTES.md:87`: план згадує ESLint, а проєкт використовує oxlint. Рішення: лишити. План у NOTES.md не можна змінювати.

### After review

- Виправити пункти 1–4. Для них дозволено змінити логіку завантаження даних.
- Перевірити в браузері, що каталог завантажується.
- Перевірити помилку тайм-ауту: тимчасово зменшити тайм-аут до 1 мс, потім повернути 10 с.

### Browser check

Після реалізації Feature 1:
- Відкрив `http://localhost:5173/`: сітка з 20 карток, у кожної є постер, назва, рік і рейтинг.
- Перевірив сторінку скриптом: 20 карток, 0 карток без постера, 0 битих картинок, немає тексту `undefined`, `null` чи `NaN`, жодної заглушки.
- Прочитав консоль: лише налагоджувальні повідомлення Vite, помилок немає.
- Тимчасово змінив URL API на `api.tvmaze.invalid` і перезавантажив сторінку: «Не вдалося завантажити серіали.» і «Деталі: Failed to fetch». Інструмент консолі не показав помилок.
- Повернув URL і перезавантажив сторінку, щоб побачити індикатор завантаження: індикатор не спіймав, на сторінці вже були 20 карток.

Після зміни стилів:
- Перезавантажив сторінку: заголовок 32px, сірий підзаголовок «20 серіалів», рік зліва і жовтий бейдж рейтингу справа в одному рядку.
- Навів курсор на картку Grimm: картка піднялася на 5px, тінь сильніша, постер збільшений до 1.05 у межах картки. Transition 0.2s, заокруглення 12px, відступи 14px 16px 16px, назва обрізається до 2 рядків.
- Перезавантажив сторінку і прочитав консоль: лише налагоджувальні повідомлення Vite.

Після виправлень з рев'ю:
- Перезавантажив сторінку з тайм-аутом 10 с: 20 карток, «20 серіалів», усі постери з `alt=""`, помилки немає. У консолі лише налагоджувальні повідомлення Vite.
- Поставив тайм-аут 1 мс і перезавантажив сторінку: на першому скриншоті сторінка порожня (ще завантажувалася). Через 2 с: «Не вдалося завантажити серіали.» і «Деталі: Request timed out after 1 ms».
- Повернув тайм-аут 10 с і перезавантажив сторінку: перша перевірка одразу після hot reload показала 0 карток і жодної помилки. Причину не перевірено, ймовірно, сторінка ще завантажувалася.
- Відкрив нову вкладку і перезавантажив сторінку, зачекав 3 с: 20 карток, «20 серіалів», помилки немає. У консолі лише налагоджувальні повідомлення Vite.

## Feature 2

### Prompt

Додай над каталогом поле пошуку за назвою серіалу.
Якщо пошук іде через API, використай наявну функцію запиту з src/api/tvmaze.ts.
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли після введення «girls» на сторінці лишаються тільки серіали з цим словом у назві, а після введення «qwertyzxc» видно повідомлення «Нічого не знайдено» замість карток і замість «0 серіалів». Коли поле очищене, знову показується початковий каталог. Під час пошуку видно індикатор завантаження, а якщо запит не вдався, з'являється повідомлення про помилку.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Переписати план українською. Технічні назви (файли, функції, хуки) залишити як є.

### Plan

#### Feature 2: Пошук серіалів за назвою

##### Контекст

Каталог показує перші 20 серіалів з `/shows?page=0`. Завдання: додати поле пошуку над каталогом. Після введення «girls» лишаються тільки серіали з цим словом у назві. Після введення «qwertyzxc» видно «Нічого не знайдено» замість карток і замість «0 серіалів». Коли поле порожнє, знову видно початковий каталог. Під час пошуку видно індикатор завантаження. Якщо запит не вдався, видно повідомлення про помилку.

Ваші рішення:
- Пошук іде через TVmaze API `https://api.tvmaze.com/search/shows?q=...` (уся база, до 10 результатів).
- Після відповіді API лишаються тільки серіали, у назві яких є введений текст (без урахування регістру), бо пошук TVmaze нечіткий.
- Пошук запускається під час введення, через 300 мс після останнього натискання клавіші. Новий запит скасовує попередній.

##### Крок 0: Нотатки

Перед кодом додати в `NOTES.md` розділ `## Feature 2` з підрозділами `### Prompt` (промпт без змін), `### Plan changes` (українською або `None`), `### Plan` (цей план, кожен заголовок на три рівні нижчий).

##### Крок 1: API (`src/api/tvmaze.ts`)

- Перенести логіку тайм-ауту і скасування з `fetchShows` у приватну допоміжну функцію `requestJson(url, signal?, timeoutMs)`. `fetchShows` зберігає свою сигнатуру і поведінку та викликає цю функцію. Так наявна функція запиту використовується повторно.
- Додати `searchShowsUrl(query)` → `https://api.tvmaze.com/search/shows?q=<encodeURIComponent(query)>`.
- Додати `searchShows(query, signal?, timeoutMs = FETCH_TIMEOUT_MS): Promise<TvmazeShow[]>`. API повертає `[{ score, show }]`. Функція перевіряє, що відповідь є масивом, і повертає елементи `show`.

##### Крок 2: Логіка

- `src/lib/show.ts`: додати `nameContains(name, query)`: пошук підрядка без урахування регістру, пробіли на краях запиту відкидаються.
- `src/hooks/useShowSearch.ts` (новий): `useShowSearch(query)`.
  - Запит після обрізання пробілів порожній → `{ status: 'idle' }`, запиту немає.
  - Інакше стан одразу `loading`. Через 300 мс хук викликає `searchShows` з `AbortController`. Очищення ефекту скидає таймер і скасовує запит.
  - Успіх → `{ status: 'success', shows }`: фільтр через `nameContains`, перетворення через `toShowCard`.
  - Помилка → `{ status: 'error', message }`. Помилки скасування ігноруються, як у `useShows`.
  - Використовує тип `ShowsState` з `useShows.ts` (плюс `idle`).
- `useShows` не змінюється. Каталог лишається в пам'яті, тому після очищення поля він з'являється знову без нового запиту.

##### Крок 3: Інтерфейс

- `src/components/SearchBox.tsx` + модуль CSS (новий): `<input type="search">`, `aria-label="Пошук за назвою серіалу"`, placeholder «Пошук за назвою…». Значенням керує `App`.
- `src/components/EmptyMessage.tsx` + модуль CSS (новий): звичайний `<p>` з текстом «Нічого не знайдено». Без `role="status"`, бо наявні тести шукають індикатор завантаження за цією роллю.
- `src/App.tsx`:
  - Стан `query`; `catalog = useShows()`; `search = useShowSearch(query)`.
  - Показується стан `search`, якщо запит після обрізання пробілів не порожній, інакше `catalog`.
  - `SearchBox` стоїть між заголовком і сіткою.
  - Лічильник «N серіалів» тільки при успіху і N > 0. Успіх з 0 серіалів → `EmptyMessage`, без сітки і без лічильника.
  - `Loader` і `ErrorMessage` використовуються без змін.
- Видимий текст українською, як в наявному інтерфейсі.

##### Крок 4: Тести

Нових залежностей немає. Введення тексту через `fireEvent.change` з Testing Library. Мок `fetch` відповідає залежно від URL.

`src/App.test.tsx`, нові випадки:
1. Введення «girls» робить запит на `searchShowsUrl('girls')`. На сторінці лише серіали з «girls» у назві (мок повертає ще один серіал без цього слова).
2. API повертає `[]` → «Нічого не знайдено», немає карток, немає «0 серіалів».
3. Після очищення поля знову 20 карток каталогу. `/shows` запитується лише один раз.
4. Запит пошуку ще триває → видно індикатор завантаження.
5. Запит пошуку не вдався → повідомлення про помилку.

`src/api/tvmaze.test.ts`: `searchShows` кодує запит, повертає `show`, відхиляє відповідь, що не є масивом.
`src/lib/show.test.ts`: `nameContains` ігнорує регістр і пробіли на краях.

Наявні тести не змінюються.

##### Перевірка

1. `npm run build`, `npm run lint`, `npm test`.
2. Перевірка в браузері через Claude in Chrome на `npm run dev`:
   - Ввести «girls»: скриншот, прочитати назви всіх карток і переконатися, що кожна містить «girls».
   - Ввести «qwertyzxc»: видно «Нічого не знайдено», немає карток, немає «0 серіалів».
   - Очистити поле: знову 20 карток і «20 серіалів».
   - Індикатор: спробувати спіймати скриншотом одразу після введення (триває 300 мс + запит). Якщо не вийде, скажу про це (його покривають тести).
   - Помилка: тимчасово змінити хост пошуку на неробочий, ввести запит, зробити скриншот повідомлення, потім повернути зміну і перевірити `git diff`.
   - Прочитати консоль і навести всі помилки й попередження.
3. Звіт: що перевірив, що побачив, чого не перевірив.

Коміт лише на ваше прохання.

### Code review

`/code-review` знайшов 3 зауваження: 1 рівня "important" і 2 рівня "nit".

1. `src/hooks/useShowSearch.ts:51` (important): результат пошуку не скидається, коли запит змінюється або поле очищується. Якщо після очищення поля знову ввести той самий запит, одразу видно старий результат (картки або помилку), а індикатора завантаження немає. Рішення: виправити і додати тест, який без виправлення падає.
2. `src/App.tsx:28` (nit): якщо `/shows` поверне порожній список, каталог без пошуку покаже «Нічого не знайдено» замість «0 серіалів». Рішення: лишити. Порожній список з `/shows` на практиці не трапляється, а «Нічого не знайдено» там теж зрозуміле повідомлення.
3. `src/api/tvmaze.ts:69` (nit): `searchShows` перевіряє лише, що відповідь є масивом. Якщо в елементі немає поля `show`, користувач побачить «Cannot read properties of undefined…» замість «Unexpected response format». Рішення: лишити. TVmaze завжди повертає поле `show` у результатах пошуку, а користувач у будь-якому разі побачить повідомлення про помилку, а не білий екран.

### After review

- Виправити пункт 1 і додати тест, який без виправлення падає.
- Пояснити, чи правка пункту 1 прибирає причину, чи лише ховає симптом.

### Browser check

Після реалізації Feature 2:
- Відкрив `http://localhost:5173/`: 20 карток, «20 серіалів», поле пошуку між заголовком і сіткою.
- Клікнув у поле і ввів «girls»: скриншот одразу після введення показав «Завантаження…» зі спінером; через 2 с 10 карток і «10 серіалів», усі назви містять «girls» (Girls, GIRLS, Gilmore Girls, Derry Girls, Paper Girls, Shining Girls, Good Girls, Bomb Girls, Bad Girls, Three Girls).
- Потрійним кліком спробував виділити текст у полі і ввів «qwertyzxc», потім натиснув Ctrl+A і Backspace: клік не потрапив у поле, на сторінці лишилися результати «girls».
- Знайшов поле через інструмент `find`, клікнув у нього, натиснув Ctrl+A і ввів «qwertyzxc»: «Нічого не знайдено», 0 карток, лічильника немає.
- Очистив поле (Ctrl+A, Backspace): 20 карток, «20 серіалів», перша картка Under the Dome.
- Прочитав консоль: лише налагоджувальні повідомлення Vite.
- Тимчасово змінив хост пошуку на `api.tvmaze.invalid`, перезавантажив сторінку і ввів «girls»: «Не вдалося завантажити серіали.» і «Деталі: Failed to fetch»; у консолі лише налагоджувальні повідомлення Vite.
- Повернув URL, перезавантажив сторінку і ввів «girls»: 10 карток, «10 серіалів», помилки немає; у консолі немає помилок і попереджень.

Після виправлення пункту 1 з рев'ю:
- Відкрив сторінку і ввів «girls»: 10 карток.
- Очистив поле (Ctrl+A, Backspace) і знову ввів «girls»: скриншот одразу після введення показав 10 карток без індикатора.
- Увімкнув `MutationObserver`, очистив поле і знову ввів «girls»: для кожної літери від «g» до «girls» видно індикатор і 0 карток; через 325 мс індикатор зник, з'явилися 10 карток. Отже, скриншот у попередньому рядку зроблено вже після відповіді.
- Прочитав консоль: немає помилок і попереджень (консоль читалася вже після завантаження сторінки).
