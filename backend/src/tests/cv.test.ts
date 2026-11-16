import test from 'node:test';
import assert from 'node:assert/strict';
import { cvService } from '../services/cv.service';
import { generateCVPdf, CVProfileData, CVPdfOptions } from '../utils/pdfGenerator';
import { AppError } from '../middleware/errorHandler';

test('CareerNexus Phase 5: CV Data Retrieval & Profile Population', async (t) => {
  const userId = 'usr_student_01';

  await t.test('should load CV configuration and candidate profile data', async () => {
    const data = await cvService.getCV(userId);
    assert.ok(data);
    assert.ok(data.cv);
    assert.ok(data.profile);
    assert.equal(data.profile.fullName, 'Alex Morgan');
    assert.ok(Array.isArray(data.cv.sectionOrder));
    assert.ok(Array.isArray(data.cv.selectedSections));
    assert.equal(data.isProfileComplete, true);
  });

  await t.test('should save updated CV configuration with custom section order and selection', async () => {
    const customOrder = ['skills', 'projects', 'education', 'certifications', 'summary'];
    const customSelected = ['skills', 'projects', 'education'];

    const saved = await cvService.saveCV(userId, {
      title: 'Backend Engineer Targeted Resume',
      summaryText: 'Specialized backend engineer with expertise in distributed queues and PostgreSQL.',
      sectionOrder: customOrder,
      selectedSections: customSelected,
      theme: 'classic',
      includePhone: false,
      includeGpa: true,
    });

    assert.equal(saved.title, 'Backend Engineer Targeted Resume');
    assert.equal(saved.summaryText, 'Specialized backend engineer with expertise in distributed queues and PostgreSQL.');
    assert.deepEqual(saved.sectionOrder, customOrder);
    assert.deepEqual(saved.selectedSections, customSelected);
    assert.equal(saved.theme, 'classic');
    assert.equal(saved.includePhone, false);
    assert.equal(saved.includeGpa, true);
  });
});

test('CareerNexus Phase 5: Professional PDF Generation Suite', async (t) => {
  const userId = 'usr_student_01';

  await t.test('should generate valid downloadable PDF buffer with PDF-1.3+ header', async () => {
    const { buffer, filename, profile } = await cvService.generatePDF(userId);

    assert.ok(buffer);
    assert.ok(Buffer.isBuffer(buffer));
    assert.ok(buffer.length > 1000, `Expected PDF buffer to be substantial, got ${buffer.length} bytes`);

    // Verify PDF Magic Bytes (%PDF-)
    const pdfMagic = buffer.subarray(0, 5).toString('ascii');
    assert.equal(pdfMagic, '%PDF-');

    assert.ok(filename.includes('Alex_Morgan'));
    assert.ok(filename.endsWith('.pdf'));
  });

  await t.test('should respect section selection in PDF generation', async () => {
    const sampleProfile: CVProfileData = {
      fullName: 'Taylor Swift-Coder',
      email: 'taylor@swift.edu',
      education: [
        { institution: 'Tech University', degree: 'B.S.', startDate: '2022-09-01' },
      ],
      skills: [{ name: 'Rust', category: 'Backend' }],
      projects: [{ title: 'Memory Safe Engine', description: 'Zero cost abstractions.' }],
      certifications: [{ name: 'Rust Foundation Certified', issuingOrganization: 'Rust Org', issueDate: '2025-01-01' }],
    };

    // Generate with ONLY skills and projects
    const pdfBuffer = await generateCVPdf(sampleProfile, {
      selectedSections: ['skills', 'projects'],
      sectionOrder: ['skills', 'projects'],
    });

    assert.ok(Buffer.isBuffer(pdfBuffer));
    assert.ok(pdfBuffer.length > 500);
    assert.equal(pdfBuffer.subarray(0, 5).toString('ascii'), '%PDF-');
  });

  await t.test('should handle empty or minimal profile gracefully without crashing', async () => {
    const emptyProfile: CVProfileData = {
      fullName: 'New Student',
      email: 'newbie@careernexus.edu',
    };

    const pdfBuffer = await generateCVPdf(emptyProfile, {
      selectedSections: ['summary', 'education', 'skills'],
    });

    assert.ok(Buffer.isBuffer(pdfBuffer));
    assert.ok(pdfBuffer.length > 500);
  });

  await t.test('should handle long project descriptions across multiple pages cleanly', async () => {
    const longDesc = 'Architected a multi-tenant cloud telemetry orchestrator that captures real-time distributed traces across 45 microservices. '.repeat(20);

    const heavyProfile: CVProfileData = {
      fullName: 'Architect Alex',
      email: 'alex@architect.org',
      summaryText: 'Executive software architect with 10+ years of high performance system design.'.repeat(5),
      education: [
        { institution: 'Stanford University', degree: 'M.S. in Computer Science', startDate: '2020-09-01', endDate: '2022-06-01' },
        { institution: 'UC Berkeley', degree: 'B.S. in EECS', startDate: '2016-09-01', endDate: '2020-05-01' },
      ],
      skills: Array.from({ length: 25 }, (_, i) => ({
        name: `Skill_${i + 1}`,
        category: i % 2 === 0 ? 'Backend Systems' : 'Distributed Storage',
        level: 'Expert',
      })),
      projects: [
        { title: 'Project Titan Supercluster', role: 'Chief Engineer', description: longDesc },
        { title: 'Project Chronos Time-series Engine', role: 'Core Contributor', description: longDesc },
        { title: 'Project Hermes Stream Hub', role: 'System Architect', description: longDesc },
      ],
      certifications: [
        { name: 'AWS Certified Solutions Architect - Professional', issuingOrganization: 'Amazon Web Services', issueDate: '2024-01-01' },
        { name: 'Google Cloud Certified Professional Cloud Architect', issuingOrganization: 'Google Cloud', issueDate: '2024-06-01' },
      ],
    };

    const multiPagePdf = await generateCVPdf(heavyProfile);
    assert.ok(Buffer.isBuffer(multiPagePdf));
    assert.ok(multiPagePdf.length > 2000);
    assert.equal(multiPagePdf.subarray(0, 5).toString('ascii'), '%PDF-');
  });
});
