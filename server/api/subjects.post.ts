import { z } from 'zod'

const bodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1, 'Kode wajib diisi'),
  name: z.string().trim().min(1, 'Nama mata pelajaran wajib diisi')
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)

  const existing = await prisma.subject.findFirst({
    where: { OR: [{ code: body.code }, { name: { equals: body.name, mode: 'insensitive' } }] }
  })

  if (existing) {
    if (existing.code === body.code) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Kode mata pelajaran sudah digunakan'
      })
    }
    if (existing.name.toLowerCase() === body.name.toLowerCase()) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Nama mata pelajaran sudah digunakan'
      })
    }
  }

  const subject = await prisma.subject.create({ data: body })
  setResponseStatus(event, 201)
  return subject
})
