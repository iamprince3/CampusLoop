export type Opportunity = {
  id: string;
  category: "Internship" | "Hackathon" | "Workshop" | "Competition" | "Certification" | "Campus activity" | "Project opportunity";
  title: string;
  description: string;
  deadline: string;
  eligibility: {
    branches?: string[];
    years?: string[];
    skills?: string[];
  };
  actionLabel: string;
  actionHref: string;
  requirements?: string[];
};

// Opportunities are intentionally empty until they are supplied by a verified source.
// The matching engine remains reusable for future, real opportunity records.
export const OPPORTUNITIES: Opportunity[] = [];

export type Recommendation = {
  id: string;
  type: "profile" | "project" | "event" | "opportunity";
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  actionLabel: string;
  actionHref: string;
  matchReason?: string;
};

// Branch name normalization for fuzzy matching
const BRANCH_ALIASES: Record<string, string> = {
  "cse": "Computer Science",
  "cs": "Computer Science",
  "computer science and engineering": "Computer Science",
  "information technology": "Computer Science",
  "it": "Computer Science",
  "ece": "Electronics",
  "electronics and communication": "Electronics",
  "electronics and telecommunication": "Electronics",
  "entc": "Electronics",
  "ee": "Electrical Engineering",
  "electrical": "Electrical Engineering",
  "me": "Mechanical Engineering",
  "mechanical": "Mechanical Engineering",
  "mech": "Mechanical Engineering",
};

function normalizeBranch(branch: string): string {
  const lower = branch.toLowerCase().trim();
  return (BRANCH_ALIASES[lower] || lower).toLowerCase().trim();
}

// Simple rule-based opportunity matching engine
export function matchOpportunity(
  opp: Opportunity,
  studentBranch: string,
  studentYear: string,
  studentSkills: string[],
  studentProjectsCount: number
): { matched: boolean; score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const normalizedBranch = normalizeBranch(studentBranch);

  // 1. Treat explicit branch and year eligibility as hard gates.
  const branches = opp.eligibility.branches?.filter((branch) => branch.trim()) || [];
  if (branches.length) {
    if (!normalizedBranch || !branches.some((branch) => normalizeBranch(branch) === normalizedBranch)) {
      return { matched: false, score: 0, reasons: [] };
    }
    score += 30;
    reasons.push(`Matches your branch: ${studentBranch}`);
  }

  // 2. Do not recommend a listing if the required study year is unknown or mismatched.
  const years = opp.eligibility.years?.map((year) => year.trim().toLowerCase()).filter(Boolean) || [];
  const normalizedYear = studentYear.trim().toLowerCase();
  if (years.length) {
    if (!normalizedYear || !years.includes(normalizedYear)) {
      return { matched: false, score: 0, reasons: [] };
    }
    score += 20;
    reasons.push(`Matches your year of study: ${studentYear}`);
  }

  // 3. Skills match
  if (opp.eligibility.skills && studentSkills.length > 0) {
    const matchedSkills = opp.eligibility.skills.filter((skill) =>
      studentSkills.some((s) => s.toLowerCase() === skill.toLowerCase())
    );
    if (matchedSkills.length > 0) {
      score += matchedSkills.length * 15;
      reasons.push(`Aligned with your skills: ${matchedSkills.join(", ")}`);
    }
  }

  // 4. Project boost
  if (studentProjectsCount > 0 && opp.category === "Internship") {
    score += 10;
    reasons.push("Boosted because you have active portfolio projects");
  }

  return {
    matched: score > 0,
    score,
    reasons,
  };
}

export function getCampusRecommendations(
  profile: {
    skills: string[] | null;
    bio: string | null;
    resume_url: string | null;
    avatar_url: string | null;
    branch: string | null;
    year: string | null;
    course: string | null;
  } | null,
  projects: {
    id: string;
    title: string;
    description: string | null;
    tech_stack: string[] | null;
    github_url: string | null;
    live_url: string | null;
  }[],
  upcomingEvents: {
    id: string;
    slug: string;
    title: string;
    registration_open: boolean;
  }[]
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  const studentSkills = profile?.skills || [];
  const studentBranch = profile?.branch || "";
  const studentYear = profile?.year || "";
  const studentProjectsCount = projects.length;

  /* ── 1. Profile Health Recommendations ── */
  if (!profile?.avatar_url) {
    recommendations.push({
      id: "rec-profile-avatar",
      type: "profile",
      title: "Upload a profile photo",
      description: "Adding an avatar personalizes your workspace and profile page.",
      priority: "Medium",
      actionLabel: "Upload photo",
      actionHref: "/profile",
    });
  }

  if (!profile?.resume_url) {
    recommendations.push({
      id: "rec-profile-resume",
      type: "profile",
      title: "Upload your resume PDF",
      description: "Upload a resume to enable match checking and team recruitment capabilities.",
      priority: "High",
      actionLabel: "Upload resume",
      actionHref: "/profile",
    });
  }

  if (!profile?.bio) {
    recommendations.push({
      id: "rec-profile-bio",
      type: "profile",
      title: "Write your bio",
      description: "Add a short bio to help recruiters and teammates understand your background.",
      priority: "Medium",
      actionLabel: "Update profile",
      actionHref: "/profile",
    });
  }

  if (studentSkills.length === 0) {
    recommendations.push({
      id: "rec-profile-skills",
      type: "profile",
      title: "Add your skills",
      description: "List your skills to unlock personalized opportunity matching.",
      priority: "High",
      actionLabel: "Add skills",
      actionHref: "/profile",
    });
  }

  if (!studentBranch) {
    recommendations.push({
      id: "rec-profile-branch",
      type: "profile",
      title: "Set your branch",
      description: "Specify your branch to receive opportunities matched to your field of study.",
      priority: "High",
      actionLabel: "Update profile",
      actionHref: "/profile",
    });
  }

  if (!studentYear) {
    recommendations.push({
      id: "rec-profile-year",
      type: "profile",
      title: "Set your current year",
      description: "Specify your year to filter opportunities that match your academic stage.",
      priority: "Medium",
      actionLabel: "Update profile",
      actionHref: "/profile",
    });
  }

  /* ── 2. Project Portfolio Recommendations ── */
  if (studentProjectsCount === 0) {
    recommendations.push({
      id: "rec-project-create",
      type: "project",
      title: "Create your first project",
      description: "Create a project showcase to share your technical code and prototypes.",
      priority: "High",
      actionLabel: "Create project",
      actionHref: "/projects/new",
    });
  } else {
    // Check if any project is missing a repository link
    const projectMissingRepo = projects.find((proj) => !proj.github_url);
    if (projectMissingRepo) {
      recommendations.push({
        id: `rec-project-repo-${projectMissingRepo.id}`,
        type: "project",
        title: "Add repository link",
        description: `Add a GitHub repository link to "${projectMissingRepo.title}" so others can see your code.`,
        priority: "Medium",
        actionLabel: "Edit project",
        actionHref: "/projects",
      });
    }
  }

  /* ── 3. Event Recommendations ── */
  if (upcomingEvents.length > 0) {
    // Recommend the next registration-open event
    const nextEvent = upcomingEvents.find((e) => e.registration_open);
    if (nextEvent) {
      recommendations.push({
        id: `rec-event-${nextEvent.id}`,
        type: "event",
        title: `Register for ${nextEvent.title}`,
        description: "Attend this upcoming workshop to learn new skills and connect with peers.",
        priority: "High",
        actionLabel: "Register event",
        actionHref: `/events/${nextEvent.slug}/register`,
      });
    }
  }

  /* ── 4. Opportunity Matching Recommendations ── */
  const scoredOpps = OPPORTUNITIES.map((opp) => {
    const match = matchOpportunity(
      opp,
      studentBranch,
      studentYear,
      studentSkills,
      studentProjectsCount
    );
    return { opp, match };
  })
    .filter((item) => item.match.matched)
    .sort((a, b) => b.match.score - a.match.score);

  // Take top 2 matching opportunities
  scoredOpps.slice(0, 2).forEach((item) => {
    recommendations.push({
      id: `rec-opp-${item.opp.id}`,
      type: "opportunity",
      title: `Recommended: ${item.opp.title}`,
      description: item.opp.description,
      priority: item.match.score >= 50 ? "High" : "Medium",
      actionLabel: item.opp.actionLabel,
      actionHref: `/opportunities#${item.opp.id}`,
      matchReason: item.match.reasons[0] || "Matches your campus profile",
    });
  });

  // Sort: High priority first, then Medium, then Low
  const priorityWeight = { High: 3, Medium: 2, Low: 1 };
  return recommendations.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
}
