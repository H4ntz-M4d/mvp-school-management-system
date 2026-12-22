import { z } from 'zod'

const querySchema = z.object({
  q: z.string().trim().optional()
})

// GET /api/teachers?q=budi
export default defineEventHandler(async (event) => {
  const { q } = await getValidatedQuery(event, querySchema.parse)

  return await prisma.teacher.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { nip: { contains: q } }
          ]
        }
      : {},
    orderBy: { name: 'asc' },
    include: {
      homeroomOf: { select: { id: true, name: true } },
      user: { select: { username: true } },
      teachings: {
        include: {
          class: { select: { id: true, name: true } },
          subject: { select: { id: true, name: true } }
        }
      }
    }
  })
})
