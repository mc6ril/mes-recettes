import { useEffect } from 'react';
import { useContainer } from './useContainer';

/** Écran allumé tant que le composant est affiché. */
export const useScreenAwake = () => {
  const { cookingDevice } = useContainer();
  useEffect(() => cookingDevice.keepAwake(), [cookingDevice]);
};
