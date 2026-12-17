FROM node:22-alpine

WORKDIR /app
COPY . .

RUN mkdir -p /app/data && chown -R 1000:1000 /app

USER 1000
ENV PORT=7860
EXPOSE 7860

CMD ["node", "server.mjs"]
