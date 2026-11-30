# Micro SaaS Test Suite Runner

A simple web tool to run API tests and compare responses.

- Frontend: HTML/JS single page app.
- Backend: FastAPI server that forwards request and returns details.

## Run locally
```bash
pip install -r requirements.txt
uvicorn backend:app --reload
```