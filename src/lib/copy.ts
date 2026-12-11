import { SITE_ORIGIN } from "./site";
import { hashString } from "./typing";

export const SITE = {
  name: "LMCTFY",
  domain: "lmctfy.com",
  tagline: "Let me Claude that for you.",
  description:
    "Your friend asked you a question they could have asked an AI. Send them a link that types it out for them instead.",
  origin: SITE_ORIGIN,
  disclaimer:
    "Not affiliated with Anthropic, OpenAI, Google, xAI, Microsoft or Perplexity. Just deeply disappointed in all of us.",
} as const;

/** Closing lines shown after the answer. Deterministic per slug. */
const CLOSERS = [
  "That is the whole answer. You are welcome.",
  "You could have done that yourself. It would have taken about the same time.",
  "I typed {chars} characters so you would not have to.",
  "The input box was right there. It is always right there.",
  "Copy this. Send it back. End the thread.",
  "No follow-up questions. I can feel one coming.",
  "Consider this the last time I explain a search bar.",
  "It took me a few seconds. It will take them longer to read this.",
  "Not a judgement. Mostly.",
  "Somewhere, a text cursor is blinking, unused.",
  "This counts as helping. Technically it counts as helping.",
  "We both know they will ask you the next one anyway.",
  "The answer was free. The dignity cost extra.",
  "You have now been cc'd on your own replacement.",
  "Next time, send this before they finish typing.",
];

export function closerFor(slug: string, question: string): string {
  const pick = CLOSERS[hashString(slug) % CLOSERS.length];
  return pick.replace("{chars}", String(question.length));
}

/** Questions people actually forward to a human instead of a chatbot. */
export const DUMB_QUESTIONS = [
  "how do i exit vim",
  "is a hot dog a sandwich",
  "how do i center a div",
  "why is my code not working",
  "what does this error mean",
  "how do i screenshot on a mac",
  "is my phone hacked",
  "how do i unsend an email",
  "why is my wifi slow",
  "how do i delete facebook",
  "what is a pdf",
  "should i buy bitcoin",
  "how do i make a group chat",
  "why is my laptop hot",
  "how do i turn off caps lock",
  "what is the cloud",
] as const;

/** Small labels used around the app. Kept here so pages and llms.txt agree. */
export const COPY = {
  heroKicker: "for the friend who keeps asking you instead",
  heroSub:
    "Someone you know has a question they could have asked an AI in four seconds. They asked you instead, because asking a person is faster than typing, and because you answer. Type their question, pick a model, send one link. It does the looking for them, in front of them, so you can get back to your evening.",
  heroFootnote: "No signup. No server. No record of your friend's question existing anywhere.",
  composeLabel: "Their question, verbatim",
  composePlaceholder: "how do I center a div",
  demoNote: "Nothing leaves this browser until you press the button.",
  liveNote: "The real thing. The answer is generated once, baked into the link, and free to view.",
  liveCost: "One model call per link. Viewers cost nothing.",
  create: "Create the link",
  creating: "Asking on their behalf...",
  copy: "Copy link",
  copied: "Copied",
  open: "Open the preview",
  again: "Make another",
  nowYou: "Now go ask it yourself",
  elapsed: "seconds of their life this took",
  signPrompt: "sign the link so they know who sent it",
} as const;
