/** An error with an HTTP status, safe to show to the learner. */
export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}
