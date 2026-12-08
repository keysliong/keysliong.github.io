# keysliong — проекты

Сайт с моими проектами: https://keysliong.github.io/

- Стартовые проекты описаны в `js/seed.js`, картинки лежат в `img/`.
- Аккаунты, лайки и новые проекты хранятся в Firebase (`keysliong-projects`).
- Владелец (UID в `js/config.js` и `firebase/firestore.rules`) добавляет и меняет проекты прямо на сайте: кнопка «＋ Проект» и «✎ Изменить».
- Правила базы: `cd firebase && firebase deploy --only firestore:rules,auth --project keysliong-projects`.
