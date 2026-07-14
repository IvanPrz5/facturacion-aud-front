<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex"> Descarga de Archivos </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="desserts"
          :search="search"
          density="compact"
          class="text-caption"
          items-per-page="-1"
          hide-default-footer
          show-expand
        >
          <template v-slot:[`item.actions`]="{ item }">
            <v-btn
              color="warning"
              size="small"
              variant="tonal"
              class="mr-2"
              @click="descargaArchivosIndividual(item)"
            >
              <v-icon>mdi-folder-zip</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import { FacturaMasivaExcelService } from "@/services/Facturacion/FacturaMasivaExcelService";
import { onMounted, ref } from "vue";

const facturaMasivaExcelService = new FacturaMasivaExcelService();

const headers = ref([
  { title: "Nombre de archivo", key: "nombreArchivo" },
  { title: "Opciones", key: "actions" },
]);
const desserts = ref<any[]>([]);
const search = ref("");

onMounted(() => {
  obtieneNombreDeArchivosConUuuidTimbradoNoNulo();
});

function obtieneNombreDeArchivosConUuuidTimbradoNoNulo() {
  facturaMasivaExcelService
    .obtieneNombreDeArchivosConUuuidTimbradoNoNulo()
    .then((response) => {
      desserts.value = response.data;
    });
}

function descargaArchivosIndividual(item: any) {
  console.log(item);
}
</script>
