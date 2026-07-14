<template>
  <v-container>
    <v-card width="500">
      <v-card-title>Configuración Formato Global</v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-form ref="configuracionFormatoForm" fast-fail @submit.prevent>
          <v-row no-gutters>
            <v-col cols="6">
              <v-text-field
                v-model="configuracionFormato.diasRestar"
                label="Dias a restar"
                variant="outlined"
                density="compact"
                :rules="[rules.requerido]"
                required
              ></v-text-field>
            </v-col>
            <v-col cols="6" class="pl-2">
              <v-text-field
                v-model="configuracionFormato.porcentajeSumar"
                label="Porcentaje a sumar"
                variant="outlined"
                density="compact"
                :rules="[rules.requerido]"
                required
              ></v-text-field>
            </v-col>
            <v-col class="d-flex justify-end">
              <v-btn
                color="success"
                @click="saveOrUpdateConfigGlobalFormato()"
                >{{ textBtn }}</v-btn
              >
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
    </v-card>
    <v-card class="mt-3">
      <v-card-title>Proveedores </v-card-title>
      <v-divider></v-divider>
      <v-card-text v-if="configuracionGlobalExist == true">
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
            <v-btn
              class="ml-2"
              color="success"
              @click="openTipoProveedorForm()"
            >
              <v-icon> mdi-plus </v-icon>
            </v-btn>
          </v-col>
          <v-col cols="12">
            <v-data-table
              :search="search"
              v-model:expanded="expanded"
              :headers="headers"
              :items="proveedoresList"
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
                <v-row>
                  <!-- @vue-ignore -->
                  <v-col
                    v-for="(formato, i) in item.formatos"
                    :key="i"
                    :colspan="columns.length"
                    class="d-flex ga-2 align-center"
                    cols="12"
                  >
                    {{ formato.nombre }}
                    <v-btn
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
                  </v-col>
                </v-row>
              </template>
            </v-data-table>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text v-else>
        Para personalizar la configuracion por proveedor agrega una
        configuración global en el apartado de arriba.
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
        :egresoExist="egresoExist"
        :idProveedor="idProveedor"
        @configFormatoCotizacionChange="configFormatoCotizacionChange"
      ></ConfigFormatoCotizacionForm>
    </v-dialog>
    <v-dialog persistent v-model="loaderDialog">
      <Loader></Loader>
    </v-dialog>
    <v-snackbar v-model="showAlertDialog" :color="colorAlert" :timeout="2000">
      {{ textAlert }}
    </v-snackbar>
    <v-dialog v-model="tipoProveedorFormDialog" width="500">
      <TipoProveedoresForm
        @tipoProveedorChange="tipoProveedorChange"
      ></TipoProveedoresForm>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { TipoProveedoresService } from "@/services/Auditoria/TipoProveedores/TipoProveedoresService";
import { ProveedoresService } from "@/services/Auditoria/Proveedores/ProveedoresService";
import { FormatosCotizacionesService } from "@/services/Auditoria/FormatosCotizaciones/FormatosCotizacionesService";
import Loader from "@/components/Auditoria/Loader/Loader.vue";
import ConfigFormatoCotizacionForm from "@/components/Auditoria/FormatosCotizaciones/ConfigFormatoCotizacionForm.vue";
import ProveedoresForm from "@/components/Auditoria/Proveedores/ProveedoresForm.vue";
import FormatosCotizacionesForm from "@/components/Auditoria/FormatosCotizaciones/FormatosCotizacionesForm.vue";
import { ConfiguracionFormatoService } from "@/services/Auditoria/ConfiguracionFormato/ConfiguracionFormatoService";
import { storeApp } from "@/store/app";
import { ConfiguracionFormato } from "@/class/Auditoria/ConfiguracionFormato/ConfiguracionFormato";
import Rules from "@/class/Facturacion/Rules";
import TipoProveedoresForm from "@/components/Auditoria/TipoProveedores/TipoProveedoresForm.vue";

const rules = new Rules();

const appStore = storeApp();

const configuracionFormatoService = new ConfiguracionFormatoService();
const formatoCotizacionesService = new FormatosCotizacionesService();
const tipoProveedoresService = new TipoProveedoresService();
const proveedoresService = new ProveedoresService();

const configuracionFormato = ref<ConfiguracionFormato>(
  new ConfiguracionFormato()
);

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
const configuracionGlobalExist = ref(false);
const textBtn = ref("");
const configuracionFormatoForm: any = ref(null);
const egresoExist = ref(false);
const textAlert = ref("");
const colorAlert = ref("success");
const showAlertDialog = ref(false);
const tipoProveedorFormDialog = ref(false);
const search = ref("");

const headers: any = ref([
  { title: "ID", key: "id" },
  { title: "Nombre", key: "nombre" },
  { title: "Direccion", key: "direccion" },
  { title: "Actions", key: "actions" },
]);

onMounted(() => {
  getTipoProveedoresList();
  getConfigurationGeneralByEmpresa();
});

function saveOrUpdateConfigGlobalFormato() {
  loaderDialog.value = true;
  configuracionFormato.value.idProveedor = { id: null };
  configuracionFormato.value.idEmpresa = { id: appStore.empresa.id };
  configuracionFormato.value.isGlobal = true;
  configuracionFormatoService
    .saveOrUpdate(configuracionFormato.value)
    .then(() => {
      getConfigurationGeneralByEmpresa();
    })
    .catch((e) => {
      loaderDialog.value = false;
      console.log("Fatal " + e);
    });
}

function getConfigurationGeneralByEmpresa() {
  if (appStore.empresa) {
    loaderDialog.value = true;
    configuracionFormatoService
      .findConfigurationGeneral(appStore.empresa.id)
      .then((response) => {
        if (response.data.error) {
          configuracionGlobalExist.value = false;
          textBtn.value = "Guardar Configuración";
          loaderDialog.value = false;
        } else {
          configuracionGlobalExist.value = true;
          textBtn.value = "Editar Configuración";
          configuracionFormato.value = response.data;
          loaderDialog.value = false;
        }
      })
      .catch((e) => {
        console.log("Fatal " + e);
      });
  }
}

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
    loaderDialog.value = true;

    proveedoresService
      .findByIdTipoProveedor(tipoProveedorSelected.value)
      .then((response) => {
        proveedoresList.value = response.data;
        loaderDialog.value = false;
      })
      .catch((e) => {
        console.log("FATAL " + e);
        loaderDialog.value = false;
      });
  }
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
  egresoExist.value = false;
  configFormatoCotizacionDialog.value = true;
}

function openProveedoresFormDialog() {
  idProveedor.value = null;
  proveedoresFormDialog.value = true;
}

function proveedoresChange() {
  proveedoresFormDialog.value = false;
  getTipoProveedoresList();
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

function configFormatoCotizacionChange() {
  idProveedor.value = null;
  egresoExist.value = false;
  configFormatoCotizacionDialog.value = false;
  showAlert("Se guardo correctamente", "success");
}

function openTipoProveedorForm() {
  tipoProveedorFormDialog.value = true;
}

function tipoProveedorChange() {
  tipoProveedorFormDialog.value = false;
  getTipoProveedoresList();
}

function showAlert(content: string, color: string) {
  showAlertDialog.value = true;
  textAlert.value = content;
  colorAlert.value = color;
}
</script>
