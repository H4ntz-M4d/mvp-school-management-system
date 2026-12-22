// Urutkan berdasarkan nama secara "apa adanya" (X IPA 1 sebelum XI IPS 1).
// Collation PostgreSQL mengabaikan spasi sehingga ORDER BY name memberi urutan yang membingungkan.
export function sortByName<T extends { name: string }>(list: T[]) {
  return list.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
}
