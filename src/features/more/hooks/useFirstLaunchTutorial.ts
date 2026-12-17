import { router, useRootNavigationState } from 'expo-router';
import { useEffect, useRef } from 'react';

import { loadPrefs } from '@/store/preferences';

/**
 * Opens the tutorial once, on the first launch after install. The tutorial screen saves `tutorialSeen`
 * when it is closed or skipped. Call it from the root layout.
 */
export function useFirstLaunchTutorial() {
  const navigationReady = useRootNavigationState()?.key !== undefined;
  const checked = useRef(false);

  useEffect(() => {
    if (!navigationReady || checked.current) return;
    checked.current = true;
    void loadPrefs().then((prefs) => {
      if (!prefs.tutorialSeen) router.push({ pathname: '/more/tutorial', params: { first: '1' } });
    });
  }, [navigationReady]);
}
