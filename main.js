const http = require("http");
const fs = require("fs");
const { Command } = require("commander");

const program = new Command();

program
  .requiredOption("-h, --host <host>", "Host")
  .requiredOption("-p, --port <port>", "Port")
  .requiredOption("-c, --cache <cache>", "Cache folder");

program.parse(process.argv);
const options = program.opts();

if (!fs.existsSync(options.cache)) {
  fs.mkdirSync(options.cache, { recursive: true });
  console.log("Створено теку кешу:", options.cache);
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Сервер працює 🐱");
});

server.listen(options.port, options.host, () => {
  console.log(`Сервер запущено на http://${options.host}:${options.port}`);
});
