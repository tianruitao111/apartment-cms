module.exports = {
  apps: [
    {
      name: 'apartment-management-api',
      script: 'dist/server.js',
      instances: 'max', // Use all available CPU cores
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      // PM2 configuration
      max_memory_restart: '1G', // Restart if memory exceeds 1GB
      min_uptime: '10s', // Minimum uptime before considering stable
      max_restarts: 10, // Maximum restarts in 60 seconds
      restart_delay: 4000, // Delay between restarts
      kill_timeout: 5000, // Time to wait before force kill
      
      // Logging
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Monitoring
      watch: false, // Disable file watching in production
      ignore_watch: ['node_modules', 'logs'],
      
      // Advanced features
      instance_var: 'INSTANCE_ID',
      listen_timeout: 5000,
      
      // Health check
      health_check_url: 'http://localhost:3000/api/v1/health',
      health_check_interval: 30000, // 30 seconds
      
      // Graceful shutdown
      shutdown_with_message: true,
      
      // Performance
      node_args: [
        '--max-old-space-size=1024', // 1GB heap size
        '--optimize-for-size',
        '--max-semi-space-size=128'
      ]
    }
  ],

  // Deployment configuration
  deploy: {
    production: {
      user: 'deploy',
      host: ['your-server.com'],
      ref: 'origin/main',
      repo: 'git@github.com:your-username/apartment-management.git',
      path: '/var/www/apartment-management',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
      'ssh_options': 'StrictHostKeyChecking=no'
    }
  }
};