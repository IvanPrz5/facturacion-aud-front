<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex">
        <v-row no-gutters class="mt-3">
          <v-col cols="12" md="8"> 
            Organigrama de Autoridades 
          </v-col>
          <v-col cols="12" md="2" sm="12">
            <v-select
              :items="years"
              v-model="year"
              variant="outlined"
              density="compact"
              label="Selecciona el año"
              v-on:update:modelValue="getDataTable()"
            ></v-select>
          </v-col>
          <v-col cols="12" md="2" sm="12">
            <v-divider class="mx-4" inset vertical></v-divider>
            <v-btn class="bg-success mr-5" @click="open">Agregar</v-btn>
          </v-col>
        </v-row>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row no-gutters>
          <v-col cols="12">
            <v-data-table :headers="headers" :items="desserts">
              <template v-slot:[`item.actions`]="{ item }">
                <v-btn
                  size="small"
                  color="primary"
                  @click="edit(item)"
                >
                  <v-icon size="medium"> mdi-pencil</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
  <v-dialog v-model="organigramaDetalleDialog" width="750">
    <OrganigramaDetalleForm
      :año="year"
      :organigramaDetalle="organigramaDetalle"
      @close="close"
    />
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { OrganigramaDetalleService } from "@/services/Auditoria/OrganigramaDetalle/OrganigramaDetalleService";
import { OrganigramaDetalle } from "@/class/Auditoria/OrganigramaDetalle/OrganigramaDetalle";
import OrganigramaDetalleForm from "@/components/Auditoria/OrganigramaDetalle/OrganigramaDetalleForm.vue";
import { years } from "@/utils/Years";
import { storeApp } from "@/store/app";

const organigramaDetalleService = new OrganigramaDetalleService();

const appStore = storeApp();

const headers = ref([
  { title: "ID", key: "id" },
  { title: "Nombre", key: "nombre" },
  { title: "Descripcion", key: "idOrganigrama.descripcion" },
  { title: "Actions", key: "actions" },
]);
let desserts = ref([]);

const year = ref(2024);
const organigramaDetalleDialog = ref(false);
let organigramaDetalle: OrganigramaDetalle;

onMounted(() => {
  getDataTable();
});

function getDataTable() {
  organigramaDetalleService
    .findByAnioAndEmpresa(year.value, appStore.empresa.id)
    .then((response) => {
      desserts.value = response.data;
    });
}

function open() {
  organigramaDetalleDialog.value = true;
  organigramaDetalle = new OrganigramaDetalle();
}

function edit(item: any) {
  organigramaDetalleDialog.value = true;
  organigramaDetalle = item;
}

function close() {
  organigramaDetalleDialog.value = false;
  getDataTable();
}
</script>
