import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, teacherBodySchema.parse)

  await assertUniqueNip(body.nip)

  if (body.username) {
    await assertUniqueUsername(body.username)
    if (!body.password) {
      throw createError({ statusCode: 400, statusMessage: 'Password wajib diisi jika membuat akun login' })
    }
  }

  const teacher = await prisma.teacher.create({
    data: {
      nip: body.nip,
      name: body.name,
      // Nested create: data guru & akun login dibuat dalam satu transaksi
      user: body.username && body.password
        ? { create: { username: body.username, password: await bcrypt.hash(body.password, 10), role: 'GURU' } }
        : undefined
    }
  })

  setResponseStatus(event, 201)
  return teacher
})
