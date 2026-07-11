import { createEffect, createState } from "./signal";

const Demo = ({ initialCount = 0 }: { initialCount?: number } = {}) => {
  const [count, setCount] = createState(initialCount);

  const handleOnClick = () => {
    setCount((prev) => prev + 1);
  };

  const node = document.createElement("div");

  const button = document.createElement("button");
  button.textContent = "Click me";

  button.addEventListener("click", handleOnClick);
  node.appendChild(button);

  const p = document.createElement("p");

  createEffect(() => {
    p.textContent = `Count: ${count()}`;
  });

  node.appendChild(p);

  return node;
};

export default Demo;
