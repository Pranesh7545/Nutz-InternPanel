-- Disable foreign key checks temporarily to drop old tables safely
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `Attendance`, `User`, `admin`, `intern`, `attendance`, `task`, `dailyAccomplishment`, `leave_requests`, `notifications`;
SET FOREIGN_KEY_CHECKS = 1;

-- Create intern table
CREATE TABLE `intern` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `intern_code` VARCHAR(4) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NULL,
    `domain` VARCHAR(100) NULL,
    `joining_date` DATE NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `assigned_admin_id` INTEGER NULL,
    UNIQUE INDEX `intern_intern_code_key`(`intern_code`),
    UNIQUE INDEX `intern_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- INSERT YOUR FIRST INTERN ACCOUNT:
INSERT INTO `intern` (`intern_code`, `name`, `email`, `password`, `status`) 
VALUES ('0001', 'Pranesh', 'pranesh@example.com', '123456', 'active');
