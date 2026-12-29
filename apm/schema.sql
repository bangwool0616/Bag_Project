-- APM (Apache + PHP + MySQL) 확장용 임시 데이터베이스 스키마
-- 로그인·게시판 없이 오직 가방 전시 데이터만 관리하는 경량 구조입니다.

CREATE DATABASE IF NOT EXISTS bag_exhibition
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bag_exhibition;

CREATE TABLE IF NOT EXISTS bags (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  price INT UNSIGNED NOT NULL DEFAULT 0,
  badge VARCHAR(40) DEFAULT NULL,
  description TEXT,
  size_spec VARCHAR(80),
  weight_spec VARCHAR(40),
  material_spec VARCHAR(120),
  strap_spec VARCHAR(120),
  model_image_path VARCHAR(255),
  front_image_path VARCHAR(255),
  detail_image_path VARCHAR(255),
  motion_video_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO bags (id, name, category, price, badge, description, size_spec, weight_spec, material_spec, strap_spec, model_image_path, front_image_path, detail_image_path, motion_video_path)
VALUES
  ('noir-architect-tote', 'Architect Tote L', 'tote', 389000, 'SIGNATURE',
   '직선적인 비율과 넉넉한 수납력을 갖춘 데일리 토트백.', '38 × 29 × 14 cm', '740 g', 'Full-Grain Calfskin', '핸들 높이 24 cm',
   '../assets/images/tote-model.jpg', '../assets/images/tote-front.jpg', '../assets/images/tote-detail.jpg', '../assets/videos/tote-motion.mp4'),
  ('arc-crossbody-m', 'Arc Saddle Crossbody', 'crossbody', 279000, 'NEW',
   '몸을 따라 부드럽게 감기는 곡선형 크로스백.', '24 × 17 × 8 cm', '420 g', 'Vegetable-Tanned Leather', '조절형 92 – 118 cm',
   '../assets/images/crossbody-model.jpg', '../assets/images/crossbody-front.jpg', '../assets/images/crossbody-detail.jpg', '../assets/videos/crossbody-motion.mp4');
