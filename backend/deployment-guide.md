# 公寓管家系统部署指南

## 生产环境部署

### 1. 环境要求

**服务器要求:**
- Ubuntu 20.04 LTS 或更高版本
- 至少 2GB RAM
- 至少 20GB 存储空间
- Node.js 18+ 和 npm
- PostgreSQL 14+ 数据库

**域名和SSL:**
- 域名指向服务器IP
- SSL证书（Let's Encrypt免费证书）

### 2. 部署步骤

#### 第一步：服务器准备
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装必要软件
sudo apt install -y curl wget git nginx

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装PostgreSQL
sudo apt install -y postgresql postgresql-contrib
```

#### 第二步：数据库设置
```bash
# 创建数据库和用户
sudo -u postgres psql
CREATE DATABASE apartment_management;
CREATE USER admin WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE apartment_management TO admin;
\q
```

#### 第三步：应用部署
```bash
# 克隆代码
cd /var/www
git clone https://github.com/your-username/apartment-management.git
cd apartment-management/backend

# 安装依赖
npm install

# 构建应用
npm run build

# 设置环境变量
cp .env.example .env
# 编辑.env文件，设置数据库连接和其他配置
```

#### 第四步：PM2进程管理
```bash
# 安装PM2
sudo npm install -g pm2

# 启动应用
pm2 start ecosystem.config.js --env production

# 设置开机自启
pm2 startup
pm2 save
```

#### 第五步：Nginx配置
```nginx
# /etc/nginx/sites-available/apartment-management
server {
    listen 80;
    server_name your-domain.com;
    
    # 重定向到HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL证书
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    
    # 反向代理到Node.js应用
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # 静态文件缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 第六步：SSL证书
```bash
# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取SSL证书
sudo certbot --nginx -d your-domain.com

# 测试自动续期
sudo certbot renew --dry-run
```

### 3. 监控和日志

#### 应用监控
```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs apartment-management-api

# 监控资源使用
pm2 monit
```

#### 系统监控
```bash
# 安装监控工具
sudo apt install -y htop iotop nethogs

# 查看系统状态
htop
iotop
nethogs
```

### 4. 备份策略

#### 数据库备份
```bash
# 创建备份脚本
sudo nano /usr/local/bin/backup-db.sh

#!/bin/bash
BACKUP_DIR="/backup/database"
DATE=$(date +%Y%m%d_%H%M%S)

pg_dump -U admin apartment_management > $BACKUP_DIR/backup_$DATE.sql

# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete

# 设置定时任务
sudo crontab -e
# 每天凌晨2点执行备份
0 2 * * * /usr/local/bin/backup-db.sh
```

#### 文件备份
```bash
# 备份应用文件
tar -czf /backup/app/backup_$(date +%Y%m%d).tar.gz /var/www/apartment-management

# 设置定时任务
0 1 * * * tar -czf /backup/app/backup_$(date +%Y%m%d).tar.gz /var/www/apartment-management
```

### 5. 安全配置

#### 防火墙设置
```bash
# 启用UFW防火墙
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw status
```

#### 安全更新
```bash
# 设置自动安全更新
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 6. 故障排除

#### 常见问题

1. **应用无法启动**
```bash
# 检查端口占用
netstat -tulpn | grep :3000

# 检查日志
pm2 logs apartment-management-api --lines 100
```

2. **数据库连接问题**
```bash
# 检查数据库状态
sudo systemctl status postgresql

# 检查连接数
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity;"
```

3. **性能问题**
```bash
# 查看系统资源
htop

# 检查Nginx状态
sudo systemctl status nginx
```

### 7. 更新部署

#### 代码更新
```bash
cd /var/www/apartment-management
# 拉取最新代码
git pull origin main

# 重新构建
npm install
npm run build

# 重启应用
pm2 reload ecosystem.config.js --env production
```

### 8. 监控仪表板

访问以下端点进行监控：
- **应用状态**: https://your-domain.com/api/v1/health
- **详细健康检查**: https://your-domain.com/api/v1/health/detailed
- **Prometheus指标**: https://your-domain.com/metrics

## 维护计划

### 日常维护
- 检查应用日志
- 监控系统资源
- 验证备份完整性

### 每周维护
- 更新系统安全补丁
- 清理临时文件
- 优化数据库

### 每月维护
- 审查安全日志
- 测试灾难恢复
- 性能调优

## 紧急联系

**技术支持**: tech-support@company.com  
**运维团队**: ops@company.com  
**紧急热线**: +86-XXX-XXXX-XXXX

---

**文档版本**: v1.0  
**最后更新**: 2024-11-29  
**维护团队**: 技术运维部