import { z } from 'zod'

const bodySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  homeroomTeacherId: z.number().int().positive().nullable().optional()
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)

  const existing = await prisma.classroom.findUnique({
    where: { name: body.name }
  })
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: `Kelas "${body.name}" sudah ada`
    })
  }

  if (body.homeroomTeacherId) {
    const teacher = await prisma.teacher.findUnique({
      where: { id: body.homeroomTeacherId }
    })
    if (!teacher) {
      throw createError({
        statusCode: 404,
        statusMessage: `Guru dengan ID ${body.homeroomTeacherId} tidak ditemukan`
      })
    }

    const homeroomClass = await prisma.classroom.findUnique({
      where: { homeroomTeacherId: body.homeroomTeacherId }
    })
    if (homeroomClass) {
      throw createError({
        statusCode: 409,
        statusMessage: `Guru dengan ID ${body.homeroomTeacherId} sudah menjadi wali kelas ${homeroomClass.name}`
      })
    }
  }

  const classroom = await prisma.classroom.create({
    data: {
      name: body.name,
      homeroomTeacherId: body.homeroomTeacherId ?? null
    }
  })

  setResponseStatus(event, 201)
  return classroom
})
