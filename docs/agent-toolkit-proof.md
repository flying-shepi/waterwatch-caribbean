# Agent Toolkit Proof — WaterWatch Caribbean

**Status: Completed 2026-12-30**

## Timeline (honest)

WaterWatch Caribbean was already built and deployed before the AWS Agent Toolkit was involved.
The toolkit skill was installed **after** that initial build and deployment, on 2026-12-30, and was
used for **deployment verification and a submission audit** — not for building the original app.
`aws-cli/2.44.11` was installed on the build machine for this purpose.

## Commands and real output

```
$ aws --version
aws-cli/2.44.11 Python/3.14.11 Linux/7.0.0-58-generic exe/x86_64.ubuntu.24

$ aws agent-toolkit add-skill --skill-name aws-amplify --region us-east-1
  Installed aws-amplify (v3) to Gemini CLI — ~/.agents/skills/.
  Installed aws-amplify (v3) to Pi — ~/.pi/agent/skills.

$ aws agent-toolkit list-installed-skills --region us-east-1
{
    "skills": [
        {
            "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
            "name": "aws-amplify",
            "path": "/home/hatch/.agents/skills/aws-amplify/SKILL.md"
        },
        {
            "agent": "Pi",
            "name": "aws-amplify",
            "path": "/home/hatch/.pi/agent/skills/aws-amplify/SKILL.md"
        }
    ]
}

$ aws agent-toolkit update-skill --skill-name aws-amplify --region us-east-1
aws-amplify is already up to date (v3).
```

## How the skill was used

1. **Read the installed skill** at `~/.agents/skills/aws-amplify/SKILL.md`.
2. **Project classification** — the skill's guidance classifies WaterWatch Caribbean as
   **Amplify Gen 2**, based on `amplify/backend.ts` + `amplify.yml` and the absence of
   `amplify.jsonc`.
3. **Credential check** — the skill's check command
   `aws amplifygen3 app list` returned `AWS credentials not found` on this machine.
   No AWS credentials are stored here; the live deployment was done through the AWS console.
4. **Live deployment verification** — re-checked
   `https://waterwatch-caribbean-7oxxr0.amplify.app` on 2026-12-30: **HTTP 200**.
5. **Submission audit** — used the skill's checks to confirm the app's Amplify Gen 2 layout
   and deployment state before submitting.

## Safety note

This document contains no credentials, secrets, tokens, or AWS account IDs. The only AWS
artifact referenced is the public live URL above.
