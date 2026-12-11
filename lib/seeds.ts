import prisma from "./prisma";

export async function seedDatabase(userId: string) {
  await prisma.$transaction(async (tx) => {
    const client = await tx.client.create({
      data: {
        userId,
        businessName: "Acme Studio",
        contactName: "Jane Doe",
        email: "jane@acme.test",
        address: "123 Sample Street",
      },
    });

    const now = new Date();
    const due = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days from now

    const user = await tx.user.update({
      where: { id: userId },
      data: { invoiceNextNumber: { increment: 1 } },
      select: { invoiceNextNumber: true },
    });

    const invoiceNumber = user.invoiceNextNumber - 1;

    await tx.invoice.create({
      data: {
        userId,
        clientId: client.id,
        number: invoiceNumber,
        clientName: client.businessName,
        clientEmail: client.email,
        clientAddress: client.address ?? "",
        currency: "USD",
        status: "DRAFT",
        issueDate: now,
        dueDate: due,
        subTotal: 150000,
        tax: 0,
        discount: 0,
        total: 150000,
        items: {
          create: [
            {
              detail: "Website design",
              quantity: 1,
              price: 100000,
              total: 100000,
            },
            {
              detail: "Logo revision",
              quantity: 2,
              price: 25000,
              total: 50000,
            },
          ],
        },
      },
    });
  });
}
