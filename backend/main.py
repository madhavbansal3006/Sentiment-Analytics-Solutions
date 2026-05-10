import json
from fastapi import FastAPI, Depends, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
import pandas as pd
import io

from database import engine, SessionLocal, Base, Comment, AnalysisResult
from ai_engine import analyze_comments_batch

app = FastAPI(title="E-Consultation Sentiment Analyzer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local MVP
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def process_csv_batch(content: bytes):
    db = SessionLocal()
    try:
        df = pd.read_csv(io.BytesIO(content))
        
        required_cols = ['comment_text']
        for col in required_cols:
            if col not in df.columns:
                print(f"Missing required column: {col}")
                return
                
        batch_size = 40 # Send 40 comments per Gemini API request
        import time
        last_request_time = 0
        
        for i in range(0, len(df), batch_size):
            batch_df = df.iloc[i:i+batch_size]
            texts = []
            db_comments = []
            
            for _, row in batch_df.iterrows():
                text = str(row.get('comment_text', ''))
                if not text or text.lower() == 'nan':
                    continue
                texts.append(text)
                
                comment = Comment(
                    date=str(row.get('date', '')),
                    department=str(row.get('department', 'Unknown')),
                    comment_text=text[:1000], # truncate text if absurdly long
                    respondent_type=str(row.get('respondent_type', 'Citizen'))
                )
                db.add(comment)
                db_comments.append(comment)
            
            db.commit()
            for c in db_comments:
                db.refresh(c)
                
            if texts:
                # Sleep to strictly respect 15 RPM free tier limit
                elapsed = time.time() - last_request_time
                if elapsed < 4.1:
                    time.sleep(4.1 - elapsed)
                
                batch_results = analyze_comments_batch(texts)
                last_request_time = time.time()
                
                # Match results with db_comments
                for j, comment in enumerate(db_comments):
                    analysis = batch_results[j] if j < len(batch_results) else {
                        "sentiment": "Neutral", "confidence": 0.0, "topics": ["Other"],
                        "type": "General Feedback", "severity": "N/A", "key_phrase": ""
                    }
                    
                    topics_str = json.dumps(analysis.get("topics", []))
                    analysis_result = AnalysisResult(
                        comment_id=comment.id,
                        sentiment=analysis.get("sentiment", "Neutral"),
                        confidence=analysis.get("confidence", 0.0),
                        topics=topics_str,
                        type=analysis.get("type", "General Feedback"),
                        severity=analysis.get("severity", "N/A"),
                        key_phrase=analysis.get("key_phrase", "")
                    )
                    db.add(analysis_result)
                db.commit()
                
    except Exception as e:
        print(f"Error processing CSV batch: {e}")
    finally:
        db.close()

@app.post("/api/upload")
async def upload_comments(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    content = await file.read()
    background_tasks.add_task(process_csv_batch, content)
    return {"message": "File accepted for processing"}

@app.get("/api/comments")
def get_comments(db: Session = Depends(get_db), limit: int = 500, skip: int = 0):
    comments = db.query(Comment).order_by(Comment.id.desc()).offset(skip).limit(limit).all()
    results = []
    for c in comments:
        analysis = c.analysis
        results.append({
            "id": c.id,
            "date": c.date,
            "department": c.department,
            "comment_text": c.comment_text,
            "respondent_type": c.respondent_type,
            "analysis": {
                "sentiment": analysis.sentiment if analysis else "Pending",
                "confidence": analysis.confidence if analysis else 0.0,
                "topics": json.loads(analysis.topics) if analysis and analysis.topics else [],
                "type": analysis.type if analysis else "Pending",
                "severity": analysis.severity if analysis else "Pending",
                "key_phrase": analysis.key_phrase if analysis else "",
            } if analysis else None
        })
    return results

@app.get("/api/analytics/sentiment")
def get_sentiment_analytics(db: Session = Depends(get_db)):
    results = db.query(
        AnalysisResult.sentiment, func.count(AnalysisResult.id)
    ).group_by(AnalysisResult.sentiment).all()
    return [{"sentiment": r[0], "count": r[1]} for r in results if r[0]]

@app.get("/api/analytics/topics")
def get_topic_analytics(db: Session = Depends(get_db)):
    results = db.query(AnalysisResult.topics).all()
    topic_counts = {}
    for r in results:
        if r[0]:
            try:
                topics = json.loads(r[0])
                for t in topics:
                    topic_counts[t] = topic_counts.get(t, 0) + 1
            except:
                pass
    sorted_topics = sorted(topic_counts.items(), key=lambda x: x[1], reverse=True)
    return [{"topic": k, "count": v} for k, v in sorted_topics]

@app.get("/api/analytics/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    total_comments = db.query(Comment).count()
    critical_complaints = db.query(AnalysisResult).filter(AnalysisResult.severity == "Critical").count()
    return {
        "total_comments": total_comments,
        "critical_complaints": critical_complaints
    }
