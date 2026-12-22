export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)
  const body = await readValidatedBody(event, studentBodySchema.parse)

  const student = await prisma.student.findUnique({ where: { id } })
  if (!student) {
    throw createError({ statusCode: 404, statusMessage: 'Siswa tidak ditemukan' })
  }

  await assertStudentInput(body.nis, body.classId, id)

  return await prisma.student.update({
    where: { id },
    data: { ...body, classId: body.classId ?? null }
  })
})
