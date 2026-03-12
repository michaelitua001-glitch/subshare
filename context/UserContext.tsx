import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  UserProfile,
  Transaction,
  Subscription,
  Listing,
  Notification,
  TransactionType,
} from '../types';

interface UserContextType {
  user: UserProfile | null;
  userId: string | null;
  walletBalance: number;
  transactions: Transaction[];
  activeSubscriptions: Subscription[];
  marketplaceListings: Listing[];
  addListing: (listing: Omit<Listing, 'id' | 'timestamp'>) => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  addToWallet: (amount: number, description: string) => Promise<void>;
  subtractFromWallet: (amount: number, description: string, category: string) => Promise<boolean>;
  addSubscription: (sub: Omit<Subscription, 'id'>) => Promise<void>;
  login: (profile: UserProfile) => void;
  logout: () => Promise<void>;
  isLoading: boolean;
  notifications: Notification[];
  markRead: (id: number) => Promise<void>;
  markAllRead: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState<Subscription[]>([]);
  const [marketplaceListings, setMarketplaceListings] = useState<Listing[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ─────────────────── Data Fetching ───────────────────

  const fetchUserData = useCallback(async (uid: string) => {
    try {
      // Fetch profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (profile) {
        setUser({
          name: profile.name,
          email: profile.email || '',
          avatar: profile.avatar || '',
          plan: profile.plan || 'Free',
          watchlist: profile.watchlist || [],
        });
        setWalletBalance(profile.wallet_balance ?? 0);
      }

      // Fetch subscriptions
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });

      if (subs) {
        setActiveSubscriptions(subs.map(s => ({
          id: s.id,
          name: s.name,
          plan: s.plan,
          price: s.price,
          renewalDate: s.renewal_date,
          icon: s.icon,
          color: s.color,
          bg: s.bg,
        })));
      }

      // Fetch transactions
      const { data: txs } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });

      if (txs) {
        setTransactions(txs.map(t => ({
          id: t.id,
          name: t.name,
          date: new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          type: t.type as TransactionType,
          amount: t.amount,
          status: t.status,
          icon: t.icon,
          color: t.color,
          bg: t.bg,
        })));
      }

      // Fetch notifications
      const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });

      if (notifs) {
        setNotifications(notifs.map((n, i) => ({
          id: i,
          text: n.text,
          time: new Date(n.created_at).toLocaleDateString(),
          read: n.read,
          _uuid: n.id,
        } as any)));
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  }, []);

  const fetchListings = useCallback(async () => {
    const { data: listings } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (listings) {
      setMarketplaceListings(listings.map(l => ({
        id: l.id,
        name: l.name,
        plan: l.plan,
        price: l.price,
        cycle: l.cycle,
        slots: l.slots,
        billing: l.billing,
        icon: l.icon,
        color: l.color,
        bg: l.bg,
        verified: l.verified,
        full: l.full,
        watched: false,
        category: l.category,
        renewable: l.renewable,
        timestamp: new Date(l.created_at).getTime(),
        sellerId: l.seller_id,
      })));
    }
  }, []);

  const refreshData = useCallback(async () => {
    if (userId) {
      await fetchUserData(userId);
      await fetchListings();
    }
  }, [userId, fetchUserData, fetchListings]);

  // ─────────────────── Auth Listener ───────────────────

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
        await fetchUserData(session.user.id);
      }
      await fetchListings();
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUserId(session.user.id);
          await fetchUserData(session.user.id);
        } else {
          setUserId(null);
          setUser(null);
          setWalletBalance(0);
          setTransactions([]);
          setActiveSubscriptions([]);
          setNotifications([]);
        }
        await fetchListings();
      }
    );

    return () => subscription.unsubscribe();
  }, [fetchUserData, fetchListings]);

  // ─────────────────── Actions ───────────────────

  const login = useCallback((profile: UserProfile) => {
    setUser(profile);
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    setUser(prev => prev ? { ...prev, ...data } : null);
    if (userId) {
      await supabase.from('profiles').update({
        name: data.name,
        avatar: data.avatar,
        plan: data.plan,
      }).eq('id', userId);
    }
  }, [userId]);

  const addToWallet = useCallback(async (amount: number, description: string) => {
    if (!userId) return;
    const newBalance = walletBalance + amount;
    setWalletBalance(newBalance);
    await supabase.from('profiles').update({ wallet_balance: newBalance }).eq('id', userId);

    const { data: newTx } = await supabase.from('transactions').insert({
      user_id: userId,
      name: description,
      type: 'Deposit',
      amount: amount,
      status: 'Completed',
      icon: 'P',
      color: 'text-white',
      bg: 'bg-green-600',
    }).select().single();

    if (newTx) {
      setTransactions(prev => [{
        id: newTx.id,
        name: newTx.name,
        date: new Date(newTx.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        type: 'Deposit',
        amount: newTx.amount,
        status: 'Completed',
        icon: newTx.icon,
        color: newTx.color,
        bg: newTx.bg,
      }, ...prev]);
    }
  }, [userId, walletBalance]);

  const subtractFromWallet = useCallback(async (amount: number, description: string, category: string): Promise<boolean> => {
    if (!userId || walletBalance < amount) return false;

    const newBalance = walletBalance - amount;
    setWalletBalance(newBalance);
    await supabase.from('profiles').update({ wallet_balance: newBalance }).eq('id', userId);

    let icon = 'S';
    let bg = 'bg-gray-800';
    let color = 'text-white';

    if (description.includes('Netflix')) { icon = 'N'; bg = 'bg-black'; color = 'text-red-600'; }
    if (description.includes('Spotify')) { icon = 'S'; bg = 'bg-[#1db954]'; color = 'text-black'; }
    if (description.includes('Adobe')) { icon = 'A'; bg = 'bg-[#ff0000]'; color = 'text-white'; }
    if (category === 'Withdrawal') { icon = 'W'; bg = 'bg-gray-700'; }

    const { data: newTx } = await supabase.from('transactions').insert({
      user_id: userId,
      name: description,
      type: category,
      amount: -amount,
      status: 'Completed',
      icon,
      color,
      bg,
    }).select().single();

    if (newTx) {
      setTransactions(prev => [{
        id: newTx.id,
        name: newTx.name,
        date: new Date(newTx.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        type: category as TransactionType,
        amount: -amount,
        status: 'Completed',
        icon: newTx.icon,
        color: newTx.color,
        bg: newTx.bg,
      }, ...prev]);
    }
    return true;
  }, [userId, walletBalance]);

  const addSubscription = useCallback(async (sub: Omit<Subscription, 'id'>) => {
    if (!userId) return;
    const { data: newSub } = await supabase.from('subscriptions').insert({
      user_id: userId,
      name: sub.name,
      plan: sub.plan,
      price: sub.price,
      renewal_date: sub.renewalDate,
      icon: sub.icon,
      color: sub.color,
      bg: sub.bg,
    }).select().single();

    if (newSub) {
      setActiveSubscriptions(prev => [{
        id: newSub.id,
        name: newSub.name,
        plan: newSub.plan,
        price: newSub.price,
        renewalDate: newSub.renewal_date,
        icon: newSub.icon,
        color: newSub.color,
        bg: newSub.bg,
      }, ...prev]);
    }
  }, [userId]);

  const addListing = useCallback(async (listing: Omit<Listing, 'id' | 'timestamp'>) => {
    if (!userId) return;
    const { data: newListing } = await supabase.from('listings').insert({
      seller_id: userId,
      name: listing.name,
      plan: listing.plan,
      price: listing.price,
      cycle: listing.cycle,
      slots: listing.slots,
      billing: listing.billing,
      icon: listing.icon,
      color: listing.color,
      bg: listing.bg,
      verified: listing.verified ?? false,
      full: listing.full ?? false,
      category: listing.category,
      renewable: listing.renewable ?? true,
    }).select().single();

    if (newListing) {
      setMarketplaceListings(prev => [{
        id: newListing.id,
        name: newListing.name,
        plan: newListing.plan,
        price: newListing.price,
        cycle: newListing.cycle,
        slots: newListing.slots,
        billing: newListing.billing,
        icon: newListing.icon,
        color: newListing.color,
        bg: newListing.bg,
        verified: newListing.verified,
        full: newListing.full,
        watched: false,
        category: newListing.category,
        renewable: newListing.renewable,
        timestamp: new Date(newListing.created_at).getTime(),
        sellerId: newListing.seller_id,
      }, ...prev]);
    }
  }, [userId]);

  const markRead = useCallback(async (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    const notification = notifications.find(n => n.id === id) as any;
    if (notification?._uuid) {
      await supabase.from('notifications').update({ read: true }).eq('id', notification._uuid);
    }
  }, [notifications]);

  const markAllRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (userId) {
      await supabase.from('notifications').update({ read: true }).eq('user_id', userId);
    }
  }, [userId]);

  return (
    <UserContext.Provider value={{
      user,
      userId,
      walletBalance,
      transactions,
      activeSubscriptions,
      marketplaceListings,
      addListing,
      updateProfile,
      addToWallet,
      subtractFromWallet,
      addSubscription,
      login,
      logout,
      isLoading,
      notifications,
      markRead,
      markAllRead,
      refreshData,
    }}>
      {children}
    </UserContext.Provider>
  );
};