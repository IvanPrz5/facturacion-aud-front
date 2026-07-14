// Utilities
import {defineStore} from "pinia";
import {ref} from "vue";
import Usuario from "@/class/Facturacion/Usuario";
import {Cliente} from "@/class/Facturacion/Cliente";
import {Concepto} from "@/class/Facturacion/Concepto";
import {Comprobante} from "@/class/Facturacion/Comprobante";
import {Impuesto} from "@/class/Facturacion/Impuesto";
import {Empresa} from "@/class/Facturacion/Empresa";
import {Pagos} from "@/class/Facturacion/Pagos";

export const storeApp = defineStore("app", () => {
  const token = ref("");
  const link = "";

  const usuario: Usuario | null = new Usuario();
  const comprobante: Comprobante | null = new Comprobante();
  const cliente: Cliente | null = new Cliente();
  const concepto: Concepto | null = new Concepto();
  const impuesto: Impuesto | null = new Impuesto();
  const empresa: Empresa | null = new Empresa();
  const pagos: Pagos | null = new Pagos();
  const theme = ref("");
  const sistemState = ref("");

  const idEgreso = ref();
  const isAutorizadoDonacion = ref(false);

  return {
    token,
    link,
    usuario,
    comprobante,
    cliente,
    concepto,
    impuesto,
    empresa,
    pagos,
    theme,
    sistemState,
    idEgreso,
    isAutorizadoDonacion,
  };
});
