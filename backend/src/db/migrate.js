const pool = require('./index').pool;

const migrations = [
  // Users table for admin authentication
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Services table
  `CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    duration_minutes INTEGER DEFAULT 30,
    price DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Patients table
  `CREATE TABLE IF NOT EXISTS patients (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    date_of_birth DATE,
    address TEXT,
    city VARCHAR(100) DEFAULT 'Guntur',
    state VARCHAR(100) DEFAULT 'Andhra Pradesh',
    pincode VARCHAR(10),
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Appointments table
  `CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
    service_id INTEGER REFERENCES services(id),
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    notes TEXT,
    confirmation_sent BOOLEAN DEFAULT false,
    reminder_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Appointment status history for tracking
  `CREATE TABLE IF NOT EXISTS appointment_status_history (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER REFERENCES appointments(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by INTEGER REFERENCES users(id),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

  // Insert default admin user (password: admin123)
  `INSERT INTO users (username, email, password_hash, role)
   VALUES ('admin', 'admin@kaasveedental.com', '$2a$10$rQZ9vXJXL5K5Z5Z5Z5Z5ZeYhQGYhQGYhQGYhQGYhQGYhQGYhQGYhQ', 'admin')
   ON CONFLICT (username) DO NOTHING`,

  // Insert default services
  `INSERT INTO services (name, description, duration_minutes, price) VALUES
    ('Cosmetic Dentistry', 'Complete cosmetic dental care including whitening and bonding', 60, 5000),
    ('Ceramic Veneers / Crowns', 'High-quality ceramic veneers and crowns for natural looking smile', 90, 8000),
    ('Cosmetic Veneers/Bonding', 'Advanced bonding techniques for aesthetic improvements', 60, 4000),
    ('Pulpectomy', 'Root canal treatment for infected teeth', 90, 3500),
    ('Mouth Guard', 'Custom fitted mouth guards for sports and bruxism', 30, 1500),
    ('Teeth Whitening', 'Professional teeth whitening treatment', 45, 3000),
    ('Dental Implants', 'Single tooth implant with crown', 120, 25000),
    ('Orthodontics', 'Braces and aligners for teeth alignment', 45, 2000),
    ('Periodontal Treatment', 'Gum disease treatment and scaling', 60, 2500),
    ('Tooth Extraction', 'Simple and surgical tooth extraction', 30, 1000),
    ('Dental Fillings', 'Composite and amalgam fillings', 30, 800),
    ('Root Canal Treatment', 'Complete endodontic therapy', 90, 4000),
    ('Pediatric Dentistry', 'Specialized dental care for children', 30, 1000),
    ('Emergency Dental Care', 'Urgent dental treatments', 30, 1500)
   ON CONFLICT DO NOTHING`
];

async function runMigrations() {
  try {
    console.log('Starting database migrations...');

    for (let i = 0; i < migrations.length; i++) {
      console.log(`Running migration ${i + 1}/${migrations.length}...`);
      await pool.query(migrations[i]);
    }

    console.log('All migrations completed successfully!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    await pool.end();
    process.exit(1);
  }
}

runMigrations();
