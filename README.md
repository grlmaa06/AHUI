# AHUI — AI-powered Smart Living

**Өрхийн хэрэглээний ухаалаг AI туслах**

AI Academy Changemakers 2026 | Team 22

![Next.js](https://img.shields.io/badge/Next.js-Frontend-black)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![Python](https://img.shields.io/badge/Python-ML-3776AB)
![Gemini](https://img.shields.io/badge/Gemini-Generative_AI-4285F4)

<p align="center">
  <img src="frontend/public/icons/logo.png" width="150" alt="AHUI Logo">
</p>

## 1. Төслийн танилцуулга

AHUI нь айл өрхийн өдөр тутмын хэрэглээ, бүтээгдэхүүний нөөц, худалдан авалт болон төсвийг хиймэл оюун ухааны тусламжтайгаар удирдах систем юм.

Хэрэглэгч бүтээгдэхүүний үлдэгдлээ бүртгэж, дуусах дөхсөн бүтээгдэхүүний сануулга авах, худалдан авалтын жагсаалт үүсгэх, баримтын мэдээллийг AI ашиглан таних, өрхийн төсвөө хянах боломжтой.

## 2. Шийдвэрлэж буй асуудал

Айл өрхүүд өдөр тутмын хэрэглээний бүтээгдэхүүнээ тогтмол хянадаггүйгээс дараах асуудлууд үүсдэг.

- Хэрэгцээт бүтээгдэхүүн гэнэт дуусах
- Байгаа бүтээгдэхүүнээ давхар худалдан авах
- Шаардлагагүй зардал гаргах
- Өрхийн төсвөө тогтмол хянахад хүндрэлтэй байх
- Худалдан авалтын мэдээллийг гараар бүртгэхэд цаг зарцуулах
- Гэр бүлийн гишүүдийн худалдан авалтын мэдээлэл зөрөх

AHUI нь эдгээр асуудлыг нэг системд нэгтгэн шийдвэрлэх зорилготой.

## 3. Зорилтот хэрэглэгчид

- Айл өрх, гэр бүл
- Бие даан амьдардаг хүмүүс
- Оюутнууд
- Өрхийн төсөв болон хэрэглээгээ хянах хүсэлтэй хэрэглэгчид

## 4. Үндсэн боломжууд

| Функц | Тайлбар |
|---|---|
| Inventory Management | Бүтээгдэхүүний нөөц, үлдэгдэл бүртгэх |
| Smart Reminders | Нөөц багасах, дуусах үед сануулах |
| Consumption Prediction | Хэрэглээний түүхээр дуусах хугацааг ойролцоогоор тооцоолох |
| Smart Shopping List | Хэрэгцээт бүтээгдэхүүний жагсаалтыг автоматаар үүсгэх |
| Budget Management | Сарын төсөв, зарцуулалт, үлдэгдлийг хянах |
| AI Receipt Scanner | Зураг болон PDF баримтаас мэдээлэл таних |
| AI Assistant | Өрхийн мэдээлэлд үндэслэн зөвлөгөө боловсруулах |
| ML Analytics | Давтан худалдан авалтын ангиллын шинжилгээ |
| Family Sharing | Өрхийн мэдээллийг гэр бүлийн гишүүдтэй хуваалцах |
| Push Notification | Төхөөрөмжид мэдэгдэл илгээх |
| PWA | Утасны үндсэн дэлгэцэд апп хэлбэрээр суулгах |

## 5. Ашигласан технологи

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- Recharts
- Lucide React
- Progressive Web App

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- JWT Authentication
- PyMongo
- APScheduler
- Web Push API

### Database

- MongoDB Atlas

### Artificial Intelligence

- Google Gemini API
- Multimodal AI
- Scikit-learn
- Logistic Regression
- Random Forest
- Linear Regression
- Pandas
- NumPy
- Joblib

### Deployment

- GitHub
- Render — Backend
- Vercel — Frontend

## 6. Системийн архитектур

```mermaid
flowchart TD
    U[User - Mobile / Desktop]
    F[Next.js Frontend - Vercel]
    B[FastAPI Backend - Render]
    DB[(MongoDB Atlas)]
    AI[Gemini API]
    ML[Machine Learning Model]
    N[Push Notification]

    U --> F
    F <--> B
    B <--> DB
    B <--> AI
    B --> ML
    B --> N
    N --> U
```

Frontend нь REST API ашиглан backend-тэй холбогдоно. Backend нь өгөгдлийн боловсруулалт, хэрэглэгчийн баталгаажуулалт, AI үйлчилгээ болон бизнес логикийг хариуцна.

## 7. AI Agent Workflow

```mermaid
flowchart TD
    A[Household Data]
    B[Inventory Analysis]
    C[Consumption Analysis]
    D[Budget Analysis]
    E[Shopping List]
    F[Gemini AI Agent]
    G[Personalized Recommendation]
    H[User Decision]

    A --> B
    A --> C
    A --> D
    B --> E
    C --> E
    B --> F
    C --> F
    D --> F
    E --> F
    F --> G
    G --> H
```

AI Agent нь өрхийн бүтээгдэхүүний үлдэгдэл, хэрэглээний түүх, төсөв болон худалдан авалтын жагсаалтыг нэгтгэн боловсруулж, хэрэглэгчид тохирсон зөвлөгөө өгнө.

AI нь хэрэглэгчийн өмнөөс автоматаар худалдан авалт хийхгүй.

## 8. AI Receipt Scanner

```mermaid
flowchart TD
    A[Upload Image or PDF]
    B[Gemini Multimodal AI]
    C[Structured JSON]
    D[User Review]
    E{Confirm}
    F[Update Inventory]
    G[Record Purchase]
    H[Update Budget]

    A --> B
    B --> C
    C --> D
    D --> E
    E -->|Yes| F
    E -->|Yes| G
    G --> H
    E -->|Edit| D
```

Баримтаас дараах мэдээллийг танина.

- Дэлгүүрийн нэр
- Худалдан авалтын огноо
- Бүтээгдэхүүний нэр
- Тоо хэмжээ
- Хэмжих нэгж
- Нэгж үнэ
- Нийт үнэ

Хэрэглэгч AI-ийн таньсан мэдээллийг шалгаж, засварлан баталгаажуулсны дараа өгөгдлийн санд хадгална.

## 9. Dataset

### Groceries Dataset

Эх сурвалж:

https://www.kaggle.com/datasets/heeraldedhia/groceries-dataset

| Үзүүлэлт | Утга |
|---|---:|
| Нийт мөр | 38,765 |
| Багана | 3 |
| Хэрэглэгч | 3,898 |
| Бүтээгдэхүүний төрөл | 167 |
| Missing values | 0 |
| Duplicate rows | 759 |
| Цэвэрлэсний дараах мөр | 38,006 |

Ашигласан баганууд:

- Member_number
- Date
- itemDescription

### Instacart-derived Dataset

Файл: `data_test_des.csv`

| Үзүүлэлт | Утга |
|---|---:|
| Нийт мөр | 124,056 |
| Цэвэрлэсний дараах багана | 9 |
| Хэрэглэгч | 15,000 |
| Бүтээгдэхүүн | 18,195 |
| Missing values | 0 |
| Duplicate rows | 0 |

Ашигласан үндсэн feature:

- department
- order_number
- product_id

Target variable:

- reordered

Боловсруулсан CSV файлын анхны эх сурвалж болон түгээх лицензийг нэмэлтээр баталгаажуулах шаардлагатай.

## 10. Machine Learning

### Experiment 1 — Purchase Interval Regression

Бүтээгдэхүүнийг дахин худалдан авах хүртэлх хугацааг таамаглах зорилгоор дараах загваруудыг туршсан.

- Baseline model
- Linear Regression
- Random Forest Regressor

Анхны туршилтын үр дүн:

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Baseline | 63.21 | 73.31 | -0.1887 |
| Linear Regression | 61.43 | 75.13 | -0.2483 |
| Random Forest | 60.73 | 74.14 | -0.2156 |

Өгөгдлийн хэрэглээний түүх хангалтгүй, таамаглалын алдаа өндөр байсан тул уг regression загварыг үндсэн сануулгын системд ашиглаагүй.

Үүний оронд бодит бүтээгдэхүүний үлдэгдэл болон хэрэглээний түүхэд суурилсан статистик тооцооллыг ашигласан.

### Experiment 2 — Reorder Classification

Бүтээгдэхүүн тухайн худалдан авалтад давтан худалдан авсан бүтээгдэхүүн мөн эсэхийг ангилах зорилгоор Logistic Regression болон Random Forest Classifier загваруудыг туршсан.

Validation үр дүн:

| Model | Accuracy | F1-score | ROC-AUC |
|---|---:|---:|---:|
| Baseline | 60.56% | 75.44% | 0.5000 |
| Logistic Regression | 66.06% | 74.22% | 0.6982 |
| Random Forest | 60.62% | 75.46% | 0.6854 |

ROC-AUC үзүүлэлтэд үндэслэн Logistic Regression загварыг сонгосон.

### Final Test Results

| Metric | Result |
|---|---:|
| Accuracy | 65.33% |
| Precision | 67.26% |
| Recall | 80.44% |
| F1-score | 73.26% |
| ROC-AUC | 0.7018 |
| Test samples | 25,054 |

Уг загварыг ML Analytics хэсэгт ашигласан. Энэ нь хэрэглэгчийн ирээдүйн худалдан авалтыг шууд таамаглах бус, dataset-д суурилсан давтан худалдан авалтын ангиллын шинжилгээ юм.

## 11. Хэрэглээний хугацааны тооцоолол

Бүтээгдэхүүний хэрэглээний түүхээс өдрийн дундаж хэрэглээг тооцоолно.

$$C_{daily}=\frac{\sum_{i=1}^{n}C_i}{D}$$

Бүтээгдэхүүн дуусах хүртэлх ойролцоох хугацаа:

$$T_{remaining}=\frac{Q_{remaining}}{C_{daily}}$$

Энд:

- C — Хэрэглэсэн бүтээгдэхүүний хэмжээ
- D — Ажигласан хоног
- Q — Бүтээгдэхүүний үлдэгдэл
- T — Үлдсэн хоног

Хэрэглээний түүх хангалтгүй үед систем тодорхой хугацаа таамаглахгүй бөгөөд бүтээгдэхүүний үлдэгдэлд үндэслэн сануулга өгнө.

## 12. Generative AI Evaluation

Gemini AI-ийн ажиллагааг нийт 20 нөхцөлөөр туршсан.

| Үзүүлэлт | AI Agent | Receipt AI |
|---|---:|---:|
| Нийт тест | 10 | 10 |
| Амжилттай ажилласан | 10 | 10 |
| Execution rate | 100% | 100% |
| Дундаж хариу өгөх хугацаа | 4.22 сек | 3.63 сек |

Туршилтаар дараах чадваруудыг шалгасан.

- Нөөцийн мэдээлэл боловсруулах
- Төсвийн хэтрэлтийг анхааруулах
- Хэрэгцээт бүтээгдэхүүнийг эрэмбэлэх
- Мэдээлэл хангалтгүй үед утга зохиохгүй байх
- Prompt injection-ийн туршилтын зааврыг үл хэрэгсэх
- Монгол болон Англи баримт таних
- PDF болон зураг боловсруулах
- Бутархай жин, олон ширхэг бүтээгдэхүүн таних
- Баримт биш зургийг ялгах

Receipt AI-ийн үнэлгээнд зохиомол туршилтын баримт ашигласан. Туршилтын үр дүн нь бодит хэрэглээний бүх нөхцөлд ижил гүйцэтгэл үзүүлэх баталгаа биш юм.

## 13. Database Structure

| Collection | Зориулалт |
|---|---|
| users | Хэрэглэгчийн мэдээлэл |
| households | Өрхийн мэдээлэл |
| products | Бүтээгдэхүүний нөөц |
| purchases | Худалдан авалтын түүх |
| receipts | Баримтын мэдээлэл |
| budgets | Төсвийн мэдээлэл |
| reminders | Сануулгын өгөгдөл |
| shopping_list | Худалдан авалтын жагсаалтын өгөгдөл |
| consumption_history | Хэрэглээний түүх |
| invitations | Өрхийн гишүүний урилга |
| push_subscriptions | Push notification бүртгэл |
| notification_logs | Мэдэгдлийн түүх |

Зарим мэдээлэл, тухайлбал сануулга, худалдан авалтын жагсаалт болон сарын төсвийн үлдэгдлийг backend дээр динамикаар тооцоолдог.

## 14. Project Structure

```text
AHUI/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── scheduler.py
│   ├── requirements.txt
│   ├── models/
│   ├── routers/
│   ├── services/
│   └── evaluation/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   └── package.json
├── data/
│   ├── Groceries_dataset.csv
│   └── data_test_des.csv
├── ml/
│   ├── AHUI_EDA.ipynb
│   ├── ahui_classifier.pkl
│   └── ahui_model.pkl
├── docs/
├── .gitignore
└── README.md
```

## 15. Installation and Setup

### Clone repository

```bash
git clone https://github.com/grlmaa06/AHUI.git
cd AHUI
```

### Backend setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

`backend/.env` файл үүсгэнэ.

```env
MONGODB_URI=your_mongodb_uri
DATABASE_NAME=ahui
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
ALLOWED_ORIGINS=http://localhost:3000
VAPID_PRIVATE_KEY=private_key.pem
VAPID_PUBLIC_KEY=public_key.pem
VAPID_SUBJECT=mailto:your_email
```

Push notification ашиглахын тулд VAPID түлхүүр үүсгэнэ.

```bash
vapid --gen
```

Backend ажиллуулах:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

http://localhost:8000

Swagger API documentation:

http://localhost:8000/docs

### Frontend setup

Шинэ terminal нээнэ.

```bash
cd frontend
npm install
```

`frontend/.env.local` файл үүсгэнэ.

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Frontend ажиллуулах:

```bash
npm run dev
```

Frontend URL:

http://localhost:3000

### Notification Scheduler

Backend-ийн virtual environment-ийг идэвхжүүлсэн тусдаа terminal дээр:

```bash
python scheduler.py
```

## 16. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /users/register | Хэрэглэгч бүртгэх |
| POST | /users/login | Нэвтрэх |
| GET | /households | Өрхийн мэдээлэл |
| POST | /households | Өрх үүсгэх |
| GET | /products | Бүтээгдэхүүний жагсаалт |
| POST | /products | Бүтээгдэхүүн нэмэх |
| PATCH | /products/{id} | Үлдэгдэл шинэчлэх |
| GET | /reminders | Сануулга |
| GET | /shopping-list | Худалдан авалтын жагсаалт |
| POST | /purchases | Худалдан авалт бүртгэх |
| GET | /budgets | Төсвийн мэдээлэл |
| POST | /receipts/scan | AI баримт таних |
| POST | /receipts/{id}/confirm | Баримт баталгаажуулах |
| POST | /agent/analyze | AI зөвлөгөө |
| POST | /ml/analyze | ML шинжилгээ |
| GET | /ml/metrics | ML үнэлгээ |
| POST | /family/invite | Гишүүн урих |
| POST | /family/join | Өрхөд нэгдэх |
| POST | /notifications/subscribe | Мэдэгдэл бүртгэх |

## 17. Testing

```bash
cd backend
source .venv/bin/activate

python test_api.py
python evaluation/test_agent.py
python evaluation/test_receipts.py
```

API integration test ажиллуулах үед backend сервер ассан байх шаардлагатай. Receipt evaluation ажиллуулахын өмнө туршилтын файлуудыг `evaluation/receipts/` дотор байршуулна.

## 18. Security and AI Ethics

- Хэрэглэгчийн нууц үгийг hash хэлбэрээр хадгална.
- JWT authentication ашиглана.
- Өрхийн мэдээлэлд зөвшөөрөлтэй гишүүд хандана.
- API key болон database credentials-ийг environment variables-д хадгална.
- AI-ийн таньсан баримтыг хэрэглэгч баталгаажуулна.
- AI хэрэглэгчийн өмнөөс автоматаар худалдан авалт хийхгүй.
- Мэдээлэл хангалтгүй үед тодорхой бус үр дүнг тэмдэглэнэ.
- AI зөвлөгөө нь хэрэглэгчийн шийдвэрийг орлохгүй.
- Dataset болон баримтын мэдээллийг ашиглахдаа хувийн мэдээллийн хамгаалалтыг харгалзана.

## 19. Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI | Google Gemini API |

Backend:

https://ahui.onrender.com

API Documentation:

https://ahui.onrender.com/docs

Frontend:

Vercel production URL

## 20. Limitations and Future Development

Одоогийн хязгаарлалтууд:

- Хэрэглэгч бүтээгдэхүүний үлдэгдлээ шинэчлэх шаардлагатай.
- Хэрэглээний хугацааны тооцоололд хангалттай түүх шаардлагатай.
- AI баримт танихад алдаа гарах боломжтой.
- ML загварын өгөгдөл Монголын өрхийн хэрэглээг бүрэн төлөөлөхгүй.
- Render Free серверийн эхний хүсэлт удаашрах боломжтой.
- Автомат мэдэгдлийн scheduler-ийн production deployment нэмэлт тохиргоо шаардлагатай.

Цаашдын хөгжүүлэлт:

- Barcode scanner
- Voice assistant
- Монголын хэрэглээний dataset бүрдүүлэх
- Бүтээгдэхүүний үнийн харьцуулалт
- Хувь хэрэглэгчид тохирсон AI таамаглал
- Дэлгүүрийн системтэй интеграц хийх
- Автомат мэдэгдлийн production ажиллагааг сайжруулах

## 21. Team

AI Academy Changemakers 2026

Team 22 — Өдөр тутмын амьдрал, айл өрхөд туслах AI

Project: AHUI — AI-powered Smart Living

---

**AHUI — Ухаалаг хэрэглээ, хэмнэлттэй амьдрал.**