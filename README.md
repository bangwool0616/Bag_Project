# ATELIER NOIR — 인터렉티브 가방 전시 웹 틀

로그인, 게시판, 외부 API 없이 오직 **가방 제품 소개와 AI 모델 사진·영상 전시**에 집중한 초기 프로젝트 템플릿입니다.

## 폴더 구조

```text
Project_1/
├── index.html              # 바로 열어볼 수 있는 정적 UI/UX 메인 페이지
├── assets/
│   ├── css/style.css       # 반응형 디자인 및 인터렉션 스타일
│   ├── js/
│   │   ├── data.js         # 임시 가방 데이터 (DB 없이 바로 수정 가능)
│   │   └── app.js          # 필터, 상세 모달, 컬러 선택, 뷰 탭 전환
│   ├── images/             # AI 모델 착용 사진·가방 디테일 이미지 보관
│   └── videos/             # AI 모델 모션 영상(MP4) 보관
├── apm/                    # 추후 APM(Apache + PHP + MySQL) 확장용 틀
│   ├── config/db.php       # MySQL PDO 연결 설정
│   ├── schema.sql          # bags 테이블 생성 및 샘플 데이터 SQL
│   └── index.php           # PHP + MySQL 기반 제품 목록 예시
└── README.md
```

## 바로 확인하는 방법
1. `index.html` 파일을 더블클릭해 브라우저에서 바로 열면 됩니다. (서버 설치 불필요)
2. `apm/` 버전을 테스트하려면 XAMPP 설치 → Apache·MySQL 시작 → phpMyAdmin에서 `apm/schema.sql` 실행 후 `http://localhost/Project_1/apm/`로 접속하세요.

## 추후 AI 콘텐츠 교체 방법
1. 생성한 모델 사진은 `assets/images/`에, 영상은 `assets/videos/`에 넣습니다.
2. `assets/js/data.js`의 경로를 실제 파일명에 맞춥니다.
3. `index.html`의 히어로 영상 `<video>` 주석을 해제하면 메인 배경에 영상이 자동 재생됩니다.
