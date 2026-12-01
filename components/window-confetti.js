import { startTransition, useEffect, useState } from "react";
import Confetti from "react-confetti";

function getWindowSize() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function WindowConfetti() {
  const [windowSize, setWindowSize] = useState(getWindowSize);

  useEffect(() => {
    function updateSize() {
      startTransition(() => setWindowSize(getWindowSize()));
    }
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <Confetti
      width={windowSize.width}
      height={windowSize.height}
      recycle={false}
      numberOfPieces={400}
    />
  );
}

export default WindowConfetti;
