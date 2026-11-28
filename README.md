# Ruang Belajar — Portal Belajar AI Creator Labs

Landing page portal publik untuk materi belajar AI dari AI Creator Labs.
Situs statis murni (HTML, CSS, JavaScript) tanpa proses build, jadi ringan dan bisa di-deploy di mana saja.

## Struktur folder

```
ai-creator-labs-portal/
├── index.html          Halaman utama (judul, navigasi, pintasan, kolom chat pencarian)
├── resources.html      Daftar kelas per kategori (kartu)
├── resource.html       Detail satu kelas      → resource.html?id=<id-kelas>
├── knowledges.html     Pustaka video (grid thumbnail)
├── video.html          Detail satu video      → video.html?id=<id-video>
├── articles.html       Daftar topik/tag
├── tag.html            Artikel dalam satu tag → tag.html?t=<id-tag>
├── article.html        Halaman baca artikel   → article.html?id=<id-artikel>
├── 404.html            Halaman tidak ditemukan
└── assets/
    ├── css/style.css   Seluruh gaya visual
    ├── js/data.js      SEMUA KONTEN (kelas, video, artikel, tag, tombol pintasan)
    ├── js/app.js       Logika halaman, pencarian, partikel
    └── img/            Logo AI Creator Labs
```

## Mengubah konten

Semua konten ada di **`assets/js/data.js`**. Ubah, tambah, atau hapus item di sana; halaman akan mengikuti otomatis.

- Kelas baru → tambahkan ke `resources` (isi `cat` dengan salah satu id di `categories`).
- Video baru → tambahkan ke `videos` (isi `course` dengan id kelas).
- Artikel baru → tambahkan ke `articles` (isi `tags` dengan id dari `tags`; tag pertama adalah topik utamanya).
  `essential: 1/2/3` menandai tiga artikel “dibaca duluan” di topik utamanya.
- Tombol pintasan di halaman utama → ubah `shortcuts` (`query` untuk mencari, `href` untuk membuka halaman).

Judul kelas, kategori, dan mentor berasal dari materi komunitas. Deskripsi, jumlah materi, durasi, video, dan artikel adalah **contoh** yang perlu diganti dengan data asli.

## Mencoba di komputer

Buka `index.html` langsung di browser (klik dua kali), atau jalankan server lokal dari folder ini:

```powershell
npx serve .
```

## Deploy ke Vercel (lewat GitHub)

### 1. Simpan project ke GitHub

**Cara A — tanpa terminal (paling mudah):**

1. Buka https://github.com/new, beri nama repository misalnya `ruang-belajar`, pilih **Public**, lalu klik **Create repository**.
2. Di halaman repository yang baru, klik **uploading an existing file**.
3. Seret **isi** folder `ai-creator-labs-portal` (bukan foldernya) ke halaman itu: semua file `.html`, `README.md`, dan folder `assets`.
4. Klik **Commit changes**.

**Cara B — dengan Git di terminal** (jalankan di dalam folder `ai-creator-labs-portal`):

```powershell
git config --global user.name "Nama Kamu"
git config --global user.email "email-github-kamu@contoh.com"
git init
git add .
git commit -m "Portal Ruang Belajar AI Creator Labs"
git branch -M main
git remote add origin https://github.com/USERNAME/ruang-belajar.git
git push -u origin main
```

Ganti `USERNAME` dengan username GitHub kamu dan buat repository kosongnya dulu di https://github.com/new.

### 2. Import ke Vercel

1. Buka https://vercel.com/new.
2. Di bagian **Import Git Repository**, pilih repository `ruang-belajar`, klik **Import**.
3. Pengaturan:
   - **Framework Preset:** `Other`
   - **Root Directory:** biarkan `./`
   - **Build Command / Output Directory:** biarkan kosong (tidak perlu build)
4. Klik **Deploy**. Setelah selesai, Vercel memberi link seperti `ruang-belajar.vercel.app`.

### 3. Memperbarui situs

Setiap perubahan yang kamu simpan ke GitHub (upload ulang file atau `git push`) otomatis di-deploy ulang oleh Vercel dalam beberapa detik.

## Checklist sebelum dikirim

- [ ] Buka link Vercel di desktop dan ponsel; cek tidak ada elemen terpotong atau halaman bisa digeser ke samping.
- [ ] Klik ketiga tab, beberapa kartu, video, tag, dan artikel; pastikan semuanya terbuka.
- [ ] Ketik sesuatu di kolom chat halaman utama dan klik tombol pintasan.

## Lisensi aset

- Font: Instrument Serif dan Inter dari Google Fonts (SIL Open Font License).
- Logo: milik AI Creator Labs.
- Latar, partikel, dan thumbnail video dibuat dengan kode (CSS/canvas); tidak memakai gambar pihak ketiga.
