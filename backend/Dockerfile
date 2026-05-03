FROM python:3.11-slim

EXPOSE 4000

WORKDIR /app

COPY requirements.txt ./
RUN pip install -r requirements.txt

COPY . .
