# K-URA — 한국 사주 운세 (1차)

생년월일·태어난 시간을 입력하면 사주 / 오행 / 오늘의 운세 / 오늘의 행운을 보여주는 웹앱 (일본어 기본, 한국어 지원).

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 계산 엔진·화면 테스트
npm run build    # 타입 검사 + 빌드
```

- 설계: [docs/DESIGN.md](docs/DESIGN.md)
- 입력 정보는 sessionStorage에만 저장 (탭을 닫으면 삭제, 서버 전송 없음)
