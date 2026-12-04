import sys
import json
import time
import mimetypes

from pathlib import Path

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1])
)

from services.gemini_service import read_receipt


BASE_DIR = Path(__file__).resolve().parent
RECEIPTS_DIR = BASE_DIR / "receipts"


cases = [
    ("R01", "Нэг бүтээгдэхүүнтэй", "R01.jpg"),
    ("R02", "Олон бүтээгдэхүүнтэй", "R02.jpg"),
    ("R03", "Монгол нэршилтэй", "R03.jpg"),
    ("R04", "Англи нэршилтэй", "R04.jpg"),
    ("R05", "PDF баримт", "R05.pdf"),
    ("R06", "Тод зураг", "R06.png"),
    ("R07", "Бүдэг зураг", "R07.jpg"),
    ("R08", "Жинтэй бүтээгдэхүүн", "R08.jpg"),
    ("R09", "Олон ширхэг бүтээгдэхүүн", "R09.jpg"),
    ("R10", "Баримт биш зураг", "R10.jpg"),
]


results = []

for case_id, description, filename in cases:

    print("\n" + "=" * 50)
    print(case_id, description)

    path = RECEIPTS_DIR / filename

    if not path.exists():

        print("SKIPPED: File not found")

        results.append({
            "id": case_id,
            "description": description,
            "filename": filename,
            "execution_status": "skipped",
            "score": None
        })

        continue

    mime_type = mimetypes.guess_type(filename)[0]

    start = time.perf_counter()

    try:

        result = read_receipt(
            path.read_bytes(),
            mime_type
        )

        if hasattr(result, "model_dump"):
            result = result.model_dump(mode="json")

        elapsed = round(
            time.perf_counter() - start, 2
        )

        print(
            json.dumps(
                result,
                ensure_ascii=False,
                indent=2
            )
        )

        print("TIME:", elapsed, "seconds")

        results.append({
            "id": case_id,
            "description": description,
            "filename": filename,
            "response": result,
            "response_time": elapsed,
            "execution_status": "success",
            "score": None
        })

    except Exception as error:

        print("ERROR:", str(error))

        results.append({
            "id": case_id,
            "description": description,
            "filename": filename,
            "execution_status": "error",
            "error": type(error).__name__,
            "score": 0
        })

    time.sleep(3)


output = BASE_DIR / "receipt_results.json"

output.write_text(
    json.dumps(
        results,
        ensure_ascii=False,
        indent=2,
        default=str
    ),
    encoding="utf-8"
)


success = sum(
    x["execution_status"] == "success"
    for x in results
)

errors = sum(
    x["execution_status"] == "error"
    for x in results
)

skipped = sum(
    x["execution_status"] == "skipped"
    for x in results
)


print("\n" + "=" * 50)
print("TOTAL:", len(results))
print("EXECUTED:", success)
print("ERRORS:", errors)
print("SKIPPED:", skipped)
print("RESULTS SAVED:", output)