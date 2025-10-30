<template>
  <q-item
    clickable
    tag="a"
    :to="link.startsWith('/') ? link : undefined"
    :href="link.startsWith('http') ? link : undefined"
    :target="link.startsWith('http') ? '_blank' : undefined"
  >
    <q-item-section
      v-if="icon"
      avatar
    >
      <q-icon :name="icon" />
    </q-item-section>

    <q-item-section>
      <q-item-label>{{ title }}</q-item-label>
      <q-item-label caption>{{ caption }}</q-item-label>
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
export interface EssentialLinkProps {
  title: string;
  caption?: string;
  link: string;
  icon?: string;
}
defineProps<EssentialLinkProps>();
</script>
