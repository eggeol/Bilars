import ApiError from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';

const errorMiddleware = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    return sendError(res, {
      status: err.statusCode,
      message: err.message,
      errors: err.details
    });
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, {
      status: 401,
      message: 'Session expired. Please log in again.'
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, {
      status: 409,
      message: 'A record with the same unique value already exists.'
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return sendError(res, {
      status: 400,
      message: 'Related resource was not found.'
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  return sendError(res, {
    status: 500,
    message: 'Internal server error'
  });
};

export default errorMiddleware;
