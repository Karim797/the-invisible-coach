FROM python:3.12-slim
WORKDIR /app
COPY reader.js review.js lab.js cup.js screen.html ghost.html ghost.js index.html race.html game.js decks.js race.js arena.css LICENSE ./
USER 10001
EXPOSE 8000
CMD python -m http.server ${PORT:-8000}
