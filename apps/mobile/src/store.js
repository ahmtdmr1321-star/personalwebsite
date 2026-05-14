import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const AUTH_KEY = 'mrdrive-auth';

export const useAppStore = create((set, get) => ({
  token: null,
  user: null,
  activeRide: null,
  incomingRides: [],
  driverLocation: null,
  loading: false,
  error: null,
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setActiveRide: (activeRide) => set({ activeRide }),
  setIncomingRides: (incomingRides) => set({ incomingRides }),
  setDriverLocation: (driverLocation) => set({ driverLocation }),
  setAuth: async (token, user) => {
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify({ token, user }));
    set({ token, user });
  },
  restoreAuth: async () => {
    const stored = await AsyncStorage.getItem(AUTH_KEY);
    if (!stored) {
      return;
    }
    const parsed = JSON.parse(stored);
    set({ token: parsed.token, user: parsed.user });
  },
  logout: async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    set({ token: null, user: null, activeRide: null, incomingRides: [], driverLocation: null });
  },
  mergeRide: (ride) => {
    const activeRide = get().activeRide?.id === ride.id ? ride : get().activeRide;
    const incomingRides = get().incomingRides.map((item) => (item.id === ride.id ? ride : item));
    set({ activeRide, incomingRides });
  }
}));
