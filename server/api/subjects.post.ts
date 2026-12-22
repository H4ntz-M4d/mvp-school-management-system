import { z } from 'zod'

const bodySchema = z.object({
  code: z.string().trim().toUpperCase().min(1, 'Kode wajib diisi'),
  name: z.string().trim().min(1, 'Nama mata pelajaran wajib diisi')
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValidatedBody(event, bodySchema.parse)

  const existing = await prisma.subject.findFirst({
    where: { OR: [{ code: body.code }, { name: body.name }] }
  })
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Kode atau nama mata pelajaran sudah ada' })
  }

  const subject = await prisma.subject.create({ data: body })
  setResponseStatus(event, 201)
  return subject
})
