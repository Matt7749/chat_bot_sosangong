# 소상공인 챗봇 프로젝트 핸드오버 문서

## 1. 프로젝트 개요
- **목적**: 소상공인을 위한 자동 응답 챗봇 구축
- **주요 기능**
  - 영업시간 안내
  - 제품·서비스 정보 제공
  - 예약 및 주문 접수
  - FAQ 자동 응답
- **대상 플랫폼**: 카카오톡 채널, 웹 위젯, 페이스북 메신저 등

## 2. 시스템 아키텍처
```
┌───────────────────────┐        ┌───────────────────────┐
│  사용자 채팅 클라이언트 │─────▶│   메시지 브로커 (Kafka)│
└───────────────────────┘        └───────────────────────┘
          │                                 │
          ▼                                 ▼
┌───────────────────────┐        ┌───────────────────────┐
│  채팅 연동 서버 (Node) │─────▶│   챗봇 엔진 (Python)  │
└───────────────────────┘        └───────────────────────┘
          │                                 │
          ▼                                 ▼
┌───────────────────────┐        ┌───────────────────────┐
│   데이터베이스 (Postgres)│◀─────│   외부 API (결제, 지도)│
└───────────────────────┘        └───────────────────────┘
```
- **채팅 연동 서버**: Express + Socket.io, 카카오톡 API, REST 엔드포인트 제공
- **챗봇 엔진**: Rasa 혹은 Dialogflow 기반, 커스텀 NLU 모델
- **데이터베이스**: 고객 상담 로그, 예약, 주문 데이터 저장

## 3. 개발 환경 설정
```bash
# 1️⃣ 레포지토리 클론
git clone https://github.com/your-org/smallbiz-chatbot.git
cd smallbiz-chatbot

# 2️⃣ Node 서버 설정
cd server
npm install
cp .env.example .env   # 환경변수 복사 후 수정
npm run dev   # 로컬 개발 서버 실행 (http://localhost:3000)

# 3️⃣ 챗봇 엔진 설정 (Python)
cd bot
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
rasa train   # 모델 학습
rasa run -m models --enable-api --cors "*"   # API 서버 실행

# 4️⃣ DB 초기화
psql -U postgres -d chatbot -f sql/init.sql
```
> **주의**: `.env` 파일에 `KAKAO_API_KEY`, `DB_URL` 등 실제 값 입력 필요.

## 4. 배포 방법
| 단계 | 설명 | 명령어 |
|------|------|--------|
| 1 | Docker 이미지 빌드 | `docker build -t smallbiz-chatbot .` |
| 2 | Docker Compose 로 실행 | `docker-compose up -d` |
| 3 | CI/CD (GitHub Actions) 설정 | `.github/workflows/deploy.yml` 참고 |
| 4 | 모니터링 | Grafana + Prometheus, 로그는 Loki에 전송 |

## 5. 운영 매뉴얼
### 5.1 로그 확인
```bash
# Node 서버 로그
docker logs -f chatbot_server
# Rasa 엔진 로그
docker logs -f chatbot_bot
```
### 5.2 모델 재학습
```bash
cd bot
rasa train
docker cp bot/models <container-id>:/app/models
docker restart chatbot_bot
```
### 5.3 데이터 백업
```bash
pg_dump -U postgres -F c -b -v -f backup_$(date +%F).backup chatbot
```
### 5.4 장애 복구
1. 컨테이너 상태 확인 `docker ps -a`
2. 비정상 컨테이너 재시작 `docker restart <container>`
3. DB 연결 오류 시 `docker exec -it db psql -U postgres`

## 6. FAQ
- **Q: 카카오 채널 연동이 안돼요**\
  A: `KAKAO_API_KEY` 가 올바른지, 카카오 디벨로퍼 콘솔에 webhook URL이 정확히 등록됐는지 확인.
- **Q: 예약 데이터가 DB에 안 들어가요**\
  A: `POST /api/reservation` 요청 본문 형식이 스키마와 일치하는지 검증 로그를 확인.
- **Q: 모델이 자꾸 오답을 내요**\
  A: 최신 대화 로그를 `data/training_data.yml`에 추가 후 재학습.

## 7. 연락처
- **프로젝트 매니저**: 김민수 (pm@smallbiz.co.kr)
- **기술 담당**: 이지현 (dev@smallbiz.co.kr)
- **지원 팀**: support@smallbiz.co.kr

---
*이 문서는 2026-04-30 기준 최신 상태이며, 변경 시 Git 커밋과 함께 업데이트해주세요.*
