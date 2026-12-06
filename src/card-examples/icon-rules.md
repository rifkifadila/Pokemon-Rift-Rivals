# Aturan ikon kartu

Berlaku pada semua kartu dan tampilan permainan yang dibuat selanjutnya. Palet bersumber dari palette.json dan simbol dari icons.py. Gambar ikon dirender tanpa font emoji, sehingga bentuk konsisten antargawai.

## Tipe atau elemen
Tipe dan elemen adalah informasi yang sama, bukan dua kategori berbeda. Gunakan 18 tipe pada CSV. Ikon dibuat mendekati bahasa visual Pokémon, bukan salinan aset resmi. Rujukan: https://ph.portal-pokemon.com/game/type-chart/ dan https://bulbapedia.bulbagarden.net/wiki/Type .

Normal: lingkaran; Fire: api; Water: tetes air; Electric: petir; Grass: daun; Ice: kristal salju; Fighting: kepalan; Poison: tengkorak; Ground: lapisan tanah; Flying: sayap; Psychic: spiral; Bug: serangga; Rock: batu bersudut; Ghost: hantu; Dragon: kepala naga; Dark: bulan sabit; Steel: mur logam; Fairy: kilau peri.

Setiap tipe selalu memakai bentuk dan warna yang sama, tidak mengikuti warna ilustrasi. Tipe pertama di kiri, tipe kedua di kanan; tipe kedua kosong tidak memiliki ikon tambahan. Jangan menggabungkan kedua simbol. Ikon gelap pada chip tipe terang, disertai nama tipe.

## Kategori
Legendary memakai mahkota emas, simbol khusus proyek, bukan lambang Legendary resmi. Sesuai keputusan pengguna, Mythical, Ultra Beast, dan Paradox memakai label gabungan ini. Jangan memberi ikon kategori pada Pokemon yang Legendary=False. Kategori bukan tipe, status evolusi, biaya energi, atau penentu kekuatan.

## Statistik
HP: jantung merah muda; ATK: pedang jingga; DEF: perisai biru; SP. ATK: ledakan energi ungu; SP. DEF: perisai dengan kilau energi toska; SPEED: jejak gerak kuning. Simbol statistik adalah rancangan proyek. Angka selalu tampil. TOTAL adalah jumlah enam statistik, bukan statistik ketujuh; GENERASI cukup teks. Urutan tetap: HP, ATK, DEF / SP. ATK, SP. DEF, SPEED.

## Ukuran dan keterbacaan
Sumber ikon menggunakan koordinat 64 unit, raster PNG transparan 128px. Target tampilan permainan: ikon minimal 20px, tipe 24px; area tap yang kelak interaktif minimal 44px. Sediakan ruang kosong di sekeliling ikon. Simbol tidak boleh menggantikan label pada detail kartu; pada kartu kecil tampilkan ringkasan dan sediakan detail yang bisa dibuka. Gunakan warna, bentuk, label, dan posisi bersama. Jangan menyiratkan kerusakan atau kekuatan lewat warna ikon. Contoh sekarang adalah gambar statis; ukuran aktual pada ponsel belum diuji.
