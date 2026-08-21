# 소상공인 창업 지원자금 검색 챗봇 - 핸드오버 문서

## 1. 프로젝트 개요

### 목적
소상공인/창업자가 정부 지원사업을 쉽게 검색할 수 있는 **챗봇 서비스**

### 핵심 기능
- 💬 채팅으로 지원사업 검색 (창업자금, 교육, 마케팅 등)
- 🔍 4개 정부 API 통합 검색 (기업마당, K-Startup, 중소벤처24, 소상공인진흥공단)
- 🏢 **소상공인 창업자금** 특화 검색 (핵심 기능)
- 🌐 웹 채팅 UI 제공
- 🔌 REST API + WebSocket 지원

### 기술 스택
| 구분 | 기술 |
|------|------|
| 서버 | Node.js + Express |
| 실시간 | Socket.IO |
| HTTP | Axios |
| XML파싱 | xml2js |
| 보안 | Helmet, CORS |
| 로깅 | Winston |
| 정부API | 기업마당, K-Startup, 중소벤처24, 소상공인진흥공단 |

---

## 2. 프로젝트 구조

```
chat_bot_sosangong/
└── server/
    ├── package.json
    ├── .env                          # API 키 설정
    └── src/
        ├── server.js                 # Express 서버 (진입점)
        ├── govSupport/               # 정부 API 클라이언트 (기존 MCP 코드)
        │   ├── clients/
        │   │   ├── bizinfoSupport.js     # 기업마당
        │   │   ├── kstartupSupport.js    # K-Startup
        │   │   ├── smes24PublicNotice.js # 중소벤처24
        │   │   └── sosangongSupport.js   # 소상공인진흥공단 (신규)
        │   ├── core/
        │   │   ├── cache.ts
        │   │   ├── dedup.ts
        │   │   └── store.ts
        │   ├── tools/                    # MCP 도구 (참고용)
        │   ├── types/
        │   │   ├── common.ts
        │   │   ├── bizinfo.ts
        │   │   ├── kstartup.ts
        │   │   ├── smes24.ts
        │   │   └── sosangong.ts          # 소상공인 타입 (신규)
        │   ├── env.ts
        │   └── smesQueryEncoding.ts
        ├── services/
        │   ├── chatService.js            # 채팅 메시지 처리
        │   └── searchService.js          # 통합 검색 로직
        ├── routes/
        │   ├── chat.js                   # POST /api/chat
        │   └── search.js                 # POST /api/search, /api/search/startup
        ├── utils/
        │   └── logger.ts
        └── public/
            └── index.html                # 웹 채팅 UI
```

---

## 3. API 엔드포인트

### 채팅
```
POST /api/chat
Body: { "message": "창업 자금 알려줘" }
Response: {
  "text": "📋 검색 결과 (3건)\n\n1. **청년창업지원**\n...",
  "count": 3,
  "suggestions": ["더 자세히", "다른 키워드 검색"]
}
```

### 통합 검색
```
POST /api/search
Body: { "keyword": "창업", "field": "창업", "region": "서울" }
Response: { "ok": true, "count": 15, "results": [...] }
```

### 창업자금 특화 검색
```
POST /api/search/startup
Body: { "keyword": "자금", "region": "경기" }
Response: { "ok": true, "count": 8, "results": [...] }
```

### 헬스체크
```
GET /api/health
Response: { "status": "ok", "service": "소상공인 창업지원 챗봇", "version": "1.0.0" }
```

### WebSocket
```
접속: ws://localhost:3000
이벤트: "chat message" → "chat response"
```

---

## 4. 정부 API 설정

### 필수 API 키 (4개)

| API | 발급처 | 환경변수 | 용도 |
|-----|--------|----------|------|
| 기업마당 | bizinfo.go.kr | `BIZINFO_API_KEY` | 중소기업 지원사업 |
| 공공데이터포털 | data.go.kr | `PUBLIC_DATA_SERVICE_KEY` | K-Startup 창업지원 |
| 중소벤처24 | smes.go.kr | `SMES24_API_KEY` | 중소기업 공고 |
| 소상공인진흥공단 | data.go.kr | `SOSANGONG_API_KEY` | 소상공인 창업자금 ⭐핵심 |

### .env 설정
```env
PORT=3000
NODE_ENV=development
BIZINFO_API_KEY=여기에_키
PUBLIC_DATA_SERVICE_KEY=여기에_키
SMES24_API_KEY=여기에_키
SOSANGONG_API_KEY=여기에_키
LOG_LEVEL=debug
```

---

## 5. 실행 방법

### 로컬 실행
```bash
cd server
npm install
npm run dev
# → http://localhost:3000
```

### 프로덕션
```bash
cd server
npm start
```

---

## 6. 챗봇 사용법

| 입력 예시 | 인식 결과 |
|-----------|----------|
| "창업 자금 알려줘" | field=창업, keyword=자금 |
| "서울 창업 지원" | field=창업, region=서울 |
| "마케팅 지원" | field=마케팅 |
| "경기도 자금" | region=경기, keyword=자금 |
| "교육 지원" | field=교육 |
| "안녕" | 인사말 응답 |

### 인식 키워드
- **분야**: 창업, 자금, 교육, 상권, 마케팅, 기술, 인력, 해외
- **지역**: 서울, 부산, 대구, 인천, 광주, 대전, 울산, 세종, 경기, 강원, 충북, 충남, 전북, 전남, 경북, 경남, 제주

---

## 7. 기존 MCP 코드 (govSupport/)

`gov_support_mcp` 프로젝트에서 복사한 코드:
- **clients/**: 3개 정부 API 클라이언트 (TS 원본 + JS 래퍼)
- **core/**: 캐시, 중복제거, 스토어
- **tools/**: MCP 도구 (alertProfile, eligibility, draftTools 등)
- **types/**: TypeScript 타입 정의

> **참고**: tools/는 MCP 서버용으로 챗봇에서 직접 사용하지 않지만, 향후 확장 시 활용 가능

---

## 8. 확장 계획

- [ ] 카카오톡 채널 연동
- [ ] GPT/OpenAI 연동으로 자연어 처리 고도화
- [ ] 알림 기능 (새로운 지원사업 등록 시)
- [ ] 관리자 대시보드
- [ ] 모바일 앱 (React Native)

---

## 9. 연락처

| 항목 | 내용 |
|------|------|
| 프로젝트 | 소상공인 창업 지원자금 검색 챗봇 |
| 기반코드 | github.com/Matt7749/gov_support_mcp |
| 버전 | 1.0.0 |
| 최종수정 | 2025-05 |
