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
  const code = req.url.slice(1);
  const filePath = `${options.cache}/${code}.jpg`;

  if (req.method === "GET") {
    try {
      const data = await fs.readFile(filePath);
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      res.end(data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
    }
  } else if (req.method === "PUT") {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);

    await fs.writeFile(filePath, body);
    res.writeHead(201, { "Content-Type": "text/plain" });
    res.end("Created");
  } else {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("Method not allowed");
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Сервер запущено на http://${options.host}:${options.port}/`);
});
