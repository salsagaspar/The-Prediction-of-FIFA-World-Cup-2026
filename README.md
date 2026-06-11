# FIFA World Cup 2026 AI Simulator & Tactical Sandbox

An interactive Data Science & AI application built to explore team strengths, model head-to-head match outcomes, and simulate the full tournament path of the FIFA World Cup 2026. The project combines Python-based machine learning pipelines with an elegant, responsive client-side web dashboard.

---

## 🚀 Features

1.  **Contenders Hub**: 
    - Browse and filter all 48 qualified national teams by Group Stage and Confederation.
    - Inspect squad market values, average age, tactical forms, and baseline champion probabilities.
    
2.  **AI Match Sandbox**:
    - Select two teams to play against each other.
    - Adjust tactical parameters (Offense/Defense ratings, Possession %, Recent Form, xG per 90, and Clean Sheet Rate) dynamically using sliders.
    - Recalculate Expected Goals (xG) and Poisson-based Win/Draw/Loss probabilities in real time.
    
3.  **Monte Carlo Bracket Simulator**:
    - Run a full tournament simulation (including the 12-group round-robin stage and the 32-team knockout tree).
    - Qualifies teams using points, Goal Difference (GD), and Goals For (GF), including 3rd-place wildcard tiebreakers.
    - Resolves draw matches in knockout stages with penalty shootouts, rendering a visual tournament tree with the final champion.

---

## 📂 Project Structure

```text
├── data/
│   └── processed/
│       ├── model_coefficients.json          # Trained ML weights for xG calculation
│       ├── wc2026_consolidated_master.json  # Cleaned, consolidated team profiles
│       └── wc2026_matches_cleaned.json      # Cleaned match list
├── docs/
│   └── dataset_review.md                   # Review of raw datasets & anomalies
├── notebooks/
│   ├── 01_data_cleaning_preparation.ipynb  # Data cleaning and Ghost Team mappings
│   ├── 02_data_exploration.ipynb           # EDA & tactical correlation plots
│   ├── 03_feature_engineering.ipynb        # Matchup feature extraction
│   └── 04_predictive_modeling.ipynb        # Ridge Regression goal model training
├── reports/
│   └── figures/                            # EDA visualization graphs
├── app.js                                  # Web app simulation & sandbox logic
├── index.html                              # Web app dashboard layout
├── style.css                               # Glassmorphic layout styles
├── requirements.txt                        # Python library dependencies
└── .gitignore                              # Git exclusion file
```

---

## 🛠️ Setup & Installation

### 1. Setup Python Environment
Create a virtual environment and install dependencies:
```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
# On Windows (PowerShell)
.venv\Scripts\Activate.ps1
# On macOS/Linux
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### 2. Run the Notebooks Pipeline
The notebooks under `notebooks/` should be executed in order (01 to 04) to clean the raw CSVs, explore distributions, extract features, and train the Ridge Regression model:
1.  Run `01_data_cleaning_preparation.ipynb` to output the consolidated JSON files.
2.  Run `02_data_exploration.ipynb` to save EDA graphs.
3.  Run `03_feature_engineering.ipynb` to generate matchups.
4.  Run `04_predictive_modeling.ipynb` to save `model_coefficients.json`.

---

## 💻 Running the Web Application Locally

To load the team profiles and ML coefficients dynamically using client-side JavaScript, the application must be served over a local HTTP server (browsers block fetch requests on the `file://` protocol due to CORS):

Run the Python built-in HTTP server:
```bash
python -m http.server 8080
```
Then, open your web browser and navigate to:
👉 **[http://localhost:8080/index.html](http://localhost:8080/index.html)**

---

## 🧠 AI & Simulation Modeling

### expected Goals (xG) Model
We stack the 43 historical match predictions to train a symmetric goal scoring model (86 samples). The Expected Goals (xG) scored by a team is calculated as:
$$\text{Expected Goals (xG)} = w_1 \cdot \text{offense\_rating} + w_2 \cdot \text{possession} + w_3 \cdot \text{form} + w_4 \cdot \text{xg\_per90} + w_5 \cdot \text{opp\_defense} + w_6 \cdot \text{opp\_cleansheet} + w_7 \cdot \text{is\_home} + \text{intercept}$$

The weights were trained using a Ridge Regression model to prevent overfitting and ensure intuitive directions (e.g., higher offense increases goals; higher opponent defense decreases goals).

### Poisson Probabilities
Match probabilities are computed using the Poisson distribution. For a team with expected goals $\lambda$, the probability of scoring $k$ goals is:
$$P(k) = \frac{\lambda^k e^{-\lambda}}{k!}$$

By computing the joint probability matrix (up to 10 goals for each team), we determine the precise probability of a Home Win, a Draw, and an Away Win.

## Groups
![alt text](image.png)

## AI Sandbox
![alt text](image-1.png)

## Contenders Hub
![alt text](<Screenshot 2026-06-11 150708.png>)

## Bracket Simulator
![alt text](<Screenshot 2026-06-11 150744.png>)
