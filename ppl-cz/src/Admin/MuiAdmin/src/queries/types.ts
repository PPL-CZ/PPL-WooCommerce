export type ValidationError = {
  code: string;
  errors: Record<string, string[]>;
};

export class ValidationErrorException extends Error {
  public constructor(public readonly status: number, public readonly data: ValidationError) {
    super();
  }
}

export class UnknownErrorException extends Error {
  public constructor(public readonly status: number) {
    super();
  }
}

export class ResponseErrorException extends Error {
  public constructor(public readonly status: number, message: string, public readonly unlockable = false) {
    super(message);
    Object.setPrototypeOf(this, ResponseErrorException.prototype);
  }
}

/**
 * Chyba z odpovědi serveru (text z WP_REST_Response nebo message z objektu či WP_Error)
 */
export const createResponseError = async (response: Response, fallback: string): Promise<ResponseErrorException> => {
  let message = fallback;
  let unlockable = false;
  try {
    const data = await response.json();
    if (typeof data === "string" && data) message = data;
    else if (typeof data?.message === "string" && data.message) message = data.message;
    unlockable = data?.unlockable === true;
  } catch (e) {}
  return new ResponseErrorException(response.status, message, unlockable);
};
