# Tehran House Price Prediction 🏠

An intelligent house price estimation system for Tehran, Iran, built using Machine Learning, XGBoost, Python, and Flask.

## 📌 Overview

This project estimates residential property prices in Tehran based on several property features.

Users can enter property information through a web interface and receive an estimated price in Iranian Toman and USD.

The prediction model is built using XGBoost Regressor and Scikit-learn pipelines.

## ✨ Features

- House price prediction using XGBoost
- Property area and room count analysis
- Neighborhood-based price estimation
- Parking, warehouse, and elevator features
- Missing value imputation
- Categorical feature encoding
- Interactive web interface using Flask
- Estimated price display in Toman and USD

## 🧠 Machine Learning Pipeline

The project uses the following preprocessing and modeling components:

- **Numerical features:** Median imputation
- **Categorical features:** Most frequent imputation
- **Categorical encoding:** One-Hot Encoding
- **Regression algorithm:** XGBoost Regressor
- **Model management:** Scikit-learn Pipeline and Joblib

### Input Features

| Feature | Description |
|---|---|
| Area | Property area in square meters |
| Room | Number of rooms |
| Parking | Parking availability |
| Warehouse | Warehouse availability |
| Elevator | Elevator availability |
| Address | Property neighborhood |

### Target Variable

- `Price`: Property price used for model training.

## 🛠️ Technologies

- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Flask
- Joblib
- HTML, CSS and JavaScript

## 📂 Project Structure

```text
tehran-house-price-prediction/
│
├── app.py
├── housePrice.csv
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── css/
    ├── js/
    └── images/
```

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/tehran-house-price-prediction.git
cd tehran-house-price-prediction
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the application

```bash
python app.py
```

### 6. Open in your browser

```text
http://127.0.0.1:5000
```

The model is trained automatically on the first run and saved locally for subsequent runs.

## 💰 Currency Conversion

The application includes configurable exchange-rate constants for displaying estimated prices in Iranian Toman and USD.

The exchange rates can be adjusted in `app.py`.

## ⚠️ Disclaimer

This project is an experimental machine learning application for educational and demonstration purposes.

Predicted prices are estimates and should not be considered official property valuations or financial advice.

Actual property prices may vary depending on market conditions and other factors.

## 👨‍💻 Author

**Mahdyar Habibi**

Software Developer | Machine Learning & AI Enthusiast

## ⭐ Support

If you find this project interesting, consider giving it a star!