// Laporan 3: daftar siswa, kelas, dan wali kelas
export default defineEventHandler(async () => {
  return sortByName(await prisma.classroom.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      homeroomTeacher: { select: { nip: true, name: true } },
      students: {
        where: { status: 'AKTIF' },
        orderBy: { name: 'asc' },
        select: { id: true, nis: true, name: true }
      }
    }
  }))
})
