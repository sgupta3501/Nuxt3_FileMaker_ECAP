/*module.exports = {
    apps : [{
        name      : 'ecap', 
        cwd       : '/nuxt3/',
        script    : './node_modules/nuxt-start/bin/nuxt-start.js',
    }]
};*/

module.exports = {
  apps: [
    {
      name: "ecap-portal",            // PM2 process name
      cwd: "C:/august-mack-ecap",     // absolute project path
      script: ".output/server/index.mjs", // Nuxt 3 production server
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        NITRO_PORT: 3333,             // MUST match IIS reverse proxy
        PORT: 3333
      }
    }
  ]
};
