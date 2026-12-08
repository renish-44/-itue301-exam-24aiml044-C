/**
 * Global request logging middleware.
 * Captures the request start timestamp and attaches a listener to the response's
 * 'finish' event so the HTTP method, path, final status code, and response duration
 * in milliseconds are logged once the response has been sent.
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    const pathOnly = req.originalUrl.split('?')[0];
    console.log(`[${req.method}] [${pathOnly}] [${res.statusCode}] [${durationMs} ms]`);
  });

  next();
}

module.exports = requestLogger;
