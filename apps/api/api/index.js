const serverlessHandler = require('../dist/serverless').default;

module.exports = async (req, res) => {
  return serverlessHandler(req, res);
};
