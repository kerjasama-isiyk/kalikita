import json,zipfile,hashlib,collections,copy,random,math,ast, fractions, re, pathlib,csv,os
from jsonschema import Draft202012Validator
P=pathlib.Path('/mnt/data'); root=P/'KaliKita_Academic_Parity_Grade_2_5_Supplement_v1.3.0';root.mkdir(exist_ok=True)
base=zipfile.ZipFile(P/'KaliKita_Learning_Content_Master_v1.1.4.zip'); ext=zipfile.ZipFile(P/'KaliKita_Learning_Center_Grade_2_5_Extension_v1.2.0.zip'); patch=zipfile.ZipFile(P/'KaliKita_Patch_v0.9.3-alpha_Grand(1).zip')
assert all(z.testzip() is None for z in [base,ext,patch])
def get(z,s):return json.loads(z.read(next(n for n in z.namelist() if n.endswith(s))))
def write(n,d):
 p=root/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n' if not isinstance(d,str) else d,encoding='utf-8')
cs=get(ext,'RUNTIME/competency-metadata.json'); C={c['id']:c for c in cs}; bank=get(ext,'RUNTIME/learning-bank.json'); pm=bank['practice']; dm=bank['diagnostic']; meta={m['question_id']:m for m in get(ext,'QA/ALL_QUESTION_METADATA.json')}; oldids={q['id'] for q in pm+dm}; reserves=[q for g in [2,5] for q in get(ext,f'data/grade_{g}/questions.json') if q['id'] not in oldids]; assert len(reserves)==171
# Independently recalculate operation metadata; compare against actual displayed key and option uniqueness.
def recalc(d):
 k=d['kind']; a=d.get('a');b=d.get('b');F=fractions.Fraction
 if k in ('add','sub','mul','div'):return {'add':lambda:a+b,'sub':lambda:a-b,'mul':lambda:a*b,'div':lambda:F(a,b)}[k]()
 if k in ('place','digit'):return d['n']//d['power']%10*(d['power'] if k=='place' else 1)
 if k=='compose':return d['t']*10+d['u']
 if k in ['min','max']:return (min if k=='min' else max)(d['values'])
 if k=='sort':return ', '.join(map(str,sorted(d['values'])))
 if k=='pattern':return d['pattern'][(d['offset']+d['length'])%len(d['pattern'])]
 if k=='pattern_mul':return a*b**3
 if k=='measure_compare':return 'A' if ((a<b)==d['smaller']) else 'B'
 if k=='shape':return dict(triangle_sides=3,square_sides=4,pentagon_sides=5,hexagon_sides=6,ball='bola',dice='kubus',cone='kerucut',box='balok',coin='lingkaran',circle='lingkaran',triangle_angles='segitiga',square='persegi',compose_square='persegi')[d['code']]
 if k=='opposite':return dict(atas='bawah',bawah='atas',kiri='kanan',kanan='kiri',depan='belakang',belakang='depan')[d['direction']]
 if k in ['argmin','argmax']:return d['labels'][d['values'].index((min if k=='argmin' else max)(d['values']))]
 if k=='sum':return sum(d['values'])
 if k=='difference':return abs(d['values'][1]-d['values'][2])
 if k in ['gcd','lcm']:return (math.gcd if k=='gcd' else math.lcm)(a,b)
 if k in ['frac_add','frac_sub','frac_max']:return str({'frac_add':lambda:F(a)+F(b),'frac_sub':lambda:F(a)-F(b),'frac_max':lambda:max(F(a),F(b))}[k]())
 if k=='percent':return str(d['tenths']*10)+'%'
 if k=='decimal':return f"{d['tenths']//10},{d['tenths']%10}"
 if k=='rect_perim':return 2*(a+b)
 if k=='square_perim':return 4*a
 if k=='rect_area':return a*b
 if k=='tri_area':return F(a*b,2)
 if k=='duration':return d['end']-d['start']
 if k=='angle':return 'lancip' if d['degrees']<90 else 'siku-siku' if d['degrees']==90 else 'tumpul'
 if k=='grid':return f"{chr(65+d['col']+d['dx'])}{d['row']}"
 raise ValueError(k)
qv=Draft202012Validator(get(ext,'schemas/question.schema.json')); cv=Draft202012Validator(get(ext,'schemas/competency.schema.json'))
old_audit=[];excluded=set()
for q in pm+dm:
 issues=[]; k=q['correct_answer'];v=[o['value'] for o in q['options']]; a=recalc(q['operation']);
 if a!=k:issues.append('operation_key_mismatch')
 if k not in v or len(set(map(str,v)))!=len(v) or q['accepted_answers']!=[k]:issues.append('options_or_key')
 if list(qv.iter_errors(q)):issues.append('exchange_schema')
 if q['visual'] is not None:issues.append('visual_review')
 if issues:excluded.add(q['id'])
 old_audit.append({'id':q['id'],'grade':q['grade'],'competency_id':q['competency_id'],'bank':meta[q['id']]['bank'],'operation_check':'PASS' if a==k else 'FAIL','issues':issues,'human_pedagogical_review':'PENDING'})
print('old issues',excluded)
new=[]; counts=collections.Counter(); evidence_tags={}; new_meta={}
def add(cid,mode,tag,dif,p,ans,alts,ex,h,canon=None,op=None):
 c=C[cid]; counts[cid,mode]+=1; qid=f'AP-{cid}-{mode[0].upper()}{counts[cid,mode]:02d}'; assert qid not in oldids
 vals=[ans]+list(alts);assert len(vals)==len(set(map(str,vals))) and len(vals)>=2; random.Random(qid).shuffle(vals)
 q={'id':qid,'grade':c['grade'],'domain_id':c['domain_id'],'competency_id':cid,'level':c['level'],'difficulty':dif,'curriculum_category':c['curriculum_category'],'question_type':'pilihan_ganda','question':p,'spoken_text':p,'options':[{'option_id':f'opt-{i+1}','value':v,'text':str(v)} for i,v in enumerate(vals)],'correct_answer':ans,'accepted_answers':[ans],'hints':[{'level':i+1,'text':t} for i,t in enumerate(h)],'explanation':ex,'visual':None,'fact_ids':[],'misconception_tags':[],'prerequisite_ids':[],'source_refs':['SRC-CP046-2025'],'schema_version':'1.0.0','recall_fact_id':None,'provenance':{'author':'KaliKita Academic Parity','source_id':qid},'candidate_extension':True}
 if mode=='diagnostic':q.update(is_diagnostic=True,diagnostic_purpose='Pemetaan awal, bukan bukti ketuntasan.',source_question_id=qid)
 if op:q['operation']=op;assert recalc(op)==ans
 qv.validate(q);new.append(q); evidence_tags[qid]=tag;can=canon or [cid,tag,p];eq=hashlib.sha256(json.dumps(can,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:22];new_meta[qid]={'question_id':qid,'content_version':'1.3.0-academic-supplement','bank':mode,'quality_status':'candidate','release_status':'candidate_pending_human_and_runtime','competency_id':cid,'fact_ids':[],'recall_fact_id':None,'difficulty':dif,'equivalence_group_id':eq,'canonical_task':can,'representation':'text','strategy_tag':tag,'allowed_purposes':['diagnostic'] if mode=='diagnostic' else ['practice','reinforcement','remediation'],'hint_scoring':{'1':'assisted','2':'assisted','3':'assisted_possible_reveal'},'answer_revealed':{'hint_3':False,'unknown_requires_assisted':True},'visual_runtime_gate':False,'optional':False,'hint_3_answer_reveal_status':'not_proven_no_reveal'}
# Authored, not copied from rejected v1.3.0 master. Each item has an explicit indicator and reasoned key.
Hf=['Perhatikan apakah semua bagian sama besar.','Bayangkan membagi satu benda atau kelompok secara adil.','Hitung banyak bagian yang sama besar, bukan ukuran gambarnya.']
Hg=['Bayangkan bentuk bendanya.','Perhatikan sisi, sudut, atau permukaan bangun.','Bandingkan ciri yang diminta dengan pilihan.']
Hp=['Pilih benda yang menjadi patokan.','Bayangkan susunannya dari arah yang disebutkan.','Ikuti arah atau urutan satu langkah demi satu langkah.']
def rows(cid,mode,items,h):
 for tag,d,p,a,alts,e in items:add(cid,mode,tag,d,p,a,alts,e,h)
rows('G2-C06','diagnostic',[
 ('equal_parts',1,'Roti dibagi menjadi dua bagian sama besar. Satu bagian disebut apa?','setengah',['seperempat','satu utuh'],'Satu dari dua bagian sama besar disebut setengah.'),
 ('equal_parts',1,'Kertas dibagi menjadi empat bagian sama besar. Satu bagian disebut apa?','seperempat',['setengah','satu utuh'],'Satu dari empat bagian sama besar disebut seperempat.'),
 ('unequal_parts',2,'Dua potong kue berbeda ukuran. Apakah masing-masing pasti setengah dari kue?','tidak',['ya'],'Setengah harus berasal dari dua bagian sama besar.'),
 ('whole_reconstruction',2,'Separuh isi kantong adalah 4 kelereng. Berapa kelereng isi kantong semula?',8,[2,4,12],'Dua kelompok berisi 4 menjadi 8 kelereng.'),
 ('quarter_count',2,'Empat anak berbagi 12 stiker sama banyak. Satu anak memperoleh bagian apa dari semua stiker?','seperempat',['setengah','satu utuh'],'Setiap anak memperoleh satu dari empat kelompok sama banyak.'),
 ('compare_parts',3,'Dua roti sama besar. Rani mendapat setengah roti, Bima mendapat seperempat roti. Siapa mendapat lebih banyak?','Rani',['Bima','sama banyak'],'Setengah lebih besar daripada seperempat jika ukuran utuh sama.'),
 ('whole_reconstruction',3,'Seperempat jumlah pensil adalah 2 batang. Berapa jumlah pensil seluruhnya?',8,[4,6,10],'Ada empat kelompok sama banyak, masing-masing 2 pensil.'),
 ('combine_parts',3,'Kue dipotong menjadi empat bagian sama besar. Dua potong sama dengan bagian apa?','setengah',['seperempat','satu utuh'],'Dua dari empat bagian sama besar adalah setengah.')],Hf)
rows('G2-C09','diagnostic',[
 ('flat_space',1,'Manakah yang merupakan bangun datar?','persegi',['bola','kubus'],'Persegi merupakan bidang datar.'),
 ('flat_space',1,'Manakah yang merupakan bangun ruang?','balok',['lingkaran','segitiga'],'Balok menempati ruang.'),
 ('object_shape',1,'Kaleng minuman berbentuk seperti apa?','tabung',['bola','kerucut','kubus'],'Kaleng memiliki bentuk tabung.'),
 ('properties',2,'Bangun ruang mana yang dapat menggelinding ke berbagai arah tanpa sisi datar?','bola',['kubus','balok'],'Bola memiliki permukaan melengkung dan tidak memiliki sisi datar.'),
 ('properties',2,'Berapa sudut pada sebuah persegi panjang?',4,[2,3,5],'Persegi panjang memiliki empat sudut.'),
 ('properties',2,'Manakah yang memiliki lebih banyak sisi lurus: segitiga atau persegi panjang?','persegi panjang',['segitiga','sama banyak'],'Persegi panjang memiliki empat sisi, segitiga tiga sisi.'),
 ('decomposition',3,'Persegi dipotong dari satu sudut ke sudut yang berseberangan. Terbentuk dua bangun apa?','segitiga',['lingkaran','persegi panjang'],'Potongan diagonal membentuk dua segitiga.'),
 ('properties',3,'Apa ciri yang sama pada persegi dan persegi panjang?','keduanya memiliki empat sudut',['keduanya tidak punya sudut','keduanya memiliki tiga sisi'],'Kedua bangun mempunyai empat sudut.')],Hg)
rows('G2-C10','diagnostic',[
 ('direct',1,'Dita memasukkan tas ke lemari lalu menutup pintunya. Di mana tas sekarang?','di dalam lemari',['di atas lemari','di luar lemari'],'Tas dimasukkan ke ruang di dalam lemari.'),
 ('direct',1,'Nina membawa sepatu keluar rumah dan menaruhnya di teras. Di mana sepatu terhadap rumah?','di luar rumah',['di dalam rumah','di atas rumah'],'Sepatu berada di luar rumah.'),
 ('between',2,'Urutan dari kiri ke kanan: apel, pisang, jeruk. Buah apa di tengah?','pisang',['apel','jeruk'],'Pisang berada di antara apel dan jeruk.'),
 ('two_relations',2,'Roti ada di atas piring. Piring ada di atas meja. Benda mana paling atas?','roti',['piring','meja'],'Susunannya dari bawah: meja, piring, roti.'),
 ('order',2,'Tiga anak menghadap papan tulis. Urutan dari depan ke belakang: Rani, Budi, Sita. Siapa paling belakang?','Sita',['Rani','Budi'],'Sita berada di akhir urutan.'),
 ('two_relations',3,'Dari kiri ke kanan: bola, kotak, buku. Benda mana di kanan bola sekaligus di kiri buku?','kotak',['bola','buku'],'Kotak berada di tengah kedua benda.'),
 ('order',3,'Dari bawah ke atas: buku merah, buku biru, buku hijau. Buku mana tepat di bawah buku hijau?','buku biru',['buku merah','buku hijau'],'Buku biru berada tepat sebelum buku hijau.'),
 ('movement',3,'Dari posisi tengah, Raka melangkah satu kali ke kanan lalu satu kali ke kiri. Di mana ia sekarang?','posisi tengah',['sebelah kanan','sebelah kiri'],'Dua langkah berlawanan saling membatalkan.')],Hp)
# Extend practice evidence on gaps. Diagnostic prompts remain disjoint from evaluation.
rows('G2-C06','practice',[
 ('equal_parts',1,'Pita dipotong menjadi 2 bagian sama panjang. Apa nama satu potongan dari pita utuh?','setengah',['seperempat','satu utuh'],'Satu dari dua bagian sama panjang adalah setengah.'),
 ('unequal_parts',2,'Sebuah apel dipotong menjadi empat bagian yang tidak sama besar. Apakah setiap bagian pasti seperempat?','tidak',['ya'],'Seperempat mensyaratkan empat bagian sama besar.'),
 ('compare_parts',2,'Dua kertas sama besar. Mana bagian lebih kecil: setengah atau seperempat?','seperempat',['setengah','sama besar'],'Satu dari empat bagian lebih kecil daripada satu dari dua bagian.'),
 ('whole_reconstruction',3,'Setengah jumlah balon adalah 6. Berapa balon semuanya?',12,[3,6,18],'Dua kelompok masing-masing 6 berjumlah 12.'),
 ('combine_parts',3,'Empat bagian sama besar membentuk satu pizza. Berapa bagian untuk membentuk setengah pizza?',2,[1,3,4],'Setengah dari empat bagian adalah dua bagian.')],Hf)
rows('G2-C10','practice',[
 ('between',1,'Dari kiri ke kanan ada cangkir, mangkuk, dan botol. Mana yang di tengah?','mangkuk',['cangkir','botol'],'Mangkuk ada di antara cangkir dan botol.'),
 ('direct',1,'Kucing masuk ke kardus dan tidur di sana. Di mana kucing sekarang?','di dalam kardus',['di luar kardus','di bawah kardus'],'Kucing berada di dalam kardus.'),
 ('two_relations',2,'Topi ada di atas boneka. Boneka ada di atas kursi. Benda mana paling bawah?','kursi',['topi','boneka'],'Kursi menopang boneka dan topi.'),
 ('order',2,'Dari depan ke belakang: bus, mobil, sepeda. Kendaraan mana tepat di belakang bus?','mobil',['bus','sepeda'],'Mobil menempati urutan kedua.'),
 ('two_relations',2,'Dari kiri ke kanan: pensil, penggaris, penghapus. Mana di kiri penghapus dan kanan pensil?','penggaris',['pensil','penghapus'],'Penggaris berada di antara keduanya.'),
 ('movement',3,'Dina berdiri di kotak tengah. Ia maju satu langkah, lalu maju satu langkah lagi. Ia telah bergerak ke arah mana?','depan',['belakang','kiri'],'Kedua langkah bergerak maju.'),
 ('containment',2,'Bola ada di dalam tas, tas ada di dalam lemari. Apakah bola juga ada di dalam lemari?','ya',['tidak'],'Bola berada di dalam tas yang disimpan di lemari.'),
 ('order',3,'Dari bawah ke atas: balok A, balok B, balok C. Balok mana tepat di atas A?','balok B',['balok A','balok C'],'Balok B berada satu tingkat di atas A.')],Hp)
rows('G5-C13','practice',[
 ('solid_properties',1,'Berapa jumlah sisi datar pada kubus?',6,[4,8,12],'Kubus memiliki enam sisi persegi.'),
 ('solid_properties',1,'Berapa jumlah rusuk balok?',12,[6,8,10],'Balok memiliki 4 rusuk atas, 4 bawah, dan 4 tegak.'),
 ('solid_properties',2,'Apa perbedaan utama kubus dan balok pada panjang rusuk?','semua rusuk kubus sama panjang',['semua balok pasti memiliki rusuk sama panjang','kubus tidak punya rusuk'],'Kubus memiliki 12 rusuk sama panjang; balok tidak harus demikian.'),
 ('solid_properties',2,'Sebuah kotak berbentuk balok. Berapa titik sudutnya?',8,[4,6,12],'Balok memiliki empat titik sudut di atas dan empat di bawah.'),
 ('solid_properties',3,'Sebuah kubus memiliki rusuk 4 cm. Berapa total panjang seluruh rusuknya dalam cm?',48,[16,24,64],'Kubus memiliki 12 rusuk, sehingga 12 × 4 = 48 cm.'),
 ('grid_multistep',2,'Pada petak, kolom A–H dari kiri ke kanan dan baris 1–8 dari atas ke bawah. Dari C3 bergerak dua petak ke kanan lalu satu ke bawah. Di mana posisi akhir?','E4',['D4','E2','C4'],'C3 ke E3, lalu ke E4.'),
 ('grid_multistep',3,'Kolom A–H dari kiri ke kanan, baris 1–8 dari atas ke bawah. Dari F5 bergerak dua petak ke kiri dan tiga petak ke atas. Posisi akhir?','D2',['D8','H2','E2'],'F5 ke D5, lalu ke D2.')],['Gambarkan bentuk atau petak di kertas.','Hitung ciri yang diminta atau pisahkan gerakan horizontal dan vertikal.','Periksa hasil satu per satu.'])
# Targeted conceptual/transfer items for banks dominated by a single format.
rows('G5-C01','practice',[
 ('number_read',1,'Bilangan 900.000 + 8.000 + 60 + 3 ditulis bagaimana?',908063,[980063,908603,900863],'Jumlahkan nilai tempat menjadi 908.063.'),
 ('compare',2,'Mana bilangan yang lebih besar?',605090,[605009,590605,600950],'605.090 lebih besar daripada tiga pilihan lain.'),
 ('order',3,'Urutan dari kecil ke besar yang benar untuk 450.900, 450.090, 405.900 adalah?','405.900; 450.090; 450.900',['450.090; 405.900; 450.900','450.900; 450.090; 405.900'],'Bandingkan nilai tempat dari kiri.')],['Susun nilai tempat.','Bandingkan dari angka paling kiri.','Periksa nol sebagai penanda tempat.'])
rows('G5-C04','practice',[
 ('total_price',1,'Harga 2 buku masing-masing Rp8.000 dan 1 pensil Rp3.500. Berapa total harganya?',19500,[11500,16000,20000],'2 × 8.000 + 3.500 = 19.500.'),
 ('budget',2,'Uang Sari Rp50.000. Ia membeli penggaris Rp12.500 dan buku Rp27.000. Berapa sisa uangnya?',10500,[39500,11500,23000],'50.000 − (12.500 + 27.000) = 10.500.'),
 ('compare_cost',3,'Toko A menjual 3 buku seharga Rp24.000. Toko B menjual 3 buku seharga Rp27.000. Berapa selisih harga satu buku?',1000,[3000,8000,9000],'24.000 ÷ 3 = 8.000; 27.000 ÷ 3 = 9.000; selisih 1.000.')],['Tulis harga setiap barang.','Hitung total atau harga satuan dulu.','Periksa apakah yang ditanya total, sisa, atau selisih.'])
rows('G5-C09','practice',[
 ('equation_add',2,'N + 275 = 600. Berapa N?',325,[275,875,375],'600 − 275 = 325.'),
 ('pattern_add',1,'Pola 18, 25, 32, 39, … . Berapa suku berikutnya?',46,[45,47,50],'Setiap suku bertambah 7.'),
 ('pattern_div',2,'Pola 160, 80, 40, 20, … . Berapa suku berikutnya?',10,[5,15,30],'Setiap suku dibagi 2.')],['Cari perubahan antarsuku atau operasi pada N.','Gunakan operasi kebalikan untuk persamaan.','Coba masukkan hasil ke pola atau persamaan.'])
rows('G5-C10','practice',[
 ('perimeter_polygon',2,'Segitiga memiliki sisi 7 cm, 9 cm, dan 10 cm. Berapa kelilingnya dalam cm?',26,[16,19,63],'7 + 9 + 10 = 26 cm.'),
 ('missing_side',3,'Keliling persegi panjang 34 cm dan panjang 10 cm. Berapa lebarnya dalam cm?',7,[14,17,24],'Setengah keliling 17, dikurangi panjang 10, hasil 7.'),
 ('context_perimeter',2,'Taman persegi bersisi 12 m akan dipagari seluruh tepinya. Berapa meter pagar diperlukan?',48,[24,36,144],'4 × 12 = 48 m.')],['Keliling mengukur batas luar.','Jumlahkan panjang semua sisi atau gunakan hubungan sisi.','Periksa satuan panjang, bukan satuan luas.'])
rows('G5-C12','practice',[
 ('right_angle',1,'Sudut yang besarnya tepat 90° disebut apa?','siku-siku',['lancip','tumpul'],'Sudut 90° adalah siku-siku.'),
 ('time_end',2,'Latihan mulai pukul 09.35 dan berlangsung 50 menit. Pukul berapa latihan selesai?','10.25',['10.15','10.35','10.05'],'25 menit menuju 10.00, ditambah 25 menit menjadi 10.25.')],['Tentukan apakah soal tentang waktu atau sudut.','Untuk waktu, gunakan 60 menit per jam; untuk sudut, bandingkan dengan 90°.','Periksa hasil sesuai konteks.'])
rows('G5-C08','practice',[
 ('hundredths',1,'Ubah 7/100 menjadi desimal.','0,07',['0,7','7,0','0,007'],'Tujuh perseratus ditulis 0,07.'),
 ('reverse_percent',2,'25% sama dengan pecahan paling sederhana apa?','1/4',['1/2','1/5','3/4'],'25/100 disederhanakan menjadi 1/4.'),
 ('compare_representations',3,'Mana yang lebih besar: 0,45 atau 40%?','0,45',['40%','sama besar'],'40% = 0,40, sehingga 0,45 lebih besar.')],['Gunakan perseratus untuk persen.','Ubah ke bentuk yang sama.','Bandingkan nilai tempat atau sederhanakan pecahan.'])
# Additional broad goal checks for simple operations, shapes and data beyond narrow original format.
rows('G2-C02','practice', [('descending',2,'Urutkan 42, 24, 40 dari terbesar ke terkecil.','42, 40, 24',['24, 40, 42','40, 42, 24'],'42 paling besar, lalu 40, lalu 24.'),('descending',3,'Urutkan 79, 97, 77 dari terbesar ke terkecil.','97, 79, 77',['77, 79, 97','79, 97, 77'],'97 lebih besar; 79 lebih besar dari 77.')],['Bandingkan puluhan dahulu.','Jika puluhan sama, bandingkan satuan.','Baca urutan sesuai arah yang diminta.'])
rows('G2-C05','practice', [('equality_concept',1,'Apakah 8 + 2 sama nilainya dengan 6 + 4?','ya',['tidak'],'Keduanya bernilai 10.'),('equality_concept',2,'Kalimat mana yang benar?','9 = 5 + 4',['9 = 5 + 3','9 = 4 + 4'],'5 + 4 = 9.'),('equality_concept',3,'Sisi kiri 7 + 2 dan sisi kanan 6 + 4. Apakah tanda sama dengan cocok?','tidak',['ya'],'7 + 2 = 9, sedangkan 6 + 4 = 10.')],['Hitung nilai sisi kiri.','Hitung nilai sisi kanan.','Tanda sama dengan hanya cocok bila nilainya sama.'])
rows('G2-C09','practice', [('object_shape',1,'Gulungan kertas berbentuk silinder menyerupai bangun ruang apa?','tabung',['balok','bola','kerucut'],'Silinder disebut juga tabung.'),('flat_space',2,'Manakah yang merupakan bangun ruang dan bukan bangun datar?','kubus',['persegi','segitiga','lingkaran'],'Kubus memiliki panjang, lebar, dan tinggi.')],Hg)
rows('G5-C05','practice', [('story_lcm',2,'Lampu A menyala setiap 6 detik, lampu B setiap 8 detik. Keduanya menyala sekarang. Berapa detik sampai menyala bersama lagi?',24,[12,14,48],'KPK 6 dan 8 adalah 24.'),('story_gcd',3,'Ada 18 roti dan 24 susu yang dibagi ke paket identik sebanyak mungkin tanpa sisa. Berapa paket?',6,[3,12,18],'FPB 18 dan 24 adalah 6.')],['Tentukan apakah mencari waktu bersama atau jumlah kelompok terbesar.','Tuliskan kelipatan atau faktor yang sesuai.','Periksa bahwa hasil memenuhi kedua bilangan.'])
rows('G5-C06','practice', [('mixed_compare',2,'Pecahan mana yang lebih besar: 2 1/4 atau 2 1/3?','2 1/3',['2 1/4','sama besar'],'Bagian bulat sama. 1/3 lebih besar dari 1/4.'),('ordering',3,'Urutan dari terkecil ke terbesar yang benar adalah?','1/4, 1/2, 3/4',['3/4, 1/2, 1/4','1/2, 1/4, 3/4'],'Dengan penyebut 4, nilainya 1/4, 2/4, 3/4.')],['Bandingkan bagian bulat.','Samakan penyebut jika perlu.','Bandingkan pembilang setelah penyebut sama.'])
rows('G5-C07','practice', [('story_fraction',2,'Ibu memakai 1/4 kg tepung untuk kue dan 1/2 kg untuk roti. Berapa kg seluruh tepung yang dipakai?','3/4',['2/6','1/4','1'],'1/4 + 2/4 = 3/4 kg.'),('story_fraction',3,'Tali 5/6 meter dipotong 1/3 meter. Berapa meter sisanya?','1/2',['4/3','2/3','1/3'],'5/6 − 2/6 = 3/6 = 1/2.')],['Tentukan apakah bagian digabung atau dikurangi.','Ubah ke penyebut bersama.','Hitung pembilang dan sederhanakan.'])
rows('G5-C11','practice', [('area_square',1,'Lantai persegi mempunyai sisi 9 m. Berapa luasnya dalam m²?',81,[36,18,72],'9 × 9 = 81 m².'),('area_composite',3,'Sebuah bidang tersusun dari dua persegi panjang tanpa tumpang tindih, luasnya 24 cm² dan 15 cm². Berapa luas gabungannya?',39,[9,30,360],'24 + 15 = 39 cm².')],['Bayangkan satuan persegi yang menutupi bidang.','Pilih rumus sesuai bentuk atau jumlahkan bagian.','Periksa satuan persegi.'])
# Separate diagnostic and practice, preserve reserve source ids. No new unsupported visual types.
np=[q for q in new if not q.get('is_diagnostic')]; nd=[q for q in new if q.get('is_diagnostic')]; print('new',len(np),len(nd))
# Map only dependencies with pedagogical necessity. Position and money are core CP applications; review-only C10 positions is core in phase A. Optional path choices are explicit and conservative.
pre={2:{1:[],2:[1],3:[1],4:[3],5:[3,4],6:[],7:[],8:[],9:[],10:[],11:[2]},5:{1:[],2:[1],3:[1],4:[2,3],5:[3],6:[],7:[6],8:[6],9:[2,3],10:[],11:[3],12:[],13:[],14:[2]}}
# Enrichment status: money is integrated within operations, not mandatory separate gate; no optional may be prerequisite to core. All others represent distinct phase-domain topics.
optional={'G5-C04'}
# Per-topic evidence tags from actual operations plus explicitly authored items. Not silently infer story from numeric keys.
maptags={
'G2-C01':{'compose':'place_value','digit':'place_value','place':'place_value','sub':'decomposition'},'G2-C02':{'min':'compare','max':'compare','sort':'ascending','add':'successor'},'G2-C03':{'add':'calculation'},'G2-C04':{'sub':'calculation'},'G2-C05':{'sub':'missing_value'},'G2-C06':{'div':'part_of_group'},'G2-C07':{'pattern':'pattern_repeat'},'G2-C08':{'measure_compare':'measurement'},'G2-C09':{'shape':'shape_properties'},'G2-C10':{'opposite':'inverse'},'G2-C11':{'argmin':'compare','argmax':'compare','sum':'total','difference':'difference'},'G5-C01':{'place':'place_value'},'G5-C02':{'add':'addition','sub':'subtraction'},'G5-C03':{'div':'division','mul':'multiplication'},'G5-C04':{'sub':'change'},'G5-C05':{'gcd':'gcd','lcm':'lcm'},'G5-C06':{'frac_max':'comparison'},'G5-C07':{'frac_add':'addition','frac_sub':'subtraction'},'G5-C08':{'percent':'percent','decimal':'decimal'},'G5-C09':{'div':'equation_mul','pattern_mul':'pattern_mul'},'G5-C10':{'rect_perim':'rectangle','square_perim':'square'},'G5-C11':{'tri_area':'triangle','rect_area':'rectangle'},'G5-C12':{'angle':'angle','duration':'duration'},'G5-C13':{'grid':'grid'},'G5-C14':{'argmin':'compare','argmax':'compare','sum':'total','difference':'difference'}}
def tag(q):
 if q['id'] in evidence_tags:return evidence_tags[q['id']]
 k=q['operation']['kind']; cid=q['competency_id']; t=maptags[cid][k]
 if cid=='G2-C03' or cid=='G2-C04':
  if re.search(r'punya|mendapat|dimakan|diberikan|tersisa|kelereng|apel',q['question'],re.I):t='story'
 if cid=='G2-C08':
  t='weight' if 'Berat' in q['question'] else 'time' if 'Kegiatan' in q['question'] else 'length'
 if cid=='G2-C09':
  code=q['operation']['code'];t='solid_shape' if code in ['ball','dice','cone','box'] else 'composition' if code=='compose_square' else 'flat_shape'
 if cid=='G5-C06' and re.search(r'\d+ \d+/\d+',q['question']):t='mixed_compare'
 return t
# Runtime required_evidence_types may be flexible or enum; full daily engine not in patch. Keep candidate classifications explicitly separate.
req={ 'G2-C01':['place_value','decomposition'],'G2-C02':['compare','ascending','descending'],'G2-C03':['calculation','story'],'G2-C04':['calculation','story'],'G2-C05':['missing_value','equality_concept'],'G2-C06':['part_of_group','equal_parts','unequal_parts','compare_parts'],'G2-C07':['pattern_repeat'],'G2-C08':['length','weight','time'],'G2-C09':['flat_shape','solid_shape','composition'],'G2-C10':['inverse','between','two_relations','order'],'G2-C11':['compare','total','difference'],'G5-C01':['place_value','number_read','compare','order'],'G5-C02':['addition','subtraction'],'G5-C03':['multiplication','division'],'G5-C04':['change','total_price','budget'],'G5-C05':['gcd','lcm','story_lcm','story_gcd'],'G5-C06':['comparison','mixed_compare','ordering'],'G5-C07':['addition','subtraction','story_fraction'],'G5-C08':['percent','decimal','hundredths','reverse_percent'],'G5-C09':['equation_mul','pattern_mul','equation_add','pattern_add','pattern_div'],'G5-C10':['rectangle','square','perimeter_polygon'],'G5-C11':['triangle','rectangle','area_square','area_composite'],'G5-C12':['angle','duration','right_angle'],'G5-C13':['grid','solid_properties','grid_multistep'],'G5-C14':['compare','total','difference']}
objectives={
'G2-C01':'Menjelaskan nilai puluhan dan satuan serta menyusun atau mengurai bilangan sampai 100.', 'G2-C02':'Membandingkan dua bilangan dan mengurutkan beberapa bilangan dalam dua arah.', 'G2-C03':'Menjumlahkan dua bilangan dengan hasil sampai 20 dan menyelesaikan cerita penggabungan.', 'G2-C04':'Mengurangi bilangan sampai 20 dan menyelesaikan cerita sisa atau selisih.', 'G2-C05':'Memahami kesetaraan dua ekspresi dan mencari nilai yang hilang.', 'G2-C06':'Mengenali bagian sama besar, setengah dan seperempat, serta menerapkan pada benda.', 'G2-C07':'Mengenali unit pola dan melanjutkan pola berulang.', 'G2-C08':'Membandingkan panjang, berat, dan durasi dengan satuan sejenis.', 'G2-C09':'Membedakan bangun datar dan ruang, mengenali ciri, serta komposisi sederhana.', 'G2-C10':'Menentukan posisi relatif dari acuan dan arah pandang yang sama.', 'G2-C11':'Membaca, membandingkan, menjumlahkan dan mencari selisih data sederhana.', 'G5-C01':'Menyusun, mengurai, membandingkan dan mengurutkan bilangan sampai 1.000.000.', 'G5-C02':'Menjumlahkan dan mengurangi bilangan besar dengan nilai tempat.', 'G5-C03':'Mengalikan dan membagi bilangan melalui strategi kelompok atau nilai tempat.', 'G5-C04':'Menghitung total, kembalian, sisa anggaran, dan perbandingan harga.', 'G5-C05':'Menentukan KPK dan FPB serta memilih penerapannya dalam konteks.', 'G5-C06':'Membandingkan dan mengurutkan pecahan biasa dan campuran.', 'G5-C07':'Menjumlahkan dan mengurangi pecahan dengan penyebut berbeda dalam konteks.', 'G5-C08':'Menghubungkan pecahan, desimal, dan persen secara dua arah.', 'G5-C09':'Mencari nilai tak diketahui dan meneruskan pola bilangan.', 'G5-C10':'Menentukan keliling bangun melalui panjang seluruh sisi.', 'G5-C11':'Menentukan luas bangun datar dan gabungan sederhana dalam satuan persegi.', 'G5-C12':'Menghitung durasi dan mengenali jenis sudut.', 'G5-C13':'Mengenali ciri kubus dan balok serta menentukan posisi pada petak.', 'G5-C14':'Membaca frekuensi, membandingkan, menjumlahkan dan menginterpretasi data.'}
review={};guided={};matrix=[]; candidate=[]; evidence_map=[]; lessons={}; paths=[]
for c in cs:
 cid=c['id'];g=c['grade'];idx=c['level']; c2=copy.deepcopy(c); prereq=[f'G{g}-C{n:02d}' for n in pre[g][idx]]; p=[q for q in pm+np if q['competency_id']==cid and q['id'] not in excluded]; d=[q for q in dm+nd if q['competency_id']==cid and q['id'] not in excluded]; buckets=collections.defaultdict(list)
 for q in p:buckets[tag(q)].append(q['id'])
 absent=[t for t in req[cid] if not buckets[t]]; print(cid,len(p),len(d),'missing evidence',absent)
 # Candidate evidence groups are preserved from old canonical metadata. For new prompts human equivalence review required.
 eval_ids=[q['id'] for q in p]; required=cid not in optional
 c2.update(prerequisite_ids=prereq,required_for_path=required,curriculum_category='wajib' if required else 'pengayaan',learning_objective=objectives[cid],success_criteria='Minimal 8 benar mandiri dari 10 item berbeda pada minimal dua tanggal lokal; seluruh jenis bukti wajib tercakup; hanya setelah persetujuan integrasi.',mastery_criteria='COMPETENCY_EVIDENCE',review_recommendation='Review konseptual/prosedural setelah 1, 3, 7, 14, 30 hari menurut retensi; bukan aturan Leitner fakta otomatis.',next_competency_ids=[f'G{g}-C{n:02d}' for n,prs in pre[g].items() if idx in prs],evaluation_question_ids=eval_ids,candidate_evaluation_question_ids=eval_ids,evidence_question_ids=dict(buckets),required_evidence_types=req[cid],diagnostic_candidate_count=len(d),activation_gate='pending_human_and_runtime')
 cv.validate(c2);candidate.append(c2)
 for q in p:evidence_map.append({'question_id':q['id'],'competency_id':cid,'grade':g,'evidence_type':tag(q),'equivalence_group_id':(meta|new_meta)[q['id']]['equivalence_group_id'],'eligibility':'CANDIDATE_ONLY','requires_fresh_independent_attempt':True})
 lesson=next(x for x in get(ext,f'data/grade_{g}/lessons.json') if x['competency_id']==cid)
 lessons[cid]={'name':lesson['title'],'explanation':lesson['concept_explanation'],'example':lesson['example'],'strategy':lesson['strategy']}
 # Guided support tailored to competence. Existing lesson content reused unchanged.
 guided[cid]={'lesson_id':lesson['lesson_id'],'learning_objective':objectives[cid],'guided_example':lesson['example'],'concrete_action':lesson['strategy'],'guided_practice_candidate_id':p[0]['id'],'feedback':'Gunakan penjelasan soal. Minta anak menjelaskan langkahnya sebelum memilih jawaban.','remedial_activity':lesson['strategy'],'evidence_exclusion':'Guided practice tidak dihitung sebagai ketuntasan mandiri.'}
 kind='concept' if c['domain_id'] in ('geometri','bilangan','aljabar') else 'procedure' if c['domain_id']=='operasi_dasar' else 'application'
 review[cid]={'type':kind,'error_concept':lesson['concept_explanation'],'error_procedure':lesson['strategy'],'error_calculation':'Ulangi langkah dengan bilangan lebih kecil; cek hasil dengan operasi kebalikan jika sesuai.','error_reading':'Minta anak menyebutkan informasi yang diketahui dan yang ditanyakan.','assistance':'Gunakan petunjuk bertahap lalu item berbeda tanpa bantuan.','review_intervals_days':[1,3,7,14,30],'on_error':'Kembali ke contoh konkret dan tinjau pada hari berikutnya; evaluasi ulang dengan ID kelompok berbeda.','evaluation':'8/10 mandiri, 2 tanggal, cakupan jenis bukti; tidak menghapus histori.','fact_leitner':'not_applicable_no_target_fact_ids'}
 blockers=['Daily Engine, daily-metadata.json dan format gradeRules belum tersedia dalam patch','Persetujuan pedagogis dan klasifikasi bukti formal belum diberikan','Runtime penuh belum diuji']
 if absent:blockers.append('Jenis bukti belum tersedia: '+', '.join(absent))
 if len(p)<10 or len(d)<5:blockers.append('Jumlah soal belum mencukupi')
 if cid=='G5-C13':blockers.append('Komposisi/dekomposisi dan jaring-jaring bangun ruang memerlukan desain visual dan pengujian renderer bila ditambahkan.')
 if cid in ('G2-C11','G5-C14'):blockers.append('Interpretasi diagram/piktogram/tabel autentik perlu renderer; bank sekarang berbasis teks.')
 matrix.append({'competency_id':cid,'name':c['name'],'grade':g,'required_for_path_candidate':required,'prerequisite_readiness':'CONDITIONAL','learning_material_readiness':'CONDITIONAL','guided_example_readiness':'CONDITIONAL','practice_question_count':len(p),'diagnostic_question_count':len(d),'eligible_evaluation_question_count':0,'candidate_evaluation_question_count':len(p),'evaluation_metadata_readiness':'CONDITIONAL' if not absent else 'BLOCKED','remedial_readiness':'CONDITIONAL','visual_dependency_readiness':'CONDITIONAL','daily_quest_readiness':'BLOCKED','formal_mastery_readiness':'BLOCKED','blockers':blockers,'final_status':'BLOCKED'})
# All candidate dependencies form DAG with required prereqs only; test reachability by iterative order.
for g in [2,5]:
 todo={c['id']:c for c in candidate if c['grade']==g and c['required_for_path']};done=[]
 while todo:
  available=[id for id,c in todo.items() if set(c['prerequisite_ids'])<=set(done)];assert available, todo
  for id in available:done.append(id);todo.pop(id)
 paths.append({'grade':g,'required_order_candidate':done,'optional_ids':[c['id'] for c in candidate if c['grade']==g and not c['required_for_path']]})
allq=pm+dm+new; allids=[q['id'] for q in allq];assert len(set(allids))==len(allids); assert not set(allids)&{q['id'] for q in get(base,'RUNTIME/learning-bank.json')['practice']+get(base,'RUNTIME/learning-bank.json')['diagnostic']};assert not set(q['id'] for q in np)&set(q['id'] for q in nd)
# Existing canonical groups and new candidate semantic prompts are disjoint by exact signature; audit structural only.
assert len({q['question'] for q in new})==len(new);assert not {q['question'] for q in new}&{q['question'] for q in pm+dm+reserves}
for c in candidate:assert all(i in {q['id'] for q in pm+np} for i in c['evaluation_question_ids'])
# Actual TS interface only: no direct daily-metadata drop-in or source patch.
def app(q,mode):
 return {k:q[k] for k in ['id','grade','competency_id','difficulty','question','options','accepted_answers','hints','explanation','visual','curriculum_category']}|{'mode':mode,'optional':False,'sourceId':q['id'],'hint3Reveal':'uncertain'}
write('DATA/diagnostic_supplement.json',nd);write('DATA/evaluation_supplement.json',np);write('DATA/question_metadata_supplement.json',list(new_meta.values()));write('DATA/competency_metadata_candidate.json',candidate);write('DATA/prerequisite_mapping.json',paths);write('DATA/evaluation_metadata_candidate.json',evidence_map);write('DATA/remedial_policy_candidate.json',review);write('DATA/guided_learning_supplement.json',guided);write('DATA/daily_metadata_known_fields_candidate.json',{'competencies':candidate,'lessons':lessons,'note':'Subset known from gradeReadiness.ts and lessonRegistry.ts, NOT a drop-in replacement. gradeRules intentionally absent pending complete runtime contract.'})
write('DATA/daily_session_design_candidate.json',{'status':'DESIGN_ONLY_NOT_RUNTIME_SCHEMA','grade_policies':{'2':{'target_minutes':10,'daily_item_cap':12,'quick_training_cap':12,'max_new_concepts':2},'5':{'target_minutes':20,'daily_item_cap':25,'quick_training_cap':20,'max_new_concepts':1}},'session_sequence':['guided_learning_non_evidence','core_practice','reinforcement_or_due_review','independent_evaluation_if_eligible','session_completion'],'completion':'Sesi harian selesai sesuai kontrak engine; bukan mastery otomatis. Jangan menambah timer wajib.','remedial':'Prioritaskan kesalahan konsep/strategi, lanjutkan item baru. Tidak ada penalti HP atau XP.','note':'Nama tahap ini bersifat desain, bukan enum runtime; gradeRules yang sebenarnya harus diperiksa.'})
write('DATA/grade_registry_proposed_changes.json',{'2':{'practiceCap':12,'practiceMinutes':10,'diagnosticCap':12,'diagnosticMinutes':10,'formalApproved':False},'5':{'practiceCap':25,'practiceMinutes':20,'diagnosticCap':20,'diagnosticMinutes':15,'formalApproved':False},'note':'Proposal only; changes practice cap for grade 2 from 10 to 12 and grade 5 from 12 to 25, target grade 5 from 15 to 20. Do not alter Quick Training caps.'})
write('DATA/runtime_question_append_candidate.json',{'learning-extension.json':{'questions':[app(q,'practice') for q in np]},'extension-diagnostics.json':{'questions':[app(q,'diagnostic') for q in nd]},'note':'Append only after checking current app IDs and source version. Do not overwrite complete files.'})
write('DATA/visual_specifications.json',{'status':'design_only_not_runtime_visual_enum','existing_visuals':['object_count','two_groups','group_array','number_line','area_model'],'proposals':[{'competencies':['G2-C06','G5-C06','G5-C07','G5-C08'],'spec':'fraction_bar equal cells, numerator/denominator, same whole width; no answer highlighted'},{'competencies':['G2-C09','G5-C13'],'spec':'SVG flat polygon or orthographic solid and net; labelled vertices only if asked'},{'competencies':['G2-C10','G5-C13'],'spec':'grid with orientation labels, explicit row and column direction, no destination highlighted'},{'competencies':['G2-C08','G5-C12'],'spec':'ruler or clock/schematic angle with accessible labels; angle drawn to scale'},{'competencies':['G2-C11','G5-C14'],'spec':'table, pictogram with legend, bar chart with uniform scale and no answer highlighted'}],'quarantine_policy':'No unsupported visual enum is included in runtime append. Existing text-only items do not count as proof of diagram interpretation.'})
write('VALIDATION/academic_readiness_matrix.json',matrix)
with (root/'VALIDATION/academic_readiness_matrix.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(matrix[0]));w.writeheader();w.writerows(matrix)
write('VALIDATION/old_item_operation_audit.json',old_audit)
write('VALIDATION/schema_validation_report.json',{'source_zip_integrity':'PASS','old_operation_keys_checked':len(old_audit),'old_issues':sorted(excluded),'new_exchange_questions_schema_valid':len(new),'competency_exchange_schema_valid':len(candidate),'ids_unique':True,'old_ids_preserved':True,'dag_check':'PASS','runtime_schema_full':'NOT_RUN','new_manual_semantic_review':'author checked; independent review pending','source_files_missing':['src/daily-metadata.json','src/dailyContent.ts','src/dailyEngine.ts','src/dailyStore.ts','src/competencyMap.ts','src/competency-map.json','src/learning-bank.json','src/learning-extension.json','src/extension-diagnostics.json','src/contentCompatibility.ts','src/practiceVariants.ts']})
write('VALIDATION/duplicate_audit.json',{'new_prompt_exact_duplicates':0,'old_runtime_ids_preserved':len(oldids),'reserved_excluded':len(reserves),'reserved_reason':'already diagnostic source; no reuse as evaluation','existing_diagnostic_practice_group_overlap':len({meta[q['id']]['equivalence_group_id'] for q in pm}&{meta[q['id']]['equivalence_group_id'] for q in dm}),'semantic_equivalence_review':'PENDING independent review; legacy canonical groups preserved'})
# A limited independent reference simulation is explicitly not the actual daily engine.
def mastered(events,required,grade,profile='p'):
 # Reference safety model: latest attempt per semantic group, fresh approved evaluation only.
 eligible=[e for e in events if e['grade']==grade and e['profile']==profile and e['mode']=='evaluation' and e['value'] is not None and e.get('approved',False)]
 unique={}
 for e in eligible:
  unique.pop(e['group'],None);unique[e['group']]=e
 last=list(unique.values())[-10:]; good=[e for e in last if e['correct'] and e.get('hint',0)==0 and not e.get('revealed')]
 return len(last)>=10 and len(good)>=8 and len({e['date'] for e in good})>=2 and set(required)<={e['type'] for e in good}
sc=[];screen_tests=[]
for grade in [2,5]:
 ev=[{'grade':grade,'profile':'p','mode':'evaluation','value':i,'hint':0,'revealed':False,'approved':True,'group':str(i),'correct':True,'date':'2026-12-'+('08' if i<5 else '09'),'type':'a' if i%2==0 else 'b'} for i in range(10)]
 for name,es,expected in [('all_correct',ev,True),('all_wrong',[dict(e,correct=False) for e in ev],False),('mixed_8_correct',[dict(e,correct=i<8) for i,e in enumerate(ev)],True),('assisted',[dict(e,hint=1) for e in ev],False),('assisted_last_three',[dict(e,hint=1 if i>=7 else 0) for i,e in enumerate(ev)],False),('skip',[dict(e,value=None) for e in ev],False),('too_few',ev[:9],False),('same_date',[dict(e,date='2026-12-09') for e in ev],False),('duplicate_group',[dict(e,group='same') for e in ev],False),('cross_grade',[dict(e,grade=5 if grade==2 else 2) for e in ev],False),('cross_profile',[dict(e,profile='sibling') for e in ev],False),('historical_practice',[dict(e,mode='practice') for e in ev],False),('revealed',[dict(e,revealed=True) for e in ev],False),('unapproved',[dict(e,approved=False) for e in ev],False),('missing_evidence',[dict(e,type='a') for e in ev],False)]:
  actual=mastered(es,['a','b'],grade);assert actual==expected;sc.append({'grade':grade,'scenario':name,'expected':expected,'actual':actual,'status':'PASS_REFERENCE_ONLY'})
 # Reproduce the visible quick-v2 selection logic against the candidate bank, not the absent actual runtime JSON.
 cap={2:12,5:20}[grade];order=[c['id'] for c in cs if c['grade']==grade];pool=[q for q in dm+nd if q['grade']==grade and q['id'] not in excluded]
 for pattern in ['correct','wrong','mixed','assisted','skip']:
  used=set();sources=set();idx=0;desired=2;topic_events=[];total=0;results={}
  while idx<len(order) and total<cap:
   cid=order[idx]; options=sorted([q for q in pool if q['competency_id']==cid and q['id'] not in used and q.get('source_question_id',q['id']) not in sources],key=lambda q:(abs(q['difficulty']-desired),q['difficulty'],q['id']))
   assert options, (grade,cid,pattern)
   q=options[0];used.add(q['id']);sources.add(q.get('source_question_id',q['id']));total+=1
   o='C' if pattern=='correct' or pattern=='mixed' and total%2 else 'H' if pattern=='assisted' else 'W'
   topic_events.append((o,pattern!='skip',q['options'] is None));desired=min(3,max(1,desired+(1 if o=='C' else -1)))
   remaining=len(order)-idx-1;available=len(options)>1
   stop=(total+remaining>=cap or not available or len(topic_events)>=4 or all(t[0]=='C' and t[1] for t in topic_events) and len(topic_events)>=(2 if any(t[2] for t in topic_events) else 3) or len(topic_events)>=2 and all(t[0]=='W' and t[1] for t in topic_events))
   if stop:
    results[cid]='screened';idx+=1;desired=2;topic_events=[]
  assert total<=cap and len(used)==total and len(sources)==total
  screen_tests.append({'grade':grade,'pattern':pattern,'answers':total,'cap':cap,'unique_source_count':len(sources),'completed_topics':len(results),'status':'PASS_REFERENCE_ONLY','not_mastery':True})
write('VALIDATION/simulation_report.json',{'reference_checks':sc,'quick_training_reference_checks':screen_tests,'runtime_tests':'NOT_RUN','not_tested':['actual Daily Quest','remedial completion and repeated remedial','actual mastery retention','resume session','stage/boss progression','migration and backup','Playwright cross-grade']})
write('VALIDATION/pedagogical_validation_report.json',{'reference':'Kepka BSKAP 046/H/KR/2025 CP Matematika Fase A dan C; CP is phase-level, not grade-specific syllabus. See SOURCES.md.','status':'CONDITIONAL','old_bank_audit_scope':'Operation key, option validity, topic and operation coverage; not full human item-by-item certification.','new_items':'Manually authored and author-reviewed, not independent educator approval.','known_coverage_limits':{m['competency_id']:m['blockers'] for m in matrix if len(m['blockers'])>3},'required_evidence_types':'candidate tags; not approved runtime enum','policy':'No lowering standards; no automatic mastery from XP, practice, or diagnostic.'})
write('VALIDATION/unresolved_blockers.json',{'production':'BLOCKED','count_competencies':25,'blocking':['Full source and daily metadata/engine missing','No proof of exact gradeRules and evidence tag contract','Need independent pedagogical validation, equivalence review, and exact runtime QA','Need guided lesson priority fix: lessonRegistry returns extension first with guided:false','Need update CP09.3 parity test expectation only after legitimate approval','Need full app bank/variant inventory to validate 4517 total; source patch does not contain bank','Need distinguish old optional practice events from fresh approved evaluation evidence','No unsupported visual dependency activation']})
write('INTEGRATION/SOURCES.md','# Acuan\n- Baseline Master v1.1.4 dan Extension v1.2.0 (ZIP sumber).\n- CP09.3 patch v0.9.3-alpha, khususnya gradeReadiness.ts, grades.ts, lessonRegistry.ts, learningEngine.ts, ChildDashboard.tsx dan parity-domain-check.cjs.\n- Keputusan Kepala BSKAP 046/H/KR/2025, CP Matematika fase A/C: https://bpmpbabel.kemendikdasmen.go.id/PPID/wp-content/uploads/2025/07/KepKaBSKAP-046_2025-ttg-CP.pdf (teks web tersedia; screenshot PDF terblokir).\n- Pengumuman perubahan 2026: https://www.kemendikdasmen.go.id/download/file/1933 (mata pelajaran lain tetap mengacu 046/2025).\n- CP adalah capaian akhir fase, bukan pembagian materi kelas tunggal. Pemetaan ini belum ditinjau guru.\n')
write('INTEGRATION/HANDOVER.md','# Handover CP09.3 Academic Parity\n\nBaseline WAJIB: app v0.9.3-alpha, Master 1.1.4 + Extension 1.2.0. Abaikan Master Grade Parity v1.3.0 lama. Supplement ini bukan master pengganti.\n\n## Root cause aktual\n- grade-registry.json: formalApproved false untuk 2/5. Jangan flip flag tanpa persetujuan.\n- gradeReadiness.ts: formalMastery memerlukan formalApproved, diagnostic, learningCenter, adventureMap, gradeRules[grade], dan semua ID (termasuk optional) punya >=10 evaluation_question_ids. Daily Quest mengikuti formalMastery.\n- CP09.3 map/world preview tidak tergantung diagnostic completion; practice adventure memerlukan sesi diagnostic kompatibel profile/grade/version.\n- learningEngine.ts: coreOrder memakai required_for_path dan prerequisite_ids; setiap prasyarat core harus core, DAG; quick-v2 dibatasi 12/20. pickPractice mengabaikan optional jika kompetensi inti.\n- lessonRegistry.ts: extension didahulukan dan guided:false. Perlu pastikan guided daily lesson diambil tanpa mengganti lesson_id.\n- dailyContent, dailyEngine, dailyStore, competencyMap dan file JSON lengkap tidak ikut patch.\n\n## Langkah integrasi\n1. Ambil git archive HEAD lengkap dan validasi schema aktual daily metadata serta gradeRules; audit seluruh bank termasuk generated variants.\n2. Append hanya ID baru pada runtime_question_append_candidate.json setelah cek collision dan penerimaan renderer. Pertahankan version compatibility; jangan ganti bank.version sembarang.\n3. Tinjau mapping prerequisite dan jenis evidence, perbaiki cakupan kurang, validasi guru. Gabungkan field candidate per ID, bukan replace seluruh registry. Selaraskan optional flag untuk soal inti setelah approval; jangan ubah historis.\n4. Map daily lessons dan gradeRules ke kontrak aktual, pastikan guided vs assessment terpisah. Jangan mengimpor daily_metadata_known_fields_candidate.json sebagai daily-metadata utuh.\n5. Sediakan evidence boundary: hanya peristiwa evaluation yang memenuhi kontrak setelah activation; jangan hitung XP, diagnostic, Training Ground, atau latihan lama otomatis. Jika dailyEngine belum punya pembeda, tetap blokir.\n6. Jalankan seluruh quality gate baseline + skenario baru di MC, device acceptance, migrasi profil/sesi, backup lintas kelas, no false mastery, dan approval eksplisit sebelum formalApproved true.\n\nTidak ada perubahan source, data pengguna, atau deployment.\n')
write('INTEGRATION/COMPATIBILITY.md','# Batas kompatibilitas\n\nJSON exchange menggunakan schema v1.2.0. App append mengikuti interface Question yang terlihat di learningEngine.ts, mode practice/diagnostic, visual null. Daily metadata hanya subset field yang terlihat pada source. Kontrak penuh tidak diketahui; tidak ada klaim kompatibilitas runtime.\n\nPreservasi: ID, baseline source, extension existing, XP, HP, level, database, backup, profil dan progress tidak diubah. 171 reserved tetap terpisah. Jangan bump policy/content version tanpa audit kompatibilitas sesi.\n')
write('INTEGRATION/INTEGRATION_GUIDE.md',(root/'INTEGRATION/HANDOVER.md').read_text())
write('INTEGRATION/MIGRATION_NOTES.md','# Migrasi\nAppend only; tidak ada rename ID. Jangan mengubah atau menghapus ID lama. Grade 5 C04 diusulkan pengayaan jalur (bukan penghapusan materi). Prasyarat core tidak melibatkan C04. Semua perubahan masih kandidat. Pastikan filter optional sesuai kategori kompetensi dan daily resolver tetap menilai metadata kompetensi optional jika dipersyaratkan.\n')
write('INTEGRATION/CHANGELOG.md',f'# v1.3.0 Academic Supplement — staging\n- Audit 25 kompetensi dan {len(pm)+len(dm)} soal aktif extension.\n- {len(nd)} diagnostik baru, {len(np)} latihan kandidat baru.\n- 25 pemetaan metadata kandidat, lesson reuse, review & remedial.\n- Tidak mengimpor Grade Parity Master v1.3.0 sebelumnya.\n- Formal approval tetap false.\n')
write('README.md',f'# KaliKita Academic Parity Supplement v1.3.0\n\n**STAGING — NOT PRODUCTION READY.** Baseline tetap Master 1.1.4 + Extension 1.2.0, app CP09.3. Tidak memakai Master Grade Parity 1.3.0 terdahulu.\n\nAudit: 25 kompetensi, 462 item aktif, 171 cadangan diagnostik. Tambahan: {len(nd)} diagnostik dan {len(np)} latihan kandidat. 25 metadata kompetensi, prerequisite DAG, kandidat bukti dan review. Semua formal mastery tetap diblokir karena full daily engine/contract tidak disertakan dan review belum selesai.\n\nMulai dari INTEGRATION/HANDOVER.md, VALIDATION/academic_readiness_matrix.csv dan VALIDATION/unresolved_blockers.json.\n')
write('manifest.json',{'version':'1.3.0','type':'academic_supplement','status':'STAGING_BLOCKED_FOR_PRODUCTION','baseline':{'app':'0.9.3-alpha','master':'1.1.4','extension':'1.2.0'},'grade_scope':[2,5],'old_active_questions':462,'new_diagnostic':len(nd),'new_practice':len(np),'competencies':25,'formal_approved':False,'source_sha256':{path.name:hashlib.sha256(path.read_bytes()).hexdigest() for path in [P/'KaliKita_Patch_v0.9.3-alpha_Grand(1).zip',P/'KaliKita_Learning_Content_Master_v1.1.4.zip',P/'KaliKita_Learning_Center_Grade_2_5_Extension_v1.2.0.zip']}})
# Reproducible audit generator included separately in validation, no application code change.
import shutil
shutil.copy2(__file__,root/'VALIDATION/build_supplement.py')
files=sorted(p for p in root.rglob('*') if p.is_file() and p.name!='SHA256SUMS.txt');write('SHA256SUMS.txt',''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(root)}\n' for p in files));out=P/(root.name+'.zip')
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(root.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(root))
with zipfile.ZipFile(out) as z:assert z.testzip() is None;print('ZIP',out,len(z.namelist()),out.stat().st_size)
print('SHA',hashlib.sha256(out.read_bytes()).hexdigest());(P/(out.name+'.sha256')).write_text(hashlib.sha256(out.read_bytes()).hexdigest()+'  '+out.name+'\n')
