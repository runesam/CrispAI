module.exports = {
  apps: [
    {
      name: "crispai",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/var/www/crispai",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      // Auto-restart on crash
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      // Logging
      out_file: "/var/log/crispai/out.log",
      error_file: "/var/log/crispai/error.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
