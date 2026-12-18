import { db } from '../config/firebase.js';

export function getUserDayDoc(uid, dateKey) {
  return db.collection('users').doc(uid).collection('days').doc(dateKey);
}
