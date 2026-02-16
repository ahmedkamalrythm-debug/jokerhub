import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, communityPrompts, comments, likes, subscriptions, invoices } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// Community Prompts queries
export async function getCommunityPrompts(limit: number = 20, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(communityPrompts)
    .orderBy(desc(communityPrompts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getCommunityPromptById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(communityPrompts)
    .where(eq(communityPrompts.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createCommunityPrompt(
  userId: number,
  title: string,
  content: string,
  category: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(communityPrompts).values({
    userId,
    title,
    content,
    category,
  });

  return result;
}

// Comments queries
export async function getPromptComments(promptId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(comments)
    .where(eq(comments.promptId, promptId))
    .orderBy(desc(comments.createdAt));
}

export async function createComment(promptId: number, userId: number, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(comments).values({
    promptId,
    userId,
    content,
  });
}

// Likes queries
export async function togglePromptLike(userId: number, promptId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.promptId, promptId)))
    .limit(1);

  if (existing.length > 0) {
    // Unlike
    await db.delete(likes).where(eq(likes.id, existing[0].id));
    // Decrease like count
    const prompt = await getCommunityPromptById(promptId);
    if (prompt) {
      await db
        .update(communityPrompts)
        .set({ likes: Math.max(0, prompt.likes - 1) })
        .where(eq(communityPrompts.id, promptId));
    }
    return false;
  } else {
    // Like
    await db.insert(likes).values({
      userId,
      promptId,
    });
    // Increase like count
    const prompt = await getCommunityPromptById(promptId);
    if (prompt) {
      await db
        .update(communityPrompts)
        .set({ likes: prompt.likes + 1 })
        .where(eq(communityPrompts.id, promptId));
    }
    return true;
  }
}

export async function isPromptLikedByUser(userId: number, promptId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.promptId, promptId)))
    .limit(1);

  return result.length > 0;
}

// Subscriptions queries
export async function getOrCreateSubscription(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // Create trial subscription
  const trialEndDate = new Date();
  trialEndDate.setDate(trialEndDate.getDate() + 7); // 7 days trial

  const result = await db.insert(subscriptions).values({
    userId,
    status: 'trial',
    trialEndDate,
  });

  return await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1)
    .then(rows => rows[0]);
}

export async function updateSubscriptionStatus(
  userId: number,
  status: 'active' | 'canceled' | 'expired' | 'trial',
  fawryOrderId?: string,
  fawryReferenceNumber?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  
  if (status === 'active') {
    const now = new Date();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1); // 1 month subscription
    updateData.subscriptionStartDate = now;
    updateData.subscriptionEndDate = endDate;
  }

  if (fawryOrderId) updateData.fawryOrderId = fawryOrderId;
  if (fawryReferenceNumber) updateData.fawryReferenceNumber = fawryReferenceNumber;

  return await db
    .update(subscriptions)
    .set(updateData)
    .where(eq(subscriptions.userId, userId));
}

export async function isSubscriptionActive(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const sub = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (sub.length === 0) return false;

  const subscription = sub[0];
  const now = new Date();

  // Check if trial is still active
  if (subscription.status === 'trial' && subscription.trialEndDate > now) {
    return true;
  }

  // Check if subscription is active
  if (subscription.status === 'active' && subscription.subscriptionEndDate && subscription.subscriptionEndDate > now) {
    return true;
  }

  return false;
}

// Invoices queries
export async function createInvoice(
  userId: number,
  subscriptionId: number,
  amount: number,
  fawryOrderId: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const invoiceNumber = `INV-${userId}-${Date.now()}`;
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days

  return await db.insert(invoices).values({
    userId,
    subscriptionId,
    amount,
    currency: 'EGP',
    status: 'pending',
    fawryOrderId,
    invoiceNumber,
    dueDate,
  });
}

export async function updateInvoiceStatus(
  fawryOrderId: string,
  status: 'pending' | 'paid' | 'failed' | 'canceled'
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (status === 'paid') {
    updateData.paidDate = new Date();
  }

  return await db
    .update(invoices)
    .set(updateData)
    .where(eq(invoices.fawryOrderId, fawryOrderId));
}

export async function getUserInvoices(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.createdAt));
}
