<script setup lang="ts">
defineProps<{ description: string, loading?: boolean }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <UModal
    v-model:open="open"
    title="Hapus data?"
    :description="description"
  >
    <template #footer>
      <div class="flex justify-end gap-2 w-full">
        <UButton
          label="Batal"
          color="neutral"
          variant="outline"
          @click="open = false"
        />
        <UButton
          label="Hapus"
          color="error"
          icon="i-lucide-trash-2"
          :loading="loading"
          @click="emit('confirm')"
        />
      </div>
    </template>
  </UModal>
</template>
