export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, studentBodySchema.parse)

  await assertStudentInput(body.nis, body.classId)

  const student = await prisma.student.create({
    data: { ...body, classId: body.classId ?? null }
  })

  setResponseStatus(event, 201)
  return student
})
