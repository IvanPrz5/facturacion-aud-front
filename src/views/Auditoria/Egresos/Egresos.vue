<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex">
        <v-row no-gutters class="mt-3">
          <v-col cols="12" class="d-flex mb-3">
            Egresos
            <v-spacer></v-spacer>
            <v-divider class="mx-9" inset vertical></v-divider>
            <v-btn class="bg-success" @click="open">Agregar</v-btn>
          </v-col>
          <v-col cols="6" class="pr-2">
            <v-text-field
              v-model="search"
              label="Buscar"
              variant="outlined"
              density="compact"
            ></v-text-field>
          </v-col>
          <v-col cols="2" class="pr-2">
            <v-select
              :items="egresosUtils.month"
              variant="outlined"
              density="compact"
              label="Selecciona el año"
              item-title="mes"
              item-value="num"
              v-model="month"
              v-on:update:modelValue="getDataTable(0)"
            ></v-select>
          </v-col>
          <v-col cols="3">
            <v-select
              :items="egresosUtils.years"
              v-model="year"
              variant="outlined"
              density="compact"
              label="Selecciona el año"
              v-on:update:modelValue="getDataTable(0)"
            ></v-select>
          </v-col>
          <v-row align="start" justify="center">
            <v-checkbox
              v-model="todoAnio"
              label="TODO EL AÑO"
              hide-details
            ></v-checkbox>
          </v-row>
        </v-row>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row no-gutters>
          <v-col cols="12">
            <v-data-table
              :headers="headers"
              :items="desserts"
              v-model:expanded="expanded"
              :items-per-page="itemsPerPage"
              :search="search"
              show-expand
            >
              <template v-slot:[`item.actions`]="{ item }">
                <v-btn
                  class="mr-2"
                  prepend-icon="mdi-check-circle"
                  size="x-small"
                  color="success"
                  variant="outlined"
                  @click="downloadPdf(0, item)"
                >
                  Sol
                </v-btn>
                <v-btn
                  class="mr-2"
                  prepend-icon="mdi-check-circle"
                  size="x-small"
                  color="error"
                  variant="outlined"
                  @click="downloadPdf(1, item)"
                >
                  Aut
                </v-btn>
                <v-btn
                  class="mr-2"
                  prepend-icon="mdi-check-circle"
                  size="x-small"
                  color="warning"
                  variant="outlined"
                  @click="downloadPdf(2, item)"
                >
                  Rec
                </v-btn>
                <v-btn
                  class="mr-2"
                  prepend-icon="mdi-check-circle"
                  size="x-small"
                  color="teal"
                  variant="outlined"
                  @click="generaReportPedido(item)"
                >
                  Ped
                </v-btn>
                <v-btn
                  size="x-small"
                  color="primary"
                  variant="outlined"
                  @click="edit(item)"
                  prepend-icon="mdi-pencil"
                >
                  Edit
                </v-btn>
              </template>
              <template v-slot:[`item.cotizacion`]="{ item }">
                <v-btn
                  size="x-small"
                  color="purple"
                  variant="outlined"
                  @click="openDialogCotizacion(item)"
                  prepend-icon="mdi-eye"
                >
                  Cotizaciones
                </v-btn>
              </template>
              <template v-slot:expanded-row="{ columns, item }">
                <!-- @vue-ignore -->
                <tr v-for="data in item.conceptoList" :key="data.id">
                  <td :colspan="columns.length">
                    <v-row no-gutters>
                      <v-col cols="2">
                        {{ data.cantidad }}
                      </v-col>
                      <v-col cols="8">
                        {{ data.descripcion }}
                      </v-col>
                      <v-col cols="2"> $ {{ data.importe }} </v-col>
                    </v-row>
                  </td>
                </tr>
              </template>
              <template v-slot:bottom>
                <div class="text-center pt-2">
                  <v-pagination
                    v-model="page"
                    :length="pageCount"
                  ></v-pagination>
                </div>
              </template>
            </v-data-table>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
  <v-dialog v-model="egresoXmlDialog" width="850">
    <EgresosForm :anio="year" :_egreso="egreso" @close="close"></EgresosForm>
  </v-dialog>
  <v-dialog v-model="cotizacionesDialog" width="1000" persistent>
    <Cotizaciones
      :idEgreso="idEgreso"
      @closeCotizaciones="closeCotizaciones()"
    ></Cotizaciones>
  </v-dialog>
</template>

<script lang="ts" setup>
import { inject, onMounted, ref, watch } from "vue";
import { storeApp } from "@/store/app";
import EgresosForm from "@/components/Auditoria/Egresos/EgresosForm.vue";
import { EgresosService } from "@/services/Auditoria/Egresos/EgresosService";
import { EgresosUtils } from "@/utils/EgresosUtils";
import { JasperService } from "@/services/Auditoria/Jasper/JasperService";
import { Egreso } from "@/class/Auditoria/Egresos/Egreso";
import Cotizaciones from "../Cotizaciones/Cotizaciones.vue";

const emitter: any = inject("emitter");

const egresosService = new EgresosService();
const egresosUtils = new EgresosUtils();
const jasperService = new JasperService();
const egreso = ref<Egreso>(new Egreso());
const idEgreso = ref(null);

const appStore = storeApp();

const headers = ref([
  { title: "ID", key: "id" },
  { title: "UUID", key: "uuid" },
  { title: "RFC", key: "rfcEmisor" },
  { title: "Nombre", key: "nombreEmisor" },
  { title: "Fecha Factura", key: "fechaFactura" },
  { title: "Opciones", key: "actions" },
  { title: "Cotizaciones", key: "cotizacion" },
]);
let desserts = ref([]);
let expanded: any = ref([]);

const egresoXmlDialog = ref(false);
const search = ref("");
const date = new Date();
const year = ref(date.getFullYear());
const month = ref(date.getMonth() + 1);

const page = ref(1);
const pageCount = ref();
const itemsPerPage = ref(50);
const totalElements = ref();
const totalPages = ref();
const todoAnio = ref(false);
const cotizacionesDialog = ref(false);

watch(page, (nuevaPagina: number) => {
  getDataTable(nuevaPagina - 1);
});

watch(todoAnio, () => {
  getDataTable(0);
});

onMounted(() => {
  getDataTable(0);
});

function getDataTable(pageNumber: number) {
  desserts.value = [];
  if (page.value > totalPages.value) {
    pageNumber = 0;
  }

  const todoAnioOrMes = todoAnio.value
    ? egresosService.findByFechaFacturaAndEmpresa(
        year.value,
        0,
        appStore.empresa.id,
        pageNumber
      )
    : egresosService.findByFechaFacturaAndEmpresa(
        year.value,
        month.value,
        appStore.empresa.id,
        pageNumber
      );

  todoAnioOrMes.then((response) => {
    totalPages.value = response.data.totalPages;
    pageCount.value = response.data.totalPages;
    desserts.value = response.data.content;
    totalElements.value = response.data.totalElements;
  });
}

function open() {
  egresoXmlDialog.value = true;
  egreso.value = new Egreso();
}

function edit(item: any) {
  egresoXmlDialog.value = true;
  egresosService.findById(item.id).then((response: any) => {
    //egreso.value = response.data;
    Object.assign(egreso.value, response.data);
  });
}

function close() {
  egresoXmlDialog.value = false;
  getDataTable(page.value - 1);
}

function downloadPdf(typeReport: number, item: any) {
  console.log(item);
  jasperService
    .generateReport(typeReport, item.id, appStore.empresa.id)
    .then((response) => {
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );
      window.open(url, "_blank");
    });
}

function generaReportPedido(item: any) {
  egresosService
    .generaReportPedido(item.id)
    .then((response) => {
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );
      window.open(url, "_blank");
    })
    .catch((e) => {
      console.log("Fatal " + e);
    });
}

function openDialogCotizacion(item: any) {
  idEgreso.value = item.id;
  cotizacionesDialog.value = true;
  emitter.emit("egresoEmitter", idEgreso.value);
  appStore.idEgreso = idEgreso.value;
}

function closeCotizaciones() {
  cotizacionesDialog.value = false;
}
</script>
