module.exports = {
  apps: [
    {
      name: 'skillswap-backend',
      cwd: '/var/www/skillswap/backend',
      script: 'venv/bin/gunicorn',
      args: 'skillswap.wsgi:application --config gunicorn.conf.py',
      interpreter: 'none',
      env: {
        DJANGO_SETTINGS_MODULE: 'skillswap.settings',
        PYTHONPATH: '/var/www/skillswap/backend',
      },
      error_file: '/var/www/skillswap/logs/backend-error.log',
      out_file: '/var/www/skillswap/logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      instances: 1,
      exec_mode: 'fork',
    },
    {
      name: 'skillswap-frontend',
      cwd: '/var/www/skillswap/frontend',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: '/var/www/skillswap/logs/frontend-error.log',
      out_file: '/var/www/skillswap/logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      instances: 1,
      exec_mode: 'fork',
    },
  ],
};

