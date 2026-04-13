import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, confusion_matrix
import json

class NiftyMLEngine:
    def __init__(self, csv_path):
        self.csv_path = csv_path
        self.df = None
        self.load_data()

    def load_data(self):
        # Load and clean
        self.df = pd.read_csv(self.csv_path)
        self.df.columns = [c.strip() for c in self.df.columns]
        self.df['Date'] = pd.to_datetime(self.df['Date'], dayfirst=True)
        self.df = self.df.sort_values('Date')
        
        # Feature Engineering for ML
        self.df['Return'] = self.df['Close'].pct_change() * 100
        self.df['MA20'] = self.df['Close'].rolling(window=20).mean()
        self.df['HL_Range'] = (self.df['High'] - self.df['Low']) / self.df['Low'] * 100
        self.df = self.df.dropna()

    def get_eda(self):
        # Descriptive stats - fill NaN with 0 to ensure JSON compliance
        desc = self.df.describe().fillna(0).to_dict()
        
        # Price history for chart
        history = self.df.tail(100)[['Date', 'Close', 'MA20']].copy()
        history['Date'] = history['Date'].dt.strftime('%Y-%m-%d')
        history_list = history.to_dict('records')

        # Distribution bins for Close price
        counts, bins = np.histogram(self.df['Close'], bins=10)
        dist = [{"bin": f"{int(bins[i])}-{int(bins[i+1])}", "count": int(counts[i])} for i in range(len(counts))]

        return {
            "stats": desc,
            "history": history_list,
            "distribution": dist,
            "row_count": len(self.df)
        }

    def get_pca(self):
        features = ['Open', 'High', 'Low', 'Close', 'MA20', 'Return']
        x = self.df[features].values
        x_scaled = StandardScaler().fit_transform(x)
        
        pca = PCA(n_components=4)
        pca_result = pca.fit_transform(x_scaled)
        
        exp_var = pca.explained_variance_ratio_ * 100
        cum_var = np.cumsum(exp_var)
        
        scree = [
            {"pc": f"PC{i+1}", "exp": round(exp_var[i], 1), "cum": round(cum_var[i], 1)}
            for i in range(len(exp_var))
        ]
        
        # Scatter data (PC1 vs PC2) - Sampling 100 points for performance
        scatter = [
            {"x": round(float(pca_result[i, 0]), 3), "y": round(float(pca_result[i, 1]), 3)}
            for i in range(min(100, len(pca_result)))
        ]
        
        return {"scree": scree, "scatter": scatter}

    def get_linear_regression(self):
        # X is time index, y is Close
        X = np.arange(len(self.df)).reshape(-1, 1)
        y = self.df['Close'].values
        
        model = LinearRegression()
        model.fit(X, y)
        y_pred = model.predict(X)
        
        # Future forecast (next 30 days)
        X_future = np.arange(len(self.df), len(self.df) + 30).reshape(-1, 1)
        y_future = model.predict(X_future)
        
        metrics = {
            "r2": round(r2_score(y, y_pred), 4),
            "mae": round(mean_absolute_error(y, y_pred), 2),
            "rmse": round(np.sqrt(mean_squared_error(y, y_pred)), 2),
            "slope": round(float(model.coef_[0]), 2),
            "intercept": round(float(model.intercept_), 2)
        }
        
        # Plot data (last 50 points)
        plot_data = []
        for i in range(max(0, len(self.df)-50), len(self.df)):
            plot_data.append({
                "index": i,
                "actual": round(float(y[i]), 2),
                "pred": round(float(y_pred[i]), 2)
            })
            
        return {"metrics": metrics, "plot": plot_data, "forecast": list(np.round(y_future, 2))}

    def get_classification(self):
        # Predict if Close will go UP tomorrow
        self.df['Target'] = (self.df['Close'].shift(-1) > self.df['Close']).astype(int)
        features = ['Return', 'HL_Range', 'MA20']
        
        X = self.df[features].iloc[:-1]
        y = self.df['Target'].iloc[:-1]
        
        # Train Logistic Regression
        log_reg = LogisticRegression()
        log_reg.fit(X, y)
        y_pred = log_reg.predict(X)
        acc = log_reg.score(X, y)
        
        # Random Forest Importance
        rf = RandomForestClassifier(n_estimators=50)
        rf.fit(X, y)
        importance = [
            {"feature": features[i], "value": round(float(rf.feature_importances_[i]), 3)}
            for i in range(len(features))
        ]
        
        cm = confusion_matrix(y, y_pred).tolist()
        
        return {
            "accuracy": round(acc * 100, 1),
            "importance": importance,
            "confusion_matrix": cm
        }

    def get_clustering(self):
        # Cluster based on Return and HL_Range
        features = ['Return', 'HL_Range']
        X = self.df[features].values
        
        # Elbow calculation (WCSS for k=1..6)
        wcss = []
        for k in range(1, 7):
            kmeans = KMeans(n_clusters=k, n_init=10)
            kmeans.fit(X)
            wcss.append({"k": k, "wcss": round(float(kmeans.inertia_), 2)})
            
        # Actual 3-cluster result
        kmeans = KMeans(n_clusters=3, n_init=10)
        labels = kmeans.fit_predict(X)
        
        # Sample points for scatter
        scatter = []
        for i in range(min(150, len(self.df))):
            scatter.append({
                "x": round(float(X[i, 0]), 3),
                "y": round(float(X[i, 1]), 3),
                "cluster": int(labels[i])
            })
            
        return {"elbow": wcss, "scatter": scatter}
