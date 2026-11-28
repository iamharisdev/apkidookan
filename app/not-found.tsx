import Link from "next/link";
export default function NotFound() {
  return <div className="container-x py-24 text-center"><h1 className="text-5xl font-extrabold">404</h1><p className="mt-2 text-stone-500">Page nahi mila.</p><Link href="/" className="btn-primary mt-6">Home</Link></div>;
}
