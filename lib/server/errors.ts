/** An error with an HTTP status, safe to show to the learner (see errorResponse in ./http). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}
