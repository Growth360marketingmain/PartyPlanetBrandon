import { Mail } from "lucide-react";

const CommunityCTA = () => (
  <section className="mt-16 rounded-3xl bg-foreground text-background px-6 sm:px-10 py-12 sm:py-14">
    <div className="mx-auto max-w-2xl text-center">
      <Mail className="mx-auto h-6 w-6 opacity-80" />
      <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">Get the party planner.</h2>
      <p className="mt-3 text-sm sm:text-base text-background/75 leading-relaxed">
        Themes, checklists, exclusive launches and 10% off your first order — straight to your inbox.
      </p>
      <form
        className="mt-6 flex flex-col sm:flex-row gap-2 sm:gap-2 max-w-md mx-auto"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          type="email"
          required
          placeholder="you@email.com"
          className="flex-1 rounded-full bg-background/10 border border-background/20 px-5 py-3 text-sm text-background placeholder:text-background/50 focus:outline-none focus:border-background/50"
        />
        <button
          type="submit"
          className="rounded-full bg-background text-foreground px-6 py-3 text-sm font-semibold hover:opacity-90"
        >
          Subscribe
        </button>
      </form>
    </div>
  </section>
);

export default CommunityCTA;