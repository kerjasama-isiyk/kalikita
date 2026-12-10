import {regions} from './gameEngine';
// Story-only presentation. All learning IDs, grade gates and mastery stay in the existing registry.
export type RegionStory={mission:string;voice:string;npc?:string;background?:string;speaker:string};
export const regionStories:Record<string,RegionStory>={
 'number-village':{mission:'Bantu penjaga mendata persediaan desa.',voice:'Kita perlu menghitung persediaan sebelum gerbang dibuka. Mau membantu?',npc:'npc-village-guard',speaker:'Penjaga desa'},
 'counting-meadow':{mission:'Temukan pola di kebun dan jejak petualangan.',voice:'Lihat jejak dan kelompok benda di sekitar kita. Temukan polanya!',speaker:'Kiko'},
 'addition-forest':{mission:'Satukan keranjang hasil kebun untuk warga.',voice:'Pedagang membutuhkan bantuan menghitung barang dari dua keranjang.',npc:'npc-market-merchant',background:'bg-nusantara-market',speaker:'Pedagang pasar'},
 'subtraction-cave':{mission:'Hitung bekal yang tersisa di gua.',voice:'Sebagian bekal sudah dipakai. Ayo cari tahu berapa yang masih ada.',speaker:'Kiko'},
 'shape-island':{mission:'Bantu perajin mengenali bentuk dan pola.',voice:'Di pendopo, kita menyusun bentuk dan mengenali letak benda. Mari mencoba!',npc:'npc-artisan',background:'bg-village-pendopo',speaker:'Perajin pendopo'},
 'measurement-harbor':{mission:'Ukur dan hitung kebutuhan pasar pelabuhan.',voice:'Barang di pasar perlu ditimbang, diukur, atau dihitung sebelum dikirim.',npc:'npc-market-merchant',background:'bg-nusantara-market',speaker:'Pedagang pasar'},
 'multiplication-mountain':{mission:'Susun kelompok hasil panen di lereng Numeria.',voice:'Panen kita perlu dibagi ke keranjang dengan rapi. Gunakan strategi hitung yang kamu pelajari.',npc:'npc-farmer',background:'bg-terraced-rice-fields',speaker:'Petani lereng'},
 'division-kingdom':{mission:'Bantu warga membagi persediaan dengan adil.',voice:'Kita ingin membagikan persediaan tanpa ada yang tertinggal.',npc:'npc-village-guard',speaker:'Penjaga kerajaan'},
 'fraction-lake':{mission:'Bagikan jajanan kepada teman di tepi danau.',voice:'Bagaimana membagi satu kue menjadi bagian yang sama? Ayo cari tahu.',speaker:'Kiko'},
 'crystal-academy':{mission:'Bantu perajin membaca pola dan catatan persediaan.',voice:'Catatan dan pola membantu kita membuat rencana di pendopo.',npc:'npc-artisan',background:'bg-village-pendopo',speaker:'Perajin pendopo'}
};
export function regionForTopics(ids:readonly string[]){return ids.length?regions.find(r=>ids.every(id=>r.ids.includes(id))):undefined;}
const bosses:Record<string,string>={'ancient-forest-guardian':'Penjaga Hutan Purba','crystal-colossus':'Raksasa Kristal','desert-guardian':'Penjaga Gurun','frost-dragon':'Naga Es','king-slime':'Raja Slime','numeria-grand-guardian':'Penjaga Agung Numeria'};
const monsters:Record<string,string>={'cloud-spirit':'Roh Awan','crystal-beetle':'Kumbang Kristal','crystal-dragon':'Naga Kristal','forest-guardian':'Penjaga Hutan','frost-puff':'Bola Es','leaf-creature':'Makhluk Daun','mushroom-sprite':'Peri Jamur','rune-guardian':'Penjaga Rune','shadow-puff':'Bola Bayang','slime':'Slime','stone-guardian':'Penjaga Batu','tiny-golem':'Golem Kecil'};
export function opponentName(monster:string,boss?:string){return boss?(bosses[boss]??'Penjaga wilayah'):(monsters[monster]??'Monster penjaga');}
