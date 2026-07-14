<template>
  <v-card>
    <v-card-title>Formulario de Formato Cotización</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="formatoCotizacionForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col
            class="d-flex justify-end"
            v-if="props.idFormatoCotizacion != null"
            cols="12"
          >
            <v-switch
              v-model="formatoCotizacion.status"
              color="primary"
              label="Estatus"
              hide-details
              inset
            ></v-switch>
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model="formatoCotizacion.nombre"
              variant="outlined"
              density="compact"
              label="Nombre"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-file-input
              variant="outlined"
              density="compact"
              accept=".jasper,.doc,.docx"
              label="Carga tu formato"
              v-model="reporte"
              :rules="[rules.requerido]"
              required
            ></v-file-input>
          </v-col>
          <v-col class="d-flex justify-end">
            <v-btn color="success" @click="guardarReporte()"> Guardar </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { FormatosCotizacionesService } from "@/services/Auditoria/FormatosCotizaciones/FormatosCotizacionesService";
import { FormatosCotizaciones } from "@/class/Auditoria/FormatosCotizaciones/FormatosCotizaciones";
import Rules from "@/class/Facturacion/Rules";

const rules = new Rules();

const props = defineProps({
  idProveedor: {
    type: [Number, null],
    required: true,
  },
  idFormatoCotizacion: {
    type: [Number, null],
    required: true,
  },
});
const emits = defineEmits(["formatoCotizacionChange"]);

const formatoCotizacionesService = new FormatosCotizacionesService();
const formatoCotizacion = ref<FormatosCotizaciones>(new FormatosCotizaciones());
const reporte: any = ref(null);
const formatoCotizacionForm: any = ref(null);

onMounted(() => {
  if (props.idProveedor) {
    formatoCotizacion.value.idProveedor = { id: props.idProveedor };
  }
  if (props.idFormatoCotizacion) {
    formatoCotizacion.value.id = props.idFormatoCotizacion;
    findById(props.idFormatoCotizacion);
  }
});

function findById(id: number) {
  formatoCotizacionesService
    .findById(id)
    .then((response) => {
      formatoCotizacion.value = response.data;

      const blob = formatoCotizacion.value.archivoFormato;
      reporte.value = new File([blob], formatoCotizacion.value.nombreArchivo, {
        type: blob.type,
      });
    })
    .catch((e) => {
      console.log("Fatal " + e);
    });
}

async function guardarReporte() {
  const { valid } = await formatoCotizacionForm.value.validate();
  if (valid) {
    formatoCotizacionesService
      .guardarReporte(formatoCotizacion.value, reporte.value)
      .then(() => {
        emits("formatoCotizacionChange");
      })
      .catch((e) => {
        console.log("Fatal :" + e);
      });
  }
}
</script>
