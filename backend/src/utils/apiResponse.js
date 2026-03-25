export const sendSuccess = (
  res,
  { status = 200, message = 'Request successful', data = null, meta = null } = {}
) => {
  const payload = { success: true, message, data };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(status).json(payload);
};

export const sendError = (
  res,
  { status = 500, message = 'Internal server error', errors = null } = {}
) => {
  const payload = { success: false, message };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(status).json(payload);
};
