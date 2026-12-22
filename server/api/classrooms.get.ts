export default defineEventHandler(async () => {
  return sortByName(await prisma.classroom.findMany({
    orderBy: { name: 'asc' },
    include: {
      homeroomTeacher: { select: { id: true, nip: true, name: true } },
      _count: { select: { students: { where: { status: 'AKTIF' } } } }
    }
  }))
})
