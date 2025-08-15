module.exports = {
  apps: [{
    name: 'cosmotune-server',
    script: 'python3',
    args: '-m http.server 8080',
    cwd: '/home/user/webapp',
    instances: 1,
    autorestart: false,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development'
    }
  }]
};