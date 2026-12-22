import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)
  const body = await readValidatedBody(event, teacherBodySchema.parse)

  const teacher = await prisma.teacher.findUnique({ where: { id }, include: { user: true } })
  if (!teacher) {
    throw createError({ statusCode: 404, statusMessage: 'Guru tidak ditemukan' })
  }

  await assertUniqueNip(body.nip, id)

  let user
  if (body.username) {
    await assertUniqueUsername(body.username, id)
    const password = body.password ? await bcrypt.hash(body.password, 10) : undefined

    if (teacher.user) {
      user = { update: { username: body.username, password } }
    } else {
      if (!password) {
        throw createError({ statusCode: 400, statusMessage: 'Password wajib diisi untuk akun baru' })
      }
      user = { create: { username: body.username, password, role: 'GURU' as const } }
    }
  }

  return await prisma.teacher.update({
    where: { id },
    data: { nip: body.nip, name: body.name, user }
  })
})
