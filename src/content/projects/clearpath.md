---
title: Clearpath
blurb: Find and plan your ucalgary courses
year: 2026
tags: [React, Vite, Tailwind, shadcn/ui, Supabase, PostgreSQL]
scene: path
order: 2
---

## Link

[cpsc471proj-three.vercel.app](https://cpsc471proj-three.vercel.app/)

The landing page has a short demo video, which is also [on YouTube](https://www.youtube.com/watch?v=cNr2Hy0pjTQ).

## Why we built it

Clearpath was our group project for CPSC 471, Database Management Systems, at the University of Calgary. Three of us built it, and we wanted it to be something we would use ourselves: a tool that helps us plan our courses.

The problem with the university calendar is that the information is scattered. To work out which courses are available to you, you have to go through several pages, and nothing keeps track of what you have already taken. I am a computer science major with five open options left, and the usual way to keep track of that is a mental note or a real notebook.

So we built a site that keeps that note for you. It knows which courses you have taken, which requirements they fill, and which courses are still open to you.

## How it works

Clearpath is a React app on Supabase, which handles sign-in and the Postgres database. You sign up, pick your program, and get five pages.

- **Dashboard.** Your progress toward graduation, the credits you have completed and what is coming up.
- **Planner.** Lay out your courses by semester and mark each one as planned, in progress, completed, withdrawn or dropped.
- **Degree requirements.** The requirement blocks for your program, with each one tracked as you complete courses.
- **Course catalog.** Search and filter every course in the University of Calgary calendar, more than 5,000 of them, each with its prerequisites and antirequisites. We exported the calendar as a CSV file and wrote a Python script to turn it into SQL inserts.
- **Interests.** Tell it what you like, for example astronomy or physics, and it uses those tags to suggest courses that fit.

There is also an admin side for creating programs, building their requirement blocks and editing course records.

Since this was a database course, most of the design work went into the schema. Thirteen tables connect students, programs, requirement blocks, planner semesters, courses and interest tags.

### What I worked on

- Importing every course from the University of Calgary calendar into our Supabase database.
- Planning the database schema.
- Much of the dashboard.
- The planner, where you move courses into your fall and winter semesters.
- The course catalog's filtering.
- The sign-in page.
- The interest tags.

## Results

We were pretty satisfied with it. It does what we set out to build, and there is clear room to make it better.

It is a prototype. It works, but it is not being updated or maintained.

## What I would change

- Maintain it, and update the course list regularly.
- Add more departments. Right now it only covers computer science majors.
- Improve the open option recommendations.
