import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getCommunityPrompts, getCommunityPromptById, createCommunityPrompt, getPromptComments, createComment, togglePromptLike, isPromptLikedByUser } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  prompts: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
      .query(async ({ input }) => {
        return await getCommunityPrompts(input.limit, input.offset);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        content: z.string().min(1),
        category: z.string().min(1).max(100),
      }))
      .mutation(async ({ input, ctx }) => {
        return await createCommunityPrompt(
          ctx.user.id,
          input.title,
          input.content,
          input.category
        );
      }),

    toggleLike: protectedProcedure
      .input(z.object({ promptId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return await togglePromptLike(ctx.user.id, input.promptId);
      }),
  }),

  comments: router({
    getByPrompt: publicProcedure
      .input(z.object({ promptId: z.number() }))
      .query(async ({ input }) => {
        return await getPromptComments(input.promptId);
      }),

    create: protectedProcedure
      .input(z.object({
        promptId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return await createComment(input.promptId, ctx.user.id, input.content);
      }),
  }),

  subscription: router({
    getStatus: protectedProcedure
      .query(async ({ ctx }) => {
        const { getOrCreateSubscription, isSubscriptionActive } = await import('./db');
        const subscription = await getOrCreateSubscription(ctx.user.id);
        const isActive = await isSubscriptionActive(ctx.user.id);
        return { subscription, isActive };
      }),

    initiateFawryPayment: protectedProcedure
      .input(z.object({
        paymentMethod: z.enum(['VODAFONE_CASH', 'CARD']),
        phone: z.string().min(10),
        returnUrl: z.string().url(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { createFawryCharge } = await import('./fawry');
        const { getOrCreateSubscription, createInvoice } = await import('./db');

        const subscription = await getOrCreateSubscription(ctx.user.id);
        const amount = 1000;

        try {
          const fawryResponse = await createFawryCharge(
            ctx.user.id,
            amount,
            'Pro Joker Premium Subscription - 10 EGP/month',
            input.paymentMethod,
            ctx.user.email || '',
            input.phone,
            input.returnUrl
          );

          await createInvoice(
            ctx.user.id,
            subscription.id,
            amount,
            fawryResponse.reference
          );

          return {
            success: true,
            reference: fawryResponse.reference,
            message: fawryResponse.message,
          };
        } catch (error) {
          console.error('Payment initiation failed:', error);
          throw new Error('Failed to initiate payment');
        }
      }),

    verifyPayment: protectedProcedure
      .input(z.object({
        reference: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { verifyFawryPayment } = await import('./fawry');
        const { updateSubscriptionStatus, updateInvoiceStatus } = await import('./db');

        try {
          const paymentStatus = await verifyFawryPayment(input.reference);

          if (paymentStatus.orderStatus === 'PAID') {
            await updateSubscriptionStatus(
              ctx.user.id,
              'active',
              input.reference,
              paymentStatus.authNumber
            );

            await updateInvoiceStatus(input.reference, 'paid');

            return {
              success: true,
              status: 'PAID',
              message: 'Payment successful! Your subscription is now active.',
            };
          }

          return {
            success: false,
            status: paymentStatus.orderStatus,
            message: paymentStatus.message,
          };
        } catch (error) {
          console.error('Payment verification failed:', error);
          throw new Error('Failed to verify payment');
        }
      }),
  }),

  invoices: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserInvoices } = await import('./db');
        return await getUserInvoices(ctx.user.id);
      }),
  }),

  payment: router({
    createCheckout: protectedProcedure
      .input(z.object({
        userId: z.number(),
        amount: z.number(),
        currency: z.string(),
        paymentMethod: z.enum(['card', 'vodafone']),
      }))
      .mutation(async ({ input, ctx }) => {
        const { createFawryCharge } = await import('./fawry');
        const { getOrCreateSubscription, createInvoice } = await import('./db');

        try {
          const subscription = await getOrCreateSubscription(input.userId);
          const amount = Math.round(input.amount * 100);

          const fawryResponse = await createFawryCharge(
            input.userId,
            amount,
            'Pro Joker Premium Subscription',
            input.paymentMethod === 'vodafone' ? 'VODAFONE_CASH' : 'CARD',
            ctx.user.email || '',
            ctx.user.name || '',
            `${process.env.VITE_FRONTEND_FORGE_API_URL || 'https://localhost:3000'}/payment/success`
          );

          await createInvoice(
            input.userId,
            subscription.id,
            amount,
            fawryResponse.reference
          );

          return {
            success: true,
            reference: fawryResponse.reference,
            message: fawryResponse.message,
          };
        } catch (error) {
          console.error('Payment creation failed:', error);
          throw new Error('Failed to create checkout');
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
