Rift Rivals — sumber game web

Ekstrak seluruh ZIP. Buka play/game.html untuk versi siap dimainkan. Untuk pengujian lewat localhost jalankan python -m http.server 8000 dari folder hasil ekstraksi dan buka http://localhost:8000/play/game.html.

Kode permainan ada di src/. Aturan duel: arena.js dan defense-timing.js. Animasi: cinema.js, duel-cinematography.js dan element-casts.js. Kartu ada di src/card-set/.

Untuk merakit ulang HTML sumber: gunakan Python 3 dan python -m pip install Pillow==12.1.1 lalu python src/build_game.py dari folder utama. Hasil ada di src/game.html. play/game.html adalah salinan build akhir dengan font dan integrasi pemutar yang sudah disematkan.
