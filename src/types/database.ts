export type MembershipTier = 'FREE' | 'VIP' | 'PRO';
export type UserRole = 'READER' | 'CREATOR' | 'ADMIN';
export type ComicAccessType = 'FREE' | 'PAID' | 'VIP' | 'PRO';
export type ComicCategory =
  | 'Superhero'
  | 'Action'
  | 'Adventure'
  | 'Sci-fi'
  | 'Fantasy'
  | 'Horror'
  | 'Mystery'
  | 'Comedy'
  | 'Romance';

export type ProfileTheme = 'obsidian' | 'royal-violet' | 'gilded-gold' | 'crimson-ink';

// 1. Users Table (PostgreSQL: users)
export interface User {
  id: string;
  username: string;
  /**
   * PROTOTYPE ONLY: Simulated local salted digest.
   * PRODUCTION: Never expose password hashes to the client; use server-side Argon2id/bcrypt.
   */
  passwordDigest: string;
  role: UserRole;
  membershipTier: MembershipTier;
  membershipExpiresAt: string | null;
  avatarUrl: string | null;
  bio: string;
  profileTheme: ProfileTheme;
  isSuspended: boolean;
  suspensionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// 2. Creators Table (PostgreSQL: creators)
export interface Creator {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  bannerAccent: string;
  verifiedStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  followerCount: number;
  totalSalesCount: number;
  totalEarningsCents: number;
  isProCreator: boolean;
  createdAt: string;
}

export interface CreatorApplication {
  id: string;
  userId: string;
  username: string;
  portfolioSummary: string;
  sampleTitle: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string;
}

// 3. Comics Table (PostgreSQL: comics)
export interface Comic {
  id: string;
  creatorId: string;
  creatorUsername: string;
  creatorDisplayName: string;
  title: string;
  description: string;
  category: ComicCategory;
  accessType: ComicAccessType;
  /** Price in integer cents (e.g. 999 = $9.99). 0 for FREE/VIP/PRO included titles. */
  priceCents: number;
  coverUrl: string | null;
  svgCoverKey?: string;
  /** Private storage object key in production (S3/R2 signed URL required) or local IndexedDB key */
  pdfStorageKey: string;
  hasUploadedPdf: boolean;
  pageCount: number;
  ratingAvg: number;
  ratingCount: number;
  salesCount: number;
  viewsCount: number;
  likesCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  status: 'PUBLISHED' | 'REMOVED' | 'UNDER_REVIEW';
  earlyAccessUntil?: string | null;
  createdAt: string;
  updatedAt: string;
}

// 4. ComicPages Table (PostgreSQL: comic_pages)
export interface ComicPage {
  id: string;
  comicId: string;
  pageNumber: number;
  panelTitle: string;
  sceneCaption: string;
  dialogue: { speaker: string; line: string }[];
  palette: [string, string, string];
  illustrationMode: 'cyber' | 'fantasy' | 'gothic' | 'hero' | 'clockwork' | 'noir';
}

// 5. Purchases Table (PostgreSQL: purchases)
export interface Purchase {
  id: string;
  userId: string;
  comicId: string;
  transactionId: string;
  pricePaidCents: number;
  creatorEarningsCents: number;
  platformFeeCents: number;
  status: 'SANDBOX_DEMO' | 'COMPLETED' | 'REFUNDED' | 'DISPUTED';
  purchasedAt: string;
}

// 6. Subscriptions Table (PostgreSQL: subscriptions)
export interface Subscription {
  id: string;
  userId: string;
  tier: 'VIP' | 'PRO';
  priceCents: number;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'SANDBOX_DEMO';
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  transactionId: string;
}

// 7. Reviews Table (PostgreSQL: reviews)
export interface Review {
  id: string;
  comicId: string;
  userId: string;
  username: string;
  rating: number; // 1 to 5
  title: string;
  body: string;
  createdAt: string;
}

// 8. Comments Table (PostgreSQL: comments)
export interface Comment {
  id: string;
  comicId: string;
  userId: string;
  username: string;
  userTier: MembershipTier;
  body: string;
  createdAt: string;
}

// 9. Followers Table (PostgreSQL: followers)
export interface Follower {
  id: string;
  followerUserId: string;
  creatorId: string;
  createdAt: string;
}

// 10. Bookmarks Table (PostgreSQL: bookmarks)
export interface Bookmark {
  id: string;
  userId: string;
  comicId: string;
  pageNumber: number;
  note?: string;
  createdAt: string;
}

// 11. Notifications Table (PostgreSQL: notifications)
export interface Notification {
  id: string;
  userId: string;
  type: 'NEW_UPLOAD' | 'NEW_FOLLOWER' | 'PURCHASE' | 'VIP_UPDATE' | 'SYSTEM';
  title: string;
  message: string;
  linkRoute?: string;
  isRead: boolean;
  createdAt: string;
}

// 12. Transactions Table (PostgreSQL: transactions)
export interface Transaction {
  id: string;
  idempotencyKey: string;
  userId: string;
  username: string;
  itemType: 'COMIC' | 'VIP_SUBSCRIPTION' | 'PRO_SUBSCRIPTION';
  itemId: string;
  itemTitle: string;
  creatorId?: string;
  creatorUsername?: string;
  grossAmountCents: number;
  creatorShareCents: number;
  platformShareCents: number;
  provider: 'STRIPE_HOSTED_REQUIRED' | 'SANDBOX_PROTOTYPE';
  providerSessionId?: string;
  status: 'SANDBOX_DEMO' | 'VERIFIED' | 'FAILED' | 'REFUNDED' | 'DISPUTED';
  invoiceNumber: string;
  createdAt: string;
}

// 13. Payouts Table (PostgreSQL: payouts)
export interface Payout {
  id: string;
  recipientType: 'CREATOR' | 'PLATFORM_OWNER';
  recipientId: string;
  recipientDisplayName: string;
  amountCents: number;
  status: 'PENDING_PROVIDER_SETUP' | 'SCHEDULED' | 'PAID';
  periodLabel: string;
  createdAt: string;
}

// 14. Reports Table (PostgreSQL: reports)
export interface Report {
  id: string;
  reporterUserId: string;
  reporterUsername: string;
  targetType: 'COMIC' | 'COMMENT' | 'USER';
  targetId: string;
  targetLabel: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED_REMOVED' | 'DISMISSED';
  createdAt: string;
  resolvedAt?: string;
}

// Supplementary Reader & Platform Structures
export interface ReadingProgress {
  userId: string;
  comicId: string;
  lastPage: number;
  totalPages: number;
  updatedAt: string;
}

export interface ReadingList {
  id: string;
  userId: string;
  name: string;
  comicIds: string[];
  createdAt: string;
}

export interface ReaderSettings {
  defaultZoom: number;
  fitMode: 'width' | 'page';
  emailAlerts: boolean;
  uploadAlerts: boolean;
}

export interface PlatformConfig {
  platformOwnerDisplayName: string;
  vipMonthlyPriceCents: number;
  proMonthlyPriceCents: number;
  commissionPlatformPct: number; // 50
  commissionCreatorPct: number; // 50
  categories: ComicCategory[];
  paymentProviderConnected: boolean;
  paymentProviderName: string;
}

/**
 * Tokenized Buyer Payment Method:
 * Stores ONLY provider tokens and safe display metadata (brand + last4).
 * Never store raw card numbers (PAN) or CVVs.
 */
export interface TokenizedPaymentMethod {
  id: string;
  userId: string;
  provider: 'STRIPE_SETUP_REQUIRED' | 'SANDBOX_TOKEN';
  tokenId: string;
  brand: string;
  last4: string;
  expDisplay: string;
  status: 'SANDBOX_TOKEN' | 'PROVIDER_VERIFIED';
  connectedAt: string;
}

export interface PayoutConnection {
  userId: string;
  recipientType: 'CREATOR' | 'PLATFORM_OWNER';
  displayName: string;
  provider: 'STRIPE_CONNECT_REQUIRED';
  onboardingStatus: 'NOT_CONNECTED' | 'PENDING_PROVIDER_VERIFICATION' | 'CONNECTED';
  updatedAt: string;
}
