# 🚀 Nubra Platform Deployment Guide

## Quick Start

### Option 1: Automated Deployment (Recommended)
```bash
./deploy.sh
```

### Option 2: Manual Deployment
```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your configuration

# 3. Set up database
createdb nubra_trading
npm run db:setup

# 4. Build and start
npm run build
npm start
```

### Option 3: Docker Deployment
```bash
# Start all services (app, database, redis)
docker-compose up -d

# Or build and run manually
docker build -t nubra-platform .
docker run -p 8000:8000 nubra-platform
```

## Environment Configuration

### Required Environment Variables
```env
NODE_ENV=production
PORT=8000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nubra_trading
DB_USER=postgres
DB_PASSWORD=your-secure-password
```

### Optional Environment Variables
```env
CLIENT_URL=http://localhost:3000
REDIS_HOST=localhost
REDIS_PORT=6379
LOG_LEVEL=info
```

## Database Setup

### PostgreSQL Installation
```bash
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

### Database Initialization
```bash
# Create database
createdb nubra_trading

# Run schema
psql -d nubra_trading -f src/server/database/schema.sql
```

## Production Deployment

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+ (optional, for caching)
- SSL certificate (for HTTPS)

### Production Environment
```env
NODE_ENV=production
PORT=443
JWT_SECRET=your-production-jwt-secret
DB_HOST=your-production-db-host
DB_NAME=your-production-db-name
DB_USER=your-production-db-user
DB_PASSWORD=your-production-db-password
CLIENT_URL=https://your-domain.com
```

### SSL Configuration
```bash
# Install SSL certificate
# Configure reverse proxy (nginx/apache)
# Update CLIENT_URL to https://
```

### Process Management
```bash
# Using PM2
npm install -g pm2
pm2 start dist/server/index.js --name nubra-platform
pm2 startup
pm2 save

# Using systemd
sudo systemctl enable nubra-platform
sudo systemctl start nubra-platform
```

## Health Checks

### Application Health
- **Health Endpoint**: `GET /health`
- **Expected Response**: `{"status": "healthy", "timestamp": "...", "version": "1.0.0"}`

### Database Health
```bash
psql -d nubra_trading -c "SELECT 1;"
```

### Service Verification
```bash
# Check if application is running
curl http://localhost:8000/health

# Check database connection
npm run test:db

# Check all services
docker-compose ps
```

## Monitoring & Logging

### Application Logs
```bash
# View logs
tail -f logs/app.log

# With PM2
pm2 logs nubra-platform

# With Docker
docker-compose logs -f app
```

### Performance Monitoring
- Monitor CPU and memory usage
- Track database query performance
- Monitor API response times
- Set up alerts for errors

## Backup & Recovery

### Database Backup
```bash
# Create backup
pg_dump nubra_trading > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
psql -d nubra_trading < backup_file.sql
```

### Application Backup
```bash
# Backup configuration
tar -czf config_backup.tar.gz .env docker-compose.yml

# Backup user uploads (if any)
tar -czf uploads_backup.tar.gz uploads/
```

## Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Find process using port
lsof -i :8000
# Kill process
kill -9 <PID>
```

#### Database Connection Failed
```bash
# Check PostgreSQL status
sudo systemctl status postgresql
# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### Build Failures
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Performance Issues
- Check database indexes
- Monitor memory usage
- Optimize database queries
- Enable Redis caching

## Security Checklist

- [ ] Change default JWT secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS in production
- [ ] Configure firewall rules
- [ ] Regular security updates
- [ ] Monitor for vulnerabilities
- [ ] Backup encryption
- [ ] Access logging

## Support

For deployment issues:
- Check logs first
- Review this guide
- Contact support: support@nubra.io
- GitHub Issues: [Create Issue](https://github.com/your-org/nubra-platform/issues)

---

**🎉 Your Nubra Platform is now ready for production!**