# Kaasvee Dental Clinic - 3-Tier Web Application

A complete production-ready dental clinic management system with online appointment booking, automatic email confirmations, and admin dashboard.

## 🏥 About Kaasvee Dental Clinic

**Location:** Chandramoulinagar, Guntur, Andhra Pradesh  
**Doctor:** Dr. Vijay Chandra - Dental Surgeon  
**Timings:** Mon-Sun: 10:00 AM - 02:00 PM, 05:00 PM - 09:00 PM

## 🚀 Services Offered

- Cosmetic / Aesthetic Dentistry
- Ceramic Veneers / Crowns
- Cosmetic Veneers / Bonding
- Pulpectomy (Root Canal Treatment)
- Mouth Guard
- Teeth Whitening
- Dental Implants
- Orthodontics (Braces & Aligners)
- Periodontal Treatment
- Tooth Extraction
- Dental Fillings
- Pediatric Dentistry
- Emergency Dental Care

## 📁 Project Structure

```
docker-web-app/
├── backend/                 # Node.js/Express API server
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Email service
│   │   ├── middleware/     # Auth middleware
│   │   └── db/             # Database connection & migrations
│   ├── Dockerfile
│   └── package.json
├── frontend/               # React SPA
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── App.jsx
│   │   └── api.js
│   ├── Dockerfile
│   └── package.json
├── infrastructure/
│   ├── k8s/               # Kubernetes manifests
│   │   ├── namespace.yaml
│   │   ├── database-statefulset.yaml
│   │   ├── backend-deployment.yaml
│   │   ├── frontend-deployment.yaml
│   │   ├── ingress.yaml
│   │   └── apply.sh
│   ├── terraform/         # Terraform IaC
│   │   ├── main.tf
│   │   ├── eks.tf
│   │   ├── ecr.tf
│   │   └── outputs.tf
│   ├── quick-start.sh     # Local development
│   └── aws-deploy.sh      # AWS deployment
├── docker-compose.yml
└── tasks.MD
```

## 🛠️ Quick Start (Local Development)

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (optional, for local development)

### Steps

1. **Clone and setup:**
```bash
cd docker-web-app
chmod +x infrastructure/quick-start.sh
./infrastructure/quick-start.sh
```

2. **Access the application:**
- Frontend: http://localhost
- Backend API: http://localhost:3000
- Admin Panel: http://localhost/admin

3. **Default admin credentials:**
- Username: `admin`
- Password: `admin123`

4. **Configure email (optional):**
Edit `.env` file with your SMTP credentials for appointment confirmation emails.

## ☁️ AWS Deployment

### Prerequisites
- AWS CLI configured (`aws configure`)
- eksctl installed
- kubectl installed
- Terraform (optional)

### Deploy with Script

```bash
chmod +x infrastructure/aws-deploy.sh
./infrastructure/aws-deploy.sh
```

### Manual Deployment

1. **Create EKS Cluster:**
```bash
eksctl create cluster \
  --name kaasvee-dental \
  --version 1.28 \
  --region us-east-1 \
  --nodegroup-name standard-workers \
  --node-type t3.medium \
  --nodes 2
```

2. **Build and push images:**
```bash
# Authenticate to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t dental-clinic/backend ./backend
docker build -t dental-clinic/frontend ./frontend
```

3. **Deploy to Kubernetes:**
```bash
cd infrastructure/k8s
./apply.sh
```

## 🔧 Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kaasvee_dental
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Frontend
No environment variables needed (uses proxy in development).

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm install
npm test
```

### Frontend Tests
```bash
cd frontend
npm install
npm test
```

## 📊 Kubernetes Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Load Balancer                     │
│                  (AWS ALB/NLB)                       │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│                   Ingress Controller                 │
└─────────────────────┬───────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │    Backend      │
│   Deployment    │     │   Deployment    │
│   (2 replicas)  │     │   (2 replicas)  │
└─────────────────┘     └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   PostgreSQL    │
                        │   StatefulSet   │
                        │   (10Gi PVC)    │
                        └─────────────────┘
```

## 🔐 Security Features

- JWT-based authentication for admin panel
- Password hashing with bcrypt
- CORS protection
- SQL injection prevention (parameterized queries)
- Input validation with express-validator
- Kubernetes secrets for sensitive data

## 📧 Email Integration

The application automatically sends confirmation emails when appointments are booked. Configure SMTP settings in `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## 💰 Cost Estimate (AWS)

| Resource | Configuration | Monthly Cost |
|----------|--------------|--------------|
| EKS Cluster | Managed Control Plane | ~$73 |
| Node Group | 2x t3.medium | ~$60 |
| ECR | Image storage | ~$1 |
| Load Balancer | ALB | ~$16 |
| **Total** | | **~$150/month** |

**To reduce costs:** Delete cluster when not in use:
```bash
eksctl delete cluster --name kaasvee-dental --region us-east-1
```

## 📝 API Endpoints

### Public Endpoints
- `POST /api/appointments` - Book appointment
- `GET /api/services` - List services
- `GET /health` - Health check

### Admin Endpoints (requires auth)
- `GET /api/admin/appointments` - List all appointments
- `PATCH /api/admin/appointments/:id/status` - Update status
- `DELETE /api/admin/appointments/:id` - Delete appointment
- `GET /api/admin/patients` - List all patients

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Run tests
4. Submit PR

## 📄 License

MIT License - See LICENSE file for details.

---

**Built with:** React, Node.js, Express, PostgreSQL, Docker, Kubernetes, AWS
