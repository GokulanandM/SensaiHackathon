import pandas as pd

# -------------------------------
# LOAD DATA
# -------------------------------
perf = pd.read_csv("performance_logs.csv")
eng = pd.read_csv("engagement_signals.csv")
feedback = pd.read_csv("feedback_logs.csv")
learners = pd.read_csv("learners.csv")

# -------------------------------
# CLEAN COLUMN NAMES (IMPORTANT)
# -------------------------------
perf.columns = perf.columns.str.strip()
eng.columns = eng.columns.str.strip()
feedback.columns = feedback.columns.str.strip()
learners.columns = learners.columns.str.strip()

# -------------------------------
# DEBUG: PRINT COLUMNS (OPTIONAL)
# -------------------------------
print("Performance Columns:", perf.columns)
print("Engagement Columns:", eng.columns)
print("Feedback Columns:", feedback.columns)

# -------------------------------
# FIX TIMESTAMP (SAFE)
# -------------------------------
if "timestamp" in perf.columns:
    perf["timestamp"] = pd.to_datetime(perf["timestamp"], errors="coerce")

if "timestamp" in feedback.columns:
    feedback["timestamp"] = pd.to_datetime(feedback["timestamp"], errors="coerce")

# -------------------------------
# PERFORMANCE FEATURES
# -------------------------------
# Check columns exist
if "final_score" not in perf.columns or "retries" not in perf.columns:
    raise ValueError("❌ Missing 'final_score' or 'retries' in performance_logs")

perf_features = (
    perf.groupby("learner_id")
    .agg(
        avg_score=("final_score", "mean"),
        total_retries=("retries", "sum"),
    )
    .reset_index()
)

# -------------------------------
# ENGAGEMENT FEATURES (FIXED)
# -------------------------------
if "time_spent_mins" not in eng.columns or "sessions" not in eng.columns:
    raise ValueError("❌ Missing 'time_spent_mins' or 'sessions' in engagement_signals")

eng_features = (
    eng.groupby("learner_id")
    .agg(
        total_time_spent=("time_spent_mins", "sum"),
        total_sessions=("sessions", "sum"),
    )
    .reset_index()
)

# -------------------------------
# FEEDBACK FEATURES (FIXED)
# -------------------------------
if "rating" in feedback.columns:
    feedback_features = (
        feedback.groupby("learner_id")
        .agg(avg_rating=("rating", "mean"))
        .reset_index()
    )
else:
    feedback_features = feedback.groupby("learner_id").size().reset_index(name="feedback_count")


# -------------------------------
# MERGE ALL DATA
# -------------------------------
df = learners.merge(perf_features, on="learner_id", how="left")
df = df.merge(eng_features, on="learner_id", how="left")
df = df.merge(feedback_features, on="learner_id", how="left")

# -------------------------------
# HANDLE MISSING VALUES
# -------------------------------
df.fillna(0, inplace=True)

# -------------------------------
# SAVE FINAL DATASET
# -------------------------------
df.to_csv("final_dataset.csv", index=False)

# -------------------------------
# OUTPUT CHECK
# -------------------------------
print("\n✅ Dataset Created Successfully!")
print("Shape:", df.shape)
print(df.head())