
import Dexie from 'dexie';

export const db = new Dexie('customerDatabase');

db.version(1).stores({
  customers:
    '++id, name, email, phone, score, lastMessageAt, addedBy, avatar',
});