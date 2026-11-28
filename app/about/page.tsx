import { store } from "@/lib/config";
export const metadata = { title: "About" };
export default function About() {
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-3xl font-bold">About {store.name}</h1>
      <p className="mt-4 text-stone-700">{store.name} Lahore based online store hai jo quality wood products aur electrical items seedha aapke ghar tak pohanchata hai. Hum local karigaron se handcrafted furniture aur decor lete hain, aur trusted brands se electrical saman.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[["5,000+", "Happy customers"], ["18+", "Products"], ["50+", "Cities served"]].map(([n, l]) => (
          <div key={l} className="rounded-xl bg-white p-5 text-center shadow-sm"><p className="text-2xl font-extrabold text-brand-700">{n}</p><p className="text-sm text-stone-500">{l}</p></div>
        ))}
      </div>
    </div>
  );
}
