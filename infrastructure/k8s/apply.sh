#!/bin/bash

# Kubernetes Deployment Script for Kaasvee Dental Clinic
# Usage: ./apply.sh [namespace]

NAMESPACE=${1:-dental-clinic}
REGION=${AWS_REGION:-us-east-1}
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

echo "============================================"
echo "Kaasvee Dental Clinic - K8s Deployment"
echo "============================================"
echo "Namespace: $NAMESPACE"
echo "Region: $REGION"
echo "Account: $ACCOUNT_ID"
echo "============================================"

# Update image tags in deployment files
echo "Updating deployment manifests with ECR images..."
sed -i.bak "s|<AWS_ACCOUNT_ID>|$ACCOUNT_ID|g" backend-deployment.yaml
sed -i.bak "s|<REGION>|$REGION|g" backend-deployment.yaml
sed -i.bak "s|<AWS_ACCOUNT_ID>|$ACCOUNT_ID|g" frontend-deployment.yaml
sed -i.bak "s|<REGION>|$REGION|g" frontend-deployment.yaml

# Create namespace
echo "Creating namespace..."
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -

# Apply secrets and config
echo "Applying secrets..."
kubectl apply -f secrets.yaml -n $NAMESPACE

echo "Applying configmap..."
kubectl apply -f configmap.yaml -n $NAMESPACE

# Apply database
echo "Deploying database..."
kubectl apply -f database-statefulset.yaml -n $NAMESPACE

# Wait for database to be ready
echo "Waiting for database to be ready..."
kubectl wait --for=condition=ready pod -l app=postgres -n $NAMESPACE --timeout=120s

# Apply backend
echo "Deploying backend..."
kubectl apply -f backend-deployment.yaml -n $NAMESPACE

# Apply frontend
echo "Deploying frontend..."
kubectl apply -f frontend-deployment.yaml -n $NAMESPACE

# Apply ingress/loadbalancer
echo "Deploying ingress..."
kubectl apply -f ingress.yaml -n $NAMESPACE

# Verify deployment
echo ""
echo "============================================"
echo "Deployment Complete!"
echo "============================================"
echo ""
echo "Checking pod status..."
kubectl get pods -n $NAMESPACE

echo ""
echo "Checking services..."
kubectl get svc -n $NAMESPACE

# Get load balancer URL
echo ""
echo "Waiting for Load Balancer..."
EXTERNAL_IP=""
while [ -z "$EXTERNAL_IP" ]; do
    EXTERNAL_IP=$(kubectl get svc loadbalancer-service -n $NAMESPACE -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
    sleep 5
done

echo ""
echo "============================================"
echo "Application is LIVE!"
echo "============================================"
echo "URL: http://$EXTERNAL_IP"
echo "============================================"

# Cleanup backup files
rm -f *.bak
