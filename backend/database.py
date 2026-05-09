from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, Text
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./sql_app.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, index=True)
    department = Column(String, index=True)
    comment_text = Column(Text)
    respondent_type = Column(String)

    analysis = relationship("AnalysisResult", back_populates="comment", uselist=False)

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    comment_id = Column(Integer, ForeignKey("comments.id"))
    sentiment = Column(String, index=True)
    confidence = Column(Float)
    topics = Column(String) # Stored as comma separated or JSON string
    type = Column(String, index=True)
    severity = Column(String, index=True)
    key_phrase = Column(String)

    comment = relationship("Comment", back_populates="analysis")

# Create tables
Base.metadata.create_all(bind=engine)
