/**
 * Import the OpenTelemetry instrumentation setup first, before any other modules.
 * This ensures all subsequent imports are automatically instrumented for
 * distributed tracing, metrics, and logging in the Aspire dashboard.
 */
import "./instrumentation.ts";
import express from "express";
import { existsSync } from "fs";
import { join } from "path";

const app = express();
const port = process.env.PORT || 5000;

/** Returns a random 5-day weather forecast as JSON. */
app.get("/api/weatherforecast", (_req, res) => {
  const summaries = ["Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"];
  const forecasts = Array.from({ length: 5 }, (_, i) => {
    const temperatureC = Math.floor(Math.random() * 75) - 20;
    return {
      date: new Date(Date.now() + (i + 1) * 86400000).toISOString(),
      temperatureC,
      temperatureF: 32 + Math.trunc(temperatureC / 0.5556),
      summary: summaries[Math.floor(Math.random() * summaries.length)],
    };
  });
  res.json(forecasts);
});

app.get("/health", (_req, res) => {
  res.send("Healthy");
});

/** HTML page showing all available endpoints */
app.get("/api", (_req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>API Endpoints</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 40px 20px; }
        .container { max-width: 900px; margin: 0 auto; }
        h1 { color: white; margin-bottom: 10px; font-size: 2.5em; }
        .subtitle { color: rgba(255,255,255,0.9); margin-bottom: 30px; font-size: 1.1em; }
        .endpoint { background: white; margin-bottom: 20px; border-radius: 8px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.2); transition: transform 0.3s ease; }
        .endpoint:hover { transform: translateY(-5px); }
        .endpoint-header { display: flex; align-items: center; padding: 20px; background: #f8f9fa; border-bottom: 2px solid #e9ecef; }
        .method { font-weight: bold; padding: 8px 15px; border-radius: 4px; margin-right: 15px; min-width: 60px; text-align: center; color: white; font-size: 0.9em; }
        .method.get { background: #28a745; }
        .method.post { background: #007bff; }
        .method.put { background: #ffc107; }
        .method.delete { background: #dc3545; }
        .path { font-family: 'Courier New', monospace; font-size: 1.1em; font-weight: 600; color: #333; flex: 1; }
        .endpoint-body { padding: 20px; }
        .description { color: #666; margin-bottom: 15px; font-size: 0.95em; }
        .example { background: #f8f9fa; padding: 15px; border-radius: 4px; margin-top: 10px; }
        .example-title { font-weight: bold; color: #333; margin-bottom: 8px; font-size: 0.9em; }
        .example-content { font-family: 'Courier New', monospace; font-size: 0.85em; color: #555; background: white; padding: 10px; border-radius: 3px; overflow-x: auto; }
        .footer { text-align: center; color: rgba(255,255,255,0.8); margin-top: 40px; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🚀 API Endpoints</h1>
        <p class="subtitle">Available endpoints for this API service</p>
        
        <div class="endpoint">
          <div class="endpoint-header">
            <span class="method get">GET</span>
            <span class="path">/api</span>
          </div>
          <div class="endpoint-body">
            <p class="description">Shows this API documentation page</p>
            <div class="example">
              <div class="example-title">Response:</div>
              <div class="example-content">This HTML page</div>
            </div>
          </div>
        </div>

        <div class="endpoint">
          <div class="endpoint-header">
            <span class="method get">GET</span>
            <span class="path">/api/weatherforecast</span>
          </div>
          <div class="endpoint-body">
            <p class="description">Returns a random 5-day weather forecast</p>
            <div class="example">
              <div class="example-title">Response Example:</div>
              <div class="example-content">[
  {
    "date": "2026-04-03T00:00:00.000Z",
    "temperatureC": 15,
    "temperatureF": 59,
    "summary": "Mild"
  },
  ...
]</div>
            </div>
          </div>
        </div>

        <div class="endpoint">
          <div class="endpoint-header">
            <span class="method get">GET</span>
            <span class="path">/health</span>
          </div>
          <div class="endpoint-body">
            <p class="description">Health check endpoint - returns server status</p>
            <div class="example">
              <div class="example-title">Response:</div>
              <div class="example-content">Healthy</div>
            </div>
          </div>
        </div>

        <div class="footer">
          <p>✅ Server is running on port ${port}</p>
        </div>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});
// Serve static files from the "static" directory if it exists (used in publish/deploy mode
// when the frontend's build output is bundled into this container via publishWithContainerFiles)
const staticDir = join(import.meta.dirname, "..", "static");
if (existsSync(staticDir)) {
  app.use(express.static(staticDir));
}

app.listen(port, () => {
  console.log(`API server listening on port ${port}`);
});
