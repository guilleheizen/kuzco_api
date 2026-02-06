const compression = require('compression');
const express = require('express');
const cors = require('cors');
const {
  helloRoute,
  remoteRoute,
  discoveryRoute,
  affiliateRoute,
  categoryRoute,
  brandRoute,
  productRoute,
  productGroupRoute,
  bannerRoute,
  fileRoute,
  publicRoute,
} = require('../routes');

const { httpLog } = require('../middlewares');
const log = require('./logger').init(module);

class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 8080;

    this.middleware();
    this.routes();
  }

  middleware() {
    this.app.use(compression());
    this.app.use(httpLog);
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  routes() {
    this.app.use(helloRoute.URL_BASE, helloRoute);
    this.app.use(remoteRoute.URL_BASE, remoteRoute);
    this.app.use(discoveryRoute.URL_BASE, discoveryRoute);
    this.app.use(affiliateRoute.URL_BASE, affiliateRoute);
    this.app.use(categoryRoute.URL_BASE, categoryRoute);
    this.app.use(brandRoute.URL_BASE, brandRoute);
    this.app.use(productRoute.URL_BASE, productRoute);
    this.app.use(productGroupRoute.URL_BASE, productGroupRoute);
    this.app.use(bannerRoute.URL_BASE, bannerRoute);
    this.app.use(fileRoute.URL_BASE, fileRoute);
    this.app.use(publicRoute.URL_BASE, publicRoute);
  }

  listen() {
    this.app.listen(this.port, () => {
      log.info(`🚀 Server running in [ http://localhost:${this.port}/hello ]`);
    });
  }
}

module.exports = Server;
