import "./globals.css";
import Link from "next/link";
import { ReactNode } from "react";
import styles from "./layout.module.css";

export const metadata = {
  title: "Backlog風タスク管理",
  description: "担当者・期限・状態を厳密に扱う最小タスク管理"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body className={styles.body}>
        <header className={styles.header}>
          <div className={styles.brand}>Task Console</div>
          <nav className={styles.nav}>
            <Link href="/">タスク一覧</Link>
            <Link href="/tasks/new">新規登録</Link>
            <Link href="/assignees">担当者マスタ</Link>
          </nav>
        </header>
        <main className={styles.main}>{children}</main>
      </body>
    </html>
  );
}
