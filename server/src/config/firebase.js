import admin from 'firebase-admin';
import { env } from './env.js';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: env.firebaseProjectId || undefined,
    storageBucket: env.firebaseStorageBucket || undefined,
  });
}

export const auth = admin.auth();
export const db = admin.firestore();
export const bucket = admin.storage().bucket();
