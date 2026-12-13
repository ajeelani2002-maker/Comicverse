import {
  Bookmark,
  Comic,
  ComicCategory,
  ComicPage,
  Comment,
  Creator,
  CreatorApplication,
  Follower,
  Notification,
  Payout,
  PlatformConfig,
  Purchase,
  ReadingList,
  ReadingProgress,
  Report,
  Review,
  Subscription,
  Transaction,
  User,
} from '../types/database';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_comicverse_showcase_1797143490971.jpg';

export const ALL_CATEGORIES: ComicCategory[] = [
  'Superhero',
  'Action',
  'Adventure',
  'Sci-fi',
  'Fantasy',
  'Horror',
  'Mystery',
  'Comedy',
  'Romance',
];

/**
 * Simple deterministic prototype digest (NOT cryptographic security — for local demo only).
 * Production MUST use Argon2id or bcrypt on a secure server.
 */
export function prototypeDigest(raw: string): string {
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `proto_fnv1a_${(hash >>> 0).toString(16)}`;
}

export const INITIAL_PLATFORM_CONFIG: PlatformConfig = {
  platformOwnerDisplayName: 'Jeelani2002',
  vipMonthlyPriceCents: 999, // $9.99 / month
  proMonthlyPriceCents: 2499, // $24.99 / month
  commissionPlatformPct: 50,
  commissionCreatorPct: 50,
  categories: ALL_CATEGORIES,
  paymentProviderConnected: false,
  paymentProviderName: 'Hosted Checkout (Server Integration Required)',
};

export const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin_jeelani',
    username: 'Jeelani2002',
    passwordDigest: prototypeDigest('Admin123!'),
    role: 'ADMIN',
    membershipTier: 'PRO',
    membershipExpiresAt: '2027-12-31T23:59:59.000Z',
    avatarUrl: null,
    bio: 'Founder & platform owner of COMICVERSE. Curating independent graphic novels and creator tools.',
    profileTheme: 'gilded-gold',
    isSuspended: false,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'usr_creator_elena',
    username: 'ElenaVance',
    passwordDigest: prototypeDigest('Creator123!'),
    role: 'CREATOR',
    membershipTier: 'PRO',
    membershipExpiresAt: '2027-06-15T23:59:59.000Z',
    avatarUrl: null,
    bio: 'Sci-fi & cyberpunk graphic novelist. Author of Void Protocol and Neon Meridian.',
    profileTheme: 'royal-violet',
    isSuspended: false,
    createdAt: '2026-02-04T12:00:00.000Z',
    updatedAt: '2026-11-20T09:30:00.000Z',
  },
  {
    id: 'usr_creator_koji',
    username: 'KojiTakahashi',
    passwordDigest: prototypeDigest('Creator123!'),
    role: 'CREATOR',
    membershipTier: 'VIP',
    membershipExpiresAt: '2027-04-01T23:59:59.000Z',
    avatarUrl: null,
    bio: 'Dark fantasy & ink illustrator crafting mythic worlds and gothic folklore.',
    profileTheme: 'obsidian',
    isSuspended: false,
    createdAt: '2026-03-11T15:00:00.000Z',
    updatedAt: '2026-11-22T14:00:00.000Z',
  },
  {
    id: 'usr_creator_marcus',
    username: 'MarcusSterling',
    passwordDigest: prototypeDigest('Creator123!'),
    role: 'CREATOR',
    membershipTier: 'VIP',
    membershipExpiresAt: '2027-05-19T23:59:59.000Z',
    avatarUrl: null,
    bio: 'Action, mystery, and superhero storyteller. Former storyboard artist.',
    profileTheme: 'crimson-ink',
    isSuspended: false,
    createdAt: '2026-04-01T08:30:00.000Z',
    updatedAt: '2026-12-02T11:15:00.000Z',
  },
  {
    id: 'usr_reader_demo',
    username: 'reader_demo',
    passwordDigest: prototypeDigest('Reader123!'),
    role: 'READER',
    membershipTier: 'FREE',
    membershipExpiresAt: null,
    avatarUrl: null,
    bio: 'Avid indie comic collector exploring sci-fi, fantasy, and noir mysteries.',
    profileTheme: 'obsidian',
    isSuspended: false,
    createdAt: '2026-08-18T17:00:00.000Z',
    updatedAt: '2026-12-05T19:00:00.000Z',
  },
];

export const INITIAL_CREATORS: Creator[] = [
  {
    id: 'crt_elena',
    userId: 'usr_creator_elena',
    username: 'ElenaVance',
    displayName: 'Elena Vance',
    bio: 'Creator of Void Protocol. Blending hard-boiled noir with cybernetic dystopia.',
    avatarUrl: null,
    bannerAccent: '#8B5CF6',
    verifiedStatus: 'VERIFIED',
    followerCount: 1842,
    totalSalesCount: 412,
    totalEarningsCents: 205588,
    isProCreator: true,
    createdAt: '2026-02-04T12:00:00.000Z',
  },
  {
    id: 'crt_koji',
    userId: 'usr_creator_koji',
    username: 'KojiTakahashi',
    displayName: 'Koji Takahashi',
    bio: 'Heavy ink brushwork, astral mythology, and gothic cliffside horrors.',
    avatarUrl: null,
    bannerAccent: '#F5C542',
    verifiedStatus: 'VERIFIED',
    followerCount: 1490,
    totalSalesCount: 318,
    totalEarningsCents: 142782,
    isProCreator: false,
    createdAt: '2026-03-11T15:00:00.000Z',
  },
  {
    id: 'crt_marcus',
    userId: 'usr_creator_marcus',
    username: 'MarcusSterling',
    displayName: 'Marcus Sterling',
    bio: 'Kinetic superhero epics and subterranean clockwork mysteries.',
    avatarUrl: null,
    bannerAccent: '#8B5CF6',
    verifiedStatus: 'VERIFIED',
    followerCount: 1120,
    totalSalesCount: 274,
    totalEarningsCents: 136726,
    isProCreator: false,
    createdAt: '2026-04-01T08:30:00.000Z',
  },
  {
    id: 'crt_jeelani',
    userId: 'usr_admin_jeelani',
    username: 'Jeelani2002',
    displayName: 'Jeelani2002',
    bio: 'Platform founder & anthology editor publishing flagship originals.',
    avatarUrl: null,
    bannerAccent: '#F5C542',
    verifiedStatus: 'VERIFIED',
    followerCount: 2310,
    totalSalesCount: 195,
    totalEarningsCents: 97305,
    isProCreator: true,
    createdAt: '2026-01-10T10:00:00.000Z',
  },
];

export const INITIAL_COMICS: Comic[] = [
  {
    id: 'comic_void_protocol',
    creatorId: 'crt_elena',
    creatorUsername: 'ElenaVance',
    creatorDisplayName: 'Elena Vance',
    title: 'Void Protocol: Sector Nine',
    description:
      'When an orbital relay goes dark over Neo-Kowloon, disgraced cyber-operative Kaelen Mercer must infiltrate a syndicate spire before the city memory grid resets.',
    category: 'Sci-fi',
    accessType: 'FREE',
    priceCents: 0,
    coverUrl: '/src/assets/images/cover_void_protocol_1797143493307.jpg',
    pdfStorageKey: 'seed_pdf_void_protocol',
    hasUploadedPdf: false,
    pageCount: 6,
    ratingAvg: 4.9,
    ratingCount: 148,
    salesCount: 0,
    viewsCount: 14820,
    likesCount: 2340,
    isFeatured: true,
    isTrending: true,
    status: 'PUBLISHED',
    createdAt: '2026-11-12T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'comic_gilded_sovereign',
    creatorId: 'crt_koji',
    creatorUsername: 'KojiTakahashi',
    creatorDisplayName: 'Koji Takahashi',
    title: 'The Gilded Sovereign',
    description:
      'Exiled beyond the obsidian monoliths, a fallen paladin reclaims the fractured Astral Blade to confront the eclipse pantheon.',
    category: 'Fantasy',
    accessType: 'PAID',
    priceCents: 1000,
    coverUrl: '/src/assets/images/cover_gilded_sovereign_1797143491108.jpg',
    pdfStorageKey: 'seed_pdf_gilded_sovereign',
    hasUploadedPdf: false,
    pageCount: 6,
    ratingAvg: 4.8,
    ratingCount: 96,
    salesCount: 312,
    viewsCount: 9410,
    likesCount: 1790,
    isFeatured: true,
    isTrending: true,
    status: 'PUBLISHED',
    createdAt: '2026-11-18T14:00:00.000Z',
    updatedAt: '2026-12-03T12:00:00.000Z',
  },
  {
    id: 'comic_apex_vanguard',
    creatorId: 'crt_marcus',
    creatorUsername: 'MarcusSterling',
    creatorDisplayName: 'Marcus Sterling',
    title: 'Apex Vanguard #1: Stormfront',
    description:
      'High above New Meridian, kinetic guardian Lyra Solis intercepts a rogue weather array threatening to tear the eastern seaboard apart.',
    category: 'Superhero',
    accessType: 'PAID',
    priceCents: 699,
    coverUrl: '/src/assets/images/cover_apex_vanguard_1797143492650.jpg',
    pdfStorageKey: 'seed_pdf_apex_vanguard',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.7,
    ratingCount: 84,
    salesCount: 245,
    viewsCount: 8820,
    likesCount: 1520,
    isFeatured: true,
    isTrending: true,
    status: 'PUBLISHED',
    createdAt: '2026-11-24T09:00:00.000Z',
    updatedAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: 'comic_hollow_moor',
    creatorId: 'crt_koji',
    creatorUsername: 'KojiTakahashi',
    creatorDisplayName: 'Koji Takahashi',
    title: 'Lanterns of Hollow Moor',
    description:
      'An archivist summoned to Blackcliff Abbey discovers that every portrait in the east wing ages backwards whenever the tide recedes.',
    category: 'Horror',
    accessType: 'VIP',
    priceCents: 0,
    coverUrl: '/src/assets/images/cover_hollow_moor_1797143494257.jpg',
    pdfStorageKey: 'seed_pdf_hollow_moor',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.9,
    ratingCount: 71,
    salesCount: 0,
    viewsCount: 6430,
    likesCount: 1310,
    isFeatured: false,
    isTrending: true,
    status: 'PUBLISHED',
    createdAt: '2026-11-28T18:00:00.000Z',
    updatedAt: '2026-12-06T16:00:00.000Z',
  },
  {
    id: 'comic_chrono_drift',
    creatorId: 'crt_marcus',
    creatorUsername: 'MarcusSterling',
    creatorDisplayName: 'Marcus Sterling',
    title: 'Chrono Drift: The Brass Archive',
    description:
      'Beneath the Paris metro lies an unmapped clockwork vault. Inspector Julian Thorne has forty minutes before the pendulum rewinds 1924.',
    category: 'Mystery',
    accessType: 'PAID',
    priceCents: 899,
    coverUrl: '/src/assets/images/cover_chrono_drift_1797143493457.jpg',
    pdfStorageKey: 'seed_pdf_chrono_drift',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.8,
    ratingCount: 63,
    salesCount: 189,
    viewsCount: 5340,
    likesCount: 980,
    isFeatured: true,
    isTrending: false,
    status: 'PUBLISHED',
    createdAt: '2026-12-01T11:00:00.000Z',
    updatedAt: '2026-12-07T11:00:00.000Z',
  },
  {
    id: 'comic_obsidian_courier',
    creatorId: 'crt_elena',
    creatorUsername: 'ElenaVance',
    creatorDisplayName: 'Elena Vance',
    title: 'Obsidian Courier',
    description:
      'A high-speed subterranean courier crosses three warring districts on a single battery charge to deliver an encrypted peace treaty.',
    category: 'Action',
    accessType: 'FREE',
    priceCents: 0,
    coverUrl: null,
    svgCoverKey: 'action_courier',
    pdfStorageKey: 'seed_pdf_obsidian_courier',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.6,
    ratingCount: 52,
    salesCount: 0,
    viewsCount: 7190,
    likesCount: 1120,
    isFeatured: false,
    isTrending: true,
    status: 'PUBLISHED',
    createdAt: '2026-12-04T08:00:00.000Z',
    updatedAt: '2026-12-08T08:00:00.000Z',
  },
  {
    id: 'comic_skybound_atlas',
    creatorId: 'crt_jeelani',
    creatorUsername: 'Jeelani2002',
    creatorDisplayName: 'Jeelani2002',
    title: 'Skybound Atlas: Sunspire Run',
    description:
      'Two rival cartographers aboard a solar-sail airship race across the floating archipelago of Vesperia to chart an extinct star-forge.',
    category: 'Adventure',
    accessType: 'VIP',
    priceCents: 0,
    coverUrl: null,
    svgCoverKey: 'adventure_atlas',
    pdfStorageKey: 'seed_pdf_skybound_atlas',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.7,
    ratingCount: 44,
    salesCount: 0,
    viewsCount: 4820,
    likesCount: 890,
    isFeatured: false,
    isTrending: false,
    status: 'PUBLISHED',
    createdAt: '2026-12-06T12:00:00.000Z',
    updatedAt: '2026-12-09T12:00:00.000Z',
  },
  {
    id: 'comic_roommates_orbit',
    creatorId: 'crt_elena',
    creatorUsername: 'ElenaVance',
    creatorDisplayName: 'Elena Vance',
    title: 'Roommates in Low Orbit',
    description:
      'An overworked astro-botanist and a chaotic alien bounty hunter share a studio pod—and only one parking thruster.',
    category: 'Comedy',
    accessType: 'FREE',
    priceCents: 0,
    coverUrl: null,
    svgCoverKey: 'comedy_orbit',
    pdfStorageKey: 'seed_pdf_roommates_orbit',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.5,
    ratingCount: 39,
    salesCount: 0,
    viewsCount: 5100,
    likesCount: 840,
    isFeatured: false,
    isTrending: false,
    status: 'PUBLISHED',
    createdAt: '2026-12-08T15:00:00.000Z',
    updatedAt: '2026-12-10T15:00:00.000Z',
  },
  {
    id: 'comic_velvet_solstice',
    creatorId: 'crt_koji',
    creatorUsername: 'KojiTakahashi',
    creatorDisplayName: 'Koji Takahashi',
    title: 'Velvet Solstice',
    description:
      'Two rival violinists stranded in a snowbound conservatory during a week-long eclipse compose a duet that rewrites their past.',
    category: 'Romance',
    accessType: 'PAID',
    priceCents: 499,
    coverUrl: null,
    svgCoverKey: 'romance_solstice',
    pdfStorageKey: 'seed_pdf_velvet_solstice',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 4.9,
    ratingCount: 58,
    salesCount: 164,
    viewsCount: 4290,
    likesCount: 1090,
    isFeatured: false,
    isTrending: false,
    status: 'PUBLISHED',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 'comic_astral_crown',
    creatorId: 'crt_jeelani',
    creatorUsername: 'Jeelani2002',
    creatorDisplayName: 'Jeelani2002',
    title: 'Astral Crown: Director Edition',
    description:
      'Collector edition featuring annotated inked pages, full world-lore appendix, and early preview of Issue #2.',
    category: 'Sci-fi',
    accessType: 'PRO',
    priceCents: 0,
    coverUrl: HERO_BANNER_IMAGE,
    pdfStorageKey: 'seed_pdf_astral_crown',
    hasUploadedPdf: false,
    pageCount: 5,
    ratingAvg: 5.0,
    ratingCount: 31,
    salesCount: 0,
    viewsCount: 3120,
    likesCount: 740,
    isFeatured: true,
    isTrending: false,
    status: 'PUBLISHED',
    createdAt: '2026-12-11T14:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
];

export function buildSeedComicPages(comics: Comic[]): ComicPage[] {
  const modes: ComicPage['illustrationMode'][] = ['cyber', 'fantasy', 'gothic', 'hero', 'clockwork', 'noir'];
  const pages: ComicPage[] = [];
  comics.forEach((comic, idx) => {
    const mode = modes[idx % modes.length];
    for (let p = 1; p <= comic.pageCount; p++) {
      pages.push({
        id: `${comic.id}_page_${p}`,
        comicId: comic.id,
        pageNumber: p,
        panelTitle:
          p === 1
            ? `${comic.title} — Opening Sequence`
            : p === comic.pageCount
              ? 'To Be Continued — Issue Finale'
              : `Chapter Act ${p - 1}: Escalation`,
        sceneCaption:
          p === 1
            ? `Scene 01 · ${comic.category} Arc · Illustrated by ${comic.creatorDisplayName}. Rain-washed skyline opens onto the central conflict.`
            : p === comic.pageCount
              ? `Final page of ${comic.title}. The vault seals shut as a new signal echoes across the horizon.`
              : `Panel sequence ${p} of ${comic.pageCount}. Tension mounts as hidden motives surface under obsidian light.`,
        dialogue:
          p === 1
            ? [
                { speaker: 'NARRATOR', line: `"Every city hides its fractures beneath neon and shadow."` },
                { speaker: 'PROTAGONIST', line: `"We have twelve minutes before the perimeter collapses. Move."` },
              ]
            : [
                { speaker: 'ALLY', line: `"Look at the readings on sector ${p}—none of this was accidental."` },
                { speaker: 'PROTAGONIST', line: `"Then we take the high road and end this tonight."` },
              ],
        palette:
          mode === 'fantasy'
            ? ['#1A1330', '#8B5CF6', '#F5C542']
            : mode === 'gothic'
              ? ['#0D0E14', '#475569', '#F5C542']
              : ['#0F101E', '#8B5CF6', '#38BDF8'],
        illustrationMode: mode,
      });
    }
  });
  return pages;
}

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    comicId: 'comic_void_protocol',
    userId: 'usr_reader_demo',
    username: 'reader_demo',
    rating: 5,
    title: 'Razor-sharp sci-fi pacing',
    body: 'The rain-soaked paneling and crisp violet highlights make every page feel cinematic. Easily my favorite free issue on COMICVERSE.',
    createdAt: '2026-12-02T14:20:00.000Z',
  },
  {
    id: 'rev_2',
    comicId: 'comic_gilded_sovereign',
    userId: 'usr_creator_marcus',
    username: 'MarcusSterling',
    rating: 5,
    title: 'Masterclass in dark fantasy inks',
    body: 'Koji’s composition around the obsidian monoliths gives true mythic scale. Worth every cent.',
    createdAt: '2026-12-04T10:15:00.000Z',
  },
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'cmt_1',
    comicId: 'comic_void_protocol',
    userId: 'usr_creator_koji',
    username: 'KojiTakahashi',
    userTier: 'VIP',
    body: 'That rooftop splash on page 3 is incredible—love the lighting contrast!',
    createdAt: '2026-12-03T09:10:00.000Z',
  },
  {
    id: 'cmt_2',
    comicId: 'comic_gilded_sovereign',
    userId: 'usr_reader_demo',
    username: 'reader_demo',
    userTier: 'FREE',
    body: 'Cannot wait for Chapter 2. That final sword reveal gave me chills.',
    createdAt: '2026-12-05T16:40:00.000Z',
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'txn_demo_1001',
    idempotencyKey: 'idem_seed_1001',
    userId: 'usr_reader_demo',
    username: 'reader_demo',
    itemType: 'COMIC',
    itemId: 'comic_gilded_sovereign',
    itemTitle: 'The Gilded Sovereign',
    creatorId: 'crt_koji',
    creatorUsername: 'KojiTakahashi',
    grossAmountCents: 1000,
    creatorShareCents: 500,
    platformShareCents: 500,
    provider: 'SANDBOX_PROTOTYPE',
    status: 'SANDBOX_DEMO',
    invoiceNumber: 'CV-2026-104821',
    createdAt: '2026-12-05T14:00:00.000Z',
  },
];

export const INITIAL_PURCHASES: Purchase[] = [
  {
    id: 'pur_demo_1001',
    userId: 'usr_reader_demo',
    comicId: 'comic_gilded_sovereign',
    transactionId: 'txn_demo_1001',
    pricePaidCents: 1000,
    creatorEarningsCents: 500,
    platformFeeCents: 500,
    status: 'SANDBOX_DEMO',
    purchasedAt: '2026-12-05T14:00:00.000Z',
  },
];

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub_elena_pro',
    userId: 'usr_creator_elena',
    tier: 'PRO',
    priceCents: 2499,
    status: 'ACTIVE',
    startedAt: '2026-06-15T10:00:00.000Z',
    expiresAt: '2027-06-15T23:59:59.000Z',
    autoRenew: true,
    transactionId: 'txn_seed_sub_1',
  },
  {
    id: 'sub_koji_vip',
    userId: 'usr_creator_koji',
    tier: 'VIP',
    priceCents: 999,
    status: 'ACTIVE',
    startedAt: '2026-04-01T10:00:00.000Z',
    expiresAt: '2027-04-01T23:59:59.000Z',
    autoRenew: true,
    transactionId: 'txn_seed_sub_2',
  },
];

export const INITIAL_FOLLOWERS: Follower[] = [
  {
    id: 'fol_1',
    followerUserId: 'usr_reader_demo',
    creatorId: 'crt_elena',
    createdAt: '2026-11-20T12:00:00.000Z',
  },
];

export const INITIAL_BOOKMARKS: Bookmark[] = [
  {
    id: 'bm_1',
    userId: 'usr_reader_demo',
    comicId: 'comic_void_protocol',
    pageNumber: 3,
    note: 'Rooftop perimeter breach scene',
    createdAt: '2026-12-02T15:00:00.000Z',
  },
];

export const INITIAL_READING_LISTS: ReadingList[] = [
  {
    id: 'rl_1',
    userId: 'usr_reader_demo',
    name: 'Weekend Sci-Fi & Fantasy',
    comicIds: ['comic_void_protocol', 'comic_gilded_sovereign'],
    createdAt: '2026-12-01T10:00:00.000Z',
  },
];

export const INITIAL_READING_PROGRESS: ReadingProgress[] = [
  {
    userId: 'usr_reader_demo',
    comicId: 'comic_void_protocol',
    lastPage: 3,
    totalPages: 6,
    updatedAt: '2026-12-09T18:30:00.000Z',
  },
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif_1',
    userId: 'usr_reader_demo',
    type: 'NEW_UPLOAD',
    title: 'New upload from ElenaVance',
    message: 'Obsidian Courier is now available to read for free.',
    linkRoute: '/comic/comic_obsidian_courier',
    isRead: false,
    createdAt: '2026-12-08T08:05:00.000Z',
  },
  {
    id: 'notif_2',
    userId: 'usr_reader_demo',
    type: 'VIP_UPDATE',
    title: 'VIP Exclusive Drop: Lanterns of Hollow Moor',
    message: 'Unlock early gothic issues and an ad-free reading experience with VIP.',
    linkRoute: '/membership/vip',
    isRead: false,
    createdAt: '2026-12-06T16:10:00.000Z',
  },
];

export const INITIAL_PAYOUTS: Payout[] = [
  {
    id: 'pay_owner_1',
    recipientType: 'PLATFORM_OWNER',
    recipientId: 'usr_admin_jeelani',
    recipientDisplayName: 'Jeelani2002',
    amountCents: 500,
    status: 'PENDING_PROVIDER_SETUP',
    periodLabel: 'December 2026 (Prototype Ledger)',
    createdAt: '2026-12-05T14:00:00.000Z',
  },
  {
    id: 'pay_creator_koji_1',
    recipientType: 'CREATOR',
    recipientId: 'crt_koji',
    recipientDisplayName: 'Koji Takahashi',
    amountCents: 500,
    status: 'PENDING_PROVIDER_SETUP',
    periodLabel: 'December 2026 (Prototype Ledger)',
    createdAt: '2026-12-05T14:00:00.000Z',
  },
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep_1',
    reporterUserId: 'usr_reader_demo',
    reporterUsername: 'reader_demo',
    targetType: 'COMMENT',
    targetId: 'cmt_flagged_sample',
    targetLabel: 'Spoiler remark on Apex Vanguard #1',
    reason: 'Contains unmarked ending spoilers without warning.',
    status: 'OPEN',
    createdAt: '2026-12-10T11:20:00.000Z',
  },
];

export const INITIAL_CREATOR_APPLICATIONS: CreatorApplication[] = [
  {
    id: 'app_1',
    userId: 'usr_reader_demo',
    username: 'reader_demo',
    portfolioSummary: 'Independent sci-fi storyboard artist preparing a 24-page cyber-noir pilot.',
    sampleTitle: 'Neon Circuit #0',
    status: 'PENDING',
    submittedAt: '2026-12-11T09:00:00.000Z',
  },
];
