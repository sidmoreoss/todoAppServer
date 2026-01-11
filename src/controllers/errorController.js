const globalErrorHandler = (error, req, res, next) => {
  res.status(error.statusCode || 500).json({
    status: error.status || "fail",
    message: error.message,
  });
};

const asyncErrorHandler = (func) => {
  return (req, res, next) => {
    func(req, res, next).catch((err) => next(err));
  };
};

module.exports = globalErrorHandler;
module.exports.asyncErrorHandler = asyncErrorHandler;
