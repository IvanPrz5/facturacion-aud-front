<template>
  <v-card>
    <v-card-title class="d-flex">
      Configuración de Formato Proveedor
    </v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="finalConfigurationForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="8">
            <v-switch
              v-model="configConceptos"
              color="primary"
              label="Configurar Por Conceptos"
              hide-details
              inset
            ></v-switch>
          </v-col>
          <v-col cols="4">
            <v-checkbox
              v-model="configGlobalOrPerso"
              :label="`Configuración ${textCheckbox}`"
              @update:model-value="cambiarTextoSwitch"
            ></v-checkbox>
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model="folio"
              label="Folio Sugerido"
              variant="outlined"
              density="compact"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row v-if="configConceptos === false" no-gutters>
          <v-col cols="6" class="pr-2">
            <v-text-field
              v-model="diasRestar"
              label="Dias a restar"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="6" class="pr-2">
            <v-text-field
              v-model="porcentajeSumar"
              label="Porcentaje a sumar"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="6"></v-col>
          <v-col cols="6" class="mb-5 d-flex justify-center"> </v-col>
          <v-col cols="6"></v-col>
          <v-col cols="2" class="pr-2">
            <v-text-field
              v-model="ivaDefault"
              label="IVA"
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="2" class="pr-2">
            <v-text-field
              v-model="subTotalDefault"
              label="SubTotal"
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="2">
            <v-text-field
              v-model="totalDefault"
              label="Total  "
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <v-btn color="success" @click="save()">Guardar</v-btn>
          </v-col>
        </v-row>
        <v-row
          v-if="configConceptos === true && egreso != null"
          class="mt-2"
          no-gutters
        >
          <v-col cols="12">
            <v-text-field
              v-model="diasRestar"
              label="Dias a restar"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col
            v-for="(item, i) in egreso.egresosConceptosList"
            :key="i"
            class="d-flex ga-3"
            cols="12"
          >
            <div style="width: 80px; display: flex; flex-direction: column; text-align: center;">
              <p style="font-size: 11px;">Cantidad</p>
              <p>{{ item.cantidad }}</p>
            </div>
            <v-text-field
              v-model="item.descripcion"
              label="Descripción"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
            <v-text-field
              v-model="item.importe"
              label="Importe"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-divider class="mb-5"></v-divider>
          <v-col cols="6"></v-col>
          <v-col>
            <v-text-field
              v-model="iva"
              label="IVA"
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>
          <v-col>
            <v-text-field
              v-model="subTotalManual"
              label="Sub Total"
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>
          <v-col>
            <v-text-field
              v-model="totalManual"
              label="Total"
              variant="plain"
              density="compact"
              readonly
            ></v-text-field>
          </v-col>

          <v-col cols="12" class="d-flex justify-end">
            <v-btn color="success" @click="save()">Guardar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
    <div style="display: none">
      {{ auxImpManual }}
    </div>
  </v-card>
  <v-dialog v-model="loaderDialog">
    <Loader></Loader>
  </v-dialog>
</template>

<script lang="ts" setup>
import { watchEffect, onMounted, ref, computed } from "vue";
import "@vuepic/vue-datepicker/dist/main.css";
import { EgresosService } from "@/services/Auditoria/Egresos/EgresosService";
import Loader from "../Loader/Loader.vue";
import { storeApp } from "@/store/app";
import { ConfiguracionFormatoService } from "@/services/Auditoria/ConfiguracionFormato/ConfiguracionFormatoService";
import Rules from "@/class/Facturacion/Rules";
//import { FormatosGeneradosService } from "@/services/Auditoria/FormatosGenerados/FormatosGeneradosService";

const props = defineProps({
  idProveedor: {
    type: [Number, null],
    required: true,
  },
  idFormato: {
    type: [Number, null],
    required: true,
  },
});
const emits = defineEmits(["configFormatoCotizacionChange"]);

const rules = new Rules();
const appStore = storeApp();

const configuracionFormatoService = new ConfiguracionFormatoService();
const egresosService = new EgresosService();
//const formatosGenerados = new FormatosGeneradosService();

const configConceptos = ref(false);
const loaderDialog = ref(false);
const idEgreso = ref(null);
const egreso: any = ref();
const iva = ref();
const subTotalManual = ref();
const totalManual = ref();
const totalInicial = ref(350); // Cantidad inicial fija
const totalDefault = ref(totalInicial.value); // Esta puede cambiar si el usuario la edita
const porcentajeSumar = ref(2); // Ejemplo: 10%
const subTotalDefault = ref(0);
const ivaDefault = ref(0);
const diasRestar = ref(0);
const configGlobalOrPerso = ref(false);
const textCheckbox = ref("");
const folio = ref();
const finalConfigurationForm: any = ref(null);

onMounted(() => {
  idEgreso.value = appStore.idEgreso;
  if (idEgreso.value) {
    getConceptosEgresosList(idEgreso.value);
    //getFolioSugeridoByEgreso(idEgreso.value);
  }
  findConfigurationFomatoByProveedorAndEmpresa();
});

watchEffect(() => {
  const totalSumar = totalInicial.value * (porcentajeSumar.value / 100);
  const totalNuevo = totalInicial.value + totalSumar; // SIEMPRE usa totalInicial

  const subtotal = totalNuevo / (1 + 0.16);
  const iva = totalNuevo - subtotal;

  subTotalDefault.value = Number(subtotal.toFixed(2));
  ivaDefault.value = Number(iva.toFixed(2));
  totalDefault.value = Number(totalNuevo.toFixed(2)); // Se muestra pero no se usa en cálculos
});

const auxImpManual = computed(() => {
  let totalAux = 0;
  if (egreso.value) {
    for (let i = 0; i < egreso.value.egresosConceptosList.length; i++) {
      if (egreso.value.egresosConceptosList[i].importe != null) {
        totalAux += Number(egreso.value.egresosConceptosList[i].importe);
      }
    }
  }
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  subTotalManual.value = totalAux.toFixed(2);
  const cantIva = totalAux * 0.16;
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  iva.value = Math.round(cantIva * 100) / 100;
  const totalTemp = totalAux + cantIva;
  // eslint-disable-next-line vue/no-side-effects-in-computed-properties
  totalManual.value = Math.round(totalTemp * 100) / 100;

  return totalManual.value.toFixed(2);
});

function getConceptosEgresosList(id: number) {
  egresosService
    .findById(id)
    .then((response) => {
      egreso.value = response.data;
      totalInicial.value = response.data.total;
      totalManual.value = response.data.total;
      /* 
      totalDefault.value = response.data.total;
      fechaInicio.value = response.data.fechaFactura; */
    })
    .catch((e) => {
      console.log(e);
    });
}

async function save() {
  const { valid } = await finalConfigurationForm.value.validate();
  if (valid) {
    const obj = {
      diasRestar: diasRestar.value,
      porcentajeSumar: porcentajeSumar.value,
      folio: folio.value,
      isGlobal: false,
      configuracionPorConceptos: configConceptos.value,
      conceptosManualConfig: egreso.value.egresosConceptosList,
    };
    emits("configFormatoCotizacionChange", obj);
  }
}

function findConfigurationFomatoByProveedorAndEmpresa() {
  if (appStore.empresa.id && props.idProveedor) {
    loaderDialog.value = true;
    configuracionFormatoService
      .findConfigurationFomatoByProveedorAndEmpresa(
        appStore.empresa.id,
        props.idProveedor
      )
      .then((response) => {
        if (!response.data.error) {
          diasRestar.value = response.data.diasRestar;
          porcentajeSumar.value = response.data.porcentajeSumar;
          configGlobalOrPerso.value = true;
          textCheckbox.value = "Personalizada";
        } else {
          configGlobalOrPerso.value = false;
          textCheckbox.value = "Global";
        }
        loaderDialog.value = false;
      })
      .catch((e) => {
        loaderDialog.value = false;
        console.log(e);
      });
  }
}

function getConfigurationGeneralByEmpresa() {
  if (appStore.empresa) {
    loaderDialog.value = true;
    configuracionFormatoService
      .findConfigurationGeneral(appStore.empresa.id)
      .then((response) => {
        if (!response.data.error) {
          diasRestar.value = response.data.diasRestar;
          porcentajeSumar.value = response.data.porcentajeSumar;
          textCheckbox.value = "Global";
          loaderDialog.value = false;
        } else {
          diasRestar.value = 0;
          porcentajeSumar.value = 1;
          textCheckbox.value = "Global";
          loaderDialog.value = false;
        }
      })
      .catch((e) => {
        console.log("Fatal " + e);
      });
  }
}

/* function getFolioSugeridoByEgreso(idEgreso: number){
  formatosGenerados.getFolioSugeridoByEgreso(idEgreso)
    .then((response) => {
      folio.value = response.data.folio;
    })
    .catch((e) => {
      console.log("Fatal" + e);
    })
} */

function cambiarTextoSwitch() {
  if (configGlobalOrPerso.value == true) {
    findConfigurationFomatoByProveedorAndEmpresa();
  } else {
    getConfigurationGeneralByEmpresa();
  }
}
</script>

<style scoped>
.custom-text-center input {
  text-align: center !important;  /* Asegura la alineación al centro */
}
</style>