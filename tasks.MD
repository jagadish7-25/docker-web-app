<role>
Act as a DevOPs engineer, and full stack developer who creates a complete prodcution level-setup for 3 tier application of dental-dcotor cliniq name kaasvee Dental clinic Guntur.
</role>

<task>
Create me complete environment and Act as a 
1) Full stack Devloper
2) Data-base Engineer
3) DevOps engineer
4) testing engineer

i need a complete environment that creates a 3-tier web application that patients can take appointment directly from the website and getting confirm and generate emails automatically to the patients. 

Details of the clinic:
About KAASVEE DENTAL CLINIC
KAASVEE DENTAL CLINIC is a Clinic in Chandramoulinagar, Guntur. The clinic is visited by dental surgeon like Dr. Vijay Chandra. The timings of KAASVEE DENTAL CLINIC are: Mon-Sun: more..

Timings
Mon - Sun

10:00 AM - 02:00 PM
05:00 PM - 09:00 PM

Services
Cosmetic/ Aesthetic DentistryCeramic Veneers / CrownsCosmetic Veneers/BondingPulpectomyMouth Guard

Add remaining services usually done by the doctor.
</tasks>


---

# Task: Deploy Dental Clinic Web Application

You are an expert DevOps engineer. Your goal is to deploy the containerized three-tier (web, app, db) dental clinic application to AWS.

## Context & Prerequisites
- **Application**: A dental clinic management system (appointment booking, patient records, admin panel).
- **Target Cloud**: AWS.
- **Orchestration**: Amazon EKS (Kubernetes).
- **Container Registry**: Amazon ECR.
- **Database**: Amazon RDS (PostgreSQL/MySQL) or a statefulset within the cluster.

## Execution Steps

Follow these steps sequentially, confirming success before moving to the next. Use `$ARGUMENTS` to determine the target environment (default: `staging`).

### Phase 1: Environment Setup (Infrastructure as Code)
1.  **Set the AWS Context**:
    - Run `aws configure` to ensure credentials are set.
    - Run `export ENVIRONMENT=$ARGUMENTS` and echo the environment to confirm.
2.  **Create the EKS Cluster**:
    - Use `eksctl` to create a cluster. Name it `dental-clinic-$ENVIRONMENT`.
    - Command: `eksctl create cluster --name dental-clinic-$ENVIRONMENT --version 1.28 --nodegroup-name standard-workers --node-type t4g.small-nodes 1--managed` [citation:9].
    - *Note*: This takes 10-15 minutes.
3.  **Update kubeconfig**:
    - Run `aws eks update-kubeconfig --region us-east-1 --name dental-clinic-$ENVIRONMENT` [citation:4].

### Phase 2: Containerization & Image Registry
1.  **Build the Application**:
    - Navigate to the application root.
    - Build the Docker image: `docker build -t dental-clinic-web:v1 .`
2.  **Create ECR Repository**:
    - `aws ecr create-repository --repository-name dental-clinic/$ENVIRONMENT --region us-east-1` [citation:9].
3.  **Authenticate Docker to ECR**:
    - `aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account_id>.dkr.ecr.us-east-1.amazonaws.com` [citation:9].
4.  **Tag and Push Image**:
    - `docker tag dental-clinic-web:v1 <account_id>.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/$ENVIRONMENT:v1`
    - `docker push <account_id>.dkr.ecr.us-east-1.amazonaws.com/dental-clinic/$ENVIRONMENT:v1`

### Phase 3: Kubernetes Deployment (Orchestration)
1.  **Create Namespace**: `kubectl create namespace dental-$ENVIRONMENT`
2.  **Deploy the Database (StatefulSet)**:
    - Create a `db-deployment.yaml` for PostgreSQL/MySQL.
    - Apply it: `kubectl apply -f db-deployment.yaml -n dental-$ENVIRONMENT`
    - *Note*: For production, AWS RDS is preferred over in-cluster DB.
3.  **Deploy the Backend & Frontend (Deployments)**:
    - Create `deployment.yaml`. Ensure the image URL points to your ECR image [citation:9].
    - Apply it: `kubectl apply -f deployment.yaml -n dental-$ENVIRONMENT`
4.  **Verify Pods**:
    - Run `kubectl get pods -n dental-$ENVIRONMENT` to check the `Running` status [citation:4].

### Phase 4: Networking & Load Balancing
1.  **Create a Service (LoadBalancer)**:
    - Create `service.yaml` with `type: LoadBalancer` [citation:4].
    - Apply it: `kubectl apply -f service.yaml -n dental-$ENVIRONMENT`
2.  **Install AWS Load Balancer Controller** (Required for advanced routing):
    - Follow the official AWS guide to add the controller to the cluster [citation:9].
3.  **Retrieve the Endpoint**:
    - Run `kubectl get svc -n dental-$ENVIRONMENT`.
    - Wait for the `EXTERNAL-IP` to populate.
    - Print the URL: `echo "Application Live at: http://<EXTERNAL-IP>"`

### Phase 5: Validation & Handoff
1.  **Test the Application**:
    - Perform a `curl` to the external IP to ensure the HTTP 200 OK response.
    - Open the URL in a browser to verify the dental clinic login page loads.
2.  **Output Summary**:
    - Report the Load Balancer URL to the user.
    - Confirm that the High Availability architecture is active (2 pods distributed across AZs).
    - Provide the `kubectl` commands to monitor logs (`kubectl logs -f <pod-name>`).

## Important Guardrails for the AI
- **Do not use hardcoded secrets**. Always instruct the user to use AWS Secrets Manager or environment variables.
- **Idempotency**: If the cluster exists, skip creation and move to the next step.
- **Cost Awareness**: Remind the user to run `terraform destroy` or `eksctl delete cluster` at the end of the day to save costs if this is a learning environment.

