<template>
  <v-card>
    <v-card-title>Agregar Concepto</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="conceptoForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="12" sm="12" md="6">
            <v-text-field
              v-model="obj.cantidad"
              variant="outlined"
              density="compact"
              label="Cantidad"
              class="pr-1"
              :rules="[rules.requerido, rules.numero]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="12" md="6">
            <v-text-field
              v-model="obj.importe"
              variant="outlined"
              density="compact"
              label="Importe"
              class="pl-1"
              :rules="[rules.requerido, rules.numero]"
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-textarea
              v-model="obj.descripcion"
              variant="outlined"
              density="compact"
              label="Descripcion"
              rows="5"
              auto-grow
              counter
              :rules="[
                rules.requerido,
                rules.maximoDeCaracteres(obj.descripcion, 250),
              ]"
            ></v-textarea>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <v-btn variant="outlined" color="success" @click="pushOrEdit">
              Agregar
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
import Rules from "@/class/Facturacion/Rules";
import { onMounted, ref } from "vue";

const props = defineProps({
  concepto: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["pushOrEdit"]);

const rules = new Rules();
const conceptoForm: any = ref(null);
const obj = ref({
  cantidad: null,
  importe: null,
  descripcion: "",
});

onMounted(() => {
  if (props.concepto.cantidad) {
    Object.assign(obj.value, props.concepto);
  }
});

async function pushOrEdit() {
  const { valid } = await conceptoForm.value.validate();
  if (valid) {
    emit("pushOrEdit", obj.value);
  }
}
</script>
