export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)

  const student = await prisma.student.findUnique({ where: { id } })
  if (!student) {
    throw createError({ statusCode: 404, statusMessage: 'Siswa tidak ditemukan' })
  }

  await prisma.student.delete({ where: { id } })
  return { ok: true }
})
