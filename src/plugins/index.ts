/**
 * plugins/index.ts
 *
 * Automatically included in `./src/main.ts`
 */

// Plugins
import vuetify from './vuetify'
import pinia from '../store'
import router from '../router'
import PrimeVue from "primevue/config";
import Aura from '@primevue/themes/aura';
// Types
import type { App } from 'vue'

export function registerPlugins (app: App) {
  app
    .use(vuetify)
    .use(PrimeVue, {
      theme: {
        preset: Aura,
      }
    })
    .use(router)
    .use(pinia)
}
