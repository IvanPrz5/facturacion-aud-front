<template>
  <v-card>
    <v-card-title> Registro de Egreso {{ props.anio }}</v-card-title>
    <v-divider></v-divider>
    <v-row no-gutters v-if="egreso.id === undefined">
      <v-col cols="12" class="d-flex justify-center mt-3">
        <v-btn
          @click="selectFile"
          class="text-none mx-2"
          color="purple"
          variant="outlined"
          rounded
        >
          <input
            ref="archivoInput"
            type="file"
            style="display: none"
            @change="onChangeFile($event)"
          />
          {{ xmlFileName === "" ? "Con Xml" : xmlFileName }}
        </v-btn>
        <v-btn
          class="text-none mx-2"
          color="warning"
          variant="outlined"
          rounded
          @click="noXmlSelected"
        >
          Sin Xml
        </v-btn>
      </v-col>
    </v-row>
    <div class="mt-3">
      <v-divider></v-divider>
    </div>
    <v-card-text v-if="xmlFileName != '' || noXml || egreso.id != undefined">
      <v-form ref="egresoForm" fast-fail @submit.prevent>
        <v-row no-gutters>
          <v-col
            cols="12"
            class="d-flex justify-end"
            v-if="egreso.id != undefined"
          >
            <v-switch
              color="primary"
              label="Estatus"
              hide-details
              inset
              v-model="egreso.status"
            ></v-switch>
          </v-col>
          <v-col cols="4" class="px-2">
            <v-select
              :items="egresosUtils.serviciosOrProductos"
              label="Producto o Servicio"
              variant="outlined"
              density="compact"
              v-model="egreso.servOrProd"
              :rules="[rules.requerido]"
              @update:model-value="updateSelect"
            ></v-select>
          </v-col>
          <v-col cols="8" class="px-2">
            <v-select
              :items="
                egreso.servOrProd === 'PRODUCTO'
                  ? egresosUtils.productos
                  : egresosUtils.servicios
              "
              label="Producto"
              variant="outlined"
              density="compact"
              v-model="egreso.asunto"
              :rules="[rules.requerido]"
            ></v-select>
          </v-col>
          <v-col v-if="egreso.asunto === 'OTROS'" cols="12" class="px-2">
            <v-text-field
              :label="'Ingresa nombre del ' + egreso.servOrProd"
              variant="outlined"
              density="compact"
              v-model="egreso.otros"
              :rules="[rules.requerido]"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="12" md="6" class="px-2">
            <v-text-field
              label="No. Oficio"
              variant="outlined"
              density="compact"
              v-model="egreso.numOficio"
              :rules="[rules.requerido]"
            ></v-text-field>
            <v-text-field
              label="Nombre Emisor"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              v-model="egreso.nombreEmisor"
            ></v-text-field>
            <v-text-field
              label="RFC Emisor"
              variant="outlined"
              density="compact"
              :rules="[rules.requerido]"
              v-model="egreso.rfcEmisor"
            ></v-text-field>
            <v-text-field
              label="Nombre Receptor"
              variant="outlined"
              density="compact"
              v-model="egreso.nombreReceptor"
              :rules="[rules.requerido]"
            ></v-text-field>
            <v-text-field
              label="RFC Receptor"
              variant="outlined"
              density="compact"
              v-model="egreso.rfcReceptor"
              :rules="[rules.requerido]"
            ></v-text-field>
            <v-text-field
              label="Total"
              variant="outlined"
              density="compact"
              v-model="egreso.total"
              :rules="[rules.requerido]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="6" class="px-2">
            <v-autocomplete
              label="Autorizo"
              variant="outlined"
              density="compact"
              :items="data"
              item-title="cargo"
              item-value="id"
              v-model="idAutorizo"
              return-object
              :rules="[rules.requerido]"
            >
            </v-autocomplete>
            <v-autocomplete
              label="Solicito"
              variant="outlined"
              density="compact"
              :items="data"
              item-title="cargo"
              item-value="id"
              v-model="idSolicito"
              return-object
              :rules="[rules.requerido]"
            >
            </v-autocomplete>
            <div class="d-flex">
              <v-select
                label="Tipo de Persona"
                variant="outlined"
                density="compact"
                class="pr-2"
                :items="egresosUtils.tipoPersona"
                v-model="egreso.tipoPersona"
                :rules="[rules.requerido]"
              ></v-select>
              <VueDatepicker
                v-model="egreso.fechaFactura"
                :format="egresosUtils.formatDate"
                locale="es-MX"
                :state="egreso.fechaFactura != null ? true : false"
                :dark="appStore.theme == 'dark' ? true : false"
                hide-input-icon
                style="width: 65%"
                placeholder="Llegada del proveedor"
                :rules="[rules.requerido]"
              />
            </div>

            <v-text-field
              label="Nombre Nominativo Del Proveedor"
              variant="outlined"
              density="compact"
              v-model="egreso.nombreEmisor"
              readonly
              :rules="[rules.requerido]"
            ></v-text-field>
            <v-text-field
              label="Nombre del Representante Legal Del Proveedor"
              variant="outlined"
              density="compact"
              v-model="egreso.representanteLegal"
              :rules="[rules.requerido]"
            ></v-text-field>
            <v-text-field
              label="UUID"
              variant="outlined"
              density="compact"
              v-model="egreso.uuid"
              readonly
              :rules="[rules.requerido]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" class="d-flex">
            <v-textarea
              class="mr-2"
              label="Financiamiento"
              variant="outlined"
              v-model="egreso.ramo"
            ></v-textarea>
            <v-textarea
              class="ml-2"
              label="Finalidad"
              variant="outlined"
              v-model="egreso.finalidad"
              :rules="[rules.requerido]"
            ></v-textarea>
          </v-col>
          <v-col cols="12">
            <v-card height="300" class="overflow-auto elevation-0">
              <v-card-title class="d-flex">
                Conceptos
                <v-spacer></v-spacer>
                <v-divider inset vertical class="mx-4"></v-divider>
                <v-btn
                  v-if="noXml"
                  variant="outlined"
                  color="success"
                  size="small"
                  @click="openDialogConcepto()"
                >
                  <v-icon> mdi-plus </v-icon>
                </v-btn>
              </v-card-title>
              <v-card-text>
                <v-data-table
                  :items="egreso.egresosConceptosList"
                  :headers="headers"
                  :hide-default-footer="true"
                  density="compact"
                >
                  <template v-slot:[`item.actions`]="{ item }">
                    <v-btn
                      variant="outlined"
                      size="small"
                      color="primary"
                      @click="editConcepto(item)"
                    >
                      <v-icon size="medium"> mdi-pencil </v-icon>
                    </v-btn>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" class="d-flex justify-end ga-2 mt-5">
            <v-btn color="primary" @click="reset()"> Limpiar </v-btn>
            <v-btn color="success" @click="save()"> Guardar </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
  <v-dialog v-model="conceptoFormDialog" width="400">
    <ConceptoForm :concepto="concepto" @pushOrEdit="pushOrEdit"></ConceptoForm>
  </v-dialog>
</template>

<script lang="ts" setup>
import { onMounted, ref, useTemplateRef, watchEffect } from "vue";
import { EgresosUtils } from "@/utils/EgresosUtils";
import { EgresosService } from "@/services/Auditoria/Egresos/EgresosService";
import { Egreso } from "@/class/Auditoria/Egresos/Egreso";
import { OrganigramaDetalleService } from "@/services/Auditoria/OrganigramaDetalle/OrganigramaDetalleService";
import VueDatepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { storeApp } from "@/store/app";
import Rules from "@/class/Facturacion/Rules";
import ConceptoForm from "./ConceptoForm.vue";

const egresosUtils = new EgresosUtils();
const egresosService = new EgresosService();
const organigramaDetalleService = new OrganigramaDetalleService();

const props = defineProps({
  anio: {
    type: Number,
    required: true,
  },
  _egreso: {
    type: Egreso,
    required: true,
  },
});
const emits = defineEmits(["close"]);

const appStore = storeApp();
const rules = new Rules();
const egresoForm: any = ref(null);
const inputFile = useTemplateRef("archivoInput");
const egreso = ref<Egreso>(new Egreso());
//const servOrProd = ref(null);
const xmlFileName = ref("");
const noXml = ref(false);
const conceptoFormDialog = ref(false);
const data: any = ref([]);
const idAutorizo: any = ref(null);
const idSolicito: any = ref(null);
const headers = ref([
  { title: "Cantidad", key: "cantidad" },
  { title: "Descripcion", key: "descripcion" },
  { title: "Importe", key: "importe" },
  { title: "Opciones", key: "actions" },
]);
const concepto = ref({});
const index = ref(-1);

watchEffect(() => {
  egreso.value = props._egreso;
  idAutorizo.value = props._egreso.idAutorizo;
  idSolicito.value = props._egreso.idSolicito;
});

onMounted(() => {
  if (props.anio) {
    getOrganigramaDetalleByEmpresa();
  }
});

function noXmlSelected() {
  noXml.value = true;
  reset();
  const array = [
    {
      cantidad: 1,
      descripcion: "Este concepto es agregado por default, por favor editelo",
      importe: 1.26,
      status: true,
    },
  ];
  egreso.value.egresosConceptosList = array as any;
  egreso.value.uuid = "SIN UUID";
}

function selectFile() {
  inputFile.value?.click();
}

function onChangeFile(event: any) {
  const archivo: File = event.target.files[0];
  if (archivo.name) {
    noXml.value = false;
    xmlFileName.value = archivo.name;
    readXmlFile(archivo);
  }
}

function readXmlFile(xmlFile: File) {
  const formData = new FormData();
  formData.append("xml", xmlFile);
  egresosService.getJsonXml(formData).then((response) => {
    Object.assign(egreso.value, response.data);
  });
}

function reset() {
  egresoForm.value?.reset();
  //egreso.value = new Egreso();
}

async function save() {
  const { valid } = await egresoForm.value.validate();
  if (valid) {
    egreso.value.idEmpresa = appStore.empresa;
    egreso.value.idAutorizo = idAutorizo.value;
    egreso.value.idSolicito = idSolicito.value;

    const saveOrUpdate =
      egreso.value.id === undefined
        ? egresosService.save(egreso.value)
        : egresosService.update(egreso.value);

    saveOrUpdate.then(() => {
      emits("close");
    });
  }
}

function getOrganigramaDetalleByEmpresa() {
  organigramaDetalleService
    .findByAnioAndEmpresa(props.anio, appStore.empresa.id)
    .then((response) => {
      data.value = response.data;
    });
}

function pushOrEdit(concepto: any) {
  if (index.value > -1) {
    Object.assign(egreso.value.egresosConceptosList[index.value], concepto);
  } else {
    egreso.value.egresosConceptosList.push(concepto);
  }
  closeDialogConcepto();
}

function openDialogConcepto() {
  conceptoFormDialog.value = true;
  concepto.value = {};
  index.value = -1;
}

function editConcepto(item: any) {
  openDialogConcepto();
  index.value = egreso.value.egresosConceptosList.indexOf(item);
  concepto.value = item;
}

function closeDialogConcepto() {
  conceptoFormDialog.value = false;
}

function updateSelect() {
  egreso.value.asunto = null;
}
</script>
