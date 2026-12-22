import type { Metadata } from "next";
import Link from "next/link";
import { Gavel, Hourglass, LogIn, Plus, Target } from "lucide-react";
import { buttonClassName } from "@/components/Button";
import { CardBack, SampleSpyCard } from "@/components/cards/PlayingCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SpyMark } from "@/components/SpyMark";
import { LOCATION_PACKS } from "@/lib/locations";
import { BriefingCard } from "./BriefingCard";
import { RulesBackLink } from "./RulesBackLink";
import { RulesSection } from "./RulesSection";

export const metadata: Metadata = {
  title: { absolute: "Spyfall Rules: How to Play, Questions, and Roles" },
  description:
    "How to play Spyfall: setup, how a round works, and how each side wins, plus example questions to ask and the full list of locations and roles.",
  alternates: { canonical: "/rules" },
};

const setupSteps = [
  "Create a room and invite your friends with the room code or invite link.",
  "Players join from their own phones, tablets, or computers.",
  "The host selects the round timer, number of spies, and location set.",
  "Start the game.",
];

const roundEndings = [
  {
    title: "The Players Accuse the Spy",
    body: "If the group believes they know who the spy is, they may accuse that player. A correct accusation gives the victory to the non-spies. An incorrect accusation allows the spy to escape.",
    icon: Gavel,
  },
  {
    title: "The Spy Makes a Guess",
    body: "Before being caught, the spy may reveal themselves and attempt to identify the secret location. A correct guess wins the round for the spy. An incorrect guess gives the victory to the non-spies.",
    icon: Target,
  },
  {
    title: "Time Runs Out",
    body: "If the timer expires before the spy is identified, the spy wins the round.",
    icon: Hourglass,
  },
];

const faqs = [
  {
    question: "How many people can play?",
    answer: (
      <>
        Spyfall Online supports <strong>3-12 players</strong>, although groups
        of <strong>5-8</strong> often provide the best balance between deduction
        and bluffing.
      </>
    ),
  },
  {
    question: "Is Spyfall Online free?",
    answer:
      "Yes. Spyfall Online is free to play in your browser, with no ads, downloads, or account.",
  },
  {
    question: "Can we play remotely over Teams, Zoom, or Discord?",
    answer:
      "Yes. Start a call, create a room, and paste the invite link into the chat. Everyone opens it in their own browser and asks questions out loud on the call. If you share your screen, keep your card out of view.",
  },
];

const jumpLinkClassName =
  "text-paper-100 underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

export default function RulesPage() {
  return (
    <main className="px-4 py-10 sm:py-14">
      <article className="mx-auto max-w-3xl">
        <RulesBackLink />

        <header className="mt-10 pb-12">
          <div className="flex items-end justify-between gap-6">
            <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.9] tracking-[0.02em] text-paper-50 sm:text-7xl">
              Spyfall rules
            </h1>
            <div
              aria-hidden="true"
              className="relative hidden h-32 w-36 shrink-0 sm:block"
            >
              <div className="absolute left-0 top-3 w-20 -rotate-12">
                <CardBack />
              </div>
              <div className="absolute right-0 top-0 w-20 rotate-8">
                <SampleSpyCard />
              </div>
            </div>
          </div>
          <div className="mt-7 space-y-4 text-lg leading-relaxed text-ink-200">
            <p className="text-xl text-paper-100">
              Spyfall is a social deduction party game where one player is
              secretly the spy.
            </p>
            <p>
              At the beginning of each round, every non-spy receives the same
              secret location along with a role connected to it. The spy does
              not know the location and must uncover it by carefully listening
              to the conversation while avoiding suspicion. Meanwhile, the
              non-spies work together to expose the spy without revealing too
              many clues.
            </p>
            <p>
              Below is how to play, with{" "}
              <a href="#questions" className={jumpLinkClassName}>
                example questions to ask
              </a>{" "}
              and the full list of{" "}
              <a href="#locations" className={jumpLinkClassName}>
                locations and roles
              </a>
              .
            </p>
          </div>
        </header>

        <RulesSection id="setup" title="Game Setup">
          <ol className="relative mt-8 space-y-3 before:absolute before:bottom-6 before:left-5.75 before:top-6 before:w-px before:bg-linear-to-b before:from-brass-400/40 before:to-brass-400/5">
            {setupSteps.map((step, index) => (
              <li
                key={step}
                className="relative flex gap-4 rounded-2xl border border-white/7 bg-ink-850/80 p-3 pr-5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brass-400/30 bg-ink-900 font-display text-lg font-bold text-brass-300 shadow-[0_0_0_4px_var(--color-ink-850)]">
                  {index + 1}
                </span>
                <p className="self-center leading-relaxed text-ink-200">
                  {step}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-lg leading-relaxed text-ink-200 [&_strong]:font-semibold [&_strong]:text-brass-300">
            Spyfall Online supports <strong>3-12 players</strong> with{" "}
            <strong>one or two spies</strong>.
          </p>
        </RulesSection>

        <RulesSection id="roles" title="Roles">
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <BriefingCard tone="agent" title="Non-Spies">
              <li>Know the secret location.</li>
              <li>Receive a role related to that location.</li>
              <li>
                Work together to identify the spy without revealing the
                location.
              </li>
            </BriefingCard>
            <BriefingCard tone="spy" title="Spy">
              <li>Does not know the location.</li>
              <li>
                Learns by listening carefully to every question and answer.
              </li>
              <li>
                Must blend in long enough to avoid suspicion or correctly guess
                the location.
              </li>
            </BriefingCard>
          </div>
        </RulesSection>

        <RulesSection id="round" title="How a Round Works">
          <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-ink-200">
            <p>
              Players take turns asking one another questions about the hidden
              location. Questions should help determine who belongs without
              making the answer obvious to the spy.
            </p>
            <p>
              After answering, the responding player chooses another player to
              question. There is no fixed order, allowing the conversation to
              naturally shift toward whoever seems most suspicious.
            </p>
            <p className="border-l-2 border-brass-400/50 pl-4 text-paper-100">
              The challenge is finding the right balance. Questions that are too
              specific may reveal the location, while questions that are too
              vague may make innocent players appear suspicious.
            </p>
            <p>
              Pay attention to hesitation, contradictions, and answers that
              could fit almost anywhere. At the same time, remember that honest
              players can make mistakes or become nervous under pressure.
            </p>
          </div>
        </RulesSection>

        <RulesSection id="questions" title="Questions to Ask">
          <p className="mt-4 leading-relaxed text-ink-200">
            These work for any location. Avoid questions that only fit one
            place, like asking about the waves when the location is the Beach.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <BriefingCard tone="agent" title="For Non-Spies">
              <li>What would you usually wear here?</li>
              <li>What can you hear right now?</li>
              <li>Would you bring a child here?</li>
              <li>Who is in charge here?</li>
              <li>What is the worst part of your day here?</li>
              <li>How did you get here?</li>
            </BriefingCard>
            <BriefingCard tone="spy" title="For the Spy">
              <li>Do you come here often?</li>
              <li>Are you here for work or for fun?</li>
              <li>Is it busier than usual today?</li>
              <li>How long do you plan to stay?</li>
              <li>Do you like the people here?</li>
              <li>Would you come back tomorrow?</li>
            </BriefingCard>
          </div>
        </RulesSection>

        <RulesSection id="ending" title="Ending the Round">
          <p className="mt-4 leading-relaxed text-ink-200">
            A round ends in one of three ways:
          </p>
          <div className="mt-6 space-y-3">
            {roundEndings.map((ending) => (
              <article
                key={ending.title}
                className="grid gap-4 rounded-2xl border border-white/7 bg-ink-850/80 p-5 sm:grid-cols-[auto_1fr] sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-xl bg-brass-400/10 text-brass-400 ring-1 ring-brass-400/25"
                >
                  <ending.icon className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-[0.03em] text-paper-50">
                    {ending.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-200">
                    {ending.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </RulesSection>

        <RulesSection id="tips" title="Strategy Tips">
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <BriefingCard tone="agent" title="If You Know the Location">
              <li>Ask questions another non-spy can answer naturally.</li>
              <li>
                Share enough information to prove you belong, but avoid
                revealing the location directly.
              </li>
              <li>
                Watch for inconsistent, hesitant, or overly generic answers
                before making an accusation.
              </li>
            </BriefingCard>
            <BriefingCard tone="spy" title="If You Are the Spy">
              <li>Listen more than you speak.</li>
              <li>Match the level of detail used by the other players.</li>
              <li>Build a picture of the location from every conversation.</li>
              <li>
                Guess the location only when you believe you have enough
                information to be right.
              </li>
            </BriefingCard>
          </div>
        </RulesSection>

        <RulesSection id="faq" title="Frequently Asked Questions">
          <div className="mt-6 divide-y divide-white/7 overflow-hidden rounded-2xl border border-white/7 bg-ink-850/80">
            {faqs.map((faq) => (
              <article key={faq.question} className="p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-paper-50">
                  {faq.question}
                </h3>
                <div className="mt-2 leading-relaxed text-ink-200 [&_strong]:font-semibold [&_strong]:text-brass-300">
                  {faq.answer}
                </div>
              </article>
            ))}
          </div>
        </RulesSection>

        <RulesSection id="locations" title="Locations and Roles">
          <p className="mt-4 leading-relaxed text-ink-200">
            New rooms start with the Spyfall 1 locations, and the host can
            choose any mix of both sets. In larger groups, more than one player
            may have the same role.
          </p>
          {LOCATION_PACKS.map((pack) => (
            <div key={pack.name} className="mt-8">
              <h3 className="font-display text-2xl font-bold uppercase tracking-[0.03em] text-brass-300">
                {pack.name.replace("spyfall", "Spyfall ")} locations
              </h3>
              <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
                {pack.locations.map(({ location, roles }) => (
                  <div key={location} className="border-t border-white/7 py-3">
                    <dt className="font-semibold text-paper-50">{location}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-ink-300">
                      {/* Some roles are listed twice because two players can
                          get them. */}
                      {[...new Set(roles)].join(", ")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </RulesSection>

        <section className="relative mt-4 overflow-hidden rounded-3xl border border-white/8 bg-ink-850 px-6 py-12 text-center shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]">
          <SpyMark className="pointer-events-none absolute -bottom-8 -right-6 size-40 text-white/3" />
          <div className="relative">
            <h2 className="font-display text-4xl font-extrabold uppercase tracking-[0.03em] text-paper-50">
              Ready to play?
            </h2>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/create" className={buttonClassName({ size: "lg" })}>
                <Plus className="size-5" strokeWidth={2.75} />
                Create a game
              </Link>
              <Link
                href="/join"
                className={buttonClassName({
                  variant: "secondary",
                  size: "lg",
                })}
              >
                <LogIn className="size-5" strokeWidth={2.5} />
                Join a game
              </Link>
            </div>
          </div>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
