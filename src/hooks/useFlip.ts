import { useCallback, useState } from 'react';

export function useFlip() {
  const [flipped, setFlipped] = useState(false);
  const toggleFlip = useCallback(() => setFlipped(value => !value), []);
  return { flipped, setFlipped, toggleFlip };
}
