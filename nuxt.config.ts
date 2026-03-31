// nuxt.config.ts
//import { defineNuxtConfig } from 'nuxt/config'

/*export default defineNuxtConfig({
  ssr: true,
  devtools: false,
  srcDir: '.',
  pages: true,

  runtimeConfig: {
    SESSION_SECRET: process.env.SESSION_SECRET,
    public: { apiBase: '/api' }          // keep calls as $fetch('/api/...') in code
   //public: { apiBase: process.env.API_BASE_URL || '/api' }
  },

  nitro: {
    compatibilityDate: '2025-09-23',

    // DEV: when running `npm run dev`
    devProxy: {
      '/api': {
        target: process.env.API_TARGET || 'http://localhost:3333',
        changeOrigin: true,
        prependPath: false           // /api/login -> /api/login on 3333
      }
    },

    // BUILD/preview/runtime servers:
    routeRules: {
      // Proxy /api/* to the legacy server (keeps cookies)
      '/api/**': { proxy: process.env.API_TARGET || 'http://localhost:3333' }
      //            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
      //            note: NO trailing '/**' on the target
    }
  },

  css: ['bulma/css/bulma.min.css'],
  build: { transpile: ['@oruga-ui/oruga-next'] },
  vite: { resolve: { alias: { 'vue-instantsearch': 'vue-instantsearch/vue3' } } }
})
*/



// nuxt.config.ts
/*import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
  devtools: false,
  srcDir: '.',
  pages: true,

  runtimeConfig: {
    SESSION_SECRET: process.env.SESSION_SECRET,
    public: {
      apiBase: '/api'   // app code calls /api/...
    }
  },

  nitro: {
    compatibilityDate: '2025-09-23',

    // Dev: nuxt -> legacy server
    devProxy: {
      '/api': {
        target: process.env.API_TARGET || 'http://localhost:3333',
        changeOrigin: true,
        prependPath: false // /api/login -> /api/login on :3333
      }
    },

    // Preview/Prod: same idea
    routeRules: {
      '/api/**': {
        proxy: process.env.API_TARGET || 'http://localhost:3333'
        // NOTE: no trailing /** here
      }
    }
  },

  css: ['bulma/css/bulma.min.css'],
  build: { transpile: ['@oruga-ui/oruga-next'] },
  vite: { resolve: { alias: { 'vue-instantsearch': 'vue-instantsearch/vue3' } } }
})*/


/*// nuxt.config.ts
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
  devtools: false,

  runtimeConfig: {
    // SERVER ONLY (not exposed to browser)
    fmDatabase: process.env.FM_DATABASE,
    fmHost: 'https://10.50.50.85',
    fmUsername: 'web',
    fmPassword: 'L59Rq7eeULL8kPt8',
    SESSION_SECRET: 'super-secret-fm-key',

    // PUBLIC (browser can see)
    public: {
      apiBase: '/api'
    }
  },

  app: { pageTransition: { name: 'fade', mode: 'out-in' } },

  head: {
      link: [
        // load the exact Nuxt2 font (you had @import in CSS; link is faster & reliable)
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@400;700&display=swap' }
      ]
    },

  nitro: {
    compatibilityDate: '2025-10-30', // ✅ Fix the warning
    imports: {
      autoImport: true
    }
  },

  css: [
    'bulma/css/bulma.min.css',
    '@oruga-ui/theme-bulma/dist/bulma.css', // ✅ Add Oruga styles
    'vue-multiselect/dist/vue-multiselect.css',
     '@/assets/main.css' 
  ],

  build: {
    transpile: [
      '@oruga-ui/oruga-next',
      '@oruga-ui/theme-bulma', // ✅ Transpile Oruga
      'vue-multiselect'
    ]
  },

  vite: {
    resolve: {
      alias: {
        'vue-instantsearch': 'vue-instantsearch/vue3'
      }
    }
  }
})*/

// nuxt.config.ts

import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: false,
  devtools: false,

  runtimeConfig: {
    fmDatabase: process.env.FM_DATABASE,
    fmHost: process.env.FM_HOST,
    fmUsername: process.env.FM_USERNAME,
    fmPassword: process.env.FM_PASSWORD,
    SESSION_SECRET: process.env.SESSION_SECRET,
    public: {
      apiBase: process.env.API_BASE_URL || '/api',
    },
  },

  app: {
    pageTransition: { name: 'fade', mode: 'out-in' },
    head: {

      // ⭐ ADD THIS BLOCK
      meta: [
        { name: 'color-scheme', content: 'light' },
        { name: 'theme-color', content: '#ffffff' }   // optional but good practice
      ],

      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@400;700&display=swap'
        }
      ]
    }
  },

  nitro: { compatibilityDate: '2025-12-12', imports: { autoImport: true } },

  css: [
    'bulma/css/bulma.min.css',
    '@oruga-ui/theme-bulma/dist/bulma.css',  // ✅ Only loaded here now
    'vue-multiselect/dist/vue-multiselect.css',
    '@mdi/font/css/materialdesignicons.min.css',
    '~/assets/main.css'  // ✅ Your overrides LAST
  ],

  build: { transpile: ['@oruga-ui/oruga-next', '@oruga-ui/theme-bulma', 'vue-multiselect'] },

  vite: {
    resolve: {
      alias: {
        'vue-instantsearch': 'vue-instantsearch/vue3'
      }
    }
  }
})
