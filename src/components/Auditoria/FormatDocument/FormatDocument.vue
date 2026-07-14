<template>
  <v-container>
    <Editor v-model="value" editorStyle="height: 28cm" />
    <v-btn @click="algo">Enviar</v-btn>
</v-container>
</template>

<script lang="ts" setup>
import Editor from "primevue/editor";
import { ref } from "vue";

const value = ref('');

function algo(){
  console.log(value.value)
}
</script>
