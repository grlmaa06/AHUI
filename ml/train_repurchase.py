"""AHUI CP2: chronological next-purchase interval regression.
Run from AHUI: python ml/train_repurchase.py --data data --mode instacart
or --mode groceries for the existing fallback dataset.
"""
import argparse
import json
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
import joblib

SEED = 42
NUM = ["prior_mean", "prior_last", "prior_std", "prior_gap_count",
       "shopping_mean", "basket_mean", "order_number"]
CAT = ["aisle_id", "department_id"]

def load_instacart(path):
    orders = pd.read_csv(path / "orders.csv", usecols=[
        "order_id", "user_id", "eval_set", "order_number", "days_since_prior_order"])
    # Hidden competition test orders have no product labels. Evaluate the last
    # observable order, never pretending that hidden baskets are known.
    orders = orders[orders.eval_set.isin(["prior", "train"])].copy()
    counts = orders.groupby("user_id").size()
    eligible = counts[counts > 10].index.to_numpy()
    if len(eligible) == 0:
        raise ValueError("No users with >10 observable orders")
    users = np.random.default_rng(SEED).choice(eligible, min(5000, len(eligible)), replace=False)
    orders = orders[orders.user_id.isin(users)].sort_values(["user_id", "order_number"])
    gaps = orders.days_since_prior_order
    if gaps[orders.order_number > 1].isna().any():
        raise ValueError("Missing non-initial order gaps")
    orders["day"] = gaps.fillna(0).groupby(orders.user_id).cumsum()
    ids = set(orders.order_id)
    parts = []
    for filename in ["order_products__prior.csv", "order_products__train.csv"]:
        for chunk in pd.read_csv(path / filename, usecols=["order_id", "product_id"], chunksize=750_000):
            parts.append(chunk[chunk.order_id.isin(ids)].copy())
    items = pd.concat(parts, ignore_index=True).drop_duplicates()
    products = pd.read_csv(path / "products.csv", usecols=["product_id", *CAT])
    items = items.merge(products, on="product_id", how="left", validate="many_to_one")
    orders = orders.drop(columns=["eval_set", "days_since_prior_order"])
    if set(orders.order_id) != set(items.order_id):
        raise ValueError("Some eligible orders have missing baskets; check full source files")
    return orders, items

def load_groceries(path):
    raw = pd.read_csv(path / "Groceries_dataset.csv").dropna()
    raw["date"] = pd.to_datetime(raw.Date, format="%d-%m-%Y", errors="raise")
    raw = raw.rename(columns={"Member_number":"user_id", "itemDescription":"product_id"})
    orders = raw[["user_id", "date"]].drop_duplicates().sort_values(["user_id", "date"]).reset_index(drop=True)
    orders["order_id"] = orders.index
    orders["order_number"] = orders.groupby("user_id").cumcount()+1
    orders["day"] = (orders.date - orders.groupby("user_id").date.transform("min")).dt.days
    items = raw.merge(orders[["user_id", "date", "order_id"]], on=["user_id", "date"])[["order_id","product_id"]].drop_duplicates()
    # This dataset provides no aisle or department annotations.
    return orders.drop(columns="date"), items

def features(orders, items):
    orders = orders.sort_values(["user_id","order_number"]).copy()
    orders["basket_size"] = orders.order_id.map(items.groupby("order_id").size())
    g = orders.groupby("user_id", sort=False)
    orders["shopping_mean"] = orders.day / (orders.order_number - 1).replace(0, np.nan)
    orders["basket_mean"] = g.basket_size.cumsum() / (g.cumcount()+1)
    orders["last_order"] = g.order_number.transform("max")
    events = items.merge(orders, on="order_id", validate="many_to_one").sort_values(["user_id","product_id","order_number"]).reset_index(drop=True)
    keys = ["user_id","product_id"]
    g = events.groupby(keys, sort=False)
    events["prior_last"] = g.day.diff()
    # Each row represents a prediction made just after the current purchase.
    # All features only use this purchase and earlier purchases.
    gap_groups = events.groupby(keys, sort=False).prior_last
    events["prior_mean"] = gap_groups.expanding().mean().reset_index(level=[0,1], drop=True)
    events["prior_std"] = gap_groups.expanding().std(ddof=0).reset_index(level=[0,1], drop=True)
    events["prior_gap_count"] = g.cumcount()
    # Future purchase is used exclusively as a label, never as an input.
    events["target_order"] = g.order_number.shift(-1)
    events["target_days"] = g.day.shift(-1) - events.day
    rows = events.dropna(subset=NUM+["target_days","target_order"]).copy()
    rows = rows[rows.target_days >= 0]
    assert (rows.target_order > rows.order_number).all()
    train = rows[rows.target_order < rows.last_order].copy()
    test = rows[rows.target_order == rows.last_order].copy()
    assert len(train) and len(test), "Insufficient repeated purchases"
    assert (train.target_order < train.last_order).all()
    assert (test.target_order == test.last_order).all()
    return events, train, test

def run(data, mode, out):
    out.mkdir(parents=True, exist_ok=True)
    orders, items = (load_instacart(data) if mode == "instacart" else load_groceries(data))
    events, train, test = features(orders, items)
    cat = [c for c in CAT if c in train]
    cols = NUM+cat
    Xtr, Xte = train[cols], test[cols]
    ytr, yte = train.target_days, test.target_days
    def prep():
        return ColumnTransformer([("num", StandardScaler(), NUM)] +
            ([("cat", OneHotEncoder(handle_unknown="ignore"), cat)] if cat else []))
    models = {
        "Linear Regression": Pipeline([("pre", prep()),("model",LinearRegression())]),
        "Random Forest": Pipeline([("pre",prep()),("model",RandomForestRegressor(
            n_estimators=100, min_samples_leaf=10, max_depth=12, random_state=SEED, n_jobs=2))])
    }
    preds = {"Historical Mean": Xte.prior_mean.to_numpy()}
    for name,m in models.items():
        m.fit(Xtr,ytr)
        preds[name] = np.maximum(0,m.predict(Xte))
    metrics = []
    for name,p in preds.items():
        metrics.append({"model":name,"MAE_days":float(mean_absolute_error(yte,p)),
            "RMSE_days":float(np.sqrt(mean_squared_error(yte,p))),"R2":float(r2_score(yte,p))})
    results = pd.DataFrame(metrics).sort_values("MAE_days")
    results.to_csv(out / "metrics.csv",index=False)
    best = results.iloc[0].model
    meta = {"dataset":mode,"users":int(orders.user_id.nunique()),"orders":int(len(orders)),
        "product_rows":int(len(items)),"train_rows":len(train),"test_rows":len(test),
        "train_users":int(train.user_id.nunique()),"test_users":int(test.user_id.nunique()),
        "features":cols,"best_by_test_MAE":best,"metrics":metrics,
        "evaluation_scope":"Observed repeat purchases with at least one prior interval; last observable user order held out.",
        "warning":"Test comparison is descriptive, not independent confirmation of model selection. Repurchase interval is not depletion."}
    (out/"metrics.json").write_text(json.dumps(meta,indent=2))
    train[["user_id","product_id","order_number","target_order","target_days",*cols[0:6],*cat]].to_csv(out/"train_features.csv",index=False)
    test[["user_id","product_id","order_number","target_order","target_days",*cols[0:6],*cat]].to_csv(out/"test_features.csv",index=False)
    # Distinct filename: never overwrite existing backend model with an incompatible schema.
    for name,m in models.items():
        joblib.dump(m,out/(name.lower().replace(" ","_")+".pkl"))
    fig,ax=plt.subplots(1,2,figsize=(11,4.3))
    ax[0].hist(ytr,bins=25,color="#5369a3",edgecolor="white")
    ax[0].set(title="Training repurchase intervals",xlabel="Days",ylabel="Count")
    ax[1].barh(results.model,results.MAE_days,color=["#2a8f82","#8294ba","#8294ba"])
    ax[1].invert_yaxis();ax[1].set(title="Held-out last order: MAE",xlabel="Days (lower is better)")
    for i,v in enumerate(results.MAE_days):ax[1].text(v,i,f" {v:.2f}",va="center")
    ax[1].set_xlim(0,max(results.MAE_days)*1.22)
    fig.tight_layout();fig.savefig(out/"evaluation.png",dpi=170,bbox_inches="tight");plt.close(fig)
    print(json.dumps(meta,indent=2));print(results.to_string(index=False))
    return meta

if __name__ == "__main__":
    p=argparse.ArgumentParser();p.add_argument("--data",type=Path,default=Path("data"))
    p.add_argument("--mode",choices=["instacart","groceries"],default="instacart")
    p.add_argument("--out",type=Path,default=Path("ml/cp2_results"))
    a=p.parse_args();run(a.data,a.mode,a.out)
