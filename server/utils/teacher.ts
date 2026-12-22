import { z } from 'zod'

export const teacherBodySchema = z.object({
  nip: z.string().trim().min(1, 'NIP wajib diisi'),
  name: z.string().trim().min(1, 'Nama wajib diisi'),
  // Akun login guru (opsional). Kosongkan password saat edit = password tidak diubah.
  username: z.string().trim().optional().transform(v => v || undefined),
  password: z.string().optional().transform(v => v || undefined)
    .refine(v => !v || v.length >= 6, 'Password minimal 6 karakter')
})

export async function assertUniqueNip(nip: string, excludeId?: number) {
  const existing = await prisma.teacher.findUnique({ where: { nip } })
  if (existing && existing.id !== excludeId) {
    throw createError({ statusCode: 409, statusMessage: `NIP ${nip} sudah digunakan oleh ${existing.name}` })
  }
}

export async function assertUniqueUsername(username: string, excludeTeacherId?: number) {
  const existing = await prisma.user.findUnique({ where: { username } })
  if (existing && (excludeTeacherId === undefined || existing.teacherId !== excludeTeacherId)) {
    throw createError({ statusCode: 409, statusMessage: `Username ${username} sudah digunakan` })
  }
}
