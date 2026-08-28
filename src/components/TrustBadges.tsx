import { Leaf, Droplet, HeartHandshake, Rocket } from "lucide-react";

const FEATURES = [
  {
    icon: Leaf,
    title: "100% Preservative & Color Free",
    desc: "No artificial colors, no chemical preservatives — ever.",
  },
  {
    icon: Droplet,
    title: "Pure Cow Ghee & Native Spices",
    desc: "Wood-pressed oils, pure cow ghee, and native regional spices.",
  },
  {
    icon: HeartHandshake,
    title: "Authentic Grandmother Recipes",
    desc: "Time-honored methods passed down through generations.",
  },
  {
    icon: Rocket,
    title: "Small Batch Freshly Made",
    desc: "Made in small batches on order for maximum freshness.",
  },
];

export default function TrustBadges() {
  return (
    <section id="why" className="py-16 bg-sand">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-center text-3xl font-extrabold text-cocoa-900">
          Why <span className="text-terracotta-600">Thinpandam</span>?
        </h2>
        <p className="mt-2 text-center text-cocoa-800/70">
          Honest ingredients, honest taste — from our kitchen to yours.
        </p>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-cream p-6 border border-terracotta-100 shadow-sm hover:shadow-md transition-shadow"
            >
              <span className="inline-flex h-12 w-12 rounded-full bg-terracotta-100 text-terracotta-700 items-center justify-center">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-cocoa-900">{f.title}</h3>
              <p className="mt-1 text-sm text-cocoa-800/70">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
