import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const DATABASE_CONNECT_ATTEMPTS = 3;
const DATABASE_CONNECT_DELAY_MS = 2_000;

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error('Missing required environment variable: DATABASE_URL');
    }

    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    for (let attempt = 1; attempt <= DATABASE_CONNECT_ATTEMPTS; attempt += 1) {
      try {
        await this.$connect();
        this.logger.log('Connected to PostgreSQL using the Prisma pg driver adapter.');
        return;
      } catch (error) {
        this.logger.error(
          `Database connection attempt ${attempt}/${DATABASE_CONNECT_ATTEMPTS} failed.`,
          error instanceof Error ? error.stack : String(error),
        );

        if (attempt === DATABASE_CONNECT_ATTEMPTS) {
          throw error;
        }

        await sleep(DATABASE_CONNECT_DELAY_MS * attempt);
      }
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
