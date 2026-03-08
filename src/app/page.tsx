import { BlackjackTable } from "@/components/game/BlackjackTable";

export default function Home() {
  return (
    <>
      <div className="bg-grid-animated" aria-hidden />
      <main className="min-h-screen flex flex-col items-center justify-center p-4 relative">
        <BlackjackTable />
      </main>
    </>
  );
}
