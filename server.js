const http = require("http");
const fs = require("fs");
const path = require("path");
const { runOperator } = require("./lib/shopOperator");

const publicDir = path.join(__dirname, "public");
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function serveFile(response, filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extension] || "application/octet-stream";

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(response, 404, { error: "Not found" });
      return;
    }

    response.writeHead(200, { "Content-Type": contentType });
    response.end(content);
  });
}

function resolvePublicPath(urlPath) {
  const normalizedPath = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.normalize(path.join(publicDir, normalizedPath));

  if (!filePath.startsWith(publicDir)) {
    return null;
  }

  return filePath;
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url, "http://localhost");

  if (requestUrl.pathname === "/api/operator") {
    const hourParam = Number(requestUrl.searchParams.get("hour"));
    const currentHour = Number.isInteger(hourParam) && hourParam >= 0 && hourParam <= 23 ? hourParam : 8;

    sendJson(response, 200, runOperator(currentHour));
    return;
  }

  const filePath = resolvePublicPath(requestUrl.pathname);
  if (!filePath) {
    sendJson(response, 400, { error: "Invalid path" });
    return;
  }

  serveFile(response, filePath);
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`AI Coffee Shop dashboard running at http://localhost:${port}`);
});
