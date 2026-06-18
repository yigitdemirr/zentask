/**
 * Connectivity hook (criteria 12 & 13).
 * Wraps @react-native-community/netinfo so screens can react to going
 * offline/online without each one subscribing manually.
 */
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useNetwork(): { isOnline: boolean } {
  // Assume online until proven otherwise so the first fetch isn't blocked.
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      // isInternetReachable can be null briefly; treat null as "still online".
      const online = Boolean(state.isConnected) && state.isInternetReachable !== false;
      setIsOnline(online);
    });
    return unsubscribe;
  }, []);

  return { isOnline };
}
