<template>
  <v-card>
    <v-card-title> Selecciona los formatos </v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-row no-gutters>
        <v-col cols="12" class="d-flex">
          <v-autocomplete
            :items="tipoProveedoresList"
            v-model="tipoProveedorSelected"
            variant="outlined"
            density="compact"
            label="Tipo de proveedor"
            item-title="descripcion"
            item-value="id"
            v-on:update:modelValue="getProveedoresList()"
          ></v-autocomplete>
          <v-btn class="ml-2" color="success" @click="openTipoProveedorForm()">
            <v-icon> mdi-plus </v-icon>
          </v-btn>
        </v-col>
        <v-col cols="12">
          <v-data-table
            v-model:expanded="expanded"
            :headers="headers"
            :items="proveedoresList"
            :search="search"
            item-value="id"
            show-expand
          >
            <template v-slot:top>
              <v-toolbar flat density="compact">
                <v-toolbar-title>Lista de Proveedores</v-toolbar-title>
                <v-spacer></v-spacer>
                <v-text-field
                  v-model="search"
                  class="mt-5"
                  append-inner-icon="mdi-magnify"
                  placeholder="Buscar"
                  variant="outlined"
                  density="compact"
                ></v-text-field>
                <v-divider inset vertical></v-divider>
                <v-btn
                  class="bg-primary mx-4"
                  @click="openProveedoresFormDialog()"
                >
                  <v-icon> mdi-plus </v-icon>
                </v-btn>
              </v-toolbar>
            </template>
            <template v-slot:[`item.actions`]="{ item }">
              <div class="d-flex justify-center align-center">
                <v-btn
                  size="x-small"
                  color="warning"
                  variant="tonal"
                  class="mr-2"
                  style="height: 30px"
                  @click="editProveedor(item)"
                >
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
                <!-- <v-checkbox-btn class="pa-0 ma-0"></v-checkbox-btn> -->
                <v-btn
                  size="x-small"
                  color="primary"
                  variant="tonal"
                  class="mr-2"
                  style="height: 30px"
                  @click="openNuevoFormatoDialog(item)"
                >
                  <v-icon>mdi-plus</v-icon>
                </v-btn>
                <v-btn
                  size="x-small"
                  color="secondary"
                  variant="tonal"
                  style="height: 30px"
                  @click="configFormat(item)"
                >
                  <v-icon>mdi-cog</v-icon>
                </v-btn>
              </div>
            </template>
            <template v-slot:expanded-row="{ columns, item }">
              <tr>
                <td :colspan="columns.length" class="px-4 py-2">
                  <div class="d-flex align-center ga-4 flex-wrap">
                    <!-- @vue-ignore -->
                    <div
                      v-for="(formato, i) in item.formatos"
                      :key="i"
                      class="d-flex align-center gap-2"
                    >
                      <span>{{ formato.nombre }}</span>

                      <!-- Contenedor para forzar alineación del checkbox -->
                      <div class="d-flex align-center">
                        <v-checkbox
                          v-if="
                            selectedFormatos.includes(formato.id) ||
                            formatosList.length < 3
                          "
                          v-model="selectedFormatos"
                          :value="formato.id"
                          @update:model-value="selecFormato(item, formato)"
                          density="compact"
                          hide-details
                          style="align-self: center"
                        ></v-checkbox>
                      </div>

                      <v-btn
                        class="mr-1"
                        size="x-small"
                        color="warning"
                        variant="tonal"
                        style="height: 30px"
                        @click="previewFormat(formato)"
                      >
                        <v-icon>mdi-eye</v-icon>
                      </v-btn>

                      <v-btn
                        size="x-small"
                        color="primary"
                        variant="tonal"
                        style="height: 30px"
                        @click="editarFormato(formato)"
                      >
                        <v-icon>mdi-pencil</v-icon>
                      </v-btn>

                      <v-divider class="ml-4" inset vertical></v-divider>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </v-data-table>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
  <v-dialog v-model="previewDialog">
    <v-card>
      <v-card-title> Preview del formato </v-card-title>
      <v-card-text>
        <iframe
          v-if="fileUrl"
          :src="fileUrl"
          width="100%"
          height="900px"
        ></iframe>
      </v-card-text>
    </v-card>
  </v-dialog>
  <v-dialog width="500" v-model="formatoCotizacionDialog">
    <FormatosCotizacionesForm
      :idFormatoCotizacion="idFormatoCotizacion"
      :idProveedor="idProveedor"
      @formatoCotizacionChange="formatoCotizacionChange()"
    ></FormatosCotizacionesForm>
  </v-dialog>
  <v-dialog width="500" v-model="proveedoresFormDialog">
    <ProveedoresForm
      :idProveedor="idProveedor"
      @proveedoresChange="proveedoresChange()"
    ></ProveedoresForm>
  </v-dialog>
  <v-dialog width="800" v-model="configFormatoCotizacionDialog">
    <ConfigFormatoCotizacionForm
      :idProveedor="idProveedor"
      @configFormatoCotizacionChange="configFormatoCotizacionChange"
    ></ConfigFormatoCotizacionForm>
  </v-dialog>
  <v-dialog persistent v-model="loaderDialog">
    <Loader></Loader>
  </v-dialog>
  <v-snackbar v-model="showAlertDialog" :color="colorAlert" :timeout="1000">
    {{ textAlert }}
  </v-snackbar>
  <v-dialog v-model="tipoProveedorFormDialog" width="500">
    <TipoProveedoresForm
      @tipoProveedorChange="tipoProveedorChange"
    ></TipoProveedoresForm>
  </v-dialog>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { TipoProveedoresService } from "@/services/Auditoria/TipoProveedores/TipoProveedoresService";
import { ProveedoresService } from "@/services/Auditoria/Proveedores/ProveedoresService";
import ProveedoresForm from "./ProveedoresForm.vue";
import { FormatosCotizacionesService } from "@/services/Auditoria/FormatosCotizaciones/FormatosCotizacionesService";
import Loader from "../Loader/Loader.vue";
import ConfigFormatoCotizacionForm from "../FormatosCotizaciones/ConfigFormatoCotizacionForm.vue";
import FormatosCotizacionesForm from "../FormatosCotizaciones/FormatosCotizacionesForm.vue";
import TipoProveedoresForm from "../TipoProveedores/TipoProveedoresForm.vue";

const emits = defineEmits(["formatoSelected"]);

const formatoCotizacionesService = new FormatosCotizacionesService();
const tipoProveedoresService = new TipoProveedoresService();
const proveedoresService = new ProveedoresService();

const expanded = ref([]);
const tipoProveedoresList: any = ref([]);
const tipoProveedorSelected = ref(null);
const proveedoresList: any = ref();
const loaderDialog = ref(false);
const idFormatoCotizacion = ref(null);
const proveedoresFormDialog = ref(false);
const formatoCotizacionDialog = ref(false);
const idProveedor = ref(null);
const fileUrl: any = ref(null);
const previewDialog = ref(false);
const configFormatoCotizacionDialog = ref(false);
const egresoExist = ref(true);
const selectedFormatos: any = ref([]);
const formatosList: any = ref([]);
const textAlert = ref("");
const colorAlert = ref("success");
const showAlertDialog = ref(false);
const search = ref("");

const headers: any = ref([
  { title: "ID", key: "id" },
  { title: "Nombre", key: "nombre" },
  { title: "Direccion", key: "direccion" },
  { title: "Actions", key: "actions" },
]);
const tipoProveedorFormDialog = ref(false);

onMounted(() => {
  getTipoProveedoresList();
});

function getTipoProveedoresList() {
  loaderDialog.value = true;
  tipoProveedoresService
    .findAllByStatus()
    .then((response) => {
      tipoProveedoresList.value = response.data;
      tipoProveedorSelected.value = response.data[0].id;
      getProveedoresList();
      loaderDialog.value = false;
    })
    .catch((e) => {
      console.log("Fatal " + e);
      loaderDialog.value = false;
    });
}

function getProveedoresList() {
  if (tipoProveedorSelected.value) {
    proveedoresService
      .findByIdTipoProveedor(tipoProveedorSelected.value)
      .then((response) => {
        proveedoresList.value = response.data;
      })
      .catch((e) => {
        console.log("FATAL " + e);
      });
  }
}

function openProveedoresFormDialog() {
  idProveedor.value = null;
  proveedoresFormDialog.value = true;
}

function editProveedor(item: any) {
  idProveedor.value = item.id;
  proveedoresFormDialog.value = true;
}

function proveedoresChange() {
  proveedoresFormDialog.value = false;
  getTipoProveedoresList();
}

function previewFormat(formato: any) {
  loaderDialog.value = true;
  formatoCotizacionesService
    .previewFormat(formato.id)
    .then((response) => {
      const blob = new Blob([response.data], { type: "application/pdf" });
      fileUrl.value = URL.createObjectURL(blob);
      previewDialog.value = true;
      loaderDialog.value = false;
    })
    .catch((e) => {
      console.log("Fatal " + e);
      loaderDialog.value = false;
    });
}

function configFormat(item: any) {
  idProveedor.value = item.id;
  egresoExist.value = true;
  configFormatoCotizacionDialog.value = true;
}

function openNuevoFormatoDialog(item: any) {
  idFormatoCotizacion.value = null;
  idProveedor.value = item.id;
  formatoCotizacionDialog.value = true;
}

function editarFormato(formato: any) {
  idFormatoCotizacion.value = formato.id;
  formatoCotizacionDialog.value = true;
}

function formatoCotizacionChange() {
  formatoCotizacionDialog.value = false;
  getTipoProveedoresList();
}

function selecFormato(proveedor: any, formato: any) {
  formato.idProveedor = proveedor.id;

  const index = formatosList.value.findIndex(
    (item: any) => item.formatosSelected?.id === formato.id
  );

  if (index === -1) {
    formatosList.value.push({ formatosSelected: formato });
    showAlert("Se añadió correctamente", "success");
  } else {
    formatosList.value.splice(index, 1);
    showAlert("Se eliminó correctamente", "error");
  }
  emits("formatoSelected", formatosList.value);
}

function openTipoProveedorForm() {
  tipoProveedorFormDialog.value = true;
}

function tipoProveedorChange() {
  tipoProveedorFormDialog.value = false;
  getTipoProveedoresList();
}

function configFormatoCotizacionChange() {
  configFormatoCotizacionDialog.value = false;
}

function showAlert(content: string, color: string) {
  showAlertDialog.value = true;
  textAlert.value = content;
  colorAlert.value = color;
}
</script>
