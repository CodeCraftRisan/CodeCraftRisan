import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const { username } = JSON.parse(readFileSync("profile/config.json"));
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log("No token. Keeping local data for preview.");
  process.exit(0);
}
const query = `query($login:String!, $after:String){
 user(login:$login){
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
 }
 repositories(first:40,after:$after,privacy:PUBLIC,isFork:false,ownerAffiliations:[OWNER]){
 totalCount pageInfo{hasNextPage endCursor}
 nodes{name stargazerCount languages(first:50,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
 }
 }
}`;
const lang = {};
let after = null,
  user,
  stars = 0;
do {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: username, after } }),
  });
  if (!response.ok) throw Error("GitHub HTTP " + response.status);
  const { data, errors } = await response.json();
  if (errors) throw Error(errors.map((e) => e.message).join("; "));
  user = data.user;
  for (const repo of user.repositories.nodes) {
    stars += repo.stargazerCount;
    // Exclude the profile's generated SVGs from the language chart.
    if (repo.name.toLowerCase() === username.toLowerCase()) continue;
    for (const { size, node } of repo.languages.edges)
      lang[node.name] = (lang[node.name] || 0) + size;
  }
  const page = user.repositories.pageInfo;
  after = page.hasNextPage ? page.endCursor : null;
} while (after);
const c = user.contributionsCollection;
const snapshot = {
  followers: user.followers.totalCount,
  stats: [
    c.totalCommitContributions,
    c.totalPullRequestContributions,
    c.totalIssueContributions,
    stars,
    user.repositories.totalCount,
  ],
  lang,
  total: c.contributionCalendar.totalContributions,
  weeks: c.contributionCalendar.weeks.map((w) => w.contributionDays),
};
mkdirSync("profile/data", { recursive: true });
writeFileSync("profile/data/github.json", JSON.stringify(snapshot));
