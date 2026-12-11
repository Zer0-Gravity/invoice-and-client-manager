import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins/anonymous";
import { seedDatabase } from "./seeds";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  user: {
    additionalFields: {
      firstName: { type: "string", required: false },
      lastName: { type: "string", required: false },
      defaultCurrency: { type: "string", required: false },
      businessName: { type: "string", required: false },
      isAnonymous: { type: "boolean", required: false, default: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await seedDatabase(user.id)
        }
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  plugins: [
    nextCookies(),
    anonymous({
      generateRandomEmail: () => {
        const id = crypto.randomUUID();
        return `guest-${id}@mercurio.mail`;
      },
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const from = anonymousUser.user.id;
        const to = newUser.user.id;

        //Transfer the user data from the anonymous user
        await prisma.$transaction(async (tx) => {
          await tx.invoice.deleteMany({ where: { userId: to } });
          await tx.client.deleteMany({ where: { userId: to } });

          await tx.client.updateMany({
            where: { userId: from },
            data: { userId: to },
          });
          await tx.invoice.updateMany({
            where: { userId: from },
            data: { userId: to },
          });
        });
      },
    }),
  ],
});
