# SIAKAD Sekolah: School Management System

Aplikasi sederhana untuk mengelola data **siswa, guru, dan kelas** secara terintegrasi, lengkap dengan login berbasis role dan laporan.

**Stack:** Nuxt 4 (Vue 3, fullstack) · Nuxt UI v4 · Tailwind CSS v4 · Prisma ORM 7 · PostgreSQL · nuxt-auth-utils · Zod

## Fitur

| Requirement | Implementasi |
|---|---|
| **A. Authentication** | Login/logout dengan session cookie terenkripsi. Ada dua role: **Admin** (kelola semua data) dan **Guru** (lihat data dan laporan). Semua endpoint `/api` wajib login, dan aksi tulis hanya untuk Admin (403 untuk Guru). |
| **B. CRUD** | Siswa, Guru (beserta akun login opsional), dan Kelas. Ada juga data pendukung: Mata Pelajaran dan Jadwal Mengajar. |
| **C. Relasi** | Satu kelas punya banyak siswa (`Student.classId`). Satu guru mengajar banyak kelas (tabel `teaching_assignments`). Setiap kelas punya satu wali kelas (`Classroom.homeroomTeacherId`, unik). |
| **D. Laporan** | (1) Siswa per kelas, (2) Guru per kelas, (3) Siswa, kelas, dan wali kelas. Nama kelas ditampilkan sekali per kelompok (`rowspan`), tidak berulang di setiap baris. Laporan bisa dicetak. |
| **E. Validasi** | NIS dan NIP unik (constraint DB ditambah pesan 409 yang jelas). Siswa hanya punya satu kelas, karena kelasnya disimpan di satu kolom `classId`. Kelas tidak dapat dihapus jika masih memiliki siswa **aktif**; siswa berstatus lulus/keluar tidak menghalangi. |

## Desain Database

```
users ──(0..1)── teachers ──(0..1 wali)── classrooms ──(1..n)── students
                    │                          │
                    └──── teaching_assignments ┘── subjects
                         PK (classId, subjectId): satu mapel di satu kelas diajar satu guru
```

Ringkasan schema ada di [`prisma/schema.prisma`](prisma/schema.prisma).

## Menjalankan Aplikasi

**Prasyarat:** Node.js 20+, pnpm, PostgreSQL (lokal / Docker / Podman).

```bash
# 1. Install dependency
pnpm install

# 2. Buat file .env dari contoh, lalu isi DATABASE_URL & NUXT_SESSION_PASSWORD (min. 32 karakter)
cp .env.example .env

# 3. Buat tabel & generate Prisma Client
pnpm db:migrate
pnpm prisma generate

# 4. Isi data contoh untuk demo
pnpm db:seed

# 5. Jalankan
pnpm dev
```

Buka http://localhost:3000.

### Akun Demo (dari seed)

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Guru | `budi`, `siti`, `andi`, `dewi` | `guru123` |

## Struktur Project

```
app/                      # Frontend (Vue)
├── pages/                # 1 file = 1 halaman (login, students, teachers, classrooms, reports, ...)
├── layouts/default.vue   # Sidebar dashboard
├── middleware/           # Redirect ke /login jika belum login
└── composables/          # useAuth (role), useNotify (toast)
server/                   # Backend (Nitro)
├── api/                  # 1 file = 1 endpoint, contoh: classrooms/[id].delete.ts → DELETE /api/classrooms/:id
├── middleware/auth.ts    # Proteksi semua /api
└── utils/                # prisma client, requireAdmin, validasi bersama
prisma/                   # schema, migrations, seed
```

## Daftar API

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/logout` | Autentikasi |
| GET/POST | `/api/students`, `/api/teachers`, `/api/classrooms`, `/api/subjects`, `/api/teachings` | List & tambah (POST: admin) |
| PUT/DELETE | `/api/{students,teachers,classrooms}/:id` | Ubah & hapus (admin) |
| DELETE | `/api/subjects/:id`, `/api/teachings/:classId/:subjectId` | Hapus (admin) |
| GET | `/api/reports/students-by-class`, `/api/reports/teachers-by-class`, `/api/reports/students-homeroom` | Laporan |
| GET | `/api/stats` | Ringkasan dashboard |
