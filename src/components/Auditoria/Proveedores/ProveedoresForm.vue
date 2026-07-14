<template>
  <v-card>
    <v-card-title
      >{{ props.idProveedor != null ? "Editar" : "Agregar" }} un
      Proveedor</v-card-title
    >
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="proveedoresForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col
            class="d-flex justify-end"
            v-if="props.idProveedor != null"
            cols="12"
          >
            <v-switch
              v-model="proveedores.status"
              color="primary"
              label="Estatus"
              hide-details
              inset
            ></v-switch>
          </v-col>
          <v-col cols="12">
            <v-text-field
              label="Nombre"
              variant="outlined"
              density="compact"
              v-model="proveedores.nombre"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field
              label="Dirección"
              variant="outlined"
              density="compact"
              v-model="proveedores.direccion"
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field
              label="Telefono"
              variant="outlined"
              density="compact"
              v-model="proveedores.telefono"
              :rules="[rules.numero]"
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field
              label="RFC"
              variant="outlined"
              density="compact"
              v-model="proveedores.rfc"
            ></v-text-field>
          </v-col>
          <v-col class="d-flex" cols="12">
            <v-autocomplete
              :items="tipoProveedoresList"
              v-model="tipoProveedorSelected"
              variant="outlined"
              density="compact"
              label="Tipo de proveedor"
              item-title="descripcion"
              item-value="id"
              :rules="[rules.requerido]"
              required
            ></v-autocomplete>
            <v-btn
              class="ml-2"
              color="primary"
              @click="openTipoProveedorFormDialog()"
            >
              <v-icon> mdi-plus </v-icon>
            </v-btn>
          </v-col>
          <v-col class="d-flex justify-end">
            <v-btn color="success" @click="saveOrUpdate()">Guardar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
  <v-dialog v-model="loaderDialog">
    <Loader></Loader>
  </v-dialog>

  <v-dialog v-model="tipoProveedorFormDialog" width="500">
    <TipoProveedoresForm
      @tipoProveedorChange="tipoProveedorChange"
    ></TipoProveedoresForm>
  </v-dialog>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ProveedoresService } from "@/services/Auditoria/Proveedores/ProveedoresService";
import { Proveedores } from "@/class/Auditoria/Proveedores/Proveedores";
import Rules from "@/class/Facturacion/Rules";
import Loader from "../Loader/Loader.vue";
import { TipoProveedores } from "@/class/Auditoria/TipoProveedor/TipoProveedor";
import { TipoProveedoresService } from "@/services/Auditoria/TipoProveedores/TipoProveedoresService";
import TipoProveedoresForm from "../TipoProveedores/TipoProveedoresForm.vue";

const props = defineProps({
  idProveedor: {
    type: [Number, null],
    required: true,
  },
});
const emits = defineEmits(["proveedoresChange"]);

const rules = new Rules();

const tipoProveedoresService = new TipoProveedoresService();
const proveedoresService = new ProveedoresService();
const proveedoresForm: any = ref(null);
const proveedores = ref<Proveedores>(new Proveedores());
const loaderDialog = ref(false);
const tipoProveedorFormDialog = ref(false);
const tipoProveedoresList: any = ref([]);
const tipoProveedorSelected: any = ref(null);

onMounted(() => {
  getTipoProveedoresList();
  if (props.idProveedor != null) {
    proveedores.value.id = props.idProveedor;
    findById(props.idProveedor);
  }
});

function getTipoProveedoresList() {
  loaderDialog.value = true;
  tipoProveedoresService
    .findAllByStatus()
    .then((response) => {
      tipoProveedoresList.value = response.data;
      loaderDialog.value = false;
    })
    .catch((e) => {
      console.log("Fatal " + e);
      loaderDialog.value = false;
    });
}

async function saveOrUpdate() {
  const { valid } = await proveedoresForm.value.validate();
  if (valid) {
    loaderDialog.value = true;

    proveedores.value.idTipoProveedor = {
      id: tipoProveedorSelected.value,
    } as TipoProveedores;

    const saveOrUpdate =
      props.idProveedor != null
        ? proveedoresService.update(proveedores.value)
        : proveedoresService.save(proveedores.value);

    saveOrUpdate
      .then(() => {})
      .catch((e) => {
        console.log("Fatal " + e);
      })
      .finally(() => {
        loaderDialog.value = false;
        emits("proveedoresChange");
        proveedores.value = new Proveedores();
      });
  }
}

function findById(idProveedor: number) {
  proveedoresService
    .findById(idProveedor)
    .then((response) => {
      proveedores.value = response.data;
      tipoProveedorSelected.value = response.data.idTipoProveedor.id;
    })
    .catch((e) => {
      console.log("Fatal " + e);
    });
}

function openTipoProveedorFormDialog() {
  tipoProveedorFormDialog.value = true;
}

function tipoProveedorChange() {
  tipoProveedorFormDialog.value = false;
  getTipoProveedoresList();
}
</script>
