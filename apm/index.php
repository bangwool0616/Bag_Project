<?php
/**
 * APM (Apache + PHP + MySQL) 버전 진입점 예시
 * 사용 방법:
 * 1) XAMPP 설치 후 Apache / MySQL 실행
 * 2) phpMyAdmin 에서 apm/schema.sql 실행
 * 3) Project_1 폴더를 htdocs/ 에 복사 후 http://localhost/Project_1/apm/ 접속
 */
require_once __DIR__ . '/config/db.php';

$category = isset($_GET['category']) ? trim($_GET['category']) : 'all';
$allowed = ['all', 'tote', 'crossbody', 'shoulder', 'mini'];
if (!in_array($category, $allowed, true)) {
    $category = 'all';
}

if ($category === 'all') {
    $stmt = $pdo->query('SELECT * FROM bags ORDER BY created_at ASC');
} else {
    $stmt = $pdo->prepare('SELECT * FROM bags WHERE category = :category ORDER BY created_at ASC');
    $stmt->execute([':category' => $category]);
}
$bags = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ATELIER NOIR — APM Exhibition</title>
  <link rel="stylesheet" href="../assets/css/style.css" />
</head>
<body>
  <main class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <p class="eyebrow">APM (Apache · PHP · MySQL) Mode</p>
          <h2>Database-Driven Bag List</h2>
        </div>
        <div class="filter-bar">
          <?php foreach ($allowed as $cat): ?>
            <a class="filter-btn <?= $category === $cat ? 'active' : '' ?>"
               href="?category=<?= htmlspecialchars($cat, ENT_QUOTES, 'UTF-8') ?>">
              <?= strtoupper($cat) ?>
            </a>
          <?php endforeach; ?>
        </div>
      </div>

      <div class="product-grid">
        <?php foreach ($bags as $bag): ?>
          <article class="product-card">
            <div class="product-thumb" style="background: linear-gradient(155deg, #2d2925 0%, #171513 100%);">
              <?php if (!empty($bag['badge'])): ?>
                <span class="product-badge"><?= htmlspecialchars($bag['badge'], ENT_QUOTES, 'UTF-8') ?></span>
              <?php endif; ?>
              <div class="bag-silhouette"><?= strtoupper(htmlspecialchars($bag['category'], ENT_QUOTES, 'UTF-8')) ?></div>
              <span class="thumb-label"><?= htmlspecialchars($bag['model_image_path'], ENT_QUOTES, 'UTF-8') ?></span>
            </div>
            <div class="product-body">
              <p class="product-cat"><?= htmlspecialchars($bag['category'], ENT_QUOTES, 'UTF-8') ?></p>
              <h3 class="product-title"><?= htmlspecialchars($bag['name'], ENT_QUOTES, 'UTF-8') ?></h3>
              <p class="product-price">₩<?= number_format((int)$bag['price']) ?></p>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </div>
  </main>
</body>
</html>
