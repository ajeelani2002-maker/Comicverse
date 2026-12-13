import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildSeedComicPages,
  INITIAL_BOOKMARKS,
  INITIAL_COMICS,
  INITIAL_COMMENTS,
  INITIAL_CREATOR_APPLICATIONS,
  INITIAL_CREATORS,
  INITIAL_FOLLOWERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYOUTS,
  INITIAL_PLATFORM_CONFIG,
  INITIAL_PURCHASES,
  INITIAL_READING_LISTS,
  INITIAL_READING_PROGRESS,
  INITIAL_REPORTS,
  INITIAL_REVIEWS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  prototypeDigest,
} from '../data/seedData';
import {
  calculateCommissionSplit,
  generateIdempotencyKey,
  generateInvoiceNumber,
} from '../services/paymentService';
import { deleteBinaryBlob, saveBinaryBlob } from '../services/pdfStorage';
import {
  Bookmark,
  Comic,
  ComicAccessType,
  ComicCategory,
  ComicPage,
  Comment,
  Creator,
  CreatorApplication,
  Follower,
  MembershipTier,
  Notification,
  Payout,
  PayoutConnection,
  PlatformConfig,
  ProfileTheme,
  Purchase,
  ReaderSettings,
  ReadingList,
  ReadingProgress,
  Report,
  Review,
  Subscription,
  TokenizedPaymentMethod,
  Transaction,
  User,
} from '../types/database';

const STORAGE_KEY = 'comicverse_prototype_state_v1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface CheckoutTarget {
  itemType: Transaction['itemType'];
  itemId: string;
  title: string;
  subtitle: string;
  priceCents: number;
  creatorId?: string;
  creatorUsername?: string;
}

interface PersistedState {
  users: User[];
  creators: Creator[];
  comics: Comic[];
  comicPages: ComicPage[];
  purchases: Purchase[];
  subscriptions: Subscription[];
  reviews: Review[];
  comments: Comment[];
  followers: Follower[];
  bookmarks: Bookmark[];
  readingLists: ReadingList[];
  readingProgress: ReadingProgress[];
  notifications: Notification[];
  transactions: Transaction[];
  payouts: Payout[];
  reports: Report[];
  creatorApplications: CreatorApplication[];
  likedComicIdsByUser: Record<string, string[]>;
  tokenizedPaymentMethods: TokenizedPaymentMethod[];
  payoutConnections: PayoutConnection[];
  readerSettings: ReaderSettings;
  platformConfig: PlatformConfig;
  activeSessionUserId: string | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.comics) && Array.isArray(parsed.users)) {
        return {
          ...(parsed as PersistedState),
          tokenizedPaymentMethods: Array.isArray(parsed.tokenizedPaymentMethods)
            ? parsed.tokenizedPaymentMethods
            : [],
          payoutConnections: Array.isArray(parsed.payoutConnections)
            ? parsed.payoutConnections
            : [],
        };
      }
    }
  } catch {
    // Fallback to clean seed
  }
  return {
    users: INITIAL_USERS,
    creators: INITIAL_CREATORS,
    comics: INITIAL_COMICS,
    comicPages: buildSeedComicPages(INITIAL_COMICS),
    purchases: INITIAL_PURCHASES,
    subscriptions: INITIAL_SUBSCRIPTIONS,
    reviews: INITIAL_REVIEWS,
    comments: INITIAL_COMMENTS,
    followers: INITIAL_FOLLOWERS,
    bookmarks: INITIAL_BOOKMARKS,
    readingLists: INITIAL_READING_LISTS,
    readingProgress: INITIAL_READING_PROGRESS,
    notifications: INITIAL_NOTIFICATIONS,
    transactions: INITIAL_TRANSACTIONS,
    payouts: INITIAL_PAYOUTS,
    reports: INITIAL_REPORTS,
    creatorApplications: INITIAL_CREATOR_APPLICATIONS,
    likedComicIdsByUser: { usr_reader_demo: ['comic_void_protocol'] },
    tokenizedPaymentMethods: [],
    payoutConnections: [],
    readerSettings: {
      defaultZoom: 1,
      fitMode: 'width',
      emailAlerts: true,
      uploadAlerts: true,
    },
    platformConfig: INITIAL_PLATFORM_CONFIG,
    activeSessionUserId: null,
  };
}

interface AppContextValue {
  route: string;
  navigate: (path: string) => void;
  state: PersistedState;
  currentUser: User | null;
  currentCreator: Creator | null;
  toasts: ToastMessage[];
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  checkoutTarget: CheckoutTarget | null;
  openCheckout: (target: CheckoutTarget) => void;
  closeCheckout: () => void;
  // Auth
  login: (username: string, password: string) => { ok: boolean; error?: string };
  register: (username: string, password: string, confirmPassword: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: { bio?: string; avatarUrl?: string | null; profileTheme?: ProfileTheme }) => void;
  changeUsername: (newUsername: string) => { ok: boolean; error?: string };
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  // Access helpers
  canReadComic: (comic: Comic) => boolean;
  hasPurchasedComic: (comicId: string) => boolean;
  // Sandbox checkout / fulfillment
  executeSandboxUnlock: (target: CheckoutTarget) => { ok: boolean; transaction?: Transaction; error?: string };
  toggleSubscriptionAutoRenew: (subId: string) => void;
  // Social & Reading
  toggleFollowCreator: (creatorId: string) => void;
  isFollowingCreator: (creatorId: string) => boolean;
  toggleLikeComic: (comicId: string) => void;
  isComicLiked: (comicId: string) => boolean;
  addReview: (comicId: string, rating: number, title: string, body: string) => { ok: boolean; error?: string };
  addComment: (comicId: string, body: string) => { ok: boolean; error?: string };
  toggleBookmarkPage: (comicId: string, pageNumber: number, note?: string) => void;
  updateReadingProgress: (comicId: string, lastPage: number, totalPages: number) => void;
  createReadingList: (name: string) => void;
  toggleComicInReadingList: (listId: string, comicId: string) => void;
  submitReport: (targetType: Report['targetType'], targetId: string, targetLabel: string, reason: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  // Creator Studio
  publishComic: (input: {
    title: string;
    description: string;
    category: ComicCategory;
    accessType: ComicAccessType;
    priceCents: number;
    pdfFile: File;
    pageCount: number;
    coverFile?: File | null;
  }) => Promise<{ ok: boolean; comic?: Comic; error?: string }>;
  updateComicDetails: (
    comicId: string,
    patch: Partial<Pick<Comic, 'title' | 'description' | 'category' | 'accessType' | 'priceCents'>>
  ) => void;
  deleteOwnComic: (comicId: string) => Promise<void>;
  submitCreatorApplication: (portfolioSummary: string, sampleTitle: string) => void;
  // Settings & Admin
  updateReaderSettings: (patch: Partial<ReaderSettings>) => void;
  addSandboxTokenizedMethod: () => void;
  removeTokenizedMethod: (methodId: string) => void;
  adminRemoveComic: (comicId: string) => void;
  adminRestoreComic: (comicId: string) => void;
  adminToggleSuspendUser: (userId: string, reason?: string) => void;
  adminReviewCreatorApp: (appId: string, decision: 'APPROVED' | 'REJECTED') => void;
  adminToggleFeaturedComic: (comicId: string) => void;
  adminAddCategory: (cat: string) => void;
  adminRemoveCategory: (cat: ComicCategory) => void;
  adminUpdatePricing: (vipCents: number, proCents: number, ownerName: string) => void;
  adminResolveReport: (reportId: string, decision: 'RESOLVED_REMOVED' | 'DISMISSED') => void;
  adminUpdateTransactionStatus: (txnId: string, status: Transaction['status']) => void;
  resetPrototypeData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeRoute(hash: string): string {
  const cleaned = hash.replace(/^#/, '');
  return cleaned.startsWith('/') ? cleaned : '/';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [route, setRoute] = useState<string>(() => normalizeRoute(window.location.hash));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on metadata
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(normalizeRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = `#${normalized}`;
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(() => {
    if (!state.activeSessionUserId) return null;
    return state.users.find((u) => u.id === state.activeSessionUserId) || null;
  }, [state.activeSessionUserId, state.users]);

  const currentCreator = useMemo(() => {
    if (!currentUser) return null;
    return state.creators.find((c) => c.userId === currentUser.id) || null;
  }, [currentUser, state.creators]);

  const openCheckout = useCallback(
    (target: CheckoutTarget) => {
      if (!currentUser) {
        pushToast('Please sign in or register to unlock paid comics or memberships.', 'info');
        navigate('/login');
        return;
      }
      setCheckoutTarget(target);
    },
    [currentUser, navigate, pushToast]
  );

  const closeCheckout = useCallback(() => {
    setCheckoutTarget(null);
  }, []);

  const login = useCallback(
    (username: string, password: string) => {
      const cleanName = username.trim();
      const user = state.users.find((u) => u.username.toLowerCase() === cleanName.toLowerCase());
      if (!user) {
        return { ok: false, error: 'Account not found. Check your username or register.' };
      }
      if (user.isSuspended) {
        return {
          ok: false,
          error: `Account suspended: ${user.suspensionReason || 'Contact platform moderation.'}`,
        };
      }
      if (user.passwordDigest !== prototypeDigest(password)) {
        return { ok: false, error: 'Incorrect password.' };
      }
      setState((prev) => ({ ...prev, activeSessionUserId: user.id }));
      pushToast(`Welcome back, ${user.username}.`, 'success');
      return { ok: true };
    },
    [state.users, pushToast]
  );

  const register = useCallback(
    (username: string, password: string, confirmPassword: string) => {
      const cleanName = username.trim();
      if (cleanName.length < 3 || !/^[a-zA-Z0-9_]+$/.test(cleanName)) {
        return {
          ok: false,
          error: 'Username must be at least 3 characters (letters, numbers, underscores only).',
        };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (password !== confirmPassword) {
        return { ok: false, error: 'Passwords do not match.' };
      }
      const exists = state.users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        return { ok: false, error: 'That username is already taken.' };
      }
      const now = new Date().toISOString();
      const newUser: User = {
        id: `usr_${Date.now()}`,
        username: cleanName,
        passwordDigest: prototypeDigest(password),
        role: 'CREATOR',
        membershipTier: 'FREE',
        membershipExpiresAt: null,
        avatarUrl: null,
        bio: 'New COMICVERSE reader and creator.',
        profileTheme: 'obsidian',
        isSuspended: false,
        createdAt: now,
        updatedAt: now,
      };
      const newCreator: Creator = {
        id: `crt_${Date.now()}`,
        userId: newUser.id,
        username: cleanName,
        displayName: cleanName,
        bio: 'Independent comic creator on COMICVERSE.',
        avatarUrl: null,
        bannerAccent: '#8B5CF6',
        verifiedStatus: 'PENDING',
        followerCount: 0,
        totalSalesCount: 0,
        totalEarningsCents: 0,
        isProCreator: false,
        createdAt: now,
      };
      const welcomeNotif: Notification = {
        id: `notif_${Date.now()}`,
        userId: newUser.id,
        type: 'SYSTEM',
        title: 'Welcome to COMICVERSE',
        message: 'Your reader account and Creator Studio workspace are ready.',
        linkRoute: '/studio',
        isRead: false,
        createdAt: now,
      };

      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        creators: [...prev.creators, newCreator],
        notifications: [welcomeNotif, ...prev.notifications],
        activeSessionUserId: newUser.id,
      }));
      pushToast(`Account created for ${cleanName}.`, 'success');
      return { ok: true };
    },
    [state.users, pushToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, activeSessionUserId: null }));
    pushToast('Signed out.', 'info');
    navigate('/');
  }, [navigate, pushToast]);

  const updateProfile = useCallback(
    (patch: { bio?: string; avatarUrl?: string | null; profileTheme?: ProfileTheme }) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                bio: patch.bio !== undefined ? patch.bio : u.bio,
                avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : u.avatarUrl,
                profileTheme: patch.profileTheme !== undefined ? patch.profileTheme : u.profileTheme,
                updatedAt: now,
              }
            : u
        ),
        creators: prev.creators.map((c) =>
          c.userId === currentUser.id
            ? {
                ...c,
                bio: patch.bio !== undefined ? patch.bio : c.bio,
                avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl : c.avatarUrl,
              }
            : c
        ),
      }));
      pushToast('Profile updated.', 'success');
    },
    [currentUser, pushToast]
  );

  const changeUsername = useCallback(
    (newUsername: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      const clean = newUsername.trim();
      if (clean.length < 3 || !/^[a-zA-Z0-9_]+$/.test(clean)) {
        return { ok: false, error: 'Username must be at least 3 alphanumeric/underscore chars.' };
      }
      const conflict = state.users.some(
        (u) => u.id !== currentUser.id && u.username.toLowerCase() === clean.toLowerCase()
      );
      if (conflict) return { ok: false, error: 'Username already in use.' };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, username: clean } : u)),
        creators: prev.creators.map((c) =>
          c.userId === currentUser.id ? { ...c, username: clean, displayName: clean } : c
        ),
        comics: prev.comics.map((cm) =>
          cm.creatorUsername === currentUser.username
            ? { ...cm, creatorUsername: clean, creatorDisplayName: clean }
            : cm
        ),
      }));
      pushToast(`Username changed to ${clean}.`, 'success');
      return { ok: true };
    },
    [currentUser, state.users, pushToast]
  );

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (currentUser.passwordDigest !== prototypeDigest(currentPassword)) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, passwordDigest: prototypeDigest(newPassword) } : u
        ),
      }));
      pushToast('Password updated for local prototype account.', 'success');
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  const hasPurchasedComic = useCallback(
    (comicId: string) => {
      if (!currentUser) return false;
      return state.purchases.some(
        (p) =>
          p.userId === currentUser.id &&
          p.comicId === comicId &&
          (p.status === 'COMPLETED' || p.status === 'SANDBOX_DEMO')
      );
    },
    [currentUser, state.purchases]
  );

  const canReadComic = useCallback(
    (comic: Comic) => {
      if (comic.status === 'REMOVED') return false;
      if (comic.accessType === 'FREE') return true;
      if (!currentUser) return false;
      if (currentUser.role === 'ADMIN') return true;
      if (currentCreator && comic.creatorId === currentCreator.id) return true;
      if (comic.accessType === 'VIP') {
        return currentUser.membershipTier === 'VIP' || currentUser.membershipTier === 'PRO';
      }
      if (comic.accessType === 'PRO') {
        return currentUser.membershipTier === 'PRO';
      }
      if (comic.accessType === 'PAID') {
        return hasPurchasedComic(comic.id);
      }
      return false;
    },
    [currentCreator, currentUser, hasPurchasedComic]
  );

  const executeSandboxUnlock = useCallback(
    (target: CheckoutTarget) => {
      if (!currentUser) {
        return { ok: false, error: 'Sign in required.' };
      }

      if (target.itemType === 'COMIC' && hasPurchasedComic(target.itemId)) {
        return { ok: false, error: 'You already hold an unlocked copy of this comic.' };
      }

      const isSub = target.itemType !== 'COMIC';
      const split = calculateCommissionSplit(target.priceCents, isSub);
      const now = new Date().toISOString();
      const txnId = `txn_sbx_${Date.now()}`;
      const txn: Transaction = {
        id: txnId,
        idempotencyKey: generateIdempotencyKey(currentUser.id, target.itemType, target.itemId),
        userId: currentUser.id,
        username: currentUser.username,
        itemType: target.itemType,
        itemId: target.itemId,
        itemTitle: target.title,
        creatorId: target.creatorId,
        creatorUsername: target.creatorUsername,
        grossAmountCents: split.grossCents,
        creatorShareCents: split.creatorShareCents,
        platformShareCents: split.platformShareCents,
        provider: 'SANDBOX_PROTOTYPE',
        status: 'SANDBOX_DEMO',
        invoiceNumber: generateInvoiceNumber(),
        createdAt: now,
      };

      setState((prev) => {
        let nextUsers = prev.users;
        let nextCreators = prev.creators;
        let nextComics = prev.comics;
        let nextPurchases = prev.purchases;
        let nextSubs = prev.subscriptions;
        const nextNotifs = [...prev.notifications];
        const nextPayouts = [...prev.payouts];

        if (target.itemType === 'COMIC') {
          const pur: Purchase = {
            id: `pur_${Date.now()}`,
            userId: currentUser.id,
            comicId: target.itemId,
            transactionId: txnId,
            pricePaidCents: split.grossCents,
            creatorEarningsCents: split.creatorShareCents,
            platformFeeCents: split.platformShareCents,
            status: 'SANDBOX_DEMO',
            purchasedAt: now,
          };
          nextPurchases = [pur, ...prev.purchases];
          nextComics = prev.comics.map((c) =>
            c.id === target.itemId ? { ...c, salesCount: c.salesCount + 1 } : c
          );
          if (target.creatorId) {
            nextCreators = prev.creators.map((cr) =>
              cr.id === target.creatorId
                ? {
                    ...cr,
                    totalSalesCount: cr.totalSalesCount + 1,
                    totalEarningsCents: cr.totalEarningsCents + split.creatorShareCents,
                  }
                : cr
            );
            const creatorObj = prev.creators.find((cr) => cr.id === target.creatorId);
            if (creatorObj) {
              nextNotifs.unshift({
                id: `notif_sale_${Date.now()}`,
                userId: creatorObj.userId,
                type: 'PURCHASE',
                title: 'New Sandbox Comic Unlock',
                message: `${currentUser.username} unlocked "${target.title}" (50% Creator Share: $${(
                  split.creatorShareCents / 100
                ).toFixed(2)}).`,
                linkRoute: '/studio',
                isRead: false,
                createdAt: now,
              });
            }
          }
        } else {
          const newTier: MembershipTier = target.itemType === 'PRO_SUBSCRIPTION' ? 'PRO' : 'VIP';
          const expiry = new Date();
          expiry.setMonth(expiry.getMonth() + 1);
          const expiryIso = expiry.toISOString();

          nextUsers = prev.users.map((u) =>
            u.id === currentUser.id
              ? { ...u, membershipTier: newTier, membershipExpiresAt: expiryIso, updatedAt: now }
              : u
          );
          if (newTier === 'PRO') {
            nextCreators = prev.creators.map((c) =>
              c.userId === currentUser.id ? { ...c, isProCreator: true } : c
            );
          }
          const sub: Subscription = {
            id: `sub_${Date.now()}`,
            userId: currentUser.id,
            tier: newTier,
            priceCents: split.grossCents,
            status: 'SANDBOX_DEMO',
            startedAt: now,
            expiresAt: expiryIso,
            autoRenew: true,
            transactionId: txnId,
          };
          nextSubs = [sub, ...prev.subscriptions];
          nextNotifs.unshift({
            id: `notif_vip_${Date.now()}`,
            userId: currentUser.id,
            type: 'VIP_UPDATE',
            title: `${newTier} Sandbox Access Enabled`,
            message: `Local prototype ${newTier} tier activated until ${expiry.toLocaleDateString()}.`,
            linkRoute: newTier === 'PRO' ? '/membership/pro' : '/membership/vip',
            isRead: false,
            createdAt: now,
          });
        }

        nextNotifs.unshift({
          id: `notif_buy_${Date.now()}`,
          userId: currentUser.id,
          type: 'PURCHASE',
          title: 'Sandbox Ledger Entry Recorded',
          message: `Recorded ${target.title} (${txn.invoiceNumber}) in local prototype history. No real money charged.`,
          linkRoute: '/purchases',
          isRead: false,
          createdAt: now,
        });

        nextPayouts.unshift({
          id: `pay_plt_${Date.now()}`,
          recipientType: 'PLATFORM_OWNER',
          recipientId: 'usr_admin_jeelani',
          recipientDisplayName: prev.platformConfig.platformOwnerDisplayName,
          amountCents: split.platformShareCents,
          status: 'PENDING_PROVIDER_SETUP',
          periodLabel: 'Sandbox Prototype Ledger',
          createdAt: now,
        });

        return {
          ...prev,
          users: nextUsers,
          creators: nextCreators,
          comics: nextComics,
          purchases: nextPurchases,
          subscriptions: nextSubs,
          transactions: [txn, ...prev.transactions],
          notifications: nextNotifs,
          payouts: nextPayouts,
        };
      });

      setCheckoutTarget(null);
      pushToast(`Sandbox unlock recorded (${txn.invoiceNumber}). No real payment was processed.`, 'info');
      return { ok: true, transaction: txn };
    },
    [currentUser, hasPurchasedComic, pushToast]
  );

  const toggleSubscriptionAutoRenew = useCallback((subId: string) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subId ? { ...s, autoRenew: !s.autoRenew } : s
      ),
    }));
  }, []);

  const isFollowingCreator = useCallback(
    (creatorId: string) => {
      if (!currentUser) return false;
      return state.followers.some(
        (f) => f.followerUserId === currentUser.id && f.creatorId === creatorId
      );
    },
    [currentUser, state.followers]
  );

  const toggleFollowCreator = useCallback(
    (creatorId: string) => {
      if (!currentUser) {
        pushToast('Sign in to follow creators.', 'info');
        navigate('/login');
        return;
      }
      const already = state.followers.some(
        (f) => f.followerUserId === currentUser.id && f.creatorId === creatorId
      );
      setState((prev) => {
        const nextFollowers = already
          ? prev.followers.filter(
              (f) => !(f.followerUserId === currentUser.id && f.creatorId === creatorId)
            )
          : [
              ...prev.followers,
              {
                id: `fol_${Date.now()}`,
                followerUserId: currentUser.id,
                creatorId,
                createdAt: new Date().toISOString(),
              },
            ];
        const nextCreators = prev.creators.map((c) =>
          c.id === creatorId
            ? { ...c, followerCount: Math.max(0, c.followerCount + (already ? -1 : 1)) }
            : c
        );
        const targetCreator = prev.creators.find((c) => c.id === creatorId);
        const nextNotifs = [...prev.notifications];
        if (!already && targetCreator) {
          nextNotifs.unshift({
            id: `notif_fol_${Date.now()}`,
            userId: targetCreator.userId,
            type: 'NEW_FOLLOWER',
            title: 'New Follower',
            message: `${currentUser.username} started following your creator page.`,
            linkRoute: `/creator/${targetCreator.username}`,
            isRead: false,
            createdAt: new Date().toISOString(),
          });
        }
        return {
          ...prev,
          followers: nextFollowers,
          creators: nextCreators,
          notifications: nextNotifs,
        };
      });
    },
    [currentUser, navigate, pushToast, state.followers]
  );

  const isComicLiked = useCallback(
    (comicId: string) => {
      if (!currentUser) return false;
      return (state.likedComicIdsByUser[currentUser.id] || []).includes(comicId);
    },
    [currentUser, state.likedComicIdsByUser]
  );

  const toggleLikeComic = useCallback(
    (comicId: string) => {
      if (!currentUser) {
        pushToast('Sign in to like comics.', 'info');
        navigate('/login');
        return;
      }
      setState((prev) => {
        const list = prev.likedComicIdsByUser[currentUser.id] || [];
        const liked = list.includes(comicId);
        const nextList = liked ? list.filter((id) => id !== comicId) : [...list, comicId];
        return {
          ...prev,
          likedComicIdsByUser: {
            ...prev.likedComicIdsByUser,
            [currentUser.id]: nextList,
          },
          comics: prev.comics.map((c) =>
            c.id === comicId ? { ...c, likesCount: Math.max(0, c.likesCount + (liked ? -1 : 1)) } : c
          ),
        };
      });
    },
    [currentUser, navigate, pushToast]
  );

  const addReview = useCallback(
    (comicId: string, rating: number, title: string, body: string) => {
      if (!currentUser) return { ok: false, error: 'Sign in required to submit a review.' };
      if (!title.trim() || !body.trim()) {
        return { ok: false, error: 'Please include both a headline and review text.' };
      }
      const review: Review = {
        id: `rev_${Date.now()}`,
        comicId,
        userId: currentUser.id,
        username: currentUser.username,
        rating,
        title: title.trim(),
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const nextReviews = [review, ...prev.reviews];
        const comicRevs = nextReviews.filter((r) => r.comicId === comicId);
        const avg =
          comicRevs.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, comicRevs.length);
        return {
          ...prev,
          reviews: nextReviews,
          comics: prev.comics.map((c) =>
            c.id === comicId
              ? {
                  ...c,
                  ratingAvg: Number(avg.toFixed(1)),
                  ratingCount: comicRevs.length,
                }
              : c
          ),
        };
      });
      pushToast('Review published.', 'success');
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  const addComment = useCallback(
    (comicId: string, body: string) => {
      if (!currentUser) return { ok: false, error: 'Sign in to post comments.' };
      if (!body.trim()) return { ok: false, error: 'Comment cannot be empty.' };
      const comment: Comment = {
        id: `cmt_${Date.now()}`,
        comicId,
        userId: currentUser.id,
        username: currentUser.username,
        userTier: currentUser.membershipTier,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        comments: [comment, ...prev.comments],
      }));
      pushToast('Comment added.', 'success');
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  const toggleBookmarkPage = useCallback(
    (comicId: string, pageNumber: number, note?: string) => {
      if (!currentUser) {
        pushToast('Sign in to bookmark pages.', 'info');
        return;
      }
      setState((prev) => {
        const exists = prev.bookmarks.some(
          (b) => b.userId === currentUser.id && b.comicId === comicId && b.pageNumber === pageNumber
        );
        const next = exists
          ? prev.bookmarks.filter(
              (b) => !(b.userId === currentUser.id && b.comicId === comicId && b.pageNumber === pageNumber)
            )
          : [
              {
                id: `bm_${Date.now()}`,
                userId: currentUser.id,
                comicId,
                pageNumber,
                note: note || `Page ${pageNumber}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.bookmarks,
            ];
        return { ...prev, bookmarks: next };
      });
      pushToast(`Toggled bookmark for Page ${pageNumber}.`, 'info');
    },
    [currentUser, pushToast]
  );

  const updateReadingProgress = useCallback(
    (comicId: string, lastPage: number, totalPages: number) => {
      if (!currentUser) return;
      setState((prev) => {
        const filtered = prev.readingProgress.filter(
          (rp) => !(rp.userId === currentUser.id && rp.comicId === comicId)
        );
        const entry: ReadingProgress = {
          userId: currentUser.id,
          comicId,
          lastPage,
          totalPages,
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          readingProgress: [entry, ...filtered],
        };
      });
    },
    [currentUser]
  );

  const createReadingList = useCallback(
    (name: string) => {
      if (!currentUser || !name.trim()) return;
      const rl: ReadingList = {
        id: `rl_${Date.now()}`,
        userId: currentUser.id,
        name: name.trim(),
        comicIds: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        readingLists: [rl, ...prev.readingLists],
      }));
      pushToast(`Reading list "${name.trim()}" created.`, 'success');
    },
    [currentUser, pushToast]
  );

  const toggleComicInReadingList = useCallback(
    (listId: string, comicId: string) => {
      setState((prev) => ({
        ...prev,
        readingLists: prev.readingLists.map((rl) => {
          if (rl.id !== listId) return rl;
          const exists = rl.comicIds.includes(comicId);
          return {
            ...rl,
            comicIds: exists ? rl.comicIds.filter((id) => id !== comicId) : [...rl.comicIds, comicId],
          };
        }),
      }));
      pushToast('Updated reading list.', 'success');
    },
    [pushToast]
  );

  const submitReport = useCallback(
    (targetType: Report['targetType'], targetId: string, targetLabel: string, reason: string) => {
      if (!currentUser) {
        pushToast('Sign in to submit moderation reports.', 'info');
        return;
      }
      const rep: Report = {
        id: `rep_${Date.now()}`,
        reporterUserId: currentUser.id,
        reporterUsername: currentUser.username,
        targetType,
        targetId,
        targetLabel,
        reason: reason.trim() || 'Inappropriate content reported by reader.',
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        reports: [rep, ...prev.reports],
      }));
      pushToast('Report submitted to moderation queue.', 'success');
    },
    [currentUser, pushToast]
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  }, [currentUser]);

  const publishComic = useCallback(
    async (input: {
      title: string;
      description: string;
      category: ComicCategory;
      accessType: ComicAccessType;
      priceCents: number;
      pdfFile: File;
      pageCount: number;
      coverFile?: File | null;
    }) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to publish.' };
      }
      const now = new Date().toISOString();
      const comicId = `comic_${Date.now()}`;
      const pdfStorageKey = `idb_pdf_${comicId}`;

      await saveBinaryBlob(pdfStorageKey, input.pdfFile);

      let coverUrl: string | null = null;
      if (input.coverFile) {
        coverUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.readAsDataURL(input.coverFile!);
        });
      }

      const existingCreator = state.creators.find((c) => c.userId === currentUser.id);
      const creatorId = existingCreator?.id || `crt_${Date.now()}`;

      const newComic: Comic = {
        id: comicId,
        creatorId,
        creatorUsername: currentUser.username,
        creatorDisplayName: existingCreator?.displayName || currentUser.username,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        accessType: input.accessType,
        priceCents: input.accessType === 'PAID' ? input.priceCents : 0,
        coverUrl,
        svgCoverKey: coverUrl ? undefined : 'custom_uploaded',
        pdfStorageKey,
        hasUploadedPdf: true,
        pageCount: input.pageCount,
        ratingAvg: 5.0,
        ratingCount: 0,
        salesCount: 0,
        viewsCount: 1,
        likesCount: 0,
        isFeatured: false,
        isTrending: true,
        status: 'PUBLISHED',
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => {
        const followerNotifs: Notification[] = prev.followers
          .filter((f) => f.creatorId === creatorId)
          .map((f) => ({
            id: `notif_up_${Date.now()}_${f.followerUserId}`,
            userId: f.followerUserId,
            type: 'NEW_UPLOAD',
            title: `New comic from ${currentUser.username}`,
            message: `"${newComic.title}" (${newComic.category}) was just published.`,
            linkRoute: `/comic/${comicId}`,
            isRead: false,
            createdAt: now,
          }));

        return {
          ...prev,
          comics: [newComic, ...prev.comics],
          notifications: [...followerNotifs, ...prev.notifications],
        };
      });

      pushToast(`"${newComic.title}" published (${input.pageCount} PDF pages).`, 'success');
      return { ok: true, comic: newComic };
    },
    [currentUser, pushToast, state.creators]
  );

  const updateComicDetails = useCallback(
    (
      comicId: string,
      patch: Partial<Pick<Comic, 'title' | 'description' | 'category' | 'accessType' | 'priceCents'>>
    ) => {
      setState((prev) => ({
        ...prev,
        comics: prev.comics.map((c) =>
          c.id === comicId ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
        ),
      }));
      pushToast('Comic details updated.', 'success');
    },
    [pushToast]
  );

  const deleteOwnComic = useCallback(
    async (comicId: string) => {
      const target = state.comics.find((c) => c.id === comicId);
      if (target?.hasUploadedPdf) {
        await deleteBinaryBlob(target.pdfStorageKey).catch(() => {});
      }
      setState((prev) => ({
        ...prev,
        comics: prev.comics.filter((c) => c.id !== comicId),
      }));
      pushToast('Comic removed from your catalog.', 'info');
    },
    [pushToast, state.comics]
  );

  const submitCreatorApplication = useCallback(
    (portfolioSummary: string, sampleTitle: string) => {
      if (!currentUser) return;
      const app: CreatorApplication = {
        id: `app_${Date.now()}`,
        userId: currentUser.id,
        username: currentUser.username,
        portfolioSummary: portfolioSummary.trim(),
        sampleTitle: sampleTitle.trim(),
        status: 'PENDING',
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        creatorApplications: [app, ...prev.creatorApplications],
      }));
      pushToast('Creator verification application submitted for admin review.', 'success');
    },
    [currentUser, pushToast]
  );

  const updateReaderSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setState((prev) => ({
      ...prev,
      readerSettings: { ...prev.readerSettings, ...patch },
    }));
  }, []);

  const adminRemoveComic = useCallback(
    (comicId: string) => {
      setState((prev) => ({
        ...prev,
        comics: prev.comics.map((c) => (c.id === comicId ? { ...c, status: 'REMOVED' } : c)),
      }));
      pushToast('Comic removed by moderation.', 'info');
    },
    [pushToast]
  );

  const adminRestoreComic = useCallback(
    (comicId: string) => {
      setState((prev) => ({
        ...prev,
        comics: prev.comics.map((c) => (c.id === comicId ? { ...c, status: 'PUBLISHED' } : c)),
      }));
      pushToast('Comic restored.', 'success');
    },
    [pushToast]
  );

  const adminToggleSuspendUser = useCallback(
    (userId: string, reason?: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                isSuspended: !u.isSuspended,
                suspensionReason: !u.isSuspended ? reason || 'Policy violation' : undefined,
              }
            : u
        ),
      }));
      pushToast('Account moderation status updated.', 'info');
    },
    [pushToast]
  );

  const adminReviewCreatorApp = useCallback(
    (appId: string, decision: 'APPROVED' | 'REJECTED') => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.creatorApplications.find((a) => a.id === appId);
        return {
          ...prev,
          creatorApplications: prev.creatorApplications.map((a) =>
            a.id === appId ? { ...a, status: decision, reviewedAt: now } : a
          ),
          creators: target
            ? prev.creators.map((c) =>
                c.userId === target.userId
                  ? { ...c, verifiedStatus: decision === 'APPROVED' ? 'VERIFIED' : 'REJECTED' }
                  : c
              )
            : prev.creators,
        };
      });
      pushToast(`Creator application marked ${decision}.`, 'success');
    },
    [pushToast]
  );

  const adminToggleFeaturedComic = useCallback((comicId: string) => {
    setState((prev) => ({
      ...prev,
      comics: prev.comics.map((c) => (c.id === comicId ? { ...c, isFeatured: !c.isFeatured } : c)),
    }));
  }, []);

  const adminAddCategory = useCallback(
    (cat: string) => {
      const clean = cat.trim() as ComicCategory;
      if (!clean) return;
      setState((prev) => {
        if (prev.platformConfig.categories.includes(clean)) return prev;
        return {
          ...prev,
          platformConfig: {
            ...prev.platformConfig,
            categories: [...prev.platformConfig.categories, clean],
          },
        };
      });
      pushToast(`Category "${clean}" added.`, 'success');
    },
    [pushToast]
  );

  const adminRemoveCategory = useCallback((cat: ComicCategory) => {
    setState((prev) => ({
      ...prev,
      platformConfig: {
        ...prev.platformConfig,
        categories: prev.platformConfig.categories.filter((c) => c !== cat),
      },
    }));
  }, []);

  const adminUpdatePricing = useCallback(
    (vipCents: number, proCents: number, ownerName: string) => {
      setState((prev) => ({
        ...prev,
        platformConfig: {
          ...prev.platformConfig,
          vipMonthlyPriceCents: vipCents,
          proMonthlyPriceCents: proCents,
          platformOwnerDisplayName: ownerName.trim() || 'Jeelani2002',
        },
      }));
      pushToast('Membership pricing and owner payout display updated.', 'success');
    },
    [pushToast]
  );

  const adminResolveReport = useCallback(
    (reportId: string, decision: 'RESOLVED_REMOVED' | 'DISMISSED') => {
      const now = new Date().toISOString();
      setState((prev) => {
        const rep = prev.reports.find((r) => r.id === reportId);
        let nextComics = prev.comics;
        if (decision === 'RESOLVED_REMOVED' && rep?.targetType === 'COMIC') {
          nextComics = prev.comics.map((c) =>
            c.id === rep.targetId ? { ...c, status: 'REMOVED' } : c
          );
        }
        return {
          ...prev,
          comics: nextComics,
          reports: prev.reports.map((r) =>
            r.id === reportId ? { ...r, status: decision, resolvedAt: now } : r
          ),
        };
      });
      pushToast(`Report marked ${decision}.`, 'success');
    },
    [pushToast]
  );

  const adminUpdateTransactionStatus = useCallback(
    (txnId: string, status: Transaction['status']) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === txnId ? { ...t, status } : t)),
        purchases: prev.purchases.map((p) =>
          p.transactionId === txnId
            ? {
                ...p,
                status:
                  status === 'REFUNDED'
                    ? 'REFUNDED'
                    : status === 'DISPUTED'
                      ? 'DISPUTED'
                      : p.status,
              }
            : p
        ),
      }));
      pushToast(`Transaction status updated to ${status}.`, 'info');
    },
    [pushToast]
  );

  const addSandboxTokenizedMethod = useCallback(() => {
    if (!currentUser) {
      pushToast('Sign in to preview a tokenized payment method.', 'info');
      navigate('/login');
      return;
    }
    const token: TokenizedPaymentMethod = {
      id: `pm_rec_${Date.now()}`,
      userId: currentUser.id,
      provider: 'SANDBOX_TOKEN',
      tokenId: `pm_sandbox_${Math.random().toString(36).slice(2, 10)}`,
      brand: 'Sandbox Token',
      last4: '0000',
      expDisplay: 'Sandbox Preview',
      status: 'SANDBOX_TOKEN',
      connectedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      tokenizedPaymentMethods: [token, ...prev.tokenizedPaymentMethods],
    }));
    pushToast('Saved prototype payment token preview (no real card used).', 'info');
  }, [currentUser, navigate, pushToast]);

  const removeTokenizedMethod = useCallback(
    (methodId: string) => {
      setState((prev) => ({
        ...prev,
        tokenizedPaymentMethods: prev.tokenizedPaymentMethods.filter((m) => m.id !== methodId),
      }));
      pushToast('Removed tokenized payment method.', 'info');
    },
    [pushToast]
  );

  const resetPrototypeData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(loadInitialState());
    pushToast('Prototype localStorage data restored to initial seed.', 'info');
    navigate('/');
  }, [navigate, pushToast]);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        state,
        currentUser,
        currentCreator,
        toasts,
        pushToast,
        dismissToast,
        checkoutTarget,
        openCheckout,
        closeCheckout,
        login,
        register,
        logout,
        updateProfile,
        changeUsername,
        changePassword,
        canReadComic,
        hasPurchasedComic,
        executeSandboxUnlock,
        toggleSubscriptionAutoRenew,
        toggleFollowCreator,
        isFollowingCreator,
        toggleLikeComic,
        isComicLiked,
        addReview,
        addComment,
        toggleBookmarkPage,
        updateReadingProgress,
        createReadingList,
        toggleComicInReadingList,
        submitReport,
        markNotificationRead,
        markAllNotificationsRead,
        publishComic,
        updateComicDetails,
        deleteOwnComic,
        submitCreatorApplication,
        updateReaderSettings,
        addSandboxTokenizedMethod,
        removeTokenizedMethod,
        adminRemoveComic,
        adminRestoreComic,
        adminToggleSuspendUser,
        adminReviewCreatorApp,
        adminToggleFeaturedComic,
        adminAddCategory,
        adminRemoveCategory,
        adminUpdatePricing,
        adminResolveReport,
        adminUpdateTransactionStatus,
        resetPrototypeData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
