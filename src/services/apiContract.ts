import type {
  Comic,
  CreatorApplication,
  PlatformConfig,
  Purchase,
  Report,
  Subscription,
  Transaction,
  User,
} from '../types/database';

/**
 * Backend Integration Interfaces for PostgreSQL + Secure Node/Express API + Private Object Storage.
 *
 * When transitioning from local prototype mode to production:
 * 1. Implement these endpoints on your Express/Fastify/Next API server backed by PostgreSQL.
 * 2. Use HttpOnly; Secure; SameSite=Lax/None session cookies or short-lived JWTs verified server-side.
 * 3. Store uploaded PDFs in a private S3 / Cloudflare R2 / GCS bucket with NO public read ACL.
 * 4. Serve paid/VIP PDFs exclusively via short-lived signed URLs after verifying Purchase or Subscription rows in PostgreSQL.
 */
export interface ComicVerseBackendAPI {
  auth: {
    register(username: string, passwordPlain: string): Promise<{ user: Omit<User, 'passwordDigest'> }>;
    login(username: string, passwordPlain: string): Promise<{ user: Omit<User, 'passwordDigest'> }>;
    logout(): Promise<void>;
    me(): Promise<{ user: Omit<User, 'passwordDigest'> | null }>;
  };

  comics: {
    list(filters?: { category?: string; search?: string; accessType?: string }): Promise<Comic[]>;
    getById(comicId: string): Promise<Comic>;
    requestSignedUploadUrls(params: {
      pdfFileName: string;
      pdfMimeType: string;
      coverFileName?: string;
    }): Promise<{ pdfUploadUrl: string; pdfStorageKey: string; coverUploadUrl?: string }>;
    publish(payload: Partial<Comic>): Promise<Comic>;
    requestSignedReaderUrl(comicId: string): Promise<{ signedPdfUrl: string; expiresAt: string }>;
  };

  payments: {
    createHostedCheckout(params: {
      itemType: Transaction['itemType'];
      itemId: string;
      idempotencyKey: string;
    }): Promise<{ checkoutUrl: string; sessionId: string }>;
    listMyTransactions(): Promise<Transaction[]>;
    listMyPurchases(): Promise<Purchase[]>;
    listMySubscriptions(): Promise<Subscription[]>;
  };

  admin: {
    verifyAdminSession(): Promise<{ authorized: boolean }>;
    getPlatformMetrics(): Promise<{
      totalUsers: number;
      totalComics: number;
      totalCreators: number;
      totalSalesCents: number;
      platformRevenueCents: number;
      vipCount: number;
      proCount: number;
    }>;
    updatePlatformConfig(patch: Partial<PlatformConfig>): Promise<PlatformConfig>;
    moderateComic(comicId: string, action: 'REMOVE' | 'RESTORE'): Promise<void>;
    suspendUser(userId: string, suspend: boolean, reason?: string): Promise<void>;
    reviewCreatorApplication(appId: string, decision: 'APPROVED' | 'REJECTED'): Promise<CreatorApplication>;
    resolveReport(reportId: string, action: 'RESOLVED_REMOVED' | 'DISMISSED'): Promise<Report>;
    processRefund(transactionId: string, reason: string): Promise<Transaction>;
  };
}

export const API_ENDPOINTS = {
  AUTH_REGISTER: '/api/auth/register',
  AUTH_LOGIN: '/api/auth/login',
  AUTH_LOGOUT: '/api/auth/logout',
  AUTH_ME: '/api/auth/me',
  COMICS_LIST: '/api/comics',
  COMICS_UPLOAD_URL: '/api/storage/signed-upload',
  READER_SIGNED_PDF: '/api/reader/signed-url',
  PAYMENTS_CHECKOUT: '/api/payments/create-checkout-session',
  PAYMENTS_WEBHOOK: '/api/payments/webhook',
  ADMIN_METRICS: '/api/admin/metrics',
  ADMIN_CONFIG: '/api/admin/config',
  ADMIN_REFUND: '/api/admin/refunds',
} as const;
