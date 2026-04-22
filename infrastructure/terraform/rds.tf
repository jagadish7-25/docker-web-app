# Optional: RDS PostgreSQL (Alternative to in-cluster database)
# Uncomment to use managed RDS instead of Kubernetes StatefulSet

# resource "aws_db_subnet_group" "main" {
#   name       = "kaasvee-db-subnet-group"
#   subnet_ids = aws_subnet.private[*].id
#
#   tags = {
#     Name = "kaasvee-db-subnets"
#   }
# }
#
# resource "aws_security_group" "rds" {
#   name        = "kaasvee-rds-sg"
#   description = "Security group for RDS"
#   vpc_id      = aws_vpc.main.id
#
#   ingress {
#     from_port       = 5432
#     to_port         = 5432
#     protocol        = "tcp"
#     security_groups = [aws_eks_cluster.main.vpc_config[0].cluster_security_group_id]
#   }
#
#   tags = {
#     Name = "kaasvee-rds-sg"
#   }
# }
#
# resource "aws_db_instance" "postgres" {
#   identifier           = "kaasvee-dental-db"
#   engine               = "postgres"
#   engine_version       = "15"
#   instance_class       = "db.t3.micro"
#   allocated_storage    = 20
#   max_allocated_storage = 100
#   storage_type         = "gp2"
#   storage_encrypted    = true
#
#   db_name  = "kaasvee_dental"
#   username = "postgres"
#   password = var.db_password
#
#   vpc_security_group_ids = [aws_security_group.rds.id]
#   db_subnet_group_name   = aws_db_subnet_group.main.name
#
#   backup_retention_period = 7
#   backup_window          = "03:00-04:00"
#   maintenance_window     = "Mon:04:00-Mon:05:00"
#
#   skip_final_snapshot = true
#
#   tags = {
#     Name = "kaasvee-dental-rds"
#   }
# }
