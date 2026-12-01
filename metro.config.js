const http = require('node:http');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const backend = new URL(process.env.EXPO_PUBLIC_API_URL || 'http://44.220.98.52:30001');
const defaultEnhanceMiddleware = config.server?.enhanceMiddleware;

config.server = {
  ...config.server,
  enhanceMiddleware: (middleware, server) => {
    const enhancedMiddleware = defaultEnhanceMiddleware
      ? defaultEnhanceMiddleware(middleware, server)
      : middleware;

    return (request, response, next) => {
      response.setHeader('Access-Control-Allow-Origin', '*');
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', '*');

      if (request.method === 'OPTIONS') {
        response.writeHead(200);
        response.end();
        return;
      }

      if (!request.url?.startsWith('/api/')) {
        return enhancedMiddleware(request, response, next);
      }

      const proxyRequest = http.request(
        {
          hostname: backend.hostname,
          port: backend.port || 80,
          path: request.url,
          method: request.method,
          headers: {
            ...request.headers,
            host: backend.host,
          },
        },
        (proxyResponse) => {
          response.writeHead(proxyResponse.statusCode || 502, proxyResponse.headers);
          proxyResponse.pipe(response);
        },
      );

      proxyRequest.on('error', () => {
        if (!response.headersSent) {
          response.writeHead(502, { 'Content-Type': 'application/json' });
        }
        response.end(
          JSON.stringify({
            message: 'No se pudo conectar el proxy de Expo con el backend en el puerto 8081.',
          }),
        );
      });

      request.pipe(proxyRequest);
    };
  },
};

module.exports = config;
