/// <reference types="vite/client" />

declare module '*.json' {
  const value: { default: unknown };
  export default value;
}
