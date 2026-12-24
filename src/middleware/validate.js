export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      return next(Object.assign(new Error(result.error.issues[0]?.message ?? 'Invalid input'), { status: 400 }))
    }
    req[source] = result.data
    next()
  }
}
