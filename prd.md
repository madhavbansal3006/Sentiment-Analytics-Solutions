# Product Requirements Document
## Sentiment Analysis of E-Consultation Comments

| Field | Details |
|-------|---------|
| Version | 2.0 |
| Status | Draft |
| Year | 2025 |
| Type | Hackathon Project — Google Antigravity |

---

## 1. Executive Summary

The E-Consultation Sentiment Analyzer is an AI-powered system that automatically processes, classifies, and reports on public feedback submitted through government and organizational e-consultation portals.

Organizations currently lack efficient tools to understand citizen sentiment at scale. This product transforms raw, unstructured comment data into actionable intelligence — delivering real-time sentiment scores, topic clustering, complaint prioritization, trend tracking, and automated report generation — enabling data-driven policy improvements and faster response cycles.

Built on the **Google Antigravity** platform using **Gemini API on Vertex AI**, **Google Cloud Run**, **BigQuery**, and **Google Cloud Storage**, the system is fully deployed on Google Cloud Platform — ensuring scalability, security, and alignment with the hackathon's judging criteria.

---

## 2. Problem Statement

### 2.1 Background

Government departments and public-sector organizations regularly conduct e-consultations to gather public input on policies, services, and regulations. These generate hundreds to thousands of unstructured text comments that must be reviewed and acted upon manually.

### 2.2 Core Problems

| # | Problem | Current Impact |
|---|---------|----------------|
| 1 | Are people happy or unhappy with the service/policy? | Manual reading of every comment — time-intensive and inconsistent |
| 2 | Which topics receive the most complaints? | No structured way to identify recurring pain points at scale |
| 3 | What improvements are specifically needed? | Suggestions buried in long threads, hard to extract |
| 4 | What is the overall public opinion trend? | No historical tracking — each consultation treated in isolation |

### 2.3 Consequence of Inaction

- Delayed policy response due to slow manual analysis
- Missed critical feedback from minority but important stakeholder groups
- No audit trail of public sentiment over time
- Poor resource allocation — teams spend hours on manual classification
- Reputational risk: public perceives feedback as being ignored

---

## 3. Goals & Objectives

### 3.1 Product Goals

- Automate sentiment classification of e-consultation comments at scale
- Surface high-priority complaint clusters for immediate organizational action
- Provide trend analytics across multiple consultations over time
- Reduce manual analysis time by at least 80%
- Generate ready-to-share reports for decision-makers

### 3.2 Success Metrics

| Metric | Target | Measurement Method |
|--------|--------|--------------------|
| Sentiment classification accuracy | >= 85% | F1 score on labeled test dataset |
| Topic extraction precision | >= 80% | Manual review of top 10 topics per batch |
| Report generation time | < 30 seconds | Automated performance test |
| Manual review time reduction | >= 80% | Time-motion study pre/post deployment |
| System uptime | >= 99.5% | Infrastructure monitoring |
| User satisfaction (admin) | >= 4/5 stars | Post-session feedback survey |

---

## 4. Scope

### 4.1 In Scope

- Ingestion of comments from e-consultation module (CSV / API / database)
- NLP-based sentiment analysis (positive / negative / neutral)
- Multi-label topic/theme classification per comment
- Complaint and suggestion extraction
- Trend tracking across consultation periods
- Dashboard with charts, filters, and drill-down views
- Automated PDF/Excel report generation
- Admin user management with role-based access

### 4.2 Out of Scope

- Real-time chat or live consultation intake (handled by existing module)
- Automated response/reply to citizens
- Social media monitoring (Phase 2)
- Mobile application (Phase 2)
- Multi-language support beyond English and Hindi (Phase 2)

---

## 5. User Personas

| Persona | Role | Primary Need | Pain Point |
|---------|------|--------------|------------|
| Policy Analyst | Internal govt. team | Understand public sentiment to shape policy | Spends days manually reading and tagging comments |
| Department Head | Senior management | Quick executive-level insight reports | Waits weeks for compiled analysis from teams |
| IT Administrator | System ops | Manage data pipelines and access control | No automated integration with consultation tools |
| Researcher / Auditor | External reviewer | Access historical trend data and raw reports | No centralized, time-series view of public opinion |

---

## 6. Functional Requirements

### 6.1 Data Ingestion & Management

1. The system shall accept bulk comment uploads in CSV and Excel formats
2. The system shall support REST API integration with existing e-consultation modules
3. The system shall support scheduled batch ingestion (daily/weekly)
4. Each comment record shall store: comment ID, date-time, department, comment text, respondent type
5. The system shall handle a minimum of 100,000 comments per batch without timeout

### 6.2 Sentiment Analysis Engine

1. The system shall classify each comment into: Positive, Negative, or Neutral
2. Each classification shall include a confidence score (0.0 to 1.0)
3. Fine-grained sentiment shall be supported: Very Positive, Positive, Neutral, Negative, Very Negative
4. The system shall process regional language inputs (Hindi transliterated in English)
5. The system shall flag ambiguous or mixed-sentiment comments for human review

### 6.3 Topic & Theme Classification

1. The system shall automatically identify key topics using NLP
2. Pre-defined taxonomy: Infrastructure, Healthcare, Education, Pricing, Service Quality, Corruption, Environment, Other
3. Admins shall be able to add or modify topic categories
4. Each comment may be assigned up to 3 topic tags
5. The system shall rank topics by volume of associated comments

### 6.4 Complaint & Suggestion Detection

1. The system shall classify comments as: Complaint, Suggestion, Praise, or General Feedback
2. The system shall extract key phrases indicating actionable improvements
3. Complaints shall be assigned severity: Low, Medium, High, Critical — based on language intensity
4. High/Critical complaints shall trigger a notification to designated administrators

### 6.5 Dashboard & Visualization

1. Dashboard shall display real-time sentiment distribution (pie/bar chart)
2. Trending topics with comment volume over time (line chart)
3. Word cloud of most frequent terms
4. Filters by date range, department, topic, and sentiment type
5. Comparison views across different consultation periods

### 6.6 Report Generation

1. Auto-generate reports: sentiment summary, top complaints, top suggestions, trend analysis, department-wise breakdown
2. Reports exportable in PDF and Excel formats
3. Reports schedulable (daily/weekly/monthly) and auto-emailed to designated recipients
4. Shareable report link with optional password protection

---

## 7. Non-Functional Requirements

| Category | Requirement | Target |
|----------|-------------|--------|
| Performance | Comment processing speed | < 2 sec per comment; 10,000 comments in < 5 min |
| Scalability | Concurrent users | 50 simultaneous admin users |
| Scalability | Cloud autoscaling | Cloud Run scales to zero; handles burst loads automatically |
| Availability | System uptime | >= 99.5% (backed by GCP SLA) |
| Security | Data encryption | AES-256 at rest (GCS default); TLS 1.3 in transit |
| Security | Access control | Firebase Auth + RBAC (Admin, Analyst, Viewer) |
| Compliance | Data privacy | Compliant with IT Act 2000; PII anonymized before BigQuery storage |
| Usability | Onboarding time | New analyst productive within 1 hour |
| AI Quality | Gemini prompt accuracy | >= 85% sentiment classification F1 score on test set |

---

## 8. System Architecture Overview

### 8.1 High-Level Components

| Layer | Component | Google-Native Stack |
|-------|-----------|---------------------|
| IDE & Development | Agentic coding environment | **Google Antigravity** (VS Code fork, Gemini 3 powered) |
| Data Ingestion | Comment upload & event trigger | **Google Cloud Storage (GCS)** + **Cloud Pub/Sub** |
| NLP & AI Engine | Sentiment, topic & complaint analysis | **Gemini API on Vertex AI** (Gemini 3 Pro / Flash) |
| Backend API | Business logic & orchestration | **Python FastAPI** deployed on **Cloud Run** (serverless) |
| Structured Database | Comment records & metadata | **Cloud SQL (PostgreSQL)** |
| Analytics Database | Trend queries & aggregations | **BigQuery** |
| Frontend | Dashboard & visualizations | **React.js + Chart.js + Tailwind CSS** (hosted on Firebase Hosting) |
| Auth & Access | Identity management & RBAC | **Firebase Authentication** + custom roles |
| Report Generation | AI-written summaries + exports | **Gemini API** (text generation) + PDF/Excel export via Python |
| Monitoring | Logs, errors, performance | **Google Cloud Monitoring + Cloud Logging** |

### 8.2 Data Flow

1. E-consultation module exports comments as CSV → uploaded to **Google Cloud Storage (GCS)** bucket
2. File upload triggers a **Cloud Pub/Sub** message (event-driven, serverless)
3. **Cloud Run** service receives the Pub/Sub message and invokes the **Gemini API on Vertex AI** with a structured prompt per comment:
   - Classify sentiment (Very Positive / Positive / Neutral / Negative / Very Negative) with confidence score
   - Extract top 2 topics from predefined taxonomy
   - Label as Complaint / Suggestion / Praise / General Feedback
   - Assign severity if complaint (Low / Medium / High / Critical)
4. Processed results streamed into **BigQuery** for analytics and trend queries
5. Raw comment records stored in **Cloud SQL (PostgreSQL)**
6. **React.js dashboard** queries BigQuery via FastAPI for real-time charts and filters
7. **Gemini API** generates natural-language report summaries; exported as PDF/Excel

### 8.3 Gemini Prompt Design (NLP Core)

Instead of training a custom ML model, the system uses structured Gemini prompting:

```
You are a public feedback analyst. Analyze the following e-consultation comment and return ONLY a JSON object with no extra text.

Comment: "{comment_text}"

Return:
{
  "sentiment": "Very Positive | Positive | Neutral | Negative | Very Negative",
  "confidence": 0.0–1.0,
  "topics": ["topic1", "topic2"],
  "type": "Complaint | Suggestion | Praise | General Feedback",
  "severity": "Low | Medium | High | Critical | N/A",
  "key_phrase": "short actionable phrase if complaint or suggestion"
}

Topics must be chosen from: Infrastructure, Healthcare, Education, Pricing, Service Quality, Corruption, Environment, Other.
```

---

## 9. User Stories

| ID | As a... | I want to... | So that... |
|----|---------|--------------|------------|
| US-01 | Policy Analyst | Upload a batch of comments from a consultation | They get automatically analyzed without manual reading |
| US-02 | Policy Analyst | View a sentiment breakdown chart | I quickly understand if public reaction is positive or negative |
| US-03 | Policy Analyst | See which topics have the most complaints | I can prioritize areas for policy improvement |
| US-04 | Dept. Head | Download a one-page executive PDF report | I can present findings in the weekly leadership meeting |
| US-05 | Dept. Head | Compare sentiment across two consultation periods | I can track if public satisfaction has improved |
| US-06 | IT Admin | Configure API integration with our consultation portal | Comments flow in automatically without manual exports |
| US-07 | Researcher | Access historical trend data for the past 2 years | I can study long-term public opinion evolution |
| US-08 | Analyst | Filter comments by department and date range | I focus only on the segment I am responsible for |

---

## 10. Milestones & Delivery Timeline

| Phase | Deliverable | Duration | Status |
|-------|-------------|----------|--------|
| Phase 1 — GCP Setup | GCS bucket, Cloud SQL schema, Cloud Run boilerplate, Firebase Auth | Week 1 | Planned |
| Phase 2 — Gemini NLP Core | Vertex AI integration, prompt design, sentiment + topic + complaint pipeline | Week 2–3 | Planned |
| Phase 3 — Data Pipeline | Pub/Sub trigger, Cloud Run processor, BigQuery streaming | Week 3–4 | Planned |
| Phase 4 — Dashboard | React.js frontend, Chart.js visualizations, filters, drill-down views | Week 5–6 | Planned |
| Phase 5 — Reports | Gemini-generated summaries, PDF/Excel export, scheduled email delivery | Week 7 | Planned |
| Phase 6 — Testing & GCP Proof | Unit tests, UAT, GCP deployment recording for judges | Week 8 | Planned |
| Phase 7 — Demo | Hackathon presentation, live Antigravity demo, video walkthrough | End of Week 8 | Planned |

---

## 11. Risks & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Gemini API rate limits under batch processing | Medium | High | Use Gemini Flash for batch jobs (cheaper, faster); implement exponential backoff |
| Gemini prompt returning malformed JSON | Medium | Medium | Strict output schema in prompt + response validation layer with fallback retry |
| GCP billing overrun during hackathon | Medium | Medium | Set billing alerts; use Cloud Run min-instances=0 (scale to zero); use Gemini Flash over Pro where possible |
| E-consultation API unavailable or undocumented | Medium | Medium | Support CSV upload to GCS as primary ingestion fallback |
| Cloud Run cold start latency on first request | Low | Low | Keep one min instance warm for demo; acceptable for batch use case |
| Data privacy breach of citizen comments | Low | Critical | PII anonymized at ingestion; Firebase RBAC; GCS bucket policies; no raw data in frontend |
| Scope creep during hackathon | High | Medium | Lock MVP to Gemini pipeline + dashboard; defer Stitch UI and advanced analytics to Phase 2 |

---

## 12. Assumptions & Dependencies

### 12.1 Assumptions

- The e-consultation module already stores comments in a structured, exportable format (CSV)
- A Google Cloud project with billing enabled is available from Day 1
- Gemini API quota is sufficient for batch processing the expected comment volume
- Admins have basic digital literacy and require no technical training beyond an onboarding guide
- Comments are primarily in English; Gemini's multilingual capability covers Hindi as best-effort

### 12.2 Dependencies

- **Google Antigravity** — primary IDE for development (required for hackathon)
- **Vertex AI / Gemini API** — core NLP engine (Gemini 3 Pro for accuracy; Gemini Flash for batch speed)
- **Google Cloud Platform** — GCS, Cloud Run, Cloud SQL, BigQuery, Pub/Sub, Firebase Auth, Cloud Monitoring
- **Firebase Hosting** — frontend deployment
- **Python FastAPI** — Cloud Run backend service
- **React.js + Chart.js + Tailwind CSS** — dashboard frontend
- **Google AI Studio** — prompt prototyping and testing before Vertex AI deployment
- Access to sample comment dataset from e-consultation module (Day 1)

---

## 13. Appendix

### 13.1 Glossary

| Term | Definition |
|------|------------|
| E-Consultation | Digital platform allowing citizens to submit feedback on government policies and services |
| Sentiment Analysis | NLP technique to identify subjective information (positive/negative/neutral) from text |
| Gemini API | Google's multimodal large language model API used for sentiment classification and report generation |
| Vertex AI | Google Cloud's managed ML platform used to host and call the Gemini API at scale |
| Google Antigravity | Agent-first AI IDE by Google (VS Code fork) powering the development workflow |
| Cloud Run | Google's serverless container platform — auto-scales to handle variable comment ingestion load |
| BigQuery | Google's serverless analytics data warehouse used for trend queries and aggregations |
| Cloud Pub/Sub | Google's messaging service that triggers the NLP pipeline when new comments are uploaded |
| GCS | Google Cloud Storage — object storage for raw comment CSV uploads |
| Firebase Auth | Google's authentication service providing identity management and RBAC |
| Topic Clustering | Automatic grouping of comments by common themes using Gemini prompt classification |
| Fine-grained Sentiment | 5-point scale sentiment classification (Very Positive to Very Negative) via Gemini |
| RBAC | Role-Based Access Control — restricts system access by user role (Admin, Analyst, Viewer) |
| PII | Personally Identifiable Information — anonymized at ingestion before storage |

### 13.2 Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025 | Project Team | Initial PRD draft for hackathon submission |
| 2.0 | 2025 | Project Team | Tech stack updated to Google-native: Gemini API on Vertex AI, Cloud Run, BigQuery, GCS, Pub/Sub, Firebase Auth; removed AWS S3, Celery, Hugging Face, Elasticsearch |

---

*This document is prepared for hackathon evaluation purposes.*  
*E-Consultation Sentiment Analyzer | PRD v2.0 | Built for Google Antigravity Hackathon*