import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
      <h1 className="text-3xl font-bold mb-4 max-w-xl text-balance sm:text-5xl">
        404 — Страница не найдена
      </h1>
      <p className="mb-6 max-w-md text-muted-text">
        Не получилось найти ресурс, который Вы искали :(
      </p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center justify-center px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent-hover transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Вернуться на главную
      </Link>
    </main>
  );
}
