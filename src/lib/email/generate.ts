import type { SavedProfile } from "@/lib/profile/repository";
import type { getFounder } from "@/lib/startups/repository";

type FounderRecord = NonNullable<ReturnType<typeof getFounder>>;

export type GroundedDraft = { subject: string; body: string; modelMode: "ollama-structured" | "grounded-template"; evidence: string[] };

function firstName(fullName: string) { return cleanText(fullName).split(/\s+/)[0] || "there"; }
function lowercaseFirst(value: string) { return value ? value[0].toLocaleLowerCase() + value.slice(1) : value; }
function removeTrailingPunctuation(value: string) { return value.replace(/[.!?\s]+$/, ""); }

function cleanText(value: string) {
  return value.normalize("NFKC")
    .replace(/\u00e2\u20ac[\u0080-\u00bf]/gu, " ")
    .replace(/[\u2500-\u25FF\uE000-\uF8FF\uFFFD]/gu, " ")
    .replace(/[\u0000-\u001F\u007F-\u009F]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function stripYearTail(value: string) {
  return cleanText(value)
    .replace(/\s+(?:19|20)\d{2}(?:\s*(?:[-\u2013\u2014]|to)\s*(?:19|20)\d{2})?(?:\s*\(?expected\)?)?$/iu, "")
    .replace(/\s+(?:19|20)\d{2}$/iu, "")
    .trim();
}

function normalizedEducation(profile: SavedProfile) {
  const education = profile.education.find((item) => item.institution || item.degree);
  if (!education) return { phrase: "", institution: "", status: "" };

  const institution = stripYearTail(education.institution)
    .replace(/\s*\(?expected\)?$/iu, "")
    .replace(/^Indian Institute of Technology\s+/iu, "IIT ")
    .trim();
  let degree = stripYearTail(education.degree).replace(/\s+(?:at|from)\s+.*$/iu, "").trim();
  degree = degree
    .replace(/^(?:Bachelor(?:'s)?(?: of Science| of Technology)?|B\.?Sc\.?|B\.?Tech\.?|B\.?E\.?|M\.?Sc\.?|M\.?Tech\.?|M\.?E\.?|Master(?:'s)?(?: of Science| of Technology)?)\s*(?:in|,|:|-)?\s*/iu, "")
    .replace(/\s+/gu, " ")
    .trim();

  const yearMatches = `${education.institution} ${education.degree}`.match(/\b(?:19|20)\d{2}\b/gu) ?? [];
  const textYear = yearMatches.length ? Number(yearMatches.at(-1)) : null;
  const graduationYear = textYear ?? education.graduationYear;
  const summary = cleanText(profile.summary).toLocaleLowerCase();
  const currentYear = new Date().getFullYear();
  const student = summary.includes("student") || Boolean(graduationYear && graduationYear >= currentYear);
  const finalYear = /final[- ]year|last[- ]year|fourth[- ]year/iu.test(summary)
    || Boolean(graduationYear && graduationYear >= currentYear && graduationYear <= currentYear + 1);

  if (student) {
    const subject = degree ? `${degree} student` : "student";
    return { phrase: `a ${finalYear ? "final-year " : ""}${subject}${institution ? ` at ${institution}` : ""}`, institution, status: "student" };
  }
  const status = graduationYear && graduationYear < currentYear ? "graduate" : "";
  if (degree && institution) return { phrase: `I studied ${degree} at ${institution}`, institution, status };
  if (degree) return { phrase: `I studied ${degree}`, institution, status };
  return { phrase: institution ? `I studied at ${institution}` : "", institution, status };
}

function shorten(value: string, max = 150) {
  const text = removeTrailingPunctuation(cleanText(value));
  if (text.length <= max) return text;
  const shortened = text.slice(0, max - 1).replace(/\s+\S*$/u, "").trim();
  return `${shortened}...`;
}

function projectSentence(nameValue: string, descriptionValue: string, second: boolean) {
  const name = removeTrailingPunctuation(cleanText(nameValue));
  let description = shorten(descriptionValue);
  const actionInName = name.match(/^(?:i\s+)?(built|developed|created|designed|implemented|engineered|launched|made)\s+(.+)$/iu);
  if (actionInName) {
    const subject = second ? "I also" : "I";
    return `${subject} ${actionInName[1].toLocaleLowerCase()} ${removeTrailingPunctuation(cleanText(actionInName[2]))}.`;
  }
  description = description.replace(/^[^\p{L}\p{N}]+(?=(?:i\s+)?(?:built|developed|created|designed|implemented|engineered|launched|made)\b)/iu, "");
  description = description.replace(/^(?:(?:i\s+)?(?:built|developed|created|designed|implemented|engineered|launched|made)\s+)+/iu, "");
  const intro = second ? "I also built" : "I've built";
  if (!description) return `${intro} ${name}.`;

  const phrase = lowercaseFirst(description);
  if (/^(?:a|an|the)\s/iu.test(phrase)) return `${intro} ${name}, ${phrase}.`;
  if (/^(?:to|with|using|for|via|on|in)\b/iu.test(phrase)) return `${intro} ${name} ${phrase}.`;
  if (/\b(?:reports|dashboards|tools|apps|websites|platforms|services|systems|applications|products|features|projects|solutions)$/iu.test(phrase)) return `${intro} ${name} for ${phrase}.`;
  const article = /^(?:[aeiou]|ai\b|api\b|aws\b|html\b|sql\b)/iu.test(phrase) ? "an" : "a";
  return `${intro} ${name}, ${article} ${phrase}.`;
}

function selectedProjects(profile: SavedProfile, person: FounderRecord) {
  const signals = [...person.startup.productTags, ...person.expertiseTags, ...profile.skills.map((item) => item.label)]
    .map(cleanText)
    .filter((signal) => signal.length >= 3);
  const ranked = profile.projects.map((project, index) => {
    const text = `${project.name} ${project.description}`.toLocaleLowerCase();
    const relevance = signals.filter((signal) => text.includes(signal.toLocaleLowerCase())).length;
    return { project, relevance, index };
  }).sort((a, b) => b.relevance - a.relevance || a.index - b.index);
  const relevant = ranked.filter((item) => item.relevance > 0).slice(0, 2);
  return (relevant.length ? relevant : ranked.slice(0, 1)).map(({ project }) => project).filter((project) => cleanText(project.name));
}

function roleLabel(value: string | undefined) {
  const role = cleanText(value ?? "");
  const simple: Record<string, string> = {
    software: "software engineering",
    "software engineer": "software engineering",
    "software developer": "software development",
    backend: "backend engineering",
    "backend developer": "backend development",
    frontend: "frontend engineering",
    "frontend developer": "frontend development",
    fullstack: "full-stack engineering",
    "full stack": "full-stack engineering",
    "full stack developer": "full-stack development",
    ai: "AI engineering",
    ml: "machine-learning engineering",
  };
  return simple[role.toLocaleLowerCase()] ?? role.toLocaleLowerCase();
}

function relevantSkills(profile: SavedProfile, person: FounderRecord) {
  const signals = [...person.startup.productTags, ...person.expertiseTags].map((item) => cleanText(item).toLocaleLowerCase());
  return profile.skills
    .filter((item) => item.kind !== "interest")
    .map((item) => cleanText(item.label))
    .filter((label, index, all) => label && all.findIndex((candidate) => candidate.toLocaleLowerCase() === label.toLocaleLowerCase()) === index)
    .filter((label) => signals.some((signal) => signal.includes(label.toLocaleLowerCase()) || label.toLocaleLowerCase().includes(signal)))
    .slice(0, 2);
}

function personalizedParts(profile: SavedProfile, person: FounderRecord) {
  const education = normalizedEducation(profile);
  const projects = selectedProjects(profile, person);
  const workLinks = [...new Set([profile.portfolioUrl, ...profile.projects.map((project) => project.url.trim())].filter(Boolean))].slice(0, 3);
  const company = cleanText(person.startup.name);
  const product = shorten(person.startup.productDescription, 190);
  const role = roleLabel(profile.preferredRoles[0]);
  const intro = `I'm ${cleanText(profile.fullName)}${education.phrase ? (education.phrase.startsWith("I studied") ? `. ${education.phrase}` : `, ${education.phrase}`) : ""}.`;
  const work = projects.map((project, index) => projectSentence(project.name, project.description, index > 0));
  const experience = profile.experience.find((item) => item.title || item.company);
  if (!work.length) {
    if (experience) {
      work.push(`My recent experience includes ${[cleanText(experience.title), cleanText(experience.company)].filter(Boolean).join(" at ")}.`);
    } else {
      const skills = relevantSkills(profile, person);
      if (skills.length) work.push(`I've worked with ${skills.join(" and ")}.`);
    }
  }
  const companyLine = product ? `I saw ${company}'s work on ${lowercaseFirst(product)}.` : `I saw the work ${company} is doing.`;
  const ask = role
    ? `I'm exploring ${role} opportunities at ${company}. Would you be open to a short conversation about where I could contribute?`
    : `I'm interested in contributing at ${company}. Would you be open to a short conversation about whether my background might be useful?`;
  const facts: Record<string, string> = { intro, ...Object.fromEntries(work.map((sentence, index) => [`work${index + 1}`, sentence])), company: companyLine, ask };
  const evidence = [
    ...(education.phrase ? [`Profile education: ${education.phrase.replace(/^a\s+/iu, "")}`] : []),
    ...(role ? [`Profile role: ${role}`] : []),
    ...projects.map((project) => `Profile project: ${cleanText(project.name)}`),
    ...(experience ? [`Profile experience: ${[cleanText(experience.title), cleanText(experience.company)].filter(Boolean).join(" at ")}`] : []),
    ...relevantSkills(profile, person).map((skill) => `Profile skill: ${skill}`),
    ...(workLinks.length ? [`Profile work links: ${workLinks.join(", ")}`] : []),
    `Company source: ${company} product description`,
    `Founder source: ${cleanText(person.position)} at ${company}`,
  ];
  return { facts, evidence, education, workLinks, company };
}

async function selectFactOrder(facts: Record<string, string>) {
  const base = Object.keys(facts);
  const baseUrl = process.env.OLLAMA_BASE_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:11434";
  const model = process.env.OLLAMA_MODEL;
  if (!model) return { factOrder: base, modelMode: "grounded-template" as const };
  try {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST", signal: AbortSignal.timeout(5000),
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: { type: "object", properties: { factOrder: { type: "array", items: { type: "string", enum: base } } }, required: ["factOrder"] },
        prompt: `Choose the natural order for these approved email parts. Return only JSON with factOrder, using only supplied IDs. Do not write or change the text. Keep intro first and ask last.\n${JSON.stringify(Object.entries(facts).map(([id, text]) => ({ id, text })))}`,
      }),
    });
    if (!response.ok) throw new Error("Ollama unavailable");
    const output = await response.json() as { response?: string };
    const parsed = JSON.parse(output.response ?? "{}") as { factOrder?: unknown };
    const selection = Array.isArray(parsed.factOrder) ? parsed.factOrder : [];
    const valid = selection.every((item) => typeof item === "string" && base.includes(item)) && new Set(selection).size === selection.length;
    if (!valid) throw new Error("Ollama returned unsupported fact IDs");
    const middle = base.filter((key) => key !== "intro" && key !== "ask");
    const orderedMiddle = [
      ...selection.filter((item): item is string => typeof item === "string" && middle.includes(item)),
      ...middle.filter((item) => !selection.includes(item)),
    ];
    return { factOrder: ["intro", ...orderedMiddle, "ask"], modelMode: "ollama-structured" as const };
  } catch {
    return { factOrder: base, modelMode: "grounded-template" as const };
  }
}

export async function generateGroundedDraft(profile: SavedProfile, person: FounderRecord): Promise<GroundedDraft> {
  const { facts, evidence, education, workLinks, company } = personalizedParts(profile, person);
  const { factOrder, modelMode } = await selectFactOrder(facts);
  const intro = facts.intro ?? `I'm ${cleanText(profile.fullName)}.`;
  const work = factOrder.filter((key) => key.startsWith("work")).map((key) => facts[key]).filter(Boolean).join(" ");
  const companyAndAsk = [facts.company, facts.ask].filter(Boolean).join(" ");
  const subject = education.institution && education.status
    ? `${education.institution} ${education.status} interested in ${company}`
    : education.institution
      ? `Interest in ${company} - ${education.institution}`
      : `Interested in ${company}`;
  const body = [
    `Hi ${firstName(person.fullName)},`,
    "",
    [intro, work].filter(Boolean).join(" "),
    "",
    companyAndAsk,
    "",
    "I've attached my resume for your reference.",
    ...(workLinks.length ? ["", `My work: ${workLinks.join(", ")}`] : []),
    "",
    "Thanks for your time!",
    "",
    "Best,",
    firstName(profile.fullName),
    ...(education.institution ? [education.institution] : []),
  ].join("\n");
  return { subject, body, modelMode, evidence };
}
