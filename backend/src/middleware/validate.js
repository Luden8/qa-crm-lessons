const { HttpError } = require('./errorHandler');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new HttpError(400, 'VALIDATION_ERROR', 'Ошибка валидации', result.error.flatten()));
    }
    req[source] = result.data;
    next();
  };
}

module.exports = { validate };
