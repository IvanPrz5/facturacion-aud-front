<template>
  <v-container>
    <v-card>
      <v-card-title>
        <v-row no-gutters class="mt-3">
          <v-col cols="12" md="9">
            <v-btn color="success" @click="openProveedoresListDialog()">
              <v-icon> mdi-plus </v-icon>
            </v-btn>
            Cotizaciones
          </v-col>
        </v-row>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row no-gutters>
          <v-col v-for="(item, i) in formatosList" :key="i" cols="4">
            <v-card class="mx-2 my-2">
              <v-card-text>
                <v-row no-gutters>
                  <v-col class="d-flex ga-2">
                    <v-chip color="primary">{{
                      item.formatosSelected.nombre
                    }}</v-chip>
                    <v-btn
                      variant="tonal"
                      size="small"
                      color="secondary"
                      @click="editConfiguration(item)"
                    >
                      <v-icon> mdi-cog </v-icon>
                    </v-btn>
                    <v-btn
                      variant="tonal"
                      size="small"
                      color="error"
                      @click="eliminarFormato(item)"
                    >
                      <v-icon> mdi-delete </v-icon>
                    </v-btn>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
          <v-divider></v-divider>
          <v-col cols="12" class="d-flex justify-end mt-2">
            <v-btn class="mr-2" color="error" @click="cancelar()">Cancelar</v-btn>
            <v-btn
              v-if="formatosList.length > 0"
              color="success"
              @click="generarFormatos()"
              >Generar</v-btn
            >
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-dialog persistent v-model="loaderDialog">
      <Loader></Loader>
    </v-dialog>
    <v-dialog v-model="proveedoresListDialog" width="1400">
      <ProveedoresList @formatoSelected="formatoSelected"></ProveedoresList>
    </v-dialog>
    <v-dialog v-model="configurationFormatDialog" width="900">
      <FinalConfigurationFormat
        :idProveedor="idProveedor"
        :idFormato="idFormato"
        @configFormatoCotizacionChange="configFormatoCotizacionChange"
      ></FinalConfigurationFormat>
    </v-dialog>
    <v-snackbar v-model="showAlertDialog" :color="colorAlert" :timeout="2000">
      {{ textAlert }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { FormatosCotizacionesService } from "@/services/Auditoria/FormatosCotizaciones/FormatosCotizacionesService";
import Loader from "@/components/Auditoria/Loader/Loader.vue";
import ProveedoresList from "@/components/Auditoria/Proveedores/ProveedoresList.vue";
import FinalConfigurationFormat from "@/components/Auditoria/FormatosCotizaciones/FinalConfigurationFormat.vue";
import { storeApp } from "@/store/app";

const appStore = storeApp();

const props = defineProps({
  idEgreso: {
    type: [Number, null],
    required: true,
  },
});
const emits = defineEmits(["closeCotizaciones"]);

const formatoCotizacionesService = new FormatosCotizacionesService();

const formatosList: any = ref([]);
const loaderDialog = ref(false);
const proveedoresListDialog = ref(false);
const configurationFormatDialog = ref(false);
const idProveedor = ref(null);
const idFormato = ref(null);
const indexEdit = ref(null);
const textAlert = ref("");
const colorAlert = ref("success");
const showAlertDialog = ref(false);

onMounted(() => {
  //getTipoProveedoresList();
  if (formatosList.value.length < 1) {
    proveedoresListDialog.value = true;
  }
});

function generarFormatos() {
  if (formatosList.value) {
    loaderDialog.value = true;
    //formatosList.value.idEmpresa = appStore.empresa.id;
    formatoCotizacionesService
      .generateFormat(props.idEgreso, appStore.empresa.id, formatosList.value)
      .then((response) => {
        let url = window.URL.createObjectURL(new Blob([response.data]));
        let link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "reports" + ".zip");
        document.body.appendChild(link);
        link.click();
        loaderDialog.value = false;
      })
      .catch((e) => {
        loaderDialog.value = false;
        console.log("Fatal " + e);
      });
  }
}

function editConfiguration(item: any) {
  indexEdit.value = formatosList.value.indexOf(item);
  idFormato.value = item.formatosSelected.id;
  idProveedor.value = item.formatosSelected.idProveedor;
  configurationFormatDialog.value = true;
}

function openProveedoresListDialog() {
  proveedoresListDialog.value = true;
}

function formatoSelected(formato: any) {
  formatosList.value = formato;

  /* const index = formatosList.value.findIndex(
    (item: any) => JSON.stringify(item) === JSON.stringify(formato)
  );
  if (index === -1) {
    formatosList.value.push(formato);
    showAlert("Se añadio correctamente", "success");
  } else {
    formatosList.value.splice(index, 1);
    showAlert("Se elimino correctamente", "error");
  } */
}

function eliminarFormato(item: any) {
  const index = formatosList.value.indexOf(item);
  formatosList.value.splice(index, 1);
}

function configFormatoCotizacionChange(obj: any) {
  configurationFormatDialog.value = false;
  if (indexEdit.value != null) {
    formatosList.value[indexEdit.value].config = obj;
  }
}

function cancelar(){
  emits("closeCotizaciones")
}

/* function showAlert(content: string, color: string) {
  showAlertDialog.value = true;
  textAlert.value = content;
  colorAlert.value = color;
} */
</script>
