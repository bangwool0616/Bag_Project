/**
 * 아카이브 프레임 데이터
 * - modelMedia: 기본 상태에서 블러(~40%) 처리되어 보이는 모델 착용 컷
 * - media: 커서를 올렸을 때 동그란 원 안에 선명하게 드러나는 가방 단독 컷
 * - ratio: "is-tall" (세로), "is-wide" (가로), "is-square" (정방)
 * - yOffset: 매거진처럼 자연스럽게 어긋난 수직 배치 (px)
 */
const ARCHIVE_ITEMS = [
  {
    id: "cut-01",
    num: "01",
    title: "black barrel shoulder",
    category: "shoulder",
    year: "2026",
    ratio: "is-tall",
    yOffset: -22,
    strip: "01 / black barrel — matte leather",
    note: "롱 스트랩과 버클 디테일이 돋보이는 블랙 레더 실린더 숄더백.",
    modelMedia: "assets/images/bag_1_look-Photoroom.jpg",
    media: "assets/images/bag_1.png",
    poster: "",
    fileHint: "assets/images/bag_1.png",
    bg: "radial-gradient(circle at 52% 42%, #3a3d40 0%, #8a8f94 45%, #e8e5de 86%)",
    glow: "radial-gradient(circle at 50% 42%, rgba(210, 224, 228, 0.24), transparent 62%)",
    specs: ["leather", "black / silver zip", "bag_1 set"]
  },
  {
    id: "cut-02",
    num: "02",
    title: "plum barrel bag",
    category: "barrel",
    year: "2026",
    ratio: "is-tall",
    yOffset: 24,
    strip: "02 / deep plum — glossy leather",
    note: "은은한 광택의 딥 플럼 레더와 실버 하드웨어가 어우러진 배럴백.",
    modelMedia: "assets/images/bag_2_look-Photoroom.jpg",
    media: "assets/images/bag_2.png",
    poster: "",
    fileHint: "assets/images/bag_2.png",
    bg: "radial-gradient(circle at 46% 45%, #4a2a47 0%, #7d5878 46%, #e6dfe4 84%)",
    glow: "radial-gradient(circle at 45% 48%, rgba(242, 232, 240, 0.26), transparent 60%)",
    specs: ["glossy leather", "deep plum / silver", "bag_2 set"]
  },
  {
    id: "cut-03",
    num: "03",
    title: "gold glitter frame",
    category: "frame",
    year: "2026",
    ratio: "is-tall",
    yOffset: -12,
    strip: "03 / champagne gold — glitter kiss-lock",
    note: "골드 글리터 바디와 플라워 참, 키스락 프레임이 포인트인 핸드백.",
    modelMedia: "assets/images/bag_3_look-Photoroom.jpg",
    media: "assets/images/bag_3.png",
    poster: "",
    fileHint: "assets/images/bag_3.png",
    bg: "radial-gradient(circle at 50% 44%, #c9ab78 0%, #e5c6c9 48%, #f5efe6 88%)",
    glow: "radial-gradient(circle at 50% 40%, rgba(250, 240, 224, 0.24), transparent 58%)",
    specs: ["glitter / metallic leather", "champagne gold / charm", "bag_3 set"]
  }
];
