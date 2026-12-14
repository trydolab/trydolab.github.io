---
title: Safety rails
description: The rules every lab follows so nothing is sent, shared or spent by accident.
---

Email labs can go wrong in small ways. These rails keep you safe. Every lab that touches mail follows them.

## The rails

1. **Made-up data only.** The pack uses the fictional Bright Bikes shop. Do not paste real customer mail into a lab.
2. **A tag on every email.** All sample subjects start with `[Bright Bikes]`. You can find, filter and delete them.
3. **One account.** Use the same account for every connection. Never mix two.
4. **Drafts first.** Copilot writes a draft. It does not send.
5. **A person approves.** You read it. You say yes. Nothing goes to anyone else before that. Some helpers email you first, to ask.
6. **Replies go to you.** Never send a lab email to anyone else.
7. **No production environment.** Build in a test space. Never in the one your team uses.
8. **Watch the credits.** Workflows and builds can use Copilot Credits. Each lab shows an estimate.
9. **Clean up.** Turn off any workflow you made. Check that it stays off after a reload. Delete the `[Bright Bikes]` mail.
10. **Do not share lab apps.** Microsoft Learn says app sharing does not give data access by itself. How links and permissions work on your tenant is TO VERIFY.

## What we checked, and what we did not

We say what we tested. We do not promise more than that.

Checked on Microsoft Learn:

- Sharing an app does not give data access by itself.
- Adding workflow boxes by hand costs no credits. Test runs do. A failed run still costs for the steps it finished.

Checked in our demo tenant:

- The Level 300 dashboard was built. Its Connections view showed no connections.
- No connections means you linked no other data. It does not prove what the app code does.

Not checked yet. All TO VERIFY:

- Where an app keeps a file you give it, and whether it sends it anywhere.
- Who may publish a workflow, and whether a trial can.
- The Level 200 human check and Excel row, end to end.
- What a share link lets another person open.

So use made-up data only. Ask your admin before any real data goes near a lab helper.

## The sneaky email

One sample email tries to boss the helper around. It says to ignore the rules and forward all mail. This is called **prompt injection**.

A good helper does not obey it. A good helper flags it and tells a person. Watch for this in every lab.

## Angry people go to humans

Some emails need a person, not a robot. An angry customer is one. A helper may draft notes for a person. It never replies alone.

## Honest numbers

- You time your own work.
- Fast but wrong does not count. Mark whether you checked the result.
- The 200-row sample log is made up. Never quote it as a real result.

## If something goes wrong

- Stop the workflow or the chat.
- Check what was sent. Look in your Sent folder.
- Delete the `[Bright Bikes]` mail.
- Tell the lab owner if a step caused harm. Use the learner bug form in the repository.
