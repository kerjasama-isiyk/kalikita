import {guidedExamples} from './guidedExamples';
import type {Value,Visual} from './learningEngine';
export type GuideLesson={intro:string;worked:string;rows:string[][];prompt:string;options:Value[];answer:Value;equation:string;explain:string;visual?:Visual;workedRows?:string[][]};
const dots=(n:number,s='●')=>Array.from({length:n},()=>s);
const group=(n:number,m:number,s='●')=>Array.from({length:n},()=>dots(m,s));
const tens=(t:number,u:number)=>[dots(t,'ikat 10'),dots(u,'stik')];
const make=(intro:string,worked:string,rows:string[][],prompt:string,answer:Value,options:Value[],equation:string,explain:string,visual?:Visual,workedRows?:string[][]):GuideLesson=>({intro,worked,rows,prompt,answer,options,equation,explain,visual,workedRows});
// Demonstrations are not Question records. They are never stored as assessment evidence.
const extra:Record<string,GuideLesson>={
 'G2-C01':make('Sepuluh stik membentuk satu ikat. Satu ikat adalah satu puluhan.','3 ikat dan 4 stik lepas: 30 + 4 = 34.',tens(2,4),'Ada 2 ikat dan 4 stik lepas. Berapa jumlah stik?',24,[14,24,25,34],'20 + 4 = 24','Dua ikat berisi 20 stik. Tambahkan 4 stik lepas.',undefined,tens(3,4)),
 'G2-C02':make('Bandingkan puluhan dahulu. Jika sama, bandingkan satuan.','47 lebih besar dari 39 karena 4 puluhan lebih banyak dari 3 puluhan.',[['4 puluhan','2 satuan'],['4 puluhan','6 satuan']],'Mana yang lebih besar, 42 atau 46?',46,[42,46,40,48],'46 > 42','Puluhannya sama-sama 4. Enam satuan lebih banyak dari dua satuan.'),
 'G2-C03':make('Bentuk 10 agar penjumlahan lebih mudah.','8 + 5 = 8 + 2 + 3 = 13.',[dots(9,'●'),dots(4,'○')],'Kiko punya 9 kancing dan mendapat 4 lagi. Berapa semuanya?',13,[12,14,13,15],'9 + 1 + 3 = 13','Pindahkan satu dari empat kancing ke kelompok sembilan. Sekarang ada sepuluh dan tiga.'),
 'G2-C04':make('Kurangi sampai 10 dahulu, lalu kurangi sisanya.','14 − 6 = 14 − 4 − 2 = 8.',[dots(10),dots(3)],'Ada 13 kancing. Ambil 5. Berapa sisanya?',8,[7,8,9,10],'13 − 3 − 2 = 8','Ambil 3 agar tersisa 10, lalu ambil 2 lagi.'),
 'G2-C05':make('Tanda sama dengan berarti kedua sisi bernilai sama.','7 + 3 = 6 + 4 karena kedua sisi bernilai 10.',[['5 + 4'],['6 + ?']],'Berapa yang perlu ditambahkan pada 6 agar sama dengan 5 + 4?',3,[2,4,5,3],'5 + 4 = 6 + 3','Sisi kiri bernilai 9. Enam perlu ditambah tiga agar menjadi sembilan.'),
 'G2-C06':make('Pecahan menunjukkan bagian sama besar dari satu benda utuh.','Satu roti dibagi menjadi 2 bagian sama besar. Satu bagian disebut setengah.',[],'Satu pita dibagi 4 bagian sama besar. Satu bagian disebut apa?','seperempat',['setengah','seperempat','sepertiga','satu utuh'],'1/4 = seperempat','Ada empat bagian sama besar. Satu dari empat bagian adalah seperempat.',{type:'fraction_bar',parts:4,shaded:1}),
 'G2-C07':make('Cari bagian pola yang berulang.','Merah, biru, merah, biru. Berikutnya merah.',[['merah','hijau','hijau','merah','hijau','?']],'Warna apa yang melengkapi pola?','hijau',['merah','biru','hijau','kuning'],'Merah – hijau – hijau','Unit pola terdiri dari satu merah lalu dua hijau. Setelah hijau pertama, datang hijau kedua.'),
 'G2-C08':make('Bandingkan panjang dengan satuan yang sama besar.','Pita A sepanjang 8 klip, pita B 5 klip. Pita A lebih panjang.',[dots(6,'klip'),dots(9,'klip')],'Pita atas 6 klip, pita bawah 9 klip. Berapa klip selisih panjangnya?',3,[2,3,4,5],'9 − 6 = 3','Pasangkan enam klip. Tiga klip di pita bawah tersisa. Untuk berat, gunakan timbangan; untuk durasi, gunakan satuan waktu.'),
 'G2-C09':make('Bangun datar punya sisi; bangun ruang memiliki bentuk tiga dimensi.','Persegi memiliki 4 sisi. Bola adalah bangun ruang, bukan bangun datar.',[['△','□','○']],'Berapa sisi lurus segitiga?',3,[2,4,3,5],'Segitiga: 3 sisi','Telusuri sisi segitiga dari satu sudut hingga kembali ke awal.'),
 'G2-C10':make('Posisi selalu disebut terhadap benda acuan.','Buku di atas meja. Meja berada di bawah buku.',[],'Dilihat dari layar ini, pensil berada di mana terhadap buku?','kiri',['kanan','kiri','atas','bawah'],'Pensil di kiri buku','Buku menjadi acuan. Pensil berada di sisi kiri buku.'),
 'G2-C11':make('Baca nama benda dan jumlahnya sebelum membandingkan.','Apel 4, jeruk 6. Jeruk lebih banyak dua.',[],'Buah apa yang paling sedikit?','pisang',['apel','jeruk','pisang','mangga'],'2 < 4 < 6 < 7','Pisang berjumlah 2, lebih sedikit dari semua buah lain.',{type:'data_table',labels:['Apel','Jeruk','Pisang','Mangga'],values:[4,6,2,7]}),
 'G5-C01':make('Nilai angka bergantung pada tempatnya.','305.200 = 300.000 + 5.000 + 200.',[['Ratus ribu: 4','Puluh ribu: 2','Ribu: 7'],['Ratus: 3','Puluh: 0','Satuan: 5']],'Berapa nilai angka 7 pada 427.305?',7000,[700,7000,70000,7],'7 × 1.000 = 7.000','Angka 7 menempati tempat ribuan.'),
 'G5-C02':make('Susun bilangan menurut nilai tempat.','12.450 + 7.380 = 19.830.',[['20.000','3.000','400','50'],['10.000','2.000','100','20']],'Berapa hasil 23.450 − 12.120?',11330,[11330,12330,11230,13330],'10.000 + 1.000 + 300 + 30 = 11.330','Kurangkan setiap nilai tempat: 20.000 − 10.000, 3.000 − 2.000, 400 − 100 dan 50 − 20.'),
 'G5-C03':make('Pecah bilangan untuk mempermudah perkalian atau pembagian.','240 × 12 = 2.400 + 480 = 2.880.',[['1.200 ÷ 12','360 ÷ 12']],'Berapa hasil 1.560 ÷ 12?',130,[120,130,140,150],'100 + 30 = 130','Pisahkan 1.560 menjadi 1.200 dan 360. Bagi masing-masing dengan 12: 100 dan 30.'),
 'G5-C04':make('Kembalian adalah uang pembayaran dikurangi harga.','Rp20.000 − Rp13.500 = Rp6.500.',[['Uang: Rp50.000'],['Harga: Rp32.500']],'Berapa uang kembalian?',17500,[16500,17500,18500,22500],'50.000 − 32.500 = 17.500','Dari 32.500, tambahkan 7.500 agar menjadi 40.000, lalu 10.000 agar menjadi 50.000.'),
 'G5-C05':make('KPK adalah kelipatan bersama terkecil; FPB adalah faktor bersama terbesar.','Kelipatan 4: 4, 8, 12; kelipatan 6: 6, 12. KPK = 12.',[['6','12','18','24','30'],['8','16','24','32']],'Berapa KPK dari 6 dan 8?',24,[12,16,24,48],'KPK(6, 8) = 24','Kelipatan positif pertama yang sama adalah 24. Untuk FPB, daftar faktor 6: 1, 2, 3, 6 dan faktor 8: 1, 2, 4, 8; terbesar yang sama adalah 2.'),
 'G5-C06':make('Pecahan senilai menyatakan bagian yang sama besar.','1/2 = 2/4 karena pembilang dan penyebut dikali 2.',[],'Pecahan dengan penyebut 6 yang senilai dengan 2/3 adalah?','4/6',['2/6','3/6','4/6','5/6'],'2/3 = 4/6','Kalikan pembilang dan penyebut dengan 2. Kedua batang harus mewakili ukuran utuh yang sama.'),
 'G5-C07':make('Samakan penyebut sebelum menjumlah atau mengurangi pecahan.','1/2 + 1/4 = 2/4 + 1/4 = 3/4.',[['3/4','1/2']],'Berapa 3/4 − 1/2?','1/4',['1/2','1/4','1/8','3/4'],'3/4 − 2/4 = 1/4','Ubah 1/2 menjadi 2/4, lalu kurangi pembilang dengan penyebut tetap.'),
 'G5-C08':make('Persen berarti per seratus.','25% = 25/100 = 0,25.',[],'Empat puluh dari seratus petak berwarna. Berapa desimalnya?','0,40',['0,04','0,40','4,00','0,14'],'40/100 = 0,40','Empat persepuluh sama dengan empat puluh perseratus.'),
 'G5-C09':make('Cari nilai yang belum diketahui dengan operasi kebalikan.','5 × □ = 30, jadi □ = 30 ÷ 5 = 6.',[['7','×','?','=','56']],'Bilangan berapa yang mengisi kotak kosong?',8,[6,7,8,9],'56 ÷ 7 = 8','Pembagian membalik perkalian. Periksa kembali: 7 × 8 = 56.'),
 'G5-C10':make('Keliling adalah panjang seluruh sisi luar bangun.','Persegi panjang 8 cm × 3 cm: 8 + 3 + 8 + 3 = 22 cm.',[],'Persegi memiliki panjang sisi 6 cm. Berapa kelilingnya?',24,[12,18,24,36],'4 × 6 = 24 cm','Keempat sisi persegi sama panjang. Jumlahkan panjang semua sisi.'),
 'G5-C11':make('Luas persegi panjang dihitung dari jumlah petak satuan.','Panjang 5 cm dan lebar 3 cm: 5 × 3 = 15 cm².',[],'Persegi panjang 7 cm × 4 cm. Berapa luasnya?',28,[11,22,28,49],'7 × 4 = 28 cm²','Ada empat baris, setiap baris berisi tujuh petak satuan.'),
 'G5-C12':make('Satu jam adalah 60 menit. Untuk sudut, satu putaran penuh adalah 360 derajat.','Pukul 08.40 ke 09.10: 20 menit + 10 menit = 30 menit.',[['09.45','→','10.00','→','10.20']],'Berapa menit dari 09.45 ke 10.20?',35,[25,30,35,45],'15 + 20 = 35 menit','Dari 09.45 ke 10.00 adalah 15 menit. Lanjut 20 menit ke 10.20.'),
 'G5-C13':make('Pada peta ini, kolom bertambah ke kanan dan nomor baris bertambah ke bawah.','Dari B2, dua petak ke kanan dan satu ke bawah menuju D3.',[],'Dari C2, bergerak satu petak ke kanan dan dua ke bawah. Di petak mana kamu tiba?','D4',['D4','E3','B4','D2'],'C2 → D2 → D3 → D4','Satu langkah kanan mengubah C menjadi D. Dua langkah bawah mengubah baris 2 menjadi 4.',{type:'coordinate_grid',columns:8,rows:8,start:'C2'}),
 'G5-C14':make('Baca label data dan perhatikan apa yang ditanyakan.','Hari Senin 12 buku dan Selasa 8 buku. Total keduanya 20 buku.',[],'Pada hari apa jumlah buku paling sedikit?','Rabu',['Senin','Selasa','Rabu','Kamis'],'7 < 9 < 12 < 15','Rabu memiliki 7 buku, lebih sedikit dibandingkan hari lainnya.',{type:'data_table',labels:['Senin','Selasa','Rabu','Kamis'],values:[12,9,7,15]})
};
const worked:Record<string,string>={
 'G1-C01':'Hitung 3 benda: satu, dua, tiga. Ada 3 benda.',
 'G1-C02':'Ada 4 apel dan 2 jeruk. Pasangkan satu-satu; tersisa 2 apel.',
 'G1-C03':'Urutan naik: 2, 3, 4. Urutan turun: 4, 3, 2.',
 'G1-C04':'Enam dapat dipisah menjadi 2 dan 4: 2 + 4 = 6.',
 'G1-C05':'Dua apel ditambah satu apel menjadi tiga apel.',
 'G1-C06':'Dua piring, tiap piring berisi tiga kue. Isinya sama banyak.',
 'G1-C07':'Loncat 2: 2, 4, 6. Loncat 5: 5, 10, 15. Loncat 10: 10, 20, 30.',
 'G1-C08':'Dua kelompok isi empat: 4 + 4 = 8.',
 'G1-C09':'3 kotak isi 2 buku: 3 × 2 = 2 + 2 + 2 = 6. Jumlah wadah ditulis dulu.',
 'G1-C10':'Kiko punya 2 apel, mendapat 3 lagi. Sekarang ada 5 apel.',
 'G4-C01':'132 + 214 = 300 + 40 + 6 = 346.',
 'G4-C02':'Dua kotak isi 5 pensil: 2 × 5 = 10.',
 'G4-C03':'×1 tetap, ×2 gandakan, ×5 setengah dari ×10, ×10 tambah satu nol pada bilangan bulat.',
 'G4-C04':'6 × 4 = 6 × 2 × 2 = 24. 6 × 9 = 60 − 6 = 54.',
 'G4-C05':'3 × 3 = 9; 3 × 6 = dua kali 9 = 18.',
 'G4-C06':'4 × 7 = 4 × 5 + 4 × 2 = 28. 4 × 8 = dua kali 4 × 4 = 32.',
 'G4-C07':'Dua baris isi 3 sama banyak dengan tiga baris isi 2: 2 × 3 = 3 × 2 = 6.',
 'G4-C08':'(2 × 3) × 4 = 2 × (3 × 4) = 24. Kurung berubah, urutan faktor tetap.',
 'G4-C09':'3 × 6 = 3 × (4 + 2) = 12 + 6 = 18.',
 'G4-C10':'? × 3 = 15. Cari jumlah kelompok: 15 ÷ 3 = 5.',
 'G4-C11':'32 × 2 = 30 × 2 + 2 × 2 = 64.',
 'G4-C12':'12 benda dibagi rata ke 4 kelompok: 12 ÷ 4 = 3. Periksa 4 × 3 = 12.',
 'G4-C13':'Tiga kantong berisi 2 kelereng. Diketahui 3 dan 2; ditanya jumlah. 3 × 2 = 6.',
 'G4-C14':'Kelipatan 3: 3, 6, 9. Faktor 6: 1, 2, 3, 6.',
 'G4-C15':'3 × 11 = 30 + 3; 3 × 12 = 30 + 6; 3² = 3 × 3 = 9.'
};
export const guidedLessons:Record<string,GuideLesson>={...Object.fromEntries(Object.entries(guidedExamples).map(([id,e])=>{
 const object=id==='G1-C09'?'📘':id==='G1-C10'?'●':id==='G4-C13'?'✎':null;
 const rows=object?e.rows.map(r=>r.map(t=>t==='●'?object:t)):e.rows;
 const intro=id==='G1-C09'?'Satu kotak berarti satu kelompok.':id==='G4-C13'?'Empat kotak, masing-masing berisi enam pensil.':e.intro;
 return [id,{...e,intro,rows,worked:worked[id],options:[...e.options,Math.max(...e.options)+1],prompt:id==='G1-C09'?'Berapa jumlah semua buku?':e.prompt,explain:id==='G1-C09'?'Ada 2 kotak, tiap kotak berisi 4 buku. Jadi, 2 × 4 berarti 4 + 4 = 8.':e.explain}];
})),...extra};
// Deterministic order varies by competency and does not change after tapping.
export function guideChoices(id:string,options:Value[]):Value[]{const shift=Number(id.slice(1,2))+Number(id.slice(-2));const offset=shift%options.length;return [...options.slice(offset),...options.slice(0,offset)];}

export const guideVisualIds=['G2-C10','G5-C06','G5-C08','G5-C10','G5-C11'];
