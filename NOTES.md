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
