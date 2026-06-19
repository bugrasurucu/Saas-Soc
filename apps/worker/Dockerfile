FROM python:3.12-slim

WORKDIR /app

COPY apps/agent/requirements.txt /app/agent/requirements.txt
COPY apps/worker/requirements.txt /app/worker/requirements.txt
RUN pip install --no-cache-dir -r /app/agent/requirements.txt -r /app/worker/requirements.txt

COPY apps/agent /app/agent
COPY apps/worker /app/worker

ENV PYTHONPATH=/app/agent
WORKDIR /app/worker

CMD ["python", "-m", "worker.main"]
