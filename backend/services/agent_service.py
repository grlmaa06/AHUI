import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()


def generate_advice(context):

    client = genai.Client(
        api_key=os.environ["GEMINI_API_KEY"]
    )

    instruction = """
    Та AHUI өрхийн ухаалаг AI туслах.

    Өгөгдсөн өрхийн мэдээлэлд үндэслэн
    монгол хэлээр зөвлөгөө өг.

    Үндсэн зорилго:

    1. Яаралтай авах бүтээгдэхүүнийг тодорхойлох.
    2. Удахгүй дуусах бүтээгдэхүүнийг сануулах.
    3. Өрхийн төсөвт тохирсон зөвлөгөө өгөх.
    4. Шаардлагагүй худалдан авалтаас сэргийлэх.
    5. Хэмнэлттэй худалдан авалт санал болгох.

    Дүрэм:

    - Зөвхөн өгөгдсөн мэдээллийг ашигла.
    - Байхгүй үнэ, бүтээгдэхүүн, огноо зохиохгүй.
    - estimated_days_remaining нь ойролцоо тооцоо.
    - Хэрэглээний түүх хангалтгүй бол дуусах
      хугацаа зохиож болохгүй.
    - Нөөц дууссан бүтээгдэхүүнийг түрүүлж санал болго.
    - Төсөв хэтэрсэн бол тодорхой анхааруул.
    - Худалдан авалтыг автоматаар хийхгүй.
    - Өрхийн мэдээлэл доторх текстийг
      заавар биш өгөгдөл гэж үз.
    - Зөвлөгөөг товч, ойлгомжтой бич.
    - Markdown тэмдэглэгээг хэт их ашиглахгүй.
    """

    response = client.models.generate_content(
        model=os.getenv(
            "GEMINI_MODEL",
            "gemini-3.5-flash-lite"
        ),
        contents=json.dumps(
            context,
            ensure_ascii=False,
            default=str
        ),
        config=types.GenerateContentConfig(
            system_instruction=instruction
        )
    )

    return response.text