/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { trackVisit } from './utils/trackVisit';
import { Landing } from './components/Landing';
import { SmartFishingAssistant } from './components/SmartFishingAssistant';

export default function App() {
  useEffect(() => {
    trackVisit('/');
  }, []);

  return (
    <>
      <Landing />
      <SmartFishingAssistant />
    </>
  );
}
