from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query
)

from pydantic import BaseModel, Field

from services.auth_service import get_current_user

from services.ml_service import predict_reorder

from services.product_mapping_service import (
    search_products,
    get_catalog_product
)

router = APIRouter(
    prefix="/ml",
    tags=["Machine Learning"]
)


class PredictionRequest(BaseModel):

    department: str
    order_number: int = Field(gt=0)
    product_id: int = Field(gt=0)


class AnalysisRequest(BaseModel):

    product_id: int = Field(gt=0)
    order_number: int = Field(ge=3, le=100)


@router.post("/predict")
def predict(
    request: PredictionRequest,
    user: dict = Depends(get_current_user)
):

    return predict_reorder(
        request.department,
        request.order_number,
        request.product_id
    )


@router.get("/catalog")
def catalog(
    q: str = "",
    limit: int = Query(default=30, ge=1, le=100),
    user: dict = Depends(get_current_user)
):

    return search_products(q, limit)


@router.post("/analyze")
def analyze(
    request: AnalysisRequest,
    user: dict = Depends(get_current_user)
):

    product = get_catalog_product(
        request.product_id
    )

    if product is None:

        raise HTTPException(
            status_code=404,
            detail="Product not found in dataset"
        )

    result = predict_reorder(
        department=product["department"],
        order_number=request.order_number,
        product_id=request.product_id
    )

    return {
        "product": product,
        "order_number": request.order_number,
        "result": result,
        "dataset": "Instacart",
        "analysis_type": "reorder_classification"
    }


@router.get("/metrics")
def metrics(
    user: dict = Depends(get_current_user)
):

    return {
        "model": "Logistic Regression",
        "dataset_rows": 124056,
        "test_samples": 25054,
        "accuracy": 0.6533,
        "precision": 0.6726,
        "recall": 0.8044,
        "f1_score": 0.7326,
        "roc_auc": 0.7018,
        "baseline_accuracy": 0.6056,
        "features": [
            "department",
            "order_number",
            "product_id"
        ]
    }