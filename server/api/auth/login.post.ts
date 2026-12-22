import { z } from 'zod'
import bcrypt from 'bcryptjs'

const bodySchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
})

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, bodySchema.parse)

  const user = await prisma.user.findUnique({
    where: { username: body.username },
    include: { teacher: true }
  })

  // Pesan sengaja disamakan agar tidak membocorkan username mana yang terdaftar
  if (!user || !(await bcrypt.compare(body.password, user.password))) {
    throw createError({ statusCode: 401, statusMessage: 'Username atau password salah' })
  }

  await setUserSession(event, {
    user: {
      id: user.id,
      username: user.username,
      name: user.teacher?.name ?? 'Administrator',
      role: user.role,
      teacherId: user.teacherId
    }
  })

  return { ok: true }
})
