import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDJZ3mvW4HEGUq5eU1Cnz_y7Iih0qs8SsA',
  authDomain: 'tarefasplus-5a22f.firebaseapp.com',
  projectId: 'tarefasplus-5a22f',
  storageBucket: 'tarefasplus-5a22f.firebasestorage.app',
  messagingSenderId: '660104562679',
  appId: '1:660104562679:web:071cd7e3ef2f17d26510f2',
};

const firebaseApp = initializeApp(firebaseConfig);

const db = getFirestore(firebaseApp);

export { db };
