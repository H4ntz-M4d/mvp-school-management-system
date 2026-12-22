// Laporan 1: daftar siswa (aktif) dikelompokkan per kelas
export default defineEventHandler(async () => {
  const classrooms = await prisma.classroom.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      students: {
        where: { status: 'AKTIF' },
        orderBy: { name: 'asc' },
        select: { id: true, nis: true, name: true }
      }
    }
  })
  return sortByName(classrooms)
})
