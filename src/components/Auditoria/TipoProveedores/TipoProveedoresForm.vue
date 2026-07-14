<template>
  <v-card>
    <v-card-title>Agregar Tipo Proveedor</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="tipoProveedoresForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="12">
            <v-text-field
              v-model="tipoProveedor.descripcion"
              label="Descripción"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              required
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <v-btn color="success" @click="save()"> Guardar </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { TipoProveedores } from "@/class/Auditoria/TipoProveedor/TipoProveedor";
import { TipoProveedoresService } from "@/services/Auditoria/TipoProveedores/TipoProveedoresService";
import Rules from "@/class/Facturacion/Rules";

const emits = defineEmits(["tipoProveedorChange"]);

const rules = new Rules();

const tipoProveedor = ref<TipoProveedores>(new TipoProveedores());
const tipoProveedoresService = new TipoProveedoresService();

const tipoProveedoresForm: any = ref(null);

async function save() {
  const { valid } = await tipoProveedoresForm.value.validate();
  if (valid) {
    tipoProveedoresService
      .save(tipoProveedor.value)
      .then(() => {
        emits("tipoProveedorChange");
      })
      .catch((e) => {
        console.log("Fatal " + e);
      });
  }
}
</script>
