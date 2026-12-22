export default defineEventHandler(async () => {
  const [students, teachers, classrooms, subjects] = await Promise.all([
    prisma.student.count({ where: { status: 'AKTIF' } }),
    prisma.teacher.count(),
    prisma.classroom.count(),
    prisma.subject.count()
  ])
  return { students, teachers, classrooms, subjects }
})
