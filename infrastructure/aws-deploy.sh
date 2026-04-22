#!/bin/bash

# AWS Deployment Script for Kaasvee Dental Clinic
# This script handles the complete AWS deployment process

set -e

# Configuration
REGION=${AWS_REGION:-us-east-1}
CLUSTER_NAME="kaasvee-dental"
ECR_BACKEND="dental-clinic/backend"
ECR_FRONTEND="dental-clinic/frontend"
NAMESPACE="dental-clinic"

echo "============================================"
echo "Kaasvee Dental Clinic - AWS Deployment"
echo "============================================"
echo "Region: $REGION"
echo "Cluster: $CLUSTER_NAME"
echo "============================================"

# Step 1: AWS Configuration
echo ""
echo "Step 1: Checking AWS credentials..."
if ! aws sts get-caller-identity &>/dev/null; then
    echo "Error: AWS credentials not configured. Run 'aws configure' first."
    exit 1
fi
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "Account ID: $ACCOUNT_ID"

# Step 2: Create EKS Cluster (if not exists)
echo ""
echo "Step 2: Setting up EKS Cluster..."
if aws eks describe-cluster --name $CLUSTER_NAME --region $REGION &>/dev/null; then
    echo "Cluster $CLUSTER_NAME already exists. Skipping creation."
else
    echo "Creating EKS cluster... (this takes 10-15 minutes)"
    eksctl create cluster \
        --name $CLUSTER_NAME \
        --version 1.28 \
        --region $REGION \
        --nodegroup-name standard-workers \
        --node-type t3.medium \
        --nodes 2 \
        --nodes-min 1 \
        --nodes-max 4 \
        --managed
fi

# Step 3: Update kubeconfig
echo ""
echo "Step 3: Updating kubeconfig..."
aws eks update-kubeconfig --region $REGION --name $CLUSTER_NAME

# Step 4: Create ECR Repositories
echo ""
echo "Step 4: Setting up ECR repositories..."
aws ecr create-repository --repository-name $ECR_BACKEND --region $REGION 2>/dev/null || echo "Backend repo exists"
aws ecr create-repository --repository-name $ECR_FRONTEND --region $REGION 2>/dev/null || echo "Frontend repo exists"

# Step 5: Authenticate Docker to ECR
echo ""
echo "Step 5: Authenticating Docker to ECR..."
aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com

# Step 6: Build and Push Docker Images
echo ""
echo "Step 6: Building and pushing Docker images..."

# Build backend
echo "Building backend image..."
docker build -t $ECR_BACKEND:latest ./backend
docker tag $ECR_BACKEND:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$ECR_BACKEND:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$ECR_BACKEND:latest

# Build frontend
echo "Building frontend image..."
docker build -t $ECR_FRONTEND:latest ./frontend
docker tag $ECR_FRONTEND:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$ECR_FRONTEND:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$ECR_FRONTEND:latest

# Step 7: Deploy to Kubernetes
echo ""
echo "Step 7: Deploying to Kubernetes..."
cd infrastructure/k8s

# Create namespace
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -

# Apply all manifests
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml
kubectl apply -f configmap.yaml
kubectl apply -f database-statefulset.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f ingress.yaml

# Step 8: Wait for deployment
echo ""
echo "Step 8: Waiting for pods to be ready..."
kubectl wait --for=condition=ready pod -l app=postgres -n $NAMESPACE --timeout=120s || true
kubectl wait --for=condition=ready pod -l app=backend -n $NAMESPACE --timeout=120s
kubectl wait --for=condition=ready pod -l app=frontend -n $NAMESPACE --timeout=120s

# Step 9: Get Load Balancer URL
echo ""
echo "Step 9: Getting Load Balancer URL..."
EXTERNAL_IP=""
while [ -z "$EXTERNAL_IP" ]; do
    echo "Waiting for Load Balancer..."
    sleep 10
    EXTERNAL_IP=$(kubectl get svc loadbalancer-service -n $NAMESPACE -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null)
done

echo ""
echo "============================================"
echo "Deployment Complete!"
echo "============================================"
echo ""
echo "Application URL: http://$EXTERNAL_IP"
echo "Admin URL: http://$EXTERNAL_IP/admin"
echo ""
echo "Default Admin Credentials:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""
echo "============================================"
echo ""
echo "Useful commands:"
echo "  kubectl get pods -n $NAMESPACE"
echo "  kubectl get svc -n $NAMESPACE"
echo "  kubectl logs -f deployment/backend -n $NAMESPACE"
echo ""
echo "To delete cluster and save costs:"
echo "  eksctl delete cluster --name $CLUSTER_NAME --region $REGION"
echo "============================================"
