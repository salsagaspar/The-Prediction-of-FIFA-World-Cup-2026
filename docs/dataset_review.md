# FIFA World Cup 2026 AI Simulator - Dataset Review Report

This document provides a comprehensive review of the datasets available for the FIFA World Cup 2026 prediction and simulation project. It covers the schema specifications, key relationships, data anomalies, and strategic implications for building the Interactive Simulator & Tactical AI Sandbox.

---

## 1. Executive Summary
The project workspace contains four primary CSV datasets:
- **`wc2026_teams.csv`**: Basic profiles and base probabilities for 48 national teams.
- **`wc2026_team_tournament_stats.csv`**: Detailed tactical and performance metrics for the same 48 teams.
- **`wc2026_match_predictions.csv`**: A simulated subset of 48 matches across various tournament stages.
- **`wc2026_advancement_predictions.csv`**: Tournament advancement probabilities for 48 teams.

While the data provides a rich foundation for simulation, we have uncovered **two critical relational anomalies** that must be resolved in the data cleaning phase:
1. **The Ghost Teams Mystery**: Five real teams (Brazil, Canada, Switzerland, Mexico, and Jordan) are missing from the advancement predictions, replaced by five "Ghost Teams" (Ghost Teams 1–5).
2. **Invalid Team IDs in Matches**: Five matches contain home team IDs (`20003`, `21752`, `54616`, `80525`, `83066`) that do not exist in the primary team registry, leading to illogical matchups (e.g., South Africa playing five group-stage matches instead of three).

---

## 2. Dataset Specifications & Schemas

### 2.1 Team Profiles (`wc2026_teams.csv`)
* **Shape**: 48 rows, 15 columns
* **Description**: Contains basic profile information for each of the 48 participating countries.
* **Columns**:
  | Column Name | Data Type | Description |
  | :--- | :--- | :--- |
  | `team_id` | Integer (Key) | Unique identifier for each national team |
  | `team_name` | String | Country name (e.g., Argentina, Japan) |
  | `group_stage` | String | Group assignment (A through L, 4 teams each) |
  | `confederation` | String | FIFA confederation (UEFA, CONMEBOL, CONCACAF, CAF, AFC, OFC) |
  | `fifa_ranking_2026` | Integer | Predicted FIFA ranking for the team in 2026 |
  | `wc_titles` | Integer | Number of historical World Cup titles won |
  | `head_coach` | String | Current head coach |
  | `squad_market_value_meur`| Float | Estimated squad value in millions of Euros |
  | `offensive_rating` | Float | Team offensive rating (0.0 to 10.0 scale) |
  | `defensive_rating` | Float | Team defensive rating (0.0 to 10.0 scale) |
  | `champion_probability` | Float | Base probability of winning the tournament |
  | `wc_appearances` | Integer | Historical World Cup appearances |
  | `avg_goals_scored_last10`| Float | Average goals scored per match in the last 10 games |
  | `avg_goals_conceded_last10`| Float | Average goals conceded per match in the last 10 games |
  | `press_intensity` | Float | Tactical pressing intensity rating |

---

### 2.2 Team Tactical Stats (`wc2026_team_tournament_stats.csv`)
* **Shape**: 48 rows, 15 columns
* **Description**: Contains tactical statistics and squad metrics.
* **Columns**:
  | Column Name | Data Type | Description |
  | :--- | :--- | :--- |
  | `stat_id` | Integer (Key) | Unique identifier for the statistics row |
  | `team_name` | String | Country name (matches `wc2026_teams.csv`) |
  | `group_stage` | String | Group stage assignment |
  | `confederation` | String | FIFA confederation |
  | `fifa_ranking_2026` | Integer | 2026 FIFA ranking |
  | `wc_titles` | Integer | Historical World Cup titles won |
  | `squad_avg_age` | Float | Average age of the squad |
  | `squad_depth_score` | Float | Squad depth score (1.0 to 10.0 scale) |
  | `injury_risk_index` | Float | Probability/index of injury risk |
  | `recent_form_score` | Float | Form rating (0.0 to 10.0 scale) |
  | `possession_avg_pct` | Float | Average possession percentage |
  | `press_intensity_score`| Float | Team pressing intensity score |
  | `set_piece_goal_rate` | Float | Share of goals scored from set pieces |
  | `xg_per90` | Float | Expected Goals (xG) per 90 minutes |
  | `clean_sheet_rate_last10`| Float| Rate of clean sheets in last 10 matches |

---

### 2.3 Match Predictions (`wc2026_match_predictions.csv`)
* **Shape**: 48 rows, 15 columns
* **Description**: Pre-simulated match outcomes for a selected subset of matches across various tournament stages.
* **Columns**:
  | Column Name | Data Type | Description |
  | :--- | :--- | :--- |
  | `match_id` | Integer (Key) | Unique match identifier |
  | `home_team_id` | Integer | ID of home team (maps to `wc2026_teams.csv`) |
  | `away_team_id` | Integer | ID of away team (maps to `wc2026_teams.csv`) |
  | `match_stage` | String | Tournament stage (Group Stage, Round of 32, Round of 16, QF, SF, Final) |
  | `match_date` | String (Date)| Scheduled match date (YYYY-MM-DD) |
  | `venue` | String | Stadium name |
  | `predicted_home_goals`| Float | Predicted goals scored by home team |
  | `predicted_away_goals`| Float | Predicted goals scored by away team |
  | `home_win_probability`| Float | Probability of home team win (0.0 to 1.0) |
  | `draw_probability` | Float | Probability of a draw (0.0 to 1.0) |
  | `away_win_probability`| Float | Probability of away team win (0.0 to 1.0) |
  | `predicted_winner` | String | Name of the predicted winning team |
  | `match_importance_score`| Float| Score reflecting matchup importance (1.0 to 10.0) |
  | `expected_total_goals`| Float | Predicted total goals for the match |
  | `attendance_forecast` | Integer | Predicted stadium attendance |

---

### 2.4 Advancement Predictions (`wc2026_advancement_predictions.csv`)
* **Shape**: 48 rows, 15 columns
* **Description**: Pre-calculated advancement probabilities to different rounds of the tournament.
* **Columns**:
  | Column Name | Data Type | Description |
  | :--- | :--- | :--- |
  | `prediction_id` | Integer (Key) | Unique prediction row identifier |
  | `stat_id` | Integer | Stat ID (maps to `wc2026_team_tournament_stats.csv`) |
  | `team_name` | String | Name of the team (or Ghost Team placeholder) |
  | `group_stage` | String | Group stage assignment |
  | `expected_exit_round` | String | Predicted round of elimination |
  | `group_advancement_prob`| Float | Probability of advancing from group |
  | `round_of_16_prob` | Float | Probability of reaching Round of 16 |
  | `quarter_final_prob` | Float | Probability of reaching Quarter-Finals |
  | `semi_final_prob` | Float | Probability of reaching Semi-Finals |
  | `final_prob` | Float | Probability of reaching the Final |
  | `champion_probability`| Float | Probability of winning the World Cup |
  | `predicted_goals_tournament`| Float| Predicted total goals scored in the tournament |
  | `predicted_assists_tournament`| Float| Predicted total assists in the tournament |
  | `ai_confidence_score`| Float | Model confidence rating for these predictions |
  | `simulation_rank` | Integer | Team rank based on simulated performance |

---

## 3. Relational Integrity & Key Linkages

```mermaid
erDiagram
    TEAMS ||--|| STATS : "has tactical stats (1:1 via team_name)"
    TEAMS ||--o{ MATCHES : "plays as home/away team (1:N via team_id)"
    STATS ||--|| ADVANCEMENT : "maps to tournament path (1:1 via stat_id)"
```

1. **Teams & Stats**: Perfect 1:1 join on `team_name`. Every team in `wc2026_teams.csv` matches a team in `wc2026_team_tournament_stats.csv`.
2. **Stats & Advancement**: Intended to be a 1:1 join on `stat_id`. However, due to the Ghost Teams anomaly, 5 records do not align.
3. **Teams & Matches**: Intended to link home and away teams via `team_id`. However, the matches table contains 5 invalid home IDs which do not exist in the teams file.

---

## 4. Key Data Anomalies & Discrepancies

### 4.1 The Ghost Teams Anomaly
In `wc2026_advancement_predictions.csv`, five real-world powerhouse teams are missing, and five "Ghost Teams" appear instead:
* **Missing Real Teams**: `Brazil`, `Canada`, `Switzerland`, `Mexico`, and `Jordan`.
* **Ghost Teams**: `Ghost Team 1`, `Ghost Team 2`, `Ghost Team 3`, `Ghost Team 4`, and `Ghost Team 5`.

By analyzing the `group_stage` properties, we see the following discrepancies:
* **Group B**: Canada & Switzerland are missing, and `Ghost Team 1` & `Ghost Team 3` are present. This is a direct 2-to-2 mapping.
* **Group C**: Brazil is missing, and `Ghost Team 5` is present. This is a direct 1-to-1 mapping.
* **Group A & J**: Mexico (Group A) and Jordan (Group J) are missing. However, Group A has *two* Ghost Teams (`Ghost Team 2` and `Ghost Team 4`) while Group J has *zero* Ghost Teams (only 3 teams remain in Group J). 
  * *Hypothesis*: Jordan's data was mistakenly mapped to Group A and labeled as a Ghost Team.

### 4.2 Invalid Team IDs in Match Predictions
The `wc2026_match_predictions.csv` dataset contains 5 home matches with `home_team_id` values that do not correspond to any qualified team:
* Invalid IDs: `20003`, `21752`, `54616`, `80525`, `83066`
* This creates anomalies such as South Africa playing 5 group stage matches instead of the standard 3.
* In some of these rows, there is an outcome contradiction:
  * **Example**: Match `2447533` (`Unknown_80525` vs `USA`) shows `predicted_home_goals` = 3.2 and `predicted_away_goals` = 3.1. However, the predicted winner is `USA` with an away win probability of 68%. The goal score and probabilities are inverted.

---

## 5. Strategic Data Cleaning Plan
To build a reliable simulator, we will execute the following steps in the cleaning phase:
1. **Ghost Team Alignment**: 
   - Map `Ghost Team 5` (Group C) to `Brazil`.
   - Map `Ghost Team 1` & `Ghost Team 3` (Group B) to `Canada` & `Switzerland` (by matching stats like simulated goals and historical metrics).
   - Map `Ghost Team 2` & `Ghost Team 4` (Group A) to `Mexico` and `Jordan`. We will correct the group stage of Jordan back to Group J.
2. **Match ID Correction**:
   - Re-map the invalid IDs (`20003`, `21752`, `54616`, `80525`, `83066`) to their respective real-world teams based on their match matchups.
   - Clean up match score and winner contradictions.
3. **Consolidated Export**:
   - Produce a clean, fully joined master dataframe containing the combined team info, tactical statistics, and tournament advancement predictions.
