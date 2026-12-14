# Where skills live in Copilot

Used in the skills lab, exercise 1. Facts checked on Microsoft Learn in December 2026.

## What is a skill?

A skill is a saved recipe for one job. It tells Copilot what to do and what not to do. Write it once. Test it before you trust it.
`SKILL.md` is the usual name of the recipe file when you install a skill. Markdown is plain text with marks for things like titles and lists.
At the top, `name` is the short label. `description` says what the skill does and when to use it. Those top lines are written in a form called YAML. A trigger is a request that fits the description.

A skill gives Copilot no new access. It can only use what you can already use.

## Skill, saved prompt or agent?

| Tool | Who starts it | Good for |
|---|---|---|
| Saved prompt | You send the same request again. | A short ask you repeat. |
| Installed skill | You pick it, or Copilot can pick it for a matching job. | A job with the same steps every time. |
| Agent | You ask a helper built for a job. | A helper with its own tools. Level 200 builds one. |

## Three places you can find skills

| Place | Who has it | Best for | Where to look |
|---|---|---|---|
| Copilot Cowork | You need a Microsoft 365 Copilot licence. Your admin must also put you in a spending policy that selects Cowork. | Jobs Cowork does for you, like drafts, files and meetings. | Find skills on the plugins page. Your own skill lives in OneDrive, in `Documents/Cowork/skills`. |
| Copilot Chat skills | People with Microsoft Copilot (Premium), not Copilot Chat (Basic). Your work account's rules may also block skills. | One job you ask for in chat again and again. | Look for more agents in Chat. Your organisation stores installed skill files for you. You do not browse to them. |
| Copilot Studio agent skills | People who build an agent with the Microsoft Copilot harness, a way to build that helper. Testing may use Copilot Credits. | A skill inside a helper that other people use. | Open the agent and look for skills on its build page. |

No access? Follow the recipe yourself in the pack. If you have basic Chat, paste the recipe like any other request. That does not install the skill.

## Skills Cowork already has

Cowork comes with skills. It loads them as it works. You can see which ones it used in small badges at the side.

Examples include Word, PDF, email and meetings. Your account may not show them all. Frontier access is for Cowork's built-in App skill, not a listed requirement for this custom skill exercise.

## Limits worth knowing (Cowork)

- Up to 50 custom skills.
- Up to 1 MB per `SKILL.md` file.
- Custom skills do not work in Cowork on a phone or tablet.
- To test a change, start a new conversation.
- Only upload skills from people you trust. A skill runs as instructions to the AI.

## Sources

- Use Copilot Cowork, Cowork skills: https://learn.microsoft.com/copilot/cowork/use-cowork#cowork-skills
- Customize Copilot Cowork: https://learn.microsoft.com/copilot/cowork/cowork-customize
- Build skills for Copilot Chat: https://learn.microsoft.com/plugins/build-copilot-chat-skills
- Create a skill in Copilot Studio: https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/skills-create
