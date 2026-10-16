"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="admin-login" id="main">
      <div>
        <h1>Something went wrong</h1>
        <p>The admin desk could not load. Check the database connection, then try again.</p>
        <button className="admin-button" type="button" onClick={() => reset()}>
          Try again
        </button>
      </div>
    </main>
  );
}
