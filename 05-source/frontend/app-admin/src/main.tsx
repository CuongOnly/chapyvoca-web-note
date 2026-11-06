/**
 * @file 05-source/frontend/app-admin/src/main.tsx
 * @purpose Khởi động console quản trị: token + nền thương hiệu, CSS riêng, render App
 * @exports -
 * @reuses @classplay/ui (tokens.css, base.css), app
 * @standards CC-12, SEC-10
 * @change openspec/changes/add-admin-console
 */
import "@classplay/ui/tokens.css";
import "@classplay/ui/base.css";
import "./admin.css";
import { createRoot } from "react-dom/client";
import { App } from "./app";

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");
createRoot(root).render(<App />);
