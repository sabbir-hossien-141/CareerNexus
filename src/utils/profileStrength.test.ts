import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProfileStrength } from './profileStrength';

test('Profile Strength: Empty profile gets 0 points and accurate missing items', () => {
  const result = calculateProfileStrength({});
  assert.equal(result.score, 0);
  assert.equal(result.percentage, 0);
  assert.equal(result.level, 'Needs Work');
  assert.ok(result.missingItems.length > 0);
  assert.ok(result.categories.every((c) => c.earned === 0));
});

test('Profile Strength: Full personal profile earns exactly 20 points', () => {
  const result = calculateProfileStrength({
    personalProfile: {
      headline: 'Senior Computer Science Student',
      bio: 'Enthusiastic full-stack engineer passionate about scalable systems and distributed databases.',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      university: 'Stanford University',
      major: 'Computer Science',
      targetRole: 'Software Engineer',
    },
  });

  const personalCat = result.categories.find((c) => c.id === 'personal');
  assert.ok(personalCat);
  assert.equal(personalCat?.earned, 20);
  assert.equal(personalCat?.status, 'complete');
  assert.equal(result.score, 20);
});

test('Profile Strength: Skills tiering accurately awards 8, 15, or 20 points', () => {
  // 1 skill -> 8 pts
  const oneSkill = calculateProfileStrength({
    skills: [{ name: 'TypeScript', proficiency: 'ADVANCED' }],
  });
  const skillCat1 = oneSkill.categories.find((c) => c.id === 'skills');
  assert.equal(skillCat1?.earned, 8);

  // 3 skills -> 15 pts (8 + 7)
  const threeSkills = calculateProfileStrength({
    skills: [
      { name: 'TypeScript' },
      { name: 'React' },
      { name: 'Node.js' },
    ],
  });
  const skillCat3 = threeSkills.categories.find((c) => c.id === 'skills');
  assert.equal(skillCat3?.earned, 15);

  // 5 skills -> 20 pts (8 + 7 + 5)
  const fiveSkills = calculateProfileStrength({
    skills: [
      { name: 'TypeScript' },
      { name: 'React' },
      { name: 'Node.js' },
      { name: 'PostgreSQL' },
      { name: 'Docker' },
    ],
  });
  const skillCat5 = fiveSkills.categories.find((c) => c.id === 'skills');
  assert.equal(skillCat5?.earned, 20);
  assert.equal(skillCat5?.status, 'complete');
});

test('Profile Strength: 100% All-Star profile calculation', () => {
  const completeProfile = calculateProfileStrength({
    personalProfile: {
      headline: 'Senior Computer Science Student & Full Stack Engineer',
      bio: 'Passionate software engineer building resilient web and cloud architectures with high performance.',
      phone: '+1 555-0199',
      location: 'Seattle, WA',
      university: 'State University of Technology',
      major: 'Computer Science',
      targetRole: 'Full Stack Engineer',
    },
    education: [
      {
        institution: 'State University of Technology',
        degree: 'B.S. in Computer Science',
        startDate: '2022-09-01',
      },
    ],
    skills: [
      { name: 'React' },
      { name: 'TypeScript' },
      { name: 'Node.js' },
      { name: 'PostgreSQL' },
      { name: 'Tailwind CSS' },
    ],
    projects: [
      {
        title: 'CareerNexus Platform',
        description: 'AI career management ecosystem',
        techStack: ['React', 'Express', 'PostgreSQL'],
        projectUrl: 'https://careernexus.edu',
        githubUrl: 'https://github.com/nexus/careernexus',
      },
      {
        title: 'Microservices Gateway',
        description: 'High throughput API reverse proxy',
        techStack: ['Node.js', 'Redis'],
      },
    ],
    certifications: [
      {
        name: 'AWS Certified Cloud Practitioner',
        issuingOrganization: 'Amazon Web Services',
      },
    ],
    careerGoals: [
      {
        targetRole: 'Full Stack Engineer',
        targetIndustry: 'Enterprise Software & Cloud AI',
      },
    ],
  });

  assert.equal(completeProfile.score, 100);
  assert.equal(completeProfile.percentage, 100);
  assert.equal(completeProfile.level, 'All-Star');
  assert.equal(completeProfile.missingItems.length, 0);
  assert.ok(completeProfile.categories.every((c) => c.earned === c.weight));
});
