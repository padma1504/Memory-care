export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return res.status(400).json({
        message: details[0]?.message || 'Invalid request input',
        errors: details,
      })
    }
    req.validatedBody = result.data
    next()
  }
}
