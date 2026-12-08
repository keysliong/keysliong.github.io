// Публичные настройки сайта. Ключ Firebase для веба не секретный: доступ ограничивают правила базы.
export const firebaseConfig = {
  apiKey: 'AIzaSyA3_wiI0ZZoGwljEVBfn3k4ub_GpVfyOeo',
  authDomain: 'keysliong-projects.firebaseapp.com',
  projectId: 'keysliong-projects',
  storageBucket: 'keysliong-projects.firebasestorage.app',
  messagingSenderId: '142622133016',
  appId: '1:142622133016:web:4e44d51b78dce3f36c2c6d',
};

// UID владельца сайта: только он может добавлять, менять и удалять проекты.
// Такой же UID записан в firebase/firestore.rules.
export const OWNER_UID = 'bzqPQlL936S9fyjkbv05b8zmvXr2';

export const SITE = {
  author: 'keysliong',
  github: 'https://github.com/keysliong',
};
