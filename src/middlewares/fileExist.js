const fileExist = (field) => (request, response, next) => {
  if (!request.file) {
    return response.status(400).send({ msg: 'FILE NOT FOUND', param: field, location: 'file' });
  }

  return next();
};

module.exports = fileExist;
