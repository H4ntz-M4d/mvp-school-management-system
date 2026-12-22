export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const classId = Number(getRouterParam(event, 'classId'))
  const subjectId = Number(getRouterParam(event, 'subjectId'))

  const existing = await prisma.teachingAssignment.findUnique({
    where: { classId_subjectId: { classId, subjectId } }
  })
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Jadwal mengajar tidak ditemukan' })
  }

  await prisma.teachingAssignment.delete({ where: { classId_subjectId: { classId, subjectId } } })
  return { ok: true }
})
