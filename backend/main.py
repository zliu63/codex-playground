import logging
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = BASE_DIR / 'public'
LOG_DIR = BASE_DIR / 'logs'
LOG_FILE = LOG_DIR / 'messages.log'

LOG_DIR.mkdir(parents=True, exist_ok=True)

logger = logging.getLogger('message_logger')
logger.setLevel(logging.INFO)
if not logger.handlers:
  file_handler = logging.FileHandler(LOG_FILE, encoding='utf-8')
  formatter = logging.Formatter('%(asctime)s - %(message)s')
  file_handler.setFormatter(formatter)
  logger.addHandler(file_handler)

app = FastAPI()

class MessagePayload(BaseModel):
  message: str

@app.get('/health')
async def health_check():
  return {'status': 'ok'}

@app.post('/api/messages')
async def receive_message(payload: MessagePayload):
  message = payload.message.strip()
  if not message:
    raise HTTPException(status_code=400, detail='Message is required.')

  logger.info(message)
  print(f'[message] {message}')

  return {'status': 'logged'}

app.mount('/', StaticFiles(directory=PUBLIC_DIR, html=True), name='frontend')

if __name__ == '__main__':
  import uvicorn

  port = int(os.environ.get('PORT', '3000'))
  uvicorn.run('backend.main:app', host='0.0.0.0', port=port)
