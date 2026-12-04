import {
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import costcoLogo from "./assets/tile_costco_white.svg";
import "./style.css";
import { TransactionCard } from "./Components/TransactionCard";
import { Button } from "./Components/Button";
import { ToggleSwitch } from "./Components/ToggleSwitch";
import { AccordionItem } from "./Components/AccordionItem";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Dialog } from "./Components/Dialog";
import { SegmentedControl } from "./Components/SegmentedControl";
import { SlideOverDrawer } from "./Components/SlideOverDrawer";
import { EnterpriseCard } from "./Components/EnterpriseCard";
import { Input } from "./Components/Input";
import {
  User,
  Eye,
  Mouse,
  ChevronDown,
  RotateCcw,
  Sun,
  Moon,
} from "lucide-react";
import { TransactionTable } from "./Components/TransactionTable";
import { DesignSystemSandbox } from "./DesignSystemSandbox";
import { cn } from "./utils/cn";
import nutIcon from "./assets/nut.svg";
import penIcon from "./assets/pen.svg";
import textIcon from "./assets/text.svg";
import groupSquareIcon from "./assets/group-square.svg";
import tdDesignSystemComponents from "./assets/td-design-system-components.svg";
import tdDesignSystemComponentsDark from "./assets/td-design-system-components-dark.svg";
import widgetGrid from "./assets/widget-grid.png";
import knotnot from "./assets/knotnot.png";

const SNAKE_COLUMNS = 20;
const SNAKE_ROWS = 12;

const createFood = (snake) => {
  const emptyCells = [];
  for (let y = 0; y < SNAKE_ROWS; y += 1) {
    for (let x = 0; x < SNAKE_COLUMNS; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        emptyCells.push({ x, y });
      }
    }
  }
  return emptyCells.length
    ? emptyCells[Math.floor(Math.random() * emptyCells.length)]
    : null;
};

function ComponentPlayground() {
  const [variant, setVariant] = useState("primary");
  const [state, setState] = useState("default");
  const [label, setLabel] = useState("Button");
  const [playgroundDark, setPlaygroundDark] = useState(false);

  const resetPlayground = () => {
    setVariant("primary");
    setState("default");
    setLabel("Button");
    setPlaygroundDark(false);
  };

  return (
    <section
      aria-labelledby="component-playground-title"
      className={cn(
        "mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-16",
        playgroundDark ? "dark" : "component-playground-light",
      )}
    >
      <div className="mb-6">
        <p className="mb-3 text-xs tracking-[0.18em] text-text-secondary">
          DEV MODE
        </p>
        <h3
          id="component-playground-title"
          className="text-2xl tracking-[0.04em] sm:text-3xl"
        >
          Component playground
        </h3>
      </div>

      <div className="grid overflow-hidden border border-border-disabled bg-bg-neutral-secondary md:grid-cols-[1fr_18rem]">
        <div className="flex min-h-72 items-center justify-center bg-bg-neutral-primary p-8">
          <Button
            label={label || "Button"}
            variant={variant}
            disabled={state === "disabled"}
          />
        </div>

        <div className="border-t border-border-disabled p-6 md:border-t-0 md:border-l">
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-xs tracking-[0.16em] text-text-secondary">
              PROPERTIES
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={playgroundDark}
                onClick={() => setPlaygroundDark((isDark) => !isDark)}
                className="inline-flex items-center gap-2 border border-border-disabled px-2.5 py-1.5 text-xs text-text-primary transition-colors hover:bg-bg-neutral-primary focus-visible:outline-2 focus-visible:outline-border-brand"
              >
                {playgroundDark ? (
                  <Sun aria-hidden="true" size={14} />
                ) : (
                  <Moon aria-hidden="true" size={14} />
                )}
                {playgroundDark ? "Light" : "Dark"}
              </button>
              <button
                type="button"
                onClick={resetPlayground}
                className="inline-flex items-center gap-2 border border-border-disabled px-2.5 py-1.5 text-xs text-text-primary transition-colors hover:bg-bg-neutral-primary focus-visible:outline-2 focus-visible:outline-border-brand"
              >
                <RotateCcw aria-hidden="true" size={14} />
                Reset
              </button>
            </div>
          </div>
          <label className="mb-5 block text-sm text-text-primary">
            Label
            <input
              type="text"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="mt-2 block w-full border border-border-disabled bg-bg-accent px-3 py-2 text-sm text-text-primary outline-none focus-visible:border-border-brand"
            />
          </label>
          <label className="mb-5 block text-sm text-text-primary">
            Variant
            <select
              value={variant}
              onChange={(event) => setVariant(event.target.value)}
              className="mt-2 block w-full border border-border-disabled bg-bg-accent px-3 py-2 text-sm text-text-primary outline-none focus-visible:border-border-brand"
            >
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
              <option value="tertiary">Tertiary</option>
              <option value="danger">Danger</option>
            </select>
          </label>
          <label className="block text-sm text-text-primary">
            State
            <select
              value={state}
              onChange={(event) => setState(event.target.value)}
              className="mt-2 block w-full border border-border-disabled bg-bg-accent px-3 py-2 text-sm text-text-primary outline-none focus-visible:border-border-brand"
            >
              <option value="default">Default</option>
              <option value="disabled">Disabled</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}

function SnakeGame() {
  const initialSnake = [
    { x: 8, y: 6 },
    { x: 7, y: 6 },
    { x: 6, y: 6 },
  ];
  const [snake, setSnake] = useState(initialSnake);
  const [food, setFood] = useState(() => createFood(initialSnake));
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const directionRef = useRef(direction);
  const directionQueueRef = useRef([]);
  const [status, setStatus] = useState("ready");
  const [score, setScore] = useState(0);

  const startGame = () => {
    const newSnake = [
      { x: 8, y: 6 },
      { x: 7, y: 6 },
      { x: 6, y: 6 },
    ];
    setSnake(newSnake);
    setFood(createFood(newSnake));
    directionRef.current = { x: 1, y: 0 };
    directionQueueRef.current = [];
    setDirection(directionRef.current);
    setScore(0);
    setStatus("playing");
  };

  const handleKeyDown = (event) => {
    const key = event.key.toLowerCase();
    if (key === "enter" || key === " ") {
      event.preventDefault();
      if (status !== "playing") startGame();
      return;
    }

    const nextDirection = {
      ArrowUp: { x: 0, y: -1 },
      w: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      s: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      a: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      d: { x: 1, y: 0 },
    }[event.key.length === 1 ? key : event.key];

    if (status === "playing" && nextDirection) {
      const currentDirection =
        directionQueueRef.current.at(-1) ?? directionRef.current;
      const isReverse =
        nextDirection.x === -currentDirection.x &&
        nextDirection.y === -currentDirection.y;
      const isSame =
        nextDirection.x === currentDirection.x &&
        nextDirection.y === currentDirection.y;
      if (isReverse || isSame) return;

      event.preventDefault();
      directionQueueRef.current.push(nextDirection);
    }
  };

  useEffect(() => {
    if (status !== "playing") return undefined;

    const timer = window.setInterval(() => {
      const nextDirection =
        directionQueueRef.current.shift() ?? directionRef.current;
      directionRef.current = nextDirection;
      setDirection(nextDirection);
      const currentDirection = directionRef.current;
      const head = snake[0];
      const nextHead = {
        x: head.x + currentDirection.x,
        y: head.y + currentDirection.y,
      };
      const ateFood = food?.x === nextHead.x && food?.y === nextHead.y;
      const body = ateFood ? snake : snake.slice(0, -1);
      const hitWall =
        nextHead.x < 0 ||
        nextHead.x >= SNAKE_COLUMNS ||
        nextHead.y < 0 ||
        nextHead.y >= SNAKE_ROWS;
      const hitSnake = body.some(
        (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
      );

      if (hitWall || hitSnake) {
        setStatus("over");
        return;
      }

      const nextSnake = [nextHead, ...body];
      setSnake(nextSnake);
      if (ateFood) {
        setScore((currentScore) => currentScore + 1);
        const nextFood = createFood(nextSnake);
        setFood(nextFood);
        if (!nextFood) setStatus("won");
      }
    }, 140);

    return () => window.clearInterval(timer);
  }, [direction, food, snake, status]);

  const occupiedCells = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const foodCell = food ? `${food.x},${food.y}` : null;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-text-primary">
        <span>Snake</span>
        <span>Score {score.toString().padStart(2, "0")}</span>
      </div>
      <div
        aria-label="Snake game. Press Enter or Space to start, then use arrow keys or WASD to move."
        aria-roledescription="game"
        className="relative grid aspect-[5/3] w-full grid-cols-20 grid-rows-12 overflow-hidden border border-border-neutral bg-bg-accent p-2 outline-none focus-visible:ring-2 focus-visible:ring-bg-brand"
        onClick={(event) => event.currentTarget.focus()}
        onKeyDown={handleKeyDown}
        role="application"
        tabIndex={0}
        style={{
          gridTemplateColumns: `repeat(${SNAKE_COLUMNS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${SNAKE_ROWS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: SNAKE_COLUMNS * SNAKE_ROWS }, (_, index) => {
          const x = index % SNAKE_COLUMNS;
          const y = Math.floor(index / SNAKE_COLUMNS);
          const cell = `${x},${y}`;
          const isSnake = occupiedCells.has(cell);
          const isFood = cell === foodCell;

          return (
            <span
              key={cell}
              className={
                isSnake
                  ? "m-px rounded-[2px] bg-bg-inverse"
                  : isFood
                    ? "m-px rounded-full bg-bg-inverse"
                    : ""
              }
            />
          );
        })}
        {status !== "playing" && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-bg-accent px-4 text-center text-text-primary">
            <span className="text-sm font-semibold uppercase tracking-[0.16em]">
              {status === "ready"
                ? "Ready?"
                : status === "won"
                  ? "You win!"
                  : "Game over"}
            </span>
            <span className="mt-2 text-xs text-text-secondary">
              Press Enter or Space {status === "ready" ? "to play" : "to restart"}
            </span>
            <span className="mt-2 text-xs text-text-secondary">Press arrow or WASD keys to steer</span>
          
          </div>
        )}
      </div>
    
    </div>
  );
}

function TiltSurface({
  children,
  className,
  style,
  tiltStrength = 18,
  ...props
}) {
  const surfaceRef = useRef(null);
  const rotateX = useSpring(useMotionValue(0), {
    stiffness: 180,
    damping: 18,
  });
  const rotateY = useSpring(useMotionValue(0), {
    stiffness: 180,
    damping: 18,
  });

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const bounds = surfaceRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    rotateX.set((0.5 - y) * tiltStrength);
    rotateY.set((x - 0.5) * tiltStrength);
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={surfaceRef}
      className={className}
      style={{
        ...style,
        rotateX,
        rotateY,
        transformPerspective: 800,
        transformStyle: "preserve-3d",
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      {...props}
    >
      {children}
    </motion.div>
  );
}

function App() {
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [revealedCharacters, setRevealedCharacters] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const wordSectionRef = useRef(null);
  const workSectionRef = useRef(null);
  const workPreviewRef = useRef(null);
  const { scrollYProgress: workPreviewProgress } = useScroll({
    target: workSectionRef,
    offset: ["start start", "end end"],
  });
  const workPreviewScale = useTransform(workPreviewProgress, [0, 0.5], [2, 1]);
  const widgetGridX = useTransform(
    workPreviewProgress,
    [0.5, 1],
    ["0%", "-51%"],
  );
  const firstWorkOpacity = useTransform(
    workPreviewProgress,
    [0.9, 0.98],
    [1, 0],
  );
  const secondWorkOpacity = useTransform(
    workPreviewProgress,
    [0.9, 0.98],
    [0, 1],
  );

  useEffect(() => {
    const updateRevealedCharacters = () => {
      const section = wordSectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollDistance = rect.height - window.innerHeight;
      const progress =
        scrollDistance > 0
          ? Math.min(1, Math.max(0, -rect.top / scrollDistance))
          : 0;

      setScrollProgress(progress);
      setRevealedCharacters(Math.floor(progress * 7));
    };

    updateRevealedCharacters();
    window.addEventListener("scroll", updateRevealedCharacters, {
      passive: true,
    });
    window.addEventListener("resize", updateRevealedCharacters);

    return () => {
      window.removeEventListener("scroll", updateRevealedCharacters);
      window.removeEventListener("resize", updateRevealedCharacters);
    };
  }, []);

  const concept = "Concept";
  const reality = "Reality";
  const label = revealedCharacters > 0 ? "to" : "from";
  const bracketProgress = Math.min(
    1,
    Math.max(0, (scrollProgress - 0.85) / 0.15),
  );

  const tableData = [
    {
      id: "TXN-8492",
      date: "Nov 18, 2026",
      merchant: "Direct Deposit - Payroll",
      category: "Income",
      status: "Completed",
      amount: 123.045,
    },
    {
      id: "TXN-8491",
      date: "Nov 17, 2026",
      merchant: "Cloud Infrastructure Hosting",
      category: "Software",
      status: "Completed",
      amount: -128.5,
    },
    {
      id: "TXN-8490",
      date: "Nov 17, 2026",
      merchant: "Interac e-Transfer — Rent",
      category: "Housing",
      status: "Pending",
      amount: -2100.0,
    },
    {
      id: "TXN-8489",
      date: "Nov 15, 2026",
      merchant: "Fresh Market Groceries",
      category: "Daily Spend",
      status: "Completed",
      amount: -94.25,
    },
  ];

  const handleConfirm = () => {
    setIsOpen(false);
  };
  return (
    <main
      className={`${dark ? "dark" : ""} min-h-screen bg-bg-accent transition-colors`}
    >
      {/* Dot grid background */}
       <div
        className={cn(
     
          "fixed inset-0",
          "bg-size-[40px_40px]",
          "bg-[radial-gradient(#d4d4d4_1px,transparent_1px)]",
          "dark:bg-[radial-gradient(#404040_1px,transparent_1px)]",
        )}
      />
      {/* TOP NAVIGATION BAR */}
      <header className="fixed z-50 flex w-screen items-center justify-between gap-4 border-b border-border-disabled p-4 backdrop-blur-md">
        <h1 className="text-md tracking-tight text-text-primary">JEONG P.</h1>
        <menu>
          <ul className="flex gap-6 text-text-primary">
            <li>
              <a href="#work">WORK</a>
            </li>
            {/* <li>
              <a href="#about">ABOUT</a>
            </li> */}
            <li>
              <a href="#contact">CONTACT</a>
            </li>
          </ul>
        </menu>
        <ToggleSwitch
          label={dark ? "Dark Mode" : "Light Mode"}
          onChange={() => setDark(!dark)}
        />
      </header>

      {/* HERO SECTION */}
      <section ref={wordSectionRef} className="relative h-[200vh]">
        <div className="sticky top-5 flex h-screen flex-col items-center justify-center gap-4">
          <TiltSurface
            aria-hidden="true"
            className="fixed md:top-75 md:left-75 top-75 left-20 z-40"
            style={{ x: `${scrollProgress * -100}vw` }}
            tiltStrength={32}
          >
            <img
              src={nutIcon}
              alt=""
              className="h-20 w-20 object-contain dark:invert"
            />
          </TiltSurface>
          <TiltSurface
            aria-hidden="true"
            className="fixed md:top-75 md:right-75 top-70 right-20 z-40"
            style={{ x: `${scrollProgress * 100}vw` }}
            tiltStrength={32}
          >
            <img
              src={penIcon}
              alt=""
              className="h-20 w-20 -rotate-45 object-contain dark:invert"
            />
          </TiltSurface>
          <TiltSurface
            aria-hidden="true"
            className="fixed md:bottom-50 md:left-50 bottom-40 left-20 z-40"
            style={{ x: `${scrollProgress * -100}vw` }}
            tiltStrength={32}
          >
            <img
              src={textIcon}
              alt=""
              className="h-20 w-20 rotate-45 object-contain dark:invert"
            />
          </TiltSurface>
          <TiltSurface
            aria-hidden="true"
            className="fixed md:right-50 md:bottom-50 right-20 bottom-50 z-40"
            style={{ x: `${scrollProgress * 100}vw` }}
            tiltStrength={32}
          >
            <img
              src={groupSquareIcon}
              alt=""
              className="h-20 w-20 object-contain dark:invert"
            />
          </TiltSurface>
          <span className="flex w-[4ch] justify-center text-2xl text-text-primary">
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
            >
              {label}
            </motion.span>
          </span>

          <motion.div 
            className="pointer-events-none fixed inset-x-6 bottom-6 z-40 flex items-end justify-between gap-4 text-xs text-text-primary sm:text-sm"
            style={{opacity: 1 - scrollProgress}}
          >
            <span>DESIGNER &amp; DEVELOPER</span>
            <span className="text-right">Canada | Remote Worldwide</span>
          </motion.div>

          <motion.div
            aria-label="Scroll down"
            className="pointer-events-none fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center text-text-primary"
            style={{ opacity: 1 - scrollProgress }}
          >
            <Mouse aria-hidden="true" className="h-6 w-6" />
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, 6, 0] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ChevronDown className="h-5 w-5" />
            </motion.span>
          </motion.div>

          <TiltSurface className="relative px-10 py-8 text-text-primary md:px-16 md:py-12">
            <motion.span
              aria-hidden="true"
              className="absolute top-0 -right-1 -left-1 h-1 origin-right bg-text-primary"
              style={{ scaleX: 1 - scrollProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute -right-1 bottom-0 -left-1 h-1 origin-left bg-text-primary"
              style={{ scaleX: 1 - scrollProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-1 bg-text-primary"
              style={{ opacity: 1 - bracketProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute top-0 right-0 bottom-0 w-1 bg-text-primary"
              style={{ opacity: 1 - bracketProgress }}
            />
            <span
              className="inline-flex text-7xl leading-none md:text-9xl"
              aria-label={revealedCharacters === 7 ? reality : concept}
            >
              {Array.from(concept).map((character, index) => (
                <motion.span
                  key={`${index}-${index < revealedCharacters ? "reality" : "concept"}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{ duration: 0.16 }}
                  className={`flex h-[1.2em] w-[0.75em] shrink-0 items-center justify-center ${
                    index < revealedCharacters
                      ? "bg-bg-brand text-text-on-brand"
                      : ""
                  }`}
                >
                  {index < revealedCharacters ? reality[index] : character}
                </motion.span>
              ))}
            </span>

            <motion.span
              aria-hidden="true"
              className="absolute -top-4 -left-4 h-8 w-8 border-4 border-text-primary bg-bg-accent"
              style={{ opacity: 1 - bracketProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute -top-4 -right-4 h-8 w-8 border-4 border-text-primary bg-bg-accent"
              style={{ opacity: 1 - bracketProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute -bottom-4 -left-4 h-8 w-8 border-4 border-text-primary bg-bg-accent"
              style={{ opacity: 1 - bracketProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute -right-4 -bottom-4 h-8 w-8 border-4 border-text-primary bg-bg-accent"
              style={{ opacity: 1 - bracketProgress }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 text-8xl leading-none md:text-[10rem]"
              style={{
                opacity: bracketProgress,
                scale: 0.8 + bracketProgress * 0.2,
              }}
            >
              {"{"}
            </motion.span>
            <motion.span
              aria-hidden="true"
              className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 text-8xl leading-none md:text-[10rem]"
              style={{
                opacity: bracketProgress,
                scale: 0.8 + bracketProgress * 0.2,
              }}
            >
              {"}"}
            </motion.span>
          </TiltSurface>
        </div>
      </section>
       {/* WORK SECTION */}
      <section
        ref={workSectionRef}
        id="work"
        className= "relative text-text-primary z-10"
      >
        <div className=" px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
          {/* 01 work */}
          <motion.div
            className="flex items-center px-6 py-24 sm:px-10 lg:px-16 lg:py-32"
            style={{ opacity: firstWorkOpacity }}
          >
            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[0.8fr_1.7fr] lg:gap-16">
              <div className="max-w-sm">
                <p className="mb-8 text-sm tracking-[0.18em] text-text-secondary">
                  01
                </p>
                <h2 className="text-4xl leading-[1.15] tracking-[0.08em] sm:text-5xl">
                  TD BANK
                  <br />
                  DESIGN
                  <br />
                  SYSTEM
                </h2>
                <p className="mt-10 max-w-xs text-base leading-snug text-text-secondary">
                  Design system from 0 → 1
                  <br />
                  500+ components
                  <br />
                  adopted by 100+ teams across Canada and the U.S.
                </p>
              </div>

              <div
                ref={workPreviewRef}
                className="aspect-[776/596] w-full max-w-3xl overflow-hidden border border-border-disabled bg-bg-accent p-3 sm:p-5 lg:p-8"
              >
                <motion.img
                  src={dark ? tdDesignSystemComponentsDark : tdDesignSystemComponents}
                  alt="TD Bank design system components, including form fields, buttons, notifications, cards, and navigation controls"
                  className="h-full w-full origin-center object-contain"
                  style={{ scale: workPreviewScale }}
                />
              </div>
            </div>
          </motion.div>
          {/* <ComponentPlayground /> */}
              {/* 02 work */}
          <motion.div
            id="work-realtime-earning"
            className="flex items-center px-6 py-24 sm:px-10 lg:px-16 lg:py-32"
            // style={{ opacity: secondWorkOpacity }}
          >
            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[0.8fr_1.7fr] lg:gap-16">
              <div className="max-w-sm">
                <p className="mb-8 text-sm tracking-[0.18em] text-text-secondary">
                  02
                </p>
                <h2 className="text-4xl leading-[1.15] tracking-[0.05em] sm:text-5xl">
                  Real-time earning widget

                  
                
                  
                </h2>
                <p className="mt-10 max-w-xs text-base leading-snug text-text-secondary">
                  From concept to shipment. An iOS app + widget to motivate ourselves during workdays  
                </p>
                <a
                  href="https://apps.apple.com/ca/app/motivcount-salary-tracker/id6670250582"
                  aria-label="Download on the App Store"
                  className="mt-10 inline-flex h-14 items-center gap-3 rounded-lg bg-bg-inverse px-4 text-white shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-8 w-8 fill-current text-text-quaternary "
                  >
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.21 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.79 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.09ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3c.29 2.58-2.34 4.5-3.74 4.25Z" />
                  </svg>
                  <span className="leading-none text-text-quaternary">
                    <span className="block text-[10px]">Download on the</span>
                    <span className="block text-xl tracking-tight">App Store</span>
                  </span>
                </a>
              </div>

              <div className="relative aspect-[776/596] w-full max-w-3xl overflow-hidden border border-border-disabled bg-bg-accent py-8">
                <div className="h-full w-full overflow-hidden">
                  <motion.img
                    src={widgetGrid}
                    alt="A grid of illustrated iOS earning widgets in colorful devices and card designs"
                    className="h-full w-auto max-w-none"
                    style={{ x: widgetGridX }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
          {/* 03 work */}
          <motion.div
            id="work-knotnot"
            className="flex items-center px-6 py-24 sm:px-10 lg:px-16 lg:py-32"
          >
            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[0.8fr_1.7fr] lg:gap-16">
              <div className="max-w-sm">
                <p className="mb-8 text-sm tracking-[0.18em] text-text-secondary">
                  03
                </p>
                <h2 className="text-4xl leading-[1.15] tracking-[0.05em] sm:text-5xl">
                  Knotnot - Conflicts Tracker
                </h2>
                <p className="mt-10 max-w-xs text-base leading-snug text-text-secondary">
                  A relationship tracker to log and monitor conflicts with partners, friends, or loved ones.
                </p>
                  <a
                  href="https://apps.apple.com/ca/app/knot-not-conflicts-tracker/id6753355545"
                  aria-label="Download on the App Store"
                  className="mt-10 inline-flex h-14 items-center gap-3 rounded-lg bg-bg-inverse px-4 text-white shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-8 w-8 fill-current text-text-quaternary "
                  >
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.21 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.79 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.09ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3c.29 2.58-2.34 4.5-3.74 4.25Z" />
                  </svg>
                  <span className="leading-none text-text-quaternary">
                    <span className="block text-[10px]">Download on the</span>
                    <span className="block text-xl tracking-tight">App Store</span>
                  </span>
                </a>
              </div>

              <div className="relative aspect-[776/596] w-full max-w-3xl overflow-hidden border border-border-disabled bg-bg-accent p-3 sm:p-5 lg:p-8">
                <img
                  src={knotnot}
                  alt="Knotnot mobile app screens showing a calendar and personal statistics"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer id="contact">
        <div className="relative z-10 bg-bg-accent px-6 pt-80 pb-8 sm:px-10 lg:px-16 border-t border-border-neutral/20">
          <div className="mx-auto grid max-w-7xl items-start gap-10 md:grid-cols-[1fr_1fr_1fr]">
            <div className="flex flex-col justify-between h-full" >
                <nav aria-label="Contact links" className="text-text-primary pt-8">
              <p className="mb-4 text-md tracking-[0.18em]">CONTACT ME</p>
              <ul className="flex flex-col gap-x-5 gap-y-2 text-md">
                <li>
                  <a
                    href="https://www.linkedin.com/in/baejeongtae/"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-bg-brand"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://dribbble.com/pzz"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-bg-brand"
                  >
                    Dribbble
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:peizhengze@gmail.com"
                    className="transition-colors hover:text-bg-brand"
                  >
                    Email
                  </a>
                </li>
              </ul>
            </nav>
            <span className="text-text-secondary text-xs uppercase">2026 jeong p.</span>
            </div>
           

            <div className="text-text-primary pt-8 justify-self-end">
              <p className="text-sm tracking-[0.18em]">THANKS FOR SCROLLING</p>
              <p className="mt-3 text-xs text-text-secondary/70">
                A little game for the way out.
              </p>
            </div>
           
            <SnakeGame />
          </div>
        </div>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
