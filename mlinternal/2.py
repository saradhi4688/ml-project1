
# Diabetes Progression Prediction using Ridge Regression

# 1. Import libraries
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge, LinearRegression

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# 2. Load dataset
data = load_diabetes()

X = data.data
y = data.target

print("Dataset Shape:", X.shape)
print("Feature Names:", data.feature_names)

# 3. Convert into DataFrame
df = pd.DataFrame(X, columns=data.feature_names)

# 4. Check missing values
print("\nMissing Values:")
print(df.isnull().sum().sum())

# 5. Check duplicate records
print("\nDuplicate Records:")
print(df.duplicated().sum())

# 6. Separate input and output
X = df
y = data.target

# 7. Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 8. Apply StandardScaler
scaler = StandardScaler()

X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# 9. Train Linear Regression (without regularization)
lr = LinearRegression()
lr.fit(X_train, y_train)

# 10. Train Ridge Regression (L2 Regularization)
ridge = Ridge(alpha=1.0)
ridge.fit(X_train, y_train)

# 11. Compare feature coefficients
print("\nLinear Regression Coefficients:")
print(lr.coef_)

print("\nRidge Regression Coefficients:")
print(ridge.coef_)

# 12. Predict test data
y_pred = ridge.predict(X_test)

# 13. Evaluate model
mae = mean_absolute_error(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = np.sqrt(mse)
r2 = r2_score(y_test, y_pred)

print("\nRidge Regression Results")
print("MAE:", mae)
print("MSE:", mse)
print("RMSE:", rmse)
print("R2 Score:", r2)
print("\nLinear Regression Results")
y_pred_lr = lr.predict(X_test)
mae_lr = mean_absolute_error(y_test, y_pred_lr)
mse_lr = mean_squared_error(y_test, y_pred_lr)
rmse_lr = np.sqrt(mse_lr)
r2_lr = r2_score(y_test, y_pred_lr)
print("MAE:", mae_lr)
print("MSE:", mse_lr)
print("RMSE:", rmse_lr)
print("R2 Score:", r2_lr)

# 14. Display coefficient comparison
plt.figure(figsize=(10, 5))

plt.plot(data.feature_names, lr.coef_,
         marker='o', label="Linear Regression")

plt.plot(data.feature_names, ridge.coef_,
         marker='s', label="Ridge Regression")

plt.xlabel("Features")
plt.ylabel("Coefficient Values")
plt.title("L2 Regularization - Coefficient Comparison")
plt.xticks(rotation=45)
plt.legend()
plt.grid()
plt.tight_layout()
plt.show()
