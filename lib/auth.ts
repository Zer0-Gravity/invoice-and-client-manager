import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins/anonymous";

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
      isAnonymous: { type: "boolean", required: false, default: false}
    },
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
    }),
  ],
});
