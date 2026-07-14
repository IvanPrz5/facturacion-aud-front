<template>
  <v-card>
    <v-card-title>Registro de Organigrama {{ props.año }}</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="organigramaDetalleForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="12">
            <v-text-field
              density="compact"
              label="Nombre(s) y Apellidos"
              v-model="formObj.nombre"
              variant="outlined"
              :rules="[rules.requerido]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex" v-if="!props.organigramaDetalle.id">
            <v-autocomplete
              density="compact"
              v-model="formObj.idOrganigrama.id"
              label="Cargos Disponibles"
              :items="items"
              item-value="id"
              item-title="descripcion"
              variant="outlined"
              :rules="[rules.requerido]"
            ></v-autocomplete>
            <v-btn
              class="ml-2"
              color="primary"
              size="small"
              height="64%"
              @click="open"
            >
              <v-icon size="large">mdi-plus</v-icon>
            </v-btn>
          </v-col>
          <v-col cols="12" v-if="props.organigramaDetalle.id">
            <v-switch
              color="primary"
              label="Status"
              hide-details
              inset
              v-model="formObj.status"
            ></v-switch>
          </v-col>
          <v-col class="d-flex justify-end">
            <v-btn class="mx-3" color="indigo">Limpiar</v-btn>
            <v-btn color="success" @click="save">Guardar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
  <v-dialog v-model="organigramaDialog" width="600">
    <OrganigramaForm @close="close"></OrganigramaForm>
  </v-dialog>
</template>

<script lang="ts" setup>
import { onMounted, PropType, ref } from "vue";

import { OrganigramaDetalleService } from "@/services/Auditoria/OrganigramaDetalle/OrganigramaDetalleService";
import { OrganigramaDetalle } from "@/class/Auditoria/OrganigramaDetalle/OrganigramaDetalle";
import { storeApp } from "@/store/app";
import { Organigrama } from "@/class/Auditoria/Organigrama/Organigrama";
import { OrganigramaService } from "@/services/Auditoria/Organigrama/OrganigramaService";
import OrganigramaForm from "../Organigrama/OrganigramaForm.vue";
import Rules from "@/class/Facturacion/Rules";

const organigramaService = new OrganigramaService();
const organigramaDetalleService = new OrganigramaDetalleService();
const _organigramaDetalle = new OrganigramaDetalle();

const props = defineProps({
  organigramaDetalle: {
    type: Object as PropType<OrganigramaDetalle>,
    required: true,
  },
  año: {
    type: Number,
    required: true,
  },
});
const emits = defineEmits(["close"]);

const appStore = storeApp();
const rules = new Rules();
const formObj = ref({
  nombre: "",
  idOrganigrama: {
    id: null,
  },
  status: true,
  año: props.año,
});
const items = ref<Organigrama[]>([]);
const organigramaDialog = ref(false);
const organigramaDetalleForm: any = ref(null);

onMounted(() => {
  if (props.organigramaDetalle.id) {
    formObj.value.nombre = props.organigramaDetalle.nombre;
    console.log(props.organigramaDetalle);
  }
  if (props.año) {
    getData();
  }
});

function getData() {
  organigramaService
    .getNoAsignados(props.año, appStore.empresa.id)
    .then((response) => {
      items.value = response.data;
    });
}

async function save() {
  const { valid } = await organigramaDetalleForm.value.validate();
  if(valid){
    _organigramaDetalle.idEmpresa = appStore.empresa;
    const saveOrUpdate = props.organigramaDetalle.id
      ? organigramaDetalleService.update(
          Object.assign(props.organigramaDetalle, formObj.value)
        )
      : organigramaDetalleService.save(
          Object.assign(_organigramaDetalle, formObj.value)
        );

    saveOrUpdate
      .then(() => {
        emits("close");
      })
      .catch(() => {});
  }
}

function open() {
  organigramaDialog.value = true;
}

function close() {
  organigramaDialog.value = false;
  getData();
}
</script>
