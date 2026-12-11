// Serves the repository folder, for the examples and the browser tests.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "../..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

export function serve(port = 0) {
    const server = createServer((request, response) => {
        let file = join(root, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
        if (!file.startsWith(root)) return response.writeHead(403).end();
        try {
            if (statSync(file).isDirectory()) file = join(file, "index.html");
            statSync(file);
        } catch {
            return response.writeHead(404).end();
        }
        response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
        createReadStream(file).pipe(response);
    });
    return new Promise((done) => server.listen(port, () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const server = await serve(Number(process.env.PORT) || 3000);
    console.log(`http://localhost:${server.address().port}/examples/`);
}
