/** Something the person filling in the form can fix; its message is shown to them. */
export class InputError extends Error {
  constructor(
    message: string,
    readonly status = 400
  ) {
    super(message);
  }
}
