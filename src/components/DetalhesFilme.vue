<template>
  <q-card class="bg-dark text-white relative-position">
    <q-bar>
      <q-space />

      <q-btn dense flat icon="close">
        <q-tooltip class="bg-white text-primary">Close</q-tooltip>
      </q-btn>
    </q-bar>

    <q-card-section>
      <div class="text-h6 text-center">{{ filme.title }}</div>
    </q-card-section>

    <q-card-section class="text-center">
      {{ filme.overview }}
    </q-card-section>
  </q-card>
</template>

<script>
export default {
  name: 'DetalhesFilme',
  props: {
    filme: { type: Object, required: true }
  }
}
</script>
