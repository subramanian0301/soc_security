-- SOC Platform Database Initialization
CREATE DATABASE IF NOT EXISTS soc_platform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON soc_platform.* TO 'soc_user'@'%';
FLUSH PRIVILEGES;
