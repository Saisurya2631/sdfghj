import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './config';

let firebaseApp: FirebaseApp;

if (!getApps().length) {
  firebaseApp = initializeApp(firebaseConfig);
} else {
  firebaseApp = getApps()[0];
}

export const auth = getAuth(firebaseApp);
// export const firestore = getFirestore(firebaseApp); // Uncomment if you use Firestore
// export const storage = getStorage(firebaseApp); // Uncomment if you use Storage

export default firebaseApp;
