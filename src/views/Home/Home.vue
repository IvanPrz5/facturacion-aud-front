<template>
  <v-container>
    <v-row no-gutters>
      <v-col class="py-2 px-2" cols="12" md="6" sm="12" v-for="item in sistemas" :key="item.id">
        <v-card>
          <v-img gradient="to top right, rgba(100,115,201,.33), rgba(25,32,72,.7)" height="250" :src="item.image"
            cover></v-img>
          <v-card-title> {{ item.nombre }} </v-card-title>
          <v-card-text>
            <v-row align="center" class="mx-0">
              <v-rating :model-value="4.5" color="amber" density="compact" half-increments readonly
                size="small"></v-rating>
              <div class="text-grey ms-4">4.5 (413)</div>
            </v-row>
            <div class="my-4">{{ item.decripcion }}</div>
          </v-card-text>
          <v-divider class="mx-4 mb-1"></v-divider>
          <v-card-actions>
            <v-btn color="deep-purple-lighten-2" text="Reserve" block border
              @click="toEmpresas(item.value)">SELECCIONAR</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
import { storeApp } from '@/store/app';
import { onBeforeMount, ref } from 'vue';
import { useRouter } from 'vue-router';

const appStore = storeApp();
const router = useRouter();

//Cambiar por tabla en BD
const sistemas: any = ref([]);

onBeforeMount(() => {
  getSistemas()
})

function getSistemas(){
  sistemas.value = appStore.usuario.sistemas;
  if(sistemas.value.length == 1){
    toEmpresas(sistemas.value[0].value)
  }
}

function toEmpresas(sistema: number) {
  router.push({ path: "/empresas" });
  const sistem = sistema == 0 ? 'Ingresos' : 'Auditoria';
  localStorage.setItem("Sistema", sistem);
  appStore.sistemState = sistem;
}

</script>
