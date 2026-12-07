import Dexie, { type Table } from 'dexie';
export type ProfileId = 'demo-grade-1' | 'demo-grade-4';
export interface TrialProfile { id: ProfileId; grade: 1 | 4; visits: number; }
export class KaliKitaDB extends Dexie {
  profiles!: Table<TrialProfile, ProfileId>;
  constructor(name = 'kalikita-local') {
    super(name);
    this.version(1).stores({ profiles: 'id' });
  }
}
export const db = new KaliKitaDB();
export async function ensureProfiles(database = db) {
  await database.transaction('rw', database.profiles, async () => {
    for (const [id, grade] of [['demo-grade-1', 1], ['demo-grade-4', 4]] as const) {
      if (!(await database.profiles.get(id))) await database.profiles.add({id, grade, visits: 0});
    }
  });
  return database.profiles.toArray();
}
export async function recordVisit(id: ProfileId, database = db) {
  return database.transaction('rw', database.profiles, async () => {
    const profile = await database.profiles.get(id);
    if (!profile) throw new Error('Profil uji tidak ditemukan');
    const next = {...profile, visits: profile.visits + 1};
    await database.profiles.put(next);
    return next;
  });
}
