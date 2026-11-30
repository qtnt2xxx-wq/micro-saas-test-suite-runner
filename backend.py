import json
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import httpx
import time
app = FastAPI()
previous_response = None
@app.post('/run-test')
async def run_test(req: Request):
    payload = await req.json()
    url = payload.get('url')
    method = payload.get('method', 'GET').upper()
    headers = payload.get('headers') or {}
    body = payload.get('body')
    async with httpx.AsyncClient() as client:
        start = time.time()
        try:
            response = await client.request(method, url, headers=headers, content=body, timeout=30.0)
        except Exception as e:
            return JSONResponse({'error': str(e)})
        latency = (time.time() - start) * 1000
    content_type = response.headers.get('content-type','')
    try:
        json_body = response.json()
    except Exception:
        json_body = None
    result = {
        'status_code': response.status_code,
        'latency_ms': round(latency,2),
        'response_size_bytes': len(response.content),
        'headers': dict(response.headers),
        'body_text': response.text[:500],
        'body_json': json_body,
    }
    global previous_response
    diff = None
    if previous_response:
        # simple diff of status and body_json
        diff = {
            'status_code': {'old': previous_response.get('status_code'), 'new': result['status_code']},
            'body_json': {'old': previous_response.get('body_json'), 'new': result.get('body_json')}
        }
    previous_response = result
    result['diff_with_previous'] = diff
    return JSONResponse(result)
