import PDFDocument from 'pdfkit';

export interface CVProfileData {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  headline?: string;
  summaryText?: string;
  university?: string;
  major?: string;
  gpa?: number;
  education?: Array<{
    id?: string;
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    startDate: string;
    endDate?: string;
    grade?: string;
    activities?: string;
  }>;
  skills?: Array<{
    id?: string;
    name: string;
    category?: string;
    proficiency?: string;
    level?: string;
    yearsExperience?: number;
  }>;
  projects?: Array<{
    id?: string;
    title: string;
    role?: string;
    description: string;
    techStack?: string[] | string;
    projectUrl?: string;
    githubUrl?: string;
    startDate?: string;
    endDate?: string;
  }>;
  certifications?: Array<{
    id?: string;
    name: string;
    issuingOrganization: string;
    issueDate: string;
    expirationDate?: string;
    credentialId?: string;
    credentialUrl?: string;
  }>;
  careerGoals?: Array<{
    id?: string;
    targetRole: string;
    targetIndustry?: string;
    timeline?: string;
    preferredLocations?: string[];
  }>;
}

export interface CVPdfOptions {
  theme?: 'modern' | 'classic' | 'compact' | 'minimal';
  sectionOrder?: string[];
  selectedSections?: string[];
  includePhone?: boolean;
  includeGpa?: boolean;
}

/**
 * Generates a clean, professional A4 PDF buffer from candidate profile data.
 * Adheres strictly to typographical hierarchy, correct margins, and multi-page safety.
 */
export function generateCVPdf(
  profile: CVProfileData,
  options: CVPdfOptions = {}
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const {
        theme = 'modern',
        sectionOrder = ['summary', 'education', 'skills', 'projects', 'certifications'],
        selectedSections = ['summary', 'education', 'skills', 'projects', 'certifications'],
        includePhone = true,
        includeGpa = true,
      } = options;

      // Palette definition based on theme
      const colors = {
        primary: theme === 'classic' ? '#1e293b' : theme === 'compact' ? '#0f172a' : '#1d4ed8', // Navy/Blue
        dark: '#0f172a',
        text: '#334155',
        muted: '#64748b',
        border: '#cbd5e1',
        lightBg: '#f8fafc',
      };

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 40, bottom: 45, left: 45, right: 45 },
        bufferPages: true,
        autoFirstPage: true,
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => {
        const fullBuffer = Buffer.concat(chunks);
        resolve(fullBuffer);
      });
      doc.on('error', (err) => reject(err));

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 90; // margins 45 + 45

      // ----------------------------------------------------
      // HEADER SECTION: Candidate Identity & Contact
      // ----------------------------------------------------
      const candidateName = (profile.fullName || 'Career Candidate').toUpperCase();
      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor(colors.dark)
        .text(candidateName, 45, 40, { characterSpacing: 1 });

      if (profile.headline) {
        doc.moveDown(0.2);
        doc
          .font('Helvetica-Bold')
          .fontSize(10.5)
          .fillColor(colors.primary)
          .text(profile.headline);
      }

      // Contact Line (Unboxed text with dots)
      const contactItems: string[] = [];
      if (profile.email) contactItems.push(profile.email);
      if (includePhone && profile.phone) contactItems.push(profile.phone);
      if (profile.location) contactItems.push(profile.location);

      if (contactItems.length > 0) {
        doc.moveDown(0.25);
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor(colors.muted)
          .text(contactItems.join('   •   '));
      }

      doc.moveDown(0.4);
      // Horizontal separator rule
      const currentY = doc.y;
      doc
        .strokeColor(colors.border)
        .lineWidth(1)
        .moveTo(45, currentY)
        .lineTo(pageWidth - 45, currentY)
        .stroke();

      doc.y = currentY + 12;

      // Helper to render Section Headings
      const renderSectionHeading = (title: string) => {
        // Multi-page check
        if (doc.y > doc.page.height - 110) {
          doc.addPage();
        }
        doc.moveDown(0.6);
        const headingY = doc.y;
        doc
          .font('Helvetica-Bold')
          .fontSize(10.5)
          .fillColor(colors.dark)
          .text(title.toUpperCase(), 45, headingY, { characterSpacing: 0.8 });

        const ruleY = doc.y + 2;
        doc
          .strokeColor(colors.primary)
          .lineWidth(1.2)
          .moveTo(45, ruleY)
          .lineTo(pageWidth - 45, ruleY)
          .stroke();

        doc.y = ruleY + 6;
      };

      // ----------------------------------------------------
      // DYNAMIC SECTIONS RENDERING ACCORDING TO ORDER & SELECTION
      // ----------------------------------------------------
      for (const sectionKey of sectionOrder) {
        if (!selectedSections.includes(sectionKey)) continue;

        // 1. Professional Summary
        if (sectionKey === 'summary') {
          const summary = profile.summaryText || 'Results-driven software engineering graduate experienced in modern web technologies.';
          renderSectionHeading('Professional Summary');
          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor(colors.text)
            .text(summary, {
              align: 'justify',
              lineGap: 2.5,
              width: contentWidth,
            });
        }

        // 2. Education Background
        if (sectionKey === 'education' && profile.education && profile.education.length > 0) {
          renderSectionHeading('Education');

          for (const edu of profile.education) {
            if (doc.y > doc.page.height - 80) doc.addPage();

            const startY = doc.y;
            // Institution on left, dates on right
            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor(colors.dark)
              .text(edu.institution, 45, startY, { continued: false });

            const dateStr = `${edu.startDate || ''} – ${edu.endDate || 'Present'}`;
            doc
              .font('Helvetica')
              .fontSize(8.5)
              .fillColor(colors.muted)
              .text(dateStr, 45, startY, { align: 'right', width: contentWidth });

            // Degree & Field
            doc.moveDown(0.15);
            const degreeText = edu.fieldOfStudy ? `${edu.degree} in ${edu.fieldOfStudy}` : edu.degree;
            doc
              .font('Helvetica-Oblique')
              .fontSize(9)
              .fillColor(colors.text)
              .text(degreeText, 45);

            // Grade / Honors
            if (includeGpa && edu.grade) {
              doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor(colors.muted)
                .text(`Academic Standing / GPA: ${edu.grade}`, 45);
            }

            if (edu.activities) {
              doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor(colors.muted)
                .text(`Activities & Honors: ${edu.activities}`, 45, undefined, { width: contentWidth });
            }

            doc.moveDown(0.4);
          }
        }

        // 3. Technical & Professional Skills
        if (sectionKey === 'skills' && profile.skills && profile.skills.length > 0) {
          renderSectionHeading('Skills & Competencies');

          // Group by category if available
          const categorized: Record<string, string[]> = {};
          for (const sk of profile.skills) {
            const cat = sk.category || 'Core Technologies';
            if (!categorized[cat]) categorized[cat] = [];
            const levelLabel = sk.level || sk.proficiency;
            categorized[cat].push(levelLabel ? `${sk.name} (${levelLabel})` : sk.name);
          }

          for (const [catName, skillNames] of Object.entries(categorized)) {
            if (doc.y > doc.page.height - 60) doc.addPage();
            doc
              .font('Helvetica-Bold')
              .fontSize(8.5)
              .fillColor(colors.dark)
              .text(`${catName}: `, 45, doc.y, { continued: true })
              .font('Helvetica')
              .fillColor(colors.text)
              .text(skillNames.join(', '), { width: contentWidth, lineGap: 2 });
            doc.moveDown(0.2);
          }
        }

        // 4. Projects & Engineering Portfolio
        if (sectionKey === 'projects' && profile.projects && profile.projects.length > 0) {
          renderSectionHeading('Key Projects & Portfolio');

          for (const proj of profile.projects) {
            if (doc.y > doc.page.height - 90) doc.addPage();

            const projY = doc.y;
            // Title on left, dates on right
            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor(colors.dark)
              .text(proj.title, 45, projY);

            const projDates = proj.startDate ? `${proj.startDate} – ${proj.endDate || 'Ongoing'}` : '';
            if (projDates) {
              doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor(colors.muted)
                .text(projDates, 45, projY, { align: 'right', width: contentWidth });
            }

            if (proj.role) {
              doc.moveDown(0.1);
              doc
                .font('Helvetica-Oblique')
                .fontSize(8.5)
                .fillColor(colors.primary)
                .text(proj.role, 45);
            }

            if (proj.description) {
              doc.moveDown(0.2);
              doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor(colors.text)
                .text(proj.description, 45, undefined, { width: contentWidth, lineGap: 2 });
            }

            const links: string[] = [];
            if (proj.githubUrl) links.push(`GitHub: ${proj.githubUrl}`);
            if (proj.projectUrl) links.push(`Demo: ${proj.projectUrl}`);

            let techStr = '';
            if (Array.isArray(proj.techStack)) techStr = proj.techStack.join(', ');
            else if (typeof proj.techStack === 'string') techStr = proj.techStack;

            if (techStr || links.length > 0) {
              doc.moveDown(0.15);
              const metaText = [
                techStr ? `Technologies: ${techStr}` : '',
                ...links,
              ]
                .filter(Boolean)
                .join('   |   ');

              doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor(colors.muted)
                .text(metaText, 45, undefined, { width: contentWidth });
            }

            doc.moveDown(0.45);
          }
        }

        // 5. Certifications & Credentials
        if (sectionKey === 'certifications' && profile.certifications && profile.certifications.length > 0) {
          renderSectionHeading('Certifications & Credentials');

          for (const cert of profile.certifications) {
            if (doc.y > doc.page.height - 60) doc.addPage();

            const certY = doc.y;
            doc
              .font('Helvetica-Bold')
              .fontSize(9)
              .fillColor(colors.dark)
              .text(cert.name, 45, certY);

            doc
              .font('Helvetica')
              .fontSize(8.5)
              .fillColor(colors.muted)
              .text(`Issued ${cert.issueDate}`, 45, certY, { align: 'right', width: contentWidth });

            doc.moveDown(0.1);
            let certSub = cert.issuingOrganization;
            if (cert.credentialId) certSub += `   (ID: ${cert.credentialId})`;
            doc
              .font('Helvetica')
              .fontSize(8.5)
              .fillColor(colors.text)
              .text(certSub, 45);

            doc.moveDown(0.3);
          }
        }

        // 6. Career Goals & Trajectory (Optional)
        if (sectionKey === 'goals' && profile.careerGoals && profile.careerGoals.length > 0) {
          renderSectionHeading('Career Trajectory & Goals');

          for (const goal of profile.careerGoals) {
            if (doc.y > doc.page.height - 60) doc.addPage();
            doc
              .font('Helvetica-Bold')
              .fontSize(9)
              .fillColor(colors.dark)
              .text(`Target Role: ${goal.targetRole}`, 45);

            const details = [
              goal.targetIndustry ? `Industry: ${goal.targetIndustry}` : '',
              goal.timeline ? `Timeline: ${goal.timeline}` : '',
              goal.preferredLocations?.length ? `Preferred: ${goal.preferredLocations.join(', ')}` : '',
            ].filter(Boolean).join('   •   ');

            if (details) {
              doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor(colors.muted)
                .text(details, 45);
            }
            doc.moveDown(0.3);
          }
        }
      }

      // ----------------------------------------------------
      // FOOTER: Page Numbers across all generated pages
      // ----------------------------------------------------
      const range = doc.bufferedPageRange();
      const totalPages = range.count;

      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        doc
          .font('Helvetica')
          .fontSize(8)
          .fillColor(colors.muted)
          .text(
            `${candidateName}  —  Curriculum Vitae  |  Page ${i + 1} of ${totalPages}`,
            45,
            doc.page.height - 30,
            { align: 'center', width: contentWidth }
          );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
