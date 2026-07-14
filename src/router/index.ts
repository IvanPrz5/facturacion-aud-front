/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`
 */

// Composables
import { createRouter, createWebHistory } from "vue-router";

const auditoria = "auditoria";

const routes = [
  {
    path: "/",
    component: () => import("@/layout/Layout.vue"),
    children: [
      {
        path: "home",
        name: "Home",
        component: () => import("@/views/Home/Home.vue"),
      },
      {
        path: "facturacion",
        name: "Facturacion",
        component: () =>
          import("@/views/Facturacion/Facturacion/Facturacion.vue"),
      },
      {
        path: "facturacion-masiva",
        name: "Facturacion Masiva",
        component: () =>
          import(
            "@/views/Facturacion/FacturacionMasivas/FacturacionMasiva.vue"
          ),
      },
      {
        path: "empresas",
        name: "Empresas",
        component: () => import("@/views/Facturacion/Empresas/Empresas.vue"),
      },
      {
        path: "facturas",
        name: "Facturas",
        component: () => import("@/views/Facturacion/Facturas/Facturas.vue"),
      },
      {
        path: "archivos",
        name: "Archivos",
        component: () => import("@/views/Facturacion/Archivos/Archivos.vue")
      },
      {
        path: "usuarios",
        name: "Usuarios",
        component: () => import("@/views/Facturacion/Usuarios/Usuarios.vue"),
      },

      /* Auditoria */
      {
        path: auditoria + "/organigrama",
        name: "Organigrama",
        component: () =>
          import("@/views/Auditoria/OrganigramaDetalle/OrganigramaDetalle.vue"),
      },
      {
        path: auditoria + "/egresos",
        name: "Egresos",
        component: () => import("@/views/Auditoria/Egresos/Egresos.vue"),
      },
      /* {
        path: auditoria + '/formatos',
        name: 'Formatos',
        component: () => import('@/views/Auditoria/Formatos/Formatos.vue')
      }, */
      {
        path: auditoria + "/proveedores-config",
        name: "ProveedoresConfig",
        component: () =>
          import("@/views/Auditoria/Proveedores/ProveedoresConfig.vue"),
      },
    ],
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Facturacion/Login/Login.vue"),
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("@/views/Facturacion/Register/Register.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, from, next) => {
  if (to.matched.some((record) => record.meta.requiresAuth)) {
    if (localStorage.getItem("token") != undefined) {
      next();
    } else {
      next({ path: "/login" });
    }
  } else {
    next();
  }
});

export default router;
