import { PrismaClient } from "../../generated/prisma";

type GlobalWithPrisma = typeof globalThis & {
  __prismaClient?: PrismaClient;
};

export class PrismaSingleton {
  private static prodClient: PrismaClient | null = null;

  private constructor() {
    // Singleton
  }

  private static createClient(): PrismaClient {
    return new PrismaClient();
  }

  public static get client(): PrismaClient {
    if (process.env.NODE_ENV === "production") {
      if (PrismaSingleton.prodClient) {
        return PrismaSingleton.prodClient;
      }

      PrismaSingleton.prodClient = PrismaSingleton.createClient();
      return PrismaSingleton.prodClient;
    }

    const globalForPrisma = globalThis as GlobalWithPrisma;

    if (!globalForPrisma.__prismaClient) {
      globalForPrisma.__prismaClient = PrismaSingleton.createClient();
    }

    return globalForPrisma.__prismaClient;
  }
}
