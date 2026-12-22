export default defineEventHandler(async () => {
  return await prisma.subject.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { teachings: true } } }
  })
})
