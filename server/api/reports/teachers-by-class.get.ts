// Laporan 2: daftar guru pengajar per kelas. Satu guru bisa mengajar beberapa mapel
// di kelas yang sama, jadi dikelompokkan per guru agar namanya tidak berulang.
export default defineEventHandler(async () => {
  const classrooms = await prisma.classroom.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      homeroomTeacherId: true,
      teachings: {
        select: {
          teacher: { select: { id: true, nip: true, name: true } },
          subject: { select: { name: true } }
        }
      }
    }
  })

  return sortByName(classrooms).map((c) => {
    const byTeacher = new Map<number, { id: number, nip: string, name: string, subjects: string[], isHomeroom: boolean }>()
    for (const t of c.teachings) {
      const row = byTeacher.get(t.teacher.id)
        ?? { ...t.teacher, subjects: [], isHomeroom: t.teacher.id === c.homeroomTeacherId }
      row.subjects.push(t.subject.name)
      byTeacher.set(t.teacher.id, row)
    }
    return {
      id: c.id,
      name: c.name,
      teachers: [...byTeacher.values()].sort((a, b) => a.name.localeCompare(b.name))
    }
  })
})
