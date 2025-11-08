"use client";
import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  return (
    <button
      onClick={() => router.back()}
      className="fixed z-40 top-4 left-4 rounded-full p-2 bg-orange-500 text-white shadow-lg hover:bg-orange-600 transition-colors dark:bg-gray-800 dark:text-orange-300 dark:hover:bg-gray-700"
      aria-label="Go back"
    >
      ⬅ Back
    </button>
  );
}
