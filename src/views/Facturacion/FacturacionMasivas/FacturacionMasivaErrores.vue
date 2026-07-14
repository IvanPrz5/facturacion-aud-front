<template>
  <v-card>
    <v-card-title> Lista de errores</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-data-table
        v-if="desserts.length > 0"
        :items="desserts"
        :headers="headers"
        class="text-caption custom-data-table"
        density="compact"
        items-per-page="-1"
        hide-default-footer
      ></v-data-table>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";

const props = defineProps({
  erroresPreTimbrado: {
    type: Array,
    required: true,
  },
});

const headers = ref([
  { title: "Descripcion", key: "error" },
  { title: "Fila", key: "fila" },
]);
const desserts = ref<any[]>([]);

onMounted(() => {
  console.log(props.erroresPreTimbrado);
  if (props.erroresPreTimbrado) {
    desserts.value = props.erroresPreTimbrado;
  }
});
</script>
