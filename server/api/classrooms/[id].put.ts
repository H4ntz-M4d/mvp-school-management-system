import { z } from 'zod'

const bodySchema = z.object({
  name: z.string().trim().min(1, 'Nama kelas wajib diisi'),
  homeroomTeacherId: z.number().int().positive().nullable().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await getIdParam(event)
  const body = await readValidatedBody(event, bodySchema.parse)

  const classroom = await prisma.classroom.findUnique({ where: { id } })
  if (!classroom) {
    throw createError({ statusCode: 404, statusMessage: 'Kelas tidak ditemukan' })
  }

  // Nama boleh sama dengan dirinya sendiri, tapi tidak dengan kelas lain
  const existing = await prisma.classroom.findUnique({ where: { name: body.name } })
  if (existing && existing.id !== id) {
    throw createError({ statusCode: 409, statusMessage: `Kelas "${body.name}" sudah ada` })
  }

  if (body.homeroomTeacherId) {
    const teacher = await prisma.teacher.findUnique({ where: { id: body.homeroomTeacherId } })
    if (!teacher) {
      throw createError({ statusCode: 404, statusMessage: `Guru dengan ID ${body.homeroomTeacherId} tidak ditemukan` })
    }

    const homeroomClass = await prisma.classroom.findUnique({
      where: { homeroomTeacherId: body.homeroomTeacherId }
    })
    if (homeroomClass && homeroomClass.id !== id) {
      throw createError({
        statusCode: 409,
        statusMessage: `${teacher.name} sudah menjadi wali kelas ${homeroomClass.name}`
      })
    }
  }

  return await prisma.classroom.update({
    where: { id },
    data: { name: body.name, homeroomTeacherId: body.homeroomTeacherId ?? null }
  })
})
