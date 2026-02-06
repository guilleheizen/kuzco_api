const validateImage = (field) => (error, request, response, next) => {
  if (error.message === 'LIMIT_FILE_SIZE') {
    return response.status(400).send({ msg: 'LIMIT FILE SIZE [5MB]', param: field, location: 'file' });
  }

  if (error.message === 'INVALID_TYPE') {
    return response.status(400).send({ msg: 'INVALID TYPE. EXPETED [JPG, PNG, GIF]', param: field, location: 'file' });
  }

  if (!request.file) {
    return response.status(400).send({ msg: 'FILE NOT FOUND', param: field, location: 'file' });
  }

  return next();
};

module.exports = validateImage;
