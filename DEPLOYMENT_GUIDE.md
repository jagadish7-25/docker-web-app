# Complete Deployment Guide - Kaasvee Dental Clinic

## Table of Contents
1. [Local Development](#local-development)
2. [AWS Deployment](#aws-deployment)
3. [Database Migrations](#database-migrations)
4. [Email Configuration](#email-configuration)
5. [Troubleshooting](#troubleshooting)

---

## Local Development

### Option 1: Docker Compose (Recommended)

```bash
# Clone repository
cd D:\AI-Projects\docker-web-app

# Start all services
docker compose up -d --build

# Run migrations
docker exec kaasvee-backend npm run migrate

# View logs
docker compose logs -f

# Stop services
docker compose down
```

**Access URLs:**
- Frontend: http://localhost
- Backend: http://localhost:3000/health
- Admin: http://localhost/admin (admin/admin123)

### Option 2: Manual Setup

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your settings
npm run migrate
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## AWS Deployment

### Prerequisites

1. **AWS CLI** - Install and configure:
```bash
aws configure
# Enter: AWS Access Key, Secret Key, Region, Output Format
```

2. **eksctl** - Install from: https://eksctl.io/installation/

3. **kubectl** - Install from: https://kubernetes.io/docs/tasks/tools/

4. **Docker** - Install Docker Desktop

### Step-by-Step Deployment

#### Step 1: Create EKS Cluster

```bash
eksctl create cluster \
  --name kaasvee-dental \
  --version 1.28 \
  --region us-east-1 \
  --nodegroup-name standard-workers \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 4 \
  --managed
```

Wait 10-15 minutes for cluster creation.

#### Step 2: Configure kubectl

```bash
aws eks update-kubeconfig --region us-east-1 --name kaasvee-dental
kubectl get nodes
```

#### Step 3: Create ECR Repositories

```bash
aws ecr create-repository --repository-name dental-clinic/backend --region us-east-1
aws ecr create-repository --repository-name dental-clinic/frontend --region us-east-1
```

#### Step 4: Build and Push Images

```bash
# Get account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Authenticate Docker
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
docker build -t dental-clinic/backend ./backend
docker tag dental-clinic/backend:latest $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/backend:latest
docker push $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/backend:latest

# Build and push frontend
docker build -t dental-clinic/frontend ./frontend
docker tag dental-clinic/frontend:latest $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/frontend:latest
docker push $ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/frontend:latest
```

#### Step 5: Update Kubernetes Manifests

Edit `infrastructure/k8s/backend-deployment.yaml` and `frontend-deployment.yaml`:
Replace `<AWS_ACCOUNT_ID>` and `<REGION>` with actual values.

#### Step 6: Deploy to Kubernetes

```bash
cd infrastructure/k8s

# Create namespace
kubectl create namespace dental-clinic

# Apply all manifests
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml
kubectl apply -f configmap.yaml
kubectl apply -f database-statefulset.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f ingress.yaml

# Watch deployment
kubectl get pods -n dental-clinic -w
```

#### Step 7: Access Application

```bash
# Get Load Balancer URL
kubectl get svc -n dental-clinic

# Or get specific service
kubectl get svc loadbalancer-service -n dental-clinic -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

---

## Database Migrations

Migrations run automatically on first deployment. To run manually:

```bash
# Docker Compose
docker exec kaasvee-backend npm run migrate

# Kubernetes
kubectl exec -it deployment/backend -n dental-clinic -- npm run migrate

# Local
cd backend
npm run migrate
```

---

## Email Configuration

### Gmail SMTP (Recommended for testing)

1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate App Password: https://myaccount.google.com/apppasswords
4. Update `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Alternative: SendGrid

```env
SMTP_HOST=smtp.sendgrid.com
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

---

## Troubleshooting

### Pod not starting

```bash
# Check pod status
kubectl get pods -n dental-clinic

# Describe pod for events
kubectl describe pod <pod-name> -n dental-clinic

# View logs
kubectl logs <pod-name> -n dental-clinic
```

### Database connection issues

```bash
# Check database pod
kubectl get pods -n dental-clinic -l app=postgres

# Test connection from backend
kubectl exec -it deployment/backend -n dental-clinic -- nc -zv postgres-service 5432
```

### Load Balancer not provisioned

```bash
# Check AWS Load Balancer Controller
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller

# Install if missing
# Follow: https://kubernetes-sigs.github.io/aws-load-balancer-controller/
```

### Image pull errors

```bash
# Verify ECR authentication
kubectl get secret -n dental-clinic

# Check image names in deployment match ECR
kubectl get deployment -n dental-clinic -o yaml
```

---

## Cleanup (Save Costs!)

```bash
# Delete EKS cluster
eksctl delete cluster --name kaasvee-dental --region us-east-1

# Delete ECR repositories
aws ecr delete-repository --repository-name dental-clinic/backend --region us-east-1 --force
aws ecr delete-repository --repository-name dental-clinic/frontend --region us-east-1 --force
```

---

## Monitoring

```bash
# View all resources
kubectl get all -n dental-clinic

# Watch pod restarts
kubectl get pods -n dental-clinic -w

# View resource usage
kubectl top pods -n dental-clinic

# Check events
kubectl get events -n dental-clinic --sort-by='.lastTimestamp'
```
