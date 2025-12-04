# 第五阶段：测试与部署 - 快速启动指南

## 🚀 快速开始

### 方式一：Docker Compose部署（推荐）⭐

#### 1. 安装Docker
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

#### 2. 配置环境变量
```bash
# 复制环境变量文件
cp backend/.env.example backend/.env

# 编辑配置
vim backend/.env
```

**必填配置**：
```env
# 数据库
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_DATABASE=apartment_db
MYSQL_USER=apartment_user
MYSQL_PASSWORD=your_password

# Redis
REDIS_PASSWORD=your_redis_password

# JWT
JWT_SECRET=your_jwt_secret

# 阿里云短信
ALIYUN_SMS_ACCESS_KEY_ID=your_key_id
ALIYUN_SMS_ACCESS_KEY_SECRET=your_key_secret

# 阿里云OSS
ALIYUN_OSS_ACCESS_KEY_ID=your_key_id
ALIYUN_OSS_ACCESS_KEY_SECRET=your_key_secret
ALIYUN_OSS_BUCKET=your_bucket
```

#### 3. 启动服务
```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

#### 4. 初始化数据库
```bash
# 进入MySQL容器
docker-compose exec mysql bash

# 导入数据库
mysql -u root -p apartment_db < /docker-entrypoint-initdb.d/schema.sql
```

#### 5. 访问应用
- **前端**: http://localhost
- **后端API**: http://localhost/api
- **健康检查**: http://localhost/health

---

### 方式二：传统部署

#### 1. 安装依赖

**Node.js 16+**
```bash
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**MySQL 5.7+**
```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation
```

**Redis 6.0+**
```bash
sudo apt-get install redis-server
sudo systemctl enable redis-server
```

**Nginx**
```bash
sudo apt-get install nginx
sudo systemctl enable nginx
```

**PM2**
```bash
sudo npm install -g pm2
```

#### 2. 克隆代码
```bash
git clone https://github.com/your-repo/apartment-manager.git
cd apartment-manager
```

#### 3. 配置环境
```bash
# 后端配置
cd backend
cp .env.example .env
vim .env

# 安装依赖
npm install
```

#### 4. 初始化数据库
```bash
# 创建数据库
mysql -u root -p
CREATE DATABASE apartment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'apartment_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON apartment_db.* TO 'apartment_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 导入数据库
mysql -u apartment_user -p apartment_db < database/schema.sql
mysql -u apartment_user -p apartment_db < database/phase3-schema.sql
mysql -u apartment_user -p apartment_db < database/phase4-schema.sql
```

#### 5. 构建应用
```bash
# 构建后端
cd backend
npm run build

# 构建前端
cd ..
npm install
npm run build
```

#### 6. 启动应用
```bash
# 使用PM2启动后端
cd backend
pm2 start dist/app.js --name apartment-manager
pm2 save
pm2 startup

# 配置Nginx
sudo cp ../nginx/nginx.conf /etc/nginx/sites-available/apartment-manager
sudo ln -s /etc/nginx/sites-available/apartment-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

### 方式三：自动化部署脚本

#### 1. 准备服务器
```bash
# 确保服务器已安装必要软件
# Node.js, MySQL, Redis, Nginx, PM2, Git
```

#### 2. 配置部署脚本
```bash
# 编辑部署脚本
vim backend/scripts/deploy/deploy.sh

# 修改配置变量
APP_NAME="apartment-manager"
DEPLOY_PATH="/var/www/apartment-manager"
```

#### 3. 执行部署
```bash
# 首次部署
sudo bash backend/scripts/deploy/deploy.sh

# 后续更新
sudo bash backend/scripts/deploy/deploy.sh

# 回滚到上一个版本
sudo bash backend/scripts/deploy/deploy.sh rollback
```

---

## 🧪 运行测试

### 单元测试
```bash
cd backend

# 运行所有测试
npm test

# 运行特定测试文件
npm test smsService

# 生成覆盖率报告
npm test -- --coverage

# 查看覆盖率报告
open coverage/lcov-report/index.html
```

### 集成测试
```bash
# 运行集成测试
npm run test:integration

# 运行特定集成测试
npm test -- tests/integration/api.test.ts
```

### 性能测试
```bash
# 使用Apache JMeter
jmeter -n -t tests/performance/load-test.jmx -l results.jtl

# 使用Artillery
npm install -g artillery
artillery run tests/performance/load-test.yml
```

---

## 📊 监控配置

### 1. 配置系统监控
```bash
# 复制监控脚本
sudo cp backend/scripts/deploy/monitor.sh /usr/local/bin/

# 添加执行权限
sudo chmod +x /usr/local/bin/monitor.sh

# 配置定时任务
crontab -e

# 添加以下行（每5分钟执行一次）
*/5 * * * * /usr/local/bin/monitor.sh >> /var/log/apartment-manager/monitor.log 2>&1
```

### 2. 配置PM2监控
```bash
# 安装PM2监控模块
pm2 install pm2-server-monit

# 查看监控面板
pm2 monit

# 配置PM2日志
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### 3. 配置日志轮转
```bash
# 创建logrotate配置
sudo vim /etc/logrotate.d/apartment-manager

# 添加以下内容
/var/log/apartment-manager/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 nodejs nodejs
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}

# 测试配置
sudo logrotate -d /etc/logrotate.d/apartment-manager
```

---

## 🔐 安全配置

### 1. 配置防火墙
```bash
# 安装UFW
sudo apt-get install ufw

# 配置规则
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS

# 启用防火墙
sudo ufw enable

# 查看状态
sudo ufw status
```

### 2. 配置SSL证书
```bash
# 安装Certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 测试自动续期
sudo certbot renew --dry-run

# 配置自动续期
sudo crontab -e
# 添加：0 0 * * * certbot renew --quiet
```

### 3. 配置SSH安全
```bash
# 编辑SSH配置
sudo vim /etc/ssh/sshd_config

# 修改以下配置
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
Port 2222  # 修改默认端口

# 重启SSH服务
sudo systemctl restart sshd
```

---

## 🔍 故障排查

### 应用无法启动
```bash
# 查看PM2日志
pm2 logs apartment-manager --lines 100

# 查看应用日志
tail -f backend/logs/error.log

# 检查端口占用
sudo netstat -tulpn | grep 3000

# 检查进程
ps aux | grep node
```

### 数据库连接失败
```bash
# 检查MySQL状态
sudo systemctl status mysql

# 测试连接
mysql -u apartment_user -p -h localhost apartment_db

# 查看MySQL错误日志
sudo tail -f /var/log/mysql/error.log

# 检查连接数
mysql -u root -p -e "SHOW STATUS LIKE 'Threads_connected';"
```

### Redis连接失败
```bash
# 检查Redis状态
sudo systemctl status redis-server

# 测试连接
redis-cli -a your_password ping

# 查看Redis日志
sudo tail -f /var/log/redis/redis-server.log

# 检查内存使用
redis-cli -a your_password INFO memory
```

### Nginx配置错误
```bash
# 测试配置
sudo nginx -t

# 查看错误日志
sudo tail -f /var/log/nginx/error.log

# 重新加载配置
sudo nginx -s reload

# 重启Nginx
sudo systemctl restart nginx
```

---

## 📈 性能优化

### 1. Node.js优化
```bash
# 使用PM2集群模式
pm2 start dist/app.js -i max --name apartment-manager

# 配置内存限制
pm2 start dist/app.js --max-memory-restart 1G

# 配置自动重启
pm2 start dist/app.js --cron-restart="0 0 * * *"
```

### 2. MySQL优化
```sql
-- 优化配置
SET GLOBAL max_connections = 500;
SET GLOBAL query_cache_size = 67108864;
SET GLOBAL innodb_buffer_pool_size = 2147483648;

-- 分析慢查询
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;

-- 查看慢查询
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

### 3. Redis优化
```bash
# 配置最大内存
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru

# 启用持久化
redis-cli CONFIG SET save "900 1 300 10 60 10000"

# 优化配置
redis-cli CONFIG SET tcp-backlog 511
redis-cli CONFIG SET timeout 300
```

---

## 📝 常用命令

### Docker Compose
```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 查看日志
docker-compose logs -f [service_name]

# 进入容器
docker-compose exec [service_name] bash

# 查看资源使用
docker stats
```

### PM2
```bash
# 启动应用
pm2 start app.js --name apartment-manager

# 停止应用
pm2 stop apartment-manager

# 重启应用
pm2 restart apartment-manager

# 删除应用
pm2 delete apartment-manager

# 查看日志
pm2 logs apartment-manager

# 查看监控
pm2 monit

# 保存配置
pm2 save

# 开机自启
pm2 startup
```

### 系统管理
```bash
# 查看系统资源
htop
free -h
df -h

# 查看网络连接
netstat -tulpn
ss -tulpn

# 查看进程
ps aux | grep node
pgrep -f apartment-manager

# 查看日志
tail -f /var/log/syslog
journalctl -u nginx -f
```

---

## 🎯 验收检查清单

### 部署验收
- [ ] 所有服务正常启动
- [ ] 数据库连接正常
- [ ] Redis连接正常
- [ ] Nginx配置正确
- [ ] SSL证书有效
- [ ] 防火墙配置正确

### 功能验收
- [ ] 用户注册登录正常
- [ ] 房源管理功能正常
- [ ] 支付功能正常
- [ ] 短信发送正常
- [ ] 文件上传正常
- [ ] 智能门锁功能正常

### 性能验收
- [ ] API响应时间 < 200ms
- [ ] 并发100用户正常
- [ ] 数据库查询 < 100ms
- [ ] 页面加载 < 2s

### 安全验收
- [ ] HTTPS配置正确
- [ ] SQL注入防护有效
- [ ] XSS防护有效
- [ ] 权限控制正常
- [ ] 敏感数据加密

---

## 📞 技术支持

### 问题反馈
- GitHub Issues: https://github.com/your-repo/issues
- Email: support@example.com
- 技术文档: https://docs.example.com

### 紧急联系
- 运维负责人：xxx
- 技术负责人：xxx
- 24小时热线：xxx

---

**祝部署顺利！** 🚀
