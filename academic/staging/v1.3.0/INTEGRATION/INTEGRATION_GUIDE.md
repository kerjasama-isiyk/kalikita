# Handover CP09.3 Academic Parity

Baseline WAJIB: app v0.9.3-alpha, Master 1.1.4 + Extension 1.2.0. Abaikan Master Grade Parity v1.3.0 lama. Supplement ini bukan master pengganti.

## Root cause aktual
- grade-registry.json: formalApproved false untuk 2/5. Jangan flip flag tanpa persetujuan.
- gradeReadiness.ts: formalMastery memerlukan formalApproved, diagnostic, learningCenter, adventureMap, gradeRules[grade], dan semua ID (termasuk optional) punya >=10 evaluation_question_ids. Daily Quest mengikuti formalMastery.
- CP09.3 map/world preview tidak tergantung diagnostic completion; practice adventure memerlukan sesi diagnostic kompatibel profile/grade/version.
- learningEngine.ts: coreOrder memakai required_for_path dan prerequisite_ids; setiap prasyarat core harus core, DAG; quick-v2 dibatasi 12/20. pickPractice mengabaikan optional jika kompetensi inti.
- lessonRegistry.ts: extension didahulukan dan guided:false. Perlu pastikan guided daily lesson diambil tanpa mengganti lesson_id.
- dailyContent, dailyEngine, dailyStore, competencyMap dan file JSON lengkap tidak ikut patch.

## Langkah integrasi
1. Ambil git archive HEAD lengkap dan validasi schema aktual daily metadata serta gradeRules; audit seluruh bank termasuk generated variants.
2. Append hanya ID baru pada runtime_question_append_candidate.json setelah cek collision dan penerimaan renderer. Pertahankan version compatibility; jangan ganti bank.version sembarang.
3. Tinjau mapping prerequisite dan jenis evidence, perbaiki cakupan kurang, validasi guru. Gabungkan field candidate per ID, bukan replace seluruh registry. Selaraskan optional flag untuk soal inti setelah approval; jangan ubah historis.
4. Map daily lessons dan gradeRules ke kontrak aktual, pastikan guided vs assessment terpisah. Jangan mengimpor daily_metadata_known_fields_candidate.json sebagai daily-metadata utuh.
5. Sediakan evidence boundary: hanya peristiwa evaluation yang memenuhi kontrak setelah activation; jangan hitung XP, diagnostic, Training Ground, atau latihan lama otomatis. Jika dailyEngine belum punya pembeda, tetap blokir.
6. Jalankan seluruh quality gate baseline + skenario baru di MC, device acceptance, migrasi profil/sesi, backup lintas kelas, no false mastery, dan approval eksplisit sebelum formalApproved true.

Tidak ada perubahan source, data pengguna, atau deployment.
