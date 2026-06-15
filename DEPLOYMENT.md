# CHAR Platform - Deployment Guide

This guide covers deploying the CHAR Platform to production environments.

## Prerequisites

- Docker and Docker Compose installed
- Node.js 22+ and pnpm
- MySQL 8.0+ or compatible database
- Manus account with API access
- Domain name (optional but recommended)

## Local Development

### Quick Start

```bash
# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Setup database
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Start development server
pnpm dev
```

The application will be available at `http://localhost:3000`

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Clean up volumes
docker-compose down -v
```

## Production Deployment

### 1. Environment Setup

Create a production `.env` file with:

```bash
NODE_ENV=production
DATABASE_URL=mysql://user:password@db-host:3306/char
VITE_APP_ID=your_production_app_id
JWT_SECRET=your_production_secret_key
# ... other required variables
```

**Security Best Practices:**
- Use strong, randomly generated secrets
- Store secrets in environment variables, not in code
- Use HTTPS for all connections
- Enable CORS only for trusted domains
- Implement rate limiting
- Enable audit logging

### 2. Database Setup

```bash
# Connect to your production database
mysql -h db-host -u user -p

# Create database
CREATE DATABASE char;

# Run migrations
pnpm drizzle-kit migrate
```

### 3. Docker Deployment

#### Build Image

```bash
# Build Docker image
docker build -t char-platform:latest .

# Tag for registry
docker tag char-platform:latest registry.example.com/char-platform:latest

# Push to registry
docker push registry.example.com/char-platform:latest
```

#### Deploy with Docker Compose

```bash
# Copy docker-compose.yml to production server
scp docker-compose.yml user@server:/app/

# SSH into server
ssh user@server

# Start services
cd /app
docker-compose up -d

# Verify deployment
docker-compose ps
docker-compose logs app
```

### 4. Kubernetes Deployment

Create `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: char-platform
  labels:
    app: char-platform
spec:
  replicas: 3
  selector:
    matchLabels:
      app: char-platform
  template:
    metadata:
      labels:
        app: char-platform
    spec:
      containers:
      - name: char-platform
        image: registry.example.com/char-platform:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: char-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: char-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: char-platform-service
spec:
  selector:
    app: char-platform
  type: LoadBalancer
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
```

Deploy to Kubernetes:

```bash
# Create secrets
kubectl create secret generic char-secrets \
  --from-literal=database-url=$DATABASE_URL \
  --from-literal=jwt-secret=$JWT_SECRET

# Deploy
kubectl apply -f k8s/deployment.yaml

# Check status
kubectl get deployments
kubectl get pods
kubectl logs -f deployment/char-platform
```

### 5. Nginx Configuration

Create `nginx.conf`:

```nginx
upstream char_app {
  server app:3000;
}

server {
  listen 80;
  server_name char.example.com;

  # Redirect to HTTPS
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name char.example.com;

  # SSL certificates
  ssl_certificate /etc/nginx/certs/cert.pem;
  ssl_certificate_key /etc/nginx/certs/key.pem;

  # Security headers
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-XSS-Protection "1; mode=block" always;

  # Compression
  gzip on;
  gzip_types text/plain text/css application/json application/javascript;
  gzip_min_length 1000;

  # Proxy settings
  location / {
    proxy_pass http://char_app;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
  }

  # Static files
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    proxy_pass http://char_app;
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

### 6. SSL/TLS Setup

Using Let's Encrypt with Certbot:

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d char.example.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### 7. Monitoring & Logging

#### Health Checks

```bash
# Check application health
curl https://char.example.com/health

# Check database connection
curl https://char.example.com/api/health/db
```

#### Logging

```bash
# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f db

# Collect logs
docker-compose logs app > app.log
```

#### Metrics

Setup Prometheus monitoring:

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'char-platform'
    static_configs:
      - targets: ['localhost:3000']
```

### 8. Backup & Recovery

#### Database Backup

```bash
# Backup database
mysqldump -h db-host -u user -p char > backup.sql

# Restore database
mysql -h db-host -u user -p char < backup.sql

# Automated daily backup
0 2 * * * mysqldump -h db-host -u user -p char > /backups/char-$(date +\%Y\%m\%d).sql
```

#### File Backup

```bash
# Backup application files
tar -czf char-backup-$(date +%Y%m%d).tar.gz /app/char

# Backup to S3
aws s3 cp char-backup-*.tar.gz s3://backup-bucket/char/
```

### 9. Scaling

#### Horizontal Scaling

```bash
# Scale Docker Compose
docker-compose up -d --scale app=3

# Scale Kubernetes
kubectl scale deployment char-platform --replicas=5
```

#### Load Balancing

Use HAProxy or Nginx for load balancing across multiple instances.

### 10. Troubleshooting

#### Database Connection Issues

```bash
# Test connection
mysql -h db-host -u user -p -e "SELECT 1"

# Check connection string
echo $DATABASE_URL

# View database logs
docker-compose logs db
```

#### Application Crashes

```bash
# Check logs
docker-compose logs app

# Restart application
docker-compose restart app

# Rebuild and restart
docker-compose up -d --build app
```

#### Performance Issues

```bash
# Monitor resource usage
docker stats

# Check database queries
SHOW PROCESSLIST;

# Optimize indexes
ANALYZE TABLE users;
```

## Continuous Deployment

### GitHub Actions

The project includes a CI/CD pipeline in `.github/workflows/ci.yml` that:

1. Runs linting and type checks
2. Executes unit tests
3. Builds Docker image
4. Pushes to container registry
5. Deploys to production

Configure deployment secrets in GitHub:
- `DEPLOY_KEY` - SSH private key
- `DEPLOY_HOST` - Server hostname
- `DEPLOY_USER` - SSH username

## Security Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set strong JWT secret
- [ ] Configure database credentials
- [ ] Enable rate limiting
- [ ] Setup audit logging
- [ ] Configure CORS properly
- [ ] Enable CSRF protection
- [ ] Setup firewall rules
- [ ] Enable backups
- [ ] Monitor logs
- [ ] Setup alerts
- [ ] Regular security updates

## Support

For deployment issues or questions:
- Check logs: `docker-compose logs app`
- Review documentation: `README.md`
- Contact support: support@char-platform.com
