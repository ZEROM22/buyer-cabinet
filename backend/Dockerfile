# Build from the repository root: docker build -f backend/Dockerfile .
FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app app
# The same data files as the page, at the same relative paths.
COPY src/data/order.json /srv/src/data/order.json
COPY public/invoice-demo.pdf /srv/public/invoice-demo.pdf
USER nobody
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
