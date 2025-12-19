
---

# Приложение с картой и локальной базой данных

Учебное приложение на **React Native + Expo**, в котором пользователь может:

* долгим нажатием на карту создавать маркеры;
* открывать экран с деталями маркера;
* прикреплять к маркеру изображения из галереи;
* удалять изображения;
* **сохранять маркеры и изображения в локальной базе SQLite**, чтобы они не пропадали после перезапуска.

---

## Технологии

* **Expo** (Expo Go для запуска на телефоне)
* **React Native**
* **TypeScript**
* **Expo Router** — файловая навигация (`app/index.tsx`, `app/marker/[id].tsx`)
* **react-native-maps** — карта и маркеры
* **expo-image-picker** — выбор изображений
* **expo-sqlite** — локальная SQLite-база
* **React Context** — единая точка доступа к базе данных

---

## Установка и запуск

```bash
git clone <https://github.com/JasonPoz/Expo_task.git>
cd expo_map_markers-main

npm install
npm start         # или npx expo start
```

Дальше:

* отсканировать QR-код в Expo Go на телефоне;
* либо запустить в браузере: `npx expo start --web`.

---

## Структура проекта (упрощённо)

```text
app/
  _layout.tsx        // Stack-навигация + обёртка в DatabaseProvider
  index.tsx          // Экран карты, создание маркеров
  marker/[id].tsx    // Детали маркера + изображения

contexts/
  DatabaseContext.tsx // React Context для работы с SQLite

database/
  schema.ts          // Инициализация базы и таблиц
  operations.ts      // CRUD-операции с маркерами и изображениями

assets/
  images/            // Иконки, картинка маркера

app.json             // Expo-конфигурация
package.json         // зависимости и скрипты
```

---

## База данных

Используется **чистый SQLite через `expo-sqlite`**.

### Таблицы

**markers**

```sql
CREATE TABLE IF NOT EXISTS markers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**marker_images**

```sql
CREATE TABLE IF NOT EXISTS marker_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  marker_id INTEGER NOT NULL,
  uri TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (marker_id) REFERENCES markers (id) ON DELETE CASCADE
);
```

---

## Логика работы

### 1. Инициализация БД

* В `database/schema.ts`:

  * открывается база `markers.db`;
  * создаются таблицы `markers` и `marker_images`;
  * включаются внешние ключи (`PRAGMA foreign_keys = ON`).

### 2. Слой данных

Файл `database/operations.ts`:

* `insertMarker(latitude, longitude)` — создать маркер, вернуть `id`;
* `getAllMarkers()` — получить все маркеры;
* `insertImage(markerId, uri)` — добавить изображение;
* `getImagesForMarker(markerId)` — получить изображения конкретного маркера;
* `deleteMarker(id)` — удалить маркер (картинки удаляются каскадно);
* `deleteImage(id)` — удалить изображение.

Все функции обёрнуты в `Promise` и логируют ошибки.

### 3. React Context

`contexts/DatabaseContext.tsx`:

* при старте вызывает `initDatabase()` и сохраняет `db`;
* наружу отдаёт методы:

```ts
addMarker
deleteMarker
getMarkers
addImage
deleteImage
getMarkerImages
isLoading
error
```

* хук `useDatabase()` даёт доступ к этим методам из экранов;
* в `_layout.tsx` всё приложение обёрнуто в `<DatabaseProvider>...</DatabaseProvider>`.

### 4. Экран карты (`app/index.tsx`)

* при монтировании вызывает `getMarkers()` из контекста и кладёт их в `useState`;
* при долгом тапе по карте:

  1. берёт координаты из `event.nativeEvent.coordinate`;
  2. вызывает `addMarker(lat, lng)` → получает `id`;
  3. добавляет маркер в локальный стейт, чтобы сразу отобразить его на карте;
* при нажатии на маркер делает `router.push('/marker/[id]')` с параметром `id`.

### 5. Экран маркера (`app/marker/[id].tsx`)

* через `useLocalSearchParams()` получает `id`;
* загружает координаты и изображения из БД (`getMarkerById`, `getMarkerImages`);
* кнопка «Добавить изображение»:

  * открывает галерею через `expo-image-picker`;
  * сохраняет `uri` в БД через `addImage(markerId, uri)`;
  * обновляет локальный список изображений;
* можно удалить фото — вызывается `deleteImage(imageId)` и обновляется стейт.

---

## Обработка ошибок

* Инициализация БД (`initDatabase`) обёрнута в `try/catch`, ошибки пишутся в консоль и сохраняются в `error` в контексте.
* Все операции с БД (`insertMarker`, `getAllMarkers`, `insertImage`, и т.д.) возвращают `Promise` и при ошибке делают `console.error(...)`.
* При работе с `expo-image-picker` используется `try/catch` и `Alert` при ошибках или отсутствии разрешений.
