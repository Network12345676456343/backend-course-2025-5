const http = require("http");
const fs = require("fs").promises;
const { Command } = require("commander");
const superagent = require("superagent");

const program = new Command();
program
  .requiredOption("-h, --host <host>", "Server host")
  .requiredOption("-p, --port <port>", "Server port")
  .requiredOption("-c, --cache <cacheDir>", "Cache directory");
program.parse(process.argv);

const options = program.opts();
fs.mkdir(options.cache, { recursive: true });

const server = http.createServer(async (req, res) => {
  const code = req.url.slice(1); 
  const filePath = `${options.cache}/${code}.jpg`;
  const catUrl = `https://http.cat/${code}.jpg`; 

  try {
    if (req.method === "GET") {
      console.log(req.method)
      try {
        const data = await fs.readFile(filePath);
        res.writeHead(200, { "Content-Type": "image/jpeg" });
        res.end(data);
      } catch {
        try {
          const response = await superagent.get(catUrl);
          const image = response.body;
          await fs.writeFile(filePath, image);
          res.writeHead(200, { "Content-Type": "image/jpeg" });
          res.end(image);
        } catch {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("Not Found on http.cat");
        }
      }
    } 
    else if (req.method === "PUT") {
      console.log(req.method)
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      await fs.writeFile(filePath, Buffer.concat(chunks));
      res.writeHead(201, { "Content-Type": "text/plain" });
      res.end("Created");
    } 
    else if (req.method === "DELETE") {
      console.log(req.method)
      await fs.unlink(filePath);
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("Deleted");
    } 
    else {
      res.writeHead(405, { "Content-Type": "text/plain" });
      res.end("Method not allowed");
    }
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Server error");
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Сервер запущено на http://${options.host}:${options.port}/`);
});
