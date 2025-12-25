import type { Prisma, User } from "../../../generated/prisma";

import { NotFoundError } from "../errors/NotFoundError";
import { ValidationError } from "../errors/ValidationError";
import { UserRepository } from "../repositories/UserRepository";
import { ProfileValidator, type ProfileUpdateInput } from "../validators/ProfileValidator";

export class ProfileService {
  private readonly userRepository: UserRepository;
  private readonly profileValidator: ProfileValidator;

  public constructor(params?: { userRepository?: UserRepository; profileValidator?: ProfileValidator }) {
    this.userRepository = params?.userRepository ?? new UserRepository();
    this.profileValidator = params?.profileValidator ?? new ProfileValidator();
  }

  public async getProfile(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  public async updateProfile(userId: string, data: unknown): Promise<User> {
    const input = this.profileValidator.validateUpdate(data);

    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new NotFoundError("User not found");
    }

    if (input.email && input.email !== existing.email) {
      const byEmail = await this.userRepository.findByEmail(input.email);
      if (byEmail && byEmail.id !== userId) {
        throw new ValidationError("Email already in use");
      }
    }

    const updateData: Prisma.UserUpdateInput = {
      ...(input.email !== undefined ? { email: input.email } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
    };

    return this.userRepository.updateUser(userId, updateData);
  }
}
