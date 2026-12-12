-- USERS TABLE
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(15) DEFAULT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'CANDIDATE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY email (email)
);

-- JOB DESCRIPTIONS TABLE
CREATE TABLE job_descriptions (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    company_name VARCHAR(100),
    job_role VARCHAR(100),
    description TEXT,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT job_descriptions_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- RESUMES TABLE
CREATE TABLE resumes (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    resume_name VARCHAR(255),
    file_path VARCHAR(500),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    version_number INT DEFAULT 1,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT resumes_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- APPLICATIONS TABLE
CREATE TABLE applications (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    job_role VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    package_offered VARCHAR(50),
    application_url VARCHAR(500),
    applied_date DATE,
    status VARCHAR(50),
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT applications_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- INTERVIEWS TABLE
CREATE TABLE interviews (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    round_name VARCHAR(100) NOT NULL,
    interview_date DATE,
    interview_time VARCHAR(20),
    meeting_link VARCHAR(500),
    status VARCHAR(50),
    feedback TEXT,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT interviews_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);
-- INTERVIEWS TABLE
CREATE TABLE interviews (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    round_name VARCHAR(100) NOT NULL,
    interview_date DATE,
    interview_time VARCHAR(20),
    meeting_link VARCHAR(500),
    status VARCHAR(50),
    feedback TEXT,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    CONSTRAINT interviews_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT notifications_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

-- ATS ANALYSIS TABLE
CREATE TABLE ats_analysis (
    id INT NOT NULL AUTO_INCREMENT,
    resume_id INT,
    job_description_id INT,
    ats_score INT,
    matched_keywords TEXT,
    missing_keywords TEXT,
    recruiter_feedback TEXT,
    PRIMARY KEY (id),
    KEY resume_id (resume_id),
    KEY job_description_id (job_description_id),
    CONSTRAINT ats_analysis_ibfk_1
    FOREIGN KEY (resume_id)
    REFERENCES resumes(id),
    CONSTRAINT ats_analysis_ibfk_2
    FOREIGN KEY (job_description_id)
    REFERENCES job_descriptions(id)
);

-- ATS ANALYSIS TABLE
CREATE TABLE ats_analysis (
    id INT NOT NULL AUTO_INCREMENT,
    resume_id INT,
    job_description_id INT,
    ats_score INT,
    matched_keywords TEXT,
    missing_keywords TEXT,
    recruiter_feedback TEXT,
    PRIMARY KEY (id),
    KEY resume_id (resume_id),
    KEY job_description_id (job_description_id),
    CONSTRAINT ats_analysis_ibfk_1
    FOREIGN KEY (resume_id)
    REFERENCES resumes(id),
    CONSTRAINT ats_analysis_ibfk_2
    FOREIGN KEY (job_description_id)
    REFERENCES job_descriptions(id)
);
INSERT IGNORE INTO users (id, full_name, email, password, role)
VALUES (1, 'System Default', 'default@careerpilot.local', 'locked', 'CANDIDATE');

INSERT IGNORE INTO job_descriptions (id, user_id, company_name, job_role, description)
VALUES (1, 1, 'Default Company', 'General Role', 'Default job description');

CREATE TABLE password_reset_otp (

    id INT AUTO_INCREMENT PRIMARY KEY,

    email VARCHAR(100) NOT NULL,

    otp VARCHAR(6) NOT NULL,

    expiry_time TIMESTAMP NOT NULL,

    verified BOOLEAN DEFAULT FALSE
);