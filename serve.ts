const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 4173,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = Bun.file(`dist${pathname === "/" ? "/index.html" : pathname}`);
    return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});

console.info(`Serving dist/ at ${server.url}`);

export {};
