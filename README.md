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

## 🧠 Problems Solved

1.  **Relational Inconsistencies**:
    - Resolved structural anomalies in the raw datasets, aligning missing powerhouse teams and correcting invalid match configurations.
2.  **Matchup Simulation & xG Modeling**:
    - Built a robust, matchup-centric model that predicts expected goals (xG) for any two teams based on their historical profiles and custom tactical adjustments.
3.  **Probabilistic Outcome Resolution**:
    - Converted expected goal scores into definitive win/draw/loss probabilities using Poisson distribution modeling, allowing for realistic bracket simulations.

---

## 🧹 Data Cleaning & Preparation Pipeline

The raw data contained two critical relational anomalies that were resolved in the pipeline:
1.  **The Ghost Teams Alignment**:
    - Five powerhouse teams (`Brazil`, `Canada`, `Switzerland`, `Mexico`, and `Jordan`) were missing from the advancement predictions, replaced by five placeholder labels (`Ghost Team 1` through `Ghost Team 5`).
    - By analyzing group structures and base probabilities, we mapped:
      - `Ghost Team 1` ➔ `Canada` (Group B)
      - `Ghost Team 2` ➔ `Mexico` (Group A)
      - `Ghost Team 3` ➔ `Switzerland` (Group B)
      - `Ghost Team 4` ➔ `Jordan` (Group J - group corrected from A to J to balance group sizes)
      - `Ghost Team 5` ➔ `Brazil` (Group C)
2.  **Invalid Match Predictions**:
    - Removed 5 matches in `wc2026_match_predictions.csv` containing invalid `home_team_id` values (e.g. `20003`, `21752`, `54616`, `80525`, `83066`) which caused logical contradictions (such as South Africa playing 5 group matches instead of 3).
3.  **Consolidated Master Export**:
    - Merged `wc2026_teams.csv`, `wc2026_team_tournament_stats.csv`, and the cleaned `wc2026_advancement_predictions.csv` into a unified team profile dataset: `wc2026_consolidated_master.csv` (48 rows, 36 columns) saved in `data/processed/`.

---

## 🔬 Analytical & Modeling Process

1.  **Exploratory Data Analysis (EDA)**:
    - Analyzed team distributions (squad age, market value, offensive/defensive ratings).
    - Conducted group stage balance checks to find competitive hotspots.
2.  **Feature Engineering**:
    - Constructed head-to-head matchup attributes, including differences (e.g. `fifa_ranking_diff`, `offensive_rating_diff`, `squad_market_value_diff`) and financial ratios (`squad_market_value_ratio`) to feed the goal predictor.
3.  **Predictive Modeling**:
    - **Matchup Stacking**: Reshaped the 43 match outcomes into 86 team scoring observations.
    - **Ridge Regression**: Trained a symmetric expected goals (xG) model to prevent overfitting and enforce logical coefficients (e.g., higher offense increases goals; higher opponent defense decreases goals):
      $$\text{Expected Goals (xG)} = w_1 \cdot \text{offensive\_rating} + w_2 \cdot \text{possession\_avg\_pct} + w_3 \cdot \text{recent\_form\_score} + w_4 \cdot \text{xg\_per90} + w_5 \cdot \text{opp\_defensive\_rating} + w_6 \cdot \text{opp\_clean\_sheet\_rate} + w_7 \cdot \text{is\_home} + \text{intercept}$$
4.  **Poisson Probabilities**:
    - Expected goals ($\lambda$) are translated into individual scoring probabilities:
      $$P(k) = \frac{\lambda^k e^{-\lambda}}{k!}$$
    - A joint probability matrix (up to 10 goals) computes the precise probability of a Home Win, Draw, and Away Win.

---

## 💡 Key Insights & Discoveries

1.  **Primary Contenders**: Argentina, France, Brazil, and England lead the simulation with the highest baseline championship probabilities.
2.  **Advancement Success Correlates**: Squad market value, tactical ratings, and xG per 90 show the strongest correlations with advancing to final rounds. Interestingly, squad average age shows negligible correlation, implying tactical depth is far more critical.
3.  **Group of Death**: Groups with low average FIFA ranking (e.g., Groups A, C, and H) contain highly competitive, balanced matchups. Groups I and J represent high-value financial powerhouse clusters.
4.  **Match Dynamics**: Attendance correlates positively with match importance and later stages. Predicted goal rates increase in the knockout stage, indicating matches are simulated to be more open and offensive.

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

## 📸 Screenshots

### Groups
![alt text](image.png)

### AI Sandbox
![alt text](image-1.png)

### Contenders Hub
![alt text](<Screenshot 2026-06-11 150708.png>)

### Bracket Simulator
![alt text](<Screenshot 2026-06-11 150744.png>)
