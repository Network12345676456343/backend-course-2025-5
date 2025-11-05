import http from "http";
import fs from "fs/promises";
import { Command } from "commander";

const program = new Command();
program
  .requiredOption("-h, --host <host>", "Server host")
  .requiredOption("-p, --port <port>", "Server port")
  .requiredOption("-c, --cache <cacheDir>", "Cache directory");

program.parse(process.argv);
const options = program.opts();

await fs.mkdir(options.cache, { recursive: true });

const server = http.createServer(async (req, res) => {
  if (req.method === "GET") {
    const code = req.url.slice(1);
    if (!code) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      return res.end("Bad request: no code provided");
    }

    const filePath = `${options.cache}/${code}.jpg`;

    try {
      const data = await fs.readFile(filePath);
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      res.end(data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
    }
  } else {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("Method not allowed");
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Сервер запущено на http://${options.host}:${options.port}/`);
});
