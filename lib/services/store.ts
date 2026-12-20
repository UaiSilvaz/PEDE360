import { db } from "@/lib/db";
// CLI deployments may have a backgroundUrl column missing from earlier databases.
export async function legacyBackground(id: string) {
  const [row] = await db.$queryRaw<{ url: string | null }[]>`
    SELECT to_jsonb(m)->>'backgroundUrl' AS url FROM "Merchant" AS m WHERE m.id = ${id}
  `;
  return row?.url ?? null;
}

export async function publicStore(slug: string) {
  const store = await db.merchant.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      phone: true,
      address: true,
      deliveryState: true,
      deliveryCityId: true,
      deliveryCity: true,
      logoUrl: true,
      coverUrl: true,
      primaryColor: true,
      appearance: true,
      isOpen: true,
      estimatedTime: true,
      deliveryMinimum: true,
      pickupMinimum: true,
      paymentMethods: true,
      categories: {
        where: { active: true },
        orderBy: { position: "asc" },
        select: { id: true, name: true, imageUrl: true },
      },
      deliveryZones: {
        where: { active: true },
        select: { id: true, name: true, fee: true },
      },
      products: {
        where: {
          active: true,
          OR: [{ categoryId: null }, { category: { active: true } }],
        },
        orderBy: { position: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          imageUrl: true,
          images: { orderBy: { position: "asc" }, select: { url: true } },
          featured: true,
          categoryId: true,
          optionGroups: {
            orderBy: { position: "asc" },
            include: {
              options: {
                where: { active: true },
                orderBy: { position: "asc" },
              },
            },
          },
        },
      },
    },
  });
  if (!store) return null;
  return { ...store, backgroundUrl: await legacyBackground(store.id) };
}
