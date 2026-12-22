// Tipe data user yang disimpan di session (cookie terenkripsi nuxt-auth-utils)
declare module '#auth-utils' {
  interface User {
    id: number
    username: string
    name: string
    role: 'ADMIN' | 'GURU'
    teacherId: number | null
  }
}

export {}
