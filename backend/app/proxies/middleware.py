# app/proxies/middleware.py
import random
from fastapi import Request, HTTPException

proxies = [
    "http://proxy1.com",
    "http://proxy2.com",
    "http://proxy3.com"
]

async def proxy_middleware(request: Request, call_next):
    proxy = random.choice(proxies)
    request.state.proxy = proxy
    response = await call_next(request)
    return response
