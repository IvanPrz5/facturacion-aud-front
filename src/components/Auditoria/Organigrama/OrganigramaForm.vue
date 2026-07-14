<template>
  <v-card>
    <v-card-title>Agregar Cargo</v-card-title>
    <v-divider></v-divider>
    <v-card-text>
      <v-form ref="organigramaForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col cols="12">
            <v-text-field
              variant="outlined"
              label="Descripcion del cargo"
              density="compact"
              v-model="_organigrama.descripcion"
              :rules="[rules.requerido]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <v-btn color="success" @click="save" size="small">Guardar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
import { Organigrama } from "@/class/Auditoria/Organigrama/Organigrama";
import Rules from "@/class/Facturacion/Rules";
import { OrganigramaService } from "@/services/Auditoria/Organigrama/OrganigramaService";
import { ref } from "vue";

const organigramaService = new OrganigramaService();
//const egreso = ref<Egreso>(new Egreso());
const _organigrama = ref<Organigrama>(new Organigrama());

const emits = defineEmits(["close"]);

const rules = new Rules();
const organigramaForm: any = ref(null)

async function save() {
  const { valid } = await organigramaForm.value.validate();
  if(valid){
    organigramaService.save(_organigrama.value).then(() => {
      emits("close");
    });
  }
}
</script>
