<?php
/**
 * APM (Apache + PHP + MySQL) DB 연결 설정 예시
 * XAMPP 기본 설치 기준: host=127.0.0.1, user=root, password=''
 */
$DB_HOST = '127.0.0.1';
$DB_NAME = 'bag_exhibition';
$DB_USER = 'root';
$DB_PASS = '';

try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    // 개발 중 확인용 (배포 시에는 상세 에러 메시지를 숨기세요)
    http_response_code(500);
    echo 'DB 연결 실패: ' . htmlspecialchars($e->getMessage(), ENT_QUOTES, 'UTF-8');
    exit;
}
