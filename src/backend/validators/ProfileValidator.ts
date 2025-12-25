import { Validator } from "./Validator";

export type ProfileUpdateInput = {
  email?: string;
  name?: string | null;
};

export class ProfileValidator extends Validator {
  public constructor() {
    super();
  }

  public validateUpdate(data: unknown): ProfileUpdateInput {
    const record = this.requireRecord(data, "data");

    const result: ProfileUpdateInput = {};

    if (record.email !== undefined) {
      const email = this.requireString(record.email, "email");
      this.validateEmail(email);
      result.email = email;
    }

    if (record.name !== undefined) {
      if (record.name === null) {
        result.name = null;
      } else {
        const name = this.requireString(record.name, "name");
        result.name = name;
      }
    }

    return result;
  }
}
