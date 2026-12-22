export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)

  const used = await prisma.teachingAssignment.count({ where: { subjectId: id } })
  if (used > 0) {
    throw createError({ statusCode: 409, statusMessage: `Mata pelajaran masih dipakai di ${used} jadwal mengajar` })
  }

  await prisma.subject.delete({ where: { id } })
  return { ok: true }
})
