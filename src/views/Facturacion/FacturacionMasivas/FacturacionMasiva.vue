<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex">
        Facturación con archivo excel
        <v-divider class="mx-3" inset vertical></v-divider>
        <v-btn
          prepend-icon="mdi-file-download"
          color="primary"
          @click="descargaFormatoFacturasLayout()"
        >
          Descargar Formato
        </v-btn>
        <v-divider class="mx-3" inset vertical></v-divider>
        <v-btn
          prepend-icon="mdi-file-upload"
          color="success"
          @click="openImpFacDialog()"
        >
          Subir Formato
        </v-btn>
        <v-spacer></v-spacer>
        <v-divider class="mx-3" inset vertical></v-divider>
        <v-btn
          v-if="showButtonRecursos()"
          color="indigo"
          prepend-icon="mdi-folder-zip"
          @click="descargarArchivos()"
        >
          Descargar archivos
        </v-btn>
        <v-divider class="mx-3" inset vertical></v-divider>
        <v-btn
          v-if="desserts.length > 0"
          color="warning"
          prepend-icon="mdi-bell"
          @click="timbraDatosFacuraList()"
        >
          Timbrar
        </v-btn>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="desserts"
          :search="search"
          item-value="datosReceptor"
          density="compact"
          class="text-caption"
          items-per-page="-1"
          hide-default-footer
          show-expand
        >
          <template v-slot:[`item.statusTimbrado`]="{ item }: { item: any }">
            <img
              v-if="item.statusTimbrado == 0"
              alt="check"
              src="/check.png"
              class="tim-img-control"
            />
            <img v-else alt="error" src="/error.png" class="tim-img-control" />
          </template>
          <template v-slot:[`item.actions`]="{ item, index }">
            <v-btn
              v-if="item.statusTimbrado == 1 || item.statusTimbrado == null"
              color="warning"
              size="small"
              variant="tonal"
              class="mr-2"
              @click="timbraDatoFacturaOptional(item, index)"
            >
              <v-icon>mdi-bell</v-icon>
            </v-btn>
            <v-btn
              v-if="item.statusTimbrado == 1"
              color="error"
              size="small"
              variant="tonal"
              class="mr-2"
              @click="openDialogMsgError(item)"
            >
              <v-icon>mdi-information-outline</v-icon>
            </v-btn>
            <v-btn
              v-if="item.statusTimbrado == 0"
              color="info"
              size="small"
              variant="tonal"
              class="mr-2"
              @click="descargaZipIndividual(item)"
            >
              <v-icon> mdi-folder-zip </v-icon>
            </v-btn>
          </template>
          <template
            v-slot:item.data-table-expand="{
              internalItem,
              isExpanded,
              toggleExpand,
            }"
          >
            <v-btn
              :append-icon="
                isExpanded(internalItem) ? 'mdi-chevron-up' : 'mdi-chevron-down'
              "
              size="small"
              variant="text"
              slim
              @click="toggleExpand(internalItem)"
            ></v-btn>
          </template>
          <template v-slot:expanded-row="{ columns, item }">
            <tr>
              <td :colspan="columns.length">
                <v-sheet>
                  <v-table density="compact" class="text-caption">
                    <thead class="bg-surface-light">
                      <tr>
                        <th>Clave</th>
                        <th>Unidad</th>
                        <th>Descripción</th>
                        <th>Cantidad</th>
                        <th>Valor Unitario</th>
                        <th>Descuento</th>
                        <th>Importe</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        class="bg-blue-grey-lighten-1"
                        v-for="concepto in item.datosConcepto"
                        :key="concepto.id"
                      >
                        <td class="py-2">
                          {{ concepto.idClaveProdServ.substring(0, 6) }}
                          -
                          {{ concepto.claveProdServDesc.substring(0, 10) }}
                          ...
                        </td>
                        <td class="py-2">
                          {{ concepto.idClaveUnidad.substring(0, 6) }}
                          -
                          {{ concepto.unidad.substring(0, 10) }}
                          ...
                        </td>
                        <td class="py-2">{{ concepto.descripcion }}</td>
                        <td class="py-2">{{ concepto.cantidad }}</td>
                        <td class="py-2">$ {{ concepto.valorUnitario }}</td>
                        <td class="py-2">$ {{ concepto.descuento }}</td>
                        <td class="py-2">$ {{ concepto.importe }}</td>
                      </tr>
                    </tbody>
                  </v-table>
                </v-sheet>
              </td>
            </tr>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <v-dialog v-model="dialogImpFactura" width="600">
      <v-card>
        <v-card-title>Importar Excel</v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-row no-gutters>
            <v-col cols="12">
              <v-file-input
                label="Seleccionar archivo"
                density="compact"
                variant="outlined"
                v-model="file"
              ></v-file-input>
            </v-col>
            <v-divider></v-divider>
            <v-col class="d-flex justify-end" cols="12">
              <v-btn
                class="mt-3"
                color="success"
                @click="procesaExcelFacturacionMasiva()"
                >Aceptar</v-btn
              >
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogLoader" width="320" persistent>
      <v-progress-circular
        color="teal"
        :size="100"
        :width="15"
        indeterminate
      ></v-progress-circular>
    </v-dialog>
    <v-dialog v-model="dialogError" width="500">
      <v-card title="Error">
        <v-card-text>
          {{ msgError }}
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogErroresPreTimbrado" width="900">
      <FacturacionMasivaErrores
        :errores-pre-timbrado="erroresPreTimbrado"
      ></FacturacionMasivaErrores>
    </v-dialog>
  </v-container>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { FacturaMasivaExcelService } from "@/services/Facturacion/FacturaMasivaExcelService";
import { storeApp } from "@/store/app";
import FacturacionMasivaErrores from "./FacturacionMasivaErrores.vue";

const facturaMasivaExcelService = new FacturaMasivaExcelService();

const appStore = storeApp();
const headers = ref([
  { title: "Tipo Comprobante", key: "datosComprobante.descTipoComprobante" },
  { title: "Forma Pago", key: "datosComprobante.descFormaPago" },
  { title: "Metodo Pago", key: "datosComprobante.descMetodoPago" },
  { title: "Lugar Expedicion", key: "datosComprobante.lugarExpedicion" },
  { title: "Receptor Nombre", key: "datosReceptor.nombre" },
  { title: "Receptor RFC", key: "datosReceptor.rfc" },
  { title: "Cod. Postal", key: "datosReceptor.domicilioFiscal" },
  { title: "Reg. Fiscal", key: "datosReceptor.descRegimenFiscal" },
  { title: "Uso Cfdi", key: "datosReceptor.descUsoCfdi" },
  { title: "Timbrado", key: "statusTimbrado" },
  { title: "Num. Celda", key: "numCelda" },
  { title: "Opciones", key: "actions" },
]);
const desserts = ref<any[]>([]);
const erroresPreTimbrado = ref<any[]>([]);
const search = ref("");
const file = ref();
const dialogImpFactura = ref(false);
const dialogLoader = ref(false);
const uuidUnico = ref(null);

const dialogError = ref(false);
const dialogErroresPreTimbrado = ref(false);
const msgError = ref("");

function timbraDatoFacturaOptional(item: any, index: number) {
  openLoaderDialog();
  facturaMasivaExcelService
    .timbraDatoFacturaOptional(item)
    .then((response) => {
      if (response.data) {
        desserts.value[index] = response.data;
      }
      closeLoaderDialog();
    })
    .catch(() => {
      closeLoaderDialog();
    });
}

async function descargaFormatoFacturasLayout() {
  openLoaderDialog();
  await obtieneUuidUnico();
  const response =
    await facturaMasivaExcelService.descargaFormatoFacturasLayout();

  if (response.data && uuidUnico.value) {
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "FF_" + uuidUnico.value + ".xlsx");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  closeLoaderDialog();
}

function procesaExcelFacturacionMasiva() {
  if (appStore.empresa.id && file.value != null) {
    openLoaderDialog();
    facturaMasivaExcelService
      .procesaExcelFacturacionMasiva(appStore.empresa.id, file.value)
      .then((response) => {
        if (response.data && response.data.length > 0) {
          if (
            response.data[0].erroresList &&
            response.data[0].erroresList.length > 0
          ) {
            dialogErroresPreTimbrado.value = true;
            erroresPreTimbrado.value = response.data[0].erroresList;
          } else {
            desserts.value = response.data;
          }
        }

        closeImpDialog();
        closeLoaderDialog();
        file.value = null;
      })
      .catch(() => {
        closeImpDialog();
        closeLoaderDialog();
      });
  }
}

async function obtieneUuidUnico() {
  if (!appStore.empresa.id) return;

  uuidUnico.value = null;
  const response = await facturaMasivaExcelService.obtieneUuidUnico(
    appStore.empresa.id
  );
  uuidUnico.value = response.data;
}

function timbraDatosFacuraList() {
  if (desserts.value && desserts.value.length > 0) {
    openLoaderDialog();

    facturaMasivaExcelService
      .timbraDatosFacuraList(desserts.value)
      .then((response) => {
        closeLoaderDialog();
        desserts.value = response.data;
      })
      .catch(() => {
        closeLoaderDialog();
      });
  }
}

function showButtonRecursos() {
  if (desserts.value.length > 0) {
    console.log("entrando");
    for (let i = 0; i < desserts.value.length; i++) {
      if (
        desserts.value[i].statusTimbrado != null &&
        desserts.value[i].statusTimbrado == 0
      ) {
        return true;
      }
    }
    return false;
  }
}

function descargarArchivos() {
  if (appStore.empresa.id && desserts.value.length > 0) {
    openLoaderDialog();
    facturaMasivaExcelService
      .descargaArchivoMaestroZip(
        appStore.empresa.id,
        desserts.value[0].nombreArchivo,
        desserts.value
      )
      .then((response) => {
        const name = response.headers["content-disposition"]
          ? response.headers["content-disposition"]
          : "test.zip";

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", name);
        document.body.appendChild(link);
        link.click();

        closeLoaderDialog();
      })
      .catch((e) => {
        console.log(e);
        closeLoaderDialog();
      });
  }
}

function descargaZipIndividual(item: any) {
  if (appStore.empresa.id && item) {
    openLoaderDialog();
    facturaMasivaExcelService
      .descargaZipIndividual(appStore.empresa.id, item)
      .then((response) => {
        const name = response.headers["content-disposition"]
          ? response.headers["content-disposition"]
          : "test.zip";

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", name);
        document.body.appendChild(link);
        link.click();

        closeLoaderDialog();
      })
      .catch(() => {
        closeLoaderDialog();
      });
  }
}

function openDialogMsgError(item: any) {
  msgError.value = item.mensajeError;
  dialogError.value = true;
}

function openImpFacDialog() {
  dialogImpFactura.value = true;
}

function closeImpDialog() {
  dialogImpFactura.value = false;
}

function openLoaderDialog() {
  dialogLoader.value = true;
}

function closeLoaderDialog() {
  dialogLoader.value = false;
}
</script>

<style scoped>
.tim-img-control {
  height: 25px;
}
</style>
