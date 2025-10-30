<template>
  <q-page class="items-center justify-evenly">
      <div class="q-mt-md text-h4 text-center">¡Bienvenidos!</div>
      <div class="q-mt-md text-h6 text-center">Modos de juego</div>
      <div class="row">
        <div class="q-px-sm q-pb-sm full-width">
          <q-btn
            class="full-width"
            label="P1 vs P2"
            padding="lg"
            color="primary"
            icon="person"
            icon-right="person"
            to="versus"
          />
        </div>
        <div class="q-px-sm q-pb-sm full-width">
          <q-btn
            class="full-width"
            label="Quien Adivina primero"
            padding="lg"
            color="primary"
            icon="fa-solid fa-people-group"
            icon-right="precision_manufacturing"
            to="quienAdivinaPrimero"
          />
        </div>
      <div class="q-px-sm q-pb-sm full-width">
        <q-btn
          class="full-width"
          label="Versus"
          padding="lg"
          color="primary"
          icon="person"
          icon-right="person"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">

</script>
