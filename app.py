import os
import numpy as np
import pandas as pd
from flask import Flask, render_template, request, jsonify
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from xgboost import XGBRegressor
import joblib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'house_model.pkl')
DATA_PATH  = os.path.join(BASE_DIR, 'housePrice.csv')
USD_RATE = 290_000
DATASET_USD_RATE = 30_000

NUM_COLS = ['Area', 'Room']
CAT_COLS = ['Parking', 'Warehouse', 'Elevator', 'Address']


def load_data():
    df = pd.read_csv(DATA_PATH)
    df['Area'] = pd.to_numeric(
        df['Area'].astype(str).str.replace(',', '').str.strip(),
        errors='coerce'
    )
    df['Address'] = df['Address'].astype(str).str.strip().replace('', np.nan)
    df = df[df['Area'].notna() & (df['Area'] >= 20) & (df['Area'] <= 2000)]
    df = df[df['Price'].notna() & (df['Price'] > 0)]
    df = df[NUM_COLS + CAT_COLS + ['Price']]
    return df


def build_model():
    df = load_data()
    X = df[NUM_COLS + CAT_COLS]
    y = df['Price']

    preprocessor = ColumnTransformer([
        ('num', SimpleImputer(strategy='median'), NUM_COLS),
        ('cat', Pipeline([
            ('imputer', SimpleImputer(strategy='most_frequent')),
            ('encoder', OneHotEncoder(handle_unknown='ignore'))
        ]), CAT_COLS)
    ])

    model = Pipeline([
        ('preprocessor', preprocessor),
        ('regressor', XGBRegressor(
            n_estimators=500, learning_rate=0.03, max_depth=5,
            min_child_weight=5, subsample=0.8, colsample_bytree=0.8,
            reg_lambda=10, objective='reg:squarederror',
            random_state=42, n_jobs=4
        ))
    ])
    model.fit(X, y)
    districts = sorted(df['Address'].dropna().unique().tolist())
    return model, districts


model, districts = None, []


def get_model():
    global model, districts
    if model is None:
        if os.path.exists(MODEL_PATH):
            bundle = joblib.load(MODEL_PATH)
            model, districts = bundle['model'], bundle['districts']
        else:
            model, districts = build_model()
            joblib.dump({'model': model, 'districts': districts}, MODEL_PATH)
    return model, districts


app = Flask(__name__)


@app.route('/')
def index():
    _, ds = get_model()
    return render_template('index.html', districts=ds, usd_rate=USD_RATE)


@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json(force=True)
    try:
        area = float(data.get('area'))
        room = int(float(data.get('room')))
        if not (20 <= area <= 2000):
            raise ValueError('متراژ باید بین ۲۰ تا ۲۰۰۰ متر باشد.')
        if not (0 <= room <= 10):
            raise ValueError('تعداد اتاق خواب معتبر نیست.')
        addr = str(data.get('address', '')).strip()
        if not addr:
            raise ValueError('محله انتخاب نشده است.')

        m, _ = get_model()
        X_new = pd.DataFrame([{
            'Area': area,
            'Room': room,
            'Parking': bool(data.get('parking')),
            'Warehouse': bool(data.get('warehouse')),
            'Elevator': bool(data.get('elevator')),
            'Address': addr
        }])
        
  
        old_price = float(m.predict(X_new)[0])

        price = old_price * (USD_RATE / DATASET_USD_RATE)

        price_usd = price / USD_RATE

        return jsonify(ok=True,price=round(price),price_usd=round(price_usd))
    
    except Exception as e:
        return jsonify(ok=False, error=str(e)), 400


if __name__ == '__main__':
    get_model()          # اولین اجرا مدل را آموزش می‌دهد و ذخیره می‌کند
    app.run(debug=True)
