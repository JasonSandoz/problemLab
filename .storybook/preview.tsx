import type { Preview } from "@storybook/nextjs-vite";
import { JetBrains_Mono, Inter, Space_Grotesk } from "next/font/google";
import { useLayoutEffect, type ReactNode } from "react";
import "../src/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display-face",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
});

const fontVariables = [
  inter.variable,
  spaceGrotesk.variable,
  jetbrainsMono.variable,
].join(" ");

function ThemeCanvas({
  theme,
  children,
}: {
  theme: string;
  children: ReactNode;
}) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme =
      theme === "dark" ? "dark" : "light";
    document.documentElement.classList.add(
      inter.variable,
      spaceGrotesk.variable,
      jetbrainsMono.variable,
    );
  }, [theme]);

  return (
    <div
      id="primitive-canvas"
      className={`${fontVariables} bg-bg p-10 font-sans text-text`}
    >
      {children}
    </div>
  );
}

const preview: Preview = {
  initialGlobals: { theme: "light" },
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
  },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, context) => (
      <ThemeCanvas theme={String(context.globals.theme ?? "light")}>
        <Story />
      </ThemeCanvas>
    ),
  ],
};

export default preview;
