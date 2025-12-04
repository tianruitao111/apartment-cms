# 部署指南

本指南将帮助您将公寓管家后端部署到生产环境。

## 📋 部署前准备

### 1. 环境要求
- Node.js 18+ 
- SQLite 3+
- Nginx (可选，用于反向代理)
- PM2 或其他进程管理器
- SSL 证书 (推荐)

### 2. 安全配置
- 配置防火墙
- 设置适当的文件权限
- 定期备份数据库
- 监控系统资源使用

## 🚀 部署方法

### 方法一：使用 PM2 部署

1. **克隆代码到服务器**
```bash
git clone <your-repo-url>
cd apartment-manager-backend
```

2. **配置环境变量**
```bash
cp .env.production .env
# 编辑 .env 文件，填入实际配置
nano .env
```

3. **构建项目**
```bash
chmod +x scripts/build-for-production.sh
./scripts/build-for-production.sh
```

4. **启动服务**
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start ecosystem.config.js --env production

# 设置开机自启
pm2 startup
pm2 save
```

### 方法二：使用 Docker 部署

1. **安装 Docker 和 Docker Compose**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

2. **配置环境**
```bash
cp .env.production .env
# 编辑配置文件
nano .env
```

3. **启动容器**
```bash
docker-compose up -d
```

4. **查看日志**
```bash
docker-compose logs -f app
```

### 方法三：传统部署

1. **安装依赖**
```bash
npm ci --only=production
```

2. **数据库迁移**
```bash
npx prisma migrate deploy
npx prisma generate
```

3. **启动应用**
```bash
NODE_ENV=production npm start
```

## 🔧 配置说明

### 环境变量配置

| 变量名 | 描述 | 默认值 |
|---------|------|--------|
| NODE_ENV | 运行环境 | development |
| PORT | 服务端口 | 3001 |
| DATABASE_URL | 数据库连接 | file:./dev.db |
| JWT_SECRET | JWT 密钥 | 必须设置 |
| CORS_ORIGIN | 允许的源 | * |

### 安全配置

1. **JWT 密钥**
```bash
# 生成强密钥
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

2. **数据库安全**
```bash
# 设置适当的权限
chmod 600 production.db
chown app:app production.db
```

3. **文件上传安全**
- 限制文件类型和大小
- 扫描上传文件中的恶意内容
- 定期清理临时文件

## 📊 监控和维护

### 1. 应用监控
```bash
# PM2 监控
pm2 monit

# 查看日志
pm2 logs apartment-manager-backend

# 重启应用
pm2 restart apartment-manager-backend
```

### 2. 数据库维护
```bash
# 备份数据库
cp production.db backup/production-$(date +%Y%m%d).db

# 清理旧备份 (保留30天)
find backup/ -name "production-*.db" -mtime +30 -delete
```

### 3. 日志管理
```bash
# 设置日志轮转
nano /etc/logrotate.d/apartment-manager

# 内容示例:
/var/log/apartment-manager/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 app app
    postrotate
        pm2 reloadLogs
    endscript
}
```

## 🔒 安全最佳实践

### 1. 网络安全
- 使用 HTTPS
- 配置防火墙 (iptables/ufw)
- 限制 API 访问频率
- 使用 WAF (Web Application Firewall)

### 2. 应用安全
- 定期更新依赖包
- 运行安全扫描
- 实施内容安全策略 (CSP)
- 使用安全的会话管理

### 3. 数据安全
- 加密敏感数据
- 实施访问控制
- 定期安全审计
- 制定数据泄露应急计划

## 🚨 故障排除

### 常见问题

1. **应用无法启动**
```bash
# 检查端口占用
netstat -tulpn | grep 3001

# 检查进程
ps aux | grep node
```

2. **数据库连接失败**
```bash
# 检查文件权限
ls -la production.db

# 测试连接
sqlite3 production.db ".tables"
```

3. **内存使用过高**
```bash
# 监控内存使用
pm2 monit

# 调整配置
nano ecosystem.config.js
# 修改 max_memory_restart
```

### 日志分析
```bash
# 查看错误日志
tail -f logs/error.log

# 分析访问模式
grep "POST /api/v1/auth/login" logs/combined.log | wc -l
```

## 📈 性能优化

### 1. 应用层优化
- 启用响应缓存
- 优化数据库查询
- 使用 CDN 分发静态文件
- 实施连接池

### 2. 系统层优化
- 调整内核参数
- 优化文件系统
- 配置负载均衡
- 使用 Redis 缓存

### 3. 数据库优化
```sql
-- 创建索引
CREATE INDEX idx_bills_status ON bills(status);
CREATE INDEX idx_contracts_tenant_id ON contracts(tenant_id);
```

## 🔄 升级和回滚

### 升级流程
1. 备份数据库
2. 部署新版本到测试环境
3. 测试核心功能
4. 蓝绿部署或滚动更新
5. 验证生产环境

### 回滚流程
1. 停止当前版本
2. 恢复数据库备份
3. 启动上一个版本
4. 验证功能正常

## 📞 支持和帮助

如遇到部署问题，请：

1. 查看本文档的故障排除部分
2. 检查应用日志文件
3. 访问项目 GitHub Issues
4. 联系技术支持团队

---

**注意**: 本指南会持续更新，请定期查看最新版本。