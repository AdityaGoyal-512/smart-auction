import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      // ——— Auth slice ———
      user: null,
      token: null,

      login: (userData, token) => {
        set({ user: userData, token });
      },

      logout: () => {
        set({ user: null, token: null, notifications: [] });
      },

      isAuthenticated: () => !!get().token,
      isAdmin: () => get().user?.role === 'admin',

      // ——— Auctions slice ———
      auctions: [],
      currentAuction: null,
      bids: [],

      setAuctions: (auctions) => set({ auctions }),

      setCurrentAuction: (auction) => set({ currentAuction: auction }),

      setBids: (bids) => set({ bids }),

      addBid: (bid) =>
        set((state) => ({
          bids: [bid, ...state.bids],
        })),

      updateAuctionPrice: (auctionId, currentPrice, highestBidder, bidCount) =>
        set((state) => ({
          currentAuction:
            state.currentAuction?._id === auctionId
              ? { ...state.currentAuction, currentPrice, highestBidder, bidCount }
              : state.currentAuction,
          auctions: state.auctions.map((a) =>
            a._id === auctionId ? { ...a, currentPrice, highestBidder, bidCount } : a
          ),
        })),

      updateAuctionStatus: (auctionId, status) =>
        set((state) => ({
          currentAuction:
            state.currentAuction?._id === auctionId
              ? { ...state.currentAuction, status }
              : state.currentAuction,
          auctions: state.auctions.map((a) =>
            a._id === auctionId ? { ...a, status } : a
          ),
        })),

      // ——— Notifications slice ———
      notifications: [],

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            { ...notification, id: Date.now(), read: false },
            ...state.notifications,
          ].slice(0, 50), // Keep last 50
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'auction-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);

export default useStore;
