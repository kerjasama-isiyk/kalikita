import 'fake-indexeddb/auto';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { KaliKitaDB, ensureProfiles, recordVisit } from './db';
let database: KaliKitaDB;
beforeEach(()=>{database=new KaliKitaDB('test-'+Math.random());});
afterEach(async()=>{await database.delete();});
describe('local foundation',()=>{
 it('creates two separate profiles idempotently',async()=>{await ensureProfiles(database);await ensureProfiles(database);expect(await database.profiles.count()).toBe(2);});
 it('does not mix visits',async()=>{await ensureProfiles(database);await recordVisit('demo-grade-1',database);expect((await database.profiles.get('demo-grade-1'))?.visits).toBe(1);expect((await database.profiles.get('demo-grade-4'))?.visits).toBe(0);});
 it('preserves data after reopening',async()=>{await ensureProfiles(database);await recordVisit('demo-grade-4',database);database.close();await database.open();await ensureProfiles(database);expect((await database.profiles.get('demo-grade-4'))?.visits).toBe(1);});
});
