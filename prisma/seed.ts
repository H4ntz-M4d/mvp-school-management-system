// Data contoh untuk demo. Jalankan: pnpm db:seed
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/client'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
})

async function main() {
  // Kosongkan data (urutan memperhatikan foreign key)
  await prisma.teachingAssignment.deleteMany()
  await prisma.student.deleteMany()
  await prisma.classroom.deleteMany()
  await prisma.user.deleteMany()
  await prisma.subject.deleteMany()
  await prisma.teacher.deleteMany()

  const hash = (p: string) => bcrypt.hash(p, 10)

  await prisma.user.create({
    data: { username: 'admin', password: await hash('admin123'), role: 'ADMIN' }
  })

  const teacherData = [
    { nip: '198501012010011001', name: 'Budi Santoso', username: 'budi' },
    { nip: '198703152011012002', name: 'Siti Rahmawati', username: 'siti' },
    { nip: '199002202015031003', name: 'Andi Wijaya', username: 'andi' },
    { nip: '198811112012022004', name: 'Dewi Lestari', username: 'dewi' }
  ]
  const teachers = []
  for (const t of teacherData) {
    teachers.push(await prisma.teacher.create({
      data: {
        nip: t.nip,
        name: t.name,
        user: { create: { username: t.username, password: await hash('guru123'), role: 'GURU' } }
      }
    }))
  }
  const [budi, siti, andi, dewi] = teachers as [typeof teachers[0], typeof teachers[0], typeof teachers[0], typeof teachers[0]]

  const subjects = await Promise.all([
    prisma.subject.create({ data: { code: 'MTK', name: 'Matematika' } }),
    prisma.subject.create({ data: { code: 'BIN', name: 'Bahasa Indonesia' } }),
    prisma.subject.create({ data: { code: 'IPA', name: 'Ilmu Pengetahuan Alam' } }),
    prisma.subject.create({ data: { code: 'BIG', name: 'Bahasa Inggris' } })
  ])
  const [mtk, bin, ipa, big] = subjects

  const x1 = await prisma.classroom.create({ data: { name: 'X IPA 1', homeroomTeacherId: budi.id } })
  const x2 = await prisma.classroom.create({ data: { name: 'X IPA 2', homeroomTeacherId: siti.id } })
  const xi1 = await prisma.classroom.create({ data: { name: 'XI IPS 1', homeroomTeacherId: andi.id } })

  await prisma.teachingAssignment.createMany({
    data: [
      { classId: x1.id, subjectId: mtk!.id, teacherId: budi.id },
      { classId: x1.id, subjectId: ipa!.id, teacherId: budi.id },
      { classId: x1.id, subjectId: bin!.id, teacherId: siti.id },
      { classId: x1.id, subjectId: big!.id, teacherId: dewi.id },
      { classId: x2.id, subjectId: mtk!.id, teacherId: budi.id },
      { classId: x2.id, subjectId: bin!.id, teacherId: siti.id },
      { classId: x2.id, subjectId: big!.id, teacherId: dewi.id },
      { classId: xi1.id, subjectId: bin!.id, teacherId: andi.id },
      { classId: xi1.id, subjectId: big!.id, teacherId: dewi.id }
    ]
  })

  const names = [
    ['Ahmad Fauzi', 'Bunga Citra', 'Cahya Putra', 'Dina Marlina', 'Eko Prasetyo'],
    ['Fajar Nugroho', 'Gita Savitri', 'Hendra Gunawan', 'Intan Permata'],
    ['Joko Susilo', 'Kartika Sari', 'Lukman Hakim', 'Maya Anggraini']
  ]
  const classes = [x1, x2, xi1]
  let nis = 2024001
  for (const [i, list] of names.entries()) {
    for (const name of list) {
      await prisma.student.create({
        data: { nis: String(nis++), name, classId: classes[i]!.id }
      })
    }
  }
  // Contoh siswa berstatus LULUS (tidak dihitung sebagai siswa aktif)
  await prisma.student.create({ data: { nis: '2023001', name: 'Nanda Pratama', status: 'LULUS', classId: xi1.id } })

  console.log('Seed selesai. Login: admin/admin123, guru: budi|siti|andi|dewi / guru123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
