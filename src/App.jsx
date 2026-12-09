import { useContext, useState } from "react";
import { ThemeContext } from "./context/ThemeContext";
import { Navbar } from "./components/Navbar";
import { ArrayVisualiser } from "./components/ArrayVisualizer";
import { sortingAlgorithms } from "./sortingAlgorithms";

const ALGORITHM_NAMES = Object.keys(sortingAlgorithms);

export default function App() {
  const { theme } = useContext(ThemeContext);
  // the algorithm picked in the navbar tabs. the visualiser and the code panel follow it.
  const [algorithm, set_algorithm] = useState(ALGORITHM_NAMES[0]);

  return (
    <div data-theme={theme} className="font-sans">
      <Navbar algorithms={ALGORITHM_NAMES} selected={algorithm} onSelect={set_algorithm} />

      <div className="min-h-[92dvh] bg-base-200 p-0 w-full">
        <ArrayVisualiser algorithm={algorithm} />
      </div>
    </div>
  );
}
