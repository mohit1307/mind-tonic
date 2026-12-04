const { AsyncLocalStorage } = require('async_hooks');

const requestContext = new AsyncLocalStorage();

function runWithRequestContext(contextData, fn) {
  return requestContext.run(contextData, fn);
}

function getRequestContext() {
  return requestContext.getStore() || null;
}

module.exports = {
  runWithRequestContext,
  getRequestContext,
};
