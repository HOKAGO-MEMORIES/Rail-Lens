<p align="center">
  <img src="./assets/logo.png" alt="Rail Lens Logo" width="160" />
</p>

# Rail Lens

> **구글 지도 스크린샷만으로 서울의 지하철 및 철도 노선을 쉽게 이해하세요.**

Rail Lens는 Gemini의 멀티모달 이해 능력을 활용하여 화면에 표시된 철도 옵션을 설명하고, 요금 체계 및 티켓 차이점을 명확히 하며, 처음 방문한 외국인 여행자에게 가장 알맞은 선택지를 추천합니다. (별도의 새로운 경로를 계산하거나 실시간 운행 데이터를 아는 것처럼 가장하지 않습니다.)

### 🎬 데모 영상 (Demo Video)

[![Rail Lens 데모 영상](https://img.youtube.com/vi/Mebn5T4M88E/0.jpg)](https://youtu.be/Mebn5T4M88E)

*(이미지를 클릭하면 유튜브 데모 영상 링크로 이동합니다)*

---

## 📌 문제 및 해결책 (Problem & Solution)

### 문제점 (The Problem)
구글 지도는 유효한 경로를 제공하지만, 처음 한국을 방문한 여행자는 수도권 지하철과 예약제 철도 서비스(KTX, ITX 등) 간의 차이점을 이해하는 데 여전히 어려움을 겪을 수 있습니다.

### Rail Lens의 해결책 (The Rail Lens Solution)
Rail Lens는 사용자가 업로드한 구글 지도 대중교통 경로 스크린샷을 분석하여 명확하고 단순화된 설명으로 옵션을 해설합니다. 일반 교통카드를 사용할 수 있는지 아니면 별도의 승차권 발권이 필요한지 알려주고, 유용한 노선 설명을 제공하며, 여행자가 확신을 갖고 이동할 수 있도록 안내합니다.

---

## 🗺️ 사용자 흐름 (User Flow)

1. **스크린샷 업로드:** 구글 지도 대중교통 경로 스크린샷을 1~3장 업로드합니다.
2. **선호도 선택:** 중요하게 생각하는 기준을 선택합니다 (예: *처음 방문자에게 가장 쉬운 경로*, *지하철만 이용*, *별도 철도 승차권 불필요*, *가장 빠른 경로*).
3. **분석:** 사용자의 선호도와 함께 스크린샷 이미지를 Gemini가 처리합니다.
4. **명확한 조언 확인:** 단순화된 권장 사항, 티켓 요구 사항, 구조화된 경고 배지 및 노선 설명을 확인합니다.

---

## ✨ 핵심 기능 (Key Features)

* **스크린샷 증거 기반 분석 (Evidence-Aware Analysis):** 스크린샷에 실제로 보이는 내용만 설명하며, 출발지/목적지 및 노선 세부 정보를 안정적으로 추출합니다.
* **지능적인 추가 촬영 요청 (Smart Next-Capture Requests):** 분석에 더 많은 컨텍스트가 필요한 경우, 오류를 내는 대신 구체적인 추가 스크린샷(예: 확대된 대중교통 단계)을 요청합니다.
* **SEO 최적화 및 접근성 높은 UI:** 직관적인 노선도 형태로 디자인되었으며, 모바일 기기에 최적화되어 있고 스크린 리더를 지원합니다.
* **개인정보 보호 설계 (Privacy by Design):** 사용자 계정이나 데이터베이스, 데이터 영구 저장이 없습니다. 이미지는 메모리 내에서만 처리되며 절대 저장되지 않습니다.

---

## 🏗️ 아키텍처 (Architecture)

```mermaid
graph LR
    Browser[웹 브라우저 / React] -->|POST /api/analyze| CloudRun[Google Cloud Run / FastAPI]
    CloudRun -->|멀티모달 API| Gemini[Gemini Pro Multimodal Model]
    Gemini -->|구조화된 JSON 응답| CloudRun
    CloudRun -->|Pydantic 응답 스키마| Browser
```

---

## 📂 저장소 구조 (Repository Structure)

```text
rail-lens/
├── assets/                  # 공유 에셋 및 프로젝트 로고
│   └── logo.png
├── backend/                 # FastAPI 백엔드 서버
│   ├── main.py              # 애플리케이션 진입점 및 SPA 라우팅
│   ├── schemas.py           # Pydantic 스키마 (API 규격)
│   ├── gemini_service.py    # Google GenAI SDK 인터페이스
│   ├── prompt.py            # 멀티모달 시스템 프롬프트/지침
│   └── transit_reference.py # 정적 대중교통 규칙 및 헬퍼
├── frontend/                # React + Vite + TypeScript 프론트엔드 SPA
│   ├── src/
│   │   ├── App.tsx          # 단일 페이지 상태 머신 및 UI
│   │   ├── App.css          # 모바일 우선 노선도 스타일 CSS
│   │   └── types.ts         # TypeScript API 타입 정의
│   └── public/
│       └── logo.png         # 공개 로고 에셋
├── Dockerfile               # 컨테이너 빌드 통합 파일
├── requirements.txt         # 안전하고 업데이트된 Python 종속성 목록
└── .gitignore               # 비밀키 및 node_modules 제외 설정
```

---

## 💻 로컬 설정 및 실행 (Local Setup & Run)

### 사전 요구사항
* Python 3.9 이상
* Node.js 18 이상

### 환경 설정
루트 디렉토리에 `.env` 파일을 생성합니다:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

### 백엔드 & 프론트엔드 실행 (로컬 개발)
1. **프론트엔드 빌드:**
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. **백엔드 시작:**
   ```bash
   cd ../backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r ../requirements.txt
   uvicorn main:app --host 127.0.0.1 --port 8080
   ```
3. 브라우저를 열고 `http://127.0.0.1:8080`으로 접속합니다.

---

## ☁️ Cloud Run 배포 (CLI)

GitHub 연동이나 파이프라인 설정 없이, 단 하나의 명령어로 앱 전체를 배포할 수 있습니다:

```bash
# 1. Google Cloud 로그인
gcloud auth login

# 2. 해커톤 GCP 프로젝트 ID 설정
gcloud config set project kr-ai-hackathon26gmp-2211

# 3. Cloud Run 배포 (소스 빌드 및 배포 자동 수행)
gcloud run deploy rail-lens \
  --source . \
  --region asia-northeast3 \
  --allow-unauthenticated \
  --set-env-vars="GEMINI_API_KEY=your_gemini_api_key_here,GEMINI_MODEL=gemini-2.5-flash"
```

배포가 완료되면 CLI에 **Service URL**이 출력됩니다:
```text
Service URL: https://rail-lens-xxxxxxxxx.a.run.app
```
해당 URL을 클릭하여 활성화된 웹 애플리케이션을 즉시 실행할 수 있습니다!

---

## 🔒 개인정보 보호 및 책임감 있는 AI (Privacy & Responsible AI)

* **휘발성 처리:** 업로드된 경로 스크린샷은 현재 요청을 처리하기 위해 메모리상에서만 활용되며, 로컬 파일 시스템이나 데이터베이스에 영구적으로 저장되지 않습니다.
* **추적 불가:** 쿠키, 사용자 추적 또는 계정 생성이 필요하지 않습니다.
* **면책 조항:** Rail Lens는 사용자의 스크린샷을 분석하여 안내 정보를 제공할 뿐입니다. 여행 시에는 반드시 공식 대중교통 앱이나 역 내 실시간 안내판을 통해 실시간 운행 시간표와 승강장 번호를 한 번 더 확인하시기 바랍니다.
