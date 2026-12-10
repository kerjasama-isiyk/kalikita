/** Demonstrations only: never passed to the assessed question bank or progress store. */
export type GuidedExample = { intro:string; rows:string[][]; prompt:string; options:number[]; answer:number; equation:string; explain:string };
const dots=(n:number)=>Array.from({length:n},()=> '●');
const groups=(a:number,b:number)=>Array.from({length:a},()=>dots(b));
function example(intro:string,rows:string[][],prompt:string,answer:number,equation:string,explain:string):GuidedExample {
 const options=[answer+1,answer,Math.max(0,answer-1)]; if(new Set(options).size!==3)options[2]=answer+2;
 return {intro,rows,prompt,options,answer,equation,explain};
}
function mult(a:number,b:number,intro:string,explain:string):GuidedExample{return example(intro,groups(a,b),'Berapa jumlah semua titik?',a*b,`${a} × ${b} = ${a*b}`,explain);}
export const guidedExamples:Record<string,GuidedExample>={
 'G1-C01':example('Sentuh setiap titik satu kali.',[dots(6)],'Ada berapa titik?',6,'1, 2, 3, 4, 5, 6','Bilangan terakhir menunjukkan jumlah benda.'),
 'G1-C02':example('Bandingkan dua baris titik.',[dots(5),dots(3)],'Baris atas lebih banyak berapa titik?',2,'5 − 3 = 2','Pasangkan tiga titik dari tiap baris. Dua titik tersisa di baris atas.'),
 'G1-C03':example('Lihat urutan dari kiri ke kanan.',[['6','7','?','9','10']],'Bilangan apa yang hilang?',8,'6, 7, 8, 9, 10','Setiap langkah bertambah satu.'),
 'G1-C04':example('Jumlah kedua baris adalah 8.',[dots(3),dots(5)],'Jika baris atas berisi 3, baris bawah berisi berapa?',5,'3 + 5 = 8','Delapan dapat dipisah menjadi tiga dan lima.'),
 'G1-C05':example('Gabungkan dua baris titik.',[dots(4),dots(3)],'Ada berapa titik semuanya?',7,'4 + 3 = 7','Hitung empat, lalu maju tiga langkah.'),
 'G1-C06':example('Setiap baris adalah satu kelompok.',groups(3,2),'Ada berapa titik di setiap kelompok?',2,'2, 2, 2','Setiap kelompok berisi dua titik.'),
 'G1-C07':example('Lompat dua setiap langkah.',[['2','4','6','?','10']],'Bilangan apa yang hilang?',8,'2, 4, 6, 8, 10','Enam ditambah dua menjadi delapan.'),
 'G1-C08':example('Ada tiga kelompok, masing-masing tiga titik.',groups(3,3),'Ada berapa titik semuanya?',9,'3 + 3 + 3 = 9','Jumlahkan isi setiap kelompok.'),
 'G1-C09':mult(2,4,'Bayangkan tiap baris adalah satu kotak berisi 4 titik.','Ada 2 kotak. Tiap kotak berisi 4 titik. Jadi, 2 × 4 berarti 4 + 4.'),
 'G1-C10':example('Kiko punya 3 kelereng, lalu mendapat 4 lagi.',[dots(3),dots(4)],'Berapa kelereng Kiko sekarang?',7,'3 + 4 = 7','Gabungkan kelereng awal dan tambahan.'),
 'G4-C01':example('Pisahkan ratusan, puluhan, dan satuan.',[['200','40','3'],['100','20','5']],'Berapa hasil 243 + 125?',368,'300 + 60 + 8 = 368','Jumlahkan nilai tempat yang sama.'),
 'G4-C02':mult(4,3,'Empat kelompok dengan tiga titik per kelompok.','3 + 3 + 3 + 3 = 12.'),
 'G4-C03':mult(4,5,'Empat kelompok berisi lima.','4 × 5 adalah setengah dari 4 × 10, yaitu 20.'),
 'G4-C04':mult(3,4,'Tiga kelompok berisi empat.','3 × 2 = 6, lalu gandakan menjadi 12.'),
 'G4-C05':mult(4,6,'Empat kelompok berisi enam.','4 × 5 + 4 = 20 + 4 = 24.'),
 'G4-C06':mult(3,8,'Tiga kelompok berisi delapan.','3 × 4 = 12, lalu gandakan menjadi 24.'),
 'G4-C07':example('Tiga baris berisi empat titik. Bayangkan susunannya diputar.',groups(3,4),'Berapa hasil 4 × 3?',12,'3 × 4 = 4 × 3 = 12','Susunan berubah, jumlah titik tetap sama.'),
 'G4-C08':example('Kelompokkan perkalian yang mudah lebih dahulu.',[['2','×','5'],['×','3']],'Berapa hasil (2 × 5) × 3?',30,'10 × 3 = 30','Mengubah pengelompokan tidak mengubah hasil.'),
 'G4-C09':example('Pecah 7 menjadi 5 dan 2.',[['4 × 5','4 × 2']],'Berapa hasil 4 × 7?',28,'20 + 8 = 28','Kalikan setiap bagian, lalu jumlahkan.'),
 'G4-C10':example('Ada 20 titik, dibagi dalam baris berisi lima.',groups(4,5),'Berapa kelompok yang dibutuhkan?',4,'4 × 5 = 20','20 ÷ 5 = 4.'),
 'G4-C11':example('Pecah 24 menjadi 20 dan 4.',[['20 × 3','4 × 3']],'Berapa hasil 24 × 3?',72,'60 + 12 = 72','Kalikan puluhan dan satuan, lalu jumlahkan.'),
 'G4-C12':example('Ada 18 titik dalam tiga kelompok sama banyak.',groups(3,6),'Berapa isi satu kelompok?',6,'18 ÷ 3 = 6','Karena 3 × 6 = 18.'),
 'G4-C13':example('Ada empat kotak, masing-masing berisi enam pensil.',groups(4,6),'Berapa pensil semuanya?',24,'4 × 6 = 24','Empat kelompok berisi enam pensil.'),
 'G4-C14':example('Kelipatan empat bertambah empat setiap langkah.',[['4','8','12','?','20']],'Bilangan apa yang hilang?',16,'4 × 4 = 16','Setelah 12, tambahkan 4.'),
 'G4-C15':mult(4,4,'Empat baris dengan empat titik per baris.','Bilangan kuadrat 4² berarti 4 × 4.'),
};
