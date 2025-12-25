import { Validator } from "./Validator";

export type AuthRegisterInput = {
  email: string;
  password: string;
};

export type AuthLoginInput = {
  email: string;
  password: string;
};

export class AuthValidator extends Validator {
  public constructor() {
    super();
  }

  public validateRegister(data: unknown): AuthRegisterInput {
    const record = this.requireRecord(data, "data");

    const email = this.requireString(record.email, "email");
    this.validateEmail(email);

    const passwordRaw = this.requireString(record.password, "password");
    this.validatePasswordMinLength(passwordRaw, 6);

    return { email, password: passwordRaw };
  }

  public validateLogin(data: unknown): AuthLoginInput {
    const record = this.requireRecord(data, "data");

    const email = this.requireString(record.email, "email");
    this.validateEmail(email);

    const passwordRaw = this.requireString(record.password, "password");
    this.validatePasswordMinLength(passwordRaw, 6);

    return { email, password: passwordRaw };
  }
}
