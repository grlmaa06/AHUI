from pathlib import Path
from functools import lru_cache

import pandas as pd

DATA_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "data_test_des.csv"
)


@lru_cache(maxsize=1)
def load_catalog():

    df = pd.read_csv(
        DATA_PATH,
        usecols=[
            "product_id",
            "product_name",
            "department"
        ]
    )

    df = df.dropna()

    df = df.drop_duplicates(
        subset=["product_id"]
    )

    return df


def search_products(query="", limit=30):

    catalog = load_catalog()

    if query.strip():

        catalog = catalog[
            catalog["product_name"].str.contains(
                query.strip(),
                case=False,
                regex=False,
                na=False
            )
        ]

    return catalog.head(limit).to_dict(
        orient="records"
    )


def get_catalog_product(product_id):

    catalog = load_catalog()

    result = catalog[
        catalog["product_id"] == product_id
    ]

    if result.empty:
        return None

    return result.iloc[0].to_dict()