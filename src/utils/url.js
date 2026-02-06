function joinParams(url = '', params = {}) {
  if (Object.keys(params).length === 0) return url;

  const formattedParams = new URLSearchParams(params);
  return `${url}?${formattedParams.toString()}`;
}

module.exports = {
  joinParams,
};
