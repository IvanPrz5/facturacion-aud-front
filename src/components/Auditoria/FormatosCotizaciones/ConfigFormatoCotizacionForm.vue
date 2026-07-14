<template>
  <v-card>
    <v-card-title class="d-flex">
      Configuración de Formato Proveedor
    </v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="empresaForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="8"> </v-col>
          <v-col cols="4">
            <v-checkbox
              v-model="configGlobalOrPerso"
              :label="`Configuración ${textCheckbox}`"
              @update:model-value="cambiarTextoSwitch"
            ></v-checkbox>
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
          <v-col cols="6" class="mb-5 d-flex justify-center">
            <label>Demostración</label>
          </v-col>
          <v-col cols="6"></v-col>
          <v-col cols="2" class="pr-2">
            <v-text-field
              v-model="ivaDefault"
              label="IVA"
              variant="plain"
              density="compact"
            ></v-text-field>
          </v-col>
          <v-col cols="2" class="pr-2">
            <v-text-field
              v-model="subTotalDefault"
              label="SubTotal"
              variant="plain"
              density="compact"
            ></v-text-field>
          </v-col>
          <v-col cols="2">
            <v-text-field
              v-model="totalDefault"
              label="Total  "
              variant="plain"
              density="compact"
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <v-btn color="success" @click="save()">Guardar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
  <v-dialog v-model="loaderDialog">
    <Loader></Loader>
  </v-dialog>
</template>

<script lang="ts" setup>
import { watchEffect, onMounted, ref } from "vue";
import "@vuepic/vue-datepicker/dist/main.css";
import Loader from "../Loader/Loader.vue";
import { storeApp } from "@/store/app";
import { ConfiguracionFormatoService } from "@/services/Auditoria/ConfiguracionFormato/ConfiguracionFormatoService";
import Rules from "@/class/Facturacion/Rules";

const props = defineProps({
  idProveedor: {
    type: [Number, null],
    required: true,
  },
});
const emits = defineEmits(["configFormatoCotizacionChange"]);

const rules = new Rules();
const appStore = storeApp();
const configuracionFormatoService = new ConfiguracionFormatoService();

const configConceptos = ref(false);
const loaderDialog = ref(false);

const totalInicial = ref(350); // Cantidad inicial fija
const totalDefault = ref(totalInicial.value); // Esta puede cambiar si el usuario la edita
const porcentajeSumar = ref(10); // Ejemplo: 10%
const subTotalDefault = ref(0);
const ivaDefault = ref(0);

const diasRestar = ref(0);
const configGlobalOrPerso = ref(false);
const textCheckbox = ref("");
const idConfigura = ref();

onMounted(() => {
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

function save() {
  loaderDialog.value = true;
  const obj = {
    diasRestar: diasRestar.value,
    porcentajeSumar: porcentajeSumar.value,
    isGlobal: false,
    idProveedor: { id: props.idProveedor },
    idEmpresa: { id: appStore.empresa.id },
    id: idConfigura.value != null ? idConfigura.value : null
  };
  configuracionFormatoService
    .saveOrUpdate(obj)
    .then(() => {
      emits("configFormatoCotizacionChange");
      loaderDialog.value = false;
    })
    .catch((e) => {
      loaderDialog.value = false;
      console.log(e);
    });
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
          idConfigura.value = response.data.id;
        } else {
          configGlobalOrPerso.value = false;
          textCheckbox.value = "Global";
          idConfigura.value = null;
          getConfigurationGeneralByEmpresa();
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
          diasRestar.value = response.data.diasRestar;
          porcentajeSumar.value = response.data.porcentajeSumar;
          textCheckbox.value = "Global";
          loaderDialog.value = false;
        }
      })
      .catch((e) => {
        console.log("Fatal " + e);
      });
  }
}


function cambiarTextoSwitch() {
  if (configGlobalOrPerso.value == true) {
    findConfigurationFomatoByProveedorAndEmpresa();
  } else {
    getConfigurationGeneralByEmpresa();
  }
}
</script>
