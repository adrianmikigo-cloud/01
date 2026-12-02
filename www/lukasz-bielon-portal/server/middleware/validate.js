export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Nieprawidłowe dane formularza.',
      fields: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    });
  }
  req.body = parsed.data;
  next();
};
