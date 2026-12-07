import 'fake-indexeddb/auto';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { KaliKitaDB, listProfiles, createProfile, recordVisit } from './db';
let database:KaliKitaDB;
const values={name:'Uji',avatar:'kiko' as const,soundEnabled:true};
beforeEach(()=>{database=new KaliKitaDB('test-'+crypto.randomUUID());});
afterEach(async()=>{await database.delete();});
describe('local foundation',()=>{
 it('opens fresh storage without creating profiles',async()=>{expect(await listProfiles(database)).toEqual([]);expect(await listProfiles(database)).toEqual([]);});
 it('does not mix visits',async()=>{const a=await createProfile(1,values,database),b=await createProfile(4,values,database);await recordVisit(a.id,database);expect((await database.profiles.get(a.id))?.visits).toBe(1);expect((await database.profiles.get(b.id))?.visits).toBe(0);});
 it('preserves data after reopening',async()=>{const a=await createProfile(4,values,database);await recordVisit(a.id,database);database.close();await database.open();expect(await listProfiles(database)).toHaveLength(1);expect((await database.profiles.get(a.id))?.visits).toBe(1);});
});
