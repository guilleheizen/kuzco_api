/* eslint-disable no-param-reassign */
const axios = require('axios');
const { UrlUtils } = require('../utils');
const log = require('./logger');

axios.interceptors.request.use((config) => {
  logRequest(config);
  return config;
}, (error) => Promise.reject(error));

axios.interceptors.response.use((response) => {
  logResponse(response);
  return response;
}, (error) => Promise.reject(error));

async function get(url = '', config = { params: {}, headers: {} }) {
  return request('get', url, null, config.params, config.headers);
}

async function post(url = '', config = { body: {}, params: {}, headers: {} }) {
  return request('post', url, config.body, config.params, config.headers);
}

async function put(url = '', config = { body: {}, params: {}, headers: {} }) {
  return request('put', url, config.body, config.params, config.headers);
}

async function remove(url = '', config = { body: {}, params: {}, headers: {} }) {
  return request('delete', url, config.body, config.params, config.headers);
}

async function request(method, url = '', body = {}, params = {}, headers = {}) {
  if (url === null || url.trim().length === 0) {
    throw new Error('The url is incorrect: It cannot be empty');
  }

  try {
    const response = await axios.request({
      method,
      url,
      headers,
      data: body,
      params,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      const { status, data } = error.response;
      log.error(`ERROR REQUEST EXTERNAL => ${status} ${method.toUpperCase()} ${url} body:${JSON.stringify(data)}`);
    }
    throw error;
  }
}

function logRequest(config = {}) {
  const { method, url, params, data } = config;
  const path = UrlUtils.joinParams(url, params);
  log.http(`REQUEST EXTERNAL => ${method.toUpperCase()} ${path} body: ${JSON.stringify(data)}`);
}

function logResponse(response) {
  const { config: { method, url, params }, status } = response;
  const path = UrlUtils.joinParams(url, params);
  log.http(`RESPONSE EXTERNAL => ${status} ${method.toUpperCase()} ${path}`);
}

module.exports = { get, post, put, remove };
