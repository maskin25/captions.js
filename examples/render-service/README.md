# Render service: captions over HTTP

Run captions.js as a service with Docker, and call it from any language.
[docker-compose.yml](docker-compose.yml) starts the render service and a small
file server for the sample clip. [client.mjs](client.mjs) sends `POST /render`
and saves the MP4 it gets back.

```bash
cd examples/render-service
docker compose up -d
node client.mjs            # → sample.captions.mp4
docker compose down
```

The same request with curl:

```bash
curl -X POST http://localhost:4000/render \
  -H "Content-Type: application/json" \
  -d '{"video": "http://media/sample.mp4", "captions": [{"word": "Hello", "start": 0.1, "end": 0.6}], "preset": "Karaoke"}' \
  -o hello.mp4
```

- **The video goes by URL.** The service downloads it, so give it something it
  can reach: a presigned S3 URL, your CDN, or, as here, another container. It
  fetches any URL it is given, so don't expose it to untrusted callers on a
  network with internal services.
- **The answer is the video.** The request stays open while it renders, so set
  a client timeout that fits your longest video.
- **Busy?** Past `MAX_CONCURRENT_RENDERS` the service answers `503` with
  `Retry-After`. The client waits and retries.
- Every field of the request, and the error codes, are in the
  [server README](../../packages/server/README.md#http-service).

`pnpm --filter example-render-service test` runs the client against the
service from this repository (the code the image is built from), so it needs no
Docker.
