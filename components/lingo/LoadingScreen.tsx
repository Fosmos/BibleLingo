import Link from "next/link";

interface LoadingScreenProps {
  message: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-lb-ground px-6 text-center font-body font-bold text-lb-muted">
      <p>{message}</p>
      <Link href="/" className="font-black text-lb-blue">
        Back home
      </Link>
    </div>
  );
}
