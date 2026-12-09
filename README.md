<div align="center">
  <img src="frontend/public/logo.png" alt="AHUI logo" width="145">
  <h1>AHUI</h1>
  <p><strong>Гэртээ санаа амар. Өдөр бүр ухаалаг.</strong></p>
  <p>AI-powered household management · AI Academy Changemakers · Team 22</p>
  <p><strong>Checkpoint 2 | MVP v1.0</strong></p>
  <p><a href="https://ahui-three.vercel.app">Web App</a> · <a href="https://github.com/grlmaa06/AHUI">GitHub Repository</a></p>
</div>

---

## Төслийн тухай

**AHUI** нь өрхийн бүтээгдэхүүний нөөц, өдөр тутмын хэрэглээ, худалдан авалт болон сарын төсвийг нэг дор удирдах ухаалаг веб апп юм. Өрх бүрийн хэрэглээний давтамж өөр тул тухайн өрхийн бүртгэсэн хэрэглээний түүхэнд үндэслэн бүтээгдэхүүн ойролцоогоор хэзээ дуусахыг тооцож, урьдчилан сануулдаг.

### Асуудал

- Гэрт байгаа бүтээгдэхүүний үлдэгдлийг тогтмол санахад хүндрэлтэй.
- Хэрэгцээтэй бүтээгдэхүүн дууссаны дараа мэдэх, эсвэл давхар худалдан авах тохиолдол гардаг.
- Өрхийн худалдан авалт, төсвийг гараар бүртгэхэд цаг шаарддаг.

### Шийдэл

AHUI нь худалдан авалтын баримтыг AI-аар уншиж бүртгэх, бодит нөөцийг шинэчлэх, хэрэглээний хугацааг таамаглах, сануулга болон худалдан авалтын жагсаалт үүсгэх боломжийг нэгтгэнэ.

## Үндсэн боломжууд

| Боломж | Тайлбар |
| --- | --- |
| Өрхийн бүртгэл | Хэрэглэгчийн бүртгэл, өрхийн гишүүд, сарын төсөв |
| Нөөцийн удирдлага | Бүтээгдэхүүний тоо хэмжээ, нэгж, үлдэгдэл шинэчлэх |
| AI баримт уншилт | Зураг эсвэл PDF баримтаас бараа, үнэ, тоо хэмжээг ялган авах |
| Худалдан авалтын баталгаажуулалт | Хэрэглэгч шалгаж баталсны дараа нөөц, худалдан авалтын түүх шинэчлэгдэх |
| Хэрэглээний таамаглал | Өрх тус бүрийн бүтээгдэхүүний хэрэглээний түүхээс үлдсэн хугацааг тооцох |
| Ухаалаг сануулга | Нөөц багассан болон дуусах дөхсөн бүтээгдэхүүнийг апп дотор харуулах |
| Худалдан авалтын жагсаалт | Нөхөх шаардлагатай бүтээгдэхүүнийг эрэмбэлж санал болгох |
| Төсвийн хяналт | Сарын зарцуулалт, үлдэгдэл төсөв, худалдан авалтын түүх |
| AI Assistant | Өрхийн бодит мэдээлэлд үндэслэсэн монгол хэл дээрх зөвлөгөө |

Аппын үндсэн сануулга нь **in-app notification badge** хэлбэрээр ажиллана. Push notification нь төхөөрөмж, хөтчийн дэмжлэгээс хамаардаг нэмэлт боломж юм.

## AI / Machine Learning

AHUI-д гурван өөр AI арга ашиглана.

### 1. Өрхийн хэрэглээнд тохирсон дуусах хугацааны таамаглал

Өрхийн бүтээгдэхүүн тус бүрийн хэрэглээний бүртгэлээр өдөрт дунджаар зарцуулах хэмжээг тооцно. Historical Mean болон Linear Regression аргыг ашиглаж, хангалттай түүхтэй үед хугацааны дарааллыг хадгалсан шалгалтаар илүү тохирох аргыг сонгоно.

**Үндсэн тооцоо:**

`Таамаглах хоног = Сүүлд бүртгэсэн үлдэгдэл / Өдрийн хэрэглээний хурд`

Сүүлд үлдэгдэл бүртгэснээс хойш өнгөрсөн хугацааг мөн харгалзана. Түүх хангалтгүй бол тодорхой хугацаа зохиохгүй, бодит үлдэгдэлд суурилсан сануулгыг ашиглана. Таамаглал нь бодит нөөцийг автоматаар өөрчлөхгүй.

### 2. Давтан худалдан авалтын ML загвар

Instacart Market Basket Analysis өгөгдөл дээр Historical Mean, Linear Regression болон Random Forest Regressor аргуудыг харьцуулсан.

| Үзүүлэлт | Утга |
| --- | ---: |
| Хэрэглэгч | 5,000 |
| Захиалга | 137,619 |
| Бүтээгдэхүүний мөр | 1,382,289 |
| Сургалтын мөр | 642,780 |
| Тестийн мөр | 30,632 |

| Загвар | MAE (хоног) ↓ | RMSE (хоног) ↓ | R² ↑ |
| --- | ---: | ---: | ---: |
| Historical Mean | 28.74 | 50.65 | -0.4154 |
| Linear Regression | 23.12 | 41.85 | 0.0341 |
| **Random Forest** | **22.17** | **41.00** | **0.0726** |

Random Forest нь энэ туршилтад хамгийн бага MAE үзүүлсэн бөгөөд Historical Mean-ээс MAE ойролцоогоор 23% бага байна.

**Хязгаарлалт:** Instacart нь бодит хэрэглэж дууссан хугацаа бус, давтан худалдан авалтын интервалыг агуулдаг. Иймээс энэхүү загварын гаралтыг тухайн өрхийн бүтээгдэхүүн дуусах хугацаатай адилтгахгүй. R² бага байгаа нь таамаглалын нарийвчлалыг цаашид сайжруулах шаардлагатайг харуулна. Загваруудын тестийн харьцуулалт нь CP2-ийн урьдчилсан үнэлгээ бөгөөд загвар сонголтыг бие даасан шинэ тестээр баталгаажуулах шаардлагатай.

### 3. Generative AI

Google Gemini multimodal API ашиглан:

- Баримтын зураг/PDF-ээс бүтэцтэй мэдээлэл гаргаж авах.
- Нөөц, сануулга, худалдан авалтын жагсаалт болон төсвийн мэдээлэлд тулгуурлан зөвлөгөө өгөх.
- Мэдээлэл байхгүй үед үнэ, хугацаа зохиохгүй байх заавар ашиглах.

CP2-ийн өмнөх GenAI туршилтаар 20 кейсийг ажиллуулсан: 10 баримтын кейс, 10 AI зөвлөгөөний кейс. Үүнээс үндсэн шалгуурыг 20/20, хатуу шалгуурыг 19/20 хангасан. Баримтын тестэд зохиомол жишээнүүд ашигласан тул энэ нь бодит зах зээлийн баримтын нийтлэг нарийвчлалын баталгаа биш.

## Өгөгдлийн эх сурвалж

| Өгөгдөл | Зорилго |
| --- | --- |
| [Instacart Market Basket Analysis](https://huggingface.co/datasets/attik/Instacart-Market-Basket-Analysis) | Давтан худалдан авалтын интервалын загвар сургах |
| [Groceries Dataset](https://www.kaggle.com/datasets/heeraldedhia/groceries-dataset) | Худалдан авалтын өгөгдлийн нэмэлт туршилт |
| Өрхийн өөрийн хэрэглээний түүх (MongoDB) | Хувьчилсан хэрэглээний хурд болон үлдсэн хугацааг тооцох |

Instacart-ийн эх өгөгдөл: [Kaggle competition](https://www.kaggle.com/competitions/basket-analysis). Дээрх mirror-оос өгөгдөл татахын өмнө ашиглалтын нөхцөлийг шалгана.

## Технологийн стек

| Хэсэг | Технологи |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | MongoDB Atlas |
| Machine Learning | scikit-learn, pandas, NumPy, joblib |
| Generative AI | Google Gemini API |
| Deployment | Vercel (frontend), Render (backend) |

## Системийн архитектур

```mermaid
flowchart TD
    U[Хэрэглэгч] --> F[Next.js frontend]
    F -->|REST API| B[FastAPI backend]
    B --> D[(MongoDB Atlas)]
    B --> C[Өрхийн хэрэглээний таамаглал]
    B --> M[Random Forest repurchase model]
    B --> G[Gemini AI]
    C --> R[Сануулга ба худалдан авалтын жагсаалт]
    R --> F
```

## Төслийн бүтэц

```text
AHUI/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── routers/
│   ├── services/
│   ├── models/
│   ├── evaluation/
│   ├── test_api.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   └── components/
│   └── package.json
├── ml/
│   ├── AHUI_EDA.ipynb
│   ├── train_repurchase.py
│   └── cp2_instacart/
├── data/
└── README.md
```

## Local орчинд ажиллуулах

### 1. Repository татах

```bash
git clone https://github.com/grlmaa06/AHUI.git
cd AHUI
```

### 2. Backend

Python болон MongoDB Atlas шаардлагатай.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

`backend/.env` файл үүсгэж MongoDB connection URI, нэвтрэлтийн нууц түлхүүр, зөвшөөрөгдсөн frontend origin болон Gemini API тохиргоогоо хийнэ. Хувьсагчийн нэрийг тухайн хувилбарын `database.py`, `main.py`, `services/auth_service.py` болон `services/gemini_service.py` файлуудаас шалгана. Gemini-д `GEMINI_API_KEY`, `GEMINI_MODEL` ашиглана.

```bash
python -m uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000
API documentation: http://127.0.0.1:8000/docs

### 3. Frontend

Шинэ terminal нээгээд AHUI үндсэн хавтаснаас:

```bash
cd frontend
npm install
npm run dev
```

Frontend-ийн API base URL тохиргоог backend-ийн URL-тай тааруулна (хувьсагчийн нэрийг `src/lib/api.ts` файлаас шалгана).

Web app: http://localhost:3000

### 4. ML загвар дахин сургах (шаардлагатай үед)

`data/` дотор дараах Instacart CSV файлуудыг байрлуулна.

- `orders.csv`
- `order_products__prior.csv`
- `order_products__train.csv`
- `products.csv`

AHUI үндсэн хавтаснаас Python virtual environment идэвхжүүлсний дараа:

```bash
python -m pip install pandas numpy scikit-learn matplotlib joblib
python ml/train_repurchase.py --data data --mode instacart --out ml/cp2_instacart
```

Сургалтын үр дүн: model artifact (.pkl), metrics.json, metrics.csv болон evaluation.png. Model artifact-ыг сургасан scikit-learn хувилбартай нийцтэй орчинд ачаална.

## Туршилт

Backend ажиллаж байгаа үед `backend/` дотроос:

```bash
python test_api.py
python evaluation/test_personalized_flow.py
```

API-ийн ажиллах байдлыг Swagger UI дээр шалгаж болно. Personalization flow test нь гадаад сервисийн simulation/mock ашиглах тул production end-to-end туршилтыг орлохгүй.

## Demo flow

1. Хэрэглэгч нэвтэрч, өрхийн мэдээллээ бүртгэнэ.
2. Худалдан авалтын баримтаа AI-аар уншуулж, мэдээллийг баталгаажуулна.
3. Бүтээгдэхүүний үлдэгдлээ ашиглалтын явцад шинэчилнэ.
4. Хэрэглээний түүх цугласнаар таамаглал, сануулгыг харна.
5. Худалдан авах жагсаалт, төсөв болон AI зөвлөгөөг шалгана.

## Хөгжүүлэлтийн төлөв

**Checkpoint 2:** ML model сургалт, үнэлгээ болон веб аппын MVP хөгжүүлэлт.

Дараагийн шат:
- Бодит өрхийн хэрэглээний өгөгдөл цуглуулж, таамаглалын нарийвчлалыг үнэлэх.
- Бодит баримтын төрөл, дэлгүүрүүдээр OCR үнэлгээг өргөтгөх.
- Хэрэглэгчийн туршилт хийж, бүтээгдэхүүний бизнес загварыг баталгаажуулах.

## Аюулгүй байдал

API key, MongoDB URI, нууц түлхүүр, `.env`, private key болон хувийн мэдээлэл GitHub repository-д оруулахгүй. Том хэмжээтэй raw dataset-ийг Git-д хадгалахгүйгээр эх сурвалжаас татаж ашиглана.

---

<div align="center">
  <strong>AHUI · Smart living, better everyday.</strong><br>
  AI Academy Changemakers — Team 22, 2026
</div>
