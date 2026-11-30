# Roadmap Pengelolaan Prospek ADAS Interior

## Kondisi sekarang

Website ADAS Interior diterbitkan sebagai file statis HTML/CSS/JavaScript melalui GitHub Pages. Formulir booking, konsultasi, permintaan furniture, dan kemitraan melakukan validasi di browser lalu menyusun draf WhatsApp; situs tidak mengirim otomatis, menyimpan lead di server, atau mencatat komunikasi. Draft RAB dan nomor dokumen tersimpan secara lokal pada browser yang membuatnya.

Karena itu, situs saat ini tidak dapat menyediakan akses bersama kepada admin, sinkronisasi antarperangkat, riwayat perubahan status, atau pengingat survey. Penyimpanan browser tidak cocok sebagai CRM operasional tim.

## Rancangan sebelum implementasi

1. Tetapkan pemilik data dan petugas yang boleh membaca/mengubah lead, termasuk aturan pemindahan akses saat pergantian admin.
2. Definisikan sumber data dan izin pelanggan: formulir mana yang disimpan, tujuan penggunaan, periode retensi, prosedur koreksi/penghapusan, serta data sensitif yang tidak boleh dikumpulkan.
3. Sediakan API terautentikasi dan database bersama di layanan yang disetujui pemilik. Jangan menyimpan kredensial rahasia di JavaScript publik.
4. Bentuk entitas lead dengan nama, kontak, kebutuhan, lokasi, tanggal masuk, persetujuan/konteks kontak, status, jadwal survey, penawaran, dan ringkasan komunikasi; batasi akses dan catat audit perubahan.
5. Terapkan alur `New Lead → Contacted → Survey Scheduled → Quotation Sent → Negotiation → Won/Lost`, validasi di server, pencegahan spam, backup, pemulihan, serta ekspor untuk pemilik.
6. Uji izin akses, retensi/penghapusan, backup/restore, validasi, dan alur admin sebelum menyambungkan website.

## Keputusan yang masih diperlukan

- Konfirmasi siapa admin CRM dan peran/izin masing-masing.
- Persetujuan kebijakan penyimpanan dan retensi kontak pelanggan.
- Pilihan hosting/backend serta batas biaya dan pemeliharaan.
- Apakah WhatsApp tetap menjadi kanal komunikasi manual atau perlu integrasi resmi setelah biaya dan persyaratannya ditinjau.

Belum ada provider berbayar yang dipilih atau diaktifkan. Tahap ini hanya analisis arsitektur; jangan mengimplementasikan database atau mengirim data pelanggan sebelum keputusan tersebut disetujui.
